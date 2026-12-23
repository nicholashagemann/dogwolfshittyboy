import { bayer, hash, WORLD } from './plot.ts';
import type { Plot, Random } from './plot.ts';
import { around, clearing, echoes, orb, ribs, rock, skull, stencil, strew } from './scenery.ts';

// Where a life begins once the farm is behind you: a den full of what you beat, and the laboratory where two become one.
const { h, floor } = WORLD;

// Rock all round, and an arch of evening light. How far out of the arch a point is: below 1 is outside, in the open.
const ARCH = { x: 334, foot: 316, wide: 124, tall: 128 };
const reach = (x: number, y: number): number => {
  const turn = Math.atan2(ARCH.foot - y, x - ARCH.x);
  const worn = Math.sin(turn * 3 + 0.4) * 0.022 + Math.sin(turn * 7 + 1) * 0.008; // rounded by everybody who came through
  return (Math.abs((x - ARCH.x) / ARCH.wide) ** 2.6 + (Math.max(0, ARCH.foot - y) / ARCH.tall) ** 2.2) ** 0.42 + worn;
};
const STONE = ['#120c17', '#1c1320', '#291b29', '#392632', '#4d343b', '#694841', '#8e6248'];
const SKY = ['#c9685a', '#e08a5c', '#f0ae6c', '#f8cf90', '#fbe6b4'];
// Boulders packed together: each point belongs to the nearest middle of a stone, and is dark where two stones meet.
const CELL = { w: 46, h: 30 };
type Stone = { readonly id: number; readonly gap: number; readonly up: number };
const stoneNear = (x: number, y: number): Stone => {
  const [column, row] = [Math.floor(x / CELL.w), Math.floor(y / CELL.h)];
  let [first, second, id, up] = [Infinity, Infinity, 0, 0];
  for (let k = 0; k < 9; k++) {
    const [c, r] = [column + (k % 3) - 1, row + Math.floor(k / 3) - 1];
    const [cx, cy] = [(c + 0.15 + hash(c, r) * 0.7) * CELL.w, (r + 0.15 + hash(c, r + 50) * 0.7) * CELL.h];
    const [dx, dy] = [x - cx, (y - cy) * 1.45];
    const away = Math.hypot(dx, dy);
    if (away < first) [first, second, id, up] = [away, first, hash(c, r + 90), (-dy - dx * 0.5) / CELL.h];
    else second = Math.min(second, away);
  }
  return { id, gap: second - first, up };
};
const stoneAt = (x: number, y: number, far: number): string | undefined => {
  const { id, gap, up } = stoneNear(x + Math.sin(y * 0.11) * 3, y);
  const crack = Math.max(0, 1 - gap / 5) * 2.2;
  const shade = 4.9 - (far - 1) * 2.7 + (id - 0.5) * 1.1 + up * 1.1 - crack * Math.min(1, (far - 1) * 9) + (far < 1.045 ? 1.3 : 0) + (hash(x >> 1, y >> 1) - 0.5) * 0.5;
  return STONE[Math.max(0, Math.min(STONE.length - 1, Math.floor(shade + bayer(x, y))))];
};
const cave = (plot: Plot): void => {
  for (let y = plot.top; y < 320; y++)
    for (let x = plot.left; x < plot.right; x++) {
      const sky = SKY[Math.max(0, Math.min(SKY.length - 1, Math.floor((y - 176) / 26 + bayer(x, y))))];
      const open = y > 292 + Math.sin(x * 0.035) * 6 ? '#7a5a58' : sky;
      const far = reach(x, y);
      plot.dot(x, y, far < 1 ? open : stoneAt(x, y, far));
    }
};
const daylight = (plot: Plot): void => {
  for (let y = 318; y < 372; y++) {
    const half = ARCH.wide * 0.9 + (y - 318) * 1.7;
    for (let x = Math.floor(ARCH.x - half); x < ARCH.x + half; x++) if (bayer(x, y) < 0.62 - (y - 318) / 90) plot.dot(x, y, '#9a7050');
  }
};
const bone = (plot: Plot, x: number, y: number): void => {
  plot.line([x, y], [x + 17, y - 4], [3, 3], '#d8ccb0');
  for (const end of [0, 17]) plot.clump([[x + end, y - (end >> 2), 2.6]], ['#b8a88c', '#efe6cc'], { rough: 0 });
};

export const den = (plot: Plot, random: Random): void => {
  cave(plot);
  orb(plot, [378, 268], 15, ['#fff6d6', '#fdeab0']);
  plot.fade(['#2e212a', '#3d2c30', '#4e3a38', '#5c4640'], 316, h);
  daylight(plot);
  around(plot, [[-60, 340, 26], [-104, 338, 15], [62, 342, 24], [104, 337, 15], [580, 342, 26], [620, 337, 16], [14, 420, 30], [652, 424, 32]], ([, y, size], at) => { rock(plot, [at, y], size, ['#1c141f', '#32242e', '#4c3840', '#6a5050']); });
  ribs(plot, [154, 334], 26, ['#8d7d68', '#d8ccb0']);
  for (const [x, y, size] of [[504, 338, 14], [526, 340, 11], [515, 325, 11], [212, 338, 9], [96, 412, 17], [560, 414, 19]] as const) skull(plot, [x, y], size);
  clearing(plot, ['#6a5246', '#7d6350']);
  for (const [x, y] of [[470, 343], [544, 345], [184, 345], [240, 406], [430, 414]] as const) bone(plot, x, y);
  strew(plot, random, { count: 90, from: 378, to: 444 }, (x, y, dice, i) => { plot.rect(x, y, 2 + dice() * 5, 1, i % 3 === 0 ? '#7a6050' : '#2e2028'); });
};

// A glass tank with something in it that is not finished yet.
const tank = (plot: Plot, x: number, [glow, deep]: readonly [string, string], shape: 'curled' | 'hanging'): void => {
  plot.rect(x - 32, 186, 64, 10, '#4a5563');
  plot.rect(x - 32, 186, 64, 2, '#8494a3');
  for (let y = 196; y < 306; y++) for (let i = -27; i <= 27; i++) plot.dot(x + i, y, bayer(x + i, y) < (Math.abs(i) / 27) ** 5 + 0.04 ? glow : deep);
  const body = ['#1d2b2c', '#2c4242', '#48645c'];
  if (shape === 'curled') plot.clump([[x - 3, 262, 15], [x + 7, 248, 9], [x - 9, 274, 8], [x + 8, 274, 6]], body, { rough: 0.1 });
  else plot.clump([[x, 232, 9], [x + 1, 252, 12], [x - 4, 274, 7], [x + 6, 280, 5], [x - 11, 246, 4]], body, { rough: 0.1 });
  plot.line([x, 196], [x + 2, 234], [2, 1], '#1d2b2c'); // what feeds it
  for (const [dx, dy] of [[-16, 214], [14, 226], [-12, 236], [18, 206], [10, 290]] as const) plot.rect(x + dx, dy, 2, 2, '#e8fff0');
  plot.rect(x - 21, 200, 3, 92, '#d9ffe8');
  plot.rect(x - 34, 306, 68, 18, '#3a4452');
  plot.rect(x - 34, 306, 68, 2, '#75869a');
  plot.rect(x + 14, 312, 5, 4, '#e2483a');
  plot.rect(x + 22, 312, 5, 4, '#f0b93c');
};

const bench = (plot: Plot, x: number): void => {
  plot.rect(x, 286, 92, 5, '#8b98a6');
  plot.rect(x, 291, 92, 2, '#4a5563');
  for (const leg of [4, 82]) plot.rect(x + leg, 293, 5, 32, '#56626f');
  plot.rect(x + 9, 300, 73, 3, '#56626f');
  for (const [dx, tall, colour] of [[8, 16, '#b8e04c'], [20, 11, '#e2483a'], [30, 20, '#6fd0c8']] as const) {
    plot.rect(x + dx, 286 - tall, 7, tall, '#c9dbe0');
    plot.rect(x + dx + 1, 286 - tall * 0.6, 5, tall * 0.6, colour);
  }
  plot.rect(x + 46, 283, 36, 3, '#c4ccd2'); // a tray, and the saw on it
  plot.rect(x + 50, 280, 20, 3, '#eef3f4');
  for (let i = 0; i < 20; i += 3) plot.dot(x + 50 + i, 283, '#7a8894');
  plot.rect(x + 70, 279, 8, 5, '#8a4a34');
  plot.rect(x + 56, 281, 5, 2, '#b3202c');
};

const tiles = (plot: Plot, random: Random): void => {
  for (let y = 60; y < 316; y += 22) {
    plot.rect(plot.left, y, plot.w, 1, '#1a232e');
    for (let x = WORLD.left - 34 * Math.ceil((WORLD.left - plot.left) / 34 + 1) + ((y / 22) % 2) * 17; x < plot.right; x += 34) {
      plot.rect(x, y, 1, 22, '#1a232e');
      plot.rect(x + 1, y + 1, 33, 1, '#46596a');
      if ((x < WORLD.left || x >= WORLD.right ? hash(x, y) : random()) < 0.07) plot.rect(x + 1, y + 1, 33, 21, '#151c26'); // some have come off
    }
  }
};
const lamp = (plot: Plot, x: number, bulb: number): void => {
  plot.rect(x, 55, 2, bulb - 65, '#141b24');
  for (let k = 0; k < 10; k++) plot.rect(x - 4 - k, bulb - 10 + k, 10 + k * 2, 1, '#56646f');
  plot.rect(x - 11, bulb, 24, 3, '#fff3c4');
  for (let y = bulb + 3; y < 330; y++) {
    const half = Math.floor((y - bulb) * 0.28) + 9;
    for (let i = -half; i < half; i++) if (bayer(x + i, y) < 0.24 - (y - bulb) / 1500) plot.dot(x + i, y, '#6c8088');
  }
};
// The butcher's chart: a longhorn, and where to cut.
const CHART = [
  '.........................................................w',
  '......................ww................................ww',
  '.......................ww...............................ww',
  '.......................ww..............................ww',
  '........................www.www--hh..................www',
  '........................wwwwbbbb--hhhh......hhwwwwwwwwww',
  '.........................wwwbbbbb--hhhhh..hhhhwwwwwwww',
  '.....................wwwwwwwbbbbbb--hhhhhhhhhhwwwwwww',
  '................bbbbbbbbbbbbbbbbbbb--hhhhhhhhh',
  '.........bbbbbbbbbbbbbbbbbbbbbbbbbbb--hhhhhhh',
  '.......bbbbbbbbbbbbbbbbbbbbbbbbbbbbbb--hhhhhhh',
  '......bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb-hhhhhhhh',
  '.....bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb-hhhhhhhhhh',
  '....bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb-hhhhhhhhhhh',
  '....bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb-hhhhhhhhhhhh',
  '....bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb-hhhhhhhhhhhh',
  '...--bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb-hhhhhhhhhhhh',
  '...t-bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb-hhhhhhhhhhhh',
  '..tt-------------bbbbbbbbbbbbbbbbbbbbb-hhhhhhhhhhh',
  '..tt.lllllllllll-bbbbbbbbbbbbbbbbbbbbb-hhhhhhh',
  '..tt..llllllllll-------------------bbb-hh',
  '.tt....llllllllllllllllllllllllllll',
  '.tt.....llllllllllllllllllllllllll',
  '.tt.....llllllllllllllllllllllllll',
  '.tt......lllllllllll.....lllllllll',
  'ttt....llllllllllll......lllllllll',
  'ttt...llllllllllll.......llllllllll',
  'ttt..llllllllllll........llllllllll',
  'tt..-lllllllllll..........lllllllll',
  '....-lllll.lll............llll.lllll',
  '....-ll....lll............llll..llll',
  '....-lll...lll.............llll.lllll',
  '....-lll....lll............llll..llll',
  '.....lllll..llll............llll.llll',
  '.....lllll..lllll...........llll..llll',
  '......lllll..lllll..........lllll.lllll',
];
const chart = (plot: Plot, [x, y]: readonly [number, number]): void => {
  plot.rect(x + 2, y + 2, 76, 54, '#141b24');
  plot.rect(x, y, 76, 54, '#d8c8a0');
  plot.rect(x, y, 76, 2, '#efe4c4');
  for (const [px, py] of [[2, 2], [71, 2]] as const) plot.rect(x + px, y + py, 3, 3, '#a8323a');
  stencil(plot, [x + 9, y + 8], CHART, { h: '#c2473a', b: '#d08a2c', l: '#4a7fae', t: '#5f9450', w: '#6a5a4c', '-': '#f6edd2' });
  for (const [px, py, long] of [[8, 47, 20], [32, 47, 14], [50, 47, 18]] as const) plot.rect(x + px, y + py, long, 2, '#a08e6c'); // small print
};
const labFloor = (plot: Plot): void => {
  plot.fade(['#46525c', '#525f68', '#606c72', '#6a757a'], 318, h);
  for (let k = 0; 322 + k * k * 1.7 < plot.bottom; k++) plot.rect(plot.left, 322 + k * k * 1.7, plot.w, 1, '#3b4650');
  const far = Math.ceil((plot.w + 200) / 52);
  for (let x = -far; x <= far; x++) {
    plot.line([320 + x * 26, 320], [320 + x * 62, h], [1, 1], '#3b4650');
    if (plot.bottom > h) plot.line([320 + x * 62, h], [320 + x * (62 + (plot.bottom - h) * (36 / 130)), plot.bottom], [1, 1], '#3b4650');
  }
  clearing(plot, ['#7a868a', '#8b979a']);
  plot.clump([[470, 336, 26], [492, 339, 14]], ['#6a1420', '#8f1c28', '#b8303a'], { rough: 0.1, flat: 0.1 }); // nobody mopped
  for (const [x, y] of [[300, floor + 34], [330, floor + 42], [352, floor + 36]] as const) plot.rect(x, y, 5, 2, '#8f1c28');
  plot.rect(286, 404, 68, 3, '#30393f'); // the drain
  for (let x = 288; x < 352; x += 5) plot.rect(x, 404, 2, 3, '#7a878c');
};

export const laboratory = (plot: Plot, random: Random): void => {
  plot.fade(['#1b2430', '#243140', '#2f4050', '#3b4f5c'], 0, 320);
  tiles(plot, random);
  for (const y of [34, 48]) { plot.rect(plot.left, y, plot.w, 7, '#4b5866'); plot.rect(plot.left, y, plot.w, 2, '#7b8b9a'); } // pipes
  for (let x = WORLD.left + 30 - 96 * Math.ceil((WORLD.left - plot.left) / 96 + 1); x < plot.right; x += 96) plot.rect(x, 31, 8, 27, '#333e4a');
  for (const x of [262, 402]) lamp(plot, x, 111);
  tank(plot, -76, ['#c8f07a', '#5c7d2c'], 'curled');
  tank(plot, 112, ['#8ff0b0', '#2f7d5c'], 'curled');
  tank(plot, 196, ['#7fe6dc', '#27707a'], 'hanging');
  for (const x of echoes(plot, 566)) tank(plot, x, ['#c8f07a', '#5c7d2c'], 'hanging');
  bench(plot, 418);
  chart(plot, [294, 188]);
  labFloor(plot);
};
