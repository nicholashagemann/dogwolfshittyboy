import assert from 'node:assert/strict';
import { born, inflicts, perk, statOf } from '../src/rules/creature.ts';
import type { Creature } from '../src/rules/creature.ts';
import { fittingFor } from '../src/rules/fitting.ts';
import { MOVES, mutation } from '../src/rules/moves.ts';
import type { MutationId } from '../src/rules/moves.ts';
import { bossesOf, packOf } from '../src/rules/pack.ts';
import { AREA_IDS } from '../src/rules/species.ts';
import { check, SEEDS } from './arena.ts';

// ---------- the mutations of a mutant boss suit it ----------
const bosses = AREA_IDS.flatMap((id) => bossesOf(id).flat()).map((genome) => born(genome));
const withThese = (boss: Creature, mutations: MutationId[]): Creature => ({ ...boss, mutations });
const grownBy = (count: number): Creature[] => bosses.flatMap((boss) => SEEDS.slice(0, 20).map((seed) => withThese(boss, fittingFor({ seed }, boss, count))));
const partsOf = (mutations: readonly MutationId[]): Set<string> => new Set(mutations.map((id) => mutation(id).part));

check('every mutant boss gets as many mutations as asked for, each on another part, and the same dice give the same ones', () => {
  for (const count of [1, 2, 3]) for (const { mutations } of grownBy(count)) assert.deepEqual([mutations.length, partsOf(mutations).size], [count, count]);
  assert.deepEqual(grownBy(3), grownBy(3));
});
check('its first mutation is never one that only adds a status, because such a one does little alone', () => {
  for (const { mutations: [first] } of grownBy(3)) assert.ok(first !== undefined && mutation(first).inflict === undefined && first !== 'adrenal', first);
});
check('a bloodhound always has something that makes you bleed', () => {
  const hounds = grownBy(2).filter((boss) => perk(boss, 'trail') > 0);
  assert.ok(hounds.length > 10);
  for (const boss of [...hounds, ...grownBy(1).filter((each) => perk(each, 'trail') > 0)]) assert.ok(MOVES.some((id) => inflicts(boss, id).includes('bleed')), boss.mutations.join());
});
check('nothing it grows makes it unfair: no dodge or speed past 5, and only one of stun, blindness and fear', () => {
  for (const boss of grownBy(3)) {
    const bare = { ...boss, mutations: [] };
    for (const stat of ['dodge', 'speed'] as const) assert.ok(statOf(boss, stat) <= Math.max(5, statOf(bare, stat)), `${stat} ${statOf(boss, stat)} ${boss.mutations.join()}`);
    const denials = MOVES.flatMap((id) => inflicts(boss, id)).filter((status) => status === 'stun' || status === 'blind' || status === 'fear');
    assert.ok(denials.length <= 1, boss.mutations.join());
  }
});
const kinds = (wanted: (boss: Creature) => boolean): Set<MutationId> => new Set(grownBy(2).filter(wanted).flatMap(({ mutations }) => mutations));
check('no reflexes and no stun, blindness or fear on a boss that is hard to hit, poison only for a long fight, and no status from two mutations', () => {
  for (const boss of grownBy(3)) {
    const statuses = boss.mutations.flatMap((id) => Object.values(mutation(id).inflict ?? {}));
    const told = boss.mutations.join();
    assert.equal(new Set(statuses).size, statuses.length, told);
    if (statOf(boss, 'dodge') > 4) assert.ok(!statuses.some((status) => status === 'stun' || status === 'blind' || status === 'fear') && !partsOf(boss.mutations).has('reflexes'), told);
    if (statuses.includes('poison')) assert.ok(statOf({ ...boss, mutations: [] }, 'health') + statOf({ ...boss, mutations: [] }, 'defense') >= 8, told);
  }
});
check('a strong biter, a fast one and a tough one grow different things', () => {
  assert.ok(kinds((boss) => statOf(boss, 'attack') >= 4).has('saw') && !kinds((boss) => statOf(boss, 'attack') < 4).has('saw'));
  assert.ok(!kinds((boss) => statOf({ ...boss, mutations: [] }, 'speed') < 3).has('club'));
});
check('the very last boss has four mutations made for it, on four parts', () => {
  for (const id of AREA_IDS) for (const seed of SEEDS.slice(0, 20)) {
    const boss = packOf({ seed }, id, { level: 6, crossed: true, finale: true, mutants: 3 }, null).at(-1);
    assert.equal(partsOf(boss?.creature.mutations ?? []).size, 4, id);
  }
});
