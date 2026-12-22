import { makeCanvas } from './brush.ts';
import { hash } from '../places/plot.ts';

// The pictures on the buttons that are not attacks or areas: a small scene each (Nick's choice, D3), tall grass for stalking and scales for the guard (D2).
type Put = (x: number, y: number, w: number, h: number, colour: string) => void;
type Scene = (put: Put, w: number, h: number) => void;

const disc = (put: Put, [x, y, r]: readonly [number, number, number], colour: string): void => {
  for (let row = -r; row <= r; row++) {
    const half = Math.sqrt(Math.max(0, r * r - row * row));
    if (half > 0) put(x - half, y + row, half * 2, 1, colour);
  }
};
const line = (put: Put, [x1, y1, x2, y2]: readonly [number, number, number, number], colour: string, thick = 1): void => {
  const far = Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1), 1);
  for (let i = 0; i <= far; i++) put(x1 + ((x2 - x1) * i) / far, y1 + ((y2 - y1) * i) / far, thick, thick, colour);
};
const stars = (put: Put, w: number, h: number, colour: string): void => {
  for (let i = 0; i < 12; i++) put(hash(i, 41) * w, hash(i, 42) * h * 0.6, 1, 1, colour);
};
const ground = (put: Put, [w, h]: readonly [number, number], high: (x: number) => number, colour: string): void => {
  for (let x = 0; x < w; x++) put(x, h - high(x), 1, high(x) + 1, colour);
};
const shadow = (put: Put, rows: readonly string[], [left, top]: readonly [number, number], colour: string): void => {
  for (const [y, row] of rows.entries()) for (let x = 0; x < row.length; x++) if (row[x] === '#') put(left + x, top + y, 1, 1, colour);
};
const WOLF = [
  '...............##......',
  '...............#######.',
  '...............#######.',
  '.............#########.',
  '.....###..###########..',
  '..################.....',
  '.################......',
  '################.......',
  '###.###########........',
  '###..####..####........',
  '##.#####...####........',
  '...####.....####.......',
  '...##.#.....##.#.......',
  '....#####....#####.....',
];
const CAT = [
  '.##.................',
  '##...............#..',
  '##.............###..',
  '#.............####..',
  '##...........######.',
  '##...##....#########',
  '.##################.',
  '..###############...',
  '....############....',
  '....###########.....',
  '.....####.####......',
  '...######..###......',
  '...#####....####....',
  '...#######..#####...',
  '.....##.##...##.##..',
];

const begin: Scene = (put, w, h) => {
  for (let k = 0; k < 9; k++) {
    const turn = Math.PI * (1 + k / 8);
    line(put, [24, h - 8, 24 + Math.cos(turn) * 60, h - 8 + Math.sin(turn) * 60], '#d98a35', 3);
  }
  disc(put, [24, h - 8, 10], '#ffe08a');
  ground(put, [w, h], (x) => 7 + Math.sin(x / 12 + 2) * 3, '#7a3d0f');
  shadow(put, WOLF, [66, h - 23], '#40200a');
};
const union: Scene = (put, w, h) => {
  stars(put, w, h, '#a99be0');
  ground(put, [w, h], () => 5, '#2a2055');
  for (const [x, high] of [[12, h - 13], [78, h - 15]] as const) { // two towers and the bolt between them
    put(x - 4, h - high, 8, high, '#231a49');
    put(x - 6, h - high - 2, 12, 3, '#231a49');
    put(x - 1, h - high + 5, 3, 4, '#a6e05a');
  }
  let [x, y] = [15, 2];
  for (const [dx, dy] of [[8, 4], [-1, 3], [10, 3], [-1, 3], [9, 2]] as const) {
    line(put, [x, y, x + dx, y + dy], '#ffe98a', 2);
    x += dx;
    y += dy;
  }
};
const CUP = [[-6, 0, 12, 6], [-4, 6, 8, 4], [-9, 1, 3, 1], [-9, 1, 1, 5], [-8, 5, 3, 1], [6, 1, 3, 1], [8, 1, 1, 5], [5, 5, 3, 1]] as const;
const brags: Scene = (put, w, h) => {
  put(0, h - 12, w, 13, '#5c3d0b');
  put(0, h - 12, w, 1, '#c9922c');
  for (const x of [12, w - 12]) {
    const top = h - 30;
    for (const [dx, dy, wide, high] of CUP) put(x + dx, top + dy, wide, high, '#ffd268');
    put(x - 1, top + 10, 3, 5, '#e0a83a');
    put(x - 5, top + 15, 11, 3, '#e0a83a');
    put(x - 4, top + 1, 2, 6, '#fff0b8');
  }
  for (let i = 0; i < 12; i++) put(26 + hash(i, 61) * 42, 2 + hash(i, 62) * 20, 2, 1, ['#ffd268', '#ff9a6b', '#fff0b8'][i % 3] ?? '');
};
const lick: Scene = (put, w, h) => {
  disc(put, [78, 8, 5], '#ffe0c4');
  ground(put, [w, h], (x) => 11 + Math.sin(x / 13) * 3, '#c0698a');
  put(0, h - 7, w, 8, '#6e3350');
  for (let i = 0; i < 8; i++) put(hash(i, 51) * w, h - 6 + hash(i, 52) * 5, 7, 1, '#f0a8bf');
  shadow(put, CAT, [3, h - 21], '#40182c');
};
const feast: Scene = (put, w, h) => {
  disc(put, [20, h - 19, 9], '#ffb054');
  ground(put, [w, h], (x) => 7 + Math.sin(x / 10) * 2, '#5c1a18');
  const [bone, y] = ['#f0dcc0', h - 7];
  line(put, [50, y - 11, 80, y - 8], bone, 2);
  for (let k = 0; k < 6; k++) for (let q = 0; q < 10 - k * 0.6; q++) put(53 + k * 4 + Math.sin(q / 3) * 2.5, y - 10 + q + k * 0.4, 1, 1, bone);
  for (const [x, v] of [[34, 5], [44, 9], [61, 4]] as const) { // birds, waiting
    line(put, [x - 4, v - 2, x, v], '#40100f');
    line(put, [x, v, x + 4, v - 2], '#40100f');
  }
};
const GRASS = ['#3f7d35', '#2d5f2a', '#54963f'];
const stalk: Scene = (put, w, h) => { // tall grass, and something in it
  const eyes = h - 26;
  for (const x of [w - 31, w - 20]) {
    put(x, eyes, 6, 4, '#ffd84a');
    put(x + 1, eyes - 1, 4, 6, '#ffd84a');
    put(x + 2, eyes - 1, 2, 6, '#1a1408');
  }
  for (let x = -2; x < w + 2; x += 2) {
    const [high, lean] = [h * (0.45 + hash(x) * 0.5), (hash(x, 2) - 0.5) * 7];
    const parted = Math.abs(x - w + 23) < 10 && high > h - eyes - 6; // it looks out between the blades
    const top = parted ? eyes + 6 : h - high;
    line(put, [x, h, x + lean * (parted ? 0.4 : 1), top], GRASS[Math.floor(hash(x, 4) * 3)] ?? '', 2);
  }
};
// Big scales in nearly one colour: Nick wanted this one less busy.
const SCALE = 12;
const guard: Scene = (put, w, h) => {
  for (let row = Math.ceil(h / 9); row >= -1; row--) {
    for (let x = (row % 2 === 0 ? 0 : SCALE) - SCALE; x < w + SCALE; x += SCALE * 2) {
      disc(put, [x + 0.5, row * 9, SCALE], '#28668f');
      disc(put, [x + 0.5, row * 9 - 1, SCALE - 1], '#2f78a8');
    }
  }
};

const COVERS = {
  begin: { colours: ['#c2701f', '#74390a'], draw: begin }, union: { colours: ['#4b3a86', '#28204f'], draw: union }, brags: { colours: ['#8a5f16', '#513506'], draw: brags },
  lick: { colours: ['#a3506e', '#602a40'], draw: lick }, feast: { colours: ['#8f2f2a', '#521512'], draw: feast }, stalk: { colours: ['#1a3a1c', '#173316'], draw: stalk },
  guard: { colours: ['#2f78a8', '#184362'], draw: guard },
} as const satisfies Record<string, { colours: readonly [string, string]; draw: Scene }>;
export type CoverId = keyof typeof COVERS;
export const COVER_IDS = ['begin', 'union', 'brags', 'lick', 'feast', 'stalk', 'guard'] as const satisfies readonly CoverId[];
export const coloursOf = (id: CoverId): readonly [string, string] => COVERS[id].colours;

// Out of reach, only a trace of the picture is left.
const dull = (colour: string): string => {
  const [r = 0, g = 0, b = 0] = [1, 3, 5].map((at) => Number.parseInt(colour.slice(at, at + 2), 16));
  const light = (r * 0.3 + g * 0.59 + b * 0.11) / 255;
  return `rgb(${[42, 34, 62].map((low) => Math.round(low + light * 62)).join(' ')})`;
};
export const drawCover = (id: CoverId, [w, h]: readonly [number, number], put: Put): void => {
  put(0, 0, w, h, COVERS[id].colours[0]);
  COVERS[id].draw(put, w, h);
};
const DRAWN = new Map<string, HTMLCanvasElement>();
export const coverOf = (id: CoverId, [w, h]: readonly [number, number], shut: boolean): HTMLCanvasElement => {
  const key = `${id} ${w} ${h} ${shut}`;
  const known = DRAWN.get(key);
  if (known !== undefined) return known;
  const canvas = makeCanvas(w, h);
  const context = canvas.getContext('2d');
  if (context !== null) {
    drawCover(id, [w, h], (x, y, wide, high, colour) => {
      context.fillStyle = shut ? dull(colour) : colour;
      context.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(wide)), Math.max(1, Math.round(high)));
    });
  }
  DRAWN.set(key, canvas);
  return canvas;
};
