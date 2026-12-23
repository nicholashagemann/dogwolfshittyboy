import assert from 'node:assert/strict';
import { oddsOf } from '../src/rules/aim.ts';
import { RULES } from '../src/rules/balance.ts';
import { born, moveOf, movesOf, purebred } from '../src/rules/creature.ts';
import type { Fight, Plan } from '../src/rules/fight.ts';
import { begin, fighter, takeTurn } from '../src/rules/fight.ts';
import { forecast, powerOf, rangeOf } from '../src/rules/force.ts';
import type { MoveId, MutationId } from '../src/rules/moves.ts';
import { AREA_IDS, area, STARTERS } from '../src/rules/species.ts';
import type { SpeciesId } from '../src/rules/species.ts';
import { check, levelled, SEEDS, turn } from './arena.ts';

const close = (actual: number, expected: number, slack = 1e-9): void => { assert.ok(Math.abs(actual - expected) < slack, `${actual} is not ${expected}`); };
const BITE: Plan = { move: 'bite', aim: 'body', focus: false };
const { least, most } = RULES.spread;

// ---------- no two blows are alike ----------
const setUp = (fight: Fight): void => { fight.foe.mods.defense = 4; fight.you.mods.senses = 9; };
const opening = levelled(begin({ seed: 1 }, fighter(born(purebred('wolf')), 'player'), fighter(born(purebred('bison')), 'prey')));
setUp(opening);
const before = (): Fight => structuredClone(opening);
const bites = SEEDS.concat(SEEDS.map((seed) => seed + 1000), SEEDS.map((seed) => seed + 2000)).flatMap((seed) => {
  const { yours, fight } = turn({ you: 'wolf', move: 'bite', aim: 'head', prepare: setUp }, seed);
  return yours?.result === 'hit' && !yours.critical ? [{ damage: yours.damage, torn: 1 - fight.foe.parts.head }] : [];
});
check('a blow does anything from the least to the most its card promises, and the forecast on average', () => {
  const range = rangeOf(before(), { ...BITE, aim: 'head' });
  assert.ok(range !== null && bites.length > 100);
  const damages = bites.map(({ damage }) => damage);
  const [low, high] = [Math.min(...damages), Math.max(...damages)];
  assert.ok(low >= range.least && high <= range.most, `${low} to ${high}, promised ${range.least} to ${range.most}`);
  const wide = range.most - range.least;
  assert.ok(low - range.least < wide * 0.05 && range.most - high < wide * 0.05, 'both ends happen');
  close(range.least / range.most, least / most);
  const average = forecast(before(), { ...BITE, aim: 'head' });
  close((range.least + range.most) / 2, average);
  close(damages.reduce((sum, each) => sum + each, 0) / damages.length / average, 1, 0.01);
});
check('one roll for health and part alike', () => {
  const [first] = bites;
  assert.ok(first !== undefined);
  for (const { damage, torn } of bites) close(torn / damage, first.torn / first.damage);
});
// Each roll moves the generator on by the same step, so its state tells how many there were.
const STEP = 0x6d2b79f5;
const rollsIn = (guard: number): number => {
  const [dice, fight] = [{ seed: 5 }, before()];
  Object.assign(fight.intent, { move: 'guard', shown: 'guard' });
  fight.foe.charge.guard = guard;
  fight.you.charge.bite = RULES.full - 1;
  const events = takeTurn(dice, fight, BITE);
  assert.ok(events.some((event) => event.kind === 'move' && event.by === 'you' && event.result === (guard === RULES.full ? 'guarded' : 'hit')));
  let [state, rolls] = [5, 0];
  while (state !== dice.seed) { state = (state + STEP) | 0; rolls += 1; }
  return rolls;
};
check('a blow that a guard stops rolls neither for a critical hit nor for its damage', () => { assert.equal(rollsIn(1) - rollsIn(RULES.full), 2); });
check('bleeding does the same every turn', () => {
  const lost = SEEDS.map((seed) => { const { fight } = turn({ you: 'wolf', move: 'guard', prepare: ({ foe }) => { foe.status.bleed = 3; } }, seed); return 1 - fight.foe.hp; });
  for (const each of lost) close(each, RULES.bleed);
});
check('a call or a guard has no range and no power', () => {
  for (const move of ['call', 'guard'] as const) assert.deepEqual([rangeOf(before(), { ...BITE, move }), powerOf(before().you, { ...BITE, move })], [null, null]);
});

// ---------- the power of a move ----------
const dog = (change: (fight: Fight['you']) => void = () => {}) => { const me = fighter(born(purebred('dog')), 'player'); change(me); return me; };
check('a first bite at the start of a fight has a power of 100, and every charge and level adds to it', () => {
  assert.equal(powerOf(dog(), BITE), 100);
  const powers = [1, 2, 3, 4, 5, 6].map((charge) => powerOf(dog(({ charge: ready }) => { ready.bite = charge; }), BITE) ?? 0);
  assert.deepEqual(powers, powers.toSorted((a, b) => a - b));
  assert.equal(new Set(powers).size, 6);
  assert.equal(powerOf(dog(), { ...BITE, focus: true }), powerOf(dog(({ charge }) => { charge.bite = RULES.start + RULES.focusCharge + 1; }), BITE)); // a good boy adds one more
  assert.equal(powerOf(dog(({ creature }) => { creature.xp.bite = RULES.kills[0]; }), BITE), Math.round(100 * (1 + RULES.level)));
});
check('it is the move alone: no howl, wound or stat changes it', () => {
  const troubled = dog((me) => { me.mods.attack = 3; me.parts.head = 0; me.status.rage = 2; });
  assert.equal(powerOf(troubled, BITE), 100);
  for (const id of ['elephant', 'cat', 'smilodon'] as const) assert.equal(powerOf(fighter(born(purebred(id)), 'player'), BITE), 100);
});

// ---------- the least chance ----------
const chance = (you: SpeciesId, foe: SpeciesId, move: MoveId, prepare: (fight: Fight) => void = () => {}, mutations: readonly MutationId[] = []): number => {
  const { fight } = turn({ you, foe, move: 'guard' });
  Object.assign(fight, { foe: fighter(born(purebred(foe), 0, [...mutations]), 'player') });
  prepare(fight);
  return oddsOf(fight, 'you', { move, aim: 'body', focus: false })?.hit ?? 1;
};
const hopeless = ({ you, foe }: Fight): void => { you.mods.senses = -9; you.mods.speed = -9; foe.mods.dodge = 9; };
check('no blow of any animal is less sure than the least chance, whatever dodges it; blindness halves even that', () => {
  const everyone = [...STARTERS, ...AREA_IDS.flatMap((id) => area(id).prey.concat(area(id).boss))];
  const blows = everyone.flatMap((you) => movesOf(born(purebred(you))).filter((move) => (moveOf(born(purebred(you)), move)?.power ?? 0) > 0).map((move) => ({ you, move })));
  for (const foe of ['hare', 'cheetah', 'zebra'] as const) for (const { you, move } of blows) {
    const [worst, blind] = [chance(you, foe, move, hopeless, ['skin', 'trigger', 'ragdoll']), chance(you, foe, move, (fight) => { hopeless(fight); fight.you.status.blind = 2; }, ['skin'])];
    assert.ok(worst >= RULES.leastHit, `${you} ${move} at a ${foe}: ${worst}`);
    if (worst < 1) close(blind, RULES.leastHit / 2);
  }
  close(chance('wolf', 'hare', 'bite', hopeless), RULES.leastHit);
});
