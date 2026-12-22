import { draw, geneOf, reachOf, SHEET } from '../art/animal.ts';
import type { Creature } from '../rules/creature.ts';
import type { MutationId } from '../rules/moves.ts';
import { makeCanvas } from './brush.ts';
import type { Gene } from './widgets.ts';

// Your own animal as it would look with a mutation, close up on whatever that changes.
type Frame = { readonly w: number; readonly h: number };
const FAR: Frame = { w: 84, h: 68 };
const NEAR: Frame = { w: 63, h: 51 }; // for an animal so small that its teeth would be specks
const SMALL = 90; // how high that is
type Pixels = Uint8ClampedArray;
const TICK = 10; // its eyes are open, and sparks fly
const picture = (creature: Creature, extra: readonly MutationId[]): Pixels =>
  draw(geneOf({ ...creature, mutations: [...creature.mutations, ...extra] }), { tick: TICK }).slice();
const coloursOf = (pixels: Pixels): Uint32Array => new Uint32Array(pixels.buffer, pixels.byteOffset, SHEET.w * SHEET.h);

// How many changed pixels lie above and to the left of each point, so any window can be counted at once.
const WIDE = SHEET.w + 1;
const tally = (before: Pixels, after: Pixels): Uint32Array => {
  const sums = new Uint32Array(WIDE * (SHEET.h + 1));
  const [was, is] = [coloursOf(before), coloursOf(after)];
  for (let y = 0; y < SHEET.h; y++) {
    let row = 0;
    for (let x = 0; x < SHEET.w; x++) {
      const i = y * SHEET.w + x;
      if (was[i] !== is[i]) row++;
      sums[(y + 1) * WIDE + x + 1] = (sums[y * WIDE + x + 1] ?? 0) + row;
    }
  }
  return sums;
};
const within = (sums: Uint32Array, x: number, y: number, w: number, h: number): number =>
  (sums[(y + h) * WIDE + x + w] ?? 0) - (sums[y * WIDE + x + w] ?? 0) - (sums[(y + h) * WIDE + x] ?? 0) + (sums[y * WIDE + x] ?? 0);

// A sting is at the very top of its tail, and shock pads are on the feet. Everything else is wherever most has changed.
const rowFor = (id: MutationId, sums: Uint32Array, h: number): number | null => {
  if (id === 'shock') return SHEET.y + 5 - h;
  if (id !== 'stinger') return null;
  let top = 0;
  while (top < SHEET.h - h && within(sums, 0, top, SHEET.w, 1) === 0) top++;
  return Math.min(SHEET.h - h, Math.max(0, top - 3));
};
type Shot = Frame & { readonly x: number; readonly y: number; readonly pixels: Pixels };
type View = Shot & { readonly changed: number };
export const lookAt = (creature: Creature, id: MutationId): View => {
  const pixels = picture(creature, [id]);
  const sums = tally(picture(creature, []), pixels);
  const { w, h } = reachOf(geneOf(creature)).top < SMALL ? NEAR : FAR;
  const row = rowFor(id, sums, h);
  let best = { x: 0, y: 0, score: -1 };
  for (let y = row ?? 0; y <= (row ?? SHEET.h - h); y++) {
    for (let x = 0; x <= SHEET.w - w; x++) {
      const score = within(sums, x, y, w, h) + within(sums, x + (w >> 2), y + (h >> 2), w >> 1, h >> 1) * 0.6; // better in the middle than at the edge
      if (score > best.score) best = { x, y, score };
    }
  }
  return { w, h, x: best.x, y: best.y, pixels, changed: within(sums, best.x, best.y, w, h) };
};

const DIM = 0.4;
const greyed = (pixels: Pixels): Pixels =>
  pixels.map((value, i) => (i % 4 === 3 ? value : ((pixels[i - (i % 4)] ?? 0) * 0.3 + (pixels[i - (i % 4) + 1] ?? 0) * 0.59 + (pixels[i - (i % 4) + 2] ?? 0) * 0.11) * DIM));
// It fades out towards the words on its left.
const fadeIn = (context: CanvasRenderingContext2D, { w, h }: Frame): void => {
  const veil = context.createLinearGradient(0, 0, w, 0);
  veil.addColorStop(0.12, 'rgba(0,0,0,0)');
  veil.addColorStop(0.48, '#000');
  Object.assign(context, { globalCompositeOperation: 'destination-over', fillStyle: 'rgba(26,20,48,.4)' });
  context.fillRect(0, 0, w, h);
  Object.assign(context, { globalCompositeOperation: 'destination-in', fillStyle: veil });
  context.fillRect(0, 0, w, h);
};
const develop = (shot: Shot, shut: boolean): HTMLCanvasElement => {
  const { x, y, w, h, pixels } = shot;
  const canvas = makeCanvas(w, h);
  const context = canvas.getContext('2d');
  context?.putImageData(new ImageData(new Uint8ClampedArray(shut ? greyed(pixels) : pixels), SHEET.w, SHEET.h), -x, -y);
  if (context !== null) fadeIn(context, shot);
  return canvas;
};
const TAKEN = new Map<string, HTMLCanvasElement>();
export const portraitOf = ({ creature, id }: Gene, shut: boolean): HTMLCanvasElement => {
  const { head, body, legs, tail } = creature.genome;
  const key = [head, body, legs, tail, ...creature.mutations, id, shut].join(' ');
  const known = TAKEN.get(key);
  if (known !== undefined) return known;
  const canvas = develop(lookAt(creature, id), shut);
  TAKEN.set(key, canvas);
  return canvas;
};
