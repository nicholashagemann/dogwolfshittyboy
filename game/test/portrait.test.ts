import assert from 'node:assert/strict';
import { SHEET } from '../src/art/animal.ts';
import { born, purebred } from '../src/rules/creature.ts';
import { fighter } from '../src/rules/fight.ts';
import { MUTATION_IDS, PARTS } from '../src/rules/moves.ts';
import { lookAt, woundAt } from '../src/ui/portrait.ts';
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
check('the picture on a mend button shows the part that is hurt, and its wound once it is broken', () => {
  for (const id of ['cat', 'giraffe', 'elephant', 'hare', 'opossum'] as const) {
    for (const part of PARTS) {
      const [whole, broken] = [fighter(born(purebred(id)), 'player'), fighter(born(purebred(id)), 'player')];
      broken.parts[part] = 0;
      const [before, now] = [woundAt({ self: whole, part }), woundAt({ self: broken, part })];
      const inside = Array.from({ length: before.w * before.h }, (_, i) => ((before.y + Math.floor(i / before.w)) * SHEET.w + before.x + (i % before.w)) * 4);
      assert.ok(inside.filter((i) => (before.pixels[i + 3] ?? 0) > 0).length > inside.length * 0.15, `${part} of ${id} is out of the picture`);
      if (part !== 'body') assert.ok(inside.filter((i) => [0, 1, 2, 3].some((k) => before.pixels[i + k] !== now.pixels[i + k])).length > 40, `the wound of ${id} on its ${part} is not in the picture`);
    }
  }
});
