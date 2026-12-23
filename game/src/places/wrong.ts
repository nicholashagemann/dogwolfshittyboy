import { bayer, hash, WORLD } from './plot.ts';
import type { Plot, Tones } from './plot.ts';
import { stencil } from './scenery.ts';

// What only turns up the second time round: webs, spiders, toadstools as tall as trees, and things with a head too many.
type Point = readonly [number, number];
const steps = (n: number): readonly number[] => Array.from({ length: n }, (_, i) => i);
const at = ([x, y]: Point, angle: number, far: number): Point => [x + Math.cos(angle) * far, y + Math.sin(angle) * far];

// A great branch, crooked, with twigs.
export const bough = (plot: Plot, [x, y]: Point, side: number): void => {
  const curve = (q: number): number => y + Math.sin(q * 0.05) * 7 + q * 0.06;
  for (let q = 0; q < 142; q++) {
    const thick = 11 * (1 - q / 142) ** 0.8 + 1.5;
    plot.rect(x + side * q, curve(q) - thick / 2, 1, thick, '#121a24');
    plot.rect(x + side * q, curve(q) - thick / 2, 1, 1, '#3a4c54');
  }
  for (const [q, up, out] of [[44, -26, 16], [84, -17, 14], [104, 13, 12], [66, 12, 9]] as const) {
    const knee: Point = [x + side * (q + out * 0.5), curve(q) + up * 0.6];
    plot.line([x + side * q, curve(q)], knee, [3, 2], '#121a24');
    plot.line(knee, [x + side * (q + out * 1.4), curve(q) + up], [2, 1], '#121a24');
  }
};

// A web in the corner between a tree and its branch. One edge follows the bark, the other hangs from the wood above.
type Corner = { readonly corner: Point; readonly along: number; readonly down: number; readonly side: number };
const between = ([a, b]: Point, [c, d]: Point, t: number): Point => [a + (c - a) * t, b + (d - b) * t];
export const web = (plot: Plot, { corner: [x, y], along, down, side }: Corner, colour: string): void => {
  const ends = steps(8).map((i): Point => {
    const turn = (i / 7) * (Math.PI / 2);
    const far = 1 - Math.sin(turn * 2) * 0.16; // the outer thread is slack
    return [x + side * Math.sin(turn) * along * far, y + Math.cos(turn) * down * far + (i === 7 ? 4 : 0)];
  });
  for (const end of ends) plot.line([x, y], end, [1, 1], colour);
  for (const [i, end] of ends.entries()) {
    const next = ends[i + 1];
    if (next === undefined) continue;
    for (const ring of [0.2, 0.36, 0.52, 0.68, 0.84, 1]) {
      const sag = between([x, y], between(end, next, 0.5), ring * 0.9);
      plot.line(between([x, y], end, ring), sag, [1, 1], colour);
      plot.line(sag, between([x, y], next, ring), [1, 1], colour);
    }
  }
};

export const spider = (plot: Plot, [x, y]: Point, size: number, thread: string): void => {
  plot.rect(x, plot.top, 1, y - size - plot.top, thread);
  for (const side of [-1, 1])
    for (const i of steps(4)) {
      const knee: Point = [x + side * size * (1.3 + (i % 3) * 0.25), y - size * (1.3 - i * 0.55)];
      plot.line([x + side * size * 0.4, y - size * 0.1 + i * 2], knee, [2, 1], '#0b1018');
      plot.line(knee, [knee[0] + side * size * 0.35, knee[1] + size * 1.15], [1, 1], '#0b1018');
    }
  plot.clump([[x, y - size * 0.45, size * 0.8], [x, y + size * 0.5, size * 0.48]], ['#0b1018', '#1a2230', '#344256'], { rough: 0.1 });
  plot.rect(x - 1, y - size * 0.6, 3, 2, '#d8323a');
  for (const [dx, dy] of [[-3, 0], [2, 0], [-1, 2], [1, 3], [-4, 3], [4, 2]] as const) plot.dot(x + dx, y + size * 0.5 + dy, '#f6ff9c'); // too many eyes
};

const CROW = [
  '...##......##...', '..####....####..', '###o##....##o###', '...###....###...', '....###..###....', '....########....', '....#########...', '....##########..',
  '.....##########.', '......##########', '.......###..####', '........#.#...##', '........#.#.....'];
export const crow = (plot: Plot, spot: Point, colour = '#0b1018'): void => stencil(plot, spot, CROW, { '#': colour, o: '#f0483a' });

// Something it is keeping for later. One hoof still shows.
export const cocoon = (plot: Plot, [x, top]: Point, long: number): void => {
  plot.rect(x, top, 1, long, '#8fb0ac');
  const y = top + long;
  plot.line([x + 2, y + 24], [x + 6, y + 37], [4, 3], '#5a4034');
  plot.rect(x + 4, y + 37, 6, 4, '#14181e');
  plot.clump([[x, y + 5, 6], [x, y + 14, 9], [x + 1, y + 23, 6]], ['#4a6668', '#86a4a0', '#b8d0c8', '#e2f0e6'], { rough: 0.2, flat: 1.1 });
  for (const k of steps(6)) plot.line([x - 8, y + 2 + k * 5], [x + 8, y + 5 + k * 4], [1, 1], '#5f7e7e');
};

// A toadstool: a bent stalk, gills, and a spotted cap.
type Fungus = { readonly tall: number; readonly wide: number; readonly cap: Tones; readonly stalk: Tones; readonly spot: string; readonly bend?: number };
const shade = (tones: Tones, light: number, x: number, y: number): string | undefined => tones[Math.max(0, Math.min(tones.length - 1, Math.floor(light * tones.length + bayer(x, y) - 0.5)))];
export const toadstool = (plot: Plot, [x, foot]: Point, { tall, wide, cap, stalk, spot, bend = 0 }: Fungus): void => {
  const [high, half] = [wide * 0.36, wide / 2];
  const rim = foot - tall + high;
  for (let y = Math.floor(rim); y < foot; y++) {
    const t = (foot - y) / (foot - rim);
    const thick = wide * (0.1 + 0.07 * (1 - t) ** 3);
    for (let i = Math.floor(-thick); i < thick; i++) plot.dot(x + i + Math.sin(t * Math.PI) * bend, y, shade(stalk, 0.85 - (i / thick + 1) * 0.42 - (t > 0.86 ? 0.3 : 0), x + i, y));
  }
  for (let i = Math.floor(-half); i <= half; i++) {
    const u = i / half;
    const [top, under] = [high * Math.sqrt(1 - u * u), high * 0.2 * Math.sqrt(1 - u * u)];
    for (let k = Math.floor(-under); k < 0; k++) plot.dot(x + i, rim - k, Math.abs(i) % 4 < 1 ? stalk[0] : stalk[1]);
    for (let k = 0; k <= top; k++) plot.dot(x + i, rim - k, shade(cap, 0.36 + (k / high) * 0.5 - u * 0.34, x + i, Math.floor(rim - k)));
  }
  for (const [u, v, r] of [[-0.55, 0.3, 0.07], [-0.2, 0.62, 0.1], [0.24, 0.32, 0.08], [0.5, 0.52, 0.055], [-0.08, 0.18, 0.045], [0.74, 0.2, 0.045]] as const)
    plot.clump([[x + u * half, rim - v * high, r * wide]], [spot, spot], { rough: 0, flat: 0.72 });
};

export const palm = (plot: Plot, [x, foot]: Point, tall: number, lean: number, [bark, leaf]: readonly [string, string]): void => {
  const top: Point = [x + lean, foot - tall];
  for (let k = 0; k < tall; k++) plot.rect(x + lean * (k / tall) ** 2 - 1, foot - k, 3 + (k % 6 < 2 ? 1 : 0), 1, bark);
  for (const i of steps(9)) { // the leaves go up, out, and hang
    const [angle, long] = [-Math.PI * (0.04 + (i / 8) * 0.92), tall * (0.34 + hash(i, x) * 0.1)];
    for (let q = 0; q < long * 1.25; q++) {
      const t = q / (long * 1.25);
      const [px, py] = [top[0] + Math.cos(angle) * q * (1 - t * 0.2), top[1] + Math.sin(angle) * q * (1 - t * 0.45) + t * t * long * 0.75];
      plot.rect(px, py, 2, 2 + (q % 3) * 1.6 * Math.sin(t * Math.PI), leaf);
    }
  }
};

// A fungus that grows out of the bark like a little roof.
export const shelf = (plot: Plot, [x, y]: Point, wide: number, tones: Tones): void => {
  for (let i = Math.floor(-wide / 2); i <= wide / 2; i++) {
    const u = (i / wide) * 2;
    const high = wide * 0.26 * Math.sqrt(1 - u * u);
    for (let k = 0; k <= high; k++) plot.dot(x + i, y - k, shade(tones, 0.4 + (k / wide) * 2 - u * 0.2, x + i, y - k));
    plot.rect(x + i, y + 1, 1, 2 * Math.sqrt(1 - u * u), '#0c2a34');
  }
};

// An arm with suckers, coming up out of the water.
export const tentacle = (plot: Plot, [x, foot]: Point, tall: number, side: number): void => {
  let [px, py, angle] = [x, foot - tall * 0.08, -Math.PI / 2 - side * 0.35];
  const long = tall * 1.75;
  for (let q = 0; q < long; q++) {
    const t = q / long;
    const thick = tall * 0.13 * (1 - t) + 1.4;
    plot.clump([[px, py, thick]], ['#3c2348', '#5a3464', '#7f4f80', '#a8749c'], { rough: 0 });
    if (q % 6 === 0 && t < 0.93) plot.clump([[...at([px, py], angle + side * 1.57, thick * 0.75), Math.max(1.2, thick * 0.36)]], ['#d8a8b8', '#f6d8d8'], { rough: 0 });
    [px, py] = at([px, py], angle, 1);
    angle += side * (0.012 + (t > 0.45 ? (t - 0.45) * 0.21 : 0)) * (90 / tall);
  }
  const wide = tall * 0.17;
  for (let k = 0; k < tall * 0.12; k++) for (let i = Math.floor(-wide); i < wide; i++) if (bayer(x + i, k) < 0.55 + k * 0.12) plot.dot(x + i, foot + k - 1, '#33585a'); // the water closes round it
  for (const [grow, dy] of [[1, -1], [1.5, 2]] as const) plot.rect(x - wide * grow, foot + dy, wide * 2 * grow, 1, '#a4b894');
};

// Still water: what stands above the line hangs below it, darker and broken up.
export const reflect = (plot: Plot, line: number, depth: number, strength = 0.5): void => {
  for (let k = 0; k < depth; k++)
    for (let x = 0; x < plot.w; x++) {
      const from = ((line - plot.top - 1 - Math.floor(k * 1.3)) * plot.w + Math.min(plot.w - 1, Math.max(0, x + Math.round(Math.sin(k * 1.1) * k * 0.09)))) * 4;
      const to = ((line - plot.top + k) * plot.w + x) * 4;
      const keep = strength * (1 - (k / depth) ** 2);
      for (const c of [0, 1, 2]) plot.pixels[to + c] = (plot.pixels[to + c] ?? 0) * (1 - keep) + (plot.pixels[from + c] ?? 0) * keep * 0.85;
    }
};

// A mountain with its top gone. It is full to the brim, and it runs over.
type Fire = { readonly x: number; readonly top: number; readonly tall: number };
const cone = (plot: Plot, { x, top, tall }: Fire, [dark, mid, light]: readonly [string, string, string]): void => {
  for (let k = 0; k < tall; k++) {
    const [half, ridge] = [25 + (k / tall) ** 1.5 * tall * 1.02 + hash(k >> 2, x) * 3, Math.sin(k * 0.17) * 5 + 6];
    for (let i = Math.floor(-half); i <= half; i++) {
      if (k < 5 + Math.sin(i * 0.5) * 2 - Math.abs(i) * 0.12) continue; // the broken lip
      const face = hash(Math.floor((i / half) * 13), 4) > 0.55 ? mid : light;
      plot.dot(x + i, top + k, i > ridge ? dark : face);
    }
  }
};
const lava = (plot: Plot, { x, top, tall }: Fire): void => {
  for (const [start, lean, long] of [[-9, -0.42, 1], [6, 0.3, 0.92], [15, 0.72, 0.62], [-2, -0.06, 0.7]] as const)
    for (let k = 4; k < tall * long; k++) {
      const [cx, thick] = [x + start + k * lean * (0.6 + (k / tall) * 0.7) + Math.sin(k * 0.13 + start) * 4, (2 + (k / tall) * 4) * (long === 1 ? 1 : Math.min(1, (tall * long - k) / 14))]; // the short ones cool down to a point
      plot.rect(cx - thick, top + k, thick * 2, 1, '#d8401f');
      plot.rect(cx - thick / 2, top + k, thick, 1, k % 9 < 6 ? '#ffb03a' : '#fff2a0');
    }
};
export const volcano = (plot: Plot, [x, foot]: Point, tall: number, stone: readonly [string, string, string]): void => {
  const fire: Fire = { x, top: foot - tall, tall };
  const smoke = steps(11).map((i): readonly [number, number, number] => [x + 6 + i * 7 + Math.sin(i * 2.1) * 9, fire.top - 12 - i * 14, 17 + i * 4]);
  plot.clump(smoke, ['#2a1428', '#3c1c30', '#4c2436', '#64303c'], { rough: 0.25 });
  cone(plot, fire, stone);
  plot.clump([[x, fire.top + 6, 22]], ['#f08a34', '#ffc24a', '#fff2a0'], { rough: 0.2, flat: 0.2 });
  lava(plot, fire);
};

// The one piece of land left. Both animals fit on it, however far the camera pulls back.
const MUD = ['#3d4030', '#57583c', '#74704a', '#8f875c', '#a69c6c'];
export const island = (plot: Plot, half: number): void => {
  for (let y = -24; y <= 26; y++)
    for (let i = -half; i <= half; i++) {
      const [u, x] = [i / half, WORLD.middle + i];
      const shore = Math.abs(u) ** 5 + (y / (22 + hash(x >> 4) * 4)) ** 2;
      if (shore >= 1.12) continue;
      if (shore >= 1) plot.dot(x, WORLD.floor + y, bayer(x, y + 40) < 0.5 ? '#8fa88c' : '#4a6c62'); // where the water laps
      else plot.dot(x, WORLD.floor + y, MUD[Math.max(0, Math.min(4, Math.floor(3.6 - shore * 2.4 + bayer(x, y + 40) + (hash(x >> 2, y >> 1) - 0.5) * 0.9)))]);
    }
};
