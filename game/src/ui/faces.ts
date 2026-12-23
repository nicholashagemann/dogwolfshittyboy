import { geneOf, reachOf, SHEET } from '../art/animal.ts';
import { born, purebred } from '../rules/creature.ts';
import type { SpeciesId } from '../rules/species.ts';
import { makeCanvas } from './brush.ts';
import { DOT } from './dots.ts';
import { stillOf } from './pods.ts';

// The head of an animal, close up, for the button you choose it with. Made once for each.
const SIZE = 34; // dots
export const FACE = SIZE * DOT;
const FACES = new Map<SpeciesId, HTMLCanvasElement>();
export const faceOf = (id: SpeciesId): HTMLCanvasElement => {
  const known = FACES.get(id);
  if (known !== undefined) return known;
  const creature = born(purebred(id));
  const [ahead, up] = reachOf(geneOf(creature)).spots.eye;
  const face = makeCanvas(SIZE, SIZE);
  face.getContext('2d')?.drawImage(stillOf(creature, 1), Math.round(SHEET.x + ahead - SIZE / 2), Math.round(SHEET.y - up - SIZE / 2), SIZE, SIZE, 0, 0, SIZE, SIZE);
  FACES.set(id, face);
  return face;
};
