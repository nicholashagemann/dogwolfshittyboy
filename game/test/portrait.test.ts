import assert from 'node:assert/strict';
import { born, purebred } from '../src/rules/creature.ts';
import { MUTATION_IDS } from '../src/rules/moves.ts';
import { lookAt } from '../src/ui/portrait.ts';
import { check } from './arena.ts';

// Do the pictures on the buttons show what the button is about?
check('the picture on a mutation button shows what the mutation changes, on any animal', () => {
  for (const id of ['cat', 'giraffe', 'elephant', 'hare'] as const) {
    for (const grows of MUTATION_IDS) {
      const { changed } = lookAt(born(purebred(id)), grows);
      assert.ok(changed > 50, `${grows} on ${id}: ${changed} pixels`);
    }
  }
});
