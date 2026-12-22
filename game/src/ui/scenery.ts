import type { AreaPlace } from '../places/places.ts';
import { hash } from '../places/plot.ts';
import { makeCanvas } from './brush.ts';

// What an area's button shows: a row of the area's own scenery along the bottom, in its own colours (Nick's choice, N).
const VIEW = { w: 93, h: 35 } as const;
type Tone = 'light' | 'dark' | 'spark' | 'deep';
type Put = (x: number, y: number, w: number, h: number, tone: Tone) => void;
type Draw = (put: Put) => void;

const disc = (put: Put, [x, y, r]: readonly [number, number, number], tone: Tone): void => {
  for (let row = -r; row <= r; row++) {
    const half = Math.sqrt(r * r - row * row);
    put(x - half, y + row, half * 2, 1, tone);
  }
};
const fir = (put: Put, x: number, high: number, tone: Tone): void => {
  for (let row = 0; row < high; row++) {
    const wide = 1 + (row % 5) + row / 4;
    put(x - wide / 2, VIEW.h - high + row, wide, 1, tone);
  }
};
const bareTree = (put: Put, x: number, high: number): void => {
  const top = VIEW.h - high;
  put(x, top, 2, high, 'dark');
  for (let k = 0; k < 4; k++) {
    put(x - 2 - k, top + 6 - k * 2, 2, 1, 'dark');
    put(x + 2 + k, top + 8 - k * 2, 2, 1, 'dark');
  }
};
const rowOf = (step: number, plant: (x: number) => void): void => { for (let x = -4; x < VIEW.w + 6; x += step) plant(x); };
const behind: Draw = (put) => { rowOf(9, (x) => { fir(put, x, 12 + hash(x, 0) * 7, 'light'); }); };
const woods: Draw = (put) => {
  behind(put);
  rowOf(12, (x) => { fir(put, x, 17 + hash(x, 1) * 7, 'dark'); });
};
const deadWoods: Draw = (put) => {
  behind(put);
  rowOf(12, (x) => { bareTree(put, x, 17 + hash(x, 1) * 7); });
  for (const x of [16, 47, 76]) { // toadstools that glow
    put(x, VIEW.h - 4, 1, 4, 'spark');
    put(x - 2, VIEW.h - 6, 5, 2, 'spark');
  }
};

const range = (put: Put, peaks: readonly number[], high: number, tone: Tone): void => {
  for (const [i, x] of peaks.entries()) {
    const tall = high + hash(i, peaks[0]) * 5;
    for (let row = 0; row < tall; row++) {
      put(x - row, VIEW.h - tall + row, row * 2 + 1, 1, tone);
      if (tone === 'light' && row < 5) put(x - row + Number(row > 3), VIEW.h - tall + row, row * 1.4 + 1, 1, 'spark'); // snow
    }
  }
};
const mountains: Draw = (put) => {
  range(put, [10, 38, 70, 92], 24, 'light');
  range(put, [-2, 24, 54, 82], 16, 'dark');
};

const plain: Draw = (put) => {
  for (let x = 0; x < VIEW.w; x++) {
    put(x, VIEW.h - 8 - Math.sin(x / 11) * 2, 1, 12, 'light');
    put(x, VIEW.h - 4 - hash(x) * 3, 1, 8, 'dark');
  }
  for (const [x, size] of [[20, 1], [44, 0.7]] as const) { // flat-topped trees
    put(x - 11 * size, VIEW.h - 20 * size - 2, 22 * size, 3, 'dark');
    put(x - 8 * size, VIEW.h - 22 * size - 2, 15 * size, 2, 'dark');
    put(x, VIEW.h - 18 * size, 2, 20, 'dark');
    put(x - 4 * size, VIEW.h - 16 * size, 4 * size, 1, 'dark');
  }
};
const savanna: Draw = (put) => {
  disc(put, [68, 20, 9], 'spark');
  plain(put);
};
const eclipse: Draw = (put) => {
  disc(put, [68, 20, 11], 'spark');
  disc(put, [68, 20, 9], 'deep');
  plain(put);
};

const bergs = (put: Put, snow: Tone): void => {
  for (const [x, high, tone] of [[26, 17, 'light'], [66, 20, 'light'], [88, 12, 'dark']] as const) {
    for (let row = 0; row < high; row++) {
      put(x - row * 1.6, VIEW.h - high + row - 3, row * 3.2 + 1, 1, tone);
      if (row < 5) put(x - row * 1.4, VIEW.h - high + row - 3, row * 2, 1, 'spark');
    }
  }
  for (let x = 0; x < VIEW.w; x++) put(x, VIEW.h - 6 - Math.sin(x / 8) * 2, 1, 12, snow);
};
const tundra: Draw = (put) => {
  for (let i = 0; i < 22; i++) put(hash(i) * VIEW.w, hash(i, 3) * 22, 1, 1, 'spark');
  bergs(put, 'spark');
};
const aurora: Draw = (put) => {
  for (let x = 0; x < VIEW.w; x++) {
    const y = 7 + Math.sin(x / 9) * 4;
    for (let k = 0; k < 7; k++) if (k > 4 || (x + k) % 2 === 1) put(x, y - k, 1, 1, k > 4 ? 'spark' : 'deep');
  }
  bergs(put, 'dark');
};

const palm = (put: Put, [x, high, side]: readonly [number, number, number], tone: Tone): void => {
  for (let k = 0; k < high; k++) put(x + Math.sin((k / high) * 1.4) * 3 * side, VIEW.h - k, 2, 1, tone);
  for (const [dx, dy] of [[-9, 3], [-7, -3], [-1, -5], [6, -4], [9, 2], [6, 6], [-6, 7]] as const) {
    for (let i = 0; i <= 9; i++) put(x + 3 * side + (dx * i) / 9, VIEW.h - high + (dy * i) / 9 + (i * i) / 27, 2, i < 6 ? 2 : 1, tone);
  }
};
const palms: Draw = (put) => {
  disc(put, [72, 9, 5], 'spark');
  for (let x = 0; x < VIEW.w; x++) put(x, VIEW.h - 6 - Math.sin(x / 7) * 2, 1, 12, 'light');
  for (const [x, high] of [[30, 17], [55, 15]] as const) palm(put, [x, high, 0.8], 'light');
  for (const each of [[8, 22, 1], [45, 18, -1], [80, 23, -1]] as const) palm(put, each, 'dark');
  for (let x = 0; x < VIEW.w; x++) put(x, VIEW.h - 3 - hash(x) * 2, 1, 6, 'dark');
};
const reed = (put: Put, i: number): void => {
  const [x, high, lean] = [i < 13 ? i * 2.4 - 2 : 63 + (i - 13) * 2.5, 10 + hash(i) * 13, (hash(i, 1) - 0.5) * 6];
  for (let k = 0; k <= high; k++) put(x + (lean * k) / high, VIEW.h - k, 1, 1, 'dark');
  if (hash(i, 2) > 0.55) put(x + lean - 0.5, VIEW.h - high - 1, 2, 5, 'deep');
};
const reeds: Draw = (put) => { // the sun goes down behind the water
  disc(put, [46, VIEW.h - 9, 9], 'spark');
  put(0, VIEW.h - 9, VIEW.w, 10, 'light');
  for (let k = 0; k < 4; k++) put(39 + k, VIEW.h - 8 + k * 2, 14 - k * 2, 1, 'spark');
  for (let i = 0; i < 6; i++) put(hash(i, 21) * VIEW.w, VIEW.h - 8 + hash(i, 22) * 7, 3 + hash(i, 23) * 7, 1, 'dark');
  for (let i = 0; i < 26; i++) reed(put, i);
};

type Scene = { readonly draw: Draw; readonly tones: Readonly<Record<Tone | 'sky', string>> };
const scene = (draw: Draw, [sky, light, dark, spark, deep = dark]: readonly [string, string, string, string, string?]): Scene => ({ draw, tones: { sky, light, dark, spark, deep } });
// Three mutated areas are plain until Nick has picked their new ones.
export const SCENES: Readonly<Partial<Record<AreaPlace, Scene>>> = {
  'wild woods': scene(woods, ['#2b6e4b', '#3c8a60', '#1d5237', '#5aa87a']),
  'wild mountains': scene(mountains, ['#566a8a', '#7488a8', '#3f506d', '#dfe8f5']),
  'wild jungle': scene(palms, ['#4a7a26', '#63983a', '#2f5517', '#d9e88a']),
  'wild delta': scene(reeds, ['#1c7583', '#33929f', '#0f4f5b', '#ffe0a0', '#6b4522']),
  'wild savanna': scene(savanna, ['#a8600f', '#c47c24', '#7e4508', '#ffd98a']),
  'wild tundra': scene(tundra, ['#3579ab', '#5596c6', '#235b86', '#e8f6ff']),
  'mutated woods': scene(deadWoods, ['#1c4a4c', '#2c6a69', '#113335', '#5fe0d0']),
  'mutated savanna': scene(eclipse, ['#8a1f22', '#ab3230', '#5e1016', '#ffb27a', '#2a0a14']),
  'mutated tundra': scene(aurora, ['#28406f', '#3c5a92', '#182a4e', '#a8f07a', '#5fae7c']),
};
const GREY: Scene['tones'] = { sky: '#3d3355', light: '#4b4066', dark: '#302845', spark: '#574b73', deep: '#302845' }; // beaten: nothing left to hunt there

const DRAWN = new Map<string, HTMLCanvasElement>();
export const sceneryOf = (place: AreaPlace, shut: boolean): HTMLCanvasElement | null => {
  const found = SCENES[place];
  if (found === undefined) return null;
  const key = `${place} ${shut}`;
  const known = DRAWN.get(key);
  if (known !== undefined) return known;
  const canvas = makeCanvas(VIEW.w, VIEW.h);
  const context = canvas.getContext('2d');
  const tones = shut ? GREY : found.tones;
  if (context !== null) {
    context.fillStyle = tones.sky;
    context.fillRect(0, 0, VIEW.w, VIEW.h);
    found.draw((x, y, w, h, tone) => {
      context.fillStyle = tones[tone];
      context.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
    });
  }
  DRAWN.set(key, canvas);
  return canvas;
};
