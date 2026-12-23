import { draw, geneOf, reachOf, SHEET } from '../art/animal.ts';
import { born, purebred } from '../rules/creature.ts';
import type { SpeciesId } from '../rules/species.ts';
import { bayer, hash, WORLD } from './plot.ts';
import type { Plot, Random } from './plot.ts';
import { around, clearing, peak, rock, skull } from './scenery.ts';

// Inside a thawing glacier, where the extinct wake up. The ones still in the wall are waiting their turn.
const { middle, h } = WORLD;
const ICE = ['#123a5e', '#1b5480', '#2b74a2', '#4697bd', '#70b8d2', '#a4d8e4', '#d8f1f4'];
const GROUND = 316;
const tone = (from: number, to: number, value: number): string | undefined => ICE[Math.max(from, Math.min(to, Math.floor(value)))];

// The way out: below 1 it is open air.
const mouth = (x: number, y: number): number => (Math.abs((x - middle) / 88) ** 2.2 + (Math.max(0, GROUND - y) / 120) ** 2) ** 0.45 + (hash(Math.floor(x / 7), 2) - 0.5) * 0.09;
const wall = (plot: Plot): void => {
  peakOutside(plot);
  for (let y = 0; y < GROUND + 2; y++)
    for (let x = plot.left; x < plot.right; x++) {
      const far = mouth(x, y);
      if (far < 1) continue;
      const facet = (hash(Math.floor((x + y * 0.4) / 23), Math.floor((y - x * 0.15) / 31)) - 0.5) * 1.5;
      const wave = Math.sin(x * 0.021 + Math.sin(y * 0.03) * 1.6) * 0.66 + Math.sin((x + y * 1.8) * 0.045) * 0.42;
      plot.dot(x, y, far < 1.08 ? tone(3, 6, 5 + facet) : tone(0, 6, 3.9 - (far - 1) * 1.9 + wave + facet + bayer(x, y)));
    }
};
const DAY = ['#8cc3df', '#b8dce8', '#e2f0ee', '#fdf3dc'];
const peakOutside = (plot: Plot): void => {
  for (let y = 180; y < GROUND + 2; y++) for (let x = middle - 100; x < middle + 100; x++) plot.dot(x, y, DAY[Math.max(0, Math.min(3, Math.floor((y - 200) / 32 + bayer(x, y))))]);
  peak(plot, [middle - 2, GROUND], 150, 56, ['#8ea6c4', '#a3b8d0', '#c4d6e4', '#fbfcfc']);
};

// Only the shape, in two shades of ice. Each is placed by its nose, so nothing sticks out of the ice.
type Spot = { readonly nose: number; readonly foot: number; readonly size: number; readonly flip: boolean; readonly shades: readonly [string, string] };
const SPOTS: readonly [Spot, Spot, Spot] = [
  { nose: 233, foot: 318, size: 0.82, flip: false, shades: ['#0f3352', '#1b4f78'] },
  { nose: 474, foot: 312, size: 0.8, flip: true, shades: ['#134064', '#1f5a86'] },
  { nose: 410, foot: 319, size: 0.74, flip: true, shades: ['#0c2b47', '#174a70'] },
];
const brightAt = (pixels: Uint8ClampedArray, i: number): number => [0.3, 0.59, 0.11].reduce((sum, part, c) => sum + part * (pixels[i + c] ?? 0), 0);
const freeze = (plot: Plot, id: SpeciesId, { nose, foot, size, flip, shades: [dark, light] }: Spot): void => {
  const gene = geneOf(born(purebred(id)));
  const x = nose + reachOf(gene).front * size * (flip ? 1 : -1);
  const pixels = draw({ ...gene, size: (gene.size ?? 1) * size }, { tick: 0, flip });
  for (let i = 0; i < pixels.length; i += 4) {
    if (pixels[i + 3] === 0) continue;
    const [px, py] = [(i / 4) % SHEET.w, Math.floor(i / 4 / SHEET.w)];
    const [wx, wy] = [x + (px - SHEET.x) * (flip ? -1 : 1), foot + py - SHEET.y];
    if (mouth(wx, wy) >= 1) plot.dot(wx, wy, brightAt(pixels, i) > 96 ? light : dark);
  }
};

const cracks = (plot: Plot): void => {
  for (const [x, y, long] of [[-90, 200, 60], [96, 190, 70], [196, 210, 60], [470, 196, 56], [560, 214, 70], [604, 180, 50]] as const) {
    let [a, b]: readonly [number, number] = [x, y];
    for (let i = 0; i < long / 7; i++) {
      const to = [a + (hash(i, x) - 0.42) * 13, b + 5 + hash(i, y) * 5] as const;
      plot.line([a, b], to, [1, 1], '#c4e8ee');
      if (hash(i, x + 3) > 0.72) plot.line(to, [to[0] + (hash(i, 5) - 0.5) * 26, to[1] + 9], [1, 1], '#a4d8e4');
      [a, b] = to;
    }
  }
};
const icicle = (plot: Plot, x: number): void => {
  const long = 20 + hash(x, 4) * 62 + (Math.abs(x - middle) > 110 ? 50 : 24);
  const top = 98 + hash(x, 6) * 12;
  for (let k = 0; k < long; k++) {
    const half = Math.max(0.5, (1 - k / long) * (3 + hash(x, 8) * 4));
    plot.rect(x - half, top + k, half * 2, 1, '#4697bd');
    plot.rect(x - half, top + k, half * 1.4, 1, '#a4d8e4');
    plot.rect(x - half, top + k, half * 0.7, 1, '#f2fbfb');
  }
};
const roof = (plot: Plot): void => {
  for (let x = WORLD.left + 4; x < plot.right; x += 9 + hash(x) * 13) icicle(plot, x);
  for (let x = WORLD.left - 8; x > plot.left; x -= 9 + hash(x) * 13) icicle(plot, x);
  for (let y = plot.top; y < 104; y++) for (let x = plot.left; x < plot.right; x++) plot.dot(x, y, tone(0, 3, 1.4 + (hash(x >> 4, y >> 3) - 0.5) * 1.4 + bayer(x, y)));
};

const floor = (plot: Plot, random: Random): void => {
  plot.fade(['#7fb2cc', '#98c6d8', '#b4d8e4', '#cde8ee'], GROUND, h);
  plot.clump([[middle, 330, 120]], ['#b9dde6', '#d9eff2', '#f4fbf8'], { rough: 0.1, flat: 0.1 }); // daylight
  for (const [x, y, r] of [[196, 338, 40], [468, 340, 46], [262, 398, 54], [420, 404, 44], [90, 392, 40], [590, 396, 46]] as const) {
    plot.clump([[x, y, r]], ['#2f7ba2', '#4a9abd', '#7cc0d6'], { rough: 0.1, flat: 0.13 });
    for (let i = 0; i < 5; i++) plot.rect(x - r * 0.5 + random() * r, y - 3 + random() * 6, 5 + random() * 8, 1, '#e8fbff');
  }
  around(plot, [[-70, 342, 15], [132, 344, 13], [540, 346, 15], [30, 410, 26], [640, 418, 30]], ([, y, size], at) => { rock(plot, [at, y], size, ['#2b74a2', '#4697bd', '#8ccbdc', '#e0f5f6']); });
  clearing(plot, ['#a5cfdc', '#bfe0e6']);
  skull(plot, [500, 346], 11);
};

export const glacier = (frozen: readonly [SpeciesId, SpeciesId, SpeciesId]) => (plot: Plot, random: Random): void => {
  wall(plot);
  for (const [i, spot] of SPOTS.entries()) freeze(plot, frozen[i] ?? frozen[0], spot);
  cracks(plot);
  roof(plot);
  floor(plot, random);
};
