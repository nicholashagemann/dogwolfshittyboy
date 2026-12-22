import assert from 'node:assert/strict';
import { born, builds, purebred, statOf } from '../src/rules/creature.ts';
import { area, AREA_IDS, species, STARTERS, STATS } from '../src/rules/species.ts';
import type { SpeciesId } from '../src/rules/species.ts';
import { check } from './arena.ts';

const EVERYONE: readonly SpeciesId[] = [...STARTERS, ...AREA_IDS.flatMap((id) => area(id).prey.concat(area(id).boss))];
const totals = (ids: readonly SpeciesId[]) => ids.map((id) => STATS.reduce((sum, stat) => sum + species(id).stats[stat], 0));
check('48 different stat lines: starters are weakest and the extinct are strongest', () => {
  const lines = EVERYONE.map((id) => STATS.map((stat) => species(id).stats[stat]));
  assert.equal(new Set(lines.map((line) => line.join(''))).size, 48);
  const bosses = AREA_IDS.map((id) => area(id).boss);
  const prey = AREA_IDS.flatMap((id) => area(id).prey);
  assert.equal(new Set([...STARTERS, ...prey, ...bosses]).size, 48);
  assert.ok(Math.max(...totals(STARTERS)) < Math.min(...totals(prey)));
  assert.deepEqual(new Set(totals(prey)), new Set([18]));
  assert.deepEqual(new Set(totals(bosses)), new Set([19]));
  for (const id of EVERYONE) assert.equal(STATS.some((stat) => species(id).stats[stat] === 6), bosses.includes(id), id);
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
  const expected = { health: 4 - third, attack: 2 - 2 * third, defense: 3 - third, speed: 3 - 2 * third, dodge: 1, senses: 3 };
  for (const stat of STATS) assert.ok(Math.abs(statOf(creature, stat) - expected[stat]) < 1e-9, stat);
});
check('purebreds and senses are never resized, and nothing falls below a half', () => {
  for (const id of EVERYONE) for (const stat of STATS) assert.equal(statOf(born(purebred(id)), stat), species(id).stats[stat]);
  for (const genome of EVERYONE.flatMap((a) => EVERYONE.filter((b) => b !== a).flatMap((b) => builds(a, b)))) {
    assert.equal(statOf(born(genome), 'senses'), species(genome.senses).stats.senses);
    assert.ok(STATS.every((stat) => statOf(born(genome), stat) >= 0.5));
  }
});
