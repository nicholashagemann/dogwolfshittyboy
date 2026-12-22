import { bayer, hash, WORLD } from './plot.ts';
import type { Plot, Random } from './plot.ts';
import { acacia, clearing, cloud, conifer, glints, grass, hills, leafy, mist, mushroom, orb, peak, ray, rock, trunk, vine } from './scenery.ts';

// The farm the starters come from, and the six areas as you first find them.
const { horizon, h } = WORLD;

export const farm = (plot: Plot, random: Random): void => {
  plot.fade(['#5fa3cf', '#8cc3df', '#bfe0e6', '#f0ecd0'], 0, horizon);
  for (const [x, y, w] of [[170, 190, 80], [420, 215, 110], [560, 120, 90], [80, 90, 70]] as const) cloud(plot, [x, y], w, ['#cfe6ea', '#fbfaf0']);
  hills(plot, [292, 7], 0.013, '#9cc58a', '#b8d69c');
  hills(plot, [304, 5], 0.021, '#7fb06c', '#97c47e');
  for (const x of [60, 96, 590]) leafy(plot, [x, 316], 26, ['#2f5a3a', '#43774a', '#5f955a', '#86b56c'], '#5a4030');
  plot.rect(424, 262, 84, 54, '#a3392f'); // the barn
  for (let x = 424; x < 508; x += 7) plot.rect(x, 262, 1, 54, '#84291f');
  for (let k = 0; k < 26; k++) plot.rect(418 + k * 1.2, 262 - k, 96 - k * 2.4, 1, k % 6 === 5 ? '#4a3a44' : '#5f4c55');
  plot.rect(450, 282, 32, 34, '#f3e6cb');
  plot.rect(453, 285, 26, 31, '#5a2320');
  for (let k = 0; k < 30; k++) plot.rect(452 + k * 0.85, 285 + k, 2, 1, '#f3e6cb');
  plot.rect(516, 246, 22, 70, '#c9cdd0'); // and the silo
  plot.rect(516, 246, 6, 70, '#e8eaea');
  plot.clump([[527, 246, 11]], ['#6a7078', '#9aa0a6', '#c9cdd0', '#eef0f0']);
  plot.fade(['#7fae5c', '#8fba62', '#a3c56a', '#b6cf74'], horizon - 4, h);
  for (let x = WORLD.left + 6; x < WORLD.right; x += 34) plot.rect(x, 312, 4, 20, '#e9dcc0');
  for (const y of [316, 324]) plot.rect(WORLD.left, y, WORLD.w, 3, '#d8c8a6');
  clearing(plot, ['#a8b266', '#c8b87c']);
  grass(plot, random, { count: 150, tall: 7, colours: ['#6c9a4e', '#c6dc86'] });
};

export const woods = (plot: Plot, random: Random): void => {
  plot.fade(['#6fa08c', '#93bb94', '#bcd2a0', '#e6e3b2', '#f6eec2'], 0, horizon);
  for (let i = 0; i < 29; i++) conifer(plot, [WORLD.left + i * 26 + random() * 14, 312], 92 + random() * 70, ['#8fb394', '#9abd99', '#a8c8a2']);
  mist(plot, 230, 318, '#e6e6bc', 0.55);
  for (let i = 0; i < 19; i++) conifer(plot, [WORLD.left + i * 41 + random() * 18, 318], 96 + random() * 80, ['#50816a', '#5f9173', '#79a97e']);
  for (const [x, w] of [[150, 13], [268, 10], [396, 12], [486, 15]] as const) trunk(plot, [x, 324], w, 0, ['#4b4a48', '#66605a', '#83796a', '#a39678']);
  for (const [x, w] of [[250, 26], [420, 34], [560, 22]] as const) ray(plot, x, w, 316, '#fbf5cc');
  plot.fade(['#4d6b45', '#5f7c48', '#76904f', '#8b9c58'], horizon - 1, h);
  for (const x of [40, 118, 208, 330, 452, 540, 612]) leafy(plot, [x, 326], 17, ['#2f5a44', '#3f7350', '#5c9159', '#87b065']);
  for (const [x, w] of [[96, 40], [566, 46]] as const) trunk(plot, [x, 344], w, 0, ['#2f2a30', '#4a3d3a', '#6a5546', '#8c7355', '#ad9468']);
  clearing(plot, ['#8f8a58', '#b09b6a']);
  grass(plot, random, { count: 120, tall: 10, blades: 6, colours: ['#3f6844', '#8fb562'] });
  for (const [x, y, size] of [[140, 334, 8], [152, 337, 6], [505, 336, 9], [70, 408, 14], [588, 400, 13]] as const) mushroom(plot, [x, y], size, ['#e8dcc0', '#c2473a', '#f6e6d0']);
};

export const mountains = (plot: Plot, random: Random): void => {
  plot.fade(['#4f7fb4', '#79a5cc', '#aecbdf', '#e2e6e2', '#f7ead0'], 0, horizon);
  for (const [x, y, w] of [[210, 176, 120], [440, 206, 90], [90, 130, 100], [570, 150, 120]] as const) cloud(plot, [x, y], w, ['#c4d6e4', '#f6f6f2']);
  for (const [x, w, tall] of [[80, 200, 110], [240, 190, 96], [390, 230, 128], [560, 220, 112]] as const) peak(plot, [x, 316], w, tall, ['#8ea6c4', '#a3b8d0', '#b9cade', '#eef3f6']);
  mist(plot, 262, 318, '#dfe6ea', 0.6);
  for (const [x, w, tall] of [[150, 170, 84], [310, 130, 58], [480, 190, 92], [630, 150, 80]] as const) peak(plot, [x, 320], w, tall, ['#4f5d7c', '#67769a', '#8592b0', '#f4f6f6']);
  for (let i = 0; i < 33; i++) conifer(plot, [WORLD.left + i * 23 + random() * 12, 324], 20 + random() * 22, ['#263f4a', '#345a5a', '#4d7768']);
  plot.fade(['#5d6a60', '#76806a', '#918f76', '#a59c84'], horizon - 1, h);
  for (const [x, y, size] of [[128, 338, 13], [214, 332, 8], [430, 333, 9], [520, 340, 16], [40, 402, 30], [606, 410, 34], [330, 440, 18]] as const) rock(plot, [x, y], size, ['#3d4254', '#5a6072', '#7f8592', '#a9adb2', '#d0d0cc']);
  clearing(plot, ['#a39c86', '#bfb498']);
  grass(plot, random, { count: 90, tall: 6, colours: ['#54664f', '#a9b67c'] });
};

// A cliff, and the river that comes over it.
const falls = (plot: Plot, random: Random): void => {
  for (let x = 306; x < 460; x++) {
    const edge = Math.max(0, 326 - x, x - 440) ** 1.5 * 0.5;
    const top = 196 + edge + Math.floor(hash(x >> 3, 2) * 7);
    const lit = hash(Math.floor((x + Math.sin(x) * 2) / 7), 5);
    for (let y = top; y < 318; y++) plot.dot(x, y, y < top + 3 ? '#b4cfa0' : ['#5c8878', '#6d9a84', '#83ad90'][Math.floor(lit * 2 + bayer(x, Math.floor(y)) + (hash(x >> 3, Math.floor(y / 13)) - 0.5) * 0.6)]);
  }
  for (const [x, size] of [[322, 17], [348, 13], [420, 15], [444, 18]] as const) leafy(plot, [x, 205], size, ['#4a8a6c', '#5f9f74', '#7ab47e', '#a2cc8c']);
  for (let y = 196; y < 318; y++) { // it bends over the edge, falls, and spreads
    const half = 13 + Math.max(0, 200 - y) * 1.6 + Math.max(0, y - 296) * 0.5;
    for (let x = Math.floor(383 - half); x < 383 + half; x++) plot.dot(x, y, ['#a5d8d0', '#d6efe4', '#ffffff', '#c2e6da'][Math.floor(hash(x >> 1, (y - ((x * 37) % 19)) >> 5) * 4)]);
  }
  for (const [x, y, size] of [[366, 238, 6], [401, 262, 7], [368, 306, 9], [398, 310, 10]] as const) rock(plot, [x, y], size, ['#4a7468', '#6d9a84', '#94b89a']);
  for (let i = 0; i < 26; i++) plot.rect(358 + random() * 50, 300 + random() * 18, 2, 2, '#ffffff');
};
export const jungle = (plot: Plot, random: Random): void => {
  plot.fade(['#2f7a62', '#58a077', '#93c48c', '#d3e2a2', '#f2efb8'], 0, horizon);
  for (let i = 0; i < 17; i++) leafy(plot, [WORLD.left + i * 46 + random() * 20, 316], 42 + random() * 26, ['#5f9f7a', '#70ae80', '#86bd88', '#a2cc92'], '#6a9a7c');
  falls(plot, random);
  mist(plot, 286, 320, '#eaf7e6', 0.75);
  for (const [x, size] of [[348, 40], [430, 44], [250, 34], [500, 36], [140, 40]] as const) leafy(plot, [x, 322], size, ['#245a48', '#317355', '#46905c', '#6fb266']);
  plot.fade(['#38593a', '#4c6d3f', '#668346', '#7f9350'], horizon - 1, h);
  for (const [x, w] of [[60, 50], [196, 24], [470, 28], [590, 56]] as const) trunk(plot, [x, 340], w, 0, ['#2a2f2c', '#43463a', '#625f47', '#857c56', '#a89a68']);
  for (let i = 0; i < 19; i++) vine(plot, [WORLD.left + i * 40 + random() * 24, 0], 130 + random() * 130, ['#2f6144', '#5fa352']);
  for (const x of [22, 92, 168, 232, 440, 506, 552, 628]) leafy(plot, [x, 334], 15, ['#1f5040', '#2d6e48', '#4b954f', '#8cc25c']);
  clearing(plot, ['#8a8450', '#ac9a62']);
  grass(plot, random, { count: 110, tall: 17, blades: 7, colours: ['#27603f', '#83bf55'] });
};

export const savanna = (plot: Plot, random: Random): void => {
  plot.fade(['#33305f', '#40356b', '#5d4480', '#84568e', '#b26c91', '#dc8a88', '#f3ad86', '#fbd097'], 0, horizon);
  orb(plot, [352, 268], 28, ['#fff0bd', '#fddc9f']);
  for (const [x, y, w, dark, light] of [[190, 186, 110, '#74508a', '#a0658f'], [440, 172, 130, '#664884', '#8a5a8d'], [270, 222, 80, '#c97c8e', '#efa58c'], [540, 236, 90, '#d98a8c', '#f6bd90'], [90, 110, 120, '#54427c', '#6a4b86']] as const) cloud(plot, [x, y], w, [dark, light]);
  hills(plot, [296, 4], 0.021, '#a9688f');
  for (const [x, w, tall] of [[150, 50, 36], [420, 78, 44], [398, 18, 27], [20, 60, 30], [584, 40, 34]] as const)
    for (let k = 0; k < tall; k++) {
      const flare = Math.floor(Math.max(0, k - tall * 0.4) * 0.7);
      plot.rect(x - flare, 312 - tall + k, w + flare * 2, 1, '#7f4f7f');
      plot.rect(x - flare, 312 - tall + k, 3 + (flare >> 1), 1, '#b7708c');
    }
  hills(plot, [312, 2], 0.05, '#5b4270');
  for (const [x, y, z] of [[272, 322, 0.9], [506, 326, 1.4], [148, 325, 1.2], [40, 322, 1], [610, 321, 0.8]] as const) acacia(plot, [x, y], z, ['#33294f', '#5f4775']);
  plot.fade(['#4a4358', '#5f5a55', '#7a744f', '#918a52', '#a59b5a', '#a59b5a', '#a59b5a'], 320, h);
  clearing(plot, ['#b39c62', '#c9b071']);
  grass(plot, random, { count: 190, tall: 9, blades: 5, colours: ['#54503f', '#a39c56'] });
};

export const tundra = (plot: Plot, random: Random): void => {
  plot.fade(['#6fa3cc', '#9cc4dd', '#cbe0e8', '#f3e6e0', '#fbe0cc'], 0, horizon);
  orb(plot, [236, 262], 15, ['#fffdf0', '#fdeed8']);
  for (const [x, y, w] of [[400, 190, 160], [160, 210, 110], [560, 130, 130]] as const) cloud(plot, [x, y], w, ['#d3dfe8', '#fbfbfa']);
  for (const [x, w, tall] of [[110, 260, 50], [330, 300, 62], [540, 280, 54]] as const) peak(plot, [x, 316], w, tall, ['#a9c0d6', '#bdd0e0', '#d3e1ea', '#fbfcfc']);
  hills(plot, [311, 3], 0.017, '#c3d8e6', '#eaf3f6');
  for (const [x, size] of [[456, 24], [484, 15], [70, 20], [600, 26]] as const) rock(plot, [x, 322], size, ['#6d9cc0', '#8fbcd6', '#b8dcea', '#e6f6fa']);
  plot.fade(['#b4cfe0', '#cadfe9', '#dfecf1', '#eef5f6'], 318, h);
  plot.clump([[160, 332, 34], [208, 334, 24]], ['#5f93b8', '#7fb2cf', '#a3d0e2'], { rough: 0.1, flat: 0.12 }); // a frozen pool
  for (let i = 0; i < 60; i++) plot.rect(WORLD.left + random() * WORLD.w, 376 + random() * 70, 8 + random() * 26, 1, i % 3 === 0 ? '#b7d0df' : '#ffffff');
  clearing(plot, ['#bccfd9', '#d0d9da']);
  grass(plot, random, { count: 46, tall: 9, blades: 5, colours: ['#7d8a80', '#c9c19a'] });
};

export const delta = (plot: Plot, random: Random): void => {
  plot.fade(['#5b8fae', '#8fb6bd', '#c8d5bf', '#f2dfb6', '#f9cfa0'], 0, horizon);
  orb(plot, [404, 272], 20, ['#fff6d2', '#fde4ae']);
  for (const [x, y, w] of [[200, 196, 130], [500, 200, 110], [350, 120, 150]] as const) cloud(plot, [x, y], w, ['#c0c3b2', '#f6ead0']);
  hills(plot, [303, 3], 0.03, '#8fae98');
  for (let i = 0; i < 25; i++) leafy(plot, [WORLD.left + i * 31 + random() * 16, 312], 12 + random() * 12, ['#557f6e', '#66917a', '#7fa886', '#a0bf92'], '#6a7f6c');
  plot.fade(['#e6cfa0', '#a9c2b0', '#6fa3a4', '#558f98'], 308, 346); // the river
  glints(plot, random, 309, 344, ['#fbeec4', '#8cbdb8', '#4b838e']);
  for (const [x, w] of [[120, 70], [300, 46], [520, 84]] as const) plot.clump([[x, 326, w]], ['#8f8a5c', '#b0a26c', '#cdb880'], { rough: 0.2, flat: 0.06 });
  for (const [x, z] of [[92, 1.3], [566, 1.5]] as const) leafy(plot, [x, 330], 26 * z, ['#2f5a4c', '#427758', '#639864', '#93ba70'], '#5a4c40');
  plot.fade(['#7c7a50', '#8f8a58', '#a39a62', '#b0a46a'], 344, h);
  clearing(plot, ['#b8a36c', '#cbb57e']);
  grass(plot, random, { count: 60, tall: 24, blades: 6, colours: ['#4d7250', '#b9bf6c'], to: 344 });
  grass(plot, random, { count: 90, tall: 18, blades: 6, colours: ['#50703f', '#c0c268'], from: 372 });
};
