import { WORLD } from './plot.ts';
import type { Plot, Random } from './plot.ts';
import { acacia, aurora, clearing, cloud, conifer, dead, glints, grass, hills, leafy, mist, mushroom, orb, peak, ribs, rock, trunk, vine } from './scenery.ts';

// The same six areas the second time round, after something went wrong with them.
const { horizon, h } = WORLD;

export const ancientWoods = (plot: Plot, random: Random): void => {
  plot.fade(['#0d1f30', '#14324a', '#1f4f5c', '#3a7a72', '#6fae8c'], 0, horizon);
  orb(plot, [338, 206], 26, ['#d6f2d0', '#a5dcb4']);
  for (let i = 0; i < 25; i++) {
    const [low, more] = Math.abs(i - 12) < 3 ? [60, 26] : [110, 90]; // a gap in the middle, for the moon
    conifer(plot, [WORLD.left + i * 31 + random() * 14, 314], low + random() * more, ['#27585e', '#2d6266', '#38726e']);
  }
  mist(plot, 240, 320, '#6fae96', 0.45);
  for (const [x, size] of [[214, 46], [452, 52]] as const) dead(plot, [x, 322], size, '#17303c');
  plot.fade(['#1f3a3a', '#2a4a3e', '#3a5c46', '#4a6a4c'], horizon - 1, h);
  for (const [x, w] of [[74, 86], [580, 96]] as const) {
    trunk(plot, [x, 346], w, 0, ['#10161f', '#1c2630', '#2c3a40', '#435450', '#64766a']);
    for (const [dx, dy] of [[-12, 240], [10, 244]] as const) orb(plot, [x + dx, dy], 4, ['#f6ff9c', '#a8d84c']); // it has a face
    for (let i = -14; i <= 14; i++) plot.rect(x + i, 262 + Math.abs(i % 6) - Math.abs(i) * 0.3, 1, 5, '#0a0e16');
  }
  for (const [x, y, size] of [[150, 334, 16], [172, 338, 10], [488, 336, 20], [464, 339, 11], [262, 330, 8], [390, 330, 9], [120, 404, 22], [540, 412, 26]] as const) mushroom(plot, [x, y], size, ['#7fc8c0', '#3fd8d0', '#d6fff4']);
  clearing(plot, ['#55735a', '#6f8566']);
  grass(plot, random, { count: 120, tall: 13, blades: 6, colours: ['#1f4a44', '#5fae7c'] });
};

const crack = (plot: Plot, from: readonly [number, number], length: number): void => {
  let [x, y] = from;
  for (let i = 0; i < length / 9; i++) {
    const [nx, ny] = [x + Math.sin(i * 2.7 + from[0]) * 9, y + 9];
    plot.line([x, y], [nx, ny], [4, 4], '#c2351f');
    plot.line([x, y], [nx, ny], [2, 2], '#ffc24a');
    [x, y] = [nx, ny];
  }
};
export const brokenPeaks = (plot: Plot, random: Random): void => {
  plot.fade(['#2a1430', '#54203c', '#8f3440', '#cf5a3c', '#f59a4a'], 0, horizon);
  for (const [x, y, w] of [[200, 186, 150], [470, 170, 170], [330, 232, 120], [80, 110, 160]] as const) cloud(plot, [x, y], w, ['#4a2038', '#6f2e42']);
  for (const [x, w, tall] of [[90, 200, 120], [300, 190, 92], [420, 210, 136], [590, 200, 118]] as const) peak(plot, [x, 316], w, tall, ['#5a2a44', '#6f3448', '#8a4450', '#b0605a']);
  for (const [x, y, size] of [[190, 236, 15], [254, 218, 10], [330, 250, 12], [498, 216, 17], [548, 244, 9]] as const) rock(plot, [x, y], size, ['#2a1a30', '#453048', '#6a4a58', '#a06a62']); // pieces that never came down
  for (const [x, w, tall] of [[150, 190, 82], [370, 160, 60], [500, 200, 90]] as const) {
    peak(plot, [x, 322], w, tall, ['#2a1c34', '#3d2a42', '#5a3c50', '#8a5458']);
    crack(plot, [x, 324 - tall], tall);
  }
  plot.fade(['#3a2834', '#4f363a', '#6a4a42', '#7d5a4a'], horizon - 1, h);
  for (const [x, y, size] of [[126, 340, 15], [222, 333, 8], [520, 341, 18], [36, 404, 32], [608, 412, 36]] as const) rock(plot, [x, y], size, ['#1f1626', '#352638', '#543c4a', '#80584f']);
  for (const [x, y] of [[250, 376], [420, 384], [90, 372], [560, 368]] as const) crack(plot, [x, y], 50);
  clearing(plot, ['#8a6450', '#a37a5c']);
  grass(plot, random, { count: 40, tall: 6, colours: ['#3a2430', '#8a5a44'] });
};

const flower = (plot: Plot, [x, y]: readonly [number, number], size: number): void => {
  plot.line([x, y], [x, y - size * 2], [3, 2], '#3a6a3c');
  const top = y - size * 2;
  plot.clump(Array.from({ length: 6 }, (_, i): readonly [number, number, number] => [x + Math.cos(i * 1.047) * size * 0.7, top + Math.sin(i * 1.047) * size * 0.45, size * 0.48]), ['#7a1450', '#b8246c', '#ea4f8c', '#ff94b4'], { rough: 0.15 });
  plot.clump([[x, top, size * 0.42]], ['#3a0c28', '#6a1838', '#f0d040']);
};
export const feverJungle = (plot: Plot, random: Random): void => {
  plot.fade(['#3a1450', '#6f2470', '#b04a7c', '#e88a6c', '#f6d264'], 0, horizon);
  for (let i = 0; i < 17; i++) leafy(plot, [WORLD.left + i * 46 + random() * 20, 316], 42 + random() * 28, ['#8a3a78', '#9c4a7e', '#b45f82', '#cc7c84'], '#8a3f74');
  mist(plot, 250, 320, '#f6c878', 0.5);
  for (const [x, size] of [[350, 38], [436, 46], [256, 36], [506, 34], [144, 42]] as const) leafy(plot, [x, 322], size, ['#3a1a50', '#5a2664', '#6a4a6c', '#8a9a4a']);
  plot.fade(['#3a2444', '#4f3448', '#6a4c48', '#83654a'], horizon - 1, h);
  for (const [x, w] of [[58, 54], [200, 26], [466, 30], [592, 60]] as const) trunk(plot, [x, 340], w, 0, ['#22142e', '#3a2240', '#5a3650', '#80505c', '#b07a64']);
  for (let i = 0; i < 19; i++) vine(plot, [WORLD.left + i * 40 + random() * 24, 0], 130 + random() * 130, ['#4a2458', '#c4d83c']);
  for (const [x, y, size] of [[118, 340, 13], [244, 332, 8], [424, 333, 9], [528, 342, 16], [92, 420, 24], [570, 430, 26]] as const) flower(plot, [x, y], size);
  clearing(plot, ['#93704c', '#b28c5a']);
  grass(plot, random, { count: 100, tall: 17, blades: 7, colours: ['#4a2a58', '#b8cc40'] });
};

export const bloodSavanna = (plot: Plot, random: Random): void => {
  plot.fade(['#1c0a1c', '#3a0f24', '#6a1628', '#a8242c', '#dc4a30', '#f58a3c'], 0, horizon);
  orb(plot, [350, 256], 50, ['#f6d06a', '#fff2b4']);
  orb(plot, [350, 256], 45, ['#2a0a1c', '#7a1426']); // an eclipse
  for (const [x, y, w] of [[180, 190, 140], [470, 180, 150], [560, 236, 100], [90, 100, 150]] as const) cloud(plot, [x, y], w, ['#3f1024', '#6e1a2a']);
  hills(plot, [298, 4], 0.021, '#6f1c30');
  hills(plot, [312, 2], 0.05, '#40122a');
  for (const [x, y, z] of [[40, 323, 1.1], [604, 322, 1]] as const) acacia(plot, [x, y], z, ['#1c0a1c', '#4a1428']);
  for (const [x, size] of [[150, 22], [500, 27]] as const) dead(plot, [x, 326], size, '#1c0a1c');
  plot.fade(['#38162a', '#54222c', '#74342e', '#8f4832', '#9c5636'], 320, h);
  ribs(plot, [238, 334], 30, ['#a3806a', '#ecd8b0']);
  ribs(plot, [566, 408], 44, ['#a3806a', '#ecd8b0']);
  plot.clump([[430, 334, 34], [462, 336, 20]], ['#5a0c1c', '#8f1424', '#d23a34'], { rough: 0.1, flat: 0.1 }); // not water
  clearing(plot, ['#a8623c', '#bf7c4c']);
  grass(plot, random, { count: 170, tall: 10, blades: 5, colours: ['#3a1624', '#c25a34'] });
};

export const howlingTundra = (plot: Plot, random: Random): void => {
  plot.fade(['#080c22', '#0f1a3a', '#1c3254', '#33567a', '#6a8ea4'], 0, horizon);
  for (let i = 0; i < 130; i++) plot.dot(WORLD.left + random() * WORLD.w, random() * 260, i % 4 === 0 ? '#ffffff' : '#8fa8cc');
  aurora(plot, 232, ['#c8f08a', '#7fd87c', '#3fa87c', '#2a6a7c']);
  for (const [x, w, tall] of [[100, 260, 60], [340, 280, 74], [560, 270, 64]] as const) peak(plot, [x, 316], w, tall, ['#1c2e4e', '#2a4264', '#3d5a7c', '#8fb0c4']);
  hills(plot, [311, 3], 0.017, '#3f5f7e', '#7f9fb4');
  for (const [x, size] of [[164, 20], [486, 24]] as const) dead(plot, [x, 324], size, '#141c34');
  plot.fade(['#4a6884', '#5f7f98', '#7896a8', '#8ca8b4'], 318, h);
  ribs(plot, [420, 336], 36, ['#7f8fa0', '#dfe6e2']);
  ribs(plot, [226, 333], 22, ['#7f8fa0', '#dfe6e2']);
  ribs(plot, [70, 416], 46, ['#8f9faa', '#eef2ea']);
  for (let i = 0; i < 60; i++) plot.rect(WORLD.left + random() * WORLD.w, 376 + random() * 70, 8 + random() * 26, 1, i % 3 === 0 ? '#5f7d94' : '#a9c2ca');
  clearing(plot, ['#8aa2ac', '#9fb2b6']);
  grass(plot, random, { count: 30, tall: 8, blades: 3, colours: ['#2a3a50', '#8fa0a0'] });
};

export const drownedDelta = (plot: Plot, random: Random): void => {
  plot.fade(['#101c26', '#1c3238', '#30524e', '#587a66', '#93a478'], 0, horizon);
  for (const [x, y, w] of [[200, 180, 190], [450, 170, 210], [330, 206, 160], [90, 100, 200], [560, 90, 200]] as const) cloud(plot, [x, y], w, ['#1c2c34', '#2c434a']);
  for (const [a, b] of [[[430, 178], [418, 206]], [[418, 206], [432, 216]], [[432, 216], [414, 262]], [[424, 236], [446, 256]]] as const) plot.line(a, b, [2, 1], '#f2ffd0');
  hills(plot, [304, 3], 0.03, '#3f6258');
  for (let i = 0; i < 18; i++) dead(plot, [WORLD.left + i * 42 + random() * 18, 314], 11 + random() * 9, '#2f4c4a');
  plot.fade(['#7f9474', '#4a6f64', '#2c4f52', '#24424a'], 308, 350); // everything is under water
  glints(plot, random, 309, 348, ['#a9b888', '#3f6a64', '#1c363e']);
  for (const [x, size] of [[128, 38], [512, 44], [252, 20]] as const) {
    dead(plot, [x, 336], size, '#141f28');
    plot.rect(x - size * 0.5, 336, size, 1, '#93a884');
  }
  for (const [x, y] of [[330, 324], [430, 332]] as const) { plot.clump([[x - 6, y, 5], [x + 6, y, 5]], ['#1c2c2c', '#3a5444', '#5f7a54'], { rough: 0.1 }); orb(plot, [x - 6, y - 1], 2, ['#f6e05a', '#f6e05a']); orb(plot, [x + 6, y - 1], 2, ['#f6e05a', '#f6e05a']); } // something is watching
  plot.fade(['#3f4c3c', '#4c5840', '#5c6646', '#687050'], 346, h);
  glints(plot, random, 384, h, ['#7f9474', '#2f4a48', '#3f5f58']);
  clearing(plot, ['#6c7050', '#857f5a']);
  grass(plot, random, { count: 50, tall: 22, blades: 6, colours: ['#1f3a34', '#7f945a'], to: 344 });
  grass(plot, random, { count: 80, tall: 17, blades: 6, colours: ['#22382c', '#8a9a58'], from: 372 });
};
