import assert from 'node:assert/strict';
import { draw, geneOf, SHEET } from '../src/art/animal.ts';
import type { Gone, Pose } from '../src/art/animal.ts';
import { purebred } from '../src/rules/creature.ts';
import type { MutationId } from '../src/rules/moves.ts';
import { area, AREA_IDS, STARTERS } from '../src/rules/species.ts';
import type { SpeciesId } from '../src/rules/species.ts';
import { check } from './arena.ts';

const EVERYONE: readonly SpeciesId[] = [...STARTERS, ...AREA_IDS.flatMap((id) => area(id).prey.concat(area(id).boss))];
// Whatever grows on an animal, or is left of it, hangs on to it in every pose.
const { w, h, y: ground } = SHEET;
const REAR: Pose = { tick: 4, tilt: -0.54, head: 0.3, paw: [8, -72], far: [22, -80], jaw: 0.6 };
const BITE: Pose = { tick: 4, dy: 1, tilt: 0.08, head: 0.05, hx: 6, jaw: 0.75 };
const pieceFrom = (pixels: Uint8ClampedArray, seen: Uint8Array, start: number): { readonly size: number; readonly low: number } => {
  const queue = [start];
  let [size, low] = [0, 0];
  seen[start] = 1;
  for (let at = queue.pop(); at !== undefined; at = queue.pop()) {
    size += 1;
    low = Math.max(low, Math.floor(at / w));
    for (const step of [-w - 1, -w, -w + 1, -1, 1, w - 1, w, w + 1]) {
      const next = at + step;
      if (next < 0 || next >= w * h || seen[next] === 1 || pixels[next * 4 + 3] === 0) continue;
      seen[next] = 1;
      queue.push(next);
    }
  }
  return { size, low };
};
// The biggest piece that floats free in the air. What lies on the ground may be loose.
const afloat = (pixels: Uint8ClampedArray): number => {
  const seen = new Uint8Array(w * h);
  const pieces = Array.from({ length: w * h }, (_, i) => i).flatMap((i) => (seen[i] === 1 || pixels[i * 4 + 3] === 0 ? [] : [pieceFrom(pixels, seen, i)]));
  const [, ...rest] = pieces.toSorted((a, b) => b.size - a.size);
  return Math.max(0, ...rest.filter(({ low }) => low < ground - 3).map(({ size }) => size));
};
const loose = (id: SpeciesId, mutations: MutationId[], broken: Gone[], pose: Pose): number => afloat(draw(geneOf({ genome: purebred(id), secret: null, mutations }, broken), pose));

check('a torn leg leaves its stump on the body when the animal rears', () => {
  for (const id of EVERYONE) assert.ok(loose(id, [], ['legs'], REAR) < 20, id);
});
check('spines and a hound’s nose stay on, whatever the neck or trunk does', () => {
  for (const id of EVERYONE) for (const mutation of ['spines', 'hound'] as const) assert.ok(loose(id, [mutation], [], mutation === 'hound' ? REAR : BITE) < 30, `${id}, ${mutation}`);
});
