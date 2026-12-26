import { makeCanvas } from './brush.ts';
import data from './dots.json' with { type: 'json' };

// Every picture on a button and every letter in the game, as rows of dots: half a step of the stage each, one size everywhere (Nick's choice).
// dots.json is made by prototype5/look/r5/bake.html from the drawings Nick picked, by r7/low-buttons.js: whatever starts with `low`, and by r6/bake.html: whatever starts with `plain`, the sleeping frog and bird, and the scales. Change a drawing there, never here.
export const DOT = 0.5;
type Picture = { readonly w: number; readonly h: number; readonly colours: readonly string[]; readonly dots: string };
export type PictureId = keyof typeof data.pictures;
const PICTURES: Readonly<Record<PictureId, Picture>> = data.pictures;
export const sizeOf = (id: PictureId): readonly [w: number, h: number] => [PICTURES[id].w, PICTURES[id].h];

// Colours go by letter; a number says how often one is repeated, and a full stop leaves a dot open.
const KEYS = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ!#$%&()*+,-/:;<=>?@[]^_{|}~';
type Run = (x: number, y: number, long: number, colour: string) => void;
export const drawPicture = (id: PictureId, run: Run): void => {
  const { w, colours, dots } = PICTURES[id];
  let at = 0;
  for (const [, key = '', times] of dots.matchAll(/(\D)(\d*)/g)) {
    const colour = colours[KEYS.indexOf(key)];
    for (let left = times === undefined || times === '' ? 1 : Number(times); left > 0;) {
      const long = Math.min(left, w - (at % w));
      if (colour !== undefined) run(at % w, Math.floor(at / w), long, colour);
      at += long;
      left -= long;
    }
  }
};

export const rgbOf = (colour: string): readonly [number, number, number] => {
  const [r = 0, g = 0, b = 0] = [1, 3, 5].map((at) => Number.parseInt(colour.slice(at, at + 2), 16));
  return [r, g, b];
};
export const mix = (from: string, to: string, much: number): string => {
  const [a, b] = [rgbOf(from), rgbOf(to)];
  return `#${a.map((value, i) => Math.round(value + ((b[i] ?? 0) - value) * much).toString(16).padStart(2, '0')).join('')}`;
};
// Out of reach, only a trace of the picture is left.
export const dull = (colour: string): string => {
  const [r, g, b] = rgbOf(colour);
  const light = (r * 0.3 + g * 0.59 + b * 0.11) / 255;
  return `#${[40, 45, 56].map((low) => Math.round(low + light * 62).toString(16).padStart(2, '0')).join('')}`;
};

const MADE = new Map<string, HTMLCanvasElement>();
const MOST = 900; // letters that count down or change colour would pile up for ever
export const keep = (key: string, [w, h]: readonly [number, number], paint: (context: CanvasRenderingContext2D) => void): HTMLCanvasElement => {
  const known = MADE.get(key);
  if (known !== undefined) return known;
  if (MADE.size > MOST) MADE.clear();
  const canvas = makeCanvas(Math.max(1, w), Math.max(1, h));
  const context = canvas.getContext('2d');
  if (context !== null) paint(context);
  MADE.set(key, canvas);
  return canvas;
};

// A picture stands on the bottom of its button. On a taller button its top row goes on upwards; on a lower one the top is cut off.
export const pictureOf = (id: PictureId, high: number = PICTURES[id].h, tint: (colour: string) => string = (colour) => colour, look = ''): HTMLCanvasElement => {
  const { w, h } = PICTURES[id];
  return keep(`${id} ${high} ${look}`, [w, high], (context) => {
    drawPicture(id, (x, y, long, colour) => {
      const top = high - h + y;
      context.fillStyle = tint(colour);
      context.fillRect(x, y === 0 ? Math.min(0, top) : top, long, y === 0 ? Math.max(1, top + 1) : 1);
    });
  });
};
