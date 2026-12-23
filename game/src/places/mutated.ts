import { WORLD } from './plot.ts';
import type { Plot, Random } from './plot.ts';
import { acacia, around, aurora, clearing, cloud, conifer, dead, echoes, glints, grass, hills, leafy, mist, orb, peak, ribs, rock, row, skull, strew, trunk, vine } from './scenery.ts';
import { egg, lookout, snake, toad } from './critters.ts';
import { bough, cocoon, crow, island, palm, reflect, shelf, spider, tentacle, toadstool, volcano, web } from './wrong.ts';

// The same six areas the second time round, after something went wrong with them.
const { horizon, h } = WORLD;

const TEAL = { cap: ['#0f5f6a', '#1a8f92', '#35c4bc', '#7eeadb', '#d0fff2'], stalk: ['#3f6668', '#6f9a94', '#a9cfc0', '#dcf2e2'], spot: '#e6fff6' } as const;
const GLOWING = [ // they grow in families, out of the moss
  [146, 341, 34, 30, 3], [163, 344, 20, 19, 2], [133, 345, 15, 16, -2], [176, 346, 11, 13, 1],
  [494, 342, 38, 34, -3], [476, 345, 22, 21, -2], [511, 346, 16, 17, 2], [462, 347, 11, 12, -1],
  [112, 416, 46, 42, 4], [134, 421, 27, 27, 3], [94, 422, 20, 21, -2], [552, 424, 52, 46, -4], [528, 429, 30, 29, -3], [574, 430, 21, 22, 2],
] as const;
const fungi = (plot: Plot): void => {
  for (const [x, y, tall, wide, bend] of GLOWING) toadstool(plot, [x, y], { tall, wide, bend, ...TEAL });
  around(plot, [[121, 262, 26], [118, 277, 20], [124, 292, 15], [531, 262, 24], [527, 277, 17]], ([, y, wide], at) => { shelf(plot, [at, y], wide, TEAL.cap); });
};
export const ancientWoods = (plot: Plot, random: Random): void => {
  plot.fade(['#0d1f30', '#14324a', '#1f4f5c', '#3a7a72', '#6fae8c'], 0, horizon);
  orb(plot, [338, 206], 26, ['#d6f2d0', '#a5dcb4']);
  row(plot, random, { count: 25, step: 31, sway: 14 }, (x, dice, i) => {
    const [low, more] = Math.abs(i - 12) < 3 ? [60, 26] : [110, 90]; // a gap in the middle, for the moon
    conifer(plot, [x, 314], low + dice() * more, ['#27585e', '#2d6266', '#38726e']);
  });
  hills(plot, [302, 3], 0.09, '#2d5f60');
  mist(plot, 236, 324, '#6fae96', 0.5);
  for (const [x, y] of [[276, 292], [366, 286], [402, 298], [246, 300], [308, 302]] as const) for (const dx of [0, 5]) plot.rect(x + dx, y, 2, 2, '#e8ff8c'); // somebody is in there
  around(plot, [[214, 46], [452, 52]], ([, size], at) => { dead(plot, [at, 322], size, '#17303c'); });
  plot.fade(['#1f3a3a', '#2a4a3e', '#3a5c46', '#4a6a4c'], horizon - 1, h);
  around(plot, [[-110, 84], [74, 86], [580, 96]], ([, w], at) => { trunk(plot, [at, 346], w, 0, ['#10161f', '#1c2630', '#2c3a40', '#435450', '#64766a']); });
  for (const [from, side] of [[[540, 172], -1], [[108, 156], 1]] as const) bough(plot, from, side);
  web(plot, { corner: [117, 160], along: 74, down: 80, side: 1 }, '#9cc4ba');
  web(plot, { corner: [532, 182], along: 62, down: 64, side: -1 }, '#9cc4ba');
  for (const [x, y] of [[478, 163], [416, 158], [444, 155]] as const) crow(plot, [x, y]);
  spider(plot, [262, 216], 13, '#9cc4ba');
  cocoon(plot, [432, 184], 30);
  fungi(plot);
  clearing(plot, ['#55735a', '#6f8566']);
  grass(plot, random, { count: 120, tall: 13, blades: 6, colours: ['#1f4a44', '#5fae7c'] });
};

export const brokenPeaks = (plot: Plot, random: Random): void => {
  plot.fade(['#2a1430', '#54203c', '#8f3440', '#cf5a3c', '#f59a4a'], 0, horizon);
  around(plot, [[170, 186, 150], [560, 196, 150], [80, 110, 160], [-90, 180, 140]], ([, y, w], at) => { cloud(plot, [at, y], w, ['#4a2038', '#6f2e42']); });
  around(plot, [[-110, 200, 100], [70, 200, 110], [196, 160, 76], [590, 210, 112]], ([, w, tall], at) => { peak(plot, [at, 316], w, tall, ['#5a2a44', '#6f3448', '#8a4450', '#b0605a']); });
  volcano(plot, [366, 322], 138, ['#32203a', '#503444', '#6c4650']);
  around(plot, [[204, 226, 14], [262, 206, 9], [520, 218, 15], [568, 250, 9]], ([, y, size], at) => { rock(plot, [at, y], size, ['#2a1a30', '#453048', '#6a4a58', '#a06a62']); }); // pieces that never came down
  around(plot, [[-50, 170, 74], [126, 170, 70], [530, 170, 64]], ([, w, tall], at) => { peak(plot, [at, 322], w, tall, ['#2a1c34', '#3d2a42', '#5a3c50', '#8a5458']); });
  plot.fade(['#3a2834', '#4f363a', '#6a4a42', '#7d5a4a'], horizon - 1, h);
  around(plot, [[-90, 338, 15], [126, 340, 15], [222, 333, 8], [560, 340, 16], [36, 404, 32], [608, 412, 36]], ([, y, size], at) => { rock(plot, [at, y], size, ['#1f1626', '#352638', '#543c4a', '#80584f']); });
  ribs(plot, [474, 337], 24, ['#8f6a5c', '#e2c8a4']);
  plot.line([496, 321], [512, 327], [3, 3], '#e2c8a4');
  skull(plot, [518, 337], 14);
  clearing(plot, ['#8a6450', '#a37a5c']);
  grass(plot, random, { count: 40, tall: 6, colours: ['#3a2430', '#8a5a44'] });
};

const PINK = { cap: ['#7a1450', '#a81f60', '#d83a78', '#f0608c', '#ff94a8'], stalk: ['#7a3a68', '#a8587c', '#d88c94', '#f6c4a8'], spot: '#ffe6c8' } as const;
const FAR = { cap: ['#7a2f70', '#93407a', '#ac5284'], stalk: ['#7a3672', '#8f467c', '#a05682'], spot: '#c97a94' } as const;
export const feverJungle = (plot: Plot, random: Random): void => {
  plot.fade(['#321048', '#5a1c62', '#8a2f74', '#bc4c78', '#ee8a68'], 0, horizon);
  orb(plot, [418, 214], 27, ['#ffe27a', '#ffc040']);
  row(plot, random, { count: 17, step: 46, sway: 20 }, (x, dice) => { leafy(plot, [x, 318], 26 + dice() * 20, ['#742c6c', '#863a74', '#9a4a7c', '#b05e84']); });
  hills(plot, [306, 3], 0.08, '#742c6c');
  for (const [x, tall, wide, bend] of [[258, 104, 84, 5], [330, 70, 58, -3], [498, 122, 92, -6], [150, 88, 70, 4], [-120, 96, 78, 5]] as const) for (const at of echoes(plot, x)) toadstool(plot, [at, 320], { tall, wide, bend, ...FAR });
  mist(plot, 250, 330, '#e8848c', 0.26);
  around(plot, [[196, 150, 22], [452, 132, -18], [26, 120, -16], [634, 126, 14], [-60, 140, 16]], ([, tall, lean], at) => { palm(plot, [at, 326], tall, lean, ['#3a1650', '#55246a']); });
  plot.fade(['#3a2048', '#54304c', '#70484a', '#8a624c'], horizon - 1, h);
  toadstool(plot, [78, 344], { tall: 196, wide: 176, bend: 10, ...PINK });
  toadstool(plot, [576, 346], { tall: 178, wide: 164, bend: -10, ...PINK });
  for (const [x, y, tall, wide] of [[-104, 340, 40, 44], [140, 340, 34, 38], [508, 342, 44, 46], [232, 332, 20, 24], [404, 331, 17, 21], [424, 334, 26, 28]] as const) for (const at of echoes(plot, x)) toadstool(plot, [at, y], { tall, wide, ...PINK });
  around(plot, [[166, 346, 46, -8], [184, 348, 30, 7], [474, 347, 40, 8]], ([, y, tall, lean], at) => { lookout(plot, [at, y], tall, lean); });
  around(plot, [[108, 347, 8], [122, 350, 6], [97, 351, 5]], ([, y, size], at) => { egg(plot, [at, y], size); });
  snake(plot, [452, 194], 78);
  row(plot, random, { count: 9, step: 84, sway: 40 }, (x, dice) => { vine(plot, [x, 0], 130 + dice() * 80, ['#4a2458', '#c4d83c']); });
  clearing(plot, ['#93704c', '#b28c5a']);
  grass(plot, random, { count: 100, tall: 17, blades: 7, colours: ['#4a2a58', '#b8cc40'] });
  for (const [x, y, tall, wide] of [[88, 420, 40, 46], [562, 432, 50, 54], [116, 426, 22, 26]] as const) for (const at of echoes(plot, x)) toadstool(plot, [at, y], { tall, wide, ...PINK });
  toad(plot, [470, 408]);
};

export const bloodSavanna = (plot: Plot, random: Random): void => {
  plot.fade(['#1c0a1c', '#3a0f24', '#6a1628', '#a8242c', '#dc4a30', '#f58a3c'], 0, horizon);
  orb(plot, [350, 256], 50, ['#f6d06a', '#fff2b4']);
  orb(plot, [350, 256], 45, ['#2a0a1c', '#7a1426']); // an eclipse
  around(plot, [[180, 190, 140], [470, 180, 150], [560, 236, 100], [90, 100, 150], [-80, 186, 140]], ([, y, w], at) => { cloud(plot, [at, y], w, ['#3f1024', '#6e1a2a']); });
  hills(plot, [298, 4], 0.021, '#6f1c30');
  hills(plot, [312, 2], 0.05, '#40122a');
  around(plot, [[-90, 324, 1.2], [40, 323, 1.1], [604, 322, 1]], ([, y, z], at) => { acacia(plot, [at, y], z, ['#1c0a1c', '#4a1428']); });
  around(plot, [[150, 22], [500, 27]], ([, size], at) => { dead(plot, [at, 326], size, '#1c0a1c'); });
  plot.fade(['#38162a', '#54222c', '#74342e', '#8f4832', '#9c5636'], 320, h);
  ribs(plot, [238, 334], 30, ['#a3806a', '#ecd8b0']);
  ribs(plot, [566, 408], 44, ['#a3806a', '#ecd8b0']);
  plot.clump([[430, 334, 34], [462, 336, 20]], ['#5a0c1c', '#8f1424', '#d23a34'], { rough: 0.1, flat: 0.1 }); // not water
  clearing(plot, ['#a8623c', '#bf7c4c']);
  grass(plot, random, { count: 170, tall: 10, blades: 5, colours: ['#3a1624', '#c25a34'] });
};

export const howlingTundra = (plot: Plot, random: Random): void => {
  plot.fade(['#080c22', '#0f1a3a', '#1c3254', '#33567a', '#6a8ea4'], 0, horizon);
  strew(plot, random, { count: 130, from: 0, to: 260 }, (x, y, _, i) => { plot.dot(x, y, i % 4 === 0 ? '#ffffff' : '#8fa8cc'); });
  aurora(plot, 232, ['#c8f08a', '#7fd87c', '#3fa87c', '#2a6a7c']);
  around(plot, [[-130, 270, 66], [100, 260, 60], [340, 280, 74], [560, 270, 64]], ([, w, tall], at) => { peak(plot, [at, 316], w, tall, ['#1c2e4e', '#2a4264', '#3d5a7c', '#8fb0c4']); });
  hills(plot, [311, 3], 0.017, '#3f5f7e', '#7f9fb4');
  around(plot, [[-80, 24], [164, 20], [486, 24]], ([, size], at) => { dead(plot, [at, 324], size, '#141c34'); });
  plot.fade(['#4a6884', '#5f7f98', '#7896a8', '#8ca8b4'], 318, h);
  ribs(plot, [420, 336], 36, ['#7f8fa0', '#dfe6e2']);
  ribs(plot, [226, 333], 22, ['#7f8fa0', '#dfe6e2']);
  ribs(plot, [70, 416], 46, ['#8f9faa', '#eef2ea']);
  strew(plot, random, { count: 60, from: 376, to: 446 }, (x, y, dice, i) => { plot.rect(x, y, 8 + dice() * 26, 1, i % 3 === 0 ? '#5f7d94' : '#a9c2ca'); });
  clearing(plot, ['#8aa2ac', '#9fb2b6']);
  grass(plot, random, { count: 30, tall: 8, blades: 3, colours: ['#2a3a50', '#8fa0a0'] });
};

// The farm it all began on, up to its roof.
const farmhouse = (plot: Plot): void => {
  for (let k = 0; k < 44; k++) { // the barn, and it leans
    const [lean, half] = [k * 0.1, Math.min(58, 6 + k * 1.75)];
    plot.rect(452 - half - lean, 254 + k, half * 2, 1, k % 7 === 6 ? '#30262e' : '#4a3a42');
    plot.rect(452 - half - lean, 254 + k, 5, 1, '#75606a');
  }
  plot.rect(394, 292, 106, 20, '#6a2c2a');
  for (let x = 394; x < 500; x += 8) plot.rect(x, 292, 1, 20, '#451c20');
  plot.rect(434, 278, 22, 17, '#1a1218');
  for (const [x, y, w2, h2] of [[432, 276, 26, 2], [432, 294, 26, 2], [432, 276, 2, 20], [456, 276, 2, 20]] as const) plot.rect(x, y, w2, h2, '#b8a88c');
};
const lily = (plot: Plot, [x, y]: readonly [number, number], size: number): void => {
  plot.clump([[x, y, size]], ['#2f5238', '#4a7444', '#6c9450'], { rough: 0.1, flat: 0.26 });
  plot.line([x, y], [x + size, y - size * 0.2], [1, 2], '#1f3c40');
};
export const drownedDelta = (plot: Plot, random: Random): void => {
  plot.fade(['#101c26', '#1c3238', '#30524e', '#587a66', '#a4b080'], 0, 300);
  around(plot, [[200, 180, 190], [480, 172, 210], [330, 206, 160], [90, 100, 200], [560, 90, 200], [-80, 170, 190]], ([, y, w], at) => { cloud(plot, [at, y], w, ['#1c2c34', '#2c434a']); });
  for (const [a, b] of [[[330, 206], [318, 232]], [[318, 232], [332, 242]], [[332, 242], [314, 292]], [[324, 262], [344, 280]]] as const) plot.line(a, b, [2, 1], '#f2ffd0');
  hills(plot, [292, 3], 0.03, '#4a6c5c');
  row(plot, random, { count: 18, step: 42, sway: 18 }, (x, dice) => { leafy(plot, [x, 305], 9 + dice() * 7, ['#27443f', '#33544a', '#42665a']); }); // only the crowns still show
  farmhouse(plot);
  around(plot, [[-90, 42], [104, 44], [618, 40], [238, 26]], ([, size], at) => { dead(plot, [at, 312], size, '#141f28'); });
  for (const x of [270, 296, 322, 350]) plot.rect(x, 303 + (x % 5), 3, 9, '#3a3430'); // the fence
  plot.fade(['#6f8a70', '#3f665e', '#2a4c50', '#203e46', '#1c363f'], 312, h);
  reflect(plot, 312, 60);
  glints(plot, random, 313, h, ['#7f9c80', '#1b343d', '#46706a']);
  tentacle(plot, [186, 332], 84, 1);
  tentacle(plot, [146, 326], 44, -1);
  for (const [x, y] of [[372, 326], [420, 334]] as const) { plot.clump([[x - 6, y, 5], [x + 6, y, 5]], ['#1c2c2c', '#3a5444', '#5f7a54'], { rough: 0.1 }); for (const dx of [-6, 6]) orb(plot, [x + dx, y - 1], 2, ['#f6e05a', '#f6e05a']); } // something is watching
  island(plot, 352);
  around(plot, [[-70, 392, 16], [60, 384, 15], [96, 396, 11], [250, 402, 13], [388, 396, 17], [424, 410, 10], [586, 388, 15], [500, 416, 14]], ([, y, size], at) => { lily(plot, [at, y], size); });
  grass(plot, random, { count: 26, tall: 26, blades: 5, colours: ['#1f3a34', '#7f945a'], from: 326, to: 344 });
  grass(plot, random, { count: 40, tall: 19, blades: 5, colours: ['#22382c', '#8a9a58'], from: 390 });
};
