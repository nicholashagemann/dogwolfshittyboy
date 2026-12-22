import assert from 'node:assert/strict';
import { achievement, ACHIEVEMENT_IDS } from '../src/rules/achievements.ts';
import { born, purebred } from '../src/rules/creature.ts';
import { fighter } from '../src/rules/fight.ts';
import type { Game } from '../src/rules/game.ts';
import type { MutationId } from '../src/rules/moves.ts';
import { SECRET_IDS } from '../src/rules/secrets.ts';
import type { SpeciesId } from '../src/rules/species.ts';
import { unique, UNIQUE_IDS, uniqueFor } from '../src/rules/uniques.ts';
import { at, check, choose, hunting, onMap } from './arena.ts';

const mutated = (body: SpeciesId, id: MutationId): Game => {
  const game = onMap();
  const { run } = at(game, 'map');
  Object.assign(run, { dna: 99, offer: [id] });
  game.scene = { at: 'map', run, self: fighter(born({ ...purebred('dog'), body }), 'player') };
  return choose(game, ({ do: verb }) => verb === 'mutate');
};

check('one achievement for each special mutation, each unique mutation and two silly deeds, each with its own title', () => {
  assert.equal(ACHIEVEMENT_IDS.length, SECRET_IDS.length + UNIQUE_IDS.length + 3);
  assert.equal(new Set(ACHIEVEMENT_IDS.map((id) => achievement(id).title)).size, ACHIEVEMENT_IDS.length);
});
const jawless = (head: SpeciesId, jaw: number): Game => {
  const game = hunting();
  const { fight, run, hunt } = at(game, 'fight');
  const foe = fighter(born(purebred(head)), 'prey');
  foe.parts.head = jaw;
  game.scene = { at: 'fight', run, hunt, fight: { ...fight, foe } };
  return choose(game, (action) => action.do === 'turn' && action.plan.move === 'guard');
};
check('poacher: an elephant with a broken jaw, and nobody else', () => {
  assert.deepEqual([jawless('elephant', 0).found, jawless('elephant', 1).found, jawless('mammoth', 0).found], [['poacher'], [], []]);
});
check('spikes: only spines, and only on a porcupine body', () => {
  assert.deepEqual([mutated('porcupine', 'spines').found, mutated('porcupine', 'plates').found, mutated('wolf', 'spines').found], [['spikes'], [], []]);
});
check('every unique mutation counts only on the right part of the right animal, and no two share an animal', () => {
  for (const id of UNIQUE_IDS) for (const animal of unique(id).animals) {
    const { mutation, part } = unique(id);
    assert.equal(uniqueFor({ ...purebred('dog'), [part]: animal }, mutation), id);
    assert.equal(uniqueFor({ ...purebred(animal), [part]: 'dog' }, mutation), null, id);
    assert.equal(UNIQUE_IDS.filter((other) => unique(other).animals.includes(animal)).length, 1, animal);
  }
});
