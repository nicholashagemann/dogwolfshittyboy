import { draw, geneOf, reachOf, SHEET } from '../art/animal.ts';
import type { Reach } from '../art/animal.ts';
import { bayer, hash, Plot } from '../places/plot.ts';
import { PODS } from '../places/lab.ts';
import type { PodSide } from '../places/lab.ts';
import { born, purebred } from '../rules/creature.ts';
import type { Creature } from '../rules/creature.ts';
import { PARTS } from '../rules/moves.ts';
import type { Part } from '../rules/moves.ts';
import type { SpeciesId } from '../rules/species.ts';
import { GOLD, INK, makeCanvas } from './brush.ts';
import { DOT, pictureOf } from './dots.ts';
import type { Pen } from './pen.ts';
import type { Box, Touch } from './pill.ts';

// What is in the two pods of the laboratory: the liquid, the animal in it, and a mark on each of its parts, gold if the cross takes that part from here.
const LIQUIDS = [
  { edge: '#9cf5b8', full: '#2f8a62', deep: '#1f6a4e', veil: 'rgba(80,220,150,.20)', bubble: '#a8ffc8' },
  { edge: '#8cf0e8', full: '#2a7f93', deep: '#1c5f74', veil: 'rgba(90,200,235,.20)', bubble: '#b4f6ff' },
] as const;
const EMPTY = { edge: '#3b4a56', full: '#1c2731', deep: '#161f28' } as const;
export const glowOf = (side: PodSide): string => LIQUIDS[side].bubble;
const { half, top: TOP, foot: FOOT } = PODS;
const WIDE = half * 2 + 1;
const HIGH = FOOT - TOP;

const canvasOf = (plot: Plot): HTMLCanvasElement => {
  const canvas = makeCanvas(plot.w, plot.h);
  canvas.getContext('2d')?.putImageData(new ImageData(plot.pixels, plot.w, plot.h), 0, 0);
  return canvas;
};
const crack = (plot: Plot): void => {
  for (const [from, to] of [[[12, 1], [24, 22]], [[24, 22], [15, 38]], [[24, 22], [38, 30]]] as const) plot.line([half + from[0], from[1]], [half + to[0], to[1]], [1, 1], '#7b8d9a');
};
type Filling = PodSide | 'empty' | 'broken';
const fill = (filling: Filling): HTMLCanvasElement => {
  const plot = new Plot({ left: 0, right: WIDE, top: 0, bottom: HIGH });
  const { edge, full, deep } = filling === 'empty' || filling === 'broken' ? EMPTY : LIQUIDS[filling];
  for (let y = 0; y < HIGH; y++) {
    for (let x = 0; x < WIDE; x++) {
      const [out, grain] = [Math.abs(x - half), bayer(x, y)];
      const near = (out / half) ** 7;
      if (out > half - 2 || (near > 0.3 && near > grain)) plot.dot(x, y, edge);
      else plot.dot(x, y, (y / HIGH) * 1.5 - 0.6 > grain ? deep : full);
    }
  }
  if (filling === 'broken') crack(plot);
  return canvasOf(plot);
};
const FILLED = new Map<Filling, HTMLCanvasElement>();
const fillingOf = (filling: Filling): HTMLCanvasElement => {
  const made = FILLED.get(filling) ?? fill(filling);
  FILLED.set(filling, made);
  return made;
};

const STILLS = new Map<string, HTMLCanvasElement>();
export const stillOf = (creature: Creature, tick: number): HTMLCanvasElement => {
  const shut = tick % 36 === 0 ? 3 : 10; // it blinks now and then
  const { head, body, legs, tail } = creature.genome;
  const key = [head, body, legs, tail, creature.secret, shut].join(' ');
  const known = STILLS.get(key);
  if (known !== undefined) return known;
  if (STILLS.size > 60) STILLS.clear();
  const canvas = makeCanvas(SHEET.w, SHEET.h);
  canvas.getContext('2d')?.putImageData(new ImageData(new Uint8ClampedArray(draw(geneOf(creature), { tick: shut })), SHEET.w, SHEET.h), 0, 0);
  STILLS.set(key, canvas);
  return canvas;
};
const REACHES = new Map<SpeciesId, Reach>();
const reachFor = (id: SpeciesId): Reach => {
  const known = REACHES.get(id) ?? reachOf(geneOf(born(purebred(id))));
  REACHES.set(id, known);
  return known;
};
export const fitIn = ({ front, back, top }: Reach, [w, h]: readonly [number, number]): number => Math.min(1, w / (front + back), h / top);
// Whole screen pixels for each of its pixels, or some come out wider than others.
export const crisp = ({ context }: Pen, scale: number): number => {
  const dots = context.getTransform().a;
  return Math.max(1, Math.floor(scale * dots + 0.001)) / dots;
};
// Both animals at one size, so you see which is bigger.
export const scaleOf = (ids: readonly SpeciesId[]): number => Math.min(1, ...ids.map((id) => fitIn(reachFor(id), [WIDE + 5, HIGH - 10])));

export type Pod = {
  readonly box: Box; readonly side: PodSide; readonly id: SpeciesId | null; readonly sure: boolean; // box: the glass; sure: false while it is only pointed at in the list
  readonly mix: Readonly<Partial<Record<Part, PodSide>>> | null; // which parent each part comes from, for the parts you choose; null while there is nothing to choose
  readonly open: boolean; readonly power: boolean; readonly drained: number; readonly tick: number; readonly scale: number; // open: another animal is being chosen; drained: 0 full to 1 gone
};
const FLOAT = 6; // how far its feet are above the bottom
const shiftOf = ({ side, scale }: Pod, { front, back }: Reach): number => Math.round(((back - front) / 2) * scale) * (side === 0 ? 1 : -1);
type Mark = { readonly part: Part; readonly box: Box };
const marksOf = (pod: Pod): Mark[] => {
  if (pod.id === null || pod.mix === null || pod.drained > 0) return [];
  const [reach, middle] = [reachFor(pod.id), PODS.x[pod.side]];
  return PARTS.filter((part) => pod.mix?.[part] !== undefined).map((part) => {
    const [ahead, up] = reach.spots[part];
    const x = middle + shiftOf(pod, reach) + ahead * pod.scale * (pod.side === 0 ? 1 : -1);
    const y = FOOT - FLOAT - up * pod.scale;
    return { part, box: [Math.max(middle - half + 8, Math.min(middle + half - 8, x)) - 8, Math.max(TOP + 8, Math.min(FOOT - 9, y)) - 8, 16, 16] };
  });
};
const paintMark = (pen: Pen, { part, box: [x, y] }: Mark, on: boolean): void => {
  const [ground, sign] = on ? [GOLD, '#2b1d3f'] : ['#4a5563', '#e8eef2'];
  pen.slab([x + 1.5, y + 1.5, 13, 13], INK, 6.5);
  pen.slab([x + 2.5, y + 2.5, 11, 11], ground, 5.5);
  const image = pictureOf(`aim ${part}`, undefined, (colour) => (colour === '#010101' ? sign : ground), `mark ${ground}`);
  const [w, h] = [image.width * DOT * 0.85, image.height * DOT * 0.85];
  pen.picture(image, [x + 8 - w / 2, y + 8 - h / 2, w, h]);
};

const paintAnimal = (pen: Pen, pod: Pod, id: SpeciesId): void => {
  const { context } = pen;
  const bob = Math.round(Math.sin(pod.tick / 9 + (pod.side === 0 ? 0 : 2)) * 1.5);
  context.save();
  context.globalAlpha = (1 - pod.drained) * (pod.sure ? 1 : 0.55);
  context.translate(PODS.x[pod.side] + shiftOf(pod, reachFor(id)), FOOT - FLOAT + bob);
  if (pod.side === 1) context.scale(-1, 1); // they face each other
  pen.picture(stillOf(born(purebred(id)), pod.tick), [-SHEET.x * pod.scale, -SHEET.y * pod.scale, SHEET.w * pod.scale, SHEET.h * pod.scale]);
  context.restore();
};
const paintLiquid = (pen: Pen, { box: [left, , w], side, drained, tick }: Pod): void => {
  const low = TOP + HIGH * drained;
  pen.rect(left, low, w, FOOT - low, LIQUIDS[side].veil);
  for (let i = 0; i < 9; i++) {
    const y = FOOT - ((tick * (0.7 + hash(i, 3) * 0.7) + hash(i) * 100) % HIGH);
    const x = left + 8 + hash(i, 7) * (w - 16) + Math.sin(tick / 6 + i) * 1.5;
    const size = i % 3 === 0 ? 2 : 1;
    if (y > low) pen.rect(Math.round(x), Math.round(y), size, size, LIQUIDS[side].bubble);
  }
};
const paintPlus = (pen: Pen, x: number): void => {
  const y = (TOP + FOOT) / 2;
  pen.rect(x - 9, y - 2, 19, 4, '#7b8d9a');
  pen.rect(x - 1.5, y - 9.5, 4, 19, '#7b8d9a');
};
const fillingFor = ({ side, id, power }: Pod): Filling => {
  if (!power && id === null) return 'broken';
  return id === null ? 'empty' : side;
};
export const paintPod = (pen: Pen, asked: Pod, touch: Touch): void => {
  const pod = { ...asked, scale: crisp(pen, asked.scale) };
  const [x, y, w, h] = pod.box;
  const full = pod.id !== null;
  pen.inside([x, y, w, h], 0, () => {
    pen.picture(fillingOf(fillingFor(pod)), [x, y, w, h]);
    if (pod.id !== null && pod.drained < 1) paintAnimal(pen, pod, pod.id);
    if (full) paintLiquid(pen, pod);
    pen.rect(x + 6, y + 5, 3, h - 14, full ? 'rgba(230,255,240,.55)' : 'rgba(200,220,230,.18)'); // light on the glass
    pen.rect(x + 11, y + 5, 1, h - 30, 'rgba(230,255,240,.3)');
  });
  if (pod.power && pod.id === null) paintPlus(pen, PODS.x[pod.side]);
  if (pod.open || touch !== 'none') pen.ring([x - 1, y - 1, w + 2, h + 2], pod.open ? GOLD : '#ffffff', 2, 2);
  for (const mark of marksOf(pod)) paintMark(pen, mark, pod.mix?.[mark.part] === pod.side);
};
