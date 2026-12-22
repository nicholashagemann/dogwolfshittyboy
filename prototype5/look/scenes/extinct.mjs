// Four proposals for the place where extinct animals start, painted with the game's own tools (game/src/places), so the one Nick picks can move into home.ts.
import { bayer, hash, WORLD } from '../../../game/src/places/plot.ts';
import { clearing, cloud, conifer, dead, glints, grass, hills, mist, orb, peak, ray, ribs, rock } from '../../../game/src/places/scenery.ts';
const { left, right, w, h, horizon } = WORLD;
const curve = (plot, points, [from, to], colour) => { for (let i = 1; i < points.length; i++) { const n = points.length - 1, at = (k) => from + (to - from) * k / n; plot.line(points[i - 1], points[i], [at(i - 1), at(i)], colour); } };
const bend = ([x0, y0], [cx, cy], [x1, y1], n = 14) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, u = 1 - t; return [u * u * x0 + 2 * u * t * cx + t * t * x1, u * u * y0 + 2 * u * t * cy + t * t * y1]; });
const BONE = ['#8d7d68', '#b8a88c', '#e2d8be', '#f6eed8'];
const skull = (plot, [x, y], size) => { plot.clump([[x, y - size * .6, size * .6], [x + size * .55, y - size * .35, size * .36]], BONE, { rough: .1 }); plot.clump([[x + size * .12, y - size * .62, size * .17]], ['#1c1218', '#1c1218'], { rough: 0 }); for (let i = 0; i < 3; i++) plot.rect(x + size * (.45 + i * .16), y - size * .12, Math.max(1, size * .08), size * .2, BONE[2]); };

// ---- a museum at night. One glass case is broken, and it is empty.
const longNeck = (plot) => { const back = bend([176, 270], [232, 226], [300, 214]), spine = [...back, ...bend([300, 214], [336, 208], [366, 218], 6)], neck = bend([366, 218], [424, 222], [456, 178], 16), far = '#8c8a86', near = '#e8dfc8', dark = '#b9ae96';
  for (const [x, y] of [[296, 226], [360, 232]]) { curve(plot, [[x + 9, y], [x + 14, y + 34], [x + 8, 304]], [5, 4], far); }
  for (let i = 0; i < 9; i++) { const x = 302 + i * 7, y = 216 + Math.abs(i - 4) * .4, long = 44 - Math.abs(i - 4.4) * 4; curve(plot, bend([x, y], [x + 9, y + long * .5], [x + 1, y + long], 8), [2, 2], i % 2 ? dark : near); }
  curve(plot, spine, [2, 8], near); curve(plot, neck, [6, 3], near); for (const [i, [x, y]] of [...spine, ...neck].entries()) { if (i % 2 === 0) plot.rect(x - 1, y - 6, 2, 5, near); plot.rect(x, y + 1, 1, 3, dark); }
  for (const [x, y] of [[288, 220], [352, 226]]) { plot.clump([[x + 4, y + 2, 9]], [dark, near, near], { rough: 0, flat: .7 }); curve(plot, [[x, y + 4], [x - 5, y + 42]], [6, 5], near); curve(plot, [[x - 5, y + 42], [x - 1, 304]], [5, 4], near); plot.rect(x - 7, 303, 14, 3, near); }
  plot.clump([[458, 175, 7], [467, 178, 5]], [dark, near, '#fbf6e6'], { rough: 0 }); plot.rect(459, 173, 3, 3, '#1b2236'); plot.rect(462, 182, 10, 1, '#1b2236'); };
export const museum = (plot, random) => {
  plot.fade(['#141a30', '#1b2440', '#25304f', '#313c5c'], 0, 318);
  for (const x of [76, 212, 348, 484, 620]) { for (let y = 96; y < 262; y++) { const top = Math.max(0, 140 - y), half = y < 140 ? Math.sqrt(Math.max(0, 44 * 44 - top * top)) : 44; for (let i = -Math.floor(half); i < half; i++) { const sky = ['#23407a', '#31589a', '#4a7ab4', '#7ba6cc'][Math.min(3, Math.floor((y - 96) / 46 + bayer(x + i, y)))], frame = half - Math.abs(i) < 3 || Math.abs(i) < 1.6 || (y + 28) % 42 < 2; plot.dot(x + i, y, frame ? '#0f1526' : sky); } } }
  orb(plot, [372, 146], 13, ['#fff8dc', '#e8dca8']); for (let i = 0; i < 34; i++) { const x = 172 + random() * 350, y = 104 + random() * 70; if (Math.abs((x - 76) % 136 - 0) > 4 && Math.min(...[76, 212, 348, 484].map((q) => Math.abs(x - q))) < 34 && Math.min(...[76, 212, 348, 484].map((q) => Math.abs(x - q))) > 4) plot.rect(x, y, 1, 1, '#fff6d2'); }
  for (const x of [8, 144, 280, 416, 552]) { for (let y = 60; y < 318; y++) for (let i = -11; i <= 11; i++) { const flute = (i + 11) % 5 === 0; plot.dot(x + i, y, flute ? '#2a3350' : i < -5 ? '#6a7694' : i < 4 ? '#4f5b7c' : '#38425f'); } for (const [y, tall] of [[52, 9], [306, 14]]) { plot.rect(x - 16, y, 32, tall, '#5a6686'); plot.rect(x - 16, y, 32, 2, '#8c98b4'); } }
  plot.rect(left, 270, w, 3, '#46527a'); plot.rect(left, 273, w, 2, '#161c32');
  plot.fade(['#5a3f3a', '#6b4c40', '#7d5a46', '#8a664c'], 316, h); for (let y = 316, k = 0; y < h; y += 8 + k * 3, k++) { plot.rect(left, y, w, 1, '#432e30'); for (let x = left + (k % 2) * 40; x < right; x += 80 + k * 6) plot.rect(x, y, 1, 8 + k * 3, '#432e30'); }
  for (const x of [212, 348, 484]) for (let y = 330; y < h; y++) { const half = 34 + (y - 330) * .5; for (let i = -half; i < half; i++) if (bayer(Math.floor(x + i - (y - 330) * .4), y) < .2 && Math.abs(i) > 3) plot.dot(x + i - (y - 330) * .4, y, '#a8909a'); } // the moon through the windows
  plot.rect(164, 306, 300, 12, '#241c2c'); plot.rect(164, 306, 300, 2, '#6a5a6e'); plot.rect(290, 309, 40, 6, '#d8b45a'); plot.rect(293, 311, 34, 1, '#6a4c1e'); plot.rect(293, 313, 26, 1, '#6a4c1e');
  longNeck(plot);
  for (let k = 0; k < 7; k++) { const x = 152 + k * 56; plot.rect(x, 306, 3, 27, '#d8b45a'); plot.rect(x - 1, 304, 5, 3, '#fbe6a0'); plot.rect(x - 3, 332, 9, 2, '#8a6424'); if (k < 6 && k !== 4) curve(plot, bend([x + 2, 310], [x + 28, 330], [x + 56, 310], 12), [3, 3], '#a3202c'); if (k === 4) curve(plot, bend([x + 2, 310], [x + 8, 334], [x + 34, 335], 10), [3, 3], '#a3202c'); } // one rope is down
  for (const [x, broken] of [[84, false], [560, true]]) { plot.rect(x - 34, 300, 68, 38, '#3a2c34'); plot.rect(x - 34, 300, 68, 3, '#7a626a'); plot.rect(x - 14, 314, 28, 8, '#d8b45a'); for (let y = 206; y < 300; y++) for (let i = -30; i <= 30; i++) { const edge = Math.abs(i) > 28 || y < 208, hole = broken && Math.abs(i + 4) + Math.abs(y - 262) * .8 < 26 + hash(i >> 2, y >> 2) * 10; if (edge) plot.dot(x + i, y, '#a9c6d8'); else if (!hole && bayer(x + i, y) < .22) plot.dot(x + i, y, '#8fb8d0'); else if (!hole && (i + y) % 37 < 3) plot.dot(x + i, y, '#d6ecf4'); } }
  skull(plot, [78, 298], 22);
  clearing(plot, ['#8e6a50', '#9c785a']); for (let i = 0; i < 34; i++) { const x = 500 + random() * 120, y = 340 + random() * 34; plot.rect(x, y, 2 + random() * 3, 1, i % 3 ? '#c8e2ee' : '#ffffff'); }
};

// ---- inside a melting glacier. The ones still in the ice are waiting their turn.
export const glacier = (plot, random, stamp) => {
  const ICE = ['#123a5e', '#1b5480', '#2b74a2', '#4697bd', '#70b8d2', '#a4d8e4', '#d8f1f4'];
  const mouth = (x, y) => (Math.abs((x - 322) / 88) ** 2.2 + (Math.max(0, 316 - y) / 120) ** 2) ** .45 + (hash(Math.floor(x / 7), 2) - .5) * .09;
  for (let y = 0; y < 318; y++) for (let x = left; x < right; x++) { const m = mouth(x, y); if (m < 1) { plot.dot(x, y, ['#8cc3df', '#b8dce8', '#e2f0ee', '#fdf3dc'][Math.max(0, Math.min(3, Math.floor((y - 200) / 32 + bayer(x, y))))]); continue; }
    const wave = Math.sin(x * .021 + Math.sin(y * .03) * 1.6) * 1.1 + Math.sin((x + y * 1.8) * .045) * .7, facet = (hash(Math.floor((x + y * .4) / 23), Math.floor((y - x * .15) / 31)) - .5) * 1.5; plot.dot(x, y, ICE[Math.max(0, Math.min(6, Math.floor(3.9 - (m - 1) * 1.9 + wave * .6 + facet + bayer(x, y))))]); }
  peak(plot, [318, 316], 150, 56, ['#8ea6c4', '#a3b8d0', '#c4d6e4', '#fbfcfc']); for (let y = 250; y < 318; y++) for (let x = 220; x < 424; x++) if (mouth(x, y) >= 1) { const facet = (hash(Math.floor((x + y * .4) / 23), Math.floor((y - x * .15) / 31)) - .5) * 1.5; if (mouth(x, y) < 1.08) plot.dot(x, y, ICE[Math.max(3, Math.min(6, Math.floor(5 + facet)))]); else plot.dot(x, y, ICE[Math.max(0, Math.min(6, Math.floor(3.9 - (mouth(x, y) - 1) * 1.9 + facet + bayer(x, y))))]); }
  stamp('mammoth', [150, 322], 1, ['#0f3352', '#174a70'], false); stamp('smilodon', [512, 318], 1, ['#0f3352', '#174a70'], true); stamp('megatherium', [628, 326], 1, ['#0f3352', '#174a70'], true);
  for (const [x, y, n] of [[96, 190, 70], [196, 210, 60], [470, 196, 56], [560, 214, 70], [604, 180, 50]]) { let [a, b] = [x, y]; for (let i = 0; i < n / 7; i++) { const p = [a + (hash(i, x) - .42) * 13, b + 5 + hash(i, y) * 5]; plot.line([a, b], p, [1, 1], '#c4e8ee'); if (hash(i, x + 3) > .72) plot.line(p, [p[0] + (hash(i, 5) - .5) * 26, p[1] + 9], [1, 1], '#a4d8e4'); [a, b] = p; } } // cracks
  for (let x = left + 4; x < right; x += 9 + hash(x) * 13) { const long = 20 + hash(x, 4) * 62 + (Math.abs(x - 322) > 110 ? 50 : 24), foot = 128 + hash(x, 6) * 12; for (let k = 0; k < long; k++) { const half = Math.max(.5, (1 - k / long) * (3 + hash(x, 8) * 4)); for (let i = -half; i < half; i++) plot.dot(x + i, foot - 30 + k, i < -half * .3 ? '#f2fbfb' : i < half * .4 ? '#a4d8e4' : '#4697bd'); } if (hash(x, 9) > .6) plot.rect(x, foot - 26 + long + hash(x, 10) * 60, 1, 3, '#e8fbff'); }
  for (let y = 0; y < 104; y++) for (let x = left; x < right; x++) plot.dot(x, y, ICE[Math.max(0, Math.min(3, Math.floor(1.4 + (hash(x >> 4, y >> 3) - .5) * 1.4 + bayer(x, y))))]);
  plot.fade(['#7fb2cc', '#98c6d8', '#b4d8e4', '#cde8ee'], 316, h); plot.clump([[322, 330, 120]], ['#b9dde6', '#d9eff2', '#f4fbf8'], { rough: .1, flat: .1 });
  for (const [x, y, r] of [[196, 338, 40], [468, 340, 46], [262, 398, 54], [420, 404, 44], [90, 392, 40], [590, 396, 46]]) { plot.clump([[x, y, r]], ['#2f7ba2', '#4a9abd', '#7cc0d6'], { rough: .1, flat: .13 }); for (let i = 0; i < 5; i++) plot.rect(x - r * .5 + random() * r, y - 3 + random() * 6, 5 + random() * 8, 1, '#e8fbff'); }
  for (const [x, y, s] of [[132, 344, 13], [540, 346, 15], [30, 410, 26], [640, 418, 30]]) rock(plot, [x, y], s, ['#2b74a2', '#4697bd', '#8ccbdc', '#e0f5f6']);
  clearing(plot, ['#a5cfdc', '#bfe0e6']); skull(plot, [500, 346], 11);
};

// ---- tar pits at dusk. It got out; most did not.
export const tar = (plot, random) => {
  plot.fade(['#2c1f4a', '#54305e', '#8f4466', '#cc6a5c', '#f0a060', '#f8cc80'], 0, horizon); orb(plot, [238, 266], 24, ['#fff0bd', '#fdd490']);
  for (const [x, y, wide] of [[190, 200, 120], [420, 186, 140], [330, 226, 90], [560, 214, 110]]) cloud(plot, [x, y], wide, ['#7a3e64', '#a85a68']);
  peak(plot, [432, 316], 230, 104, ['#4a2c54', '#5c3760', '#73486c', '#8a5674']); for (let k = 0; k < 5; k++) plot.clump([[432 + k * 9 + Math.sin(k) * 5, 206 - k * 15, 12 + k * 4]], ['#3f2648', '#5a3658', '#7a4a66'], { rough: .4 }); plot.rect(424, 212, 17, 3, '#ffb04a');
  hills(plot, [304, 4], .019, '#4c3052'); for (const [x, s] of [[128, 44], [98, 30], [536, 40], [36, 40], [612, 46]]) { plot.line([x, 320], [x + s * .3, 320 - s * 1.7], [4, 2], '#2a1c38'); for (let a = 0; a < 7; a++) { const d = -2.9 + a * .47, tip = [x + s * .3 + Math.cos(d) * s * .62, 320 - s * 1.7 + Math.sin(d) * s * .3 + Math.abs(a - 3) * s * .08]; curve(plot, bend([x + s * .3, 320 - s * 1.7], [(x + s * .3 + tip[0]) / 2, tip[1] - s * .16], tip, 8), [3, 1], '#2a1c38'); } } // palms
  plot.fade(['#5c4038', '#6e4e3e', '#806048', '#8e7052'], horizon - 2, h);
  const pool = (cx, cy, rx, ry) => { for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) { const rough = Math.sin(Math.atan2(y / ry, x / rx) * 5 + cx) * .06 + hash(x >> 3, cx) * .05, d = Math.hypot(x / rx, y / ry) + rough; if (d < 1) plot.dot(cx + x, cy + y, d > .93 ? '#3a2630' : y < -ry * .3 && bayer(cx + x, cy + y) < .3 - (y + ry) / ry * .3 ? '#6a4458' : '#140e1a'); } };
  pool(330, 331, 206, 12); pool(70, 338, 74, 13); pool(600, 342, 92, 15); pool(190, 404, 88, 17); pool(476, 408, 104, 18);
  for (const [x, y, r] of [[262, 330, 6], [372, 333, 8], [420, 328, 4], [214, 402, 9], [160, 408, 5], [452, 404, 7], [520, 412, 10], [590, 342, 7]]) { plot.clump([[x, y, r]], ['#140e1a', '#2a1e30', '#4a3448'], { rough: 0, flat: .8 }); plot.rect(x - r * .5, y - r * .5, 3, 2, '#e8a878'); plot.rect(x - r, y + r * .6, r * 2, 1, '#5a3c4c'); }
  // a mammoth that stayed: the skull and the tusks
  { const q = 176; plot.clump([[q, 308, 19], [q + 13, 318, 13]], ['#7d6c58', '#b8a88c', '#e2d8be', '#f6eed8'], { rough: .12 }); plot.clump([[q + 5, 309, 5]], ['#1c1218', '#1c1218'], { rough: 0 }); curve(plot, bend([q + 12, 326], [q + 38, 340], [q + 44, 294], 16), [6, 2], '#c8bca0'); curve(plot, bend([q + 20, 322], [q + 56, 330], [q + 60, 278], 16), [7, 2], '#f6eed8'); plot.rect(q - 24, 327, 78, 5, '#140e1a'); plot.rect(q - 18, 327, 64, 1, '#5a3c4c'); }
  ribs(plot, [462, 334], 34, ['#8a7864', '#e2d8be']); plot.rect(424, 330, 78, 7, '#140e1a'); plot.rect(432, 330, 60, 1, '#5a3c4c');
  ribs(plot, [414, 334], 24, ['#6a5a50', '#d8ccb0']); plot.rect(388, 330, 54, 6, '#140e1a'); plot.rect(394, 330, 40, 1, '#5a3c4c');
  for (const [x, y] of [[96, 342], [540, 344], [566, 410]]) skull(plot, [x, y], 10); rock(plot, [118, 342], 14, ['#33232e', '#4e3838', '#735646', '#9a7858']); rock(plot, [572, 350], 17, ['#33232e', '#4e3838', '#735646', '#9a7858']);
  clearing(plot, ['#96744f', '#ad895c']); for (let i = 0; i < 12; i++) { const x = 206 + i * 9; plot.rect(x, 361 + (i % 2) * 5, 5, 2, '#2a1c24'); } // black footprints, out of the pit
  grass(plot, random, { count: 60, tall: 9, blades: 5, colours: ['#4a3a34', '#a08850'] });
};

// ---- a dig. The ground is open and somebody has left the lamp on.
export const dig = (plot, random) => {
  const LAYERS = [[150, '#8a5a3c', '#a06c46'], [196, '#b98752', '#cf9e64'], [232, '#7a4a3a', '#8e5a44'], [262, '#c89c66', '#deb67c'], [292, '#94664a', '#a87854']];
  plot.fade(['#26406e', '#3f669a', '#7ba0c0', '#d8cba8', '#f6dcA0'.toLowerCase()], 0, 176); orb(plot, [452, 156], 0, ['#ffffff', '#ffffff']); for (const [x, y, wide] of [[220, 96, 120], [440, 120, 100], [90, 130, 90]]) cloud(plot, [x, y], wide, ['#a9b6bc', '#ecdcb8']);
  hills(plot, [164, 3], .02, '#8a7a58', '#a8986a');
  for (let x = left; x < right; x++) { const edge = 172 + Math.sin(x * .03) * 4 + (hash(x >> 3) - .5) * 5; for (let y = Math.floor(edge); y < 318; y++) { const deep = y + Math.sin(x * .017) * 6 + Math.sin(x * .06) * 2, k = LAYERS.findLastIndex(([from]) => deep >= from), [from, dark, light] = LAYERS[Math.max(0, k)], line = deep - from < 2 && k > 0; plot.dot(x, y, y < edge + 3 ? '#b8a468' : line ? '#5a382e' : hash(x >> 1, y >> 1) < .07 ? dark : bayer(x, y) < .5 - (deep - from) / 80 ? light : dark); } }
  const fossil = '#f0e4c8', shade = '#5c3a2e';
  // a whole skeleton in the wall, half dug out, and a shell and a fish
  const spine = bend([148, 232], [280, 178], [410, 214], 26); for (const [dx, dy, c] of [[1, 2, shade], [0, 0, fossil]]) { curve(plot, spine.map(([x, y]) => [x + dx, y + dy]), [2, 6], c); for (let i = 9; i < 21; i++) { const [x, y] = spine[i], long = 34 - Math.abs(i - 14) * 3; curve(plot, bend([x + dx, y + dy], [x + 7 + dx, y + long * .6 + dy], [x - 1 + dx, y + long + dy], 6), [2, 1], c); } plot.clump([[424 + dx, 214 + dy, 13], [441 + dx, 221 + dy, 8], [453 + dx, 224 + dy, 6]], c === shade ? [shade, shade] : ['#b8a88c', fossil, '#fbf4e0'], { rough: 0 }); for (const [x, y, u, v] of [[232, 204, 222, 238], [222, 238, 236, 258], [382, 206, 392, 240], [392, 240, 378, 258]]) plot.line([x + dx, y + dy], [u + dx, v + dy], [4, 3], c); }
  plot.rect(424, 209, 6, 5, '#2a1a1c'); for (let i = 0; i < 7; i++) { plot.rect(436 + i * 3, 229, 2, 5, '#fffaf0'); }
  for (const [x, y, r] of [[166, 284, 13], [530, 212, 12], [566, 280, 15], [84, 226, 14], [40, 290, 11]]) { plot.clump([[x + 1, y + 1, r + 1.5]], [shade, shade], { rough: 0 }); plot.clump([[x, y, r]], ['#a08860', '#d0b88c', '#efe0bc'], { rough: .1 }); for (let a = 0; a < 130; a++) { const t = a / 130 * 12.6, q = r * .8 * (1 - a / 140); plot.rect(x + Math.cos(t) * q, y + Math.sin(t) * q, 1, 1, '#6e4c38'); } for (let a = 0; a < 14; a++) { const t = a / 14 * 6.28; plot.line([x + Math.cos(t) * r * .82, y + Math.sin(t) * r * .82], [x + Math.cos(t) * r, y + Math.sin(t) * r], [1, 1], '#8a6a4a'); } }
  plot.fade(['#8a6244', '#9c724e', '#b0865a', '#be9666'], 316, h);
  for (const x of [470, 494]) plot.rect(x, 170, 4, 158, '#6a4630'); for (let y = 180; y < 324; y += 13) plot.rect(470, y, 28, 3, '#a87848'); // a ladder
  for (const x of [78, 122]) plot.rect(x, 252, 4, 80, '#6a4630'); plot.rect(62, 270, 80, 5, '#a87848'); plot.rect(62, 274, 80, 2, '#5a3a28'); plot.rect(104, 260, 14, 10, '#8d99a4'); plot.rect(102, 258, 18, 2, '#c2cbd2'); // boards with a bucket
  plot.rect(520, 300, 3, 34, '#6a4630'); plot.rect(514, 292, 15, 3, '#3a2a28'); plot.rect(516, 295, 11, 13, '#ffe08a'); plot.rect(514, 308, 15, 3, '#3a2a28'); for (let y = 262; y < 350; y++) for (let x = 474; x < 570; x++) { const d = Math.hypot(x - 521, (y - 301) * 1.1); if (d < 46 && d > 8 && bayer(x, y) < .34 * (1 - d / 46)) plot.dot(x, y, '#ffd884'); }
  for (const [x, y] of [[176, 336], [256, 332], [336, 332], [416, 332], [500, 338]]) { plot.rect(x, y - 9, 2, 11, '#e8e0cc'); plot.rect(x, y - 9, 2, 3, '#d8452c'); } plot.line([176, 329], [256, 325], [1, 1], '#f4ecd8'); plot.line([256, 325], [416, 325], [1, 1], '#f4ecd8'); plot.line([416, 325], [500, 331], [1, 1], '#f4ecd8'); // string between pegs
  plot.clump([[584, 338, 34], [618, 342, 26]], ['#7a5238', '#94684a', '#b0845a', '#cfa272'], { flat: .7 }); plot.line([588, 330], [606, 276], [3, 3], '#8a5a34'); plot.rect(580, 322, 14, 12, '#8d99a4');
  clearing(plot, ['#b88e60', '#cda474']); for (const [x, y, s] of [[88, 404, 22], [560, 412, 26], [330, 432, 14]]) rock(plot, [x, y], s, ['#5a3c30', '#7a5640', '#a07a54', '#c8a274']); for (let i = 0; i < 70; i++) plot.rect(left + random() * w, 380 + random() * 64, 2 + random() * 4, 1, i % 2 ? '#8a6244' : '#d8b688'); skull(plot, [430, 398], 13);
};
export const EXTINCT = { museum, glacier, tar, dig };
