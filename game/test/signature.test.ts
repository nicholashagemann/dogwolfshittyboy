import assert from 'node:assert/strict';
import { chanceOf } from '../src/rules/aim.ts';
import { RULES } from '../src/rules/balance.ts';
import { born, moveAt, purebred } from '../src/rules/creature.ts';
import { begin, fighter, takeTurn } from '../src/rules/fight.ts';
import type { Fighter } from '../src/rules/fight.ts';
import { strength } from '../src/rules/force.ts';
import { scheme } from '../src/rules/mind.ts';
import type { MoveId } from '../src/rules/moves.ts';
import { area, AREA_IDS } from '../src/rules/species.ts';
import type { SpeciesId } from '../src/rules/species.ts';
import { check, landed, SEEDS, strikes } from './arena.ts';

const close = (actual: number, expected: number): void => { assert.ok(Math.abs(actual - expected) < 1e-9, `${actual} is not ${expected}`); };
type Prepare = (me: Fighter, them: Fighter) => void;
const facing = (you: SpeciesId, foe: SpeciesId, prepare: Prepare): [Fighter, Fighter] => {
  const pair: [Fighter, Fighter] = [fighter(born(purebred(you)), 'player'), fighter(born(purebred(foe)), 'prey')];
  prepare(...pair);
  return pair;
};
const force = (you: SpeciesId, move: MoveId, prepare: Prepare = () => {}): number => {
  const [me, them] = facing(you, 'bison', prepare);
  const full = moveAt(me, move);
  assert.ok(full !== null);
  return strength(me, them, move, full);
};
const chance = (you: SpeciesId, foe: SpeciesId, prepare: Prepare = () => {}, move: MoveId = 'bite'): number => {
  const [me, them] = facing(you, foe, prepare);
  const full = moveAt(me, move);
  assert.ok(full !== null);
  return chanceOf(me, them, move, full);
};
const charged = (charge: number): Prepare => (me) => { me.charge.special = charge; };
const signature = (you: SpeciesId, charge: number) => landed({ you, move: 'special', prepare: (fight) => { fight.you.charge.special = charge; fight.foe.charge.bite = 5; } }).fight.foe;

const pick = (hp: number): number => force('hyena', 'special', (_, them) => { them.hp = hp; });
const against = (move: MoveId, defense: number): number => force('polarbear', move, (_, them) => { them.mods.defense = defense; });
const sulk = (hp: number): number => force('wolverine', 'bite', (me) => { me.hp = hp; }) / force('wolverine', 'bite');
const pursued = (by: number): number => chance('wolf', 'cheetah', (me, them) => { Object.assign(me.mods, { speed: 2 - by, senses: -4 }); them.mods.dodge = -4; });
// What a boss plans, over many rolls, with this charge on its moves and on your guard.
const plans = (charge: { readonly special: number; readonly bite: number; readonly guard: number }, prepare: Prepare = () => {}) => SEEDS.flatMap((seed) => AREA_IDS.map((id) => {
  const [you, boss] = [fighter(born(purebred('bison')), 'player'), fighter({ ...born(purebred(area(id).boss)), signature: true }, 'boss')];
  Object.assign(boss.charge, { special: charge.special, bite: charge.bite });
  you.charge.guard = charge.guard;
  prepare(you, boss);
  const { move, shown } = scheme({ seed }, boss, you);
  return { id, move, shown };
}));

// ---------- extinct animals: something extra at full charge, and only then ----------
check('great antlers blind, and a saber stab bleeds, only at full charge', () => {
  assert.deepEqual([5, RULES.full].map((charge) => signature('irishelk', charge).status.blind > 0), [false, true]);
  assert.deepEqual([5, RULES.full].map((charge) => signature('smilodon', charge).status.bleed > 0), [false, true]);
});
check('a grab ignores dodge only at full charge', () => {
  assert.ok(chance('gigantopithecus', 'hare', charged(5), 'special') < 0.7);
  assert.equal(chance('gigantopithecus', 'hare', charged(RULES.full), 'special'), 1);
});
check('a boss may use its signature move at any charge that allows it, and never below', () => {
  assert.ok(plans({ special: 3, bite: 1, guard: 1 }).some(({ move }) => move === 'special'));
  assert.ok(plans({ special: 2, bite: 1, guard: 1 }).every(({ move, shown }) => move !== 'special' && shown !== 'special'));
});
check('it bluffs with it, and out of it', () => {
  const all = plans({ special: RULES.full, bite: 3, guard: 1 });
  assert.ok(all.some(({ move, shown }) => move === 'special' && shown !== 'special'));
  assert.ok(all.some(({ move, shown }) => move !== 'special' && shown === 'special'));
  const seen = plans({ special: RULES.full, bite: 3, guard: 1 }, (you) => { you.creature.mutations.push('third'); });
  assert.ok(seen.every(({ move, shown }) => move === shown));
});
const share = (of: ReturnType<typeof plans>, wanted: (plan: ReturnType<typeof plans>[number]) => boolean): number => of.filter(wanted).length / of.length;
const drawn = (guard: number) => share(plans({ special: 3, bite: RULES.full, guard }), ({ move, shown }) => move === 'special' && shown === 'special');
const kept = (guard: number) => share(plans({ special: RULES.full, bite: 1, guard }).filter(({ id }) => id !== 'delta'), ({ move, shown }) => move !== 'special' && shown === 'special');
check('before it wastes a full blow on a full guard, it shows its signature move to draw the guard out', () => {
  assert.ok(drawn(RULES.full) > drawn(RULES.full - 1) + 0.2, `${drawn(RULES.full)} and ${drawn(5)}`);
  assert.ok(kept(RULES.full) > kept(RULES.full - 1) + 0.2, `${kept(RULES.full)} and ${kept(5)}`);
});
check('a sloth does not wait for a guard it can go through', () => {
  const waits = share(plans({ special: RULES.full, bite: 1, guard: RULES.full }).filter(({ id }) => id === 'delta'), ({ move, shown }) => move !== 'special' && shown === 'special');
  assert.ok(waits < 0.15, String(waits));
});

const strikesFull = (charge: number, focus: boolean): boolean | undefined => {
  const fight = begin({ seed: 1 }, fighter(born(purebred('gigantopithecus')), 'player'), fighter(born(purebred('bison')), 'prey'));
  fight.you.charge.special = charge;
  return strikes(takeTurn({ seed: 1 }, fight, { move: 'special', aim: 'body', focus })).find(({ by }) => by === 'you')?.full;
};
check('a move says whether it was made at full charge, focus included', () => {
  assert.deepEqual([strikesFull(RULES.full, false), strikesFull(5, false), strikesFull(5, true), strikesFull(1, true)], [true, false, true, false]);
});

// ---------- the animals you meet ----------
check('easy pickings: half as much again once the enemy is below half health', () => {
  close(pick(0.49) / pick(0.5), 1.5);
  close(pick(0.5), pick(1));
});
check('outrun: each point of speed over the enemy, as fast as it is now, makes it harder to hit, up to a limit', () => {
  close(pursued(-1), pursued(0));
  close(pursued(0) - pursued(1), RULES.outrun.step);
  close(pursued(0) - pursued(2), 2 * RULES.outrun.step);
  close(chance('mammoth', 'cheetah', (_, them) => { them.mods.dodge = -4; }), Math.min(1, RULES.aim.bite + RULES.aimStep * 2) - RULES.outrun.most);
});
check('an ice breaker does 80% of a bite’s damage, whatever the defense', () => {
  close(against('special', 4), against('special', -4));
  close(against('special', -4), 0.8 * against('bite', -4));
});
check('sore loser: a step harder below three quarters, half and a quarter of its health', () => {
  for (const [hp, steps] of [[1, 0], [0.75, 0], [0.74, 1], [0.5, 1], [0.49, 2], [0.25, 2], [0.24, 3]] as const) close(sulk(hp), 1 + steps * RULES.sore.step);
});
