import type { AreaPlace } from '../places/places.ts';
import { dull, pictureOf } from './dots.ts';
import type { PictureId } from './dots.ts';

// What an area's button shows: a landscape of its own (Nick's choices, rounds four and five).
export const PLACES = ['wild woods', 'wild mountains', 'wild jungle', 'wild savanna', 'wild tundra', 'wild delta', 'mutated woods', 'mutated mountains', 'mutated jungle', 'mutated savanna', 'mutated tundra', 'mutated delta'] as const satisfies readonly (AreaPlace & PictureId)[];
// Beaten: nothing left to hunt there, so its colours are gone.
export const sceneryOf = (place: AreaPlace, shut: boolean, high = 68): HTMLCanvasElement | null => {
  const id = PLACES.find((each) => each === place);
  if (id === undefined) return null;
  return shut ? pictureOf(id, high, dull, 'shut') : pictureOf(id, high);
};
