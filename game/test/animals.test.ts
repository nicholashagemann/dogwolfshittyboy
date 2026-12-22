import assert from 'node:assert/strict';
import { born, builds, purebred, SOURCE, statOf } from '../src/rules/creature.ts';
import { area, AREA_IDS, species, STARTERS, STATS } from '../src/rules/species.ts';
import type { SpeciesId } from '../src/rules/species.ts';
import { RULES } from '../src/rules/balance.ts';
import { check } from './arena.ts';

const EVERYONE: readonly SpeciesId[] = [...STARTERS, ...AREA_IDS.flatMap((id) => area(id).prey.concat(area(id).boss))];
const totals = (ids: readonly SpeciesId[]) => ids.map((id) => STATS.reduce((sum, stat) => sum + species(id).stats[stat], 0));
check('48 different stat lines: starters are weakest and the extinct are strongest', () => {
  const lines = EVERYONE.map((id) => STATS.map((stat) => species(id).stats[stat]));
  assert.equal(new Set(lines.map((line) => line.join(''))).size, 48);
  const bosses = AREA_IDS.map((id) => area(id).boss);
  const prey = AREA_IDS.flatMap((id) => area(id).prey);
  assert.equal(new Set([...STARTERS, ...prey, ...bosses]).size, 48);
  assert.deepEqual(new Set(totals(STARTERS)), new Set([16]));
  assert.deepEqual(new Set(totals(prey)), new Set([18]));
  assert.deepEqual(new Set(totals(bosses)), new Set([19, 20])); // the sabertooth has one more
  const sixes = EVERYONE.flatMap((id) => STATS.filter((stat) => species(id).stats[stat] === 6).map((stat) => `${id} ${stat}`));
  assert.deepEqual(sixes.toSorted(), ['daeodon attack', 'mammoth health', 'smilodon attack']);
});
check('splicing takes two parts from each, and senses and special from different parents', () => {
  const made = builds('dog', 'bull');
  assert.equal(new Set(made.map((genome) => JSON.stringify(genome))).size, 12);
  for (const { head, body, legs, tail, senses, special } of made) {
    assert.equal([head, body, legs, tail].filter((id) => id === 'dog').length, 2);
    assert.notEqual(senses, special);
  }
});
check('resizing a part costs it what the change of size would', () => {
  const creature = born({ head: 'dog', body: 'bull', legs: 'dog', tail: 'bull', senses: 'dog', special: 'bull' });
  const third = 1 / 3; // the body is 4, the legs 2, so the whole is 3 and a third
  const expected = { health: 5 - third, attack: 2 - 2 * third, defense: 3 - third, speed: 3 - 2 * third, dodge: 1, senses: 4 };
  for (const stat of STATS) assert.ok(Math.abs(statOf(creature, stat) - expected[stat]) < 1e-9, stat);
});
check('purebreds and senses are never resized, except for a dead eye, and nothing falls below a half', () => {
  for (const id of EVERYONE) for (const stat of STATS) assert.equal(statOf(born(purebred(id)), stat), species(id).stats[stat]);
  for (const genome of EVERYONE.flatMap((a) => EVERYONE.filter((b) => b !== a).flatMap((b) => builds(a, b)))) {
    const beast = born(genome);
    const all = STATS.reduce((sum, stat) => sum + statOf(beast, stat), 0);
    const most = RULES.cap[beast.secret === null ? 'cross' : 'special'];
    assert.ok(all < most + 1e-9, `${JSON.stringify(genome)} holds ${all}`);
    if (beast.secret !== null) assert.ok(all > RULES.floor - 1e-9 && STATS.every((stat) => statOf(beast, stat) <= 6), `${JSON.stringify(genome)} holds ${all}`);
    if (beast.secret === null && all < most - 1e-9) assert.equal(statOf(beast, 'senses'), species(genome.senses).stats.senses);
    assert.ok(STATS.every((stat) => statOf(beast, stat) >= 0.4));
  }
});
const lost = (head: SpeciesId, legs: SpeciesId): readonly [number, number] => {
  const genome = { head, body: head, legs, tail: legs, senses: legs, special: head };
  const [health, attack, defense, speed, dodge, senses] = STATS.map((stat) => 1 - statOf(born(genome), stat) / species(genome[SOURCE[stat]]).stats[stat]);
  assert.equal(senses, 0);
  return [Math.max(health ?? 1, attack ?? 1, defense ?? 1), Math.max(speed ?? 1, dodge ?? 1)];
};
const held = (a: SpeciesId, b: SpeciesId): number[] => builds(a, b).map((genome) => STATS.reduce((sum, stat) => sum + statOf(born(genome), stat), 0));
check('a special cross with weak parents grows to a good number of points, and one with strong parents does not', () => {
  assert.ok(held('goat', 'sable').some((all) => Math.abs(all - RULES.floor) < 1e-9), held('goat', 'sable').join(' '));
  assert.ok(held('pig', 'polarbear').every((all) => all > RULES.floor - 1e-9));
});
check('a cross that would hold too many points loses them where its size says, but keeps what it is born best at', () => {
  const [small, large] = [lost('wolverine', 'hare'), lost('mammoth', 'giraffe')]; // the same size, so no part had to be resized
  assert.ok(small[0] > small[1] * 2 && small[1] > 0.05, small.join(' '));
  assert.ok(large[1] > large[0] * 2 && large[0] > 0.05, large.join(' '));
  for (const genome of builds('hare', 'cheetah')) assert.deepEqual([statOf(born(genome), 'speed'), statOf(born(genome), 'dodge')], [6, 6]);
});
