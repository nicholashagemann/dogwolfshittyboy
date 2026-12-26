// The secret looks. Each one is drawn over a hybrid of its pair, whichever way the parts were split, and hidden until that hybrid is made.
import { MARKS } from './animals.js';
import { DIPPED, PAWS_B } from './animals-b.js';
import { BODY, GX, GY, HEAD, OX, OY, RAMP, TALLEST, trunkOf, W } from './beast.js';
import { blend, hybrid, resizeHead, withHind } from './hybrid.js';
import { cellOf, litAt, skin, sunOf, toneOf } from './mutations.js';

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
  honeydark: ['#0f0b0f', '#1e1618', '#2d2223', '#3e2f2d', '#513f3a', '#6a544b'], // a honey badger's near-black, with a wombat's brown in it
  warmstone: ['#2a1a18', '#57403a', '#85604e', '#ac8064', '#cca480', '#e6c8a0'], // stone beside a crack, lit dull orange from inside
  darkbone: ['#2a2430', '#5d5158', '#94867c', '#c4b69c', '#e6dabd', '#fff8e0'],
});

// Spots that run on from the body onto a plain leg or tail, smaller and smaller until they are gone.
const shrink = (gone, big) => (x, y, v, t, n) => { const u = Math.floor(x / 6), w = Math.floor((y + (u % 2) * 3) / 6), a = chance(u * 7 + w * 13), r = big * (1 - t / gone) * (.8 + a * .4); if (r < .55 || n > .7) return v; const dx = x + .5 - (u + .5) * 6 - (a - .5) * 2.4, dy = y + .5 - (w + .5) * 6 + (u % 2) * 3 - (a * 17 % 1 - .5) * 2.4; return dx * dx + dy * dy < r * r ? Math.max(1, v - 2) : v; };
// Stripes that come down from the back and up from the belly and pass between each other, each one ending in a point, leaning one way over the hips and the other way at the shoulder.
const wedge = (a, n) => { const f = ((a % 1) + 1) % 1, k = chance(Math.floor(a) + 31); return Math.abs(f - .25) < .17 * (1 - (n + 1) / (1.35 + k * .5)) || Math.abs(f - .75) < .15 * ((n + .1 + k * .25) / 1.2); };
Object.assign(MARKS, {
  boneLeg: (x, y, v, t, n) => MARKS.hyenaLeg(x + 28, y + 12, v, t * .35, n), // a hyena's blots, spread evenly almost down to the paw
  speckLeg: shrink(.9, 1.95),
  speckTail: (x, y, v, t, n) => { const i = Math.round((t - .05) / .08), r = 2.7 * (1 - t * .95), a = (t - .05 - i * .08) * 75, c = (n - (i % 2 ? .05 : -.55)) * 4.5; return i >= 0 && t < .68 && a * a + c * c < r * r ? Math.max(1, v - 2) : v; }, // a few down the tail, smaller each time
  speckTip: (x, y, v, t, n) => (t > .86 ? 1 : MARKS.speckTail(x, y, v, t, n)),
  glowBody: (x, y, v, t, n) => { const u = x - 116; return n > -.97 && wedge(u / 12.5 + n * u / 78 * 2.4 + Math.sin(n * 5 + u * .3) * .09, n) ? 5 : v; },
  glowNeck: (x, y, v, t, n) => (n > -.97 && t < .9 && wedge(t * 3.6 + n * .55 + Math.sin(n * 5) * .06, n) ? 5 : v),
  glowLeg: (x, y, v, t, n) => { const a = (y + x * .55 + Math.sin(x * .5) * 1.1) / 8, f = ((a % 1) + 1) % 1; return t > .06 && t < .86 && f < .3 - t * .12 && (x + Math.floor(a) * 5) % 11 > 1 ? 5 : v; },
  paleLeg: (x, y, v, t) => (t > .4 + chance(x * 3 + (y >> 2) * 7) * .36 ? Math.min(5, v + 1) : MARKS.strands(x, y, v)), // paler and paler from the knee down, hair by hair
  dapple: (x, y, v, t, n) => (n < .8 && MARKS.giraffe(x, y, 4, .5, 0) < 3 ? Math.max(1, v - 1) : v), // a giraffe's patches, as soft as a horse's dapples
  dappleLeg: (x, y, v, t, n) => (t < .66 && MARKS.giraffeLeg(x, y, 4, Math.min(.79, t * 1.15), 0) < 3 ? Math.max(1, v - 1) : v),
  dappleTail: (x, y, v, t) => (t > .4 + ((x * 3 + y) % 5) * .02 ? Math.max(0, Math.min(v, 2) - (x % 3 ? 1 : 0)) : v), // thin and tan at the root, long dark hair below
  hide: (x, y, v, t, n) => { const a = (x * .9 + Math.sin(y * .17 + x * .05) * 2.6 + Math.sin(y * .41) * .7 + 80) / 9, k = Math.floor(a), f = a - k; return n > -.9 && f < .12 && chance(k * 3 + Math.floor((y + chance(k) * 20) / 9) * 7) < .36 ? Math.max(1, v - 1) : f < .3 && chance(k * 5 + Math.floor(y / 5)) < .16 ? Math.min(4, v + 1) : v; }, // thick skin in short upright folds, the same from cheek to rump
  hideLeg: (x, y, v, t, n) => MARKS.creases(x, y, v, t, n),
  glowTail: (x, y, v, t, n) => (t < .95 && ((t * 8 + n * .2) % 1 + 1) % 1 < .3 ? 5 : v),
});
// Repaint every coat on the animal, keeping its shapes and most of its markings.
const recoat = (g, coat) => ({ ...g, coat, neckFade: undefined, combFade: undefined, legFade: undefined, tailFade: undefined, legCoat: g.legCoat && coat, neck: g.neck && coat, face: g.face && coat, headCoat: coat, pawCoat: coat, crest: g.crest && coat, beard: g.beard && coat, ridgeCoat: coat, skirt: g.skirt?.map(([P, , fur]) => [P, coat, fur]), drape: g.drape?.map(d => ({ ...d, coat })), shag: g.shag?.map(([P, , fur]) => [P, coat, fur]),
  tailGene: { ...(g.tailGene || g), coat, tailCoat: coat } });
// The devil's near horn: light along its back edge and a few ridges round it.
const ridged = (P, Z) => ({ hatch: 0, hold: (x, y, t, dx, dy) => { const i = Math.min(P.length - 2, Math.floor(t * (P.length - 1))), [a, b] = [P[i], P[i + 1]], q = t * (P.length - 1) - i; return [(dx * (b[1] - a[1]) - dy * (b[0] - a[0])) / (Math.hypot(b[0] - a[0], b[1] - a[1]) || 1) / Math.max(1, (a[2] + (b[2] - a[2]) * q) * Z), 0]; }, mark: (n, _, v, t) => { const f = (t * 13 - n * .25 + 1) % 1; return n > .5 ? 5 : t > .08 && t < .7 ? (f < .28 ? 1 : f < .5 ? Math.min(4, v + 1) : v) : v; } });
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
// Armour grown on a round part, laid out on the curved skin along its centre line S. Scales overlap like a pangolin's: each lies under the one before it, has a thick rim that catches the light, and throws a shadow on the next.
// They are widest along the back and shrink where a part gets thin. `tip`: which way they point, along the part and down round it. With the mutation "plates" they become raised hexagons.
const armour = (k, S, { R, wide, tip: [tu, tw], dark = 0, cap = 5, grow = 0, keep, kind, low = 9, ...rest }) => {
  const { out, g, zy } = k, ramp = out.ramp(g.coat), sun = sunOf(k), dot = 1 / (zy(1) - zy(0)), hex = g.look.has?.includes('plates'), s = wide * .56, tall = wide * .62, rim = Math.max(dot, wide * .075), shade = Math.max(dot * 1.2, wide * .13);
  const put = (i, t) => { out.t[i] = t < 1 ? 1 - dark : Math.max(1, Math.min(cap, t - dark)); out.r[i] = ramp; };
  skin(k, S, { reach: 1.3, ...rest, R, thin: R * .6 }, at => {
    const { i, u, phi, v } = at, n = clampTo(v, -1.2, 1.2), w = R * (.55 * phi + .45 * n) * (1 + grow * n);
    if (hex) { const [cu, cw] = cellOf(u, w, s), du = (u - cu) / s, dw = (w - cw) / s, edge = Math.max(Math.abs(dw), Math.abs(du) * .866 + Math.abs(dw) / 2) / .866, l = litAt(at, du * (.3 + edge * edge), dw * (.3 + edge * edge), sun); put(i, edge > 1 - 1.1 * dot / s ? 0 : edge > .84 ? (l > .5 ? 2 : 1) : toneOf(l)); return; }
    if (v > low) return;
    const form = typeof kind === 'function' ? kind(u, at) : kind;
    if (form === 'scute') { // an armadillo's shield: small domed plates set close together
      const c = wide * .3, [cu, cw] = cellOf(u, w, c), du = (u - cu) / c, dw = (w - cw) / c, e = Math.max(Math.abs(dw), Math.abs(du) * .866 + Math.abs(dw) / 2) / .866, l = litAt(at, du * (.2 + e * e * .8), dw * (.2 + e * e * .8), sun); put(i, e > 1 - 1.2 * dot / c ? Math.max(1, Math.min(2, toneOf(litAt(at, 0, 0, sun)) - 2)) : Math.max(dark ? 3 : 2, toneOf(l))); return;
    }
    if (form === 'band') { // and the rings between two shields: each one's back edge lies over the next
      const c = wide * .4, q = u / c, n = Math.floor(q), f = q - n, base = toneOf(litAt(at, -.32 * (1 - f), 0, sun)), cut = (((w / (wide * .3) + n % 2 * .5) % 1) + 1) % 1; put(i, f > 1 - 1.3 * dot / c ? base - 3 : f > 1 - 2.6 * dot / c ? base - 1 : f < 1.3 * dot / c ? base + 1 : cut < dot / (wide * .3) ? base - 1 : base); return;
    }
    const along = u * tu + w * tw, side = -u * tw + w * tu, row = Math.floor(along / tall);
    const on = r => { const q = side / wide + (r % 2 ? .5 : 0), id = Math.round(q), x = (q - id) * 2; return { x, id: id * 7 + r * 13, id2: r, mid: id - (r % 2 ? .5 : 0), d: along - (r * tall + tall * (1.72 - .62 * Math.abs(x) ** 2.3)) }; }; // d: how far past its rim
    const kept = o => !keep || keep((o.id2 + .9) * tall * tu - o.mid * wide * tw), over = on(row - 1), c = over.d <= 0 ? over : on(row), past = c === over ? 99 : over.d, up = Math.max(0, 1 + c.d / (tall * .5));
    if (!kept(c)) return; const l = litAt(at, -tu * .3 - tw * c.x * .55 + tu * up * .5, -tw * .3 + tu * c.x * .55 + tw * up * .5, sun), t = toneOf(l) - (chance(c.id) < .16 ? 1 : 0);
    put(i, past < shade ? t - 3 : past < shade * 2 ? t - 1 : c.d > -rim ? t + 1 : c.d > -rim - dot * 1.1 && wide > 8 * dot ? t - 1 : t);
  });
};
const BOAR_TUSK = [[15, 6, 2.5], [19.5, 10.5, 2.5], [24.5, 8, 2.1], [26.5, 0, 1.5], [24.5, -8, .5]], FAR_TUSK = BOAR_TUSK.map(([x, y, r]) => [x - 6, y - 4, r * .85]);
// The pink of hogzilla's snout runs back into the white of its muzzle in short hairs, and there is a little of it in the ear and round the eye.
const blushing = ({ out, poly, blank, h, j, D, g, zx, zy }, k) => {
  const own = out.ramp('snowhog'), S = g.size || 1, [ox, oy] = h([0, 0]), [ax, ay] = h([1, 0]), [c, s] = [ax - ox, ay - oy], [ex, ey] = D.eye, tint = [.18, .4, .66].map(q => out.ramp(blend('snowhog', 'flesh', q)));
  const face = poly(poly(blank(), D.jaw.p.map(j), 1), D.shape.map(h), 1), ear = D.earShape && poly(blank(), D.earShape[1].map(h), 1);
  for (let i = 0; i < face.length; i++) {
    if (out.r[i] !== own || out.t[i] < 1 || face[i] < 0 && !(ear?.[i] > 0)) continue; if (ear?.[i] > 0) { out.r[i] = tint[1]; continue; }
    const X = i % W, dx = (X - zx(ox)) / S, dy = ((i - X) / W - zy(oy)) / S, u = dx * c + dy * s, v = dy * c - dx * s, tuft = [0, 1.6, .5, 2.2, .9, 1.3][((Math.floor(v * S / 1.5) % 6) + 6) % 6], q = Math.floor(((u / k - 18.5) * k * S + tuft) / (3.4 * k * S)), e = Math.hypot(u - ex, (v - ey) * 1.2) * S;
    if (q >= 0) out.r[i] = tint[Math.min(2, q)]; else if (e < 4.8 + tuft * .4) out.r[i] = tint[0];
  }
};
// Two tusks, one either side, on a head that has one or none.
const tusked = g => {
  const D = g.headData, k = sizeOf(g), near = g.head === 'elephant' ? [[[13, 9, 3.2], [23, 17, 3], [34, 17, 2.2], [42, 11, 1]].map(v => v.map(n => n * k))] : D.tusks || [[[22, 10, 3.2], [30, 17, 3.1], [40, 16, 2.4], [47, 8, .9]].map(v => v.map(n => n * k))];
  return { ...D, tusks: near, farTusks: near.map(P => P.map(([x, y, r]) => [x + 7.5 * k, y - 1.6 * k, r * .85])) };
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
// Where a point on the head is before the head is drawn, and one lock of hair from its root.
const headAt = ({ p, nape }) => { const [x, y] = nape(), a = p.head + p.tilt, c = Math.cos(a), s = Math.sin(a); return ([u, v]) => [x + (u * c - v * s) * p.turn, y + u * s + v * c]; };
const lock = ({ out, poly, blank }, [x, y], a, n, w, tone, ramp) => out.stamp(poly(blank(), [[x - Math.sin(a) * w, y + Math.cos(a) * w], [x + Math.cos(a) * n, y + Math.sin(a) * n], [x + Math.sin(a) * w, y - Math.cos(a) * w]], tone), ramp, { line: false });
const softLock = (kit, [x, y], a, n, w, tone, ramp) => { const { out, zx, zy } = kit, on = u => out.t[Math.round(zy(y + Math.sin(a) * n * u)) * W + Math.round(zx(x + Math.cos(a) * n * u))], [near, tip] = [on(0), on(1.1)]; if (tip >= 0) lock(kit, [x, y], a, n, w, Math.max(1, Math.min(tone, near, tip + 1)), ramp); }; // no lighter than the fur it lies on, and none past the edge
// Locks lying back along the top of the neck, from the withers to the skull, each rooted in the fur under it.
const napeLocks = (kit, ramp, count, long, tones, wide = 2, from = 0) => {
  const { out, back, D, zx, zy, p } = kit; if (p.dead) return;
  const h = headAt(kit), A = back(.86), E = h([Math.min(...D.shape.map(v => v[0])) * .55, topOf(D) + 2]), lie = Math.atan2(A[1] - E[1], A[0] - E[0]) + .3;
  loop(count, i => { const u = from + i / (count - 1) * (.74 - from), x = A[0] + (E[0] - A[0]) * u; let y = Math.min(A[1], E[1]) - 6, q = 0; while (q++ < 60 && !(out.t[Math.round(zy(y)) * W + Math.round(zx(x))] >= 0)) y++; if (q < 60) lock(kit, [x, y + 1.6], lie, (long + (i * 5) % 3) * (1 - u * .8), wide, tones[i % tones.length], ramp); });
};
// The phantom's mane: short stiff bristles standing up along the neck, from the withers to between the ears, dark with a light at each point. They grow from the outline of the neck in this very pose.
const bristling = ({ out, poly, blank, back, nape, D, p, zx, zy }) => {
  const h = headAt({ p, nape }), Z = zx(1) - zx(0), A = back(.84), E = h([Math.min(...D.shape.map(v => v[0])) * .3, topOf(D) + 1]), raw = [], long = Math.hypot(E[0] - A[0], E[1] - A[1]) || 1, [ux, uy] = [(E[0] - A[0]) / long, (E[1] - A[1]) / long], solid = (x, y) => out.t[Math.round(zy(y)) * W + Math.round(zx(x))] >= 0;
  for (let i = 0; i <= long * Z; i++) { const X = A[0] + ux * i / Z, Y = A[1] + uy * i / Z; let d = 13; if (solid(X + uy * d, Y - ux * d)) continue; while (d > -13 && !solid(X + uy * d, Y - ux * d)) d -= .5 / Z; if (d > -13) raw.push([X + uy * d, Y - ux * d]); } // looked for from the outside, square to the neck, however steep it stands
  if (raw.length < 9) return;
  const line = raw.map((_, i) => { const near = raw.slice(Math.max(0, i - 3), i + 4); return [0, 1].map(k => near.reduce((a, v) => a + v[k], 0) / near.length); }), far = [0]; for (let i = 1; i < line.length; i++) far.push(far[i - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]));
  const T = blank(); loop(19, i => { const u = i / 18, at = Math.max(0, far.findIndex(v => v >= u * far.at(-1))), q = far[at] - far[at - 1] ? (u * far.at(-1) - far[at - 1]) / (far[at] - far[at - 1]) : 0, on = [0, 1].map(k => at ? line[at - 1][k] + (line[at][k] - line[at - 1][k]) * q : line[0][k]), a = line[Math.max(0, at - 4)], b = line[Math.min(line.length - 1, at + 4)], m = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, [tx, ty] = [(b[0] - a[0]) / m, (b[1] - a[1]) / m];
    const n = (1.6 + 5 * Math.min(1, u / .34)) * [1, .8, 1.08, .88][i % 4], sx = ty * .97 - tx * .24, sy = -tx * .97 - ty * .24, P = (d, w) => [on[0] + sx * d + tx * w, on[1] + sy * d + ty * w]; // up from the neck, leaning back a little
    poly(T, [P(-1.6, -2), P(n * .6, -1.2), P(n * .6, 1), P(-1.6, 2)], 1 + i % 2); poly(T, [P(n * .5, -1.1), P(n, -.7), P(n, .5), P(n * .5, 1)], 5); });
  out.stamp(T, 'voidglow', { line: false });
};
// A white ruff from the cheeks down the throat to the chest, lock over lock.
const ruff = (kit, ramp, k, soft = 0) => { // soft: it thins out over the chest and is gone where the legs begin
  const { b, B, p } = kit; if (p.dead) return;
  const h = headAt(kit), [cx, cy, cr] = B.chest, T = h([-3 * k, 8 * k]), C = b(cx + cr * .72, cy + cr * (soft ? .12 : .3)), down = Math.atan2(C[1] - T[1], C[0] - T[0]), n = Math.max(4, Math.round(Math.hypot(C[0] - T[0], C[1] - T[1]) / 4)), nx = -Math.sin(down), ny = Math.cos(down);
  for (let i = n; i >= 0; i--) for (let q = 3; q >= 0; q--) { const u = (i + q * .33) / n, spot = m => [T[0] + (C[0] - T[0]) * u + nx * m, T[1] + (C[1] - T[1]) * u + ny * m], on = ([x, y]) => kit.out.t[Math.round(kit.zy(y)) * W + Math.round(kit.zx(x))] >= 0; let into = -7, m = 0; while (!on(spot(into)) && m++ < 14) into++; if (m > 13) continue; into += q * 3.4 + .8; const late = soft * Math.max(0, (u - .45) / .55), thin = 1 - Math.min(1, late) * .55; if (late > .55 && q > 2) continue; lock(kit, spot(into), down + (q - .8) * .28 * thin, (7 + (i * 5 + q * 3) % 4) * thin, 3.4 * thin, Math.max(3, Math.min([5, 4, 5][(i + q) % 3], 6 - q) - Math.round(late * 1.6)), ramp); }
};
const roots = ({ out, poly, blank, h, D, g }, k, x = 0, y = 6) => { const T = blank(), top = topOf(D); loop(6, i => { const u = i / 5, X = (x + 4 - u * 7) * k, Y = top + (y - 4 + u * 8.5) * k, n = (4.4 + i * 3 % 4) * k; poly(T, [[X + 2 * k, Y - 1.6 * k], [X - n, Y - .6 * k + (u - .4) * 2 * k], [X + 1.6 * k, Y + 1.8 * k]].map(h), i % 2 ? 3 : 2); }); out.stamp(T, g.face || g.headCoat || g.coat, { line: false }); };
// The Minotaur's own head: thick horns that leave the temples, one towards you and one behind the skull, an ear under the near one, a bare muzzle and a brow like an ape's.
RAMP.brass = ['#2a160c', '#7a4a14', '#c48c24', '#ecc04a', '#fde48c', '#fffbe0'];
const BULL_HORN = [[0, 0, 6.4], [-8, -2, 6.6], [-16, -8, 5.7], [-20, -18, 4.6], [-17.5, -29, 3.2], [-10.5, -38, 1.8], [-3, -44, .5]], BULL_FAR = [[0, 0, 5.2], [8, -3, 5.4], [15.5, -9, 4.6], [18.6, -17, 3.6], [17.6, -26, 2.5], [13.6, -34, 1.4], [9, -39, .4]];
const bullRoots = (D, k) => { const y = topOf(D), ape = D.shape[0][0] / k < -14.5; return ape ? [[-3 * k, y + 6 * k], [6 * k, y + 6 * k]] : [[0, y + 5 * k], [7 * k, y + 5.5 * k]]; };
const bullHorns = (D, k) => { const [n, f] = bullRoots(D, k), on = ([x, y], P) => P.map(([u, v, r]) => [x + u * k, y + v * k, r * k]); return [{ ramp: 'horn', shift: [0, 0], tubes: [on(n, BULL_HORN)], farTubes: [on(f, BULL_FAR)] }]; };
// Growth rings that curve round the horn, close together at the root and gone before the dark, smooth tip.
const hornGrain = ({ out, tube, h, g }, P, far) => {
  const Z = g.size || 1, R = out.ramp('horn'), r = t => { const q = Math.min(P.length - 1.001, t * (P.length - 1)), i = Math.floor(q); return P[i][2] + (P[i + 1][2] - P[i][2]) * (q - i); };
  out.stamp(tube(P.map(([x, y, q]) => [...h([x, y]), q]), { hatch: 0, hold: (x, y, t, dx, dy) => [Math.min(1, Math.hypot(dx, dy) / Math.max(1, r(t) * Z)), 0], mark: (d, _, v, t) => {
    const a = t * 15 - (1 - d * d) * .55, f = a - Math.floor(a); if (t < (far ? .13 : .1)) v = Math.max(1, v - 1); if (t > .84) return Math.max(1, v - (t > .91 ? 2 : 1));
    return t < .62 && f < .26 ? Math.max(0, v - 1) : t < .62 && f < .5 && v > 2 ? Math.min(5, v + 1) : v;
  } }), 'horn', { far, join: i => (out.t[i] >= 0 && out.r[i] === R ? 1 : 2) });
};
// The hair of the head stands up round the root of the near horn and hides where it begins.
const hornHair = ({ out, poly, blank, h, g }, [x, y], k) => {
  const T = blank(), at = (u, v) => h([x + u * k, y + v * k]);
  poly(T, [[0, -7.4], [4, -9.6], [4.4, -7.4], [8, -8], [7, -5], [8.4, -1], [7, 4.6], [2, 7.8], [-3, 7.6], [-3.4, 0], [-3, -6.4]].map(v => at(...v)), 3);
  loop(8, i => { const v = -7.4 + i * 2, n = [5, 8, 4.6, 7, 9, 5.4, 7.6, 5][i], w = 2; poly(T, [[3, v - w], [-n, v - .5 + i * .12], [3, v + w]].map(q => at(...q)), [4, 3, 4, 3, 2, 3, 2, 2][i]); });
  loop(5, i => { const v = -5 + i * 2.5; poly(T, [[7.4 - Math.abs(v) * .3, v - .5], [1 - i % 2 * 2, v - .2], [7 - Math.abs(v) * .3, v + .9]].map(q => at(...q)), i < 2 ? 4 : 2); });
  for (const [u, v, n] of [[-1, -6.6, 3], [1.4, -7.4, 4], [4, -7.6, 3.4], [6.4, -6.6, 3]]) poly(T, [[u - 2, v + 2], [u - 3, v - n * .6], [u + 2.4, v + 1.6]].map(q => at(...q)), 4);
  out.stamp(T, g.coat, { line: false });
};
// A heavy ring that hangs from the nostril: the near side goes in there, the far side comes back up behind the nose.
const noseRing = ({ out, tube, h, D }, [x, y], k, far) => {
  const [X, Y] = h([x, y]), dir = Math.sign(h([x + 1, y])[0] - X) || 1, P = (far ? [[0, 0], [2.6, .6], [3.9, 2.6], [4.1, 5]] : [[0, 0], [-1.8, 2.6], [-1.8, 5.6], [0, 8], [2.4, 7.9], [3.9, 6.2], [4.1, 4.6]]).map(([u, v]) => [X + u * k * dir, Math.min(GY - 3, Y + v * k)]);
  out.stamp(tube(P.map(p => [...p, 1.35 * k]), { hatch: 0, mark: () => 0 }), 'brass', { line: false }); out.stamp(tube(P.map(p => [...p, .85 * k]), { hatch: 0, add: far ? 0 : 1 }), 'brass', { line: false, far });
};
// One coat for the whole animal, somewhere between its parents'.
const oneCoat = (g, coat, mark = 'strands', leg = mark) => { const { tailGene } = g; return { ...g, coat, headCoat: undefined, face: undefined, neck: undefined, legCoat: undefined, hindCoat: undefined, tailCoat: undefined, neckFade: undefined, legFade: undefined, tailFade: undefined, combFade: undefined, crest: undefined, mark, neckMark: mark, legMark: leg, hindMark: leg, furry: undefined, headData: { ...g.headData, coat: mark }, ...(tailGene && { tailGene: { ...tailGene, coat, tailCoat: tailGene.tailCoat && coat } }) }; };
// A head halfway between an Irish elk's and a moose's: longer than the elk's, with the start of a moose's heavy hanging nose.
const halfDeer = g => { const k = sizeOf(g), on = P => P.map(v => v.map(n => n * k)), D = g.headData; return { ...D, shape: on([[-10.5, -1], [-8, -9.5], [0, -12], [8, -9], [17, -6], [26, -6.4], [32, -3.6], [35, 2], [34.6, 7.6], [30, 10.4], [24, 9], [15, 6.6], [7.5, 8.6], [2, 11.6], [-6, 12.6], [-11.5, 6]]),
  planes: [[4, [[-8, -9.5], [0, -12], [8, -9], [17, -6], [26, -6.4], [32, -3.6], [22, -4], [4, -7]]], [2, [[-10.5, 1], [0, 2.4], [11, 2.4], [15, 6.6], [7.5, 8.6], [2, 11.6], [-6, 12.6]]], [4, [[25, 1.6], [32, .8], [34, 7], [30, 9.6], [24, 8]]]].map(([t, P]) => [t, on(P)]),
  nose: on([[29, -3.4], [33.4, -1], [34.4, 2.2], [31, 2.6], [28, 0]]), lip: on([[34, 8.6], [29, 9.8], [23, 8.6], [15, 6.8], [9.4, 8.6]]), lipY: 8.6 * k, fangs: [[26 * k, 3, 2]], flat: on([[27, 22]])[0],
  jaw: { ...D.jaw, at: on([[3, 8.4]])[0], p: on([[-3, 0], [9, 0], [22, -.4], [24, 1.6], [20, 4.6], [10, 5.6], [-1, 5]]), teeth: [[20 * k, 2, 2]] } }; };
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
  const H = out.t.length / W, Z = zx(1) - zx(0), from = Math.round(zx(back(0)[0] - hip[2] * .6)), to = Math.round(zx(nape()[0] + Math.min(...D.shape.map(v => v[0])) * 1.05)), raw = [];
  for (let x = Math.max(0, from); x <= Math.min(W - 1, to); x++) { let y = Math.max(0, Math.floor(zy(back(.5)[1] - 90))); while (y < H && out.t[y * W + x] < 0) y++; if (y < H) raw.push([(x + .5 - zx(0)) / Z, (y - zy(0)) / Z]); }
  if (raw.length < 12) return;
  const line = raw.map(([x], i) => { let sum = 0, n = 0; for (let k = -5; k <= 5; k++) if (raw[i + k]) { sum += raw[i + k][1]; n++; } return [x, sum / n]; }), far = [0]; for (let i = 1; i < line.length; i++) far.push(far[i - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]));
  const long = far.at(-1), peak = clampTo(far[Math.max(0, line.findIndex(v => v[0] >= back(.74)[0]))] / long, .45, .66), full = u => { const q = u < peak ? u / peak : (1 - u) / (1 - peak); return Math.sin(q * Math.PI / 2) ** 2.6 * .85 + q * .15; };
  const spot = d => { let i = far.findIndex(v => v >= d); if (i < 0) i = far.length - 1; const a = line[Math.max(0, i - 4)], b = line[Math.min(line.length - 1, i + 4)], m = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [...line[i], (a[0] - b[0]) / m, (a[1] - b[1]) / m]; }; // the place, and the way towards the rump
  const count = 28, bush = blank(); // always as many, or they would jump about as it moves
  loop(13, i => { const u = (i + .5) / 13, f = full(u), r = f * (4.6 + chance(i * 7) * 2.2), [x, y] = spot(u * long); if (r > 1.6) { const B = foliage({ blank, zx, zy }, blank(), [x, y + r * .1], r * 1.25, r, i * 3 + 2, .1); for (let k = 0; k < B.length; k++) if (B[k] >= 0) bush[k] = B[k]; } });
  out.stamp(bush, 'leaf', { line: false }); // small bushes along the crest, and the hair falls out of them
  // rise: how far it stands off the back, fall: how far its tip hangs below its root, both for each unit of length
  for (const [row, rise, fall, size, wide, tones] of [[1, .2, .95, 15, 2.1, [1, 2]], [2, .3, .6, 11, 2, [2, 3]], [3, .3, .3, 7, 1.6, [3, 4]]]) {
    const T = blank();
    for (let i = 0; i <= count; i++) {
      const u = (i + (row % 2) * .5) / count, f = u < 1 ? full(u) : 0, n = f * size * (.75 + chance(i * 5 + row * 17) * .5); if (n < 1) continue;
      const [x, y, bx, by] = spot(u * long), w = (wide * (.45 + .55 * f)), tone = tones[chance(i * 9 + row) < .55 ? 0 : 1], at = q => [x + bx * n * q, y + .8 + by * n * q - n * rise * 4 * q * (1 - q) * .5 + n * fall * (.35 + .65 * f) * q * q];
      const S = [0, .25, .5, .75, 1].map(at), side = k => S.map(([X, Y], q) => { const [a, b] = [S[Math.max(0, q - 1)], S[Math.min(4, q + 1)]], m = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, r = w * [.7, 1, .85, .7, 0][q] * k; return [X - (b[1] - a[1]) / m * r, Y + (b[0] - a[0]) / m * r]; });
      poly(T, [...side(1.35), ...side(-1.35).reverse()], Math.max(1, tone - 1)); poly(T, [...side(.75), ...side(-.75).reverse()], tone);
      if (f > .3) for (const q of [1, 2, 3]) { const [X, Y] = S[q], e = q % 2 ? 1 : -1; poly(T, [[X - .4, Y - .8], [X + bx * 2 + .3, Y + by * 2 + e * 2.3], [X + bx * 2.6, Y + by * 2.6 + e * .6]], Math.min(4, tone + (e < 0 ? 1 : 0))); } // leaflets
    }
    out.stamp(T, 'leaf', { line: row === 1 });
  }
};
// A honey badger's scowl and fangs on a wombat's blunt head: broad bare nose, deep cheeks, small eye.
const TOUGH = { neck: [13, 12], eye: [7.5, -3.5], tucked: undefined,
  shape: [[-11, -2], [-10, -9], [-3, -13], [5, -12.5], [12, -9.5], [17, -6.5], [20.5, -2], [21, 3], [18.5, 6.5], [12, 7], [6, 9.5], [0, 12], [-7, 12], [-11, 6]],
  planes: [[4, [[-10, -9], [-3, -13], [5, -12.5], [12, -9.5], [8, -8], [-2, -9.5]]], [2, [[-11, 3], [-3, 7], [6, 7], [12, 7], [6, 9.5], [0, 12], [-7, 12], [-11, 6]]], [4, [[-3, 1], [4, 0], [6, 5], [0, 6]]], [4, [[11, 0], [15, -1], [20, 2], [18, 6], [13, 6], [9, 4]]]],
  nose: [[14, -7], [18, -7], [21.5, -3.5], [21, 1], [17, .5], [14, -3]], lip: [[20, 5], [15, 7], [10, 6.5], [7, 4.5]], fangs: [[18, 5, 3], [14, 2, 2], [11, 2, 2]], lipY: 6,
  jaw: { at: [3, 8], rest: .09, tone: 2, p: [[-3, -1], [7, 0], [13, -1], [15.5, 1], [12.5, 4], [5, 5], [-2, 4]], teeth: [[12.5, 3, 2]] } };
// A honey badger's two halves on it: the tops of the plates pale, and everything below them near-black, hair by hair.
const mantle = (x, y, v, t) => (t > .56 + chance(x >> 1) * .14 ? Math.min(5, Math.max(3, v) + 1) : v);
const honeyed = ({ out, b, h, D, B: { mid: [, my, mr] }, g, zx, zy }) => {
  const R = out.ramp(g.coat), dark = out.ramp('honeydark'), Z = zx(1) - zx(0), rear = Math.min(...D.shape.map(v => v[0])), [, low] = D.lip.at(-1), into = to => { const [ox, oy] = to(0, 0), [ax, ay] = to(1, 0); return (x, y) => [(x - ox) * (ax - ox) + (y - oy) * (ay - oy), (y - oy) * (ax - ox) - (x - ox) * (ay - oy)]; }, onHead = into((x, y) => h([x, y])), onBody = into(b);
  for (let i = 0; i < out.t.length; i++) { if (out.t[i] < 0 || out.r[i] !== R) continue; const X = i % W, x = (X - zx(0)) / Z, y = ((i - X) / W - zy(0)) / Z, [u, v] = onHead(x, y), lock = [0, 2.2, .8, 3, 1.4][X % 5], near = low - 3.4 + Math.max(0, u - 6) * .2 - v; if (u > rear * 1.2 && near > -lock * .7 && near < 8 - lock && out.t[i] > 2) out.t[i] -= near < 3.5 - lock && out.t[i] > 3 ? 2 : 1; if (u > rear * 1.2 ? v > low - 3.4 + Math.max(0, u - 6) * .2 + lock * .7 : onBody(x, y)[1] > my + mr * .1 + lock) out.r[i] = dark; }
};
const thinner = (D, base, top = base) => ({ ...D, neck: [D.neck[0] * base, D.neck[1] * top] });
const ball = (x, y, r, n = 12) => Array.from({ length: n }, (_, i) => [x + Math.cos(i / n * Math.PI * 2) * r, y + Math.sin(i / n * Math.PI * 2) * r]);
// Puffs of gas behind the animal, every other pixel, swelling as they rise.
const gas = ({ px, back, hex, tick }, n, cols) => loop(n, i => {
  const t = (tick * .018 + i / n) % 1, [x, y] = back(chance(i + 5)), R = 7 + t * 13, X = Math.round(x - 6 - t * 12 + Math.sin(tick * .08 + i * 2) * 5), Y = Math.round(y + 16 - t * 46), c = hex(cols[Math.min(cols.length - 1, Math.floor(t * cols.length))]);
  for (let v = -R | 0; v <= R; v++) for (let u = -R | 0; u <= R; u++) { const q = Math.hypot(u, v * 1.15) / R, p = ((Y + v) * W + X + u) * 4; if (q > 1 || X + u < 2 || X + u > W - 3 || Y + v < 2 || Y + v > GY + OY || px[p + 3]) continue; if ((X + u + Y + v) % 2 || (q > .82 && (X + u) % 2) || (t > .85 && (Y + v) % 2)) continue; [px[p], px[p + 1], px[p + 2]] = c; px[p + 3] = 255; }
});

// Rude awakening's horns: the near one leaves the temple, bends out towards you over the ear and curls up; the far one is smaller and comes up from behind the crown.
const wakeHorns = (D, u) => ({ ...eitherSide(D, u, [[-1.6, 5, 4.6], [-7, 4.6, 5], [-13.4, -2, 4.4], [-14.4, -13, 3.4], [-9, -23, 2.1], [-1, -29, .5]], [[4, 4, 3.4], [9, -2, 3.5], [13, -9, 2.9], [12.6, -17.5, 2], [7.5, -24.5, .5]]) });
// Its round bear's ears sit lower than the horns: the near one below and behind the root, the far one a sliver over the crown.
const wakeEar = ({ out, poly, blank, h, D, g, zx, zy }, u, far) => {
  const top = topOf(D), at = P => P.map(([x, y]) => h([(far ? x * .7 + 9 : x) * u, top + (far ? y * .7 - 7.2 : y) * u])), T = blank();
  poly(T, at([[-4, 8], [-9, 5.6], [-14, 7], [-16.8, 11], [-15.4, 15], [-11, 16.4], [-6, 13.6]]), 3); poly(T, at([[-10, 6], [-14, 7], [-16.8, 11], [-15.4, 15], [-11, 16.4], [-10, 14.8], [-13.4, 13.8], [-14.8, 11], [-13, 8.6]]), 4); poly(T, at([[-7.6, 9.4], [-12.4, 9.2], [-14.2, 11.4], [-12.8, 13.8], [-8.6, 13.4]]), 1); poly(T, at([[-6, 10.6], [-9.6, 11.4], [-6, 12.6]]), 3);
  const [ax, ay] = h([-7.6 * u, top + 10 * u]), [bx, by] = h([-16 * u, top + 11 * u]); // no line where it grows out of the cheek
  out.stamp(T, g.headCoat || g.coat, { far: far * 2, edge: 0, join: far ? null : (i, x, y) => ((x - zx(ax)) * (bx - ax) + (y - zy(ay)) * (by - ay) < 0 ? 1 : 0) });
};
// The juggernaut's cracked skin, on a part of the head drawn smooth. `keep`: how much of it, from 0 to 1, at a place.
const crags = (kit, P, to, keep = () => 1, shift = 0) => { const S = kit.g.size || 1; reshade(kit, P, to, 'stone', S, (u, v, t) => (chance(Math.floor(u / 4) * 7 + Math.floor(v / 4) * 13) < keep(u / S, v / S) ? MARKS.craggy(Math.round(u) + 400 + shift, Math.round(v) + 400, t, .5, 0) : t)); };
// A crack with fire in it: the stones beside it glow, its rim is dark and broken, and a thin yellow core runs down the middle.
const lava = ({ out, blank, spline, poly }, P) => {
  const S = spline(P.map(v => [...v, 1]), 20), line = (r, tone, keep = () => 1) => { const T = blank(); S.forEach(([x, y], i) => { if (!keep(i)) return; const X = x + Math.sin(i * .9) * .5, w = r * (1 - .5 * i / S.length) * (r > 2 ? .6 + chance(i >> 2) * .7 : 1); poly(T, [[X - w, y - w], [X + w, y - w], [X + w, y + w], [X - w, y + w]], tone); }); return T; };
  const glow = line(3.1, 1), stone = out.ramp('stone'), warm = out.ramp('warmstone'); for (let i = 0; i < glow.length; i++) if (glow[i] === 1 && out.r[i] === stone && out.t[i] > 0) out.r[i] = warm;
  out.stamp(line(1.5, 1, i => chance((i >> 2) + 5) > .3), 'stone', { line: false }); out.stamp(line(.85, 3), 'ember', { line: false }); out.stamp(line(.36, 5, i => i < S.length * .85), 'ember', { line: false });
};
// The trunk's root covers the cheek: the cracks run on over it and thin out where the folds of the trunk begin.
const trunkCrags = kit => {
  if (!kit.D.trunk) return; const [[x, y, r], [X, Y, R]] = trunkOf(kit.D, kit.p), a = Math.atan2(Y - y, X - x), half = (ox, oy, q, from) => Array.from({ length: 9 }, (_, i) => [ox + Math.cos(from + i * Math.PI / 8) * q, oy + Math.sin(from + i * Math.PI / 8) * q]);
  crags(kit, [...half(x, y, r, a + Math.PI / 2), ...half(X, Y, R, a - Math.PI / 2)], kit.h, (u, v) => 1.25 - ((u - x) * Math.cos(a) + (v - y) * Math.sin(a) + r) / (r * 2.4));
};
// The hair of the brow closes over the near horn's root: short locks lying out along the horn, a shadow under them, in the same strands as the rest of the head.
const wakeRoot = ({ out, poly, blank, h, D, g, zx, zy }, u) => {
  const T = blank(), top = topOf(D), at = P => P.map(([x, y]) => h([x * u, top + y * u])), size = g.size || 1, [ox, oy] = h([0, 0]), [ax, ay] = h([1, 0]), [c, s] = [ax - ox, ay - oy];
  const locks = [[-3.4, .4], [-5, 2], [-3.6, 3.5], [-5.6, 5.2], [-4, 6.8], [-5, 8.3], [-3, 9.6]], lock = (dy, tone) => locks.forEach(([x, y]) => poly(T, at([[1.5, y - 2.4 + dy], [-1.4, y - 2 + dy], [x, y + dy], [-1.6, y + .7 + dy], [1.5, y + 1 + dy]]), tone));
  lock(.7, 1); lock(0, 3); poly(T, at([[-1.4, -1.2], [1.6, -.6], [3.6, 1.6], [2.8, 3.4], [4.4, 5], [3, 7], [3.4, 8.8], [.6, 10.6], [-1.4, 9.8]]), 3);
  for (let i = 0; i < T.length; i++) if (T[i] === 3) { const X = i % W, dx = (X - zx(ox)) / size, dy = ((i - X) / W - zy(oy)) / size, U = dx * c + dy * s, V = dy * c - dx * s; T[i] = MARKS.strands(Math.round(U * size) + 400, Math.round(V * size) + 400, (V - top) / u + (U * 7 % 3) * .3 < 2.4 ? 4 : 3, .5, 0); }
  out.stamp(T, g.headCoat || g.coat, { line: false });
};
// A house cat's face on whichever head it is given, this big: a heavy lid, and the corner of the mouth turned up.
const smugCat = ({ at, neck }, k, small) => {
  const C = HEAD.housecat, near = P => P.map(([x, y, ...r]) => [x > 7 ? 7 + (x - 7) * .78 : x, y - (x > 8 && x < 12 && y < -5 ? .7 : 0), ...r]), all = L => L.map(([t, P]) => [t, near(P)]); // a kitten-short muzzle under a round brow
  return { ...resizeHead({ ...C, eyeMap: 'smug', shape: near(C.shape), planes: all(C.planes), nose: near(C.nose), fangs: near(C.fangs), jaw: { ...C.jaw, p: near(C.jaw.p), teeth: near(C.jaw.teeth) }, lip: [[13.2, 1.8], [11, 3.4], [8, 3.9], [5.4, 3.3], [4, 1.9]], whiskers: [[9, -.6], [10.4, .4], [8.6, 1.2]], feelers: [[8.4, -.2, -11, -2.8], [8, .9, -12, -.6]] }, k), shut: HEAD.housecat.shut * k, at: small ? [at[0] + 2, at[1] - 2] : at, neck };
};
// A lion's mane round a cat's face: rows of loose locks, short over the brow and long behind and at the throat. They hang back and down, dark in the outer rows and underneath, light towards the face and on top.
const bigMane = ({ out, poly, blank, h, p, tick }, s, coat) => {
  const swell = s * (1 + .15 * (p.swell || 0)), on = (x, y) => { const [X, Y] = h([x * swell, y * swell]); return [X, Math.min(Y, GY - 2)]; }, reach = a => 25 - 12 * ((1 + Math.cos(a)) / 2) ** (Math.sin(a) < 0 ? 4.5 : 1.8) + 1.5 * Math.max(0, Math.sin(a));
  [[1, 21, 1.4, 9], [.82, 19, 2.2, 9], [.65, 16, 2.9, 8.5], [.49, 13, 3.4, 7.5]].forEach(([q, n, base, long], row) => {
    const T = blank(), ox = 2 - (3 - row) * .7, oy = -.5 + (3 - row) * .9, rim = a => reach(a) * q, lit = a => base - (Math.cos(a) * .45 + Math.sin(a) * .75) * .8;
    loop(24, i => { const a = i / 24 * Math.PI * 2, b = a + .3; poly(T, [[ox, oy], [ox + Math.cos(a) * (rim(a) - 4), oy + Math.sin(a) * (rim(a) - 4)], [ox + Math.cos(b) * (rim(b) - 4), oy + Math.sin(b) * (rim(b) - 4)]].map(v => on(...v)), Math.max(0, Math.round(lit(a) - 1))); }); // the shade between the locks
    loop(n, k => {
      const i = k * 8 % n, r = chance(i * 3 + row * 17), a = (i + r * .7) / n * Math.PI * 2, c = Math.cos(a), d = Math.sin(a), R = rim(a) * (.94 + r * .12), L = long * (.85 + chance(i + row * 9) * .4), sway = Math.sin(tick * .12 + i) * .4;
      if (c > (d < 0 ? .74 : .84)) return; // none before the nose
      let ux = c - .38, uy = d + .3; const m = Math.hypot(ux, uy) || 1; ux /= m; uy /= m; const w = R * Math.PI / n * 1.25, X = ox + c * R, Y = oy + d * R, P = (u, v) => on(X + ux * u - uy * v + (u > 0 ? sway : 0), Y + uy * u + ux * v), up = ux > 0 ? -1 : 1, t = Math.max(1, Math.min(4, Math.round(lit(a) + (r - .5) * .9)));
      poly(T, [P(-L, -w * .7), P(-L * .3, -w), P(L * .2, -w * .65), P(L * .7, up * -w * .3), P(L * .2, w * .65), P(-L * .3, w), P(-L, w * .7)], t);
      poly(T, [P(-L * .8, -up * w * .5), P(-L * .2, -up * w), P(L * .2, -up * w * .7), P(L * .7, -up * w * .3), P(0, -up * w * .4)], t - 1);
      if (t > 1 && d < .55) poly(T, [P(-L * .7, up * w * .2), P(-L * .2, up * w * .75), P(L * .3, up * w * .3), P(-L * .1, up * w * .2)], t + 1);
    });
    out.stamp(T, coat, row ? { line: false } : {});
  });
};
// A bare lower jawbone, hung from its own joint under the cheek: a tall branch with a knob and a hook at its top, a deep body, and every tooth rooted in it. Units: a twentieth of the jaw's length.
const boneJaw = ({ out, poly, blank, h, p, D: E, g }) => {
  const J = E.jaw, k = (J.teeth[0][0] + 3) / 20, open = Math.min(1, Math.max(0, p.jaw) / .3), ja = J.rest * open + p.jaw, [cx, cy] = [-9, -5.4], tip = 20.4;
  const C = [J.at[0] + cx * k, J.at[1] - (E.shut ?? 3) + cy * k], T = [J.at[0] + tip * k * Math.cos(ja), J.at[1] - (E.shut ?? 3) * (1 - open) + tip * k * Math.sin(ja)], a = Math.atan2(T[1] - C[1], T[0] - C[0]) - Math.atan2(-cy, tip - cx), c = Math.cos(a), s = Math.sin(a);
  const q = ([x, y]) => { const u = (x - cx) * k, v = (y - cy) * k, [X, Y] = h([C[0] + u * c - v * s, C[1] + u * s + v * c]); return [X, Math.min(Y, GY - 1)]; }, S = P => P.map(q);
  // A tooth: a thick root, a curved front and a hollow back, bent toward the throat; its shaded side is behind.
  const fang = (to, x, y, n, w, lean = 1.4) => { const up = Math.sign(n), P = [[x - w, y + up], [x + w, y + up], [x + w * .9, y - n * .4], [x + w * .2 - lean * .4, y - n * .78], [x - lean, y - n], [x - w * .55 - lean * .3, y - n * .5]], T = poly(blank(), P.map(to), 5); poly(T, [[x - w, y + up], [x - w * .25, y + up], [x - w * .1 - lean * .2, y - n * .45], [x - lean, y - n], [x - w * .55 - lean * .3, y - n * .5]].map(to), 3); out.rim = true; out.stamp(T, 'bone', { line: false }); out.rim = false; };
  const H = ([x, y]) => h([x * k, E.lipY + y * k]), f = E.fangs[0][0] / k, low = [[13.2, 4.6, 1.3], [9.8, 5.2, 1.5], [6.2, 4.4, 1.6]];
  const [mx, my] = E.lip.at(-1); // red muscle in the corner of the mouth, from the cheek to the branch
  out.stamp(poly(poly(blank(), [h([mx + k, my - 2 * k]), h([mx - 6 * k, my - 3 * k]), q([-1.4, -2]), q([0, 1.6]), q([8.6, 1.4])], 1), [h([mx - k, my - k]), h([mx - 3.4 * k, my - k]), q([.6, .6]), q([3.4, .8])], 2), 'mouth', { line: false });
  if (open > .3) for (const [x, n, w] of low) fang(q, x, -.6, n, w, .9); // shut, they are behind the lip
  fang(q, 18.8, -.6, 7, 1.7, 1.8);
  const edge = [...low.slice().reverse(), [18.8, 0, 1.7]].flatMap(([x, , w]) => [[x - w - .4, -.2], [x - w + .3, -1.3], [x + w - .3, -1.3], [x + w + .4, -.2]]); // the bone rises round every root
  const bone = [[-10.6, -4.2], [-9.8, -5.6], [-8, -5.8], [-6.8, -4.6], [-5.6, -3], [-4.2, -4], [-3, -5.8], [-1.2, -6.4], [-.2, -5.4], [-.2, -3], [1.4, -.8], [3.4, 0], ...edge, [21.6, .6], [21.2, 3.4], [18.6, 5.8], [14.4, 6], [9.6, 6.6], [4.4, 8], [-1, 8.4], [-6, 7.4], [-9.6, 4.6], [-10, 1.4], [-8.8, -1.6]];
  const B = poly(blank(), S(bone), 3), ring = blank(); B.forEach((v, i) => { if (v >= 0) for (const n of [i - 1, i + 1, i - W, i + W]) if (B[n] < 0 && out.t[n] >= 0) ring[n] = 0; }); out.stamp(ring, 'rim', { line: false }); // one dark line where it lies on something; the air outside has its own
  poly(B, S([[-9.6, -4.8], [-8, -5.2], [-7.6, -3.6], [-7.8, -1], [-8.4, 2], [-9.2, 2]]), 4); poly(B, S([[-2.8, -5.2], [-1.2, -5.8], [-1, -3], [.8, 0], [3.6, 1.2], [20.6, .6], [20.4, 2.2], [12, 2.6], [4, 3], [-1, 1.6], [-2.6, -2]]), 4); // light along the hook, the front of the branch and under the teeth
  poly(B, S([[-6, -1.6], [-3.8, -2], [-2.6, .8], [-1.4, 3.6], [-4.6, 4.2], [-6.8, 2.6]]), 2); // the hollow where the biting muscle sat
  poly(B, S([[-9.6, 4.2], [-6, 6], [-1, 6.8], [4.4, 6.4], [9.6, 5], [14.4, 4.6], [18.6, 4.2], [21, 3], [18.6, 5.8], [14.4, 6], [9.6, 6.6], [4.4, 8], [-1, 8.4], [-6, 7.4]]), 2);
  poly(B, S([[18, -.8], [19.4, -.8], [18.4, 1.8], [16, 3.6], [17, 1.4]]), 5); // the tusk's root shows through
  for (const [x, y] of [[13.6, 2.6], [10.4, 3.2]]) poly(B, S([[x - .5, y - .5], [x + .5, y - .5], [x + .5, y + .5], [x - .5, y + .5]]), 0); // where its nerves came out
  out.stamp(B, 'darkbone', { line: false });
  const rear = [[-.4, -6.8], [-2.6, -6.4], [-4, -4.6], [-5.6, -3.6], [-7, -5.4], [-8.4, -6.6], [-10.4, -6.2], [-11.4, -4], [-9.8, -1.4], [-10.9, 1.4], [-10.4, 4.8], [-8.4, 6.9], [-6, 8.3]], tear = rear.flatMap(([x, y], i) => { const [X, Y] = rear[i + 1] || [x, y]; return [[x, y, i * 3], [(x * 2 + X) / 3, (y * 2 + Y) / 3, i * 3 + 1], [(x + X * 2) / 3, (y + Y * 2) / 3, i * 3 + 2]]; }).slice(0, -2), o = 1 / k / (g.size || 1), edge2 = (d, e) => tear.map(([x, y, i]) => { const m = Math.hypot(x + 4.6, y - 1.4) || 1, r = i % 2 ? d : e; return [x - (x + 4.6) / m * r, y - (y - 1.4) / m * r]; });
  const skin2 = poly(blank(), S([...edge2(-.8 * o, -.8 * o), ...edge2(2.9 * o, 1.1 * o).reverse()]), 1); poly(skin2, S([...edge2(-.4 * o, -.8 * o), ...edge2(1.1 * o, -.8 * o).reverse()]), 2); skin2.forEach((v, i) => { if (v >= 0 && !(out.t[i] >= 0)) skin2[i] = -1; }); out.stamp(skin2, 'mouth', { line: false }); // the skin is torn there, and its ragged edge lies over the bone
  // The upper teeth hang over it, and the gum is drawn last, in a scallop round each root.
  const top = [[f - 3.6, 7.4, 1.8], [f - 8.4, 4.4, 1.5], [f - 11.8, 5, 1.6]]; for (const [x, n, w] of top) fang(H, x, 0, -n, w, x > f - 4 ? 1.8 : .9);
  const gum = poly(blank(), [[f - 14, -.3], ...top.slice().reverse().flatMap(([x, , w]) => [[x - w - .3, -.5], [x - w * .9, -1.8], [x + w * .9, -1.8], [x + w + .4, -.5]]), ...top.flatMap(([x, , w]) => [[x + w + .2, .9], [x + w * .4, .3], [x - w * .4, .3], [x - w - .2, .9]]), [f - 14, .5]].map(H), 2); for (const [x, , w] of top) poly(gum, [[x - w * .7, -1.3], [x + w * .7, -1.3], [x + w * .5, .1], [x - w * .5, .1]].map(H), 3); out.stamp(gum, 'mouth', { line: false });
};
// Coats of the crosses that wear one skin from nose to tail.
const hogBison = g => {
  const B = g.bodyData || BODY[g.body], own = g.body === 'bison', { hip: [hx, hy, hr], mid: [mx, my, mr], chest: [cx, cy, cr] } = B, coat = own ? blend('bison', 'boar', .42) : blend('boar', 'bison', .42);
  const wool = g.shag ? g.shag.map(([P, c, f]) => [P.map(([x, y, r]) => [x, y + 2, r * .94]), c, f]) : [[[[cx - 10, cy - 5, cr * .72], [cx + 1, cy - 2, cr * .95], [cx + 6, cy + 9, cr * .7], [cx + 5, cy + 19, cr * .36]], 'shag', 4]];
  return { ...g, coat, legCoat: coat, tailCoat: undefined, mark: 'strands', legMark: 'strands', hindMark: 'strands', legFade: undefined, neckFade: undefined, tailFade: undefined, ridge: undefined, crest: undefined, shag: wool, neck: 'shag', neckMark: 'shaggy', face: 'shag', headCoat: 'shag', mane: 'shag', tailGene: { ...(g.tailGene || g), coat, tailCoat: coat, mane: 'shag' },
    bodyData: own ? { ...B, hip: [hx + 1, hy - 1, hr * 1.12], mid: [mx, my, mr * 1.05], chest: [cx, cy + 2, cr * .95], fur: 2.2 } : { ...B, chest: [cx, cy - 2, cr * 1.12] } };
};
// The wool ends in long ragged locks that hang over the hog's coat.
const shagEdge = kit => { const { spline, b, g, p } = kit; if (p.dead || !g.shag) return; const S = spline(g.shag[0][0].map(([x, y, r]) => [...b(x, y), r])), n = 26; loop(n, i => { const u = i / (n - 1), [x, y, r] = S[Math.round(Math.max(0, u - .3) / .7 * (S.length - 1) * .96)], q = Math.min(S.length - 2, Math.round(Math.max(0, u - .3) / .7 * (S.length - 2))), t = Math.atan2(S[q + 1][1] - S[q][1], S[q + 1][0] - S[q][0]) + Math.PI / 2, a = u < .3 ? Math.PI * 1.22 + (t - Math.PI * 1.22) * (u / .3) : t, m = 7 + (i * 7) % 5; for (const [d, w, tone] of [[.98, 2.8, 1 + i % 2], [.84, 2.2, 2 + (i * 3) % 2]]) lock(kit, [x + Math.cos(a) * r * d, y + Math.sin(a) * r * d], 2.05 + (a - 2.4) * .35 + (i % 3 - 1) * .12, m, w, tone, 'shag'); }); };
// A warthog's mane: long coarse bristles from the crown right down the back, lying backwards.
const bristles = kit => {
  const { out, back, D, zx, zy, p } = kit; if (p.dead) return; const h = headAt(kit), E = h([-8, topOf(D) + 2]), A = back(.9), sway = Math.sin((kit.tick || 0) * .3) * .06;
  loop(32, i => { const u = i / 31, v = Math.max(0, (u - .78) / .22), P = back(Math.min(.9, .1 + u / .78 * .8)), x = P[0] + (E[0] - A[0]) * v; let y = Math.min(P[1], v ? E[1] : P[1]) - 8, q = 0; while (q++ < 60 && !(out.t[Math.round(zy(y)) * W + Math.round(zx(x))] >= 0)) y++; if (q > 59) return; const n = 6 + 8 * Math.sin(Math.min(1, u * 1.1) * Math.PI) + (i * 5) % 4; lock(kit, [x, y + 2.4], Math.PI * 1.2 + sway + (i % 3 - 1) * .1, n, 2, 1 + (i * 3) % 3, 'hyenaMane'); });
};
// A horn as a solid: thick where it leaves the head towards you, thin where it curls away, a lit side, a dark side, and growth rings that wrap round it.
const NEAR_HORN = [[-2, -9, 5], [-10, -12, 4.7], [-14.8, -19.5, 3.5], [-13, -28, 2], [-7, -34.5, .5]];
const roundHorn = ({ out, tube, spline, h, g }, P) => {
  const Q = P.map(([x, y, r]) => [...h([x, y]), r]), side = (d, w) => Q.map(([x, y, r]) => [x - r * d * .8, y - r * d, r * w]), S = spline(Q), dark = tube(Q.slice(0, 3).map(([x, y, r]) => [x + 1.6, y + 2.6, r]), { hatch: 0, add: -3 });
  loop(dark.length, i => { if (out.t[i] < 0) dark[i] = -1; }); out.stamp(dark, g.face || g.coat, { line: false }); // its shadow on the wool
  out.stamp(tube(Q, { hatch: 0, add: -1 }), 'horn'); out.stamp(tube(side(.24, .66), { hatch: 0, add: 0 }), 'horn', { line: false }); out.stamp(tube(side(.42, .26), { hatch: 0, add: 2 }), 'horn', { line: false });
  loop(8, i => { const u = .1 + i * .072, q = Math.round(u * (S.length - 1)), [x, y, r] = S[q], [X, Y] = S[q + 1], m = Math.hypot(X - x, Y - y) || 1, dx = (X - x) / m, dy = (Y - y) / m, bow = -.55 + u * 1.5; out.stamp(tube([-.9, -.5, 0, .5, .9].map(w => { const c = (1 - w * w) * r * bow; return [x - dy * w * r + dx * c, y + dx * w * r + dy * c, .5]; }), { hatch: 0, add: -2 }), 'horn', { line: false }); });
};
// Cloven hooves that belong to the leg: split in front, two dewclaws behind, and the leg's hair falling over the top edge all the way round.
const cloven = ({ out, poly, blank, B, g }, { low, foot: F, far, front, spin = 0 }) => {
  if (B.paw !== 'hoof') return;
  const a = front ? Math.atan2(low[1] - F[1], low[0] - F[0]) - Math.atan2(-8, -1) : spin, c = Math.cos(a), s = Math.sin(a), at = P => P.map(([x, y]) => [F[0] + x * c - y * s, F[1] + x * s + y * c]), w = Math.max(2.6, 3.1 * B.leg * B.shin + .4), toe = Math.min(2 + B.leg * .8, (B.seg[2] + B.seg[3]) * .085), tall = Math.max(4, Math.min(7, (B.seg[0] + B.seg[1]) * .19)), X = w * .3;
  out.stamp(poly(blank(), at([[X, -tall], [X + .9, -tall], [X + toe * .6 + 1.1, 0], [X + toe * .6 - .2, 0]]), 0), 'hoof', { line: false, far });
  out.stamp(poly(blank(), at([[-w - .7, -tall - 1.4], [-w + .8, -tall - 1.8], [-w + .6, -tall + .6], [-w - .5, -tall + .6]]), 2), 'hoof', { line: false, far });
  loop(5, i => { const x = -w + 1.4 + i * (2 * w - 2.4) / 4; out.stamp(poly(blank(), at([[x - 1.1, -tall - 2], [x + 1.1, -tall - 2], [x + .3, -tall + 1.2 + i % 2 * 1.3]]), 3 - i % 2), g.legCoat || g.coat, { line: false, far }); });
};
// Half cheetah, half hare, all in one spotted coat. A: a hare's front legs and a cheetah's hind legs. B: a hare's legs all round, as long as a cheetah's. C: a cheetah's legs all round.
PAWS_B.runner = { draw: (kit, F, far, striking, front) => { PAWS_B.hare.draw({ ...kit, poly: (T, P, tone) => kit.poly(T, P.map(([x, y]) => [F[0] + (x - F[0]) * .86, F[1] + (y - F[1]) * .9]), tone) }, F, far, striking, front);
  if (!front) for (const [x, y] of [[4.6, -2.4], [7.6, -2]]) kit.out.stamp(kit.poly(kit.blank(), [[x, y], [x + 2, y - .2], [x + 4.4, y + 2.4], [x + 2.6, y + 2.4], [x + .4, y + 1.6]].map(([u, v]) => [F[0] + u, F[1] + v]), 5), 'bone', { far, line: false }); } }; // a hare's foot on a leg long enough to reach like any other
PAWS_B.mitt = { draw: (kit, F, far, striking, front) => { // a long hand that stands as it always did, but is a round paw with toes in the air
  if (!striking) return PAWS_B.hand.draw(kit, F, far, striking, front);
  const { out, poly, blank, coat } = kit, f = P => P.map(([x, y]) => [F[0] + x, F[1] + y]), T = poly(poly(blank(), f([[-4, -.5], [-4.6, -4], [-2.4, -6.6], [2, -7.4], [6.6, -6.8], [10.4, -5], [12.8, -2.4], [12.8, .2], [11, 1.6], [8.6, 1.4], [7, 2.2], [4.6, 1.9], [3, 2.2], [.4, 1.8], [-2.4, 1]]), 2), f([[-3, -5], [2, -6.8], [6.6, -6.2], [10.4, -4.2], [11.4, -2.6], [7, -3.6], [1, -3.4]]), 3);
  for (const [x, y] of [[3.2, -1.6], [7.4, -1.8]]) poly(T, f([[x, y], [x + 1.1, y], [x + 1.1, 2.4], [x, 2.4]]), 0);
  out.stamp(T, coat, { far, edge: 0 });
} };
MARKS.scut = (x, y, v, t, n) => (t < .3 + (y * 3 % 5) * .07 ? MARKS.cheetah(x, y, v, t, n) : n < -.3 + ((x * 3 + y) % 5) * .04 ? 0 : n > 0 ? 5 : 4); // spots at the root, then black on top and white below
const laidBack = (D, k) => { // long ears laid back by the wind, further back towards the tips
  const [ox, oy] = [-3.5 * k, -7 * k], lay = P => P.map(([x, y]) => { const dx = x - ox, dy = y - oy, a = -.42 - .013 * Math.hypot(dx, dy) / k; return [ox + dx * Math.cos(a) - dy * Math.sin(a), oy + dx * Math.sin(a) + dy * Math.cos(a)]; });
  return { ...D, eyeMap: 'bright', earShape: D.earShape.map(lay), earPlanes: D.earPlanes?.map(([t, P]) => [t, lay(P)]), earGap: 4.5 * k, tear: [[5.2, -1.8], [6.7, .2], [7.6, 2.6], [7.8, 4.8]].map(v => v.map(n => n * k)), at: [D.at[0] + 4, D.at[1] - 6] };
};
const pair = k => ({ out, poly, blank, h, zx, zy, D, g }, ox, far) => { // the far ear stands a little higher, so there are always two of them
  const [rx, ry] = [-3.5 * k, -7 * k], a = far ? .36 : 0, at = P => P.map(([x, y]) => h([rx + ox + (x - rx) * Math.cos(a) - (y - ry) * Math.sin(a), ry + (x - rx) * Math.sin(a) + (y - ry) * Math.cos(a)])), T = poly(poly(blank(), at(D.earShape[0]), 3), at(D.earShape[1]), D.earTone ?? 1), [X0, Y0] = h([rx + ox, ry]);
  for (const [t, P] of D.earPlanes || []) poly(T, at(P), t);
  out.stamp(T, g.headCoat || g.coat, { far, join: (i, X, Y) => (Math.hypot(X - zx(X0), Y - zy(Y0)) < 7 * k * (g.size || 1) ? 1 : 0) });
};
const unseamed = ({ out, tailRoot }) => { if (tailRoot) for (let i = 0; i < tailRoot.length; i++) if (tailRoot[i] > 1 && out.t[i] === 1) out.t[i] = tailRoot[i]; }; // no line where the rump passes into the tail
// A capybara's mouth when it opens: the chin comes away with the jaw, and two long clean front teeth hang from the upper gum. In pain its corner turns down instead of up.
const calmMouth = ({ out, poly, blank, h, j, p, D }, k, coat) => {
  const at = (to, P) => P.map(([x, y]) => to([x * k, y * k])), T = (P, tone, ramp) => out.stamp(poly(blank(), P, tone), ramp, { line: false });
  if (p.wince) T(at(h, [[10, 8], [17, 8], [19, 13], [10, 13]]), 4, coat); // no smile
  T([...at(h, [...(p.wince ? [[10.6, 17], [12, 13.4], [15, 10.8], [19, 9.8]] : [[13, 11], [18, 10.4]]), [24, 11.6], [29.4, 10.8], [28, 15], [26, 17.4]]), ...at(j, [[22.6, 1], [9, 0]])], 0, 'mouth');
  T(at(j, [[9, .6], [11, -1.6], [17, -1.8], [20, .8]]), 3, 'mouth');
  T(at(j, [[3, 1], [9, .4], [20.4, -.4], [23, 1.6], [19, 5], [10, 5], [3, 4.4]]), 3, coat); T(at(j, [[4, 3.4], [19.6, 3], [19, 5], [10, 5], [3, 4.4]]), 2, coat);
  if (!D.ajar) for (const x of [23.4, 26.6]) T(at(h, [[x, 11.4], [x + 2.4, 11.2], [x + 2.2, 17], [x + .2, 17]]), 5, 'bone');
};
const level = p => (p.wince ? { ...p, head: -p.tilt * .5 } : p); // hurt, a hare's short face stays the way it stands: thrown back, its slope would turn into a flat top and a cut-off front
const harePain = k => ({ out, poly, blank, h, j, p, D, g }) => { // and cries out: a dark open mouth, two buck teeth above, the jaw below
  if (!p.wince || p.dead) return; const at = (to, P) => P.map(([x, y]) => to([x * k, y * k])), T = (P, tone, ramp) => out.stamp(poly(blank(), P, tone), ramp, { line: false });
  T([...at(h, [[7, 4.6], [11, 4.4], [15.6, 3.4]]), ...at(j, [[12, .6], [6, 1.2]])], 0, 'mouth'); T(at(j, [[5, .8], [6, -.8], [9.4, -.8], [10.4, .8]]), 3, 'mouth');
  T(at(j, [[1, .8], [6, 1], [11, .4], [12.4, 1.4], [9.4, 4], [3, 5], [-1, 3.6]]), 3, g.headCoat || g.coat);
  if (!D.ajar) { T(at(h, [[10.9, 4], [14.9, 3.2], [14.7, 7.6], [11.3, 7.8]]), 5, 'bone'); T(at(h, [[12.4, 4.6], [13.4, 4.6], [13.4, 8], [12.4, 8]]), 3, 'bone'); } T(at(h, [[9, 3.6], [16.2, 2.3], [16.2, 3.6], [9, 4.8]]), 0, 'mouth'); T(at(h, [[13.6, -4.4], [16.6, -2.8], [17.6, -.4], [15, -.8]]), 0, g.headCoat || g.coat);
};
const sprinter = (raw, legs) => {
  const g0 = raw.legs === 'cheetah' ? raw : hybrid({ head: raw.head, body: raw.body, legs: 'cheetah', tail: raw.tailGene?.body || raw.body }) || raw, B = { ...(g0.bodyData || BODY[g0.body]) }, tail = g0.tailGene || g0, k = sizeOf(g0), tall = -B.hip[1] / 56;
  const g = { ...recoat({ ...g0, tailGene: tail }, 'cheetah'), mark: 'cheetah', neckMark: 'dots', legMark: 'dots', hindMark: undefined, iris: HEAD.cheetah.iris, headData: g0.head === 'hare' ? laidBack(g0.headData, k) : g0.headData, look: { body: unseamed, ...(g0.head === 'hare' && { ear: pair(k), pose: level, head: harePain(k) }) } };
  if (tail.tail === 'stub') g.tailGene = { ...g.tailGene, tail: undefined, tailShape: [[6, 2, 5], [-2, 0, 5.4, 0, -3], [-8, -5, 4.8, 1, -7], [-11, -10, 1.8, 2, -10]], tailFur: 2, tailMark: 'scut', tailScale: 1 };
  if (legs === 'C') return { ...g, bodyData: B };
  const hare = { ...B, paw: 'runner', leg: .88, shin: 1, claws: undefined, clawsOut: undefined, pawSize: undefined, seg: [27, 26, 22, 21].map(n => n * tall), hock: [-13, -8] };
  return { ...g, bodyData: { ...(legs === 'A' ? B : hare), hindLeg: { paw: 'runner', leg: 1.02, shin: 1, hock: hare.hock, seg: hare.seg, flick: 1.8, kick: 1.28 }, hindX: B.hip[0] + 6, apart: 16 },
    look: { ...g.look, pose: p => { const calm = ([x, y, a = 0], up) => { const q = a > 0 ? clampTo((a - .7) / .25, 0, 1) : 1, k = v => q + (1 - q) / v; return [x * k(1.28), y * k(up), a * k(1.8)]; }; return { rear: calm(p.rear, 1), rearFar: calm(p.rearFar, .66) }; } } }; // only a real kick throws the long foot out behind the leg; in a leap it hangs as it did
};
// Coats of the crosses that wear one skin from nose to tail.
const NET = 120, net = new Int8Array(NET * NET); // thick skin cracked into small plates, as an elephant's is: 0 plate, 1 crease, 2 the lit lip beside it; it repeats every 120 dots
{ const cw = 10, ch = 8, nx = NET / cw, ny = NET / ch, near = (x, y) => { const c = Math.floor(x / cw), r = Math.floor(y / ch), all = []; for (let j = r - 1; j <= r + 1; j++) for (let i = c - 1; i <= c + 1; i++) { const id = ((i + nx) % nx) * 31 + ((j + ny) % ny) * 57; all.push([Math.hypot((i + .15 + chance(id) * .7) * cw - x, ((j + .15 + chance(id + 9) * .7) * ch - y) * 1.2), id]); } all.sort((a, b) => a[0] - b[0]); return all; };
  for (let y = 0; y < NET; y++) for (let x = 0; x < NET; x++) { const [[a, p], [b, q]] = near(x + .5, y + .5); if (b - a < 1.15 && chance(p + q) < .74) net[y * NET + x] = 1; }
  for (let y = 0; y < NET; y++) for (let x = 0; x < NET; x++) if (!net[y * NET + x] && net[((y + NET - 1) % NET) * NET + x] === 1 && chance(x * 3 + y * 7) < .3) net[y * NET + x] = 2; }
const swept = (a, along, wide) => { const k = Math.floor(a), f = a - k; return f < wide * (.25 + .75 * Math.abs(Math.sin(along + k * 1.9))); }; // one of a row of stripes, thick in the middle and running out to a point
Object.assign(MARKS, {
  craggy: (x, y, v) => { const q = net[(((y % NET) + NET) % NET) * NET + ((x % NET) + NET) % NET]; return q === 1 ? Math.max(1, v - 1) : q === 2 ? Math.min(4, v + 1) : v; },
  // Hippo skin under a gorilla's hair, worn thin: the same short hairs everywhere, and a fold here and there.
  thinHair: (x, y, v) => { const lane = Math.floor(x + y * .35), k = chance(lane * 13 + Math.floor((y + chance(lane) * 20) / 4) * 7), fold = (y + Math.sin(x * .3) * 1.4 + 60) / 9, row = Math.floor(fold); return k < .11 || fold - row < .12 && chance(row * 5 + Math.floor((x + row * 7) / 9)) < .3 ? Math.max(1, v - 1) : k > .94 ? Math.min(4, v + 1) : v; },
  // Between a tiger's and a zebra's: they lean back over the rump and forward at the shoulder, and curl away as they go round the barrel.
  glowBody: (x, y, v, t, n) => (MARKS.tiger(x, y, 9, t, n) ? v : 5),
  glowNeck: (x, y, v, t, n) => (t > .86 || MARKS.tiger(x, y, 9, t, n) ? v : 5),
  glowHind: (x, y, v, t, n) => ((t < .34 ? MARKS.tigerThigh(x, y, 9, Math.min(t, .29), n) : MARKS.zebraLeg(x, y, 9, t, n)) ? v : 5), // the hip still belongs to the tiger, the leg below it to the zebra
  glowLeg: (x, y, v, t, n) => ((t < .26 ? MARKS.tiger(x, y, 9, t, n) : MARKS.zebraLeg(x, y, 9, t, n)) ? v : 5),
  inkSpots: (x, y, v, t, n) => { const C = 8, U = Math.floor(x / C), V = Math.floor((y + (U % 2) * C / 2) / C), a = chance(U * 7 + V * 13), dx = x + .5 - (U + .5) * C - (a - .5) * 3, dy = y + .5 - (V + .5) * C + (U % 2) * C / 2 - (a * 17 % 1 - .5) * 3; return n > -.95 && n < .92 && dx * dx * .8 + dy * dy * 1.2 < 5.6 + a * 3 ? 1 : v; }, // a snow leopard's neck: solid spots, bigger than on the flank
  // A snow leopard's: every so often one of the smudges is a large one, open in the middle, its ring broken in two or three places.
  snowRings: (x, y, v, t, n) => { const C = 7, U = Math.floor(x / C), V = Math.floor((y + (U % 2) * C / 2) / C), k = Math.sin(U * 127.1 + V * 311.7) * 43758.5, a = k - Math.floor(k), sx = (U + .5) * C + (a - .5) * 3.6, sy = (V + .5) * C - (U % 2) * C / 2 + (a * 17 % 1 - .5) * 3.6; let near = false; // sx, sy: the small spot of this place
    for (let u = U - 2; u <= U + 2; u++) if (u % 2 === 0) for (let w = V - 2; w <= V + 2; w++) if ((w + u / 2) % 2 === 0) { const q = chance(u * 7 + w * 31), X = (u + .5) * C + (q - .5) * 3, Y = (w + .5) * C + (q * 7 % 1 - .5) * 3, r = 3.7 + q * .8, dx = (x + .5 - X) * .9, dy = (y + .5 - Y) * 1.1, d = Math.hypot(dx, dy); if (d <= r && n > -.95 && n < .85) return d < r - 1.5 ? Math.max(2, v - 1) : Math.sin(Math.atan2(dy, dx) * 2 + q * 40) > -.82 ? 1 : v; near ||= Math.hypot(sx - X, sy - Y) < r + 2.4; }
    return near ? v : MARKS.smudges(x, y, v, t, n); },
  snowThigh: (x, y, v, t, n) => (t < .3 ? MARKS.snowRings : MARKS.smudges)(x, y, v, t, n),
  dappleTail: (x, y, v, t) => { if (t < .36 + ((x * 3 + y) % 5) * .02) return MARKS.dapple(x, y, v, .5, 0); const lane = Math.floor(x + Math.sin(y * .13) * 1.6), k = chance(lane * 11 + Math.floor((y + chance(lane) * 30) / 13)); return Math.max(0, Math.min(v, 2) - (k < .42 ? 1 : 0) + (k > .88 ? 1 : 0)); }, // a giraffe's root with a horse's long hair below
});
// Change the shade of what is already drawn inside a shape on the head or the jaw. `shade` gets the place on the head, so whatever it draws moves with it.
const reshade = ({ out, blank, poly, zx, zy }, P, to, coat, size, shade) => {
  const T = poly(blank(), P.map(to), 1), R = out.ramp(coat), X = P.map(v => v[0]), Y = P.map(v => v[1]), step = .45 / size, was = out.t.slice();
  for (let v = Math.min(...Y); v <= Math.max(...Y); v += step) for (let u = Math.min(...X); u <= Math.max(...X); u += step) { const [x, y] = to([u, v]), i = Math.round(zy(y)) * W + Math.round(zx(x)); if (T[i] !== 1) continue; T[i] = 0; if (out.r[i] === R && was[i] > 0) out.t[i] = shade(u * size, v * size, was[i]); }
};
const combed = (u, v, t) => { const lane = Math.floor(v + u * .25), k = chance(lane * 7 + Math.floor((u + chance(lane) * 9) / 3.2) * 3); return k < .13 ? Math.max(1, t - 1) : k > .93 ? Math.min(4, t + 1) : t; };

// A giraffe on guard, whether it chose to or a blow is coming: down on bent hind legs, front feet planted far out ahead, neck lowered and chin in. It goes by the shape of the two guard poses, feet apart or head drawn back and down; tall: how long its legs are.
const crouched = (p, tall) => {
  const up = v => clampTo(v, 0, 1), still = p.wince || p.dead || p.turned || Math.min(p.paw[1], p.far[1], p.rear[1], p.rearFar[1]) < -3 ? 0 : up(p.dy / 9), w = still * Math.max(up(-p.paw[0] / 5) * up(p.far[0] / 7) * up(-p.rear[0] / 8), up((-p.hx - 5) / 2) * up(p.hx + 9) * up(p.hy - 6)); if (!w) return {};
  const to = (a, b) => a + (b - a) * w, foot = (q, x) => [to(q[0], x * tall), q[1], q[2]];
  return { dy: to(p.dy, 24 * tall), tilt: to(p.tilt, .05), head: to(p.head, .45), hx: to(p.hx, -4), hy: to(p.hy, 0), paw: foot(p.paw, 24), far: foot(p.far, 42), rear: foot(p.rear, 4), rearFar: foot(p.rearFar, 16) };
};

export const LOOKS = {
  // Moon-silver, a crescent on the shoulder, and eyes that do not match: blue facing right, gold facing left.
  dogwolf: g => ({ ...recoat(g, 'moon'), saddle: 1, headData: wolfish(g), get iris() { return this.flipped ? ['#ffcf4a', '#c98a1e'] : ['#7fd4ff', '#2f86d0']; },
    look: {
      head: ({ out, tube, h, zx, zy, D }) => { if (!D.earShape) return; const P = D.earShape[0], S = [...P, P[0]].map(([x, y]) => [...h([x, y]), .75]); out.stamp(tube(S, { hatch: 0, mark: () => 1 }), 'moon', { line: false }); },
      body: ({ out, poly, blank, b, B }) => { const [x, y, r] = [B.mid[0] + 4, B.mid[1] - 1, B.mid[2]], n = Math.min(8, r * .62), P = []; loop(13, i => { const a = -1.9 + i / 12 * 3.8; P.push(b(x - 4 + Math.cos(a + Math.PI) * n, y - 1 + Math.sin(a + Math.PI) * n)); }); loop(13, i => { const a = 1.9 - i / 12 * 3.8; P.push(b(x - 4 + n * .55 + Math.cos(a + Math.PI) * n * .82, y - 1 + Math.sin(a + Math.PI) * n * .82)); }); out.stamp(poly(blank(), P, 5), 'moon', { line: false }); },
      paint: ({ back, put, hex, tick }) => loop(5, i => { const t = (tick * .05 + i * .2) % 1, [x, y] = back(.1 + chance(i + Math.floor(tick * .05 + i * .2) * 7) * .85), c = hex('#ffffff'); if (t > .35) return; const s = t > .1 && t < .25 ? 2 : 1; loop(s * 2 + 1, k => { put(x + k - s, y + 5, c); put(x, y + 5 + k - s, c); }); }),
    } }),
  // Half porcupine, half skunk: a full coat of banded quills with wet green points, a crest of them from brow to shoulder and more in the tail; a skunk's stripe down the face and along the flank, in a cloud nobody wants to stand in.
  stink: g => ({ ...recoat(g, 'stinkfur'), darkLid: g.head === 'skunk' && '#f2e6cc', legMark: 'dark', tailScale: (g.tailScale || 1) * .78, bodyData: { ...(g.bodyData || BODY[g.body]), quills: 'reekquill' }, headData: g.head === 'skunk' ? muzzled(g) : g.headData, look: {
    cut: k => { const L = k.tailLine; if (!L || (g.tailGene || g).tail !== 'plume') return; const S = k.spline(L, 12), n = S.length - 1, all = []; for (let i = 0; i < 13; i++) { const at = Math.round(n * (.2 + i * .06)), [x, y, r] = S[at], [x0, y0] = S[Math.max(0, at - 6)], a = Math.atan2(y - y0, x - x0) - .62 + i * .012, side = a - 1; all.push([[x + Math.cos(side) * r * .5, y + Math.sin(side) * r * .5], a, 13 + i * 3 % 5]); } wetQuills(k, all); },
    body: ({ out, tube, b, B }) => { const low = ([, y, r]) => y + Math.min(16.5 - r, r * .6), [H, M, C] = [B.hip, B.mid, B.chest]; out.stamp(tube([[H[0] - 9, low(H) - 3, .4], [H[0] + 4, low(H), 1.5], [M[0], low(M), 2.4], [C[0] - 3, low(C) - 1, 1.7], [C[0] + 9, low(C) - 5, .4]].map(([x, y, w]) => [...b(x, y), w]), { hatch: 0, add: 2 }), 'stinkfur', { line: false }); }, // the skunk's stripe, just under the last quills
    nape: k => { const q = sizeOf(g); wetQuills(k, [[-13, -1, 15, -2.75], [-11, -4, 18, -2.6], [-8.5, -6.5, 19, -2.42], [-5.5, -8, 18, -2.25], [-2, -9, 15, -2.05], [1.5, -9, 11, -1.9]].map(([x, y, l, a]) => { const root = k.h([x * q, y * q]), tip = k.h([(x + Math.cos(a)) * q, (y + Math.sin(a)) * q]); return [root, Math.atan2(tip[1] - root[1], tip[0] - root[0]), l * q]; })); }, // from the head itself, so they turn with it
    paint: k => { gas(k, 9, ['#c8ec5e', '#9acb36', '#699a22']); drift({ ...k, back: t => { const [x, y, r] = k.back(t); return [x - 8, y - 34, r]; } }, 26, ['#efffaa', '#c8ec5e', '#9acb36', '#699a22'], { rise: 40, from: 0, span: .9, wide: 10, big: 2 }); },
  } }),
  // It has already left: two fading copies and the wind behind it.
  blur: (raw, legs = 'A', g = sprinter(raw, legs)) => ({ ...g, look: { ...g.look, paint: ({ px, hex, tick }) => {
    const H = px.length / 4 / W, own = px.slice(), inks = [hex('#bfe9ff'), hex('#6fb6e8')];
    for (const [k, dx] of [[1, 34], [0, 18]]) for (let y = 0; y < H; y++) for (let x = 0; x < W - dx; x++) { const i = (y * W + x) * 4, j = (y * W + x + dx) * 4; if (!own[j + 3] || own[i + 3] || px[i + 3] && !k || (x + y * 2 + tick) % (k ? 4 : 3) === 0 || k && y % 2) continue; const c = inks[k]; px[i] = c[0]; px[i + 1] = c[1]; px[i + 2] = c[2]; px[i + 3] = k ? 130 : 190; }
    loop(9, n => { const y = GY + OY - 115 + Math.floor(chance(n) * 104), x = GX + OX - 38 - ((tick * 9 + chance(n + 9) * 120) % 78), len = 14 + chance(n + 4) * 22; loop(Math.floor(len), q => { const i = (y * W + Math.floor(x + q)) * 4; if (px[i + 3]) return; px[i] = 235; px[i + 1] = 248; px[i + 2] = 255; px[i + 3] = 210; }); });
  } } }),
  blurB: raw => LOOKS.blur(raw, 'B'),
  blurC: raw => LOOKS.blur(raw, 'C'),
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
  phantom: g => { const D = g.headData, cat = g.head === 'tiger', { tailGene, ...rest } = recoat(g, 'voidglow'); return { ...rest, headCoat: 'void', face: 'void', pawCoat: 'void', mark: 'glowBody', neckMark: 'glowNeck', legMark: 'glowLeg', hindMark: 'glowHind', headData: { ...D, coat: 'fur', headMark: [], whiskers: undefined, comb: undefined, ...(cat ? {} : { tucked: 1, shut: 3.4 }) }, iris: ['#ffffff', '#9ff6ff'], tailGene: { ...tailGene, tailMark: 'glowTail', mane: tailGene.mane && 'void' }, mane: g.mane && 'void', look: {
    nape: bristling,
    limb: ({ out, poly, blank, B }, { foot: [x, y], far, spin = 0 }) => { // hair of the leg grows down over the top of the hoof
      if (B.paw !== 'hoof') return; const T = blank(), w = Math.max(2, 3.1 * B.leg * B.shin - .5), c = Math.cos(spin), s = Math.sin(spin); loop(4, i => { const u = -w + i * w / 2, n = [2.6, 1.4, 2.2, 1.2][i]; poly(T, [[u, -7.6], [u + w * .6, -7.6], [u + w * .3, -5.4 + n]].map(([a, d]) => [x + a * c - d * s, y + a * s + d * c]), i % 2 ? 3 : 2); }); out.stamp(T, 'void', { line: false, far }); },
    head: kit => { const { out, poly, blank, h, tooth, D: E, g: { head } } = kit;
      reshade(kit, E.shape, h, 'void', g.size || 1, (u, v, t) => (Math.hypot(u - E.eye[0] * (g.size || 1), v - E.eye[1] * (g.size || 1)) < 5 ? t : combed(u, v, t)));
      if (cat) { // its own stripes: thin, curved round the cheek and the brow, open towards the neck
        const q = .8 * sizeOf(g); for (const P of [[[-4, -13.6, .3], [-2, -11, 1], [1, -8, .2]], [[1.6, -14, .3], [3, -11.6, .9], [4.6, -9.4, .2]], [[-11.4, -7.4, 1], [-7, -6.8, 1], [-3, -3.4, .2]], [[-13, -1.6, 1.1], [-8, -1.6, 1], [-4.4, 1.6, .2]], [[-12.6, 5.4, 1], [-8.4, 5.2, .9], [-5.4, 8.6, .2]]]) out.stamp(kit.tube(P.map(([x, y, r]) => [...h([x * q, y * q]), r * q]), { hatch: 0, mark: () => 5 }), 'voidglow', { line: false });
        return;
      }
      if (head === 'zebra' && !D.ajar) for (const [dx, n] of [[0, 8], [-4.5, 6]]) tooth(h, E.fangs[0][0] + dx, E.lipY - 1, n, 3);
      const T = blank(); const N = blank(), end = 15 * sizeOf(g); for (const [, P] of D.headMark || []) poly(P.every(([x]) => x > end) ? N : T, P.map(h), P.every(([x]) => x > end) ? 1 : 5); out.stamp(N, 'void', { line: false }); out.stamp(T, 'voidglow', { line: false }); // its own stripes, lit
    },
    paint: ({ px, hex, tick }) => {
      const lit = hex('#c9f6ff'), low = hex('#6fc4ec'), brown = hex('#6b4a3a'), night = hex('#120c2c'); for (let i = 0; i < px.length; i += 4) if (px[i + 3] && px[i] === brown[0] && px[i + 1] === brown[1] && px[i + 2] === brown[2]) { px[i] = night[0]; px[i + 1] = night[1]; px[i + 2] = night[2]; } // the whiskers' shadow is night, not a tiger's brown
      const on = new Uint8Array(px.length / 4 + W); for (let i = 0; i < px.length; i += 4) if (px[i + 3] && px[i] === lit[0] && px[i + 1] === lit[1] && px[i + 2] === lit[2]) on[i / 4] = 1;
      const core = i => { const far = d => { let n = 0; while (n < 9 && on[i + d * (n + 1)]) n++; return n; }, [l, r, u, w] = [-1, 1, -W, W].map(far), [a, n] = l + r <= u + w ? [l, l + r + 1] : [u, u + w + 1]; return n > 2 ? a > 0 && a < n - 1 : n === 2 ? a === 0 : Math.min(l + r, u + w) === 0 && (l && r || u && w); }; // the middle of a stripe stays white everywhere, and only its edges and its ends dim
      for (let i = 0; i < px.length; i += 4) if (on[i / 4] && !core(i / 4) && Math.sin((i / 4 % W - OX) * .05 - tick * .12) < .35) { px[i] = low[0]; px[i + 1] = low[1]; px[i + 2] = low[2]; } // the light runs along them
    } } }; },
  // Nothing bothers it. There is an orange on its head. It always stands on a capybara's legs, with a camel's tail.
  zen: (raw, own = hybrid({ head: raw.head, body: raw.body, legs: 'camel', tail: 'camel' }, 0), g = { ...own, headData: own.headData || HEAD[own.head] }) => ({ ...g, bodyData: { ...(g.bodyData || BODY[g.body]), paw: BODY.capybara.paw, blunt: 1 }, headData: { ...thinner(g.head === 'capybara' ? { ...g.headData, planes: g.headData.planes.slice(0, -1) } : g.headData, .82, .8), at: [g.headData.at[0] + (g.head === 'capybara' ? 23 : 0), g.headData.at[1] - (g.head === 'capybara' ? 6 : 0)], eyeMap: 'content', bow: g.head === 'capybara' ? [-5, 5.5] : g.headData.bow, bare: g.head === 'capybara' ? 1 : g.headData.bare }, iris: ['#8f6238', '#64402a'], look: {
    pose: p => ({ ...p, head: p.head * .55, jaw: g.head === 'capybara' ? Math.min(.44, p.jaw) : p.jaw * .7, brow: 0, glare: 0 }), // whatever happens, it hardly stirs: head up, eyes half shut; only pain squeezes them
    body: ({ out, poly, blank, back, b, B }) => { for (const [dx, , r] of B.humps || []) { const T = blank(), x0 = b(B.mid[0] + dx, 0)[0]; loop(41, i => { const [x, y] = back(i / 40), up = 2.4 * (1 - ((x - x0) / r / 1.45) ** 2); if (up > 0) poly(T, [[x - 1.6, y - up], [x + 1.6, y - up], [x + 1, y + 3 + i % 3], [x - 1, y + 3 + i % 3]], 4); }); const [hx, hy, hr] = B.hip; if (dx < 0) loop(12, i => { const q = i * .1, [x, y] = b(hx - Math.sin(q) * hr, hy - Math.cos(q) * hr); poly(T, [[x - .6, y - .8], [x + 1.6, y - .8], [x + 1.6, y + 3], [x - .2, y + 3]], 4); }); out.stamp(T, 'camel', { line: false }); } }, // the humps grow out of the back, with no seam
    head: ({ out, tube, poly, blank, h, j, p, g: { head, headCoat, coat }, D }) => {
      if (head === 'capybara' && p.jaw > .1) calmMouth({ out, poly, blank, h, j, p, D }, D.flat[0] / 25, headCoat || coat);
      const high = Math.min(...D.shape.map(v => v[1])), top = D.shape.filter(v => v[1] < high + 3), [x, y] = [top.reduce((a, v) => a + v[0], 0) / top.length + 1, high + 1];
      const [X, Y] = h([x, y]); out.stamp(tube([[X, Y - 6, 7.4], [X + .2, Y - 6, 7.4]], { hatch: 0 }), 'orange'); out.stamp(poly(blank(), [[X + 1, Y - 12], [X + 5, Y - 16], [X + 10, Y - 15], [X + 6, Y - 12]], 3), 'leaf'); out.stamp(poly(blank(), [[X - 1, Y - 15], [X + 1, Y - 15], [X + 1, Y - 12], [X - 1, Y - 12]], 1), 'rust', { line: false });
    },
  } }),
  // An armadillo the size of a mammoth: scales over every part of it, and a mammoth's tusks in its mouth.
  fortress: raw0 => { // always the mammoth's body and legs, whoever gave them: nothing smaller could carry it
    const own = hybrid({ head: raw0.head, body: 'mammoth', legs: 'mammoth', tail: (raw0.tailGene || raw0).body }), raw = { ...own, headData: own.headData || HEAD[own.head] };
    const g = oneCoat(recoat(raw, 'armadillo'), 'armadillo', null), D = g.headData, small = raw.head === 'armadillo', q = small ? 1.12 : 1, big = small ? resizeHead(D, q) : D, k = sizeOf(raw) * q, B = g.bodyData || BODY[g.body], R = B.mid[2], leg = { R: 11 * B.leg ** .5, wide: R * .42, kind: 'scute' };
    const ivory = [[13, 5, 3], [17, 15, 3.1], [27, 20, 2.7], [37, 14, 1.8], [39.5, 5, .6]].map(P => P.map(n => n * k)), hose = [[15, 2.6, 5], [23.5, 5.6, 4.8], [29.5, 16, 4.2], [29.5, 28, 3.5], [35, 37, 2.7]].map(P => P.map(n => n * k));
    const bare = ({ out }, i) => out.t[i] > 0 && !['bone', 'rim', 'mouth'].includes(out.ramps[out.r[i]]);
    return { ...g, tufts: undefined, skirt: undefined, shag: undefined, mane: undefined, drape: undefined, scaled: 1, bodyData: { ...B, fur: 0, neckFur: 0, shell: undefined }, size: BEAST_SIZE,
      headData: { ...big, coat: 'hide', crown: undefined, nod: D.nod || [.14, .45, .7, 8], at: [D.at[0] + (small ? 11 : 0), D.at[1] - (small ? 9 : 0)], ...(small && { trunk: hose, nose: [], tusks: [ivory], farTusks: [[[18, -1, 2.7], [27, 3.4, 2.8], [36, 3.6, 2.3], [43, -2, 1.5], [45, -9.6, .5]].map(P => P.map(n => n * k))], underLip: 1 }) }, look: {
      cut: kit => { if (kit.tailLine) { const S = kit.spline(kit.tailLine, 12), r = Math.max(...S.map(v => v[2])); armour(kit, S, { R: r, wide: r * 1.6, tip: [1, 0], kind: 'band' }); } },
      limb: (kit, { top, bend, low, foot, far, front }) => { const l = B.leg, was = far && kit.out.t.slice(), deep = i => far && [0, -1, 1, -W, W].every(o => was[i + o] === 0), r = (front ? 8.5 : 11) * l ** .5; armour(kit, kit.spline([[...top, r], [...bend, (front ? 5 : 6.6) * l], [...low, 3.3 * l * (B.shin || 1)], [foot[0] + 1, foot[1] - 3, 4.4 * l]], 12), { ...leg, tip: [1, 0], dark: far ? 1 : 0, cap: far ? 3 : 5, allow: (X, Y, i) => kit.out.legs[i] && (bare(kit, i) || deep(i)) }); },
      body: kit => { // the back and the neck are one coat, from the rump into the skull
        const { b, p, D, out } = kit; if (kit.B.ball) return; const A = kit.nape(), a = p.head + p.tilt, rear = Math.min(...D.shape.map(v => v[0])), N = [A[0] + rear * .1 * Math.cos(a) * p.turn, A[1] + rear * .1 * Math.sin(a)], C = b(B.chest[0], B.chest[1]), M = b(...B.mid), r = D.neck[1] + 3, way = Math.atan2(C[1] - M[1], C[0] - M[0]), to = Math.atan2(N[1] - C[1], N[0] - C[0]), turn = way + (to - way) * .4, long = Math.hypot(N[0] - C[0], N[1] - C[1]), E = [C[0] + Math.cos(turn) * long, C[1] + Math.sin(turn) * long]; // half the bend of the neck, so the rows stay whole where it turns
        armour(kit, kit.spline([[...b(...B.hip), B.hip[2]], [...M, R], [...C, B.chest[2]], [(C[0] + E[0]) / 2, (C[1] + E[1]) / 2, (B.chest[2] + r) / 2], [...E, r]].map(v => v.slice(-3)), 12), { R, wide: R * .5, tip: [-.6, .8], reach: 1.9, kind: (u, { long: L }) => { const a = u / L; return a > .3 && a < .56 || a > .84 ? 'band' : 'scute'; }, allow: (X, Y, i) => !out.legs[i] && bare(kit, i) });
      },
      nape: kit => { if (small) { const { out, tube, h } = kit; out.rim = true; out.stamp(tube(ivory.map(([x, y, r]) => { const [X, Y] = h([x + 5 * k, y - .4 * k + (x < 13 * k ? 2.4 * k : 0)]); return [X, Math.min(Y, GY - r - 1), r * .85]; }), { hatch: 0, add: 1 }), 'bone', { far: 1 }); out.rim = false; } }, // the far tusk, behind the jaw
      head: kit => {
        const { h, D, out, p, poly, blank, zx, zy } = kit; if (kit.B.ball) { const q = kit.B.ball, S = [-2, 0, 2].map(x => [...kit.b(x, -44), q]); out.t.fill(-1); out.stamp(kit.tube(S, { hatch: 0 }), g.coat); armour(kit, S, { R: q, wide: R * .5, tip: [-.6, .8], reach: 1.02 }); return; } // rolled up, nothing sticks out
        const X = D.shape.map(v => v[0]), rear = Math.min(...X), long = Math.max(...X) - rear, ears = blank(), [ex, ey] = h(D.eye), clear = 2.1 * k; if (D.earShape) { for (const gap of D.earOver ? [0] : [0, D.earGap ?? 7]) poly(ears, D.earShape[0].map(([x, y]) => h([x + gap, y])), 3); if (!D.earOver) poly(ears, D.shape.map(h), -1); } // ears stay bare skin, and the skull has scales right up to them
        const mid = x => { const Y = D.shape.flatMap(([x0, y0], i) => { const [x1, y1] = D.shape[(i + 1) % D.shape.length]; return (x0 <= x) === (x1 <= x) ? [] : [y0 + (x - x0) / (x1 - x0) * (y1 - y0)]; }); return [(Math.min(...Y) + Math.max(...Y)) / 2, (Math.max(...Y) - Math.min(...Y)) / 2]; };
        const S = [-.15, .14, .35, .6, .8, .95].map(u => { const x = rear + long * u, [y, r] = mid(rear + long * Math.max(.14, u)); return [...h([x, y]), Math.max(3 * k, r)]; }), eye = (X, Y) => Math.hypot(X - zx(ex), Y - zy(ey)) > clear * (zy(1) - zy(0));
        const own = i => bare(kit, i) && ears[i] < 0 && !out.legs[i], J = D.jaw.p, chin = poly(blank(), J.map(kit.j), 3), [x0, x1, y0, y1] = [0, 1].flatMap(c => [Math.min(...J.map(v => v[c])), Math.max(...J.map(v => v[c]))]);
        armour(kit, kit.spline([0, .5, 1].map(u => [...kit.j([x0 + (x1 - x0) * u, (y0 + y1) / 2]), (y1 - y0) * (.62 - .12 * u)]), 10), { R: (y1 - y0) * .6, wide: R * .2, tip: [-1, 0], kind: 'scute', allow: (X, Y, i) => !small && own(i) && chin[i] >= 0 }); // the lower jaw
        if (small) out.stamp(kit.tube([[12, 3, 2.4], [13.2, 5.6, 3.6], [13.8, 7.6, 3.7]].map(([x, y, r]) => kit.a3(h([x * k, y * k]), r * k)), { mark: (x, y, v, t) => (t > .97 ? Math.max(1, v - 1) : Math.min(4, v)) }), g.coat, { join: (i, X, Y) => { const [ax, ay] = h([12.4 * k, 6 * k]); return out.t[i] >= 0 && Y < zy(ay) ? 1 : 0; } }); // the lip swells round the root of the tusk and ends in a fold
        armour(kit, kit.spline(S, 10), { R: S[0][2], wide: R * .33, tip: [-.8, .6], kind: 'scute', low: small ? .1 : 9, start: 0, reach: 1.15, allow: (X, Y, i) => own(i) && (eye(X, Y) || (out.t[i] = 2, false)) });
        if (D.trunk) { const T = kit.spline(trunkOf(D, p).map(([x, y, r]) => [...h([x, y]), r]), 10); armour(kit, T, { R: T[0][2], wide: R * .3, tip: [1, 0], kind: 'band', start: .2, reach: 1.02, allow: (X, Y, i) => own(i) }); }
      },
    } }; },
  // Fangs of blue ice, and a coat that is half smoke.
  ghost: g => ({ ...recoat(g, 'smoke'), mark: 'snowRings', neckMark: 'inkSpots', legMark: 'smudges', hindMark: 'snowThigh', iris: ['#d8fbff', '#58c4f0'], headData: { ...thinner(g.headData, .84, .78), tusks: undefined, farTusks: undefined, underLip: 1 }, look: {
    head: ({ out, tube, h, a3, D }) => { // two sabers of ice, one clearly in front, both out from under the lip
      const s = span(D), x = D.fangs[0][0] - 2 * s, y = D.lipY - 2, saber = (dx, dy, w, far) => { out.rim = true; out.stamp(tube([[x + dx, y + dy, 2.9 * w], [x + dx + 1, y + dy + 10 * s, 2.7 * w], [x + dx - 1, y + dy + 19 * s, 1.9 * w], [x + dx - 5 * s, y + dy + 27 * s, .5]].map(([X, Y, r]) => { const q = h([X, Y]); return [q[0], Math.min(q[1], GY - 2), r]; }), { hatch: 0, add: far ? 0 : 1 }), 'ice', { far }); out.rim = false; };
      saber(5.5 * s, -1, .8, 1); saber(0, 0, 1, 0);
      out.stamp(tube([a3(h([x - 4 * s, y - 1]), 2.6 * s), a3(h([x + 8 * s, y - 2.4]), 2.6 * s)], { hatch: 0, add: 1 }), 'smoke', { line: false }); // the lip they grow from
    },
    paint: k => { const { px, tick } = k, H = px.length / 4 / W; for (let y = Math.max(0, GY + OY - 44); y < H; y++) for (let x = 0; x < W; x++) { const i = (y * W + x) * 4; if (px[i + 3]) px[i + 3] = Math.max(90, 255 - (y - GY - OY + 44) * 5) * ((x + y * 2 + (tick >> 1)) % 5 ? 1 : .6); } drift(k, 16, ['#ffffff', '#cfe0ec', '#9fb6cc'], { rise: 26, wide: 10, big: 1 }); },
  } }),
  // It wears what it has eaten: a hell pig's great head on a hyena, one spotted coat from nose to tail, and a lower jaw of bare bone.
  bone: raw => { const g = oneCoat(raw, blend('hyena', 'daeodon', .4), 'hyena', 'boneLeg'), D = g.headData, low = D.lipY + 3, lift = P => P.map(([x, y]) => [x, x > 0 && y > low ? low + (y - low) * .3 : y]); // no jowls: the bone takes their place
    return { ...g, crest: 'hyenaMane', mane: undefined, iris: ['#ff4a2a', '#b3141c'], headData: { ...D, coat: 'fur', bare: 1, tucked: 1, eyeMap: 'rage', shape: lift(D.shape), planes: D.planes.map(([t, P]) => [t, lift(P)]), jaw: { ...D.jaw, p: D.jaw.p.map(([x, y]) => [x * .9, D.jaw.teeth[0][0] * .1 + Math.max(0, y) * .3]) } }, look: {
      body: ({ out, poly, blank, back, g: { coat } }) => { loop(3, i => { const [x, y] = back(.05 + i * .13), n = 7 + i; out.stamp(poly(poly(blank(), [[x - 3.4, y + 2.4], [x - 4, y - n], [x - 2.4, y - n], [x + 3.4, y + 2.4]], 4), [[x + .6, y + 2.4], [x - 1.4, y - n * .5], [x + 3.4, y + 2.4]], 3), 'darkbone', { line: false });
        out.stamp(poly(poly(blank(), [[x - 5.2, y + 3.6], [x - 4.4, y + .6], [x - 2.6, y - .6], [x - .6, y + .8], [x + 1.6, y - .4], [x + 4.2, y + 1.4], [x + 5, y + 3.6]], 1), [[x - 3.8, y + 3], [x - 3, y + 1], [x - .4, y + 1.8], [x + 3.2, y + 2.2], [x + 3.4, y + 3]], 2), 'mouth', { line: false }); // torn skin round its foot
        out.stamp([-5, -2.2, .6, 3.2].reduce((T, d, q) => poly(T, [[x + d - .4, y + 5.4], [x + d - 1.6, y + 1.4 + (q * 7 + i) % 3 * .6], [x + d + 2.4, y + 5.4]], 2 + (q + i) % 2), blank()), coat, { line: false }); }); }, // and fur over it
      head: boneJaw,
    } }; },
  // Half bull, half giant ape: fists in front, hooves behind, a horn on each side and a ring through its nose.
  minotaur: raw => { const base = hybrid({ head: raw.head, body: raw.body, legs: 'gigantopithecus', tail: 'bull' }) || raw, g0 = { ...base, headData: base.headData || HEAD[base.head] }, g = oneCoat(g0, blend('giganto', 'bull', .5)), B = g.bodyData || BODY[g.body], ape = raw.body === 'gigantopithecus', bull = raw.head === 'bull', D0 = bull ? resizeHead(g.headData, 1.25) : g.headData, k = D0.shape[0][0] / HEAD[raw.head].shape[0][0], s = L => L.map(([t, P]) => [t, P.map(([x, y]) => [x * k, y * k])]), p = P => s([[0, P]])[0][1];
    const D = !bull ? D0 : { ...D0, skin: D0.skin && [blend(D0.skin[0], g.coat, .3), ...D0.skin.slice(1)] };
    const [near, far] = bullRoots(D, k), horns = bullHorns(D, k), hole = bull ? [24.8 * k, 4.6 * k] : [20.6 * k, 3.8 * k], tip = (H) => [H.at(-1).slice(0, 2)];
    return { ...withHind({ ...g, pawCoat: 'gigantoFace', beard: undefined, mane: g.coat, bodyData: ape ? { ...B, hip: [-31, -51, 17.5], mid: [-6, -53.5, 20.5], chest: [19, -60, 24.5], foreX: 25, seg: [B.seg[0], B.seg[1], 25, 24.5], fur: 1.8 } : B }, 'bull'), hindCoat: g.coat, iris: ['#ffb02e', '#e0431c'], headData: { ...D, coat: 'strands', headMark: bull ? D.headMark : [], horns, palm: undefined, crown: undefined, tips: { near: tip(horns[0].tubes[0]), far: tip(horns[0].farTubes[0]) } }, look: {
      pose: p => { const q = clampTo((p.far[0] - 12) / 20, 0, 1) * clampTo(-p.paw[1] / 12, 0, 1); return q ? { paw: [p.paw[0] + 20 * q, p.paw[1] + 5 * q, p.paw[2]] } : {}; }, // both arms reach out for a grab, instead of one folding under the chin
      ear: ({ out, poly, blank, h }, ox, off) => { // one ear, hanging back under the near horn; the skull hides the other
        if (off) return; const [ex, ey] = bull ? [-5, -1] : [-9, 0], at = P => P.map(([x, y]) => h([(ex + x) * k, (ey + y) * k])), T = blank();
        out.stamp(poly(blank(), at([[-1, 3], [-9, 6], [-17, 8], [-10, 9], [-2, 6]]), 1), g.coat, { line: false }); // its shadow on the neck
        poly(T, at([[1, -3], [-6, -5], [-13, -3], [-19, 5], [-13, 6.4], [-6, 5], [1, 2.4]]), 3); poly(T, at([[1, -3], [-6, -5], [-13, -3], [-19, 5], [-12, -.6], [-5, -2.4]]), 4); poly(T, at([[-3, -.6], [-8, -1.4], [-12, .4], [-16, 4.4], [-11, 4.4], [-5, 2.6]]), 1); poly(T, at([[-6, 1], [-11, 2], [-14, 4], [-10, 3.6]]), 2); poly(T, at([[-6, -5], [-13, -3], [-19, 5], [-13.4, -1.9], [-6, -4]]), 2);
        out.stamp(T, g.coat, { line: false }); out.stamp(poly(blank(), at([[-19, 5], [-13, 6.4], [-6, 5], [1, 2.4], [-6, 5.8], [-13, 7.4], [-20, 5.4]]), 0), g.coat, { line: false }); out.stamp(poly(poly(blank(), at([[2, -4], [-3, -2.6], [2, -1]]), 4), at([[2, -1.4], [-4, 1], [2, 3]]), 3), g.coat, { line: false });
      },
      nape: kit => noseRing(kit, hole, k, 1),
      head: kit => {
        const { out, poly, blank, h, D: E } = kit, H = E.horns?.[0];
        if (H === horns[0]) { hornGrain(kit, H.farTubes[0], 1); hornGrain(kit, H.tubes[0], 0); }
        const J = blank(), deep = bull ? 7 : 11; loop(9, i => { const x = 1 + i * 1.9, end = deep - Math.abs(i - 4) * .55, y = 3.6 + i * 5 % 3 * .8; poly(J, [[x + 1, y], [x + 1.8, y], [x - .4, Math.min(end, y + 3.4)], [x - 1, Math.min(end, y + 3)]].map(([a, c]) => kit.j([a * k, c * k])), i % 3 === 1 ? 3 : 1); }); out.stamp(J, g.coat, { line: false }); // the lower jaw has hair too
        hornHair(kit, near, k);
        noseRing(kit, hole, k, 0);
      },
      paint: q => { // a burning eye under the brow, its pupil whole
        const { D: E, p: P } = q; if (bull || P.dead || P.blink && !P.wince) return; if (P.wince) { const dark = q.hex('#120d1c'); onHead(q, [E.eye[0] + k, E.eye[1] + 1.4 * k], 5 * k, (a, b) => { const u = a / k, v = b / k; return u > -3.4 && u < 3.2 && Math.abs(Math.abs(v) - (3.2 - u) * .42) < .55 ? dark : null; }); return; } /* pressed shut in pain */ const [ink, hot, deep, lit, lid] = ['#120d1c', '#ffb02e', '#e0431c', '#fff3c4', RAMP[bull ? q.g.coat : E.skin[0]][1]].map(q.hex), c = k * .62;
        onHead(q, [E.eye[0] + k, E.eye[1] + .8 * k], 6 * k, (a, b) => { const u = a / c, v = b / c, d = u * u / 32 + v * v / 17; return d > 1 ? null : v < -2.5 + u * .45 ? lid : d > .68 || v < -1.4 + u * .45 ? ink : Math.hypot(u - .3, v - .7) < 1.45 ? ink : Math.hypot(u + 2, v + .2) < .8 ? lit : v > 1.4 ? deep : hot; });
      },
    } }; },
  // All black, with four scythes.
  reaper: g => ({ ...recoat(g, 'soot'), skirt: undefined, drape: undefined, mark: null, neckMark: null, legMark: null, hindMark: null, iris: ['#f4f0ff', '#b9a8ff'], darkLid: '#a99fbb', bodyData: { ...(g.bodyData || BODY[g.body]), flankFur: 1, flank: BODY.anteater.flank.map(([t, P]) => [t === 5 ? 3 : 1, P]) }, look: { scythes: 1, // in place of its own claws
    behind: ({ out, poly, blank, back }) => loop(14, i => { const [x, y, r] = back(.03 + i * .068); out.stamp(poly(blank(), [[x - 5, y + r], [x - 11 - (i % 3) * 3, y + r * 2.1 + (i * 7) % 6], [x + 6, y + r]], 1), 'soot', { line: false }); }),
    limb: ({ out, tube }, { foot: [x, y], far, front }) => { // three scythes growing out of each front foot
      if (!front) return;
      const up = y < GY - 6; loop(3, q => { const i = 2 - q, P = up ? [[2, -7 + i * 4, 2.6], [15, -13 + i * 5, 2.6], [28, -8 + i * 6, 1.9], [35, 5 + i * 6, .5]] : [[1 + i * 4, -5, 2.6], [10 + i * 5, -13 - i, 2.6], [21 + i * 6, -11 - i, 1.9], [28 + i * 6, -1, .5]]; out.stamp(tube(P.map(([a, b, r]) => [x + a, Math.min(y + b, GY - 1), r]), { hatch: 0, add: 1 }), 'bone', { far }); });
      out.stamp(tube([[x - 1, y - 6, 4.6], [x + 6 + (up ? 0 : 6), y - 5, 3.8]], { fur: 1.6 }), 'soot', { far, line: false }); // the knuckles they grow from
    },
    paint: k => drift({ ...k, put: (x, y, c) => k.solid(Math.round(x), Math.round(y)) || k.put(x, y, c) }, 12, ['#4e4557', '#342d3e', '#211c2a'], { rise: 22, wide: 8, big: 1 }),
  } }),
  // The antlers are alive: two trees grown like antlers, and leaves for a mane, thick over the shoulders and gone towards head and rump. The body stands halfway between an Irish elk and a moose.
  evergreen: raw0 => { const raw = { ...raw0, headData: halfDeer(raw0) }, g = oneCoat(raw, blend('irish', 'moose', .5)), B = g.bodyData || BODY[g.body], own = BODY[g.body], half = (q, up = 0, wide = 0) => B[q].map((v, i) => v + (BODY.irishelk[q][i] + BODY.moose[q][i]) / 2 - own[q][i] + [0, up, wide][i]); return { ...g, neckMark: 'maned', legMark: 'paleLeg', hindMark: 'paleLeg', beard: g.coat, bodyData: { ...B, hip: half('hip', 1, -.6), mid: half('mid', .5, .4), chest: half('chest', -4.5, 3), belly: .9, fur: 1.6 }, headData: { ...g.headData, horns: undefined, palm: undefined, tips: treetops(g.headData), beardAt: [[3, 5, 3.6], [2, 11, 2.9], [0, 17, .7]] }, iris: ['#b8f07a', '#4f9a3a'], look: {
    over: leafMane,
    nape: kit => trees(kit, 1), head: kit => trees(kit, 0),
    paint: k => loop(3, i => { const t = (k.tick * .012 + [.3, .55, .8][i]) % 1, [x, y] = k.h([[-46, 45, 58][i], -34]), a = k.tick * .15 + i * 2, X = Math.round(k.zx(x) + Math.sin(a) * 5), Y = Math.round(k.zy(y) + t * 92), d = Math.cos(a) < 0 ? -1 : 1, leaf = [[1, 0, 1], [2, 0, 1], [0, 1, 1], [1, 1, 1], [2, 1, 0], [0, 2, 0], [1, 2, 0]]; if (leaf.every(([u, v]) => !k.px[((Y + v) * W + X + u * d) * 4 + 3])) for (const [u, v, c] of leaf) k.put(X + u * d, Y + v, k.hex(c ? '#9ad868' : '#2f7a34')); }), // whole leaves falling, seen only in the open air
  } }; },
  // Stone that walks: cracks glow where the pieces meet.
  juggernaut: g => ({ ...recoat(g, 'stone'), mark: 'craggy', neckMark: 'craggy', legMark: 'craggy', hindMark: 'craggy', headData: { ...tusked(g), coat: 'craggy' }, iris: ['#ffd05a', '#e8842a'], look: {
    ...(g.head === 'elephant' && { ear: (kit, ox, far) => kit.fan(ox, far, { ramp: 'stone', mark: (x, y, v) => Math.max(v - 1, MARKS.craggy(Math.round(x * .5), Math.round(y * .5), v, .5, 0)) }) }),
    body: kit => { const { B, b } = kit, { mid: [mx, my, mr], chest: [cx, cy, cr], hip: [hx, hy, hr] } = B; for (const P of [[[mx - 6, my - mr * .8], [mx + 1, my - mr * .3], [mx - 4, my + mr * .1], [mx + 3, my + mr * .7]], [[mx + 1, my - mr * .3], [mx + 11, my - mr * .2]], [[cx - 6, cy - cr * .8], [cx - 1, cy - cr * .2], [cx - 8, cy + cr * .3]], [[cx - 1, cy - cr * .2], [cx + 8, cy + cr * .1]]]) lava(kit, P.map(([x, y]) => b(x, y))); },
    over: kit => { const L = kit.limbs.findLast(v => v.front && !v.far), { chest: [cx, cy, cr], hip: [hx, hy, hr] } = kit.B; lava(kit, [[[hx - 2, hy - hr * .7], [hx + 5, hy - hr * .1], [hx + 1, hy + hr * .5]]].flat().map(([x, y]) => kit.b(x, y))); if (kit.B.ball || !L) return; const [X, Y] = L.top, on = (u, d) => [X + (L.bend[0] - X) * u + d, Y + (L.bend[1] - Y) * u]; lava(kit, [kit.b(cx - 5, cy - cr * .45), on(-.1, -2), on(.3, 2.5)]); }, // one runs on down into the shoulder
    head: kit => { const { out, tube, h, a3, D } = kit; crags(kit, D.jaw.p, kit.j); if ((D.horns || []).length) return; const top = topOf(D), k = -top / 22, P = [[10, 11, 7], [16, 4, 5.8], [22, -6, 4.2], [24, -17, 2.7], [21, -29, .8]].map(([x, y, r]) => a3(h([x * k, top + y * k]), r * k)); out.stamp(tube(P, { hatch: 0, mark: (x, y, v, t) => (t > .12 && t < .8 && (t * 9) % 1 < .2 ? Math.max(1, v - 1) : v) }), 'horn'); out.stamp(tube([a3(h([7 * k, top + 11.5 * k]), 6 * k), a3(h([12.5 * k, top + 12 * k]), 5 * k)], { hatch: 0 }), 'stone', { line: false });
      crags(kit, ball(9.6 * k, top + 11.7 * k, 6.8 * k), h, undefined, 24); trunkCrags(kit); },
    paint: k => drift(k, 8, ['#959aa0', '#6d727b', '#545a64'], { rise: -26, wide: 4, big: 1 }),
  } }),
  // Black, red-eyed, horns smoking.
  devil: g => ({ ...recoat(g, 'devil'), iris: ['#ff3a2a', '#b0121a'], headData: { ...g.headData, horns: undefined }, darkLid: '#c9a9b4', look: {
    head: ({ out, tube, h, a3, D, p }) => { const top = Math.min(...D.shape.map(v => v[1])); for (const far of [1, 0]) { const P = (far ? [[3, 4, 4], [-1, -10, 3.3], [-9.5, -24.5, 2.5], [-19, -38, 1.8], [-17, -50, .8]] : [[-3, 4, 4.2], [-8, -9, 3.8], [-18, -20, 3], [-27, -34, 2.1], [-24, -47, .8]]).map(([x, y, r]) => a3(h([x, top + y]), r)); out.stamp(tube(P, far ? { hatch: 0 } : ridged(P, g.size || 1)), 'soot', { far }); if (!p.dead) out.stamp(tube(P.slice(3), { hatch: 0, add: 1 }), 'ember', { far, line: false }); } },
    paint: k => { if (k.p.dead) return; const { h, D, put, hex, zx, zy, tick } = k, top = Math.min(...D.shape.map(v => v[1])); loop(20, i => { const t = (tick * .03 + chance(i)) % 1, [x, y] = h(i % 2 ? [-18, top - 47] : [-25, top - 44]), c = hex(['#ffa23f', '#b5331f', '#4e4557', '#342d3e'][Math.floor(t * 4)]), X = zx(x) + Math.sin(tick * .1 + i) * 7 * t - t * 10, Y = zy(y) - t * 26; loop(4, q => put(X + q % 2, Y + (q >> 1), c)); }); const [ex, ey] = h(D.eye); if (tick % 18 < 12 && !k.p.wince) loop(5, i => put(zx(ex) - 3 - i * 2, zy(ey) - 1 - (i >> 1), hex('#ff3a2a'))); },
  } }),
  // A house cat that believes it is a lion, and has grown to match. All mane. A small crown, naturally.
  ego: raw => { const small = raw.head === 'housecat', q = small ? 1.3 : 1, g = { ...raw, headData: small ? { ...resizeHead(raw.headData, q), at: [raw.headData.at[0] + 1, raw.headData.at[1]], neck: raw.headData.neck } : raw.headData }, k = Math.max(1, -topOf(raw.headData) / 12), [cx, cy] = small ? [1.5 * q, -2.5 * q] : [-11, 1];
    return { ...g, crest: undefined, mane: undefined, neck: g.neck || g.headCoat, look: {
      nape: ({ out, poly, blank, h, p, tick }) => { // rings of flame round the face
        const wave = tick * .02, back = blank(), big = k * (small ? 1.16 : 1) * (1 + .12 * (p.swell || 0)), at = (r, a) => { const [X, Y] = h([cx + Math.cos(a) * r * big, cy + Math.sin(a) * r * big]); return [X, Math.min(Y, GY - 2)]; };
        for (const [R, n, tone, depth] of [[30, 16, 1, 6], [26, 14, 2, 5], [21, 12, 3, 5], [16, 10, 4, 4]]) {
          const tip = i => R * (1 + .07 * Math.sin(i * 2.1 + wave * 6));
          poly(back, Array.from({ length: n * 2 }, (_, i) => at(i % 2 ? R - depth : tip(i), i / n * Math.PI)), tone);
          loop(n, i => { const a = i * 2 / n * Math.PI; if (Math.sin(a) > -.2) poly(back, [at(tip(i * 2), a), at(R - depth, a + Math.PI / n), at(R - depth * 1.4, a + .02)], tone - 1); }); // the shaded side of each flame, below
        }
        out.stamp(back, 'grand');
        if (small) { const on = P => P.map(([x, y]) => h([x * q, y * q])); out.stamp(poly(poly(blank(), on([[2, -8], [5.4, -15], [9, -19], [11, -8]]), 3), on([[5.4, -9], [8.8, -16.4], [9.6, -9]]), 1), g.headCoat || g.coat); } // the far ear
      },
      head: ({ out, poly, blank, h, D }) => { const top = topOf(D), u = small ? .95 : 1; out.stamp(poly(blank(), [[-7, 1], [-9, -10], [-4, -6], [-1, -12], [2, -6], [7, -10], [5, 1]].map(([x, y]) => h([x * u + (small ? 1 : 0), top + y * u - 1])), 4), 'orange'); },
      paint: ({ h, put, hex, zx, zy, tick, D, p }) => { if (small && !p.dead) for (const [x0, y0, dx, dy] of [[8.6, -.6, -12, -3.4], [8.4, .8, -12.6, .2], [8.8, 2, -11, 3.6]]) loop(40, i => { const u = i / 39, [X, Y] = h([(x0 + dx * u) * q, (y0 + dy * u + 1.6 * u * u) * q]); put(zx(X), zy(Y), hex('#fff6dc')); }); const [x, y] = h([small ? 0 : -1, topOf(D) - 13]), c = hex('#ffffff'), n = tick % 24 < 5 ? 2 : 0; loop(n * 2 + 1, i => { if (n) { put(zx(x) + i - n, zy(y), c); put(zx(x), zy(y) + i - n, c); } }); },
    } }; },
  // Horns cracked from use, spitting sparks.
  headbanger: raw => { const g = woolly(raw), D = g.headData || HEAD[g.head]; return { ...g, headData: D.eyeMap === 'billy' ? { ...D, eyeMap: 'billyBar' } : D, iris: ['#fff2a0', '#e8b52e'], look: {
    levelEye: 1, // a sheep's bar stays level however the head tilts, and whole
    head: ({ out, poly, blank, h, D }) => { const top = Math.min(...D.shape.map(v => v[1])); out.stamp(poly(blank(), [[-8, top + 5], [-5, top - 5], [6, top - 6], [12, top + 1], [10, top + 8], [0, top + 6]].map(h), 4), 'horn'); for (const P of [[[-2, top - 5], [1, top - 1], [-1, top + 2], [2, top + 5]], [[6, top - 5], [5, top - 1], [8, top + 3]]]) P.slice(1).forEach((q, i) => out.stamp(poly(blank(), [h(P[i]), h(q), h([q[0] + 1.6, q[1]]), h([P[i][0] + 1.6, P[i][1]])], 5), 'ice', { line: false })); },
    paint: ({ h, D, put, hex, zx, zy, tick }) => { const top = Math.min(...D.shape.map(v => v[1])), [x, y] = h([6, top - 5]), X = zx(x), Y = zy(y); loop(5, i => { const f = Math.floor(tick / 2), a = -2.7 + chance(f * 5 + i) * 2.4, n = 8 + chance(f + i * 3) * 12; let px = X, py = Y; loop(Math.floor(n), q => { px += Math.cos(a) + (chance(f + q + i * 9) - .5) * 1.6; py += Math.sin(a) + (chance(f + q * 3 + i) - .5) * 1.6; put(px, py, hex(q < n * .5 ? '#ffffff' : '#7fe0ff')); }); }); },
  } }; },
  // Legs for days, nose in the air.
  highhorse: raw => { const g = recoat(raw, 'highcoat'), B = g.bodyData, k = B ? 1.4 : 1, lift = B ? -B.hip[1] * (k - 1) : 0, up = ([x, y, r]) => [x, y - lift, r * .86]; return { ...g, mark: 'dapple', neckMark: 'dapple', legMark: 'dappleLeg', hindMark: 'dappleLeg', crest: g.crest && 'rust', crestFine: 18, mane: g.mane && 'rust', tailGene: { body: g.tailGene?.body, coat: 'highcoat', tailCoat: 'highcoat', tailScale: 1, tailShape: [[3, 1, 3.4], [-6, 7, 2.6, 0, -8], [-11, 20, 2.8, -2, -20], [-13, 33, 5, -4, -32], [-15, 46, 5.6, -5, -42], [-20, 57, 1.2, -6, -50]], tailFur: 1.6, tailMark: 'dappleTail' }, size: (g.size || 1) * Math.min(1, TALLEST / ((-(g.headData.at[1]) + lift + 34) * (g.size || 1))), bodyData: B && { ...B, hip: up(B.hip), mid: up(B.mid), chest: up(B.chest), leg: B.leg * .82, fine: 60, hock: B.hock?.map(v => v * k), seg: B.seg?.map(v => v * k * 1.04) }, headData: { ...g.headData, comb: g.headData.comb && { ...g.headData.comb, coat: 'rust', mark: undefined }, at: [g.headData.at[0], g.headData.at[1] - lift] }, look: {
    pose: p => crouched(p, B ? -B.hip[1] * k / 123 : 1),
    head: kit => { const { out, poly, blank, h, D } = kit, top = Math.min(...D.shape.map(v => v[1])), S = g.size || 1, far = Math.max(...D.shape.map(v => v[0])), at = (u, v) => MARKS.giraffe(Math.round(u * 1.2) + 400, Math.round(v * 1.2) + 400, 4, .5, 0) < 3;
      reshade(kit, D.shape, h, 'highcoat', S, (u, v, t) => { const d = Math.round(Math.max(0, u / S / far) * 3.4); return Math.hypot(u / S - D.eye[0], v / S - D.eye[1]) > 6 && u < far * S * .72 && at(u, v) && at(u - d, v) && at(u + d, v) && at(u, v - d) && at(u, v + d) ? Math.max(1, t - 1) : t; }); // the patches run on over the cheek, smaller and smaller towards the nose
      out.stamp(poly(blank(), [[-6, top + 2], [-6, top - 1], [8, top - 1], [8, top + 2]].map(h), 1), 'soot'); out.stamp(poly(blank(), [[-3, top - 1], [-3, top - 13], [6, top - 13], [6, top - 1]].map(h), 2), 'soot'); out.stamp(poly(blank(), [[-3, top - 2], [-3, top - 5], [6, top - 5], [6, top - 2]].map(h), 3), 'grand', { line: false }); const [ex, ey] = D.eye, T = blank(); loop(20, i => { const a = i / 20 * Math.PI * 2, [X, Y] = h([ex, ey]); poly(T, [[X + Math.cos(a) * 5.6 - .8, Y + Math.sin(a) * 5.6 - .8], [X + Math.cos(a) * 5.6 + .8, Y + Math.sin(a) * 5.6 - .8], [X + Math.cos(a) * 5.6 + .8, Y + Math.sin(a) * 5.6 + .8], [X + Math.cos(a) * 5.6 - .8, Y + Math.sin(a) * 5.6 + .8]], 4); }); out.stamp(T, 'orange', { line: false }); },
  } }; },
  // Mostly mouth. You can see the noise.
  loudmouth: raw => {
    const g = hybrid({ head: 'gorilla', body: raw.body, legs: 'gorilla', tail: 'hippo' }), k = sizeOf(g), D = g.headData, B = g.bodyData, big = raw.body === 'hippo', skin = blend('hippo', 'gorilla', .42), mouth = resizeHead(BIG_MOUTH, k);
    mouth.planes = [...BIG_MOUTH.skin[1].map(([t, P]) => [t, P.map(v => v.map(n => n * k))]), ...mouth.planes]; mouth.skin = undefined; // one hide from nose to tail
    return { ...withHind({ ...recoat(g, skin), face: skin, neck: skin, mark: 'thinHair', neckMark: 'thinHair', legMark: 'thinHair', hindMark: 'thinHair', bodyData: big ? { ...B, under: 22, seg: [B.seg[0], B.seg[1], B.seg[2] * .74, B.seg[3] * .74] } : B, headData: { ...D, ...mouth, coat: 'bristle' } }, 'hippo'), look: {
      head: kit => { const { tooth, j, D: { jaw } } = kit; reshade(kit, jaw.p, j, skin, g.size || 1, (u, v, t) => MARKS.thinHair(Math.round(u) + 400, Math.round(v) + 400, v < 3 * k ? Math.min(4, t + 1) : t)); if (!kit.D.ajar) for (const [x, n, w] of [[27, 10, 5], [20, 7, 4]]) tooth(j, x * k, 0, -n, w); },
      paint: ({ h, D: E, p, put, hex, zx, zy, tick }) => { const loud = p.jaw > .2, [x, y] = h([Math.max(...E.shape.map(v => v[0])), E.lipY]), X = zx(x) + 1, Y = zy(y); loop(loud ? 4 : 2, i => { const r = 7 + ((tick * (loud ? 1.6 : .5) + i * 9) % (loud ? 38 : 18)), c = hex(r < 14 ? '#ffffff' : r < 26 ? '#ffe08a' : '#ff9c2e'); loop(Math.floor(r * 2.4), q => { const a = -.85 + q / (r * 2.4) * 1.7; put(X + Math.cos(a) * r, Y + Math.sin(a) * r, c); put(X + Math.cos(a) * r + 1, Y + Math.sin(a) * r, c); }); }); },
    } };
  },
  // One tail for every trick.
  ninetails: g => ({ ...recoat(g, 'arctic'), bodyData: { ...(g.bodyData || BODY[g.body]), belly: 2, ...((g.bodyData || BODY[g.body]).paw === 'hand' && { paw: 'mitt' }) }, mark: 'strands', neckMark: 'strands', legMark: null, hindMark: null, headData: { ...g.headData, coat: 'fur', at: [g.headData.at[0] + 8, g.headData.at[1] - 15], lifts: 0 }, iris: ['#7fe8ff', '#2a8fd0'], tailGene: { ...(g.tailGene || g), tailMark: null, tailShape: [] }, look: {
    rear: ({ out, tube, B, b, p, tick }) => { const [hx, hy, hr] = B.hip, [x, y] = b(hx - hr + 5, hy - 4); loop(9, i => { const k = i % 2 ? 8 - (i >> 1) : i >> 1, a = Math.PI * (.93 + k * .066) + Math.sin(tick * .14 + k * .8) * .07 + p.tail * .4, n = 74 + 8 * Math.sin(k * 1.4), at = (d, bow, r) => [x + Math.cos(a) * d - Math.sin(a) * bow, y + Math.sin(a) * d + Math.cos(a) * bow, r]; out.stamp(tube([at(0, 0, 3), at(n * .3, 5, 4.6), at(n * .68, 4, 7.4), at(n, -8, 1.6)], { fur: 2, hatch: .1 }), 'arctic', { far: k % 2 ? 1 : 0 }); out.stamp(tube([at(n * .82, 0, 4.8), at(n, -8, 1.6)], { fur: 1.4, hatch: 0, add: 2 }), 'arctic', { line: false }); }); },
    over: kit => { napeLocks(kit, 'arctic', 9, 6, [3, 4]); ruff(kit, 'arctic', sizeOf(g), 1); },
    paint: ({ B, b, zx, zy, put, hex, tick }) => { const [hx, hy] = B.hip, [x, y] = b(hx - 26, hy - 26); loop(5, i => { const a = tick * .05 + i * 1.257, X = zx(x) + Math.cos(a) * 34, Y = zy(y) + Math.sin(a) * 20; const s = Math.sin(tick * .15 + i * 2.1) > -.2 ? 2 : 1; for (const [u, v] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) loop(s, q => put(X + u * (q + 1), Y + v * (q + 1), hex(q ? '#5fe0e0' : '#b4fff0'))); put(X, Y, hex('#ffffff')); }); }, // four-point sparkles, twinkling
  } }),
  // It has been through everything.
  unbreakable: raw => { const badger = raw.head === 'ratel', k = badger ? sizeOf(raw) : raw.headData.shape[2][0] < 0 ? sizeOf(raw) : 1, g = badger ? { ...raw, headData: { ...raw.headData, ...resizeHead(TOUGH, k), at: [raw.headData.at[0], raw.headData.at[1] - 2 * k] } } : raw, D = g.headData, ears = resizeHead({ earShape: HEAD.wombat.earShape.map(P => P.map(([x, y]) => [x, y - 1])) }, k); return { ...recoat(g, 'scar'), legCoat: 'honeydark', pawCoat: 'honeydark', tailGene: { ...(g.tailGene || g), coat: 'honeydark', tailCoat: 'honeydark' }, mark: 'strands', neckMark: 'strands', legMark: 'strands', hindMark: 'strands', headData: { ...D, coat: 'strands', headMark: [], ear: 'round', earShape: ears.earShape, earTone: undefined, earPlanes: undefined, earGap: 7.5 * k }, iris: ['#ffce6a', '#b0702a'], look: {
    nape: ({ out, tube, b, h, B, D }) => { // the armour runs on up the neck: the same plates, as far apart, and the last ones slide in under the skull as it draws back
      const [cx, cy, cr] = B.chest, high = topOf(D), N = b(cx + 1, cy), A = h([-3 * k, high + cr]), m = Math.hypot(A[0] - N[0], A[1] - N[1]) || 1, a = clampTo(Math.atan2(A[1] - N[1], A[0] - N[0]), -.7, .7), ux = Math.cos(a), uy = Math.sin(a);
      loop(6, i => { const s = 4.5 + i * 8.6; if (s > m - 3) return; const u = s / m, x = N[0] + (A[0] - N[0]) * u, y = N[1] + (A[1] - N[1]) * u, w = 1 - u * .14, at = (lean, up, r) => [x + ux * lean + uy * up * cr, y + uy * lean - ux * up * cr, r * w]; out.stamp(tube([at(-4, .15, 6), at(-1, .7, 8), at(2, .9, 7)], { hatch: 0, mark: mantle }), 'stone'); });
    },
    body: ({ out, tube, back, B, b }) => { const [hx, hy, hr] = B.hip; for (const [q, w] of [[.86, 5], [.45, 6.5]]) { const e = Math.sqrt(1 - q * q) * hr; out.stamp(tube([[...b(hx - hr * q - 1, hy + e * .7), w], [...b(hx - hr * q - 2, hy), w + 1], [...b(hx - hr * q + 1, hy - e * .8), w]], { hatch: 0, mark: mantle }), 'stone'); } // and right round the rump
      loop(5, i => { const [x, y, R] = back(.06 + i * .21); out.stamp(tube([[x - 4, y + R * .8, 6], [x - 1, y + R * .25, 8], [x + 2, y + 1, 7]], { hatch: 0, mark: mantle }), 'stone'); }); },
    head: kit => { const { out, tube, poly, blank, h, a3, D } = kit; honeyed(kit); // and over the skull, the same plates growing smaller, down to the brow
      const [ex, ey] = D.eye, rear = Math.min(...D.shape.map(v => v[0])), crown = x => { const near = D.shape.filter(v => v[1] < ey).sort((p, q) => Math.abs(p[0] - x) - Math.abs(q[0] - x)); return near[0]?.[1] ?? topOf(D); }, wide = (ex - rear) / 19;
      loop(3, i => { const u = i / 2, x = rear + (3 + i * 7.4) * wide, top = Math.min(crown(x) + 4 * wide, ey - 2), low = Math.max(top + 1, ey + (5 - u * 8.5) * wide), w = (6.4 - u * 2.2) * wide; out.stamp(tube([a3(h([x - 3 * wide, low]), w * .78), a3(h([x - .6 * wide, top * .6 + low * .4]), w), a3(h([x + 1.6 * wide, top]), w * .84)], { hatch: 0, mark: mantle }), 'stone'); });
      if (badger) out.stamp(poly(blank(), [[15.5, -6], [18, -6], [19.4, -4.4], [16.5, -4.6]].map(([x, y]) => h([x * k, y * k])), 3), 'soot', { line: false }); // light on the wet nose
    },
  } }; },
  // More hog than anyone asked for.
  hogzilla: raw => { const k = sizeOf(raw) * 1.14, g = { ...recoat(raw, 'snowhog'), mark: 'strands', neckMark: 'strands' }; g.headData = { ...boarish(raw, k), coat: 'strands', nod: [.12, .3, .5, 12], lifts: .4 }; g.headData.at = raw.body === 'pig' ? [g.headData.at[0] + 1, g.headData.at[1] + 3] : [g.headData.at[0] + 13, g.headData.at[1] - 1]; return { ...g, size: (g.size || 1) * Math.min(raw.body === 'pig' ? 1.1 : 1.22, TALLEST * .82 / (-(g.headData.at[1] + topOf(g.headData) - 6) * (g.size || 1))), iris: ['#ff8a5a', '#b03a2a'], look: {
    pose: p => { const q = p.hx < -9 ? clampTo(-p.tilt / .28, 0, 1) : 0; const up = clampTo((-p.paw[1] - 28) / 14, 0, 1); return { ...(q && { hy: p.hy + 9 * q, head: p.head + .1 * q }), ...(up && { paw: [p.paw[0] + 20 * up, p.paw[1] + 17 * up, p.paw[2]] }) }; }, // it rears for the slam with its head kept down, not flung up; and a lifted paw strikes clear of the throat
    body: ({ out, poly, blank, back, B, b }) => {
      loop(26, i => { const [x, y, r] = back(.02 + (i % 13) * .075), low = i > 12, Y = y + r * (low ? 1.45 : .5), n = 8 + (i * 5) % 5; out.stamp(poly(blank(), [[x - 3, Y - 3], [x + 3, Y - 3], [x - 2, Y + n]], low ? 3 : 4), 'snowhog', { line: false }); });
      const [cx, cy, cr] = B.mid; for (const [x, y, n, w] of [[-5.4, -.4, .44, .8], [.4, -.62, .94, 1.15], [5.4, -.5, .56, .85]]) out.stamp(poly(blank(), [[0, 0], [-.5 + w, .3], [-1.9 + w, .62], [-4.4, 1], [-2.1 - w, .58], [-.7 - w, .26]].map(([u, v]) => b(cx + x + u, cy + cr * (y + n * v))), 4), 'flesh', { line: false }); // three old claw marks, each its own length
      loop(11, i => { const [x, y] = back(.45 + i * .055), n = 4 + (i * 3) % 4; out.stamp(poly(blank(), [[x - 3, y + 2], [x - 5, y - n], [x + 3, y + 2]], 3 + i % 2), 'snowhog', { line: false }); }); // a low ridge of bristles
    },
    over: kit => napeLocks(kit, 'snowhog', 7, 8, [3, 4, 4], 2.6, .3),
    nape: kit => tusk(kit, FAR_TUSK, k, 1),
    head: kit => { blushing(kit, k); loop(kit.p.dead ? 0 : 7, i => softLock(kit, kit.h([(-9.5 + (i * 3) % 4) * k, (-7 + i * 2.3) * k]), 2.5 + kit.p.head + (i % 3 - 1) * .15, (9 + (i * 5) % 4) * (i > 4 ? .6 : 1), 2.8, 3 + (i * 3) % 5 % 2, 'snowhog')); /* the face runs out over the neck in locks */ loop(7, i => softLock(kit, kit.h([(-9 + (i * 5) % 7 * 1.6) * k, (-4 + i * 2.4) * k]), 1.9 + kit.p.head, 6 + i % 3 * 1.5, 2.4, 3 + i % 2, 'snowhog')); tusk(kit, BOAR_TUSK, k, 0); },
  } }; },
  // Asleep until it isn't: its eyes snap open the moment it moves.
  awakening: raw => { const nodding = p => { const q = p.wince || p.dead || p.lying || p.turn < 1 ? 0 : 1 - Math.min(1, Math.max(Math.abs(p.head) / .2, Math.abs(p.tilt) / .06, p.jaw / .2)); return q ? { head: p.head + .1 * q, hy: p.hy + 3 * q } : {}; }; // asleep its head hangs a little; never so far that it counts as awake
    const head = raw.head === 'bear' ? 'grizzly' : raw.head, base = hybrid({ head, body: raw.body, legs: 'grizzly', tail: 'grizzly' }) || raw, g0 = { ...base, headData: base.headData || HEAD[base.head] }, one = oneCoat(g0, blend('bear', 'buffalo', .55)), k = sizeOf(g0) * 1.3, g = withHind({ ...one, mane: one.coat, pawCoat: one.coat, bodyData: { ...(one.bodyData || BODY[one.body]), fur: 2 }, headData: { ...one.headData, ...wakeHorns(one.headData, k), at: [one.headData.at[0], one.headData.at[1] - 6] } }, 'buffalo'); return { ...g, iris: ['#ff5a2a', '#c02a12'], look: {
    pose: p => { const q = p.wince ? 0 : clampTo((p.tilt + .34) / .2, 0, 1) * clampTo((p.paw[1] - p.far[1]) / 8, 0, 1) * clampTo((p.far[1] - p.paw[1] + 34) / 8, 0, 1); return q ? { far: [p.far[0], p.far[1] + (p.paw[1] - p.far[1]) * .65 * q, p.far[2]] } : nodding(p); }, // the far paw strikes just over the near one, clear of the jaw
    ear: (kit, ox, far) => wakeEar(kit, k, far),
    head: kit => wakeRoot(kit, k),
    paint: k => {
      const { h, D, p, put, hex, zx, zy, tick } = k, up = p.jaw > .2 || Math.abs(p.head) > .2 || Math.abs(p.tilt) > .06, [ink, lid, red, gold, pale] = ['#120d1c', RAMP[g.headCoat || g.coat][2], '#ff5a2a', '#ffd05a', RAMP[g.headCoat || g.coat][4]].map(hex), s = 1 / (g.size || 1);
      if (!p.wince) onHead(k, D.eye, (up ? 5 : 6.4) * s, (a, b) => { const u = a / s, v = b / s, d = u * u / 25 + v * v / 16, sag = v + .6 - 2.6 * (1 - u * u / 36); if (!up) return Math.abs(u) < 6 && Math.abs(sag) < 1 ? ink : d > 1 ? null : sag < 0 ? pale : lid; return d > 1 ? null : d > .72 || (Math.abs(u) < 1.6 && Math.abs(v) < 1.6) ? ink : d > .42 ? red : gold; });
      const [nx, ny] = h([D.nose[0]?.[0] ?? D.fangs[0][0], (D.nose[0]?.[1] ?? 0) + 3]), hot = up ? 26 : 12;
      loop(hot, i => { const t = (tick * (up ? .07 : .03) + chance(i)) % 1, s = t < .3 ? 1 : 2, c = hex(['#ffffff', '#e6edf2', '#c2cedb'][Math.floor(t * 3)]), x = zx(nx) + 4 + t * (up ? 26 : 13), y = zy(ny) + Math.sin(i * 3 + tick * .1) * 3 * t + (up ? 4 * t : -10 * t); loop(s * s, q => put(x + q % s, y + Math.floor(q / s), c)); });
      if (!up) loop(2, i => { const t = (tick * .025 + i * .5) % 1, [x, y] = h([-3, Math.min(...D.shape.map(v => v[1])) - 8]), n = 6 + i * 4, c = hex('#ffffff'), ox = zx(x) + 10 * t + i * 5, oy = zy(y) - 6 - 26 * t, row = (a, b) => loop(1 + i, e => put(ox + a, oy + b + e, c)); loop(n, q => { row(q, 0); row(q, n - 1 - i); if (q) { put(ox + n - 1 - q, oy + q, c); put(ox + n - q, oy + q, c); } }); });
    },
  } }; },
  // You hear it before you see the rest of them.
  stampede: raw => { const g = hogBison(raw), k = sizeOf(g), big = g.head === 'bison' ? 1.2 : 1, horns = resizeHead({ horns: [{ ...HEAD.bison.horns[0], tubes: [NEAR_HORN], farTubes: HEAD.bison.horns[0].farTubes.map(P => P.map(([x, y, r]) => [x - 5, y + 5, r * .88])) }] }, k * 1.1).horns; return { ...g, headData: { ...boarish(g, k * big), ...(g.head === 'bison' ? { ...resizeHead({ earShape: HEAD.boar.earShape, crown: [[-9, -9, 6], [-2, -13, 6.4]] }, k * 1.2), earGap: 5 } : {}), horns }, iris: ['#f4f2ff', '#a8a2cc'], look: {
    limb: cloven,
    over: kit => { shagEdge(kit); bristles(kit); },
    nape: kit => tusk(kit, FAR_TUSK, k * big, 1),
    head: kit => { tusk(kit, BOAR_TUSK, k * big, 0); roundHorn(kit, horns[0].tubes[0]); roots({ ...kit, g: { coat: g.mane || g.coat } }, k * 1.1, 2, 10); },
    paint: k => {
    const { px, hex, tick, put } = k, H = px.length / 4 / W, own = px.slice(), under = k.memo?.wounds && Array.from({ length: W }, (_, x) => { for (let y = 0; y < H; y++) if (own[(y * W + x) * 4 + 3]) return y; return H; }), tone = [hex('#d2cee8'), hex('#a8a2cc'), hex('#7a72a8')];
    const [ex, ey] = k.h(k.D.eye).map((v, i) => Math.round((i ? k.zy : k.zx)(v)));
    for (const [n, dx, dy] of [[0, 36, -8], [1, 72, -13]]) { const bob = Math.round(Math.sin(tick * .5 + n * 2) * 2); for (let y = 0; y < H; y++) for (let x = 0; x < W - dx; x++) { const Y = y - dy - bob; if (Y < 0 || Y >= H) continue; const i = (y * W + x) * 4, j = (Y * W + x + dx) * 4; if (!own[j + 3] || px[i + 3] || under?.[x] < y) continue; const edge = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, c]) => !own[((Y + c) * W + x + dx + a) * 4 + 3]); if (!edge && (x + y) % 2) continue; const c = tone[n]; px[i] = c[0]; px[i + 1] = c[1]; px[i + 2] = c[2]; px[i + 3] = edge ? 220 - n * 45 : 120 - n * 25; } for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { const i = ((ey + dy + bob + b) * W + ex - dx + a) * 4; if (!k.p.wince && ex > dx && px[i + 3] < 255) { px[i] = px[i + 1] = px[i + 2] = 255; px[i + 3] = 254; } } }
    loop(34, i => { const t = (tick * .05 + chance(i)) % 1, x = GX + OX + 40 - chance(i + 7) * 110 - t * 24, y = GY + OY - t * (7 + chance(i + 2) * 12), s = 1 + Math.round(t * 3), c = hex(t < .4 ? '#f2dfb0' : t < .75 ? '#dcc08e' : '#b89468'); loop(s * s, q => { if (chance(i + q) > t * .6) put(x + q % s, y + Math.floor(q / s), c); }); });
  } } }; },
  // It has already picked a spot.
  eyes: g => ({ ...g, mark: 'flecks', neckMark: 'flecks', legMark: 'speckLeg', hindMark: 'speckLeg', tailGene: { ...(g.tailGene || g), tailMark: (g.tailGene || g).tailMark === 'darkTip' ? 'speckTip' : (g.tailGene || g).tailMark }, iris: ['#ffd84f', '#ffae1e'], look: {
    head: ({ out, poly, blank, h, D, p }) => { const top = Math.min(...D.shape.map(v => v[1])); for (const dx of [6, -1]) out.stamp(poly(blank(), [[-8 + dx, top - 3], [-9 + dx, top - 21], [-3 + dx, top - 4]].map(h), 1), 'soot', { line: false }); const [ex, ey] = D.eye; if (!p.wince) out.stamp(poly(blank(), [[ex - 8, ey - 1], [ex - 1, ey - 5.4], [ex + 7, ey - 2], [ex + 4, ey + 3.6], [ex - 1, ey + 4.6]].map(h), 1), 'soot', { line: false }); },
    paint: k => {
      if (k.p.wince) return; // squeezed shut in pain: no gold and no ring
      const { h, D, put, hex, zx, zy, tick, p } = k, [ex, ey] = h(D.eye), X = Math.round(zx(ex)), Y = Math.round(zy(ey)), wide = tick % 40 < 26 ? 0 : 1, shut = clampTo(Math.max(p.tilt < .07 ? (p.dy - 9) / 3 : 0, (p.rise || 0) / 12), 0, 1); // shut: crouched to pounce, or in the air
      const [K, A, L, W2] = ['#120d1c', '#ffae1e', '#ffe98a', '#ffffff'].map(hex); onHead(k, D.eye, 4.6, (u, v) => { const d = u * u / 17 + v * v / 9.5; return d > 1 ? null : Math.abs(u - 1) < .7 && Math.abs(v) < 2.4 ? K : Math.hypot(u + 1.4, v + 1.2) < .75 ? W2 : d > .6 ? A : L; });
      const { out } = k, mouth = (x, y) => { const i = y * W + x; return out.t[i] >= 0 && ['mouth', 'bone', 'rim'].includes(out.ramps[out.r[i]]); }, r = 18 + wide - Math.round(shut * 3); // r: from the middle of the eye, clear of a closed chin; the lowest one only in the open air, never across the mouth
      for (const [a, b] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) { const at = [0, 1, 2, 3, 4].map(q => [X + a * (r + q), Y + b * (r + q)]); if (!at.some(([x, y]) => b > 0 && k.solid(x, y) || mouth(x, y) || mouth(x + b, y + a) || mouth(x - b, y - a))) at.forEach(([x, y], q) => { if (k.solid(x + b, y + a)) put(x + b, y + a, K); if (k.solid(x - b, y - a)) put(x - b, y - a, K); put(x, y, hex(q < 2 ? '#ffffff' : '#ffd84f')); }); }
    },
  } }),
};
export const dress = (g, id) => (LOOKS[id] ? { ...LOOKS[id]({ ...g, headData: g.headData || HEAD[g.head] }), cross: id } : g);
