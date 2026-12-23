import assert from 'node:assert/strict';
import { oddsOf } from '../src/rules/aim.ts';
import { RULES } from '../src/rules/balance.ts';
import type { Fight } from '../src/rules/fight.ts';
import { born, purebred, ripeOf } from '../src/rules/creature.ts';
import type { MoveId, MutationId } from '../src/rules/moves.ts';
import type { SpeciesId } from '../src/rules/species.ts';
import { species } from '../src/rules/species.ts';
import { check, SEEDS, turn } from './arena.ts';

const close = (actual: number, expected: number): void => { assert.ok(Math.abs(actual - expected) < 1e-9, `${actual} is not ${expected}`); };

const blows = (senses: number, dodge: number, prepare: (fight: Fight) => void = () => {}) => SEEDS.flatMap((seed) => {
  const { yours } = turn({ you: 'dog', move: 'bite', prepare: (fight) => {
    fight.you.mods.senses = senses - species('dog').stats.senses;
    fight.foe.mods.dodge = dodge - species('bison').stats.dodge;
    prepare(fight);
  } }, seed);
  return yours === undefined ? [] : [yours];
});
const critical = (all: ReturnType<typeof blows>) => all.filter(({ critical: lucky }) => lucky);
const share = (part: readonly unknown[], all: readonly unknown[]): number => part.length / all.length;
check('senses beyond the surest hit make critical hits', () => {
  const [even, sharp] = [blows(3, 3), blows(6, 1)];
  assert.ok(share(critical(even), even) < 0.15);
  assert.ok(share(critical(sharp), sharp) > 0.15 && share(critical(sharp), sharp) < 0.4);
});
const seen = (senses: number, dodge: number, charge: number, focus = false) => {
  const { fight } = turn({ you: 'dog', move: 'guard' });
  Object.assign(fight.you.mods, { senses: senses - species('dog').stats.senses });
  Object.assign(fight.foe.mods, { dodge: dodge - species('bison').stats.dodge });
  fight.you.charge.bite = charge;
  const before = structuredClone(fight);
  const odds = oddsOf(fight, 'you', { move: 'bite', aim: 'body', focus });
  assert.deepEqual(fight, before);
  assert.ok(odds !== null);
  return odds.hit;
};
check('a card promises what the dice do; anything from never to always, and dodge counts at full charge too', () => {
  close(seen(3, 3, 3), RULES.aim.bite);
  close(seen(4, 3, 3), RULES.aim.bite + RULES.aimStep);
  close(seen(6, 0, 3), 1);
  close(seen(0, 6, 3), RULES.aim.bite - 6 * RULES.aimStep);
  close(seen(3, 3, RULES.full), Math.min(1, RULES.aim.bite + RULES.fullAim));
  for (const [charge, focus] of [[RULES.full, false], [4, true]] as const) close(seen(2, 5, charge, focus), RULES.aim.bite - 3 * RULES.aimStep + RULES.fullAim);
  assert.equal(seen(6, 0, RULES.full), 1);
  assert.equal(oddsOf(turn({ you: 'dog', move: 'guard' }).fight, 'you', { move: 'guard', aim: 'body', focus: false }), null);
  const landed = blows(3, 5).filter(({ result }) => result !== 'dodged').length / SEEDS.length;
  assert.ok(Math.abs(landed - seen(3, 5, 3)) < 0.15, `${landed}`);
});
check('a critical hit does double damage; a guarded one never happens', () => {
  const all = blows(6, 1);
  const [plain, lucky] = [all.find(({ critical: it }) => !it), critical(all)[0]];
  assert.ok(plain !== undefined && lucky !== undefined);
  close(lucky.damage, plain.damage * RULES.critical);
  const guarded = SEEDS.map((seed) => turn({ you: 'dog', foe: 'hare', move: 'bite', foeMove: 'guard', prepare: ({ you, foe }) => { you.mods.senses = 9; foe.charge.guard = RULES.full; } }, seed).yours);
  assert.ok(guarded.every((yours) => yours?.critical === false));
});
check('the blind have no luck', () => { assert.equal(critical(blows(6, 1, ({ you }) => { you.status.blind = 2; })).length, 0); });

// ---------- mutations that change how a blow lands ----------
const bites = (worn: MutationId[], foe: SpeciesId, prepare: (fight: Fight) => void = () => {}, move: MoveId = 'bite') => SEEDS.map((seed) => {
  const { fight, yours } = turn({ you: 'dog', foe, move, prepare: (ready) => { ready.you.creature.mutations.push(...worn); prepare(ready); } }, seed);
  return { fight, missed: yours?.result === 'dodged' };
});
const missedBy = (...of: Parameters<typeof bites>): number => bites(...of).filter(({ missed }) => missed).length;
const odds = (id: MutationId, foe: SpeciesId) => {
  const { fight } = turn({ you: 'dog', foe, move: 'guard', prepare: (ready) => { ready.you.creature.mutations.push(id); ready.foe.mods.dodge = 2; } });
  return oddsOf(fight, 'you', { move: 'bite', aim: 'body', focus: false }) ?? { hit: 0, critical: 0 };
};
const hiding = (worn: MutationId[]) => SEEDS.filter((seed) => turn({ you: 'dog', foe: 'lynx', move: 'bite', foeMove: 'special', prepare: (fight) => { fight.you.creature.mutations.push(...worn); fight.foe.stance = 'hidden'; fight.foe.stale = 1; } }, seed).yours?.result === 'dodged').length;
check('echolocation is not fooled by one that darts about, but does not find one that hides', () => {
  assert.ok(Math.abs(hiding(['echo']) - hiding([])) < 10);
  close(odds('echo', 'hare').hit - odds('echo', 'lynx').hit, RULES.aimStep * (species('lynx').stats.dodge - species('hare').stats.dodge)); // it takes only the dodge into account
});
const bleeding = ({ foe }: Fight) => { foe.mods.dodge = 8; foe.status.bleed = 3; };
check('a bloodhound rarely misses the bleeding', () => {
  assert.ok(missedBy(['hound'], 'bison', bleeding) < SEEDS.length * 0.15);
  assert.ok(missedBy(['hound'], 'bison', ({ foe }) => { foe.mods.dodge = 8; }) > SEEDS.length * 0.25);
});
check('a stinger poisons at full charge only and drains like any body attack, and a call can scare early', () => {
  const [plain, weak, full] = ([[[], 1], [['stinger'], RULES.full - 1], [['stinger'], RULES.full]] as const).map(([worn, charge]) => bites([...worn], 'bison', ({ you }) => { you.charge.body = charge; }, 'body').find(({ missed }) => !missed)?.fight.foe);
  assert.ok(plain !== undefined && weak !== undefined && full !== undefined);
  assert.deepEqual([weak.charge.bite, weak.status.poison > 0, full.status.poison > 0], [plain.charge.bite, false, true]);
  const dread = born(purebred('wolf'), 0, ['dread', 'saw']);
  assert.ok(ripeOf(dread, 'call', 'fear') < RULES.ripe.fear && ripeOf(dread, 'bite', 'bleed') < RULES.ripe.bleed);
  assert.equal(ripeOf(born(purebred('smilodon')), 'special', 'bleed'), RULES.full);
});
check('critical hits stop at a limit, however slow the enemy', () => {
  const { fight } = turn({ you: 'lynx', foe: 'mammoth', move: 'guard', prepare: ({ you }) => { you.mods.senses = 3; } });
  assert.equal(oddsOf(fight, 'you', { move: 'body', aim: 'body', focus: false })?.critical, RULES.luckMost);
});
check('a third eye is luckier than its senses alone', () => {
  close(odds('third', 'lynx').critical - odds('echo', 'lynx').critical, RULES.insight - RULES.keen / 2); // half a point of senses less
});
