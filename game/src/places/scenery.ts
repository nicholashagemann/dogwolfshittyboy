import { bayer, hash, WORLD } from './plot.ts';
import type { Bounds, Plot, Random, Tones } from './plot.ts';

// The things places are made of.
type Point = readonly [number, number];
// Dice of their own for what stands outside the world, so that nothing inside it ever moves for a wider screen.
const outerDice = (...from: readonly number[]): Random => {
  const start = from.reduce((sum, each) => sum * 31 + each, 7);
  let throws = 0;
  return () => hash((throws += 1), start);
};
// The things of one place come round again, further out than any ordinary screen can see.
const ROUND = 850;
export const echoes = (plot: Bounds, x: number): number[] => {
  const [from, to] = [Math.ceil((plot.left - 200 - x) / ROUND), Math.floor((plot.right + 200 - x) / ROUND)];
  return Array.from({ length: Math.max(0, to - from) + 1 }, (_, i) => x + (Math.min(0, from) + i) * ROUND);
};
type Spot = readonly [x: number, ...rest: readonly (number | string)[]];
export const around = <const T extends Spot>(plot: Bounds, spots: readonly T[], put: (spot: T, at: number) => void): void => {
  for (const spot of spots) for (const at of echoes(plot, spot[0])) put(spot, at);
};
// A row of trees, evenly spread and never quite even, from one edge to the other.
type Row = Readonly<Record<'count' | 'step' | 'sway', number>>;
export const row = (plot: Bounds, random: Random, { count, step, sway }: Row, plant: (x: number, random: Random, i: number) => void): void => {
  for (let i = 0; i < count; i++) plant(WORLD.left + i * step + random() * sway, random, i);
  const [before, after] = [outerDice(count, step), outerDice(count, step, 1)];
  for (let i = -1; WORLD.left + (i + 1.5) * step > plot.left; i--) plant(WORLD.left + i * step + before() * sway, before, i);
  for (let i = count; WORLD.left + (i - 0.5) * step < plot.right; i++) plant(WORLD.left + i * step + after() * sway, after, i);
};
// Everything outside the world, in pieces: beside a stretch of it, and above or below if that stretch reaches its edge.
type Piece = { readonly x: number; readonly y: number; readonly share: number; readonly dice: Random };
const WIDE = 120;
const span = (low: number, up: number): number[] => Array.from({ length: Math.max(0, up - low) }, (_, i) => low + i);
const outside = (plot: Bounds, from: number, to: number): Piece[] => {
  const high = to - from;
  const columns = span(Math.floor((plot.left - WORLD.left) / WIDE), Math.ceil((plot.right - WORLD.left) / WIDE));
  const rows = span(from === WORLD.top ? Math.floor(plot.top / high) : 0, to > WORLD.bottom - 10 ? Math.ceil((plot.bottom - from) / high) : 1);
  return rows.flatMap((down) => columns.filter((across) => down !== 0 || across < 0 || across * WIDE >= WORLD.w)
    .map((across) => ({ x: WORLD.left + across * WIDE, y: from + down * high, share: WIDE / WORLD.w, dice: outerDice(across, down, high) })));
};
// The same number of things on every stretch of ground, or of sky.
type Spread = Readonly<Record<'count' | 'from' | 'to', number>>;
export const strew = (plot: Bounds, random: Random, { count, from, to }: Spread, drop: (x: number, y: number, random: Random, i: number) => void): void => {
  for (let i = 0; i < count; i++) drop(WORLD.left + random() * WORLD.w, from + random() * (to - from), random, i);
  for (const { x, y, share, dice } of outside(plot, from, to)) for (let i = 0; i < count * share; i++) drop(x + dice() * WIDE, y + dice() * (to - from), dice, i);
};
const SUN_EDGE = 0.86;
export const orb = (plot: Plot, [cx, cy]: Point, r: number, [core, rim]: readonly [string, string]): void => {
  for (let y = -r; y <= r; y++)
    for (let x = -r; x <= r; x++) {
      const d = Math.hypot(x, y) / r;
      if (d < 1) plot.dot(cx + x, cy + y, d < SUN_EDGE ? core : rim);
    }
};

export const cloud = (plot: Plot, [x, y]: Point, w: number, colours: Tones): void => {
  for (let k = 0; k < 6; k++) {
    const wide = w * (1 - Math.abs(k - 3.4) * 0.22);
    plot.rect(x - wide / 2 + hash(k, x) * 16, y + k * 2, wide, 2, colours[k > 3 ? 0 : 1]);
  }
};

export const hills = (plot: Plot, [base, height]: Point, wave: number, colour: string, lit?: string): void => {
  for (let x = plot.left; x < plot.right; x++) {
    const at = x - (x % 2);
    const top = Math.round(base - (Math.sin(at * wave) + Math.sin(at * wave * 2.3 + 1)) * height);
    plot.rect(x, top, 1, WORLD.h - top, colour);
    if (lit !== undefined) plot.rect(x, top, 1, 2, lit);
  }
};

// A mountain: bright on the left, dark on the right, with a ragged cap of snow.
export const peak = (plot: Plot, [x, foot]: Point, w: number, h: number, [dark, mid, light, snow]: readonly [string, string, string, string]): void => {
  for (let k = 0; k < h; k++) {
    const half = (k / h) * w * 0.5 + hash(k >> 2, x) * 3;
    const ridge = Math.sin(k * 0.21 + x) * 3 + (hash(k >> 3, x + 9) - 0.5) * half * 0.3;
    for (let i = Math.floor(-half); i <= half; i++) {
      const cap = k < h * 0.3 + (hash(i >> 2, x) - 0.5) * h * 0.22;
      const shade = i > ridge;
      const face = i < ridge - half * 0.45 && (i + k) % 9 < 3 ? mid : light;
      const icy = shade ? mid : snow;
      const stone = shade ? dark : face;
      plot.dot(x + i, foot - h + k, cap ? icy : stone);
    }
  }
};

export const conifer = (plot: Plot, [x, y]: Point, h: number, [dark, mid, light]: readonly [string, string, string]): void => {
  plot.rect(x - 1, y - h * 0.15, Math.max(2, h / 16), h * 0.15, dark);
  for (let k = 0; k < h * 0.9; k++) {
    const tier = (k % (h / 5)) / (h / 5);
    const half = (k / h) * h * 0.2 + tier * h * 0.09;
    for (let i = Math.floor(-half); i <= half; i++) {
      const leaf = i < -half * 0.2 && tier > 0.3 ? light : mid;
      plot.dot(x + i, y - h + k, i > half * 0.35 || tier < 0.2 ? dark : leaf);
    }
  }
};

// A great trunk with spreading roots. It can run off the top of the picture.
export const trunk = (plot: Plot, [x, foot]: Point, w: number, top: number, colours: Tones): void => {
  for (let y = top === WORLD.top ? plot.top : top; y < foot; y++) {
    const root = Math.max(0, 1 - (foot - y) / (w * 1.5)) ** 2;
    const half = (w / 2) * (1 + root * 1.3);
    for (let i = Math.floor(-half); i < half; i++) {
      const u = i / half;
      if (root > 0.35 && Math.sin(u * 9 + x) > 1.5 - root) continue; // gaps between the roots
      const bark = hash(Math.floor(i / 2 + Math.sin(y * 0.06) * 2), Math.floor(y / 11) + x);
      const tone = (0.8 - Math.abs(u + 0.35) * 0.75) * (colours.length - 1) + (bark - 0.5) * 1.5;
      plot.dot(x + i, y, colours[Math.max(0, Math.min(colours.length - 1, Math.round(tone)))]);
    }
  }
};

// A round leafy tree or a bush, built from a handful of clumps.
export const leafy = (plot: Plot, [x, y]: Point, size: number, leaves: Tones, bark?: string): void => {
  if (bark !== undefined) plot.line([x, y], [x + size * 0.05, y - size], [size * 0.2, size * 0.12], bark);
  const lift = bark === undefined ? size * 0.2 : size * 1.25;
  const balls = Array.from({ length: 7 }, (_, i): readonly [number, number, number] =>
    [x + (hash(i, x) - 0.5) * size * 1.5, y - lift - (hash(i, x + 5) - 0.4) * size * 0.75, size * (0.32 + hash(i, x + 8) * 0.22)]);
  plot.clump(balls, leaves);
};

export const acacia = (plot: Plot, [x, y]: Point, z: number, [dark, light]: readonly [string, string]): void => {
  plot.line([x, y], [x + 2, y - 16 * z], [4 * z, 3 * z], dark);
  for (const [dx, dy] of [[-13, -27], [16, -29], [1, -33]] as const) plot.line([x + 2, y - 14 * z], [x + dx * z, y + dy * z], [3, 2], dark);
  for (const [dx, dy, w, h] of [[-13, -28, 32, 6], [16, -30, 32, 6], [0, -35, 40, 8]] as const)
    for (let k = 0; k < h * z; k++) {
      const wide = w * z * Math.sqrt(Math.max(0, 1 - ((k - h * z * 0.7) / (h * z * 0.8)) ** 2)) + ((k * 7) % 3);
      plot.rect(x + dx * z - wide / 2, y + dy * z + k, wide, 1, k < 2 ? light : dark);
    }
};

// Bare branches, forking until they run out.
export const dead = (plot: Plot, from: Point, length: number, colour: string, [angle, width]: Point = [-Math.PI / 2, length / 7]): void => {
  if (length < 5) return;
  const to: Point = [from[0] + Math.cos(angle) * length, from[1] + Math.sin(angle) * length];
  plot.line(from, to, [width, width * 0.6], colour);
  const twist = hash(from[0], length) * 0.35;
  for (const [side, shrink] of [[-1, 0.7], [1, 0.62]] as const) dead(plot, to, length * shrink, colour, [angle + side * (0.38 + twist), width * 0.6]);
};

export const rock = (plot: Plot, [x, y]: Point, size: number, colours: Tones): void => {
  plot.clump([[x, y - size * 0.35, size * 0.75], [x + size * 0.6, y - size * 0.15, size * 0.5], [x - size * 0.6, y - size * 0.1, size * 0.45]], colours, { rough: 0.15, flat: 0.7 });
};

// The bones of something very large.
export const ribs = (plot: Plot, [x, y]: Point, size: number, [dark, light]: readonly [string, string]): void => {
  plot.line([x - size, y - size * 0.55], [x + size, y - size * 0.7], [3, 3], light);
  for (let i = 0; i < 7; i++) {
    const [left, tall] = [x - size * 0.85 + i * size * 0.27, size * (0.62 + Math.sin((i / 6) * Math.PI) * 0.25)];
    for (let k = 0; k < tall; k++) {
      const bend = Math.sin((k / tall) * Math.PI) * size * 0.16;
      plot.rect(left + bend, y - size * 0.6 + k - i * 0.6, 2, 1, k > tall * 0.7 ? dark : light);
    }
  }
};

export const skull = (plot: Plot, [x, y]: Point, size: number): void => {
  const [dark, light] = ['#a3937c', '#e6dcc2'];
  plot.clump([[x, y - size * 0.6, size * 0.6], [x + size * 0.55, y - size * 0.35, size * 0.36]], [dark, '#c4b69a', light, '#f6eed8'], { rough: 0.1 });
  plot.clump([[x + size * 0.12, y - size * 0.62, size * 0.17]], ['#1c1218', '#1c1218'], { rough: 0 });
  for (let i = 0; i < 3; i++) plot.rect(x + size * (0.45 + i * 0.16), y - size * 0.12, Math.max(1, size * 0.08), size * 0.2, light);
};

export const mushroom = (plot: Plot, [x, y]: Point, size: number, [stem, cap, spot]: readonly [string, string, string]): void => {
  plot.rect(x - size * 0.15, y - size * 0.7, Math.max(1, size * 0.3), size * 0.7, stem);
  for (let k = 0; k < size * 0.5; k++) {
    const half = size * 0.6 * Math.sqrt(Math.min(1, (k + 1) / (size * 0.4)));
    plot.rect(x - half, y - size * 1.1 + k, half * 2, 1, k < 1 ? spot : cap);
    if (k % 3 === 1) plot.rect(x - half * 0.4 + k, y - size * 1.1 + k, 1, 1, spot);
  }
};

export const vine = (plot: Plot, [x, top]: Point, length: number, [dark, light]: readonly [string, string]): void => {
  for (let k = top === WORLD.top ? plot.top : 0; k < length; k++) {
    const sway = Math.sin(k * 0.05 + x) * 4;
    plot.rect(x + sway, top + k, 2, 1, dark);
    if (((k % 7) + 7) % 7 < 3) plot.rect(x + sway + (((k % 14) + 14) % 14 < 7 ? -3 : 2), top + k, 3, 1, light);
  }
};

const blade = (plot: Plot, [x, y]: Point, h: number, bend: number, [dark, light]: readonly [string, string]): void => {
  for (let q = 0; q < h; q++) plot.dot(x + bend * (q / h) ** 2 * h * 0.5, y - q, q > h - 3 ? light : dark);
};
export type Growth = { readonly count: number; readonly tall: number; readonly colours: readonly [string, string]; readonly blades?: number; readonly from?: number; readonly to?: number };
// Grass, reeds and ferns. Never where the animals stand.
export const grass = (plot: Plot, random: Random, { count, tall, colours, blades = 4, from = 322, to = WORLD.h }: Growth): void => {
  const sow = (dice: Random, much: number, [left, wide, low]: readonly [number, number, number]): void => {
    const rows = Array.from({ length: much }, () => low + dice() * (to - from)).toSorted((a, b) => a - b);
    for (const y of rows.filter((each) => each < WORLD.floor - 12 || each > WORLD.floor + 16 + tall)) {
      const [x, near] = [left + dice() * wide, Math.min(1.7, 0.6 + (y - from) / 160)];
      for (let k = 0; k < blades; k++) blade(plot, [x + k * 2, y], tall * near * (0.6 + dice() * 0.6), (k / Math.max(1, blades - 1)) * 2 - 1, colours);
    }
  };
  sow(random, count, [WORLD.left, WORLD.w, from]);
  for (const { x, y, share, dice } of outside(plot, from, to)) sow(dice, Math.round(count * share), [x, WIDE, y]);
};

// The bare patch they fight on.
export const clearing = (plot: Plot, [edge, middle]: readonly [string, string], half = 236): void => {
  for (let y = -14; y <= 14; y++)
    for (let x = -half; x <= half; x++) {
      const d = Math.abs(x / half) ** 4 + (y / 14) ** 2;
      if (d < 1 - bayer(x + 400, y + 40) * 0.3) plot.dot(WORLD.middle + x, WORLD.floor + 1 + y, d < 0.62 - bayer(x + 400, y + 40) * 0.2 ? middle : edge);
    }
};

// Broken lines of light on water.
export const glints = (plot: Plot, random: Random, top: number, bottom: number, colours: Tones): void => {
  const lay = (dice: Random, much: number, [left, wide, low]: readonly [number, number, number]): void => {
    for (let i = 0; i < much; i++) {
      const y = low + dice() * (bottom - top);
      plot.rect(left + dice() * wide, y, 3 + dice() * Math.min(140, y - top) * 0.6, 1, colours[Math.floor(dice() * colours.length)]);
    }
  };
  lay(random, (bottom - top) * 7, [WORLD.left, WORLD.w, top]);
  for (const { x, y, share, dice } of outside(plot, top, bottom)) lay(dice, (bottom - top) * 7 * share, [x, WIDE, y]);
};

// Thin mist or slanting light: only some pixels change, so what is behind still shows.
export const mist = (plot: Plot, top: number, bottom: number, colour: string, thick = 0.4): void => {
  for (let y = top; y < bottom; y++) {
    const here = Math.sin(((y - top) / (bottom - top)) * Math.PI) * thick;
    for (let x = plot.left; x < plot.right; x++) if (bayer(x, y) < here + Math.sin(x * 0.02 + y * 0.1) * 0.08) plot.dot(x, y, colour);
  }
};
export const ray = (plot: Plot, x: number, w: number, bottom: number, colour: string): void => {
  for (let y = plot.top; y < bottom; y++) for (let i = 0; i < w; i++) if (bayer(x + i, y) < 0.3 * (1 - y / bottom)) plot.dot(x + i - y * 0.45, y, colour);
};

export const aurora = (plot: Plot, base: number, colours: Tones): void => {
  for (let x = plot.left; x < plot.right; x++) {
    const low = base + Math.sin(x * 0.017) * 22 + Math.sin(x * 0.041 + 2) * 9;
    const tall = 46 + Math.sin(x * 0.09) * 12 + hash(x >> 1) * 14;
    for (let k = 0; k < tall; k++) if (bayer(x, Math.floor(low - k)) < 0.85 * (1 - k / tall)) plot.dot(x, low - k, colours[Math.floor((k / tall) * colours.length)]);
  }
};

export const stencil = (plot: Plot, [x, y]: Point, rows: readonly string[], colours: Readonly<Record<string, string>>): void => {
  for (const [j, line] of rows.entries()) for (let i = 0; i < line.length; i++) plot.dot(x + i, y + j, colours[line.charAt(i)]);
};
