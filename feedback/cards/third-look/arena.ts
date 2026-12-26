import { draw, geneOf, reachOf, SHEET } from '../art/animal.ts';
import { born, purebred } from '../rules/creature.ts';
import type { SpeciesId } from '../rules/species.ts';
import { bayer, hash, WORLD } from './plot.ts';
import type { Plot, Random, Tones } from './plot.ts';
import { around, aurora, clearing, cloud, dead, glints, grass, leafy, orb, peak, ribs, rock, row, skull, strew } from './scenery.ts';

// The home of a boss. Belongs in game/src/places/. The area gives the arena, the boss gives what lies about in it: any boss can move in anywhere.
const { horizon, h } = WORLD;
const middle = WORLD.middle - 30; // the door stands in the gap between the two who fight
type Point = readonly [number, number];
type Round = 'wild' | 'mutated';
type Seat = { readonly round: Round; readonly wall: (x: number) => number; readonly foot: number }; // wall: how high it stands at x
type Boss = 'mammoth' | 'megatherium';

// ---------- what bosses' things are made of ----------
const horn = (plot: Plot, [a, b, c]: readonly [Point, Point, Point], [from, to]: Point, tones: Tones): void => { // a tusk, a claw or a trunk: round, bent, and thinner at its end
  const steps = Math.ceil((Math.hypot(b[0] - a[0], b[1] - a[1]) + Math.hypot(c[0] - b[0], c[1] - b[1])) / 1.5);
  const balls = Array.from({ length: steps + 1 }, (_, i) => {
    const t = i / steps;
    const at = (k: 0 | 1): number => (1 - t) ** 2 * a[k] + 2 * t * (1 - t) * b[k] + t * t * c[k];
    return [at(0), at(1), from + (to - from) * t] as const;
  });
  plot.clump(balls, tones, { rough: 0.08 });
};
const IVORY = { wild: ['#8a7358', '#bfa67c', '#e6d5aa', '#fbf3d8'], mutated: ['#4f4a58', '#857f86', '#b9b4a8', '#e4dfcb'] } as const;
const BLOOD = ['#4a0f20', '#7f1a2c', '#b3303a'] as const;
const print = (plot: Plot, [x, y]: Point, wide: number, colours: readonly [string, string]): void => {
  plot.clump([[x, y + 1, wide]], [colours[1], colours[1]], { rough: 0, flat: 0.34 });
  plot.clump([[x, y, wide - 1]], [colours[0], colours[0]], { rough: 0, flat: 0.32 });
};
const PRINT = { wild: ['#a3bfd2', '#ffffff'], mutated: ['#5c7a90', '#b4c8d0'] } as const;
const DARK = { wild: ['#0f2338', '#1a3550'], mutated: ['#05070f', '#0d1424'] } as const;
const den = (plot: Plot, foot: number, [wide, tall]: Point, round: Round, rim?: Tones, dark: Readonly<Record<Round, Tones>> = DARK): void => {
  for (let y = -tall; y <= 3; y++) for (let x = -wide - 9; x <= wide + 9; x++) {
    const far = Math.hypot(x / wide, Math.min(0, y) / tall) + (hash((x + 200) >> 2, (y + 200) >> 2) - 0.5) * 0.08;
    if (far < 1) plot.dot(middle + x, foot + y, dark[round][Number(far > 0.72 + bayer(x + 200, y + 200) * 0.2)]);
    else if (rim !== undefined && far < 1.16) plot.dot(middle + x, foot + y, rim[Math.floor(hash((x + 200) >> 1, (y + 200) >> 1) * rim.length)]);
  }
};

// ---------- mammoth: a gate of tusks, wool on everything it rubs against, hay, round feet ----------
const WOOL = { wild: ['#4a2a1c', '#7a4a2c', '#a86e40'], mutated: ['#241a24', '#43303a', '#6a4c4c'] } as const;
const tuft = (plot: Plot, [x, y]: Point, size: number, round: Round): void => {
  for (let i = 0; i < size; i++) {
    const long = size * (0.7 + hash(i, x) * 0.9);
    for (let k = 0; k < long; k++) plot.dot(x + i - size / 2 + Math.sin(k / 5 + i) * 1.2, y + k, WOOL[round][k < 2 ? 2 : Number(hash(i, 3) > 0.45)]);
  }
};
const hay = (plot: Plot, random: Random, [x, y]: Point, size: number, round: Round): void => {
  const [dark, mid, light] = round === 'wild' ? ['#7a6a34', '#b09a4c', '#e0cb7c'] : ['#2e3a3a', '#52605a', '#87927c'];
  plot.clump([[x, y - size * 0.3, size * 0.8], [x - size * 0.7, y - size * 0.1, size * 0.5], [x + size * 0.7, y - size * 0.1, size * 0.5]], [dark, mid, mid], { rough: 0.6, flat: 0.6 });
  for (let i = 0; i < size * 2.4; i++) {
    const [px, py] = [x + (random() - 0.5) * size * 2.3, y - random() * size * 0.75];
    plot.line([px, py], [px + (random() - 0.5) * 9, py - random() * 6], [1, 1], i % 3 === 0 ? dark : light);
  }
};
const mammoth = (plot: Plot, random: Random, { round, foot, wall }: Seat): void => {
  den(plot, foot, [46, 62], round);
  for (const [x, w] of [[258, 12], [273, 9], [290, 13], [308, 9], [322, 11]] as const) tuft(plot, [x, foot - 58 + Math.abs(x - middle) * 0.45], w, round); // it squeezed in
  const tones = IVORY[round];
  for (const side of [-1, 1] as const) {
    horn(plot, [[middle + side * 62, foot + 6], [middle + side * 112, foot - 118], [middle + side * 9, foot - 138]], [10, 2], tones);
    horn(plot, [[middle + side * 112, foot + 8], [middle + side * 160, foot - 74], [middle + side * 104, foot - 108]], [7, 1.5], tones);
    rock(plot, [middle + side * 64, foot + 9], 12, round === 'wild' ? ['#8fb4cc', '#c2dae6', '#f4fafb'] : ['#33506c', '#557790', '#9db6c0']);
    rock(plot, [middle + side * 109, foot + 10], 9, round === 'wild' ? ['#8fb4cc', '#c2dae6', '#f4fafb'] : ['#33506c', '#557790', '#9db6c0']);
    for (let i = 0; i < 4; i++) { // where it whets its tusks
      const [x, y] = [middle + side * (178 + i * 11), foot - Math.min(74, wall(middle + side * 178) * 0.6) + i * 5];
      plot.line([x, y], [x + side * 22, y + 38], [2, 1], round === 'wild' ? '#4f86ad' : '#101a30');
      plot.line([x + 2, y], [x + side * 22 + 2, y + 38], [1, 1], round === 'wild' ? '#f4fbfb' : '#6f93aa');
    }
  }
  hay(plot, random, [204, foot + 14], 22, round);
  hay(plot, random, [384, foot + 12], 17, round);
  for (const [x, y, w] of [[286, 340, 9], [316, 337, 8], [348, 341, 9], [268, 384, 12], [312, 392, 13], [372, 386, 12], [420, 398, 14], [214, 396, 13]] as const) print(plot, [x, y], w, PRINT[round]);
  if (round === 'wild') return;
  for (const side of [-1, 1] as const) horn(plot, [[middle + side * 40, foot - 126], [middle + side * 26, foot - 134], [middle + side * 9, foot - 138]], [4.4, 2], BLOOD);
  for (const [x, y, long] of [[254, foot - 122, 13], [268, foot - 130, 22], [308, foot - 131, 17], [322, foot - 124, 9]] as const) plot.rect(x, y, 2, long, '#7f1a2c');
  skull(plot, [160, foot + 14], 15);
  skull(plot, [352, foot + 14], 12);
};

// ---------- giant sloth: it digs its house, sharpens its claws on it, and strips every tree ----------
const SOIL = { wild: ['#4a3226', '#6e4c36', '#94694a', '#b98c64'], mutated: ['#1e1a28', '#322a38', '#4c404a', '#6c5c5e'] } as const;
const GROOVE = { wild: ['#4a2a1e', '#e8c890'], mutated: ['#0c1216', '#8a9a84'] } as const;
const TURF_HANGS = 19; // the longest blades that hang over the edge of the bank
// Three at a time, always, and on the clay only: they start below the grass and stop above the water. Tells where the three end.
const claws = (plot: Plot, { round, wall, foot }: Seat, [x, up]: Point, [size, lean]: Point): readonly Point[] => {
  const [dark, light] = GROOVE[round];
  const top = Math.min(up, ...[0, 1, 2].flatMap((i) => [0, lean + 7].map((dx) => wall(x + i * 11 + dx) - TURF_HANGS + Math.abs(i - 1) * 4))); // how high above the water the middle one starts
  const long = Math.min(size, top - 13);
  return [0, 1, 2].map((i): Point => {
    const [y, end] = [foot - top + Math.abs(i - 1) * 4, long - Math.abs(i - 1) * 7];
    const at = (k: number): number => x + i * 11 + lean * (k / long) + Math.sin(k / 13) * 2;
    for (let k = 0; k < end; k++) {
      const thick = 1 + Math.round(Math.sin((k / long) * Math.PI) * 4);
      plot.rect(at(k), y + k, thick, 1, dark);
      plot.rect(at(k) + thick, y + k, 1, 1, light);
    }
    return [at(end - 6) + 1, y + end - 6];
  });
};
const stripped = (plot: Plot, [x, foot]: Point, tall: number, lean: number, round: Round): void => { // bark below, bare wood above
  const [bark, wood] = round === 'wild' ? [['#4a3226', '#6e4c36', '#86603f'], ['#b98c5c', '#dfb882', '#f6dcab']] as const : [['#17131f', '#2a2230', '#40343f'], ['#5c5660', '#8c8684', '#bdb6a6']] as const;
  const at = (t: number): Point => [x + lean * t * t, foot - tall * t];
  const width = tall / 13;
  horn(plot, [at(0), [x, foot - tall * 0.5], at(1)], [width, width * 0.55], wood);
  horn(plot, [at(0), at(0.12), at(0.28)], [width + 1, width + 0.5], bark);
  for (const [t, side, long] of [[0.62, -1, 0.2], [0.76, 1, 0.24], [0.9, -1, 0.13]] as const) plot.line(at(t), [at(t)[0] + side * tall * long, at(t)[1] - tall * long * 0.6], [3, 1], wood[1]);
  for (let i = 0; i < 4; i++) plot.line([at(1)[0] - width * 0.6 + i * width * 0.4, at(1)[1] + 2], [at(1)[0] - width * 0.6 + i * width * 0.4, at(1)[1] - 3 - hash(i, x) * 8], [1, 1], wood[2]); // snapped, not sawn
  for (let i = 0; i < 3; i++) plot.line([at(0.3)[0] + (i - 1) * width, at(0.3)[1]], [at(0.3)[0] + (i - 1) * width * 2.2, at(0.3)[1] + 12 + i * 3], [2, 1], bark[1]); // strips of bark
};
const nest = (plot: Plot, random: Random, [x, y]: Point, size: number, round: Round): void => {
  const leaves = round === 'wild' ? ['#3f5a34', '#5f7d42', '#8fa858'] : ['#1c2a30', '#2f4444', '#4f6a5a'];
  plot.clump([[x, y, size], [x - size * 0.7, y + 2, size * 0.6], [x + size * 0.7, y + 2, size * 0.6]], leaves, { rough: 0.8, flat: 0.34 });
  for (let i = 0; i < size * 1.6; i++) {
    const [px, py] = [x + (random() - 0.5) * size * 2.6, y - random() * size * 0.4 + 3];
    plot.line([px, py], [px + (random() - 0.5) * 12, py - 2 - random() * 5], [1, 1], i % 2 === 0 ? SOIL[round][1] : leaves[2] ?? '#8fa858');
  }
};
const clawed = (plot: Plot, [x, y]: Point, size: number, [dark, light]: readonly [string, string]): void => {
  print(plot, [x, y], size, [dark, light]);
  for (let i = 0; i < 3; i++) plot.line([x + size * 0.7, y - 2 + i * 2], [x + size * 1.7, y - 4 + i * 4], [2, 1], dark);
};
const MUD = { wild: ['#8a6c44', '#d8bf88'], mutated: ['#3c4038', '#8c8f70'] } as const;
const BURROW = { wild: ['#1c1016', '#38201e'], mutated: ['#05080a', '#101a1c'] } as const;
const megatherium = (plot: Plot, random: Random, seat: Seat): void => {
  const { round, foot } = seat;
  const soil = SOIL[round];
  for (let i = 0; i <= 26; i++) { // the lip of the hole: lumps of clay, pushed out as it dug
    const a = Math.PI * (i / 26), size = 6 + hash(i, 7) * 5;
    plot.clump([[middle - Math.cos(a) * 61, foot + 2 - Math.sin(a) * 80, size]], CLAY[round].slice(0, 4), { rough: 0.5, flat: 0.85 });
  }
  den(plot, foot + 2, [56, 76], round, undefined, BURROW);
  for (let i = 0; i < 11; i++) { // roots hang into the hole
    const [x, y] = [middle - 45 + i * 9, foot - 70 + Math.abs(i - 5) ** 1.5 * 3.2];
    plot.line([x, y], [x - 3 + hash(i) * 8, y + 9 + hash(i, 2) * 17], [2, 1], soil[i % 2] ?? soil[0]);
  }
  plot.clump([[middle - 74, foot + 5, 25], [middle - 101, foot + 9, 17], [middle + 76, foot + 6, 23], [middle + 101, foot + 9, 15]], soil, { rough: 0.7, flat: 0.5 }); // what it dug out
  strew(plot, random, { count: 46, from: foot + 4, to: foot + 22 }, (x, y, dice) => { if (Math.abs(x - middle) < 118) plot.rect(x, y, 2 + dice() * 4, 1 + dice() * 2, soil[Math.floor(dice() * 3)]); });
  nest(plot, random, [middle, foot + 8], 36, round);
  const left = claws(plot, seat, [128, 92], [66, 12]);
  claws(plot, seat, [194, 64], [40, 7]);
  claws(plot, seat, [412, 92], [68, -14]);
  const right = claws(plot, seat, [506, 100], [62, -8]);
  claws(plot, seat, [88, 78], [42, 8]);
  stripped(plot, [170, foot + 16], 118, -22, round);
  stripped(plot, [402, foot + 16], 104, 24, round);
  stripped(plot, [546, foot + 20], 122, 14, round);
  for (const [x, y] of [[170, foot + 19], [402, foot + 19], [546, foot + 23]] as const) plot.clump([[x - 11, y + 1, 9], [x + 10, y + 1, 10], [x, y + 3, 14]], round === 'wild' ? ['#6e5c38', '#94804c', '#b09a5e'] : ['#30352c', '#464a3a', '#5e614a'], { rough: 0.7, flat: 0.42 }); // roots under earth
  for (const [x, y, w] of [[286, 350, 8], [336, 352, 8]] as const) clawed(plot, [x, y], w, MUD[round]);
  if (round === 'wild') for (const [x, y, w] of [[250, 386, 11], [318, 394, 12], [392, 388, 11], [452, 398, 12]] as const) clawed(plot, [x, y], w, MUD[round]);
  if (round === 'wild') return;
  const runs: readonly (readonly [end: Point | undefined, long: number])[] = [[left[0], 9], [left[1], 15], [left[2], 7], [right[1], 21], [right[2], 12]];
  for (const [[x, y] = [0, 0], long] of runs) { // blood runs out of the claw marks
    plot.line([x, y - 12], [x + 1, y], [3, 2], '#5c1422');
    plot.rect(x, y, 2, long, '#7f1a2c');
    plot.rect(x, y + long - 2, 2, 3, '#a02a38');
  }
  ribs(plot, [226, foot + 25], 22, ['#6f7a6c', '#d6dac4']);
  skull(plot, [356, foot + 21], 14);
};

const HOMES: Readonly<Record<Boss, (plot: Plot, random: Random, seat: Seat) => void>> = { mammoth, megatherium };

// ---------- delta: a high bank of clay in the bend of the river ----------
const CLAY = { wild: ['#6a4630', '#8a5f3e', '#a87a4e', '#c49862', '#dcb87e'], mutated: ['#1a2426', '#28363a', '#3a4a48', '#505f54', '#6e7a62'] } as const;
const TURF = { wild: ['#3f6a44', '#639a56', '#a3c06a'], mutated: ['#16282a', '#2c4a40', '#5c7c54'] } as const;
const bank = (plot: Plot, round: Round, foot: number): ((x: number) => number) => {
  const [clay, turf] = [CLAY[round], TURF[round]];
  const wall = (x: number): number => {
    const off = Math.abs(x - middle);
    return 58 + 44 * Math.exp(-((off / 84) ** 2)) + Math.min(1.3, (off / 260) ** 2) * 78 + Math.sin(x / 23) * 3 + Math.sin(x / 9 + 1) * 1.5;
  };
  for (let x = plot.left; x < plot.right; x++) {
    const tall = wall(x);
    const gully = Math.sin(x / 11 + Math.sin(x / 31) * 2.4); // the rain has washed furrows into it
    for (let k = 0; k < tall; k++) {
      const bed = Math.floor((k + Math.sin(x / 41) * 6 + Math.sin(x / 13) * 1.5 + 200) / 11); // one flood on top of the other
      const value = 2.1 + (hash(bed, 4) - 0.5) * 1.8 + gully * 0.7 + (k / tall - 0.55) * 1.5 + (bayer(x + 1000, k) - 0.5) * 0.9;
      plot.dot(x, foot - k, clay[Math.max(0, Math.min(4, Math.floor(value)))]);
      if (hash(x >> 2, k >> 1) > 0.992) plot.rect(x, foot - k, 3, 2, clay[4]); // pebbles
    }
    const hang = 5 + hash(x >> 1, 3) * 7 + Math.max(0, Math.sin(x / 17)) * 5; // the turf hangs over the edge
    for (let k = -2 - hash(x, 9) * 3; k < hang; k++) plot.dot(x, foot - tall + k, turf[k < 1 ? 2 : Number(k < hang * 0.55 + bayer(x + 1000, k + 9) * 3)]);
    if (hash(x, 21) > 0.93) plot.line([x, foot - tall + 6], [x + (hash(x, 5) - 0.5) * 12, foot - tall + 18 + hash(x, 6) * 22], [2, 1], clay[0]); // roots
  }
  return wall;
};
export const deltaArena = (round: Round, boss: Boss = 'megatherium') => (plot: Plot, random: Random): void => {
  const foot = horizon + 7;
  if (round === 'wild') {
    plot.fade(['#5b8fae', '#8fb6bd', '#c8d5bf', '#f2dfb6', '#f9cfa0'], 0, 290);
    orb(plot, [418, 214], 19, ['#fff6d2', '#fde4ae']);
    around(plot, [[200, 176, 130], [500, 188, 110], [350, 120, 150], [-70, 190, 120]], ([, y, w], at) => { cloud(plot, [at, y], w, ['#c0c3b2', '#f6ead0']); });
  } else {
    plot.fade(['#101c26', '#1c3238', '#30524e', '#587a66', '#a4b080'], 0, 290);
    around(plot, [[200, 172, 190], [480, 166, 210], [330, 196, 160], [90, 120, 200], [560, 110, 200], [-80, 170, 190]], ([, y, w], at) => { cloud(plot, [at, y], w, ['#1c2c34', '#2c434a']); });
    for (const [a, b] of [[[392, 172], [380, 198]], [[380, 198], [394, 208]], [[394, 208], [376, 246]]] as const) plot.line(a, b, [2, 1], '#f2ffd0');
  }
  const lift = (x: number): number => 58 + 44 * Math.exp(-((Math.abs(x - middle) / 84) ** 2)) + Math.min(1.3, ((x - middle) / 260) ** 2) * 78;
  row(plot, random, { count: 18, step: 43, sway: 18 }, (x, dice) => { // a wood stands on top of it
    if (Math.abs(x - 418) < 34) return; // the sun
    if (round === 'wild') leafy(plot, [x, foot - lift(x) + 4], 13 + dice() * 11, ['#4a7a62', '#5f9070', '#7fa886', '#a8c792'], '#5a4c40');
    else dead(plot, [x, foot - lift(x) + 4], 16 + dice() * 14, '#141f28');
  });
  const wall = bank(plot, round, foot);
  plot.fade(round === 'wild' ? ['#4f8790', '#6fa3a4', '#9cc0b4'] : ['#14282e', '#24444a', '#3a5c58'], foot - 1, foot + 21); // the river runs round it
  glints(plot, random, foot, foot + 20, round === 'wild' ? ['#fbeec4', '#a8d0c4', '#3f7480'] : ['#7f9c80', '#10222a', '#46706a']);
  plot.fade(round === 'wild' ? ['#8f8a58', '#a39a62', '#b0a46a'] : ['#4c5440', '#5a6048', '#666a4e'], foot + 20, h);
  for (let y = foot - 2; y < foot + 24; y++) for (let x = middle - 128; x < middle + 128; x++) { // dry ground in front of the burrow
    const edge = 1 - Math.abs(x - middle) / (92 + (y - foot) * 1.3 + hash(x >> 2, y >> 1) * 7);
    if (edge > 0) plot.dot(x, y, (round === 'wild' ? ['#8c7448', '#a88c58', '#bca06a'] : ['#363c34', '#464a3c', '#585a46'])[Math.min(2, Math.floor(edge * 3 + bayer(x + 1000, y) * 1.4))]);
  }
  clearing(plot, round === 'wild' ? ['#b8a36c', '#cbb57e'] : ['#70735a', '#80826a']);
  HOMES[boss](plot, random, { round, wall, foot });
  const reeds = round === 'wild' ? ['#4d7250', '#b9bf6c'] as const : ['#1f3a34', '#7f945a'] as const;
  for (const side of [-1, 1] as const) for (let i = 0; i < 9; i++) { // reeds at the water, clear of the burrow
    const [x, y] = [middle + side * (150 + i * 17 + random() * 9), foot + 18 + random() * 7];
    for (let k = 0; k < 6; k++) { const [lean, tall] = [(random() - 0.5) * 11, 13 + random() * 15]; plot.line([x + k * 1.5, y], [x + k * 1.5 + lean, y - tall], [2, 1], reeds[k % 2] ?? reeds[0]); }
  }
  if (round === 'mutated') { // the river has come up on this side too: they fight on what is left
    for (let x = plot.left; x < plot.right; x++) { const shore = 381 + Math.round(Math.sin(x / 29) * 3 + Math.sin(x / 11) * 1.5); plot.rect(x, shore - 2, 1, 2, '#8c8f70'); for (let y = shore; y < plot.bottom; y++) plot.dot(x, y, ['#2a4c50', '#203e46', '#1a323b'][Math.min(2, Math.floor((y - shore) / 13 + bayer(x + 1000, y)))]); }
    glints(plot, random, 388, h, ['#7f9c80', '#12262e', '#46706a']);
    ribs(plot, [430, 404], 20, ['#4c6a68', '#a8b8a4']);
    for (const [x, y] of [[214, 396], [470, 392]] as const) { plot.clump([[x - 6, y, 5], [x + 6, y, 5]], ['#1c2c2c', '#3a5444', '#5f7a54'], { rough: 0.1 }); for (const dx of [-6, 6]) orb(plot, [x + dx, y - 1], 2, ['#f6e05a', '#f6e05a']); } // the same eyes as in the drowned delta
  }
  grass(plot, random, { count: round === 'wild' ? 60 : 24, tall: 15, blades: 6, colours: round === 'wild' ? ['#50703f', '#c0c268'] : ['#22382c', '#8a9a58'], from: 384 });
};

// ---------- tundra: a bowl of ice, open to the sky ----------
const ICE = { wild: ['#3f7aa6', '#6199bf', '#86b8d4', '#aed3e4', '#d4ebf2', '#fbfdfd'], mutated: ['#0c1630', '#172a4a', '#264466', '#3c6280', '#6b93a6', '#b4d0d4'] } as const;
const bowl = (plot: Plot, tones: Tones, foot: number): ((x: number) => number) => {
  const wall = (x: number): number => {
    const off = Math.abs(x - WORLD.middle);
    const block = Math.floor((x + 1000) / 19);
    return 84 + Math.max(0, 1 - off / 120) * 26 + Math.min(1.25, (off / 250) ** 2) * 66 + (hash(block, 5) - 0.5) * 24 + ((x + 1000) % 19) * (hash(block, 8) - 0.5) * 0.9;
  };
  for (let x = plot.left; x < plot.right; x++) {
    const [tall, block, across] = [wall(x), Math.floor((x + 1000) / 19), (((x + 1000) % 19) + 19) % 19];
    for (let k = 0; k < tall; k++) {
      const layer = Math.floor((k + hash(block, 3) * 30) / 34);
      const side = across < 2 ? 1.6 : across > 15 ? -1.5 : 0;
      const value = 2.1 + (hash(block, layer) - 0.5) * 1.7 + side + (k / tall - 0.5) * 1.5 + (bayer(x + 1000, k) - 0.5) * 0.9;
      plot.dot(x, foot - k, k > tall - 5 - hash(x >> 2) * 4 ? tones[5] : tones[Math.max(0, Math.min(4, Math.floor(value)))]);
    }
  }
  return wall;
};
const inIce = (plot: Plot, id: SpeciesId, { nose, foot, size, flip }: { readonly nose: number; readonly foot: number; readonly size: number; readonly flip: boolean }): void => { // what came before you
  const gene = geneOf(born(purebred(id)));
  const x = nose + reachOf(gene).front * size * (flip ? 1 : -1);
  const pixels = draw({ ...gene, size: (gene.size ?? 1) * size }, { tick: 0, flip });
  for (let i = 0; i < pixels.length; i += 4) {
    if (pixels[i + 3] === 0) continue;
    const [px, py] = [(i / 4) % SHEET.w, Math.floor(i / 4 / SHEET.w)];
    const bright = (pixels[i] ?? 0) * 0.3 + (pixels[i + 1] ?? 0) * 0.59 + (pixels[i + 2] ?? 0) * 0.11;
    plot.dot(x + (px - SHEET.x) * (flip ? -1 : 1), foot + py - SHEET.y, bright > 96 ? '#1d3a5a' : '#0b1730');
  }
};
export const tundraArena = (round: Round, boss: Boss = 'mammoth') => (plot: Plot, random: Random): void => {
  const foot = horizon + 9;
  if (round === 'wild') {
    plot.fade(['#5c93c2', '#8fbad8', '#c4dce6', '#f6e2d8', '#fbd2b4'], 0, horizon);
    orb(plot, [404, 196], 15, ['#fffdf0', '#fdeed8']);
    around(plot, [[210, 176, 130], [560, 150, 130], [-60, 180, 140]], ([, y, w], at) => { cloud(plot, [at, y], w, ['#d3dfe8', '#fbfbfa']); });
    around(plot, [[-120, 280, 100], [130, 260, 118], [330, 300, 128], [540, 280, 122]], ([, w, tall], at) => { peak(plot, [at, 316], w, tall, ['#a9c0d6', '#bdd0e0', '#d3e1ea', '#fbfcfc']); });
  } else {
    plot.fade(['#080c22', '#0f1a3a', '#1c3254', '#33567a', '#6a8ea4'], 0, horizon);
    strew(plot, random, { count: 130, from: 0, to: 240 }, (x, y, _, i) => { plot.dot(x, y, i % 4 === 0 ? '#ffffff' : '#8fa8cc'); });
    aurora(plot, 232, ['#c8f08a', '#7fd87c', '#3fa87c', '#2a6a7c']);
    around(plot, [[-130, 270, 100], [100, 260, 116], [340, 280, 130], [560, 270, 120]], ([, w, tall], at) => { peak(plot, [at, 316], w, tall, ['#1c2e4e', '#2a4264', '#3d5a7c', '#8fb0c4']); });
  }
  const wall = bowl(plot, ICE[round], foot);
  if (round === 'mutated') {
    inIce(plot, 'muskox', { nose: 214, foot: foot - 10, size: 0.72, flip: false });
    inIce(plot, 'polarbear', { nose: 446, foot: foot - 12, size: 0.76, flip: true });
  }
  plot.fade(round === 'wild' ? ['#a9c8dc', '#c6dce8', '#dfecf1', '#eef5f6'] : ['#3f5c78', '#587890', '#7896a8', '#8ca8b4'], foot, h);
  strew(plot, random, { count: 60, from: 372, to: 446 }, (x, y, dice, i) => { plot.rect(x, y, 8 + dice() * 26, 1, round === 'wild' ? (i % 3 === 0 ? '#b7d0df' : '#ffffff') : i % 3 === 0 ? '#5f7d94' : '#a9c2ca'); });
  clearing(plot, round === 'wild' ? ['#bccfd9', '#d0d9da'] : ['#8aa2ac', '#9fb2b6']);
  HOMES[boss](plot, random, { round, wall, foot });
};
