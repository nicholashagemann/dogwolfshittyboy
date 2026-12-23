import assert from 'node:assert/strict';
import { born, builds, purebred, statOf } from '../src/rules/creature.ts';
import { secretBetween } from '../src/rules/secrets.ts';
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
  assert.deepEqual(new Set(totals(bosses)), new Set([19]));
  const sixes = EVERYONE.flatMap((id) => STATS.filter((stat) => species(id).stats[stat] === 6).map((stat) => `${id} ${stat}`));
  assert.deepEqual(sixes.toSorted(), ['mammoth health', 'smilodon attack']);
});
check('splicing takes at least one part from each, in all fourteen ways, with either ability when both are traits', () => {
  const made = builds('dog', 'moose');
  assert.equal(new Set(made.map((genome) => JSON.stringify(genome))).size, 28);
  for (const { head, body, legs, tail, senses } of made) {
    assert.deepEqual(new Set([head, body, legs, tail]), new Set(['dog', 'moose']));
    assert.equal(senses, head);
  }
});
check('an ability that is a move needs its own parent’s part; a trait and a special cross do not', () => {
  const ordinary = EVERYONE.flatMap((a, i) => EVERYONE.slice(i + 1).flatMap((b) => builds(a, b))).filter((genome) => born(genome).secret === null);
  for (const genome of ordinary) {
    const { special } = species(genome.special);
    if (special.kind === 'move') assert.equal(genome[special.move.part], genome.special, JSON.stringify(genome));
  }
  assert.ok(builds('megatherium', 'zebra').some(({ special, legs }) => special === 'zebra' && legs === 'megatherium'));
  assert.equal(builds('zebra', 'tiger').length, 14); // a special cross: one for each mix
});
check('every ordinary pair can still have the ability of either parent, the cat’s apart', () => {
  for (const [i, a] of EVERYONE.entries()) for (const b of EVERYONE.slice(i + 1)) {
    if (secretBetween(a, b) !== null) continue; // it has an ability of its own
    assert.deepEqual(new Set(builds(a, b).map(({ special }) => special)), new Set([a, b].filter((id) => id !== 'cat')), `${a} ${b}`);
  }
});
check('a pure animal has exactly the stats of its kind, and a cross those of the animals its parts come from', () => {
  for (const id of EVERYONE) for (const stat of STATS) assert.equal(statOf(born(purebred(id)), stat), species(id).stats[stat]);
  const creature = born({ head: 'dog', body: 'bull', legs: 'dog', tail: 'bull', senses: 'dog', special: 'dog' });
  assert.deepEqual(STATS.map((stat) => statOf(creature, stat)), [4, 2, 3, 3, 1, 4]); // 17 points, so nothing is lost
});
check('no ordinary cross holds more than the cap, and nothing falls below 1', () => {
  for (const genome of EVERYONE.flatMap((a) => EVERYONE.filter((b) => b !== a).flatMap((b) => builds(a, b)))) {
    const beast = born(genome);
    if (beast.secret !== null) continue; // its line is its own
    const all = STATS.reduce((sum, stat) => sum + statOf(beast, stat), 0);
    assert.ok(all <= RULES.cap, `${JSON.stringify(genome)} holds ${all}`);
    assert.ok(STATS.every((stat) => statOf(beast, stat) >= 1));
  }
});
check('the fastest special cross keeps what it is born best at', () => {
  for (const genome of builds('hare', 'cheetah')) assert.deepEqual([statOf(born(genome), 'speed'), statOf(born(genome), 'dodge')], [6, 6]);
});
