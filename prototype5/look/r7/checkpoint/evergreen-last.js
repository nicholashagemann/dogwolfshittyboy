// The secret looks. Each one is drawn over a hybrid of its pair, whichever way the parts were split, and hidden until that hybrid is made.
import { MARKS } from './animals.js';
import { DIPPED } from './animals-b.js';
import { BODY, GX, GY, HEAD, OX, OY, RAMP, TALLEST, W } from './beast.js';
import { blend, hybrid, resizeHead, withHind } from './hybrid.js';

Object.assign(RAMP, {
  moon: ['#1c2036', '#4a5678', '#8593b0', '#b9c6d6', '#e2eaee', '#ffffff'],
  mothball: ['#1d1c22', '#4d4a50', '#77736f', '#a19b8d', '#c6bfa9', '#e6dfc6'],
  flesh: ['#2a1420', '#5c2f3c', '#8f5058', '#b97872', '#d9a596', '#f2d2bf'],
  smoke: ['#2b3147', '#6c7790', '#9aa7bb', '#c2cedb', '#e0e8ee', '#ffffff'],
  ice: ['#16325c', '#2f6da6', '#5fa8d6', '#97d4ee', '#cdf1fb', '#ffffff'],
  rust: ['#1a0f14', '#3c2026', '#643434', '#8a5044', '#b07a5e', '#d8b08c'],
  ember: ['#2a0c14', '#6d1a1c', '#b5331f', '#e8622a', '#ffa23f', '#ffe08a'],
  soot: ['#07060c', '#131019', '#211c2a', '#342d3e', '#4e4557', '#766b7d'],
  void: ['#120c2c', '#2a1f5c', '#443790', '#6a5cc0', '#9d92e6', '#d6d0ff'],
  voidglow: ['#120c2c', '#2a1f5c', '#443790', '#6a5cc0', '#9d92e6', '#c9f6ff'], // the same night, with light where its stripes are
  orange: ['#6a2408', '#b04a10', '#e87a1c', '#ff9c2e', '#ffc058', '#ffe6a0'],
  bark: ['#1b1319', '#3a2a2a', '#5a443a', '#7d6350', '#a18770', '#c8b296'],
  leaf: ['#12301c', '#235a2c', '#3f8a3a', '#68b54a', '#9ad868', '#d2f59a'],
  reekquill: ['#17111a', '#35272b', '#5f4c49', '#a08e7e', '#e2d6be', '#b4e63c'], // a porcupine's bands, dipped in green
  stinkfur: ['#17111a', '#33262b', '#503d3c', '#70574e', '#e9e4d8', '#fffdf2'], // a porcupine's brown under a skunk's white
  night: ['#0d0914', '#1d1628', '#31253f', '#493a58', '#695877', '#968399'],
  calavera: ['#1a1420', '#5a4c5c', '#a39692', '#d8ccba', '#f3ead6', '#fffdf4'],
  marigold: ['#6e2408', '#b8480e', '#ea7c16', '#ffa526', '#ffc94e', '#ffe89a'],
  rose: ['#4a0c2c', '#8c1846', '#cc2f68', '#f0588c', '#ff8eb2', '#ffd0de'],
  stink: ['#1c3312', '#3b6418', '#699a22', '#9acb36', '#c8ec5e', '#efffaa'],
  stone: ['#1d1f26', '#454952', '#6d727b', '#959aa0', '#bcc0c1', '#e4e6e2'],
  devil: ['#08060c', '#15111b', '#241c2a', '#372a3a', '#54404f', '#80626e'],
  grand: ['#3a0f1e', '#7c1f2c', '#c23a2c', '#ec6d2c', '#ffab3d', '#ffe39a'],
  fox: ['#31507e', '#6f9ccf', '#a5cbec', '#d2e9f8', '#f0faff', '#ffffff'],
  scar: ['#1c1518', '#3f2f30', '#66504a', '#8d7365', '#b59a84', '#dcc6a8'],
  snowhog: ['#2b2733', '#6d6670', '#a69ea0', '#cfc8c2', '#ece7dc', '#ffffff'],
  dusk: ['#2a2348', '#4c4478', '#7a72a8', '#a8a2cc', '#d2cee8', '#f4f2ff'],
  highcoat: ['#2a1b20', '#6a4836', '#a07a58', '#c8a780', '#dfc8a4', '#f6ead2'], // a horse's grey warmed by a giraffe's tan
  darkbone: ['#2a2430', '#5d5158', '#94867c', '#c4b69c', '#e6dabd', '#fff8e0'],
});

// Spots that run on from the body onto a plain leg or tail, smaller and smaller until they are gone.
const shrink = (gone, big) => (x, y, v, t, n) => { const u = Math.floor(x / 6), w = Math.floor((y + (u % 2) * 3) / 6), a = chance(u * 7 + w * 13), r = big * (1 - t / gone) * (.8 + a * .4); if (r < .55 || n > .7) return v; const dx = x + .5 - (u + .5) * 6 - (a - .5) * 2.4, dy = y + .5 - (w + .5) * 6 + (u % 2) * 3 - (a * 17 % 1 - .5) * 2.4; return dx * dx + dy * dy < r * r ? Math.max(1, v - 2) : v; };
// Stripes that come down from the back and up from the belly and pass between each other, each one ending in a point, leaning one way over the hips and the other way at the shoulder.
const wedge = (a, n) => { const f = ((a % 1) + 1) % 1, k = chance(Math.floor(a) + 31); return Math.abs(f - .25) < .17 * (1 - (n + 1) / (1.35 + k * .5)) || Math.abs(f - .75) < .15 * ((n + .1 + k * .25) / 1.2); };
Object.assign(MARKS, {
  speckLeg: shrink(.62, 1.9), speckTail: shrink(.62, 2.2),
  speckTip: (x, y, v, t, n) => (t > .86 ? 1 : MARKS.speckTail(x, y, v, t, n)),
  glowBody: (x, y, v, t, n) => { const u = x - 116; return n > -.97 && wedge(u / 12.5 + n * u / 78 * 2.4 + Math.sin(n * 5 + u * .3) * .09, n) ? 5 : v; },
  glowNeck: (x, y, v, t, n) => (n > -.97 && t < .9 && wedge(t * 3.6 + n * .55 + Math.sin(n * 5) * .06, n) ? 5 : v),
  glowLeg: (x, y, v, t, n) => { const a = (y + x * .55 + Math.sin(x * .5) * 1.1) / 8, f = ((a % 1) + 1) % 1; return t > .06 && t < .86 && f < .3 - t * .12 && (x + Math.floor(a) * 5) % 11 > 1 ? 5 : v; },
  paleLeg: (x, y, v, t) => (t > .4 + chance(x * 3 + (y >> 2) * 7) * .36 ? Math.min(5, v + 1) : MARKS.strands(x, y, v)), // paler and paler from the knee down, hair by hair
  dapple: (x, y, v, t, n) => (n < .8 && MARKS.giraffe(x, y, 4, .5, 0) < 3 ? Math.max(1, v - 1) : v), // a giraffe's patches, as soft as a horse's dapples
  dappleLeg: (x, y, v, t, n) => (t < .66 && MARKS.giraffeLeg(x, y, 4, Math.min(.79, t * 1.15), 0) < 3 ? Math.max(1, v - 1) : v),
  dappleTail: (x, y, v, t) => (t > .4 + ((x * 3 + y) % 5) * .02 ? Math.max(0, Math.min(v, 2) - (x % 3 ? 1 : 0)) : v), // thin and tan at the root, long dark hair below
  hide: (x, y, v, t, n) => { const a = (x * .9 + Math.sin(y * .17 + x * .05) * 2.6 + Math.sin(y * .41) * .7 + 80) / 9, k = Math.floor(a), f = a - k; return n > -.9 && f < .12 && chance(k * 3 + Math.floor((y + chance(k) * 20) / 9) * 7) < .36 ? Math.max(1, v - 1) : f < .3 && chance(k * 5 + Math.floor(y / 5)) < .16 ? Math.min(4, v + 1) : v; }, // thick skin in short upright folds, the same from cheek to rump
  // Armour that belongs to the skin: overlapping scales, each lit along its top and dark under its rim. It is a pattern like stripes, so it bends with every leg and neck.
  scales: (x, y, v) => { const w = 12, h = 9, near = q => { const row = Math.floor(y / h) - q, u = ((x + (row % 2 ? w / 2 : 0)) % w + w) % w - w / 2, d = y - row * h - (h * 1.55 - u * u * .2); return { u, d }; }, a = near(1), c = a.d <= 0 ? a : near(0); return v < 1 ? v : c.d > -1.3 ? Math.max(0, v - 2) : c.d > -3 ? Math.max(1, v - 1) : c.d < -8 && Math.abs(c.u) < 5 ? Math.min(5, v + 1) : Math.abs(c.u) < .6 && c.d < -4 ? Math.min(5, v + 1) : v; },
  hexes: (x, y, v) => { const w = 14, h = 12, q = Math.round(x / w), Y = y + (q % 2 ? h / 2 : 0), row = Math.round(Y / h), u = Math.abs(x - q * w), d = Math.abs(Y - row * h), edge = Math.max(d * 2 / h, u * 1.28 / w * 1.1 + d / h * .82), up = Y - row * h < 0; return v < 1 ? v : edge > .94 ? 0 : edge > .74 ? (up ? Math.min(5, v + 2) : Math.max(1, v - 1)) : edge < .3 ? Math.min(5, v + 1) : v; },
  hideLeg: (x, y, v, t, n) => MARKS.creases(x, y, v, t, n),
  glowTail: (x, y, v, t, n) => (t < .95 && ((t * 8 + n * .2) % 1 + 1) % 1 < .3 ? 5 : v),
});
// Repaint every coat on the animal, keeping its shapes and most of its markings.
const recoat = (g, coat) => ({ ...g, coat, neckFade: undefined, combFade: undefined, legFade: undefined, tailFade: undefined, legCoat: g.legCoat && coat, neck: g.neck && coat, face: g.face && coat, headCoat: coat, pawCoat: coat, crest: g.crest && coat, beard: g.beard && coat, ridgeCoat: coat, skirt: g.skirt?.map(([P, , fur]) => [P, coat, fur]), drape: g.drape?.map(d => ({ ...d, coat })), shag: g.shag?.map(([P, , fur]) => [P, coat, fur]),
  tailGene: { ...(g.tailGene || g), coat, tailCoat: coat } });
const beam = (put, x, y, col) => put(Math.round(x), Math.round(y), col);
const loop = (n, f) => { for (let i = 0; i < n; i++) f(i); };
const span = D => clampTo((Math.max(...D.shape.map(v => v[0])) + 12) / 40, .7, 1.5), clampTo = (v, a, b) => Math.max(a, Math.min(b, v));
const chance = i => { const v = Math.sin(i * 127.1) * 43758.5; return v - Math.floor(v); };
// Bits that drift up and away: smoke, stink, embers. Each has its own spot and its own moment to fade.
const drift = ({ back, put, hex, tick, p }, n, cols, { rise = 34, from = 0, span = 1, wide = 6, big = 0 } = {}) => loop(p.dead ? 0 : n, i => { // none from the dead: they would hang still in the air
  const [x, y, r] = back(Math.min(1, from + chance(i + 3) * span)), t = ((tick * .035 + chance(i)) % 1), X = x + Math.sin(tick * .12 + i) * wide * t - t * 8, Y = y + r * .3 - t * rise;
  const col = hex(cols[Math.min(cols.length - 1, Math.floor(t * cols.length))]), s = Math.round((1 - t) * big) + (big ? 1 : 0);
  for (let a = 0; a <= s; a++) for (let c = 0; c <= s; c++) beam(put, X + a, Y + c, col);
});

// A dog's head becomes a wolf's, long jaws and all, but keeps its floppy ears.
const wolfish = ({ head, headData: D }) => {
  if (head !== 'dog') return D;
  const { earShape, earTone, earPlanes, earGap, at, neck } = D, k = D.shape[0][0] / HEAD.dog.shape[0][0], back = P => P.map(([x, y]) => [x - 5 * k, y + k]); // clear of the eye
  return { ...resizeHead(HEAD.wolf, k * .95), ear: undefined, earShape: earShape.map(back), earTone, earPlanes: earPlanes.map(([t, P]) => [t, back(P)]), earGap, at, neck };
};
// A pale quill, green and wet from the middle to the tip.
const reek = (out, poly, blank, P, tone) => {
  const [a, tip, b] = P, on = (v, u) => [v[0] + (tip[0] - v[0]) * u, v[1] + (tip[1] - v[1]) * u];
  out.stamp(poly(blank(), P, tone), 'bone', { line: false }); out.stamp(poly(blank(), [on(a, .42), tip, on(b, .42)], 3), 'stink', { line: false });
};
// Banded quills with green points: each from a root, at an angle, this long.
const wetQuills = ({ out, poly, blank }, all) => {
  const T = blank();
  for (const [[x, y], a, l] of all) { const c = Math.cos(a), s = Math.sin(a); for (const [p, q, w0, w1, t] of DIPPED) poly(T, [[x + c * l * p - s * w0, y + s * l * p + c * w0], [x + c * l * q - s * w1, y + s * l * q + c * w1], [x + c * l * q + s * w1, y + s * l * q - c * w1], [x + c * l * p + s * w0, y + s * l * p - c * w0]], t); }
  out.stamp(T, 'reekquill', { line: false });
};
// A skunk's face with a porcupine's pale, blunt muzzle.
const muzzled = g => { const k = sizeOf(g), D = g.headData, P = [[14, 0], [18, -1], [21, 3], [16, 5], [11, 5]]; return { ...D, planes: [...D.planes, [4, P.map(([x, y]) => [x * k, y * k])]], whiskers: [[13, 2], [15, 3.4], [16.4, 1.6]].map(([x, y]) => [x * k, y * k]) }; };
// Repaint a small patch of the head so that it turns and moves exactly as the head does.
const onHead = ({ h, zx, zy, put, g }, [ox, oy], r, colour) => { const step = .4 / (g.size || 1); for (let v = -r; v <= r; v += step) for (let u = -r; u <= r; u += step) { const c = colour(u, v); if (c) { const [x, y] = h([ox + u, oy + v]); put(Math.floor(zx(x)), Math.floor(zy(y)), c); } } };
// One armour plate hanging from a point: a dark rim, a face, and light along its upper edge.
const plate = (poly, T, [x, y], [dx, dy], w, l, tone) => {
  const at = (a, d) => [x + a * w * dy + d * l * dx, y - a * w * dx + d * l * dy], P = (q, e) => [at(-q, 0), at(q, 0), at(q, .62 * e), at(q * .5, e), at(-q * .5, e), at(-q, .62 * e)];
  poly(T, P(1, 1), 1); poly(T, P(.84, .88), tone); poly(T, [at(-.7, .04), at(.7, .04), at(.55, .2), at(-.55, .2)], Math.min(5, tone + 1));
};
const topOf = D => Math.min(...D.shape.map(v => v[1])), sizeOf = ({ head, headData: D }) => D.shape[0][0] / HEAD[head].shape[0][0];
const tusk = ({ out, tube, h, a3 }, P, k, far) => { out.rim = true; out.stamp(tube(P.map(([x, y, r]) => a3(h([x * k, y * k]), r * k)), { hatch: 0, add: far ? 0 : 2 }), 'bone', { far }); out.rim = false; };
// A great boar's head in place of the borrowed one, which keeps its own ears. Its snout is bare skin; its tusks curl up on both sides of it.
const boarish = (g, k) => {
  const { at, neck, ear, earShape, earTone, earPlanes, earGap } = g.headData;
  return { ...resizeHead({ ...HEAD.boar, planes: HEAD.boar.planes.map(([t, P]) => [Math.min(t, 4), P]), nose: [], tusks: undefined, tucked: 1, bare: 1, skin: ['flesh', [[3, [[29, -3], [34, -3], [36, 0], [36, 7], [33, 10], [29, 9]]], [4, [[31, -3], [34, -3], [36, 0], [33, 0]]], [1, [[33, 1], [34.6, 1], [34.6, 4], [33, 4]]]]] }, k), ear, earShape, earTone, earPlanes, earGap, at, neck };
};
const BEAST_SIZE = 1.62; // a mammoth's
const fortTusk = ({ out, tube, h, D }, k, far) => { const x = D.lip[0][0] - 8 * k, y = D.lipY - 2.4 * k, P = [[0, 0, 3], [4, 7, 3.2], [13, 11, 2.9], [23, 7, 2.1], [28, -3, .5]].map(([u, v, r]) => { const [X, Y] = h([x + (u + far * 5) * k, y + (v - far * 2.4) * k]); return [X, Math.min(Y, GY - 2 - r * k), r * k * (far ? .85 : 1)]; }); out.rim = true; out.stamp(tube(P, { hatch: 0, add: far ? 0 : 2 }), 'bone', { far }); out.rim = false; };
const BOAR_TUSK = [[15, 6, 2.5], [19.5, 10.5, 2.5], [24.5, 8, 2.1], [26.5, 0, 1.5], [24.5, -8, .5]], FAR_TUSK = BOAR_TUSK.map(([x, y, r]) => [x - 6, y - 4, r * .85]);
// Two tusks, one either side, on a head that has one or none.
const tusked = g => {
  const D = g.headData, k = sizeOf(g), near = D.tusks || [[[22, 10, 3.2], [30, 17, 3.1], [40, 16, 2.4], [47, 8, .9]].map(v => v.map(n => n * k))];
  return { ...D, tusks: near, farTusks: near.map(P => P.map(([x, y, r]) => [x + 8 * k, y - 4 * k, r * .85])) };
};
// A musk ox's long skirt of hair, pale saddle, humped shoulders and beard.
const woolly = g => {
  const B = g.bodyData, dye = c => blend(c || g.coat, 'muskox', .6), { hip: [hx, hy, hr], mid: [mx, my, mr], chest: [cx, cy, cr] } = B;
  const row = (d, n, len, tones) => ({ line: [[hx - hr * .8, hy + hr * d], [hx + hr * .5, hy + hr * (d + .15)], [mx + 4, my + mr * (d + .1)], [cx + cr * .5, cy + cr * d]], n, len, w: 4.4, coat: 'muskox', tones });
  return { ...g, coat: dye(g.coat), headCoat: dye(g.headCoat), face: g.face && dye(g.face), neck: 'muskox', neckMark: 'shaggy', neckFade: undefined, beard: 'muskox', mark: 'mantled', legCoat: dye(g.legCoat), pawCoat: dye(g.pawCoat), bodyData: { ...B, chest: [cx, cy - 2, cr * 1.1] }, drape: g.drape || [row(.35, 19, 15, [1, 1, 2]), row(-.05, 17, 15, [2, 2, 1])] };
};
// A gorilla's skull and brow over a hippo's enormous mouth.
const BIG_MOUTH = {
  shape: [[-13, 6], [-14, -6], [-12, -15], [-7, -21], [0, -22], [5, -18], [8, -13], [12, -12], [15, -9], [14, -5], [19, -4], [26, -7], [33, -6], [38, -1], [39, 8], [35, 13], [26, 13], [16, 11], [9, 12], [5, 16], [-3, 18], [-10, 16]],
  planes: [[4, [[14, -5], [19, -4], [26, -7], [33, -6], [36, -3], [27, -3], [18, 0], [11, 0]]], [2, [[7, 7], [18, 7], [27, 11], [35, 13], [26, 13], [16, 11], [9, 12], [5, 14]]], [4, [[28, 1], [36, 0], [38.5, 7], [34, 11], [28, 10]]]],
  skin: ['gorillaFace', [[3, [[-13, 6], [-14, -6], [-12, -15], [-7, -21], [0, -22], [5, -18], [8, -13], [12, -12], [15, -9], [14, -4], [10, 0], [6, 7], [4, 15], [-3, 18], [-10, 16]]], [4, [[-11, -16], [-7, -21], [0, -22], [5, -18], [3, -17], [-3, -19], [-8, -16]]], [2, [[-13, 6], [-4, 7], [2, 10], [4, 15], [-3, 18], [-10, 16]]], [2, [[5, -10], [9, -12], [15, -9], [14, -4], [10, 0], [5, 1]]], [4, [[5, -11], [9, -13], [12, -12], [15, -9], [11, -9.5], [6, -8.5]]]]],
  headMark: [[1, [[22, 3], [23.4, 3], [23.4, 4.4], [22, 4.4]]], [1, [[26, 6], [27.4, 6], [27.4, 7.4], [26, 7.4]]], [1, [[31, 5], [32.4, 5], [32.4, 6.4], [31, 6.4]]]],
  nose: [[28, -6], [32, -5], [32, -3], [29, -3.5]], lip: [[38, 9], [33, 12], [26, 12], [17, 10], [11, 10]], fangs: [[33, 6, 4], [28, 2, 2], [25, 3, 3]], lipY: 11, gum: 14, tucked: 1, shut: 1,
  jaw: { at: [4, 12], rest: .16, tone: 2, p: [[-5, -2], [9, 0], [20, -1], [30, -2], [32, 1], [31, 8], [23, 11], [9, 10], [-3, 7]], teeth: [[28, 8, 4]] },
};
// A Cape buffalo's horns, sized to whatever head is wearing them.
const horned = g => {
  const D = g.headData; if (D.horns?.length) return D;
  const X = D.shape.map(v => v[0]), k = (Math.max(...X) - Math.min(...X)) / 42, { horns } = resizeHead({ horns: HEAD.buffalo.horns }, k), dy = topOf(D) + 15 * k, move = L => L.map(P => P.map(([x, y, r]) => [x, y + dy, r]));
  return { ...D, horns: horns.map(H => ({ ...H, tubes: move(H.tubes), farTubes: move(H.farTubes) })) };
};
// A horn on either side of the skull: the near one leaves the temple towards you and curls up, the far one shows behind the brow. The hair of the head grows over their roots.
const eitherSide = (D, k, near = [[0, 6, 5], [-9, 4, 5], [-15, -5, 4.2], [-12, -17, 3.1], [-3, -26, 1.8], [2, -29, .5]], far = [[9, 3, 4.4], [18, -2, 4], [23, -11, 3.2], [21, -22, 2.2], [15, -29, .5]]) => { const top = topOf(D), on = P => P.map(([x, y, r]) => [x * k, top + y * k, r * k]); return { horns: [{ ramp: 'horn', shift: [0, 0], tubes: [on(near)], farTubes: [on(far)] }], palm: undefined, crown: undefined }; };
const roots = ({ out, poly, blank, h, D, g }, k, x = 0, y = 6) => { const T = blank(), top = topOf(D); loop(6, i => { const u = i / 5, X = (x + 4 - u * 7) * k, Y = top + (y - 4 + u * 8.5) * k, n = (4.4 + i * 3 % 4) * k; poly(T, [[X + 2 * k, Y - 1.6 * k], [X - n, Y - .6 * k + (u - .4) * 2 * k], [X + 1.6 * k, Y + 1.8 * k]].map(h), i % 2 ? 3 : 2); }); out.stamp(T, g.face || g.headCoat || g.coat, { line: false }); };
// One coat for the whole animal, somewhere between its parents'.
const oneCoat = (g, coat, mark = 'strands', leg = mark) => { const { tailGene } = g; return { ...g, coat, headCoat: undefined, face: undefined, neck: undefined, legCoat: undefined, hindCoat: undefined, tailCoat: undefined, neckFade: undefined, legFade: undefined, tailFade: undefined, combFade: undefined, crest: undefined, mark, neckMark: mark, legMark: leg, hindMark: leg, furry: undefined, headData: { ...g.headData, coat: mark }, ...(tailGene && { tailGene: { ...tailGene, coat, tailCoat: tailGene.tailCoat && coat } }) }; };
// How big the two trees are, whichever head carries them, and where they end, for eyes that grow out of antlers.
const treeSize = D => clampTo(span(D), .92, 1.06);
const treetops = D => { const s = treeSize(D), top = topOf(D) + 3, side = (X, dir) => [[2, 48], [15, 72], [30, 70], [47, 58], [38, 32]].map(([x, y]) => [(X + x * dir) * s, top - y * s]); return { near: side(-4, -1), far: side(5, 1) }; };
// One mass of leaves: small rounded sprays heaped into one big form, lit from above on the left, dark in the folds and underneath, with a ragged edge. Grain and folds are measured from its own middle, so they travel with it.
const foliage = ({ blank, zx, zy }, T, [cx, cy], rx, ry, seed, dim = 0) => {
  const H = T.length / W, Z = zx(1) - zx(0), X0 = zx(cx), Y0 = zy(cy), n = Math.max(4, Math.round(rx * ry / 11)), R = Math.min(rx, ry) * .5 + 1, big = Math.max(rx, ry) + 3;
  const sprays = Array.from({ length: n }, (_, i) => { const a = i * 2.4 + seed, q = Math.sqrt((i + .5) / n) * .82, r = R * (.72 + chance(i * 3 + seed) * .5), y = Math.sin(a) * q * ry; return [Math.cos(a) * q * rx, y > ry * .35 ? ry * .35 + (y - ry * .35) * .5 : y, r, (1 - q * q) * R * 1.5]; }); // flatter below than above
  for (let py = Math.max(0, Math.floor(Y0 - big * Z)); py < Math.min(H, Y0 + big * Z); py++) for (let px = Math.max(0, Math.floor(X0 - big * Z)); px < Math.min(W, X0 + big * Z); px++) {
    const u = (px + .5 - X0) / Z, v = (py + .5 - Y0) / Z, row = Math.floor(v / 1.6), leaf = chance(Math.floor(u / 2.4 + (row % 2) * .5) * 7 + row * 31 + seed * 5); let best = -1e9, next = -1e9, S;
    for (const s of sprays) { const r = s[2] * (.84 + leaf * .3), d = r * r - (u - s[0]) ** 2 - (v - s[1]) ** 2; if (d < 0) continue; const z = Math.sqrt(d) + s[3]; if (z > best) { next = best; best = z; S = s; } else if (z > next) next = z; }
    if (!S) continue;
    const lit = (x, y) => -x * .5 - y * .85, l = lit((u - S[0]) / S[2], (v - S[1]) / S[2]) * .55 + lit(u / rx, v / ry) * .55 + (leaf - .5) * .62 - (best - next < .7 ? .22 : 0) - dim;
    T[py * W + px] = l > .62 ? 4 : l > .16 ? 3 : l > -.34 ? 2 : 1;
  }
  return T;
};
// One tree, grown like an antler: the beam leaves the skull thick and in the colour of the coat, forks and forks again, each branch parting slowly from the last and thinner than it, and turns to bark. Leaves hang behind the branches and in front of them.
const trees = ({ out, tube, blank, h, D, tick, g, zx, zy }, far) => {
  const top = topOf(D), s = treeSize(D), dir = far ? 1 : -1, X = far ? 5 : -4, sway = Math.sin(tick * .12) * 1.5, at = (x, y) => h([(X + x * dir) * s + sway * y / 60, top + 4 - y * s]), kit = { blank, zx, zy };
  const crown = (P, dim) => P.forEach(([x, y, rx, ry], i) => out.stamp(foliage(kit, blank(), at(x, y), rx * s, ry * s, i * 5 + far * 3 + (dim ? 40 : 1), dim), 'leaf', { far }));
  crown(far ? [[8, 52, 11, 9], [32, 55, 13, 10]] : [[4, 55, 10, 8], [30, 52, 14, 10]], .5);
  const T = blank(), limb = P => { // its grain runs along the branch and is measured from the branch itself, so it goes where the branch goes
    const Q = P.map(([x, y, r]) => [...at(x, y), r * s]), q = tube(Q, { hatch: 0, hold: (x, y, t, dx, dy) => { const i = Math.min(Q.length - 2, Math.floor(t * (Q.length - 1))), [a, b] = [Q[i], Q[i + 1]]; return [Math.floor((dx * (b[1] - a[1]) - dy * (b[0] - a[0])) / (Math.hypot(b[0] - a[0], b[1] - a[1]) || 1) / 1.4), 0]; }, mark: (x, y, v, t) => { const k = chance(x * 13 + Math.floor(t * Q.length * 1.3 + chance(x + 50) * 3) * 7 + P[0][1]); return k < .32 ? Math.max(1, v - 1) : k > .9 ? Math.min(4, v + 1) : v; } });
    for (let i = 0; i < q.length; i++) if (q[i] >= 0) T[i] = q[i]; };
  // twigs first and the beam last, so that every fork is one piece of wood
  limb([[21, 44, 2], [20, 52, 1.7], [15, 60, 1.2], [13, 68, .7]]); limb([[21, 46, 2], [24, 55, 1.6], [31, 62, 1.1], [34, 69, .6]]);
  limb([[33, 38, 2], [40, 44, 1.6], [44, 52, 1.1], [44, 59, .6]]); limb([[36, 39, 1.8], [44, 41, 1.3], [51, 46, .7]]);
  limb([[9, 17, 2.8], [17, 21, 2.2], [27, 23, 1.6], [37, 29, .8]]);
  limb([[3, 8, 3], [3, 17, 2.6], [-1, 26, 2], [-1, 36, 1.4], [2, 46, .8]]);
  limb([[12, 23, 3.4], [18, 31, 2.9], [21, 40, 2.4], [21, 47, 1.9]]);
  limb([[-.5, 1, 4.6], [1.5, 5, 4.5], [5, 12, 4.1], [11, 21, 3.7], [18, 29, 3.1], [27, 34, 2.5], [35, 39, 2]]);
  const [rx, ry] = at(0, 0).map((v, i) => (i ? zy : zx)(v)), Z = zx(1) - zx(0), near = (9 * s * Z) ** 2;
  const [ux, uy] = at(0, 1).map((v, i) => (i ? zy : zx)(v) - (i ? ry : rx)), um = Math.hypot(ux, uy) || 1;
  for (let y = Math.max(0, Math.floor(ry - 9 * Z)); y < ry + 9 * Z; y++) for (let x = Math.max(0, Math.floor(rx - 9 * Z)); x < Math.min(W, rx + 9 * Z); x++) { const i = y * W + x; if (!(T[i] >= 0)) continue; const up = ((x - rx) * ux + (y - ry) * uy) / um / Z, side = Math.floor(((x - rx) * uy - (y - ry) * ux) / um / 1.5); if (up < -chance(side + 9) * 3.2) T[i] = -1; else if (up < 2.5) T[i] = Math.max(T[i], 2 + (chance(side + 30) > .35 ? 1 : 0)); } // no lower rim: hair of the brow runs up into it in locks
  out.stamp(T, 'bark', { far, join: (i, x, y) => ((x - rx) ** 2 + (y - ry) ** 2 < near ? 1 : 0) });
  out.fade(T, [g.coat], [[rx, ry], at(9, 18).map((v, i) => (i ? zy : zx)(v))], 0); // it is still skin and hair where it leaves the skull
  crown(far ? [[52, 48, 10, 8], [38, 29, 8, 5.5], [0, 47, 8, 6.5], [39, 66, 12, 8.5], [19, 66, 14, 10]] : [[37, 30, 9, 6], [50, 49, 11, 9], [-1, 44, 7, 6], [12, 63, 11, 8], [32, 68, 17, 12.5]], 0);
};
// A mane of leaves. It finds the outline of the back as it is drawn in this very pose, from the rump to the skull, and grows locks along it that sweep back and fall to the side: long over the shoulders, nothing at either end.
const leafMane = ({ out, poly, blank, back, nape, B: { hip }, D, zx, zy }) => {
  const H = out.t.length / W, Z = zx(1) - zx(0), from = Math.round(zx(back(0)[0] - hip[2] * .6)), to = Math.round(zx(nape()[0] + Math.min(...D.shape.map(v => v[0])) * .3)), raw = [];
  for (let x = Math.max(0, from); x <= Math.min(W - 1, to); x++) { let y = Math.max(0, Math.floor(zy(back(.5)[1] - 90))); while (y < H && out.t[y * W + x] < 0) y++; if (y < H) raw.push([(x + .5 - zx(0)) / Z, (y - zy(0)) / Z]); }
  if (raw.length < 12) return;
  const line = raw.map(([x], i) => { let sum = 0, n = 0; for (let k = -5; k <= 5; k++) if (raw[i + k]) { sum += raw[i + k][1]; n++; } return [x, sum / n]; }), far = [0]; for (let i = 1; i < line.length; i++) far.push(far[i - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]));
  const long = far.at(-1), peak = clampTo(far[Math.max(0, line.findIndex(v => v[0] >= back(.84)[0]))] / long, .45, .62), full = u => { const q = u < peak ? u / peak : (1 - u) / (1 - peak); return Math.sin(q * Math.PI / 2) ** (u < peak ? 2.4 : 2) * .88 + q * .12; };
  const spot = d => { let i = far.findIndex(v => v >= d); if (i < 0) i = far.length - 1; const a = line[Math.max(0, i - 4)], b = line[Math.min(line.length - 1, i + 4)], m = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [...line[i], (a[0] - b[0]) / m, (a[1] - b[1]) / m]; }; // the place, and the way towards the rump
  const count = 28, bush = blank(); // always as many, or they would jump about as it moves
  loop(13, i => { const u = (i + .5) / 13, f = full(u), r = f * (4.6 + chance(i * 7) * 2.2), [x, y] = spot(u * long); if (r > 1.6) { const B = foliage({ blank, zx, zy }, blank(), [x, y + r * .1], r * 1.25, r, i * 3 + 2, .1); for (let k = 0; k < B.length; k++) if (B[k] >= 0) bush[k] = B[k]; } });
  out.stamp(bush, 'leaf', { line: false }); // small bushes along the crest, and the hair falls out of them
  // rise: how far it stands off the back, fall: how far its tip hangs below its root, both for each unit of length
  for (const [row, rise, fall, size, wide, tones] of [[1, .15, 1, 16, 2.1, [1, 2]], [2, .2, .7, 11.5, 2, [2, 3]], [3, .25, .35, 7, 1.6, [3, 4]]]) {
    const T = blank();
    for (let i = 0; i <= count; i++) {
      const u = (i + (row % 2) * .5) / count, f = u < 1 ? full(u) : 0, n = f * size * (.75 + chance(i * 5 + row * 17) * .5); if (n < 1) continue;
      const [x, y, bx, by] = spot(u * long), w = (wide * (.45 + .55 * f)), tone = tones[chance(i * 9 + row) < .55 ? 0 : 1], back1 = row === 1 ? .62 : .85, down = fall * (.35 + .65 * f), at = q => [x + bx * n * q * back1 + by * n * down * q * q * .6, y + .8 + by * n * q * back1 - n * rise * 2 * q * (1 - q) + n * down * q * q * (.4 - bx * .6)]; // it falls partly straight down and partly along the side it lies on
     
      const S = [0, .25, .5, .75, 1].map(at), side = k => S.map(([X, Y], q) => { const [a, b] = [S[Math.max(0, q - 1)], S[Math.min(4, q + 1)]], m = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, r = w * [.7, 1, .85, .7, 0][q] * k; return [X - (b[1] - a[1]) / m * r, Y + (b[0] - a[0]) / m * r]; });
      poly(T, [...side(1.35), ...side(-1.35).reverse()], Math.max(1, tone - 1)); poly(T, [...side(.75), ...side(-.75).reverse()], tone);
      if (f > .3) for (const q of [1, 2, 3]) { const [X, Y] = S[q], e = q % 2 ? 1 : -1; poly(T, [[X - .4, Y - .8], [X + bx * 2 + .3, Y + by * 2 + e * 2.3], [X + bx * 2.6, Y + by * 2.6 + e * .6]], Math.min(4, tone + (e < 0 ? 1 : 0))); } // leaflets
    }
    out.stamp(T, 'leaf', { line: row === 1 });
  }
};
const thinner = (D, base, top = base) => ({ ...D, neck: [D.neck[0] * base, D.neck[1] * top] });
const ball = (x, y, r, n = 12) => Array.from({ length: n }, (_, i) => [x + Math.cos(i / n * Math.PI * 2) * r, y + Math.sin(i / n * Math.PI * 2) * r]);
// Puffs of gas behind the animal, every other pixel, swelling as they rise.
const gas = ({ px, back, hex, tick }, n, cols) => loop(n, i => {
  const t = (tick * .018 + i / n) % 1, [x, y] = back(chance(i + 5)), R = 7 + t * 13, X = Math.round(x - 6 - t * 12 + Math.sin(tick * .08 + i * 2) * 5), Y = Math.round(y + 16 - t * 46), c = hex(cols[Math.min(cols.length - 1, Math.floor(t * cols.length))]);
  for (let v = -R | 0; v <= R; v++) for (let u = -R | 0; u <= R; u++) { const q = Math.hypot(u, v * 1.15) / R, p = ((Y + v) * W + X + u) * 4; if (q > 1 || X + u < 2 || X + u > W - 3 || Y + v < 2 || Y + v > GY + OY || px[p + 3]) continue; if ((X + u + Y + v) % 2 || (q > .82 && (X + u) % 2) || (t > .85 && (Y + v) % 2)) continue; [px[p], px[p + 1], px[p + 2]] = c; px[p + 3] = 255; }
});

export const LOOKS = {
  // Moon-silver, a crescent on the shoulder, and eyes that do not match: blue facing right, gold facing left.
  dogwolf: g => ({ ...recoat(g, 'moon'), saddle: 1, headData: wolfish(g), get iris() { return this.flipped ? ['#ffcf4a', '#c98a1e'] : ['#7fd4ff', '#2f86d0']; },
    look: {
      body: ({ out, poly, blank, b, B }) => { const [x, y, r] = [B.mid[0] + 4, B.mid[1] - 1, B.mid[2]], n = Math.min(8, r * .62), P = []; loop(13, i => { const a = -1.9 + i / 12 * 3.8; P.push(b(x - 4 + Math.cos(a + Math.PI) * n, y - 1 + Math.sin(a + Math.PI) * n)); }); loop(13, i => { const a = 1.9 - i / 12 * 3.8; P.push(b(x - 4 + n * .55 + Math.cos(a + Math.PI) * n * .82, y - 1 + Math.sin(a + Math.PI) * n * .82)); }); out.stamp(poly(blank(), P, 5), 'moon', { line: false }); },
      paint: ({ back, put, hex, tick }) => loop(5, i => { const t = (tick * .05 + i * .2) % 1, [x, y] = back(.1 + chance(i + Math.floor(tick * .05 + i * .2) * 7) * .85), c = hex('#ffffff'); if (t > .35) return; const s = t > .1 && t < .25 ? 2 : 1; loop(s * 2 + 1, k => { put(x + k - s, y + 5, c); put(x, y + 5 + k - s, c); }); }),
    } }),
  // Half porcupine, half skunk: a full coat of banded quills with wet green points, a crest of them from brow to shoulder and more in the tail; a skunk's stripe down the face and along the flank, in a cloud nobody wants to stand in.
  stink: g => ({ ...recoat(g, 'stinkfur'), legMark: 'dark', tailScale: (g.tailScale || 1) * .78, bodyData: { ...(g.bodyData || BODY[g.body]), quills: 'reekquill' }, headData: g.head === 'skunk' ? muzzled(g) : g.headData, look: {
    cut: k => { const L = k.tailLine; if (!L || (g.tailGene || g).tail !== 'plume') return; const S = k.spline(L, 12), n = S.length - 1, all = []; for (let i = 0; i < 13; i++) { const at = Math.round(n * (.2 + i * .06)), [x, y, r] = S[at], [x0, y0] = S[Math.max(0, at - 6)], a = Math.atan2(y - y0, x - x0) - .62 + i * .012, side = a - 1; all.push([[x + Math.cos(side) * r * .5, y + Math.sin(side) * r * .5], a, 13 + i * 3 % 5]); } wetQuills(k, all); },
    body: ({ out, tube, b, B }) => { const low = ([, y, r]) => y + Math.min(16.5 - r, r * .6), [H, M, C] = [B.hip, B.mid, B.chest]; out.stamp(tube([[H[0] - 9, low(H) - 3, .4], [H[0] + 4, low(H), 1.5], [M[0], low(M), 2.4], [C[0] - 3, low(C) - 1, 1.7], [C[0] + 9, low(C) - 5, .4]].map(([x, y, w]) => [...b(x, y), w]), { hatch: 0, add: 2 }), 'stinkfur', { line: false }); }, // the skunk's stripe, just under the last quills
    nape: k => { const q = sizeOf(g); wetQuills(k, [[-13, -1, 15, -2.75], [-11, -4, 18, -2.6], [-8.5, -6.5, 19, -2.42], [-5.5, -8, 18, -2.25], [-2, -9, 15, -2.05], [1.5, -9, 11, -1.9]].map(([x, y, l, a]) => { const root = k.h([x * q, y * q]), tip = k.h([(x + Math.cos(a)) * q, (y + Math.sin(a)) * q]); return [root, Math.atan2(tip[1] - root[1], tip[0] - root[0]), l * q]; })); }, // from the head itself, so they turn with it
    paint: k => { gas(k, 9, ['#c8ec5e', '#9acb36', '#699a22']); drift({ ...k, back: t => { const [x, y, r] = k.back(t); return [x - 8, y - 34, r]; } }, 26, ['#efffaa', '#c8ec5e', '#9acb36', '#699a22'], { rise: 40, from: 0, span: .9, wide: 10, big: 2 }); },
  } }),
  // It has already left: two fading copies and the wind behind it.
  blur: g => ({ ...g, look: { paint: ({ px, hex, tick }) => {
    const H = px.length / 4 / W, own = px.slice(), inks = [hex('#bfe9ff'), hex('#6fb6e8')];
    for (const [k, dx] of [[1, 34], [0, 18]]) for (let y = 0; y < H; y++) for (let x = 0; x < W - dx; x++) { const i = (y * W + x) * 4, j = (y * W + x + dx) * 4; if (!own[j + 3] || own[i + 3] || px[i + 3] && !k || (x + y * 2 + tick) % (k ? 4 : 3) === 0 || k && y % 2) continue; const c = inks[k]; px[i] = c[0]; px[i + 1] = c[1]; px[i + 2] = c[2]; px[i + 3] = k ? 130 : 190; }
    loop(9, n => { const y = GY + OY - 115 + Math.floor(chance(n) * 104), x = GX + OX - 38 - ((tick * 9 + chance(n + 9) * 120) % 78), len = 14 + chance(n + 4) * 22; loop(Math.floor(len), q => { const i = (y * W + Math.floor(x + q)) * 4; if (px[i + 3]) return; px[i] = 235; px[i + 1] = 248; px[i + 2] = 255; px[i + 3] = 210; }); });
  } } }),
  // Dressed for the day of the dead: a sugar skull, painted bones and marigolds.
  undying: g => ({ ...recoat(g, 'night'), mark: null, neckMark: null, legMark: null, hindMark: null, iris: ['#ffe89a', '#ffa526'], look: {
    body: ({ out, poly, blank, tube, B, b, a3, back }) => {
      const [mx, my, mr] = B.mid, R = mr * .62, P = []; loop(12, i => { const a = i / 12 * Math.PI * 2, w = R * (1 + .16 * Math.sin(i * 2.7)); P.push(b(mx - 1 + Math.cos(a) * w * 1.25, my + 1 + Math.sin(a) * w)); });
      out.stamp(poly(blank(), P, 1), 'flesh', { line: false });
      loop(4, i => { const x = mx - R * .9 + i * R * .6; out.stamp(tube([a3(b(x + 1.5, my - R * .75), 1.5), a3(b(x - 1.5, my + 1), 1.7), a3(b(x + 1, my + R * .8), 1.2)], { hatch: 0, add: 1 }), 'calavera', { line: false }); });
      loop(12, i => { const [x, y] = back(.04 + i * .078); out.stamp(poly(blank(), [[x - 1.7, y + 1.4], [x + 1.3, y + 1], [x + 1.5, y + 4.4], [x - 1.5, y + 4.8]], 4), 'calavera', { line: false }); }); // the spine
    },
    limb: ({ out, tube, poly, blank, a3 }, { top, bend, low, far }) => { // painted leg bones
      const mid = (p, q, u) => [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u];
      for (const [p, q] of [[mid(top, bend, .3), mid(top, bend, .86)], [mid(bend, low, .16), mid(bend, low, .92)]]) { out.stamp(tube([a3(p, 1.2), a3(q, 1)], { hatch: 0, add: 2 }), 'calavera', { line: false, far: far ? 2 : 0 }); for (const [x, y] of [p, q]) out.stamp(poly(blank(), ball(x, y, 1.9, 8), 4), 'calavera', { line: false, far: far ? 2 : 0 }); }
    },
    head: ({ out, poly, blank, h, D, g }) => { // a sugar skull, painted for the day of the dead
      const [ex, ey] = D.eye, s = 1 / (g.size || 1), mass = D.shape.reduce((a, v) => [a[0] + v[0] / D.shape.length, a[1] + v[1] / D.shape.length], [0, 0]), stamp = (P, t, ramp) => out.stamp(poly(blank(), P.map(h), t), ramp, { line: false });
      stamp(D.shape.map(([x, y]) => [mass[0] + (x - mass[0]) * .86 + 1, mass[1] + (y - mass[1]) * .84]), 4, 'calavera');
      loop(9, i => { const a = i / 9 * Math.PI * 2; stamp(ball(ex + Math.cos(a) * 4.7, ey + Math.sin(a) * 4.7, 1.9, 8), i % 2 ? 3 : 2, i % 2 ? 'marigold' : 'rose'); });
      stamp(ball(ex, ey, 4.4), 0, 'calavera');
      const [fx, fy] = D.lip[0], back = D.lip.at(-1); stamp([[fx, fy - 1.2 * s], [back[0] - 3, back[1] - 1.4 * s], [back[0] - 3, back[1] - .2 * s], [fx, fy]], 0, 'calavera');
      loop(5, i => { const u = (i + .6) / 5, x = fx + (back[0] - 2 - fx) * u, y = fy + (back[1] - fy) * u - .8; stamp([[x - .5 * s, y - 2.4 * s], [x + .6 * s, y - 2.4 * s], [x + .6 * s, y + 2.2 * s], [x - .5 * s, y + 2.2 * s]], 0, 'calavera'); });
      loop(3, i => stamp(ball(ex - 6.6 - i * .4, ey + 4 + i * 3, .9, 6), 2, ['rose', 'marigold', 'rose'][i]));
      const top = Math.min(...D.shape.map(v => v[1])); for (const [x, y, r, ramp] of [[-9, top + 5, 4, 'rose'], [-3.5, top + .6, 4.6, 'marigold'], [3, top + 1, 3.4, 'rose']]) { loop(7, i => { const a = i / 7 * Math.PI * 2 + x; stamp(ball(x + Math.cos(a) * r * .62, y + Math.sin(a) * r * .62, r * .46, 7), 2 + i % 3, ramp); }); stamp(ball(x, y, r * .34, 6), 1, ramp); } // a crown of flowers
    },
    paint: k => { const { put, hex, zx, zy, back, tick } = k; loop(5, i => { const t = (tick * .016 + chance(i + 2)) % 1, [x, y] = back(.2 + chance(i) * .8), c = hex(i % 2 ? '#ffa526' : '#f0588c'), X = zx(x) - t * 26 + Math.sin(tick * .1 + i * 2) * 5, Y = zy(y) - 14 + t * 60; if (Y > GY + OY - 2) return; put(X, Y, c); put(X + 1, Y, c); if (tick % 10 < 5) put(X, Y + 1, c); else put(X + 1, Y - 1, c); }); }, // falling petals
  } }),
  // A body made of night, with stripes of light moving through it.
  phantom: g => { const D = g.headData, cat = g.head === 'tiger', { tailGene, ...rest } = recoat(g, 'voidglow'); return { ...rest, headCoat: 'void', face: 'void', pawCoat: 'void', mark: 'glowBody', neckMark: 'glowNeck', legMark: 'glowLeg', hindMark: 'glowLeg', headData: { ...D, coat: 'fur', headMark: [], whiskers: undefined, feelers: undefined, comb: D.comb && { ...D.comb, coat: 'void', mark: undefined }, ...(cat ? {} : { tucked: 1, shut: 3.4 }) }, iris: ['#ffffff', '#9ff6ff'], tailGene: { ...tailGene, tailMark: 'glowTail' }, mane: g.mane && 'void', look: {
    head: ({ out, poly, blank, h, tooth, D: E, g: { head } }) => {
      if (head === 'zebra') for (const [dx, n] of [[0, 8], [-4.5, 6]]) tooth(h, E.fangs[0][0] + dx, E.lipY - 1, n, 3);
      const T = blank(); const N = blank(), end = 15 * sizeOf(g); for (const [, P] of D.headMark || []) poly(P.every(([x]) => x > end) ? N : T, P.map(h), P.every(([x]) => x > end) ? 1 : 5); out.stamp(N, 'void', { line: false }); out.stamp(T, 'voidglow', { line: false }); // its own stripes, lit
    },
    paint: ({ px, h, put, hex, tick, zx, zy, g: { head } }) => {
      const s = sizeOf(g); if (head === 'tiger') for (const [x, y, dx, dy] of [[17, 0, 11, -3.5], [17.5, 2, 12, 0], [16.5, 4, 10.5, 4]]) loop(27, i => { const q = i / 26, [X, Y] = h([(x + dx * q) * s, (y + dy * q + q * q * 2.4) * s]); put(zx(X), zy(Y), hex(q < .5 ? '#ffffff' : '#c9f6ff')); }); // whiskers, right off the face
      const lit = hex('#c9f6ff'), low = hex('#6fc4ec'); for (let i = 0; i < px.length; i += 4) if (px[i + 3] && px[i] === lit[0] && px[i + 1] === lit[1] && px[i + 2] === lit[2] && Math.sin((i / 4 % W - OX) * .05 - tick * .12) < .35) { px[i] = low[0]; px[i + 1] = low[1]; px[i + 2] = low[2]; } // the light runs along them
    } } }; },
  // Nothing bothers it. There is an orange on its head.
  zen: g => ({ ...g, headData: { ...thinner(g.headData, .82, .8), at: [g.headData.at[0] + (g.head === 'capybara' ? 19 : 0), g.headData.at[1] - (g.head === 'capybara' ? 3 : 0)], eyeMap: 'sleepy' }, iris: ['#3a2620', '#1c1218'], look: {
    head: ({ out, tube, poly, blank, h, D }) => {
      const high = Math.min(...D.shape.map(v => v[1])), top = D.shape.filter(v => v[1] < high + 3), [x, y] = [top.reduce((a, v) => a + v[0], 0) / top.length + 1, high + 1];
      const [X, Y] = h([x, y]); out.stamp(tube([[X, Y - 6, 7.4], [X + .2, Y - 6, 7.4]], { hatch: 0 }), 'orange'); out.stamp(poly(blank(), [[X + 1, Y - 12], [X + 5, Y - 16], [X + 10, Y - 15], [X + 6, Y - 12]], 3), 'leaf'); out.stamp(poly(blank(), [[X - 1, Y - 15], [X + 1, Y - 15], [X + 1, Y - 12], [X - 1, Y - 12]], 1), 'rust', { line: false });
    },
  } }),
  // An armadillo the size of a mammoth: scales over every part of it, and a mammoth's tusks and long hair showing underneath.
  fortress: raw => { const g = oneCoat(recoat(raw, 'armadillo'), 'armadillo', 'scales'), k = sizeOf(raw), D = g.headData, small = raw.head === 'armadillo', q = small ? 1.45 : 1, big = small ? resizeHead(D, q) : D, B = g.bodyData || BODY[g.body], { hip: [hx, hy, hr], mid: [mx, my, mr], chest: [cx, cy, cr] } = B;
    return { ...g, tufts: undefined, skirt: undefined, shag: undefined, mane: undefined, bodyData: { ...B, fur: 0, neckFur: 0 }, size: Math.max(g.size || 1, BEAST_SIZE), headData: { ...big, coat: 'scales', at: [D.at[0] + (small ? 4 : 0), D.at[1] + (small ? 6 : 0)], tusks: undefined, farTusks: undefined, trunk: small ? undefined : D.trunk },
      drape: [{ line: [[hx - hr * .6, hy + hr * .62], [mx, my + mr * .66], [cx + cr * .5, cy + cr * .7]], n: 25, len: 15, w: 3.6, coat: 'mammoth', tones: [1, 2, 1] }], look: {
      nape: kit => fortTusk(kit, k * q, 1), head: kit => fortTusk(kit, k * q, 0),
    } }; },
  // Fangs of blue ice, and a coat that is half smoke.
  ghost: g => ({ ...recoat(g, 'smoke'), mark: 'smudges', neckMark: 'smudges', legMark: 'smudges', hindMark: 'smudges', iris: ['#d8fbff', '#58c4f0'], headData: { ...thinner(g.headData, .84, .78), tusks: undefined, farTusks: undefined, underLip: 1 }, look: {
    head: ({ out, tube, h, a3, D }) => { // two sabers of ice, one clearly in front, both out from under the lip
      const s = span(D), x = D.fangs[0][0] - 2 * s, y = D.lipY - 2, saber = (dx, dy, w, far) => { out.rim = true; out.stamp(tube([[x + dx, y + dy, 2.9 * w], [x + dx + 1, y + dy + 10 * s, 2.7 * w], [x + dx - 1, y + dy + 19 * s, 1.9 * w], [x + dx - 5 * s, y + dy + 27 * s, .5]].map(([X, Y, r]) => { const q = h([X, Y]); return [q[0], Math.min(q[1], GY - 2), r]; }), { hatch: 0, add: far ? 0 : 1 }), 'ice', { far }); out.rim = false; };
      saber(5.5 * s, -1, .8, 1); saber(0, 0, 1, 0);
      out.stamp(tube([a3(h([x - 4 * s, y - 1]), 2.6 * s), a3(h([x + 8 * s, y - 2.4]), 2.6 * s)], { hatch: 0, add: 1 }), 'smoke', { line: false }); // the lip they grow from
    },
    paint: k => { const { px, tick } = k, H = px.length / 4 / W; for (let y = Math.max(0, GY + OY - 44); y < H; y++) for (let x = 0; x < W; x++) { const i = (y * W + x) * 4; if (px[i + 3]) px[i + 3] = Math.max(90, 255 - (y - GY - OY + 44) * 5) * ((x + y * 2 + (tick >> 1)) % 5 ? 1 : .6); } drift(k, 16, ['#ffffff', '#cfe0ec', '#9fb6cc'], { rise: 26, wide: 10, big: 1 }); },
  } }),
  // It wears what it has eaten: a hell pig's great head on a hyena, one spotted coat, and a jaw of bare bone.
  bone: raw => { const g = oneCoat(raw, blend('hyena', 'daeodon', .4), 'hyena', 'hyenaLeg'), D = g.headData; return { ...g, crest: 'hyenaMane', mane: 'hyenaMane', iris: ['#ff5a3a', '#a3161a'], headData: { ...D, coat: 'fur', bare: 1, tucked: 1, eyeMap: 'wolf' }, look: {
    body: ({ out, poly, blank, back }) => { loop(6, i => { const [x, y] = back(.1 + i * .15); out.stamp(poly(blank(), [[x - 3, y + 3], [x - 1, y - 6], [x + 3, y + 3]], 4), 'darkbone'); }); },
    head: ({ out, poly, blank, j, h, D: E }) => { // the jawbone itself: a tall branch up to the cheek, a thick curved body, and every tooth out of its own socket
      const J = E.jaw, end = J.teeth[0][0] + 3, k = end / 20, S = P => P.map(([x, y]) => j([x * k, y * k])), T = blank(), fits = P => P.map(([x, y]) => [x, Math.min(y, GY - 1)]);
      poly(T, fits(S([[-7, -11], [-2, -12], [0, -5], [4, -1], [12, 0], [19, -1.4], [21.5, 1], [20, 5], [14, 7.4], [5, 8], [-3, 6], [-7, 0]])), 3); poly(T, fits(S([[-6, -10], [-3, -11], [-1.4, -4], [4, .4], [12, 1.4], [19, .2], [12, 3.2], [3, 3], [-4, -1]])), 4); poly(T, fits(S([[-4, 4], [5, 5.6], [14, 5.2], [20, 3], [20, 5], [14, 7.4], [5, 8], [-3, 6]])), 2); for (const [x, y] of [[-3.4, -5], [8, 4]]) poly(T, S([[x - .9, y - .7], [x + .9, y - .7], [x + .9, y + .7], [x - .9, y + .7]]), 1);
      out.stamp(T, 'darkbone');
      const spike = (to, x, y, n, w) => { const P = [[x - w, y + Math.sign(n) * .9], [x + w, y + Math.sign(n) * .9], [x + w * .55, y - n * .5], [x - 1.3, y - n], [x - w * .8, y - n * .45]]; out.rim = true; out.stamp(poly(poly(blank(), P.map(to), 5), [[x - w, y], [x - w * .2, y], [x - 1.3, y - n], [x - w * .8, y - n * .45]].map(to), 3), 'bone', { line: true }); out.rim = false; };
      for (const [x, n, w] of [[18.4, 9, 2], [14.4, 5, 1.5], [11, 6, 1.6], [7.6, 4.4, 1.4]]) spike(j, x * k, -.6 * k, n * k, w * k);
      for (const [dx, n, w] of [[-3, 8, 2], [-8, 4.4, 1.4], [-12, 5.4, 1.5]]) spike(h, E.fangs[0][0] + dx * k, E.lipY + .4, -n * k, w * k);
      const [ex, ey] = E.eye; out.stamp(poly(blank(), [[ex - 7, ey - 3.4], [ex - 2, ey - 6.4], [ex + 5, ey - 4.6], [ex + 8, ey - 1.6], [ex, ey - 3.4]].map(h), 2), g.coat, { line: false }); // a heavy brow
    },
  } }; },
  // Half bull, half giant ape: fists in front, hooves behind, a horn on each side and a ring through its nose.
  minotaur: raw => { const k = sizeOf(raw), base = hybrid({ head: raw.head, body: raw.body, legs: 'gigantopithecus', tail: 'bull' }) || raw, g0 = { ...base, headData: base.headData || HEAD[base.head] }, g = oneCoat(g0, blend('giganto', 'bull', .5)), B = g.bodyData || BODY[g.body], ape = raw.body === 'gigantopithecus', D = g.headData;
    return { ...withHind({ ...g, pawCoat: g0.pawCoat || 'gigantoFace', beard: undefined, mane: g.coat, bodyData: ape ? { ...B, hip: [B.hip[0], B.hip[1] - 3, B.hip[2] * .92], mid: [B.mid[0], B.mid[1] + 3, B.mid[2] * .9], fur: 2.4 } : B }, 'bull'), hindCoat: g.coat, iris: ['#ffb02e', '#e0431c'], headData: { ...D, coat: 'strands', headMark: [], ...eitherSide(D, k * 1.25), tips: { near: [[2 * k, topOf(D) - 34 * k]], far: [[18 * k, topOf(D) - 34 * k]] } }, look: {
      head: kit => {
        const { out, poly, blank, h, D: E } = kit; roots(kit, k * 1.25);
        const N = E.nose.length ? E.nose : [E.lip[0]], front = Math.max(...N.map(v => v[0])), low = Math.max(...N.map(v => v[1])), T = blank(), r = 3.7 * k; // a ring through the nose: open at the top, where it goes in
        loop(30, i => { const a = -.55 + i / 29 * (Math.PI + 1.5), [X, Y] = h([front - 2.4 * k + Math.cos(a) * r, low + 1.6 * k + Math.sin(a) * r * 1.1]); poly(T, [[X - .9, Y - .9], [X + .9, Y - .9], [X + .9, Y + .9], [X - .9, Y + .9]], i < 12 ? 5 : 3); }); out.stamp(T, 'orange');
      },
    } }; },
  // All black, with four scythes.
  reaper: g => ({ ...recoat(g, 'soot'), skirt: undefined, drape: undefined, mark: null, neckMark: null, legMark: null, hindMark: null, iris: ['#f4f0ff', '#b9a8ff'], look: { scythes: 1, // in place of its own claws
    behind: ({ out, poly, blank, back }) => loop(14, i => { const [x, y, r] = back(.03 + i * .068); out.stamp(poly(blank(), [[x - 5, y + r], [x - 11 - (i % 3) * 3, y + r * 2.1 + (i * 7) % 6], [x + 6, y + r]], 1), 'soot', { line: false }); }),
    limb: ({ out, tube }, { foot: [x, y], far, front }) => { // three scythes growing out of each front foot
      if (!front) return;
      const up = y < GY - 6; loop(3, q => { const i = 2 - q, P = up ? [[2, -7 + i * 4, 2.6], [15, -13 + i * 5, 2.6], [28, -8 + i * 6, 1.9], [35, 5 + i * 6, .5]] : [[1 + i * 4, -5, 2.6], [10 + i * 5, -13 - i, 2.6], [21 + i * 6, -11 - i, 1.9], [28 + i * 6, -1, .5]]; out.stamp(tube(P.map(([a, b, r]) => [x + a, Math.min(y + b, GY - 1), r]), { hatch: 0, add: 1 }), 'bone', { far }); });
      out.stamp(tube([[x - 1, y - 6, 4.6], [x + 6 + (up ? 0 : 6), y - 5, 3.8]], { fur: 1.6 }), 'soot', { far, line: false }); // the knuckles they grow from
    },
    paint: k => drift(k, 12, ['#4e4557', '#342d3e', '#211c2a'], { rise: 22, wide: 8, big: 1 }),
  } }),
  // The antlers are alive: two trees grown like antlers, and leaves for a mane, thick over the shoulders and gone towards head and rump. The body stands halfway between an Irish elk and a moose.
  evergreen: raw => { const g = oneCoat(raw, blend('irish', 'moose', .5)), B = g.bodyData || BODY[g.body], own = BODY[g.body], half = (q, up = 0, wide = 0) => B[q].map((v, i) => v + (BODY.irishelk[q][i] + BODY.moose[q][i]) / 2 - own[q][i] + [0, up, wide][i]); return { ...g, neckMark: 'maned', legMark: 'paleLeg', hindMark: 'paleLeg', beard: g.coat, bodyData: { ...B, hip: half('hip'), mid: half('mid', -.5, .5), chest: half('chest', -1.5, 1), belly: 1.1, fur: 1.4 }, headData: { ...g.headData, horns: undefined, palm: undefined, tips: treetops(g.headData), beardAt: [[3, 5, 3.6], [2, 11, 2.9], [0, 17, .7]] }, iris: ['#b8f07a', '#4f9a3a'], look: {
    over: leafMane,
    nape: kit => trees(kit, 1), head: kit => trees(kit, 0),
    paint: k => loop(6, i => { const t = (k.tick * .02 + chance(i)) % 1, [x, y] = k.h([-40 + chance(i + 5) * 84, -44]), X = Math.round(k.zx(x) + Math.sin(k.tick * .15 + i) * 5), Y = Math.round(k.zy(y) + t * 90); for (const [u, v, c] of [[0, 0, '#9ad868'], [1, 0, '#d2f59a'], [1, 1, '#3f8a3a'], [2, 1, '#68b54a']]) if (!k.px[((Y + v) * W + X + u) * 4 + 3]) k.put(X + u, Y + v, k.hex(c)); }), // falling leaves, seen only in the open air
  } }; },
  // Stone that walks: cracks glow where the pieces meet.
  juggernaut: g => ({ ...recoat(g, 'stone'), mark: 'hide', neckMark: 'hide', legMark: 'hideLeg', hindMark: 'hideLeg', headData: { ...tusked(g), coat: 'hide' }, iris: ['#ffd05a', '#e8842a'], look: {
    body: ({ out, blank, B, b, spline, poly }) => { const { mid: [mx, my, mr], chest: [cx, cy, cr], hip: [hx, hy, hr] } = B; for (const P of [[[hx - 2, hy - hr * .7], [hx + 5, hy - hr * .1], [hx + 1, hy + hr * .5]], [[mx - 6, my - mr * .8], [mx + 1, my - mr * .3], [mx - 4, my + mr * .1], [mx + 3, my + mr * .7]], [[mx + 1, my - mr * .3], [mx + 11, my - mr * .2]], [[cx - 6, cy - cr * .8], [cx - 1, cy - cr * .2], [cx - 8, cy + cr * .3]], [[cx - 1, cy - cr * .2], [cx + 8, cy + cr * .1]]]) { const T = blank(); spline(P.map(v => [...v, 1]), 20).forEach(([x, y]) => { const [X, Y] = b(x, y); poly(T, [[X - .9, Y - .9], [X + .9, Y - .9], [X + .9, Y + .9], [X - .9, Y + .9]], 4); }); out.stamp(T, 'ember', { line: false }); } },
    head: ({ out, tube, h, a3, D }) => { if ((D.horns || []).length) return; const top = topOf(D), k = -top / 22, P = [[10, 11, 7], [16, 4, 5.8], [22, -6, 4.2], [24, -17, 2.7], [21, -29, .8]].map(([x, y, r]) => a3(h([x * k, top + y * k]), r * k)); out.stamp(tube(P, { hatch: 0, mark: (x, y, v, t) => (t > .12 && t < .8 && (t * 9) % 1 < .2 ? Math.max(1, v - 1) : v) }), 'horn'); out.stamp(tube([a3(h([7 * k, top + 11.5 * k]), 6 * k), a3(h([12.5 * k, top + 12 * k]), 5 * k)], { hatch: 0 }), 'stone', { line: false }); },
    paint: k => drift(k, 8, ['#e4e6e2', '#959aa0', '#6d727b'], { rise: -26, wide: 4, big: 1 }),
  } }),
  // Black, red-eyed, horns smoking.
  devil: g => ({ ...recoat(g, 'devil'), iris: ['#ff3a2a', '#b0121a'], headData: { ...g.headData, horns: undefined }, look: {
    head: ({ out, tube, h, a3, D, p }) => { const top = Math.min(...D.shape.map(v => v[1])); for (const [dx, far] of [[6, 1], [0, 0]]) { const P = [[-3, top + 4, 4.2], [-8, top - 9, 3.8], [-18, top - 20, 3], [-27, top - 34, 2.1], [-24, top - 47, .8]].map(([x, y, r]) => a3(h([x + dx, y]), r)); out.stamp(tube(P, { hatch: 0 }), 'soot', { far }); if (!p.dead) out.stamp(tube(P.slice(3), { hatch: 0, add: 1 }), 'ember', { far, line: false }); } },
    paint: k => { if (k.p.dead) return; const { h, D, put, hex, zx, zy, tick } = k, top = Math.min(...D.shape.map(v => v[1])); loop(20, i => { const t = (tick * .03 + chance(i)) % 1, [x, y] = h([-25 + (i % 2) * 6, top - 44]), c = hex(['#ffa23f', '#b5331f', '#4e4557', '#342d3e'][Math.floor(t * 4)]), X = zx(x) + Math.sin(tick * .1 + i) * 7 * t - t * 10, Y = zy(y) - t * 26; loop(4, q => put(X + q % 2, Y + (q >> 1), c)); }); const [ex, ey] = h(D.eye); if (tick % 18 < 12) loop(5, i => put(zx(ex) - 3 - i * 2, zy(ey) - 1 - (i >> 1), hex('#ff3a2a'))); },
  } }),
  // A house cat that believes it is a lion, and has grown to match. All mane. A small crown, naturally.
  ego: raw => { const small = raw.head === 'cat', g = oneCoat({ ...raw, headData: small ? resizeHead(raw.headData, 1.32) : raw.headData }, blend('cat', 'lion', .5), 'tabby', 'socks'), D = g.headData, k = sizeOf(raw) * (small ? 1.32 : 1), R = Math.max(1, (Math.max(...D.shape.map(v => v[1])) - topOf(D)) / 27);
    return { ...g, mane: undefined, headData: { ...D, coat: 'fur', at: [D.at[0] + (small ? 3 : 0), D.at[1]] }, look: {
      nape: ({ out, poly, blank, h, tick }) => { // the mane: rows of locks right round the head, each lock lit on one side, longest at the throat
        const wave = Math.sin(tick * .12) * .02; [[31, 27, 1], [27, 24, 2], [22, 21, 3], [16.5, 17, 4]].forEach(([r, n, tone], row) => { const T = blank(); loop(n, i => { const a = (i + row * .5) / n * Math.PI * 2 + wave * (row + 1), low = Math.max(0, Math.sin(a)), long = (r + low * 5 + (i * 5 + row * 3) % 4 * 1.1) * R, half = Math.PI / n * 1.35, lean = .16 + (i % 3) * .04, at = (q, b) => h([-5 * R + Math.cos(a + b) * q, 2 * R + Math.sin(a + b) * q]), root = (r - 11) * R; poly(T, [at(root, -half), at(long * .8, -half * .8), at(long, lean), at(long * .8, half * .9), at(root, half)], tone); poly(T, [at(root, -half * .5), at(long * .78, -half * .5), at(long * .97, lean * .9), at(long * .74, half * .05)], Math.min(5, tone + 1)); poly(T, [at(root, half * .55), at(long * .8, half * .7), at(long * .9, lean), at(root, half)], Math.max(0, tone - 1)); }); out.stamp(T, 'grand', row ? { line: false } : {}); });
      },
      head: ({ out, poly, blank, h, D: E }) => {
        const T = blank(), back = Math.min(...E.shape.map(v => v[0])), high = topOf(E), low = Math.max(...E.shape.map(v => v[1])); loop(9, i => { const u = i / 8, y = high * .72 + (low * .95 - high * .72) * u, x = back * (1 - .1 * Math.sin(u * Math.PI)) - 1 + (u > .75 ? (u - .75) * 18 * k : 0), n = (6 + i * 3 % 4) * k; poly(T, [[x - 2 * k, y - 2.6 * k], [x + n, y - .4 * k + (u - .5) * 2], [x - 2 * k, y + 2.6 * k]].map(h), 3 + i % 2); }); out.stamp(T, 'grand', { line: false }); // the innermost locks lie over the cheek
        const c = k * .85; out.stamp(poly(blank(), [[-7, 0], [-9, -9], [-4, -5], [-1, -11], [2, -5], [7, -9], [5, 0]].map(([x, y]) => h([(x + 3) * c, high + 1 + y * c])), 4), 'orange');
      },
      paint: ({ h, D: E, put, hex, zx, zy, tick }) => { const [x, y] = h([2 * k, topOf(E) - 11 * k]), c = hex('#ffffff'), s = tick % 24 < 5 ? 2 : 0; loop(s * 2 + 1, i => { if (s) { put(zx(x) + i - s, zy(y), c); put(zx(x), zy(y) + i - s, c); } }); },
    } }; },
  // Horns cracked from use, spitting sparks.
  headbanger: g => ({ ...woolly(g), iris: ['#fff2a0', '#e8b52e'], look: {
    head: ({ out, poly, blank, h, D }) => { const top = Math.min(...D.shape.map(v => v[1])); out.stamp(poly(blank(), [[-8, top + 5], [-5, top - 5], [6, top - 6], [12, top + 1], [10, top + 8], [0, top + 6]].map(h), 4), 'horn'); for (const P of [[[-2, top - 5], [1, top - 1], [-1, top + 2], [2, top + 5]], [[6, top - 5], [5, top - 1], [8, top + 3]]]) P.slice(1).forEach((q, i) => out.stamp(poly(blank(), [h(P[i]), h(q), h([q[0] + 1.6, q[1]]), h([P[i][0] + 1.6, P[i][1]])], 5), 'ice', { line: false })); },
    paint: ({ h, D, put, hex, zx, zy, tick }) => { const top = Math.min(...D.shape.map(v => v[1])), [x, y] = h([6, top - 5]), X = zx(x), Y = zy(y); loop(5, i => { const f = Math.floor(tick / 2), a = -2.7 + chance(f * 5 + i) * 2.4, n = 8 + chance(f + i * 3) * 12; let px = X, py = Y; loop(Math.floor(n), q => { px += Math.cos(a) + (chance(f + q + i * 9) - .5) * 1.6; py += Math.sin(a) + (chance(f + q * 3 + i) - .5) * 1.6; put(px, py, hex(q < n * .5 ? '#ffffff' : '#7fe0ff')); }); }); },
  } }),
  // Legs for days, nose in the air.
  highhorse: raw => { const g = recoat(raw, 'highcoat'), B = g.bodyData, k = B ? 1.4 : 1, lift = B ? -B.hip[1] * (k - 1) : 0, up = ([x, y, r]) => [x, y - lift, r * .86]; return { ...g, mark: 'dapple', neckMark: 'dapple', legMark: 'dappleLeg', hindMark: 'dappleLeg', crest: g.crest && 'rust', mane: g.mane && 'rust', tailGene: { body: g.tailGene?.body, coat: 'highcoat', tailCoat: 'highcoat', tailScale: 1, tailShape: [[3, 1, 3.4], [-6, 7, 2.6, 0, -8], [-11, 20, 2.8, -2, -20], [-13, 33, 5, -4, -32], [-15, 46, 5.6, -5, -42], [-20, 57, 1.2, -6, -50]], tailFur: 1.6, tailMark: 'dappleTail' }, size: (g.size || 1) * Math.min(1, TALLEST / ((-(g.headData.at[1]) + lift + 34) * (g.size || 1))), bodyData: B && { ...B, hip: up(B.hip), mid: up(B.mid), chest: up(B.chest), leg: B.leg * .82, hock: B.hock?.map(v => v * k), seg: B.seg?.map(v => v * k * 1.04) }, headData: { ...g.headData, comb: g.headData.comb && { ...g.headData.comb, coat: 'rust', mark: undefined }, at: [g.headData.at[0], g.headData.at[1] - lift] }, look: {
    head: ({ out, poly, blank, h, D }) => { const top = Math.min(...D.shape.map(v => v[1])); out.stamp(poly(blank(), [[-6, top + 2], [-6, top - 1], [8, top - 1], [8, top + 2]].map(h), 1), 'soot'); out.stamp(poly(blank(), [[-3, top - 1], [-3, top - 13], [6, top - 13], [6, top - 1]].map(h), 2), 'soot'); out.stamp(poly(blank(), [[-3, top - 2], [-3, top - 5], [6, top - 5], [6, top - 2]].map(h), 3), 'grand', { line: false }); const [ex, ey] = D.eye, T = blank(); loop(20, i => { const a = i / 20 * Math.PI * 2, [X, Y] = h([ex, ey]); poly(T, [[X + Math.cos(a) * 5.6 - .8, Y + Math.sin(a) * 5.6 - .8], [X + Math.cos(a) * 5.6 + .8, Y + Math.sin(a) * 5.6 - .8], [X + Math.cos(a) * 5.6 + .8, Y + Math.sin(a) * 5.6 + .8], [X + Math.cos(a) * 5.6 - .8, Y + Math.sin(a) * 5.6 + .8]], 4); }); out.stamp(T, 'orange', { line: false }); },
  } }; },
  // Mostly mouth. You can see the noise.
  loudmouth: raw => {
    const g = hybrid({ head: 'gorilla', body: raw.body, legs: 'gorilla', tail: 'hippo' }), k = sizeOf(g), D = g.headData, B = g.bodyData, big = raw.body === 'hippo', skin = blend('hippo', 'gorilla', .42), mouth = resizeHead(BIG_MOUTH, k);
    mouth.planes = [...BIG_MOUTH.skin[1].map(([t, P]) => [t, P.map(v => v.map(n => n * k))]), ...mouth.planes]; mouth.skin = undefined; // one hide from nose to tail
    return { ...withHind({ ...recoat(g, skin), face: skin, neck: skin, mark: 'strands', neckMark: 'strands', legMark: 'strands', hindMark: 'creases', bodyData: big ? { ...B, seg: [B.seg[0], B.seg[1], B.seg[2] * .74, B.seg[3] * .74] } : B, headData: { ...D, ...mouth, coat: 'strands' } }, 'hippo'), look: {
      head: ({ tooth, j }) => { for (const [x, n, w] of [[27, 10, 5], [20, 7, 4]]) tooth(j, x * k, 0, -n, w); },
      paint: ({ h, D: E, p, put, hex, zx, zy, tick }) => { const loud = p.jaw > .2, [x, y] = h([Math.max(...E.shape.map(v => v[0])), E.lipY]), X = zx(x) + 1, Y = zy(y); loop(loud ? 4 : 2, i => { const r = 7 + ((tick * (loud ? 1.6 : .5) + i * 9) % (loud ? 38 : 18)), c = hex(r < 14 ? '#ffffff' : r < 26 ? '#ffe08a' : '#ff9c2e'); loop(Math.floor(r * 2.4), q => { const a = -.85 + q / (r * 2.4) * 1.7; put(X + Math.cos(a) * r, Y + Math.sin(a) * r, c); put(X + Math.cos(a) * r + 1, Y + Math.sin(a) * r, c); }); }); },
    } };
  },
  // One tail for every trick.
  ninetails: g => ({ ...recoat(g, 'arctic'), mark: 'strands', neckMark: 'strands', legMark: null, hindMark: null, headData: { ...g.headData, coat: 'fur', at: [g.headData.at[0] + 6, g.headData.at[1] - 11] }, iris: ['#7fe8ff', '#2a8fd0'], tailGene: { ...(g.tailGene || g), tailMark: null, tailShape: [] }, look: {
    rear: ({ out, tube, B, b, p, tick }) => { const [hx, hy, hr] = B.hip, [x, y] = b(hx - hr + 5, hy - 4); loop(9, i => { const k = i % 2 ? 8 - (i >> 1) : i >> 1, a = Math.PI * (.93 + k * .066) + Math.sin(tick * .14 + k * .8) * .07 + p.tail * .4, n = 74 + 8 * Math.sin(k * 1.4), at = (d, bow, r) => [x + Math.cos(a) * d - Math.sin(a) * bow, y + Math.sin(a) * d + Math.cos(a) * bow, r]; out.stamp(tube([at(0, 0, 3), at(n * .3, 5, 4.6), at(n * .68, 4, 7.4), at(n, -8, 1.6)], { fur: 2, hatch: .1 }), 'arctic', { far: k % 2 ? 1 : 0 }); out.stamp(tube([at(n * .82, 0, 4.8), at(n, -8, 1.6)], { fur: 1.4, hatch: 0, add: 2 }), 'arctic', { line: false }); }); },
    paint: ({ B, b, zx, zy, put, hex, tick }) => { const [hx, hy] = B.hip, [x, y] = b(hx - 26, hy - 26); loop(5, i => { const a = tick * .05 + i * 1.257, X = zx(x) + Math.cos(a) * 34, Y = zy(y) + Math.sin(a) * 20; loop(9, q => put(X + q % 3 - 1, Y + Math.floor(q / 3) - 1, hex(q === 4 ? '#ffffff' : '#5fe0e0'))); }); },
  } }),
  // It has been through everything.
  unbreakable: g => { const D = g.headData, k = D.shape[2][0] < 0 ? sizeOf(g) : 1, ears = resizeHead({ earShape: HEAD.wombat.earShape, nose: HEAD.wombat.nose }, k * (g.head === 'wombat' ? 1 : .85)); return { ...recoat(g, 'scar'), mark: 'strands', neckMark: 'strands', legMark: 'strands', hindMark: 'strands', headData: { ...D, coat: 'strands', headMark: [], ear: 'round', earShape: ears.earShape, earTone: undefined, earPlanes: undefined, earGap: 8 * k }, iris: ['#ffce6a', '#b0702a'], look: {
    nape: ({ out, tube, b, h, B, D }) => { // the armour runs on up the neck
      const [cx, cy] = B.chest, N = b(cx + 3, cy - 4), A = h([-7, 1]), m = Math.hypot(A[0] - N[0], A[1] - N[1]) || 1, ux = (A[0] - N[0]) / m, uy = (A[1] - N[1]) / m;
      loop(5, i => { const u = -.35 + i * .33, r = (D.neck[0] * (1 - u) + D.neck[1] * u) * (u < 0 ? .95 : 1), x = N[0] + ux * m * u, y = N[1] + uy * m * u; out.stamp(tube([[x - uy * r * .55 - 2, y + ux * r * .55, 5], [x, y, 6.4], [x + uy * r * .8 + 1, y - ux * r * .8, 5.4]], { hatch: 0 }), 'stone'); });
    },
    body: ({ out, tube, poly, blank, back, B, b }) => { const [hx, hy, hr] = B.hip; for (const [q, w] of [[.86, 5], [.45, 6.5]]) { const e = Math.sqrt(1 - q * q) * hr; out.stamp(tube([[...b(hx - hr * q - 1, hy + e * .7), w], [...b(hx - hr * q - 2, hy), w + 1], [...b(hx - hr * q + 1, hy - e * .8), w]], { hatch: 0 }), 'stone'); } // and right round the rump
      loop(5, i => { const [x, y, R] = back(.06 + i * .21); out.stamp(tube([[x - 4, y + R * .8, 6], [x - 1, y + R * .25, 8], [x + 2, y + 1, 7]], { hatch: 0 }), 'stone'); for (const [dx, dy] of [[-3, .75], [2, .15]]) out.stamp(poly(blank(), [[x + dx - 1.4, y + R * dy - 1.4], [x + dx + 1.4, y + R * dy - 1.4], [x + dx + 1.4, y + R * dy + 1.4], [x + dx - 1.4, y + R * dy + 1.4]], 5), 'stone', { line: false }); }); },
    head: ({ out, tube, h, a3, D }) => { // and over the skull, plate by plate, each smaller than the last, down to the brow
      const [ex, ey] = D.eye, rear = Math.min(...D.shape.map(v => v[0])), crown = x => { const near = D.shape.filter(v => v[1] < ey).sort((p, q) => Math.abs(p[0] - x) - Math.abs(q[0] - x)); return near[0]?.[1] ?? topOf(D); };
      loop(4, i => { const u = i / 3, x = rear + 2 + (ex + 1 - rear) * u * .92, top = Math.min(crown(x) + 1.5, ey - 3), low = ey + 3 - u * 6.5, w = 4.6 - u * 1.5; out.stamp(tube([a3(h([x - 1.5, low]), w * .62), a3(h([x, (top + low) / 2]), w), a3(h([x + 1.4, top]), w * .72)], { hatch: 0 }), 'stone'); });
    },
  } }; },
  // More hog than anyone asked for.
  hogzilla: raw => { const k = sizeOf(raw) * 1.14, g = { ...recoat(raw, 'snowhog'), mark: 'strands', neckMark: 'strands' }; g.headData = { ...boarish(raw, k), coat: 'strands' }; g.headData.at = [g.headData.at[0] + 9, g.headData.at[1] + 2]; return { ...g, size: (g.size || 1) * Math.min(1.22, TALLEST * .82 / (-(g.headData.at[1] + topOf(g.headData) - 6) * (g.size || 1))), iris: ['#ff8a5a', '#b03a2a'], look: {
    body: ({ out, poly, blank, back, B, b }) => {
      loop(26, i => { const [x, y, r] = back(.02 + (i % 13) * .075), low = i > 12, Y = y + r * (low ? 1.45 : .5), n = 8 + (i * 5) % 5; out.stamp(poly(blank(), [[x - 3, Y - 3], [x + 3, Y - 3], [x - 2, Y + n]], low ? 3 : 4), 'snowhog', { line: false }); });
      const [cx, cy, cr] = B.mid; loop(3, i => out.stamp(poly(blank(), [b(cx - 5 + i * 5, cy - cr * .55), b(cx - 3.4 + i * 5, cy - cr * .55), b(cx - 7 + i * 5, cy + cr * .2), b(cx - 8.6 + i * 5, cy + cr * .2)], 4), 'flesh', { line: false }));
      loop(11, i => { const [x, y] = back(.45 + i * .055), n = 4 + (i * 3) % 4; out.stamp(poly(blank(), [[x - 3, y + 2], [x - 5, y - n], [x + 3, y + 2]], 3 + i % 2), 'snowhog', { line: false }); }); // a low ridge of bristles
    },
    nape: kit => tusk(kit, FAR_TUSK, k, 1),
    head: kit => tusk(kit, BOAR_TUSK, k, 0),
  } }; },
  // Asleep until it isn't: its eyes snap open the moment it moves.
  awakening: raw => { const base = hybrid({ head: raw.head, body: raw.body, legs: 'grizzly', tail: 'grizzly' }) || raw, g0 = { ...base, headData: base.headData || HEAD[base.head] }, one = oneCoat(g0, blend('bear', 'buffalo', .55)), k = sizeOf(raw) * (raw.head === 'grizzly' ? 1.1 : 1), g = withHind({ ...one, mane: one.coat, bodyData: { ...(one.bodyData || BODY[one.body]), fur: 2 }, headData: { ...one.headData, ...eitherSide(one.headData, k * 1.3) } }, 'buffalo'); return { ...g, iris: ['#ff5a2a', '#c02a12'], look: {
    head: kit => roots(kit, k * 1.3),
    paint: k => {
      const { h, D, p, put, hex, zx, zy, tick, back } = k, up = p.jaw > .2 || Math.abs(p.head) > .2 || Math.abs(p.tilt) > .06, [ink, lid, red, gold] = ['#120d1c', RAMP[g.headCoat || g.coat][2], '#ff5a2a', '#ffd05a'].map(hex), s = 1 / (g.size || 1);
      onHead(k, D.eye, 5 * s, (a, b) => { const u = a / s, v = b / s, d = u * u / 25 + v * v / 16; return d > 1 ? null : !up ? (Math.abs(v - 1) < .6 ? ink : lid) : d > .72 || (Math.abs(u) < 1.6 && Math.abs(v) < 1.6) ? ink : d > .42 ? red : gold; });
      const [nx, ny] = h([D.nose[0]?.[0] ?? D.fangs[0][0], (D.nose[0]?.[1] ?? 0) + 3]), hot = up ? 26 : 12;
      loop(hot, i => { const t = (tick * (up ? .07 : .03) + chance(i)) % 1, s = t < .3 ? 1 : 2, c = hex(['#ffffff', '#e6edf2', '#c2cedb'][Math.floor(t * 3)]), x = zx(nx) + 4 + t * (up ? 26 : 13), y = zy(ny) + Math.sin(i * 3 + tick * .1) * 3 * t + (up ? 4 * t : -10 * t); loop(s * s, q => put(x + q % s, y + Math.floor(q / s), c)); });
      if (!up) loop(2, i => { const t = (tick * .025 + i * .5) % 1, [x, y] = h([4, Math.min(...D.shape.map(v => v[1])) - 8]), n = 3 + i * 2, c = hex('#ffffff'), ox = zx(x) + 8 * t + i * 5, oy = zy(y) - 16 * t; loop(n, q => { put(ox + q, oy, c); put(ox + q, oy + n - 1, c); put(ox + n - 1 - q, oy + q, c); }); });
      else loop(4, i => { const [x, y] = back(.2 + i * .2); loop(5, q => put(zx(x) - q % 2, zy(y) - 3 - q - (tick + i) % 3, hex('#ff8a3a'))); });
    },
  } }; },
  // You hear it before you see the rest of them.
  stampede: g => ({ ...g, ridge: 7, ridgeCoat: 'hyenaMane', headData: { ...boarish(g, sizeOf(g) * (g.head === 'bison' ? 1.2 : 1)), ...(g.head === 'bison' ? { ...resizeHead({ earShape: HEAD.boar.earShape, crown: [[-9, -9, 6], [-2, -13, 6.4]] }, sizeOf(g) * 1.2), earGap: 5 } : {}), horns: resizeHead({ horns: HEAD.bison.horns.map(H => ({ ...H, farTubes: H.farTubes.map(P => P.map(([x, y, r]) => [x - 5, y + 5, r])) })) }, sizeOf(g) * 1.1).horns }, iris: ['#f4f2ff', '#a8a2cc'], look: {
    nape: kit => tusk(kit, FAR_TUSK, sizeOf(g) * (g.head === 'bison' ? 1.2 : 1), 1),
    head: kit => { tusk(kit, BOAR_TUSK, sizeOf(g) * (g.head === 'bison' ? 1.2 : 1), 0); roots({ ...kit, g: { coat: g.mane || g.coat } }, sizeOf(g) * 1.1, 2, 10); },
    paint: k => {
    const { px, hex, tick, put } = k, H = px.length / 4 / W, own = px.slice(), tone = [hex('#d2cee8'), hex('#a8a2cc'), hex('#7a72a8')];
    for (const [n, dx, dy] of [[0, 24, -5], [1, 46, 3], [2, 66, -3]]) { const bob = Math.round(Math.sin(tick * .5 + n * 2) * 2); for (let y = 0; y < H; y++) for (let x = 0; x < W - dx; x++) { const Y = y - dy - bob; if (Y < 0 || Y >= H) continue; const i = (y * W + x) * 4, j = (Y * W + x + dx) * 4; if (!own[j + 3] || px[i + 3]) continue; const edge = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, c]) => !own[((Y + c) * W + x + dx + a) * 4 + 3]); if (!edge && (x + y) % 2) continue; const c = tone[n]; px[i] = c[0]; px[i + 1] = c[1]; px[i + 2] = c[2]; px[i + 3] = edge ? 220 - n * 45 : 120 - n * 25; } }
    loop(34, i => { const t = (tick * .05 + chance(i)) % 1, x = GX + OX + 40 - chance(i + 7) * 110 - t * 24, y = GY + OY - t * (7 + chance(i + 2) * 12), s = 1 + Math.round(t * 3), c = hex(t < .4 ? '#f2dfb0' : t < .75 ? '#dcc08e' : '#b89468'); loop(s * s, q => { if (chance(i + q) > t * .6) put(x + q % s, y + Math.floor(q / s), c); }); });
  } } }),
  // It has already picked a spot.
  eyes: g => ({ ...g, mark: 'flecks', neckMark: 'flecks', legMark: 'speckLeg', hindMark: 'speckLeg', tailGene: { ...(g.tailGene || g), tailMark: (g.tailGene || g).tailMark === 'darkTip' ? 'speckTip' : (g.tailGene || g).tailMark }, iris: ['#ffd84f', '#ffae1e'], look: {
    head: ({ out, poly, blank, h, D }) => { const top = Math.min(...D.shape.map(v => v[1])); for (const dx of [6, -1]) out.stamp(poly(blank(), [[-8 + dx, top - 3], [-9 + dx, top - 21], [-3 + dx, top - 4]].map(h), 1), 'soot', { line: false }); const [ex, ey] = D.eye; out.stamp(poly(blank(), [[ex - 8, ey - 1], [ex - 1, ey - 5.4], [ex + 7, ey - 2], [ex + 4, ey + 3.6], [ex - 1, ey + 4.6]].map(h), 1), 'soot', { line: false }); },
    paint: k => {
      const { h, D, put, hex, zx, zy, tick, p } = k, [ex, ey] = h(D.eye), X = Math.round(zx(ex)), Y = Math.round(zy(ey)), turn = p.head + p.tilt, wide = tick % 40 < 26 ? 1 : 0;
      const [K, A, L, W2] = ['#120d1c', '#ffae1e', '#ffe98a', '#ffffff'].map(hex); onHead(k, D.eye, 4.6, (u, v) => { const d = u * u / 17 + v * v / 9.5; return d > 1 ? null : Math.abs(u - 1) < .7 && Math.abs(v) < 2.4 ? K : Math.hypot(u + 1.4, v + 1.2) < .75 ? W2 : d > .6 ? A : L; });
      const r = 9 + (1 - wide) * 2; loop(4, i => { const a = i * Math.PI / 2 + turn; loop(5, q => { const R = r + q; put(X + Math.cos(a) * R, Y + Math.sin(a) * R, hex(q < 2 ? '#ffffff' : '#ffd84f')); }); }); loop(40, i => { const a = i / 40 * Math.PI * 2 + turn; if (i % 10 > 2) put(X + Math.cos(a) * r, Y + Math.sin(a) * r, hex('#ffd84f')); });
    },
  } }),
};
export const dress = (g, id) => (LOOKS[id] ? LOOKS[id]({ ...g, headData: g.headData || HEAD[g.head] }) : g);
