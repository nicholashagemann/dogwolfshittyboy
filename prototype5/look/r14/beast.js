// Beasts are drawn from jointed parts straight onto the pixel grid, once per pose.
// Nothing is ever rotated or scaled as an image, so every frame is clean pixel art.
import { COATS, BODIES, HEADS, EYES, MARKS, ANIMALS } from './animals.js';
import { COATS_B, BODIES_B, HEADS_B, EYES_B, MARKS_B, ANIMALS_B, PAWS_B, quills, shell, ball, humps } from './animals-b.js';
Object.assign(MARKS, MARKS_B);
// Sprite canvas, the point on the ground under the body, and how tall an animal may stand. The offsets keep the fur texture on the pixels it had in test four.
export const FINE = 1; // how many pixels one step of the drawing takes: 1.5 gives smaller pixels and the same animal
export const W = 400 * FINE, H = 312 * FINE, GX = 172 * FINE, GY = 296 * FINE, TALLEST = 250;
const grid = v => Math.floor(v / FINE); // fur and stripes are laid out from one corner of the animal, so a bigger picture never changes them
const lap = v => (v < 0 ? v + 840 * Math.ceil(-v / 840) : v), wx = x => lap(grid(x - GX - OX) + 116), wy = y => lap(grid(y - GY - OY) + 192); // they stay on the animal when the picture slides
let L = (() => { const v = [-0.45, -0.75, 0.5], n = Math.hypot(...v); return v.map(a => a / n); })();
export let OX = 0, OY = 0; // how far the whole picture is slid sideways and down, for an animal too big for it
let Z = 1; const zx = x => GX + OX + (x - GX) * Z, zy = y => GY + OY + (y - GY) * Z;   // whole-animal size
const lerp = (a, b, t) => a + (b - a) * t;

// Colour ramps run dark to light and drift from cool shadow to warm light.
export const RAMP = {
  wolf: ['#1b1a2e', '#34365a', '#566080', '#8791a5', '#bac2c4', '#eeeade'],
  lion: ['#2a1426', '#6a2d33', '#a55734', '#d68c45', '#f0c06a', '#fce8b2'],
  lionMane: ['#22101f', '#43202e', '#73322b', '#a04c2c', '#c97236', '#e59a4c'],
  mix: ['#211831', '#463350', '#77585f', '#ab8672', '#d9bd94', '#f6ead0'],
  mixMane: ['#19162b', '#2c2a4a', '#46466b', '#676c8c', '#949bae', '#c3c7ca'],
  ...COATS, ...COATS_B,
};

const spline = (P, n = 26) => {
  const out = [], q = [P[0], ...P, P[P.length - 1]];
  for (let i = 1; i < q.length - 2; i++) for (let k = 0; k < n; k++) {
    const t = k / n, a = q[i - 1], b = q[i], c = q[i + 1], d = q[i + 2];
    out.push([0, 1, 2].map(j => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3)));
  }
  out.push(P[P.length - 1]);
  return out;
};

// Visit every drawn pixel. Four empty ones in a row read as -1, so blank stretches are skipped.
const filled = (T, visit) => { const four = new Int32Array(T.buffer); for (let q = 0, n = four.length; q < n; q++) if (four[q] !== -1) for (let i = q * 4, end = i + 4; i < end; i++) if (T[i] >= 0) visit(i); };
// The one-pixel border around a shape.
const around = T => {
  const E = new Int8Array(W * H).fill(-1);
  filled(T, i => { for (const k of [i - 1, i + 1, i - W, i + W]) { const x = k % W; if (k >= W && k < W * (H - 1) && x > 0 && x < W - 1 && T[k] < 0) E[k] = 0; } });
  return E;
};

const bright = T => { let any = false; filled(T, i => { any ||= T[i] > 2; }); return any; };

class Layer {
  constructor() { this.t = new Int8Array(W * H).fill(-1); this.r = new Uint8Array(W * H); this.ramps = []; this.rim = false; this.leg = false; this.legs = new Uint8Array(W * H); }
  ramp(name) { let i = this.ramps.indexOf(name); if (i < 0) i = this.ramps.push(name) - 1; return i; }
  // Lay a finished part over what is already there. Its lower and right edges get a dark line, so parts read apart.
  stamp(tone, ramp, { line = true, far = 0, edge = 1, join } = {}) {
    if (this.rim && ramp === 'bone' && bright(tone)) this.stamp(around(tone), 'rim', { line: false }); // teeth, tusks and claws get a black edge
    const R = this.ramp(ramp);
    filled(tone, i => {
      const x = i % W, y = (i - x) / W; let v = tone[i];
      const seam = join && join(i, x, y); if (seam === 2) return;
      const open = (dx, dy) => { const X = x + dx, Y = y + dy; return X < 0 || Y < 0 || X >= W || Y >= H || tone[Y * W + X] < 0; };
      if (line && !seam && this.t[i] >= 0 && (open(0, 1) || open(1, 0) || open(-1, 0))) v = this.leg && this.legs[i] ? 0 : Math.min(v, edge); // where one leg passes another: the darkest shade of the coat
      this.t[i] = Math.max(0, v - far); this.r[i] = R; this.legs[i] = this.leg ? 1 : 0;
    });
  }
  // Recolour a part already stamped, coat by coat along a line, with ragged edges like fur.
  fade(tone, coats, [[ax, ay], [bx, by]], r) {
    const R = coats.map(c => this.ramp(c)), long = Math.hypot(bx - ax, by - ay) || 1, ux = (bx - ax) / long, uy = (by - ay) / long, from = -r * .5, span = long * .82 - from;
    filled(tone, i => { const x = i % W, y = (i - x) / W, across = (y - ay) * ux - (x - ax) * uy, tuft = [0, .5, .9, .35, .7, .15][((Math.floor(across) % 6) + 6) % 6]; const q = Math.floor(((x - ax) * ux + (y - ay) * uy - from) / span * coats.length + tuft); if (q < coats.length) this.r[i] = R[Math.max(0, q)]; });
  }
}
const RUNS = new Set(['cheetah', 'dots', 'zebraNeck', 'spots', 'smudges', 'tiger', 'giraffe', 'zebra', 'flecks', 'tabby', 'strands', 'shaggy']), LONG = new Set(['strands', 'shaggy']); // long hair hangs up to the head
// Where one coat gives way to another its spots and stripes get smaller until they are gone; they never crumble. `left` says how much of the pattern is left, from 1 to 0.
const thinned = (mark, left) => (x, y, v, t, n) => {
  const q = left(x, y, t, n); if (q >= 1) return mark(x, y, v, t, n); if (q <= .38) return v; // smaller than this they would be crumbs
  const d = Math.round((1 - q) * 4.4 * FINE), e = (1 - q) * .034, dark = (x, y, t) => mark(x, y, 4, t, n) < 4;
  return dark(x, y, t) && dark(x - d, y, t) && dark(x + d, y, t) && dark(x, y - d, t - e) && dark(x, y + d, t + e) ? mark(x, y, v, t, n) : Math.round(lerp(v, Math.max(v, mark(x, y, v, t, n)), q * 2 - 1));
};
const above = (T, y) => { T.fill(-1, Math.max(0, Math.round(zy(y))) * W); return T; };   // nothing below the ground
const blank = () => new Int8Array(W * H).fill(-1);

// A limb, neck, body or tail: a round tube with a changing radius, lit as a solid form.
const solidTube = (P, o) => tube(P, o);
const DEPTH = new Float32Array(W * H), OWNER = new Int16Array(W * H), NEAR = new Float32Array(W * H);
function tube(P, o = {}) {
  const S = spline(P, o.fine).map(([x, y, r]) => [zx(x), zy(y), r * Z]), T = blank(), D = DEPTH, fur = (o.fur || 0) * FINE, radius = [], even = o.even && fur ? S.map(s => Math.max(.6, s[2]) + fur * (o.belly ? .5 : .3)) : null;
  let run = 0, x0 = W, x1 = -1, y0 = H, y1 = -1;
  S.forEach((s, k) => {
    if (k) run += Math.hypot(s[0] - S[k - 1][0], s[1] - S[k - 1][1]);
    const R = Math.max(.6, s[2]) + (fur ? (o.belly ? fur : fur * .6) * (1 - (run / FINE % 7) / 7) : 0); radius.push(R);
    x0 = Math.min(x0, Math.max(0, Math.floor(s[0] - R))); x1 = Math.max(x1, Math.min(W - 1, Math.floor(s[0] + R))); y0 = Math.min(y0, Math.max(0, Math.floor(s[1] - R))); y1 = Math.max(y1, Math.min(H - 1, Math.floor(s[1] + R)));
  });
  for (let y = y0; y <= y1; y++) D.fill(-1, y * W + x0, y * W + x1 + 1);
  S.forEach(([sx, sy], k) => { // first find which ball of the tube is nearest at each pixel
    const R = radius[k], RR = R * R;
    for (let y = Math.max(0, Math.floor(sy - R)), yn = Math.min(H - 1, sy + R); y <= yn; y++) {
      const dy = y + .5 - sy, room = RR - dy * dy; if (room < 0) continue; const half = Math.sqrt(room);
      for (let x = Math.max(0, Math.ceil(sx - half - .5)), xn = Math.min(W - 1, sx + half - .5), i = y * W + x; x <= xn; x++, i++) { const dx = x + .5 - sx, zz = room - dx * dx; if (even) { const e = zz - RR + even[k] ** 2; if (D[i] < 0 || e > NEAR[i]) { NEAR[i] = e; OWNER[i] = k; } D[i] = Math.max(D[i], zz); } else if (zz > D[i]) { D[i] = zz; OWNER[i] = k; } }
    }
  });
  for (let y = y0; y <= y1; y++) for (let x = x0, i = y * W + x0; x <= x1; x++, i++) { // then shade it once
    if (D[i] < 0 || OWNER[i] < (o.from || 0) * S.length || (o.inside && o.inside[i] > (o.near ? (Math.sqrt(D[i]) + o.near * Z) ** 2 : D[i]))) continue; // `inside`: where another part is nearer, that part shows
    const k = OWNER[i], R = even ? Math.max(even[k], Math.hypot(x + .5 - S[k][0], y + .5 - S[k][1])) : radius[k], dx = x + .5 - S[k][0], dy = y + .5 - S[k][1], z = Math.sqrt(Math.max(0, R * R - dx * dx - dy * dy));
    let l = (dx / R) * L[0] + (dy / R) * L[1] + (z / R) * L[2];
    if (o.hatch !== 0) l += (((wx(x) * 2 + wy(y) * 3) % 7) / 7 - .5) * (o.hatch || .07);
    let v = l > .8 ? 4 : l > .4 ? 3 : l > -.02 ? 2 : 1;
    if (o.belly && dy / R > o.belly + [0, .05, .1, .15, .1, .05][(wx(x) >> 1) % 6]) v = Math.min(5, Math.max(3, v + 2));
    if (o.mark) { const [mx, my, mn = dy] = o.hold ? o.hold(wx(x), wy(y), k / S.length, dx, dy, k) : [wx(x), wy(y)]; v = o.mark(mx, my, v, k / S.length, mn / R); }
    T[i] = Math.max(v ? 1 : 0, Math.min(5, v + (o.add || 0)));
  }
  return T;
}
function poly(T, raw, tone) {
  const pts = raw.map(([x, y]) => [zx(x), zy(y)]);
  const ys = pts.map(p => p[1]);
  for (let y = Math.max(0, Math.floor(Math.min(...ys))); y <= Math.min(H - 1, Math.max(...ys)); y++) {
    const X = [], c = y + .5;
    pts.forEach((a, i) => { const b = pts[(i + 1) % pts.length]; if ((a[1] <= c) !== (b[1] <= c)) X.push(a[0] + (c - a[1]) / (b[1] - a[1]) * (b[0] - a[0])); });
    X.sort((a, b) => a - b);
    for (let k = 0; k + 1 < X.length; k += 2) for (let x = Math.max(0, Math.ceil(X[k] - .5)); x <= Math.min(W - 1, X[k + 1] - .5); x++) T[y * W + x] = tone;
  }
  return T;
}
const bend = (a, b, l1, l2, side) => {           // two-bone joint between a and b
  const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.min(Math.hypot(dx, dy), l1 + l2 - .1) || 1, k = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - k * k));
  return [a[0] + dx / d * k - dy / d * h * side, a[1] + dy / d * k + dx / d * h * side];
};

// ---- species, as swappable genes ----
export const BODY = {
  wolf: { fold: 0, hip: [-29, -45, 12], mid: [-5, -43, 11.5], chest: [19, -45, 16], leg: 1, belly: .5, fur: 1.6, paw: 'dog' },
  lion: { hip: [-32, -44, 14], mid: [-5, -42, 13.5], chest: [20, -45, 17.5], leg: 1.28, belly: .58, fur: 0, paw: 'cat', under: 10 },
  ...BODIES, ...BODIES_B,
};
// Eyes are tiny pixel maps: K rim, A iris, D iris in shade, P pupil, W glint.
const EYE = {
  wolf: ['KKK.......', '.KKKKK....', '..KDDPKKK.', '...KAWPKKK', '....KKKK..'],
  lion: ['KKKK......', '.KKKKKKK..', '..KADPDKK.', '..KAAPWK..', '...KKKKKK.'],
  ...EYES, ...EYES_B,
};
export const HEAD = {
  wolf: {
    neck: [13, 9.5], at: [45, -67], ear: 'wolf', eye: [7, -4], eyeMap: 'wolf', iris: ['#ffc23a', '#c97a1e'],
    shape: [[-12, -2], [-9, -9], [-1, -12], [7, -9], [12, -5], [23, -3], [27, -1], [27, 3], [22, 4], [14, 3], [8, 5], [5, 9], [1, 12], [-7, 15], [-9, 10], [-15, 10], [-14, 4]],
    planes: [[4, [[-9, -9], [-1, -12], [7, -9], [11, -6], [0, -7]]], [2, [[-12, -1], [-4, -5], [4, -4], [12, -3], [22, -1], [12, 0], [2, 1], [-6, 4], [-13, 5]]], [5, [[4, 1], [12, 0], [24, 1], [26, 3], [22, 4], [14, 3], [8, 5], [5, 9], [1, 12], [-7, 14], [-6, 7]]]],
    nose: [[23, -4], [27, -4], [29, -2], [28, 1], [25, 1]], wrinkles: [[15, -3], [18, -2]],
    lip: [[27, 3], [22, 4], [14, 3], [8, 5], [5, 8]], fangs: [[23, 6, 3], [19, 2, 2], [16, 3, 2], [13, 2, 2], [10, 2, 2]], lipY: 4,
    jaw: { at: [4, 8], rest: .1, tone: 3, p: [[-3, -1], [9, 0], [19, -1], [20, 1], [17, 4], [8, 6], [-1, 6]], teeth: [[17, 5, 2], [13, 2, 2], [10, 2, 2], [7, 2, 2]] },
  },
  lion: {
    nod: [.14, .45, .7, 10], neck: [16, 13], at: [43, -64], shut: 1.6, ear: 'round', eye: [9, -5], eyeMap: 'lion', iris: ['#ffd84f', '#d3922a'],
    shape: [[-13, -3], [-8, -12], [1, -14], [8, -12], [14, -9], [22, -8], [27, -6], [28, -1], [26, 4], [20, 5], [13, 4], [9, 7], [4, 11], [-5, 13], [-13, 7]],
    planes: [[4, [[-8, -12], [1, -14], [8, -12], [14, -9], [22, -8], [21, -5], [12, -6], [2, -9]]], [2, [[-13, 1], [-6, 3], [2, 5], [8, 7], [4, 11], [-5, 13], [-13, 7]]], [5, [[13, -1], [18, -3], [24, -3], [28, -1], [26, 4], [20, 5], [13, 4], [11, 2]]], [5, [[5, 0], [12, 0], [11, 2], [6, 3]]]],
    nose: [[22, -8], [27, -7], [28, -4], [25, -2], [22, -4]], whiskers: [[17, 1], [20, 0], [19, 3]],
    lip: [[26, 4], [20, 5], [13, 4], [9, 7], [6, 9]], fangs: [[23, 7, 3], [19, 2, 2], [16, 2, 2], [13, 2, 2]], lipY: 5,
    jaw: { at: [4, 9], rest: .1, tone: 4, p: [[-3, 0], [9, 0], [20, -1], [22, 2], [20, 6], [12, 8], [-1, 7]], teeth: [[18, 6, 3], [14, 2, 2], [11, 2, 2], [8, 2, 2]] },
  },
  ...HEADS, ...HEADS_B,
};
// Every neck is slim and grows smoothly out of the body. Those that already did are only trimmed a little.
const slim = D => { const [k, m, rise] = D.flow ? [.92, .908, 0] : [.8, .77, .1]; return { ...D, neck: [D.neck[0] * k, D.neck[1] * m], rise, flow: 1 }; };
for (const id of Object.keys(HEAD)) HEAD[id] = slim(HEAD[id]); // copies: the other set of sprites starts from the same heads


// The highest and lowest point of an outline at this x.
const across = (P, x) => { const Y = P.flatMap(([x0, y0], i) => { const [x1, y1] = P[(i + 1) % P.length]; return (x0 <= x) === (x1 <= x) ? [] : [y0 + (x - x0) / (x1 - x0) * (y1 - y0)]; }); return [Math.min(...Y), Math.max(...Y)]; };
const LX = L[0], LY = Math.sign(L[1]);
const REST = { dx: 0, dy: 0, tilt: 0, head: 0, hx: 0, hy: 0, jaw: 0, tail: 0, paw: [0, 0], far: [0, 0], rear: [0, 0, 0], rearFar: [0, 0, 0], brow: 0, blink: 0, turn: 1, lick: 0, trunk: 0, swell: 0 }; // turn -1 looks back over its shoulder, and what lies between is the head on its way round
// Beaten: flat on the ground with crossed-out eyes, exactly as it lies at the feast.
export const flat = foe => {
  const B = foe.bodyData || BODY[foe.body], D = foe.headData || HEAD[foe.head], dy = 1 - Math.max(...[B.hip, B.mid, B.chest].map(v => v[1] + v[2])), chin = Math.max(...D.shape.map(v => v[1]), ...(D.trunk && D.tusks ? D.tusks.flat().map(v => v[1] + v[2]) : [])); // big tusks prop the head up
  return { dead: 1, dy, hy: -1 - chin - D.at[1] - dy, hx: 5, head: .08, jaw: .3, tail: -.3, tick: 3, paw: [26, 0], far: [16, 0], rear: [-14, 0, 0], rearFar: [-20, 0, 0] };
};
const fallen = (g, { shift, drop = 0, flip, out, shed, tusks }) => { const px = draw(g, { ...flat(g), lying: true, shift, drop, flip, out, shed, tusks }); px.fill(0, Math.min(H, GY + drop + 1) * W * 4); return px; }; // nothing sinks into the floor
// Halfway between its front paws in this pose, from the point it stands on. Everything held in them hangs there.
export const handsOf = (g, { paw = [0, 0], far = [0, 0], tilt = 0 } = {}) => {
  const B = g.bodyData || BODY[g.body], [wide, low] = B.reach || [1, 1], up = B.paw === 'hoof' || B.paw === 'pad' ? Math.min(1, Math.max(0, -tilt / .3)) : 0, size = (g.size || 1) * FINE;
  return [((B.foreX ?? 21) - 4 + (paw[0] + far[0]) / 2 * wide) * size, -(paw[1] + far[1]) / 2 * (low + (1 - low) * up) * size];
};
// A striking front paw goes no further than the arm is long, bones and a good stretch. Not for apes, nor for two paws closing around something.
const ARM = 1.24;
const braced = (B, p) => B.high && p.paw[0] < 0 && p.far[0] > 0 && p.paw[1] > -6 && p.far[1] > -6; // then its far foot stays behind its beard
// How low an animal on paws stands: 1 with the shoulder of a wolverine or lower, 0 from a cat up. A low one strikes from the shoulder forward, under its own jaw, and no further than its real arm.
const lowly = B => (B.paw === 'hoof' || B.paw === 'pad' || PAWS_B[B.paw]?.arm ? 0 : Math.min(1, Math.max(0, (39 + B.chest[1]) / 3)));
// `under`: how much lower than the others it strikes with one paw, so that its arm stays clear of its chin. The head goes up a little too.
// So it rears a little and holds its head up and forward over the arm, instead of pulling it back into the body.
// `high`: how much higher a heavy bearded head is held while a hoof is up in front of it, so that the leg can be followed from the shoulder.
const overArm = (B, p) => {
  if (B.high && !p.dead && !p.wince) { const q = Math.min(1, Math.max(0, (-p.paw[1] - 6) / 8)); p = { ...p, hy: p.hy - B.high * q, head: p.head * (1 - .5 * q), hx: braced(B, p) ? p.hx + 4 : p.hx }; }
  if (B.under && !p.dead && !p.wince && p.hx < 0) { const [x, y] = p.paw, q = Math.min(1, Math.max(0, (p.far[1] + 20) / 8)) * Math.min(1, -p.hx / 2) * Math.min(1, Math.max(0, (Math.hypot(Math.max(0, x), y) - 12) / 12)), down = B.under * q * Math.min(1, Math.max(0, x / 24)) * Math.min(1, Math.max(0, (-y - 6) / 12)); p = { ...p, paw: [x, y + down, ...p.paw.slice(2)], hy: p.hy - 6 * q, head: p.head - .08 * q, jaw: p.jaw * (1 - .35 * q) }; }
  const w = p.dead || p.hx >= 0 ? 0 : lowly(B) * Math.min(1, -p.hx / 2) * Math.min(1, Math.max(0, (Math.max(...[p.paw, p.far].map(([x, y]) => Math.hypot(Math.max(0, x), y))) - 12) / 12));
  return w ? { ...p, tilt: Math.min(p.tilt, Math.max(-.2, p.tilt - .1 * w)), hx: p.hx + (1 - p.hx) * w, hy: p.hy - 7 * w, jaw: p.jaw * (1 - .35 * w) } : p;
};
const struck = (B, [sx, sy], [x, y], far, much = 1) => {
  const low = lowly(B), air = y < -6; if (low && air) y += (Math.max(y, sy + 11) - y) * low; // not above the shoulder
  if (PAWS_B[B.paw]?.arm || y > -6 + 4 * low || ((B.paw === 'bear' || B.paw === 'hoof') && far[1] < -6)) return [x, y];
  const [dx, dy] = [B.foreX + x - 1 - sx, y - 8 - sy], long = Math.hypot(dx, dy), most = (low ? (B.seg[2] + B.seg[3]) * ARM : Math.max((B.seg[2] + B.seg[3]) * ARM, -B.chest[1] * .95)) * much * (B.stretch || 1), k = Math.min(1, most / long);
  return [sx + dx * k + 1 - B.foreX, Math.min(low && air ? -7 : -3, sy + dy * k + 8)];
};
// A kicking foot goes no further than the leg is long.
const FAMILY = { hoof: [1.02, 1.01, 4], pad: [1.03, 1.01, 0], cat: [1.09, 1.02, 3], dog: [1.09, 1.02, 3], bear: [1.06, 1.02, 0] }; // per kind of foot: how much longer than standing a hind and a front leg may get, and how far forward the hind foot stands
const tuckOf = B => (FAMILY[B.paw] && (B.fold ?? 1) ? FAMILY[B.paw][2] : 0);
const kicked = (B, hip, [x, y], a) => {
  if (a <= 0) return [x, y];
  const [u, v] = B.hock, dx = x + u * Math.cos(a) - v * Math.sin(a) - hip[0], dy = y + u * Math.sin(a) + v * Math.cos(a) - hip[1], over = 1 - Math.min(1, ((B.seg[0] + B.seg[1]) * (B.kick || 1) - .5) / Math.hypot(dx, dy));
  return [x - dx * over, y - dy * over];
};
// The trunk hangs from the brow and swings up as the mouth opens. p.trunk aims it, whatever the head does: 0 lets it hang, then from straight down (.01) forward and up (3.1) and over its back.
export const trunkOf = (D, p) => {
  const flung = p.wince && !p.trunk, u = flung ? 0 : Math.min(1, p.jaw * 1.6), P = D.trunk.map(([x, y, q], i) => [x + i * i * 1.6 * u, y - i * i * 3.2 * u, q]);
  if (flung) p = { ...p, trunk: .6 }; // in pain it is thrown out in front, and its end flops down
  if (!p.trunk) return P;
  const much = Math.min(1, p.trunk / .6), out = [P[0]];
  for (let i = 1; i < P.length; i++) {
    const [dx, dy] = [P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]], long = Math.hypot(dx, dy) * (1 + .3 * much), hangs = Math.atan2(dx, dy), goes = (flung ? 2.3 - i * .6 : p.trunk + (i - 2.2) * .28) + p.head + p.tilt; // it curls toward the tip
    const a = hangs + (goes - hangs) * much; out.push([out[i - 1][0] + Math.sin(a) * long, out[i - 1][1] + Math.cos(a) * long, P[i][2]]);
  }
  return out;
};
// Rolled up it is one ball, and leaning turns the whole of it. The head is tucked in at the front, eyes shut.
// A heavy head on a thick neck hardly turns on the spot when it goes down: the neck reaches forward instead. nod: from how much turn on, how much of the rest is left, how much of the way down, and how far forward for each turn.
// A head without its own value goes by its size and the length of its neck: a short neck turns hardly further than .26 and reaches, a long one swings as it always did.
const nods = (B, D, p) => {
  const much = p.head - .26, X = D.shape.map(v => v[0]), long = Math.max(...X) - Math.min(...X), short = Math.max(0, Math.min(1, (.95 - Math.hypot(D.at[0] - B.chest[0], D.at[1] - B.chest[1]) / long) / .15));
  return much <= 0 || !short ? p : { ...p, head: p.head - much * .7 * short, hy: p.hy > 0 ? p.hy * (1 - .6 * short * Math.min(1, much / .2)) : p.hy, hx: p.hx + long * .5 * much * short };
};
const nodded = (B, D, p) => {
  if (p.wince && !p.dead && p.head < 0) { const L = Math.min(.4, D.lifts ?? .4); return { ...p, head: p.head * (.5 + .5 * L), hy: p.hy * L, hx: Math.max(-1, p.hx) - 9 * p.head * (1 - L) }; } // in pain the face goes back, not the neck: that leans forward, or it would stand up like a post
  if (D.lifts !== undefined && !p.dead && p.head < 0) return { ...p, head: p.head * (.55 + .45 * D.lifts), hy: p.hy * D.lifts, hx: p.hx - 5 * p.head * (1 - D.lifts) }; // a short neck does not stand up like a post: the face tips back and comes forward
  if (p.dead || p.head <= 0) return p;
  if (D.duck && p.paw[0] < 0 && p.far[0] > 0 && p.far[1] > -6) p = { ...p, hy: p.hy + D.duck * Math.min(1, Math.max(0, p.dy) / 6) }; // a head held high comes down when it braces
  if (!D.nod) return nods(B, D, p);
  const [from, left, drop, out] = D.nod;
  return { ...p, head: Math.min(p.head, from) + Math.max(0, p.head - from) * left, hy: p.hy > 0 ? p.hy * drop : p.hy, hx: p.hx + out * p.head };
};
// However low it ducks, its belly stays off the ground: short legs bend less.
const clear = (B, D, given, shag) => {
  const p = nodded(B, D, overArm(B, given));
  if (p.dead || p.dy <= 0) return p;
  const c = Math.cos(p.tilt), s = Math.sin(p.tilt), low = Math.max(...[B.hip, B.mid, B.chest].map(([x, y, r]) => -44 + x * s + (y + 44) * c + r));
  const hair = Math.max(-99, ...(shag || []).flatMap(([P]) => P.map(([, y, r]) => y + r))), room = Math.max(0, Math.min(-Math.max(3, -low * .38) - low, -7 - hair)), deep = Math.min(1, room / p.dy); // it keeps some leg to stand on, and what cannot crouch far does not tuck its head as deep either
  return { ...p, dy: Math.min(p.dy, room), head: p.head > 0 ? p.head * (.55 + .45 * deep) : p.head, hy: p.hy > 0 ? p.hy * (.3 + .7 * deep) : p.hy };
};
const balled = (B, D, p, g) => {
  if (D.ajar && !p.dead && !(p.jaw > D.ajar)) p = { ...p, jaw: D.ajar }; // a mouth that never quite shuts
  if (!p.ball) return [B, D, clear(B, D, p, g.shag)];
  const R = Math.max(B.hip[2], B.mid[2], B.chest[2]) + (B.shell || 0);
  return [{ ...B, hip: [-1, -44, R], mid: [0, -44, R], chest: [1, -44, R], ball: R }, { ...D, at: [R * .5, -44 + R * .34], bow: null, rise: 0 }, { ...p, dy: p.dy + 44 - R, head: 2.3, hx: 0, hy: 0, jaw: 0, turn: 1, blink: true }];
};
// Where everything it strikes with is in this pose, without drawing it: how far ahead of the point it stands on, and how high.
const BEARD = [[4, 4, 5], [3, 14, 4.5], [1, 23, 1]]; // from the chin down
export const pointsOf = (g, pose = {}) => {
  const [B, D, p] = balled({ hindX: -35, foreX: 21, hock: [-4, -15], seg: [19, 17, 17, 17], ...(g.bodyData || BODY[g.body]) }, g.headData || HEAD[g.head], { ...REST, ...pose, ...g.look?.pose?.({ ...REST, ...pose }) }, g), c = Math.cos(p.tilt), s = Math.sin(p.tilt), size = (g.size || 1) * FINE;
  const b = (x, y) => [p.dx + x * c - (y + 44) * s, p.dy - 44 + x * s + (y + 44) * c], at = ([x, y]) => [x * size, -y * size];
  const [wide, low] = B.reach || [1, 1], up = B.paw === 'hoof' || B.paw === 'pad' ? Math.min(1, Math.max(0, -p.tilt / .3)) : 0, step = low + (1 - low) * up, R = B.hindLeg ? { ...B, ...B.hindLeg } : B, long = (R.seg[0] + R.seg[1]) / 36;
  const [cx, cy, cr] = B.chest, [hx, hy, hr] = B.hip, neck = b(cx + 4, cy - 5), nape = carried(b, B, D, p, g), a = p.head + p.tilt;
  const h = ([x, y]) => [nape[0] + x * Math.cos(a) - y * Math.sin(a), nape[1] + x * Math.sin(a) + y * Math.cos(a)];
  // The mouth: the tip of the lower jaw, and the spot between the jaws that they close on.
  const J = D.jaw, open = Math.min(1, Math.max(0, p.jaw) / .3), ja = J.rest * open + p.jaw, j = ([x, y]) => h([J.at[0] + x * Math.cos(ja) - y * Math.sin(ja), J.at[1] - (D.shut ?? 3) * (1 - open) + x * Math.sin(ja) + y * Math.cos(ja)]);
  const [lip, chin, hinge] = [h(D.lip[0]), j(J.p[2]), h(J.at)], jaws = [0, 1].map(i => (lip[i] + chin[i]) * .35 + hinge[i] * .3);
  const kick = kicked(R, b(hx - 1, hy + 3), [B.hindX - 4 + tuckOf(R) + p.rear[0] * long * (p.rear[2] > 0 && R.kick || 1), p.rear[1] * long], (p.rear[2] || 0) * (R.flick || 1)), toes = B.foreX + 4 + Math.max(-3, (B.apart ?? 13) - 1);
  const points = { size, step, long, toes: at([toes, -2]), shoulder: at(b(cx + 9, cy + 4)), arm: at(b(cx + 2, cy + 7)), chin: at(chin), low: at(g.beard ? j((D.beardAt || BEARD).at(-1)) : chin), jaws: at(jaws), neck: at(neck), nape: at(nape), mouth: at(h(D.trunk ? trunkOf(D, p).at(-1) : D.lip[0])), lip: at(h(D.lip[0])), skull: at(h([12, -6])), chest: at(b(cx + cr, cy)), rump: at(b(hx - hr, hy)), paw: at((([x, y]) => [B.foreX + 5 + x, y - 3])(struck(B, b(cx + 2, cy + 7), [p.paw[0] * wide, p.paw[1] * step], p.far))), hip: at(b(hx - 1, hy + 3)), hind: at([kick[0] + (R.flick ? Math.min(0, 11 * Math.cos((p.rear[2] || 0) * R.flick)) : 0), kick[1] - 3]) };
  return B.ball ? { ...points, ...Object.fromEntries(['low', 'lip', 'chin'].map(name => [name, [points[name][0], Math.max(12 * size, points[name][1])]])) } : points; // it rolls over its own nose, not into the ground
};
// A ball with horns or ears rolls over them: whatever sticks out lifts it off the ground. It is drawn in the air and set down.
const ALOFT = 70, HIGHEST = 34; // enormous antlers sink into the ground a little
const landed = (px, floor, out) => {
  const any = y => px.subarray(y * W * 4, (y + 1) * W * 4).some(v => v);
  let low = H - 1; while (low > 0 && !any(low)) low--;
  const down = Math.max(floor - low, ALOFT - HIGHEST), row = W * 4, moved = new Uint8ClampedArray(px.length);
  moved.set(px.subarray(Math.max(0, -down) * row, Math.min(H, H - down) * row), Math.max(0, down) * row); moved.fill(0, (floor + 1) * row);
  for (const spot of Object.values(out || {})) if (Array.isArray(spot)) spot[1] += down;
  return moved;
};
// The neck swings from the shoulder when the head goes up or down, and takes the head along; the rest of the turn happens at the skull.
// It can stretch a little but never shrinks: a head pulled back swings with it instead of sinking into the body. And no nose goes into the ground.
const SWING = .45, swung = p => (p.wince && p.head < 0 ? -p.tilt * .9 : SWING * Math.tanh(p.head * .75 / SWING)), still = p => p.dead || p.turn !== 1 || Math.abs(p.head) < .02 && Math.abs(p.hx) + Math.abs(p.hy) <= 1.5;
const carried = (b, B, D, p, g) => {
  const A = b(...D.at); if (still(p)) return [A[0] + p.hx, A[1] + p.hy];
  const S = b(...B.chest), x = A[0] - S[0], y = A[1] - S[1], c = Math.cos(swung(p)), s = Math.sin(swung(p)), long = Math.hypot(x, y), to = [x * c - y * s + p.hx, x * s + y * c + p.hy], much = Math.max(1, Math.min(long * .8, long - 14) / (Math.hypot(...to) || 1)), paws = Math.max(p.wince || p.head <= 0 ? 0 : 8 * Math.max(0, 1 - 2 * (D.chinLow || 0)) * lowly(B) * Math.min(1, Math.max(0, 1 + p.paw[1] / 6)), 9 * (1 - (D.chinLow || 0)) * Math.min(1, Math.max(0, -p.paw[0] / 5)) * Math.min(1, Math.max(0, p.far[0] / 7)) * Math.min(1, Math.max(0, p.dy))); // braced, with a front paw under the chin, it holds its chin clear of the claws, and a low animal does so whenever it stands on them
  const a = p.head + p.tilt, floor = b(0, -44)[1] + 44 - p.dy, at = [S[0] + to[0] * much, S[1] + to[1] * much], J = D.jaw, open = Math.min(1, Math.max(0, p.jaw) / .3), ja = J.rest * open + p.jaw, jaw = ([u, v]) => [J.at[0] + u * Math.cos(ja) - v * Math.sin(ja), J.at[1] - (D.shut ?? 3) * (1 - open) + u * Math.sin(ja) + v * Math.cos(ja)];
  const low = Math.max(...[...D.shape, jaw(J.p[2]), ...(g.beard ? [jaw((D.beardAt || BEARD).at(-1))] : [])].map(([u, v]) => u * Math.sin(a) + v * Math.cos(a)));
  const proud = B.proud || D.proud, hump = proud && !B.ball && !p.dead ? Math.min(...[B.chest, B.mid].map(([x0, y0, r0]) => b(x0, y0)[1] - r0)) : 0, high = proud ? Math.max(...D.shape.map(([u, v]) => -(u * Math.sin(a) + v * Math.cos(a)))) : 0, room = proud ? Math.min(9, B.chest[1] - B.chest[2] - D.at[1] - Math.min(...D.shape.map(v => v[1]))) : 0; // on a high shoulder the head never sinks behind the hump
  if (hump && at[1] - high > hump - room) at[1] = hump - room + high + (at[1] - high - hump + room) * .1;
  return [at[0], B.ball ? at[1] : Math.min(at[1], Math.max(floor - 4.2 - paws - (g.mane?.endsWith('Mane') ? 9 : 0) - Math.max(0, -(p.rise || 0)) / (g.size || 1) - low, A[1] - Math.max(0, p.dy)))];
};
// It leaves the shoulder the way it always does and meets the skull the way the skull points, so it arches in between: how far, at each step along it. The deeper it goes, the more it simply hangs.
const necksCurve = (b, B, D, p, start, end, now) => {
  if (still(p)) return () => 0;
  const [ax, ay] = b(...D.at), was = Math.atan2(ay - start[1], ax - start[0]), is = Math.atan2(now[1] - start[1], now[0] - start[0]), gap = Math.hypot(end[0] - start[0], end[1] - start[1]), slope = v => Math.tan(Math.max(-1.1, Math.min(1.1, v)));
  const out = slope(was - is) * Math.max(0, 1 - Math.abs(was - is) / 1.3), into = slope(p.head - (is - was));
  return t => gap * ((t ** 3 - 2 * t * t + t) * out + (t ** 3 - t * t) * into);
};
// A face wears the same coat as the body. Hair lies back from the nose and hangs lower on the cheek, so every shade ends in locks along it; then comes the body's own pattern of hair, or single hairs, or the folds of a thick skin.
// how far a shade runs out, how wide a lock is, how steeply it hangs, then single hairs: how long, how many darker, how many lighter; all in dots
const COATED = { scales: [0, 1, 0], hexes: [0, 1, 0], fur: [5, 1.5, .2, 5, .11, .04], short: [3.4, 1, .12, 3, .035, .012], strands: [6, 2, .7], shaggy: [5, 2, .5], bristle: [3.4, 1, .15, 3, .07, .07], hide: [2.4, 1, .2] };
COATED.craggy = COATED.hide; // the juggernaut's
const dice = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };
const SLEEK = new Set(['silver', 'dusk', 'mantle', 'skunk', 'folds', 'black', 'maned']); // coats without single hairs
const BANDS = new Set(['skunk', 'mantle', 'mantleNeck']);
const FLECKED = new Set(['flecksLeg', 'rosetteLeg', 'hyenaLeg']); // a raised forearm shows its flat side: the spots run on down to the paw
const SPOTTED = new Set(['flecks', 'dots', 'smudges', 'inkSpots', 'cheetah', 'spots', 'hyena']);
// Every head wears the coat of its own animal: long hair, short hair or thick skin. A head that was drawn with a coat of its own keeps that one.
const coatOf = (g, D) => { if (D.coat) return D.coat; const own = BEASTS[g.head] || g, B = BODY[own.body] || {}; return own.legMark === 'creases' || own.head === 'armadillo' ? 'hide' : COATED[own.mark] ? own.mark : (B.fur || 0) < 1 ? 'short' : 'fur'; };
const worked = (T, D, kind, mark, into, spot, dot, plain) => { // plain: how much single hair the rest of it shows
  const [run, wide, hang, long = 0, ...hairs] = COATED[kind], [dark, light] = hairs.map(v => v * plain), pattern = MARKS[kind], was = T.slice(), [ex, ey] = D.eye, [mx, my] = D.lip[0], rear = Math.min(...D.shape.map(v => v[0])), spots = SPOTTED.has(mark) && thinned(MARKS[mark], (x, y) => 1.5 - .95 * Math.max(0, ((x - 400) / dot - rear) / (ex - rear))); // its spots run on from the neck and are gone before the eye
  if (!D.coat) { // where a face is one flat colour it is lit like the body: paler along the top, darker underneath, and the shades meet in the same grain
    const [low, high] = [rear, Math.max(...D.shape.map(v => v[0]))], rims = Array.from({ length: 41 }, (_, k) => across(D.shape, low + (high - low) * (k + .5) / 41));
    for (let i = 0; i < T.length; i++) if (was[i] === 3) {
      const X = i % W, Y = (i - X) / W, [u, v] = into(X, Y), [crown, chin] = rims[Math.max(0, Math.min(40, Math.floor((u - low) / (high - low) * 41)))]; if (!(chin > crown)) continue;
      const n = (v - crown) / (chin - crown) * 2 - 1 + (((wx(X) * 2 + wy(Y) * 3) % 7) / 7 - .5) * .16; was[i] = n < -.62 ? 4 : n > .3 ? 2 : 3;
    }
  }
  for (let i = 0; i < T.length; i++) {
    if (was[i] < 0) continue;
    const X = i % W, [u, v] = into(X, (i - X) / W); if (Math.hypot(u - ex, v - ey) * dot < 5.5) continue; // clear round the eye
    const slope = hang + .03 * (v + 10), lane = Math.floor((v + u * slope) * dot / wide), calm = D.coat ? 1 : Math.min(1, Math.max(.25, (Math.hypot(u - mx, v - my) * dot - 4) / 10)), far = dice(lane, 1) * run * calm / Math.hypot(1, slope) / dot, from = was[spot(u + far, v - slope * far)];
    let t = from > 0 && was[i] > 0 ? from : was[i];
    if (t > 0 && pattern) t = pattern(Math.round(u * dot) + 400, Math.round(v * dot) + 400, t, .5, 0);
    else if (t > 0 && long) { const k = dice(lane, 7 + Math.floor((u * dot + dice(lane, 3) * long) / long)); if (k < dark * calm) t = was[i] > 4 ? t : Math.max(1, t - 1); else if (k > 1 - light * calm) t = Math.min(4, t + 1); }
    else if (t > 0) { // thick skin: two bags under the eye, and folds across the muzzle and the cheek
      const q = Math.hypot(u - ex, (v - ey) * 1.25) * dot, bend = u * dot * .9 + Math.sin(v * .5) * 1.6 + 60, fold = bend % 7, k = dice(Math.floor(bend / 7), Math.floor((v * dot + 40) / 9));
      if (v > ey + 1 && q > 7 && q < 13 && (q - 7) % 4 < 1 || !D.smooth && fold < 1 && k < .42) t = Math.max(1, t - 1); else if (!D.smooth && fold < 2 && k < .16) t = Math.min(4, t + 1);
    }
    if (spots && t > 0) t = spots(Math.round(u * dot) + 400, Math.round(v * dot) + 400, t, .3, 0);
    T[i] = t;
  }
};
export function draw(g, pose = {}) {
  if (pose.fallen) return fallen(g, pose);
  L = [pose.flip ? -LX : LX, Math.abs(L[1]) * LY, L[2]];   // keep the sun on the left when the sprite is mirrored
  Z = (g.size || 1) * FINE; OX = pose.shift || 0; OY = (pose.drop || 0) - (pose.ball ? ALOFT : 0);
  const [B, D, p] = balled({ hindX: -35, foreX: 21, hock: [-4, -15], seg: [19, 17, 17, 17], shin: 1, ...(g.bodyData || BODY[g.body]) }, g.headData || HEAD[g.head], { ...REST, ...pose, ...g.look?.pose?.({ ...REST, ...pose }) }, g), out = new Layer(), k = B.leg, c = Math.cos(p.tilt), s = Math.sin(p.tilt);
  const b = (x, y) => [GX + p.dx + x * c - (y + 44) * s, GY + p.dy - 44 + x * s + (y + 44) * c];
  const hold = (x, y) => { const q = g.size || 1, u = x - 116 - p.dx * q, v = y - 192 - (p.dy - 44) * q; return [lap(Math.round(116 + u * c + v * s)), lap(Math.round(192 - 44 * q - u * s + v * c))]; }; // spots and stripes sit on the skin: they move and lean with the body
  const a3 = (v, r) => [...v, r];
  const [hx, hy, hr] = B.hip, [mx, my, mr] = B.mid, [cx, cy, cr] = B.chest;

  const foreB = B, rearB = B.hindLeg ? { ...B, ...B.hindLeg } : B, flatOn = B => B.paw === 'pad' || B.paw === 'bear' || PAWS_B[B.paw]; // some crosses have front legs from one parent and hind legs from the other
  const own = PAWS_B[B.paw], flat = flatOn(B), leg = (P, o, floor) => above(tube(P, B.fine ? { ...o, fine: B.fine } : o), floor || GY); // a folded elbow never goes into the ground
  const spun = ([x, y], a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)]; // a kicking foot turns its sole to the target
  // And on a leg every point looks itself up on the same leg standing still: as far along it and as far across, so a raised or bent leg takes its spots and stripes with it. As it rises it rolls, so what sat on its back edge comes round to the side we see and is not lost underneath.
  const strides = (now, stood) => {
    const S = spline(now), S0 = spline(stood), at = (S, u) => S[Math.max(0, Math.min(S.length - 1, Math.round(u * (S.length - 1))))], way = (S, u) => { const a = at(S, u - .06), b = at(S, u + .06); return Math.atan2(b[1] - a[1], b[0] - a[0]); };
    const turns = Array.from({ length: 33 }, (_, i) => way(S0, i / 32) - way(S, i / 32));
    return (x, y, t, dx, dy) => { const a = turns[Math.round(t * 32)], q = at(S0, t), down = dx * Math.sin(a) + dy * Math.cos(a), roll = Math.sin(Math.max(-1.57, Math.min(1.57, a))) * q[2] * Z * 1; return [lap(Math.round(wx(zx(q[0])) + dx * Math.cos(a) - dy * Math.sin(a) - roll)), lap(Math.round(wy(zy(q[1])) + down)), down]; };
  };
  const limb = joints => { kit.limbs.push(joints); g.look?.limb?.(kit, joints); };
  let hide = null; // how near the body is: a near leg grows out of it, and has an outline only where it stands clear
  const grown = near => i => (hide && hide[i] > (near * Z * .6) ** 2 ? 1 : 0); // no outline where it is still part of the body
  // How a leg folds: on the ground it stays as long as it needs to be, down to `least` of its standing length, and only then bends. In the air it swings nearly straight.
  const family = FAMILY[B.paw], fold = B.fold ?? 1;
  const length = (from, to, standing, slack, bones, air) => (d => Math.min(1.3, Math.max(air ? .6 : standing * slack * .84 / bones, d * (air ? 1.12 : slack) / bones)))(Math.hypot(to[0] - from[0], to[1] - from[1]));
  // A borrowed leg keeps its own coat all the way up. Only the body's spots or stripes run down a little onto a plain one.
  const onLeg = g.legFade && RUNS.has(g.mark) ? MARKS[g.mark] : null, fading = onLeg && thinned(onLeg, (x, y, t) => 1 - t / .42);
  const legWorn = m => m || fading;
  // The top of a borrowed near leg still has some of the body's colour.
  const settle = (L, far, [x0, y0], [x1, y1]) => { if (g.legFade && !far && !B.ball) out.fade(L, g.legFade.slice(2), [[zx(x0), zy(y0)], [zx(x0 + (x1 - x0) * .8), zy(y0 + (y1 - y0) * .8)]], 0); };
  const hind = (ox, far, [rx, ry, a = 0]) => {
    const B = rearB, k = B.leg, family = FAMILY[B.paw], fold = B.fold ?? 1, flat = flatOn(B);
    rx *= a > 0 && B.kick || 1; const tuck = tuckOf(B), h = b(hx - 1 + (far ? ox * .6 : 0), hy + 3), F = kicked(B, h, [GX + B.hindX + tuck + ox + rx, GY + ry], a), [ux, uy] = spun(B.hock, a), [vx, vy] = spun([-1, -4], a), hock = [F[0] + ux, F[1] + uy], air = ry < -6;
    const size = (family && fold) || air ? length(h, hock, Math.hypot(hx - 1 - B.hindX - tuck + 4 - B.hock[0], hy + 3 - B.hock[1]), family ? family[0] : 1.12, B.seg[0] + B.seg[1], air) : 1, kn = bend(h, hock, B.seg[0] * size, B.seg[1] * size, -1);
    const shade = m => far && B.farTop ? (x, y, v, t, n) => Math.min(m ? m(x, y, v, t, n) : v, B.farTop) : m;
    const plump = a > 0 && B.ankle || 1, legOf = (h, kn, hock, foot) => [a3(h, 11 * k ** .5), a3(kn, 6.6 * k), a3(hock, 3.3 * k * B.shin * plump), a3(foot, 2.9 * k * B.shin * plump)], h0 = [GX + hx - 1 + (far ? ox * .6 : 0), GY + hy + 3], F0 = [GX + B.hindX + tuck + ox, GY], k0 = [F0[0] + B.hock[0], F0[1] + B.hock[1]];
    const size0 = family && fold ? length(h0, k0, Math.hypot(hx - 1 - B.hindX - tuck + 4 - B.hock[0], hy + 3 - B.hock[1]), family[0], B.seg[0] + B.seg[1], false) : 1, now = legOf(h, kn, hock, [F[0] + vx, F[1] + vy]), stood = legOf(h0, bend(h0, k0, B.seg[0] * size0, B.seg[1] * size0, -1), k0, [F0[0] - 1, F0[1] - 4]);
    const L = leg(now, { fur: B.fur * .5, even: B.even, inside: far ? null : hide, near: hr * .5, hold: strides(now, stood), mark: shade(legWorn(MARKS[g.hindMark || g.legMark])) }, flat && (ry < -6 ? GY : F[1]));
    out.stamp(L, g.hindCoat || g.legCoat || g.coat, { far, edge: B.edge, join: far ? null : grown(hr * .5) }); out.own = L; settle(L, far, h, kn);
    foot(F, far, false, false, a, L);
    limb({ top: h, bend: kn, low: hock, foot: F, far, spin: a });
  };
  // A hoof in the air is the same hoof, turned until it stands square on the forearm.
  const hung = (sh, F, y) => { let a = 0; for (let n = 0; n < 4; n++) { const [u, v] = spun([-1, -8], a), wr = [F[0] + u, F[1] + v], size = length(sh, wr, Math.hypot(cx + 6 - B.foreX, cy + 15), family ? family[1] : 1.03, B.seg[2] + B.seg[3], true), el = bend(sh, wr, B.seg[2] * size, B.seg[3] * size, 1); a = -Math.max(-1.35, Math.min(1.9, Math.atan2(wr[0] - el[0], wr[1] - el[1]))); } return a * Math.min(1, (-y - 6) / 4); };
  const fore = (ox, far, lift) => {
    const k = B.leg * (own?.arm || 1), F = [GX + B.foreX + ox + lift[0], GY + lift[1]], sh = b(cx + 2 + (far ? ox * .6 : 0), cy + 7), air = lift[1] < -6, swing = air && B.paw === 'hoof' ? hung(sh, F, lift[1]) : air && B.paw === 'pad' ? -Math.max(-1.35, Math.min(1.35, Math.atan2(F[0] - sh[0], Math.max(1, F[1] - sh[1])))) * .85 * Math.min(1, (-lift[1] - 6) / 12) : 0, ankle = v => { const [x, y] = spun(v, swing); return [F[0] + x, F[1] + y]; }, wr = ankle(air && lowly(B) ? [-4, -5.5] : [-1, -8]); // a hoof in the air hangs on in line with its leg
    const size = own?.arm ? 1 : length(sh, wr, Math.hypot(cx + 6 - B.foreX, cy + 15), family ? family[1] : 1.03, B.seg[2] + B.seg[3], air), el = bend(sh, wr, B.seg[2] * size, B.seg[3] * size, 1);
    const shade = m => far && B.farTop ? (x, y, v, t, n) => Math.min(m ? m(x, y, v, t, n) : v, B.farTop) : m;
    const legOf = (sh, el, wr, foot) => [a3(sh, 8.5 * k ** .5), a3(el, 5 * k), a3(wr, 3.3 * k * B.shin), a3(foot, 3 * k * B.shin)], s0 = [GX + cx + 2 + (far ? ox * .6 : 0), GY + cy + 7], F0 = [GX + B.foreX + ox, GY], w0 = [F0[0] - 1, F0[1] - 8];
    const size0 = own?.arm ? 1 : length(s0, w0, Math.hypot(cx + 6 - B.foreX, cy + 15), family ? family[1] : 1.03, B.seg[2] + B.seg[3], false), now = legOf(sh, el, wr, ankle([0, -4])), stood = legOf(s0, bend(s0, w0, B.seg[2] * size0, B.seg[3] * size0, 1), w0, [F0[0], F0[1] - 4]);
    const L = leg(now, { fur: B.fur * .3, even: B.even, inside: far ? null : hide, near: cr * (air && B.armOut || .55), hold: strides(now, stood), mark: shade(legWorn(air && FLECKED.has(g.legMark) ? (x, y, v, t, n) => { const m = MARKS[g.legMark], u = t * .72, w = m(x, y, v, u, n); return w === v && u > .3 ? m(x + 40, y + 43, v, Math.max(.36, u), n) : w; } : MARKS[g.legMark])) }, flat && (lift[1] < -6 ? GY : F[1]));
    out.stamp(L, g.legCoat || g.coat, { far, edge: B.edge, join: far ? null : grown(cr * (air && B.armOut || .55)) }); out.own = L; settle(L, far, sh, el);
    foot(F, far, lift[1] < -6, true, swing, L, (el[0] - wr[0]) / Math.max(4, wr[1] - el[1]));
    limb({ top: sh, bend: el, low: wr, foot: F, far, spin: swing, front: true });
  };
  // Toes and claws. Dogs: narrow foot, dark blunt nails. Cats: broad round foot, pale hooks that shoot out to strike.
  const foot = (...where) => { out.rim = true; paw(...where); out.rim = false; };
  const paw = (F, far, striking, front, a = 0, L, lean = 0) => {
    const B = front ? foreB : rearB, own = PAWS_B[B.paw], at = P => P.map(v => spun(v, a)).map(([x, y]) => [F[0] + x, F[1] + y]), coat = !front && g.hindCoat || g.legCoat || g.coat;
    if (own) { const turned = (T, P, tone) => poly(T, a ? P.map(([x, y]) => { const [u, v] = spun([x - F[0], y - F[1]], a); return [F[0] + u, F[1] + v]; }) : P, tone); own.draw({ out, poly: turned, blank, above: a ? T => T : above, zx, zy, wide: W, leg: L, coat: g.pawCoat || coat, raised: a > 0, bare: front && g.look?.scythes }, F, far, striking, front); return; }
    if (B.paw === 'hoof') { // the ankle runs into it: its top edge is measured on the leg itself, falls toward the heel, and only the ground edge is a little wider
      const toe = Math.min(2.4, (B.seg[2] + B.seg[3]) * .075), tall = Math.max(4, Math.min(7, (B.seg[0] + B.seg[1]) * .19)), mid = front ? -.4 : -1.3, r = 2.95 * B.leg * B.shin, side = (d, y) => { let q = 0; while (q < r + 1 && L[(([x, y]) => Math.floor(zy(y)) * W + Math.floor(zx(x)))(at([[mid + d * (q + .25), y]])[0])] >= 0) q += .25; return mid + d * Math.max(r * .8, q); };
      const heel = side(-1, -tall * .75), brow = side(1, -tall), cleft = brow - r * .55, T = poly(poly(blank(), at([[heel, -tall * .75], [brow, -tall], [brow + toe, 0], [heel - .5, 0]]), 2), at([[heel + 1, -tall * .75], [brow - .8, -tall], [brow + toe - 2, -1], [heel + .8, -1]]), 3);
      if (!B.whole) poly(T, at([[cleft, -tall * .6], [cleft + 1.1, -tall * .6], [cleft + toe * .5 + 1.1, 0], [cleft + toe * .5, 0]]), 1); // split in two, but for a horse's
      out.stamp(T, 'hoof', { far, join: i => (L[i] < 0 ? 0 : 1) });
      return;
    }
    if (B.paw === 'pad') { // the leg spreads into a round cushion, with three rounded nails at the front
      const sole = [[-.5 + Math.max(-7, Math.min(7, lean * 6)), -12, 7.2], [.5, -6, 8.2], [1, -3, 9]].map(([x, y, r]) => [...at([[x, y]])[0], r]), cushion = a ? P => { const T = tube(sole, P); filled(T, i => { const x = i % W, dx = (x - zx(F[0])) / Z, dy = ((i - x) / W - zy(F[1])) / Z; if (dy * Math.cos(a) - dx * Math.sin(a) > 0) T[i] = -1; }); return T; } : P => above(tube(sole, P), F[1]); // a raised foot turns with its leg, and is flat underneath all the same
      out.stamp(cushion({ mark: (x, y, v, t, n) => { const top = Math.min(v, far && B.farTop || 3), m = MARKS[g.legMark]; return m ? Math.min(top, m(x, y, top, t, n)) : top; } }), coat, { far, line: false });
      for (const [x, w] of [[1, 3], [5, 3], [8.4, 2]]) out.stamp(poly(poly(blank(), at([[x, 0], [x, -2.6], [x + .8, -3.6], [x + w - .8, -3.6], [x + w, -2.6], [x + w, 0]]), 3), at([[x, -2], [x + .8, -3.6], [x + w - .8, -3.6], [x + w, -2]]), 4), 'bone', { line: false, far }); return;
    }
    if (B.paw === 'bear') { // flat and long: four toes, each with a long curved claw
      const T = poly(poly(blank(), at([[front ? -7 : -11, 0], [front ? -7 : -11, -5], [front ? -4 : -7, -9], [5, -9], [11, -6], [13, -3], [13, 0]]), 3), at([[-3, -8], [5, -9], [11, -6], [4, -6]]), 4);
      for (const x of [4, 9]) poly(T, at([[x, -5], [x + 1.1, -4], [x + 1.1, 0], [x, 0]]), 1);
      out.stamp(T, coat, { far });
      const reach = striking ? 6 : 3.4, drop = striking ? 5 : .6;
      for (const x of [1, 6, 11]) {
        const claw = blank(), shade = u => u < .35 ? 3 : 5;
        for (let q = 0; q <= 12; q++) { const u = q / 12, X = x + reach * u, Y = -3.4 + (3.4 + drop) * u * u; poly(claw, at([[X - .1, Y - .5], [X + 1.9 - 1.1 * u, Y - .5], [X + 1.9 - 1.1 * u, Y + .6], [X - .1, Y + .6]]), shade(u)); }
        out.stamp(claw, 'bone', { line: false, far: far * 3 });
      }
      return;
    }
    const cat = B.paw === 'cat', big = B.pawSize || 1, f = P => P.map(([x, y]) => [F[0] + x * big, F[1] + Math.min(y, 0) * big + Math.max(y, 0)]), T = blank();
    poly(T, f(cat ? [[-5, 0], [-5, -4], [-4, -7], [3, -8], [8, -6], [11, -3], [11, 0]] : [[-3, 0], [-3, -4], [-2, -6], [3, -6], [7, -5], [10, -2], [10, 0]]), 3);
    poly(T, f(cat ? [[-3, -6], [3, -8], [8, -6], [10, -4], [4, -5]] : [[-1, -5], [3, -6], [7, -5], [9, -3], [3, -4]]), 4);
    const toes = cat ? [3, 7, 11] : [3, 6, 10];
    for (const x of toes.slice(0, 2)) poly(T, f([[x, -4], [x + 1.2, -4], [x + 1.2, 0], [x, 0]]), 1);
    out.stamp(T, g.pawCoat || g.coat, { far });
    if (striking && (B.claws || g.cross && g.cross !== 'stink' && !B.blunt)) { // spread toes, each with its claw growing out of the tip
      for (const [x, y] of [[8, -6.4], [9.6, -3.2], [7, -.4]]) {
        out.stamp(poly(blank(), f([[x, y - 1.3], [x + 3.4, y - 1.2], [x + 5, y + .4], [x + 6.2, y + 3.4], [x + 3.2, y + 1.9], [x, y + 1.4]]), 5), 'bone', { line: false });
        out.stamp(tube([[...f([[x - 2, y]])[0], 2.2], [...f([[x + .6, y + .1]])[0], 2.1]], { hatch: 0, add: 1 }), g.pawCoat || g.coat);
      }
      return;
    }
    if (cat && !striking && !B.clawsOut) return; // a cat's claws are sheathed until it strikes
    toes.forEach((x, i) => {
      if (striking && !B.blunt) out.stamp(poly(blank(), f(cat ? [[10 - i * 3, -8 + i * 4], [14 - i * 3, -7 + i * 4], [18 - i * 3, -2 + i * 4], [13 - i * 3, -5 + i * 4]] : [[9 - i * 2.5, -5 + i * 3], [13 - i * 2.5, -4 + i * 3], [16 - i * 2.5, 0 + i * 3], [12 - i * 2.5, -2 + i * 3]]), 5), 'bone');
      else out.stamp(poly(blank(), f(cat ? [[x - 2, -2], [x, -2], [x + 1, 1], [x - 1, 1]] : [[x - 1, -2], [x + 1, -2], [x + 2, 1], [x, 1]]), cat ? 5 : 0), 'bone', { line: false, far: cat ? far : 0 });
    });
  };
  const tail = (own = g) => { // a hybrid's tail keeps its own parent's coat, resized to fit; what reaches the ground lies along it
    const g = own.tailGene || own, q = g.tailScale || 1, [x, y] = b(hx - hr + 3, hy - 5), w = p.tail, tube = (P, o) => { const Q = P.map(([X, Y, R]) => [x + (X - x) * q, Math.min(y + (Y - y) * q, GY - R * q), R * q]); kit.tailLine ||= Q; const T = solidTube(Q, o); kit.tailRoot ||= T; return T; }; // the first tube is the tail's own line, for hide that grows along it
    if (g.tailShape) { if (g.tailShape.length) out.stamp(tube(g.tailShape.map(([dx, dy, r, sx = 0, sy = 0]) => [x + dx + sx * w + Math.min(0, w) * (g.tailBack || 0) * dy / 30, y + dy + sy * w, r]), { hatch: 0, fur: g.tailFur, even: g.tailEven, hold, mark: MARKS[g.tailMark] }), g.tailCoat || g.coat); return; } // any other tail: points, thickness and sway
    if (g.tail === 'cat') { out.stamp(tube([[x + 1, y, 3.6], [x - 14, y + 12 - w * 10, 3], [x - 27, y + 12 - w * 22, 2.8], [x - 33 + w * 6, y - 2 - w * 34, 2.6], [x - 28 + w * 8, y - 13 - w * 36, 2.2]], { hatch: 0, mark: MARKS[g.tailMark] }), g.coat); return; }
    if (g.tail === 'stub') { out.stamp(tube([[x + 3, y - 1, 4], [x - 3, y + 2 - w * 8, 4], [x - 6, y + 6 - w * 12, 2]], { fur: 1.5 }), g.tailCoat || g.coat); return; }
    if (g.tail === 'cord') { const e = [x - 9 + w * 4, y + 27 - w * 26]; out.stamp(tube([[x + 2, y, 2.6], [x - 6, y + 12 - w * 10, 1.8], a3(e, 1.6)], { hatch: 0, mark: MARKS[g.tailMark] }), g.coat); out.stamp(tube([a3(e, 1.8), [e[0] - 1, e[1] + 5, 2.6], [e[0] - 2, e[1] + 10, .8]], { fur: 1 }), g.mane || g.coat); return; }
    if (g.tail === 'plume') { out.stamp(tube([[x + 2, y, 5], [x - 11, y - 9 - w * 10, 9], [x - 18, y - 28 - w * 14, 12], [x - 10 + w * 10, y - 46 - w * 8, 9], [x - 6 + w * 10, y - 51 - w * 8, 3.5]], { fur: 3.4, mark: MARKS[g.tailMark] }), g.coat); return; }
    if (g.tail === 'brush') out.stamp(tube([[x, y, 4], [x - 11, y + 5 - w * 12, 6.5], [x - 19, y + 17 - w * 26, 7], [x - 23 + w * 3, y + 32 - w * 44, 1.5]], { fur: 2, belly: .45 }), g.coat);
    else {
      const e = [x - 27 + w * 6, y + 2 - w * 34];
      out.stamp(tube([[x + 1, y, 3], [x - 13, y + 13 - w * 10, 2.3], [x - 25, y + 14 - w * 22, 2], [...e, 2]], { hatch: 0 }), g.coat);
      out.stamp(tube([[e[0] + 1, e[1] + 2, 3], [e[0] - 2, e[1] - 4, 4.4], [e[0] - 1, e[1] - 11, 1]], { fur: 1.6 }), g.mane || g.coat);
    }
  };
  // Mutations grow out of the body, so they follow every pose.
  const M = g.mut || [], glow = Math.sin((p.tick || 0) * .35) > 0 ? 0 : 1;
  const back = t => { if (B.ball) { const [x, y] = b(Math.cos(3.6 + t * 2.6) * B.ball, -44 + Math.sin(3.6 + t * 2.6) * B.ball); return [x, y, B.ball]; } const S = spline([a3(b(hx, hy), hr), a3(b(mx, my), mr), a3(b(cx, cy), cr)]), q = S[Math.round(t * (S.length - 1))]; return [q[0], q[1] - q[2], q[2]]; };
  const kit = { out, tube, poly, blank, spline, b, back, a3, p, B, D, g, zx, zy, wx, wy, limbs: [], memo: {}, tick: p.tick || 0, nape: () => carried(b, B, D, p, g) }; // what a mutation's look draws with
  g.look?.rear?.(kit); // behind even the tail
  if (g.look?.tail) g.look.tail(kit); else if (M.includes('stinger')) {
    const [x, y] = b(hx - hr + 4, hy - 4), w = p.tail, P = [[x, y, 5.5], [x - 14, y - 6, 5], [x - 21, y - 21, 4.6], [x - 16 + w * 12, y - 36, 4.2], [x - 2 + w * 30, y - 44 + w * 8, 3.6]], S = spline(P, 40);
    for (let i = 0; i < S.length; i += 15) out.stamp(tube([[S[i][0], S[i][1], S[i][2]], [S[Math.min(i + 5, S.length - 1)][0], S[Math.min(i + 5, S.length - 1)][1], S[i][2] - .4]], { hatch: 0 }), 'chitin');
    const e = P[4]; out.stamp(tube([[e[0] + 3, e[1], 4.4], [e[0] + 8, e[1] + 2, 3.6]], { hatch: 0, add: glow }), 'venom');
    out.stamp(poly(blank(), [[e[0] + 9, e[1] - 2], [e[0] + 19, e[1] + 8], [e[0] + 8, e[1] + 5]], 5), 'bone');
  } else if (!B.ball) {
    tail();
    if (g.tailFade && kit.tailRoot) { // the root of a borrowed tail is still the body's colour
      const [[x0, y0], [x1, y1]] = kit.tailLine, [X, Y] = [zx(x0), zy(y0)], far = (Math.hypot(x1 - x0, y1 - y0) * Z * (kit.tailLine[0][2] > 5 ? .9 : 1.9)) ** 2;
      filled(kit.tailRoot, i => { const x = i % W; if ((x - X) ** 2 + ((i - x) / W - Y) ** 2 > far) kit.tailRoot[i] = -1; });
      out.fade(kit.tailRoot, g.tailFade, [[X, Y], [X + (zx(x1) - X) * 1.5, Y + (zy(y1) - Y) * 1.5]], 0);
    }
  }
  g.look?.cut?.(kit, b(hx - hr + 3, hy - 5));
  if (M.includes('spines')) for (let i = 0; i < 8; i++) { const [x, y] = back(.06 + i * .125), n = 9 + 7 * Math.sin((i + 1) / 9 * Math.PI); out.stamp(poly(poly(blank(), [[x - 3, y + 5], [x - 6, y - n], [x + 4, y + 5]], 3), [[x - 3, y + 5], [x - 6, y - n], [x - 1, y + 5]], 5), 'bone'); }
  g.look?.behind?.(kit);
  const apart = B.apart ?? 13, farTone = B.farTone ?? 1; // how far the far legs stand off, and how much darker they are
  const [wide, low] = B.reach || [1, 1], up = B.paw === 'hoof' || B.paw === 'pad' ? Math.min(1, Math.max(0, -p.tilt / .3)) : 0, stride = P => [P[0] * wide, P[1] * (low + (1 - low) * up)], kick = ([x, y, a = 0]) => { const long = (rearB.seg[0] + rearB.seg[1]) / 36; return [x * long, y * long, a * (rearB.flick || 1)]; }; // short animals strike low, under the chin, unless they rear up
  const reached = (P, much) => { const [x, y] = b(cx + 2, cy + 7), s = stride(P); return [...struck(B, [x - GX, y - GY], s, p.far, much), ...P.slice(2)]; };
  // two hooves strike side by side, the far one a little lower, clear of the mouth
  if (!B.ball) { out.leg = true; hind(apart, farTone, kick(rearB.flick && p.rearFar[2] > 0 ? [p.rearFar[0], p.rearFar[1] * .66, p.rearFar[2]] : p.rearFar)); fore(apart - 1, farTone, B.paw === 'hoof' && p.paw[1] < -6 && p.far[1] < -6 ? (([x, y, ...a]) => [x * .92, y * .7, ...a])(stride(p.far)) : reached(braced(B, p) ? [-2, 0] : p.far, .9)); out.leg = false; }
  if (B.humps) humps(kit, g.coat);
  const saddle = g.saddle ? (x, y, v, t, n) => n < -.35 + ((x * 3 + y) % 5) * .05 ? Math.max(1, v - 1) : v : null; // a darker back
  const trunk = tube([a3(b(hx, hy), hr), a3(b(mx, my), mr), a3(b(cx, cy), cr)], { belly: B.belly, fur: B.fur, even: B.evenBack, hold, mark: MARKS[g.mark] || saddle });
  out.stamp(trunk, g.coat, { join: kit.tailRoot && (i => (kit.tailRoot[i] >= 0 ? 1 : 0)) }); // the tail grows out of the rump: no line where they meet
  hide = DEPTH.map((z, i) => (trunk[i] < 0 ? -1 : z));
  const torso = D.flow && g.neckMark !== 'shaggy' ? hide : null; // how near the body is, so a smooth neck can grow out of it
  // And it climbs onto the body: over the haunch and the shoulder its colour and its pattern thin out into the body's.
  const climbs = ([x0, y0], r, long, m) => {
    const R = g.legFade.map(c => out.ramp(c)), X = zx(x0), Y = zy(y0), bare = m && g.mark ? tube([a3(b(hx, hy), hr), a3(b(mx, my), mr), a3(b(cx, cy), cr)], { belly: B.belly, fur: B.fur, even: B.evenBack }) : null;
    let far = 0; const worn = m && thinned(m, () => 1.45 - 1.25 * far), low = Y + r * .75 * Z, top = Math.max(0, Math.floor(Y - r * Z)), end = Math.min(H, Math.ceil(Y + r * Z));
    for (let y = top; y < end; y++) for (let x = Math.max(0, Math.floor(X - r * Z)); x < Math.min(W, X + r * Z); x++) {
      const i = y * W + x; if (trunk[i] < 0) continue;
      const n = (x - X) / Z / r; far = Math.hypot(n, (y - Y) / Z / r); const q = 1 - far + [0, .1, .03, .14, .06, .12][(x + (y >> 1)) / FINE % 6 | 0] * .6; if (q <= .05) continue;
      if (q > .3) out.r[i] = R[Math.max(0, Math.min(R.length - 2, Math.floor((q - .3) * R.length * 1.6)))];
      const v = bare && q > .3 ? bare[i] : out.t[i]; if (v > 0) out.t[i] = worn ? worn(x - Math.round(X) + 200 * FINE, y - Math.round(Y) + 200 * FINE, v, 3 / 7 - (Math.hypot(x - X, y - low) / Z - r * .75) / long, n) : v; // stripes arch over the top of the leg
    }
  };
  if (g.legFade && !B.ball) { climbs(b(hx - 1, hy + 3), hr * 1.5, (B.seg[0] + B.seg[1]) * 1.25, MARKS[g.hindMark || g.legMark]); climbs(b(cx + 2, cy + 7), cr * 1.3, (B.seg[2] + B.seg[3]) * 1.25, MARKS[g.legMark]); }
  const shag = () => { for (const [P, coat, fur] of g.shag || []) out.stamp(tube(P.map(([x, y, r]) => a3(b(x, y), r)), { fur, mark: MARKS.shaggy }), coat, { line: false }); };
  shag();
  // neck and head
  const [ax, ay] = D.at, N = b(cx + 4, cy - 5 - (D.rise || 0) * D.neck[0]), A = carried(b, B, D, p, g), [bowX, bowY] = (D.bow || [0, 0]).map(v => v * (1 - .8 * Math.min(1, Math.abs(p.head) / .4)));
  const hc = Math.cos(p.head + p.tilt), hs = Math.sin(p.head + p.tilt), h = ([x, y]) => [A[0] + (x * hc - y * hs) * p.turn, A[1] + x * hs + y * hc];
  const worn = MARKS[g.neckMark], run = g.woolNeck ? MARKS.shaggy : g.neckFade && RUNS.has(g.mark) && g.mark !== g.neckMark ? MARKS[g.mark] : !MARKS[g.mark] && saddle; // on a borrowed neck the body's spots or stripes run on, or the head's thin out before the shoulder
  const patch = (x, y) => Math.abs(Math.sin((x >> 2) * 12.9 + (y >> 2) * 78.2)); // long hair gives way in patches, never along a line
  const upto = g.woolNeck || LONG.has(g.mark) ? .6 : .3, borrowed = g.neckFade && !g.woolNeck && g.mark !== g.neckMark, hers = borrowed && RUNS.has(g.mark) && !LONG.has(g.mark) && thinned(MARKS[g.mark], (x, y, t) => (worn ? 1.5 - t * 3 : 1.25 - t * 1.3)), his = borrowed && RUNS.has(g.neckMark) && !LONG.has(g.neckMark) && thinned(worn, (x, y, t) => (hers ? t * 3 - .9 : t * 2.2 - .08));
  const nape = hers || his ? (x, y, v, t, n) => (hers && (!his || t < .42) ? hers(x, y, v, t, n) : !hers && run && t < .2 + patch(x, y) * .3 ? run(x, y, v, t, n) : his ? his(x, y, v, t, n) : worn && t > .5 ? worn(x, y, v, t, n) : v) : run ? (x, y, v, t, n) => (t < upto + patch(x, y) * .4 ? run(x, y, v, t, n) : worn ? worn(x, y, v, t, n) : v) : worn && g.neckFade && RUNS.has(g.neckMark) && g.mark !== g.neckMark ? (x, y, v, t, n) => (t > .3 + patch(x, y) * .4 ? worn(x, y, v, t, n) : v) : worn;
  // One spine from the middle of the body into the skull. It leaves the chest as thick as the body, is slim halfway, and ends as high as this very head, so the outline never steps, whoever the parents are.
  const rear = Math.min(...D.shape.map(v => v[0])), inside = rear * .1, [crown, chin] = across(D.shape, inside);
  const most = Math.min((chin - crown) / 2, Math.max(cr * 1.02, D.neck[1])), end = h([inside, crown + most]), start = b(cx, cy), gap = Math.hypot(end[0] - start[0], end[1] - start[1]);
  const half = (cr + most) / 2, sag = Math.max(0, Math.min(half - (D.neck[0] + D.neck[1]) / 2, half * Math.min(.5, .1 + gap / cr * .1))); // how much slimmer than a plain cone it is halfway
  const nx = (end[1] - start[1]) / (gap || 1), ny = (start[0] - end[0]) / (gap || 1), share = Math.min(.96, (D.nape ?? Math.max(.44, .92 - Math.max(0, -nx - .5) * 3)) + (g.neckFade ? .16 : 0)); // towards the nape; a level neck slims at the throat, a steep one at the withers
  const bent = necksCurve(b, B, D, p, start, end, A);
  const spine = [a3(b(mx, my), mr), a3(start, cr), ...[.25, .5, .75].map(t => {
    const slim = sag * Math.sin(Math.PI * t), off = slim * (2 * share - 1) - bent(t), bow = 4 * t * (1 - t);
    return [lerp(start[0], end[0], t) + bowX * bow + nx * off, lerp(start[1], end[1], t) + bowY * bow + ny * off, lerp(cr, most, t) - slim];
  }), a3(end, most)];
  if (D.comb) { const T = tube(spine.slice(1).map(([x, y, q], i, S) => { const [x0, y0] = S[Math.max(0, i - 1)], [x1, y1] = S[Math.min(S.length - 1, i + 1)], m = Math.hypot(x1 - x0, y1 - y0) || 1; return [x + (y1 - y0) / m * q, y - (x1 - x0) / m * q, D.comb.r * (i ? 1 : .4)]; }), { fur: 1.2, mark: his && D.comb.mark === 'black' ? (x, y, v, t, n) => his(x, y, Math.min(v, 3), Math.max(0, (t - .2) / .8), 0) : MARKS[D.comb.mark] }); filled(T, i => { if (trunk[i] >= 0) T[i] = -1; }); out.stamp(T, g.comb || D.comb.coat, { line: false }); if (g.combFade) out.fade(T, g.combFade, [start, end].map(([x, y]) => [zx(x), zy(y)]), 0); } // a mane standing up along the neck, from the withers on
  const from = 1 / (spine.length - 1), along = t => (t - from) / (1 - from); // what lies before the chest is body, and already drawn
  const swings = still(p) ? 0 : Math.min(0, Math.atan2(A[1] - start[1], A[0] - start[0]) - Math.atan2(b(...D.at)[1] - start[1], b(...D.at)[0] - start[0])), banded = BANDS.has(g.neckMark) ? (x, y, t, dx, dy) => [...hold(x, y), dy * Math.cos(swings) - dx * Math.sin(swings)] : hold; // a band along the nape turns with a raised neck
  const throat = tube(spine, { from, inside: torso, fur: (g.mane && !g.neck) || (D.flow && !B.fur) ? 0 : B.neckFur || Math.min(2.2, B.fur || 2.2), even: B.evenBack > 1, belly: 2, hold: banded, mark: nape && ((x, y, v, t, n) => nape(x, y, v, along(t), SPOTTED.has(g.neckMark) ? n * .6 : n)) });
  if (D.lit && !nape) for (let x = 0; x < W; x++) { let top = -1, low = -1; for (let y = 0; y < H; y++) if (throat[y * W + x] >= 0) { if (top < 0) top = y; low = y; } for (let y = top; top >= 0 && y < low; y++) { const i = y * W + x; const q = (y - top) / (low - top) - ((wx(x) * 2 + wy(y) * 3) % 7) / 70; if (throat[i] === 2 && q < .5) throat[i] = 3; if (throat[i] === 3 && q < .32) throat[i] = 4; } } // the light along the back runs on over a lowered neck into the forehead
  if (p.turn > 0) filled(throat, i => { const x = i % W, dx = (x - zx(end[0])) / Z, dy = ((i - x) / W - zy(end[1])) / Z; if (dx * hc + dy * hs > 0 && (p.turn < .9 || dy * hc - dx * hs < most * .6) && dx * dx + dy * dy < (most + 7) ** 2) throat[i] = -1; }); // it stops inside the skull
  out.stamp(throat, g.neck || g.coat, { line: false });
  if (g.neckFade) out.fade(throat, g.neckFade, [start, end].map(([x, y]) => [zx(x), zy(y)]), 0); // a borrowed neck starts in the body's colour
  const [chestX, chestY] = b(cx + cr * .3, cy).map((v, i) => (i ? zy : zx)(v));
  if (g.neckFade && !B.ball) filled(trunk, i => { const x = i % W; if (throat[i] < 0 && x > chestX && (i - x) / W > chestY) out.t[i] = Math.min(out.t[i], 1); }); // no light left over under a borrowed neck
  const neckT = g.furry && out.t.slice(), neckR = g.furry && out.r.slice();
  for (const [tone, P] of B.flank || []) { const T = poly(blank(), P.map(([x, y]) => b(B.chest[0] + x * B.chest[2], B.chest[1] + y * B.chest[2])), tone); filled(T, i => { if (trunk[i] < 0 && throat[i] < 0) T[i] = -1; }); if (B.flankFur) { const S = T.slice(); for (let i = W * 6; i < T.length - W * 6; i++) { const x = i % W, o = [0, 3, 1, 4, 2][x % 5]; T[i] = trunk[i] < 0 && throat[i] < 0 ? -1 : S[i - W * o + (o >> 1)]; } } out.stamp(T, g.coat, { line: false }); } // a big marking across the shoulder, measured from the chest
  if (g.ridge) for (let i = 0; i < 9; i++) { const [x, y] = back(.42 + i * .068); out.stamp(poly(blank(), [[x - 3, y + 4 * Math.min(1, i / 5)], [x - 6, y - g.ridge * Math.min(1, (i + 1) / 5)], [x + 3, y + 3 * Math.min(1, i / 5)]], 1 + i % 2), g.ridgeCoat || g.mane || g.coat, { line: false }); }
  if (M.includes('plates')) for (let i = 0; i < 6; i++) { const [x, y, R] = back(.05 + i * .17); out.stamp(tube([[x - 3, y + R * .75, 4], [x - 1, y + R * .3, 6.5], [x + 2, y + 1, 5.5]], { hatch: 0 }), 'chitin'); }
  if (M.includes('venom')) for (const V of [[[-24, -47], [-14, -41], [-8, -45], [4, -39], [14, -44]], [[-12, -41], [-6, -34], [3, -33]]]) { const T = blank(); spline(V.map(v => [...b(...v), 1])).forEach(q => { const i = (zy(q[1]) | 0) * W + (zx(q[0]) | 0); T[i] = 3 + glow; }); out.stamp(T, 'venom', { line: false }); }
  if (M.includes('lights')) for (let i = 0; i < 7; i++) { const [x, y, R] = back(.08 + i * .14); out.stamp(tube([[x, y + R * (i % 2 ? .75 : 1.1), i % 2 ? 2.4 : 3.6], [x + 1, y + R * (i % 2 ? .75 : 1.1), i % 2 ? 2.4 : 3.6]], { hatch: 0, add: (i + ((p.tick || 0) >> 2)) % 3 ? 1 : 3 }), 'glow', { line: false }); }
  g.look?.body?.(kit);
  if (B.ball) { /* the legs are folded away inside */ ball(kit, g, MARKS); for (const front of [false, true]) { const x = B.ball * (front ? .45 : -.45), q = i => b(x * (1 - i * .25), -44 + B.ball * .2 * i); kit.limbs.push({ top: q(0), bend: q(1), low: q(2), foot: q(3), far: 0, front }); } } else { out.leg = true; hind(-4, 0, kick(p.rear)); if (g.look?.sever) g.look.sever(kit, lift => fore(-3, 0, lift), reached(p.paw)); else fore(-3, 0, reached(p.paw)); out.leg = false; }
  if (B.seat) { const T = tube([a3(b(hx - hr * .8, hy - hr * .35), hr * .42), a3(b(hx - hr * .7, hy + hr * .35), hr * .5), a3(b(hx - hr * .5, hy + hr * 1.05), hr * .3)], { hatch: 0 }); filled(T, i => { T[i] = out.t[i] < 1 ? -1 : T[i] > 2 ? 5 : 4; }); out.stamp(T, g.coat, { line: false }); } // a white seat, over the hip and the thigh
  shag(); // the coat hangs over the tops of the legs
  for (const [P, coat, fur] of g.skirt || []) out.stamp(tube(P.map(([x, y, r]) => a3(b(x, y), r)), { fur, belly: 2, mark: MARKS.shaggy }), coat, { line: false }); // long hair hanging over the tops of the legs
  for (const { line, n, len, w, coat, tones } of g.drape || []) { // rows of loose locks hanging from the flank, each its own length
    const S = spline(line.map(([x, y]) => a3(b(x, y), 1)), 20), sway = Math.sin((p.tick || 0) * .2) * .6;
    for (let i = 0; i < n; i++) { const q = i * 7 % n, u = q / (n - 1), r = Math.abs(Math.sin(q * 12.9898) * 43758.5) % 1, [x, y] = S[Math.round(u * (S.length - 1))], rise = 2 + (r * 97 % 1) * len * .55, long = rise + len * (.72 + r * .5) * (1 - .35 * (2 * u - 1) ** 2), W2 = w * (.8 + r * .4), end = Math.min(GY - 3 - 7 * Math.min(1, Math.max(0, p.dy) / 8), y + long - rise); out.stamp(poly(poly(blank(), [[x, y - rise], [x + W2, y + len * .2], [x + W2 * .7, y + len * .5], [x - W2 * .3 + sway, end], [x - W2 * .8, y + len * .45], [x - W2 * .7, y + len * .1]], tones[q % tones.length]), [[x, y - rise], [x + W2 * .3, y + len * .15], [x - W2 * .3, y + len * .7], [x - W2 * .6, y + len * .2]], Math.min(5, tones[q % tones.length] + 1)), coat, { line: false }); }
  }

  const maned = g.shag && !g.look?.sever && !B.ball && p.paw[1] < -12 && [out.t.slice(), out.r.slice()];
  // Long hair hides a leg that strikes or a leg that is broken: both show in front of it.
  if (!B.ball && (g.look?.sever ? g.drape || g.skirt || g.shag : g.shag && p.paw[1] < -12)) { const n = kit.limbs.length, w = kit.memo?.wounds?.length; out.leg = true; if (g.look?.sever) g.look.sever(kit, lift => fore(-3, 0, lift), reached(p.paw)); else fore(-3, 0, reached(p.paw)); out.leg = false; kit.limbs.length = n; if (w) kit.memo.wounds.length = w; }
  if (maned) { // but the mane falls over the shoulder and the upper arm: only what is below its ragged ends shows
    const { top: [x0, y0], bend: [x1, y1] } = kit.limbs.at(-1), long = Math.hypot(x1 - x0, y1 - y0) || 1, ux = (x1 - x0) / long, uy = (y1 - y0) / long;
    filled(out.t, i => { const x = (i % W - zx(x0)) / Z, y = ((i - i % W) / W - zy(y0)) / Z, tuft = [0, 5, 2, 7, 3, 6][((Math.floor((x * uy - y * ux) / 1.5) % 6) + 6) % 6]; if (maned[0][i] >= 0 && x * ux + y * uy < long * .8 + tuft) { out.t[i] = maned[0][i]; out.r[i] = maned[1][i]; } });
    maned.leg = out.t.map((t, i) => (t !== maned[0][i] || out.r[i] !== maned[1][i] ? 1 : 0));
  }
  if (B.quills) quills(kit, B.quills);
  if (B.shell && !B.ball) shell(kit, g.coat, MARKS.shell);
  g.look?.over?.(kit);
  if (g.tufts) { // loose wool standing off the back and the nape
    const S = spline([...[.0, .2, .4, .6, .8, .95].map(back), [N[0] + 6, N[1] - D.neck[0] - 2, 1], [A[0] - 14, A[1] - 12, 1]], 6);
    S.forEach(([x, y], i) => { const r = Math.abs(Math.sin(i * 12.9898) * 43758.5) % 1; if (r < .3 || i > S.length * .72) return; const n = 4 + r * 5, up = 1 + r * 3.4; out.stamp(poly(poly(blank(), [[x - 3.4, y + 2], [x - n - 1, y - up - .6], [x - 1, y - .6], [x + 2, y + 1.4]], 4), [[x - 4 - r * 2, y + 6 + r * 9], [x - 1.4, y + .6], [x + .4, y + .6]], r > .6 ? 2 : 3), g.neck || g.coat, { line: false }); });
  }
  if (g.crest) { // hair lying back along the shoulders and neck: short overlapping strands
    const P = (g.crestAt || [.5, .72, .9]).map(back), sinks = still(p) ? 0 : Math.max(0, Math.atan2(A[1] - start[1], A[0] - start[0]) - Math.atan2(b(...D.at)[1] - start[1], b(...D.at)[0] - start[0])), up = [[N[0] - 7 - start[0], N[1] - 11 - start[1]]].map(([x, y]) => [start[0] + x * Math.cos(sinks) - y * Math.sin(sinks), start[1] + x * Math.sin(sinks) + y * Math.cos(sinks)])[0], top = g.crestTop ? [A[0] + g.crestTop[0], A[1] + g.crestTop[1]] : [A[0] - 13, A[1] - 6], ridgeOf = [3, 4, 5].map(i => { const [x, y, q] = spine[i], [x0, y0] = spine[i - 1], [x1, y1] = spine[Math.min(5, i + 1)], m = Math.hypot(x1 - x0, y1 - y0) || 1; return [x + (y1 - y0) / m * q * .92, y - (x1 - x0) / m * q * .92, 1]; }), thrown = still(p) || !g.crestFull ? 0 : Math.min(1, Math.max(0, -p.head / .3)), along = [0, 1].map(i => lerp(up[i], ridgeOf[0][i], thrown)), S = spline(g.crestShade ? [...P, ...ridgeOf] : [...P, a3(along, 1), a3(top, 1)], g.crestFine || (g.crestShade ? 7 : 8)); // a full mane keeps to the top of the neck wherever the head goes
    const at0 = b(...D.at), leans = p.dead ? 0 : Math.atan2(A[1] - start[1], A[0] - start[0]) - Math.atan2(at0[1] - start[1], at0[0] - start[0]), lies = (x, y, i, [dx, dy]) => { const a = leans * Math.min(1, Math.max(0, i / S.length * 2 - (leans > 0 ? 1.1 : .7))); return [x + dx * Math.cos(a) - dy * Math.sin(a), y + dx * Math.sin(a) + dy * Math.cos(a)]; }; // hair on the neck turns with the neck
    S.forEach(([x, y], i) => { const n = 6 + (i * 5) % 4 + (g.crestFull || 0) * Math.sin(Math.min(1, i / S.length * 1.15) * Math.PI), m = Math.min(1, (i + 2) / (g.ridge ? 14 : 5)), root = g.ridge ? m : 1; out.stamp(poly(blank(), [[-2, 4 * root], [-n * m - 2, -1.5 * m], [-n * m * .4, -(2 + (i * 7) % 3 + (g.crestUp || 0) * i / S.length) * m], [4, root]].map(v => lies(x, y, i, v)), i % 4 ? 2 : 3), g.crest, { line: false }); });
    if (g.crestShade) S.forEach(([x, y], i) => { const n = 6 + (i * 5) % 4, m = Math.min(1, (i + 2) / 5), q = (i * 3) % 5; if (q < 3) out.stamp(poly(blank(), [[0, q ? 3 : 0], [-n * m * .8, -(q ? .4 : 1.6) * m], [-n * m * .3, -(q ? 1 : 2.4) * m], [1.6, q ? 1.4 : -.6]].map(v => lies(x, y, i, v)), q ? 1 : 4), g.crest, { line: false }); }); // dark between the locks, light along their tops
  }
  if (p.out) { const spot = ([x, y]) => [zx(x), zy(y)]; Object.assign(p.out, { head: spot(h([4, 0])), eye: spot(h(D.eye)), body: spot(b(mx, my)), legs: spot([GX + B.foreX - 3, GY - 14]), tail: spot(b(hx - hr - 5, hy)) }); }
  if (p.out) p.out.mouth = h(D.trunk ? trunkOf(D, p).at(-1) : D.lip[0]).map((v, i) => (i ? zy : zx)(v)); // tells a scene where the mouth is
  if (/Mane(>|$)/.test(g.mane)) {
    const ring = (R0, n, tone, ox, oy, depth, turn) => { const P = [], R = R0 * (1 + .28 * p.swell); for (let i = 0; i < n * 2; i++) { const a = i / (n * 2) * Math.PI * 2 + turn, r = i % 2 ? R - depth : R * (1 + .08 * Math.sin(i * 2.4)); P.push(h([ox + Math.cos(a) * r * .92, oy + Math.sin(a) * r * 1.08])); } return [P, tone]; };
    const T = blank(); for (const [P, t] of [ring(29, 15, 1, -11, 7, 6, .1), ring(25, 14, 2, -11, 5, 6, .3), ring(20, 12, 3, -10, 2, 5, .0), ring(15, 11, 4, -9, -2, 5, .2)]) poly(T, P, t);
    out.stamp(T, g.mane);
  }
  // A horn grows out of the skin: its foot has no line, and skin or hair comes up over it unevenly.
  const hornRoot = ([[x0, y0, q], [x1, y1]]) => (i, X, Y) => { const [u, v] = inHead(X, Y), long = Math.hypot(x1 - x0, y1 - y0), ux = (x1 - x0) / long, uy = (y1 - y0) / long, up = (u - x0) * ux + (v - y0) * uy, side = Math.floor(((v - y0) * ux - (u - x0) * uy) * (g.size || 1) / 1.5); return out.t[i] < 0 ? 0 : up < D.hornRoot * [.1, .7, .3, 1, 0, .5][((side % 6) + 6) % 6] ? 2 : up < q * .9 ? 1 : 0; };
  const horns = far => { for (const { ramp, tubes, shift, farTubes, dim = 1 } of D.horns || []) for (const P of (far && farTubes) || tubes) out.stamp(tube(P.map(([x, y, q]) => a3(h([x + (far ? shift[0] : 0), y + (far ? shift[1] : 0)]), q)), { hatch: 0, mark: ramp !== 'horn' ? null : D.crown && !far ? (x, y, v, t, n) => Math.max(1, MARKS.rings(x, y, v, t, n) - (t < .14 ? 2 : t < .3 ? 1 : 0)) : MARKS.rings }), ramp, { far: far * dim, join: D.hornRoot && !far ? hornRoot(P) : null }); };
  const palm = far => { if (!D.palm) return; const T = blank(); for (const [t, P] of far ? D.palm.far : D.palm.near) poly(T, P.map(h), t); out.stamp(T, 'antler', { far }); };
  const inHead = (X, Y) => { const dx = (X - zx(A[0])) / Z * p.turn, dy = (Y - zy(A[1])) / Z; return [dx * hc + dy * hs, dy * hc - dx * hs]; };
  // An ear grows out of the head: at its root there is no line, and the hair of the head comes up over it in tufts.
  const rooted = (P, ox) => {
    if (D.earFront) return (i, X, Y) => (out.t[i] >= 0 && inHead(X, Y)[1] > Math.max(...P.map(v => v[1])) - 3 ? 1 : 0); // it stands in front of the fur, and only its root has no line
    if (D.earOver) { const xs = P.map(v => v[0]), front = Math.max(...xs), wide = front - Math.min(...xs); return (i, X, Y) => (out.t[i] >= 0 && inHead(X, Y)[0] - ox > front - wide * .34 ? 1 : 0); } // a great flat ear hangs from its front edge
    const tip = P.reduce((a, b) => (Math.hypot(...b) > Math.hypot(...a) ? b : a)), near = [...P].sort((a, b) => Math.hypot(a[0] - tip[0], a[1] - tip[1]) - Math.hypot(b[0] - tip[0], b[1] - tip[1])).slice(-2), base = [0, 1].map(i => (near[0][i] + near[1][i]) / 2), long = Math.hypot(tip[0] - base[0], tip[1] - base[1]) || 1, ux = (tip[0] - base[0]) / long, uy = (tip[1] - base[1]) / long;
    return (i, X, Y) => { const [u, v] = inHead(X, Y), dx = u - ox - base[0], dy = v - base[1], up = (dx * ux + dy * uy) / long, side = Math.floor((dy * ux - dx * uy) * (g.size || 1) / 1.5), tuft = [.1, .3, .16, .36, .06, .24][((side % 6) + 6) % 6]; return out.t[i] >= 0 && up < tuft ? 2 : up < .62 ? 1 : 0; };
  };
  // A great ear is a sheet of skin that hangs from its front edge: it spreads when the animal calls, folds back in pain, stays hanging when the head tips, and throws a shadow on the neck.
  // `skin`: the elephant's, with a rolled upper edge and folds that run out from the root. `hair`: the mammoth's, small and thick, with locks hanging from it.
  const fan = (ox, far, { ramp = g.headCoat || g.coat, mark } = {}) => {
    const P = D.earShape[0], hair = D.earFan === 'hair', front = Math.max(...P.map(v => v[0])), wide = front - Math.min(...P.map(v => v[0])), top = Math.min(...P.map(v => v[1])), deep = Math.max(...P.map(v => v[1])) - top, pivot = [front, top + deep * .3];
    const spread = p.wince ? .8 : 1 + .1 * Math.min(1, Math.max(0, p.jaw) / .4), a = p.wince ? .2 : Math.max(-.3, Math.min(.3, -(p.head || 0) * .35)), ca = Math.cos(a), sa = Math.sin(a), out2 = ([x, y]) => { const u = (x - pivot[0]) * spread, v = y - pivot[1]; return [pivot[0] + u * ca - v * sa + ox, pivot[1] + u * sa + v * ca]; };
    const back = (X, Y) => { const [hu, hv] = inHead(X, Y), u = hu - ox - pivot[0], v = hv - pivot[1]; return [(u * ca + v * sa) / spread / wide, (v * ca - u * sa) / deep]; }; // where this dot is on the ear: 0 at the root to -1 at the far edge, and up or down from the pivot
    const round = []; for (let i = 0; i < P.length; i++) { const [A0, B0, C0, D0] = [-1, 0, 1, 2].map(q => P[(i + q + P.length) % P.length]); for (let t = 0; t < 1; t += .125) round.push([0, 1].map(q => .5 * (2 * B0[q] + (C0[q] - A0[q]) * t + (2 * A0[q] - 5 * B0[q] + 4 * C0[q] - D0[q]) * t * t + (3 * B0[q] - A0[q] - 3 * C0[q] + D0[q]) * t ** 3))); }
    const T = poly(blank(), round.map(v => h(out2(v))), 3), size = Z / FINE;
    if (hair) for (const [u, v, l] of [[-.86, .4, 5], [-.66, .56, 6], [-.44, .6, 5.5], [-.24, .5, 4]]) { const x = pivot[0] + u * wide, y = pivot[1] + v * deep, k = wide / 15; poly(T, [[x - 1.8 * k, y - 2 * k], [x + 1.8 * k, y - 2 * k], [x + .2 * k, y + l * k * .8]].map(q => h(out2(q))), 3); } // locks on the lower edge
    const dx = Math.round(-1.2 * Z) * (p.turn < 0 ? -1 : 1), dy = Math.round((hair ? 1.4 : 2.4) * Z), shade = new Set(); filled(T, i => { for (const q of [i + dy * W + dx, i + (dy >> 1) * W + (dx >> 1)]) if (T[q] < 0 && out.t[q] > 1) shade.add(q); }); for (const q of shade) out.t[q]--; // its shadow
    filled(T, i => {
      const X = i % W, Y = (i - X) / W, [u, v] = back(X, Y), edge = n => { for (const q of [i - n * W, i - n * W - n, i - n]) if (T[q] < 0) return true; return false; }, low = n => T[i + n * W] < 0, at = Math.atan2(v * 1.25, -u), lock = n => [0, .05, -.04, .03, -.06, .02][((Math.floor(n) % 6) + 6) % 6], grain = lock(at * 13);
      if (hair) { // the hollow lies near the root, and hair from the brow and the rim hangs over it
        const strand = ((Math.floor((X + Y * .3) / 1.6) % 5) + 5) % 5, ragged = [.02, .16, -.05, .1, -.02][strand], hollow = Math.hypot((u + .36) / .2, (v + .02) / (.2 + ragged * .8)) < 1;
        T[i] = v < .12 + ragged && edge(1) ? 4 : hollow ? (v < -.04 - ragged ? 1 : 2) : Math.hypot((u + .45) / (.4 + ragged), (v - .08) / (.42 + ragged)) < 1 && strand !== 1 ? 2 : 3; return;
      }
      const out1 = Math.hypot(u, v * 1.1), fold = [-.6, -.12, .36, .86].some((f, n) => Math.abs(at - f - .1 * Math.sin(out1 * 5 + n)) * out1 * wide * size < (out1 > .5 ? .8 : .5)) && out1 > .34 && out1 < .8 + grain * 2, hem = Math.round(size * (2.6 + grain * 22)), taper = Math.max(0, Math.min(1, (.24 - v) / .34)); // the rolled edge thins out down the back, and the hanging point is edged with light
      T[i] = u + grain * 2 > -.13 ? 3 : edge(Math.round(size * 1.8 * taper)) ? 4 : v < .02 && edge(Math.round(size * (1.8 * taper + 1.2 * Math.min(1, -v * 6)))) ? 1 : v > .36 && low(2) ? 3 : fold ? 1 : v < .4 + grain * 2 && low(hem) ? 1 : out1 + grain * 1.6 > .66 && v < .4 || u + grain * 2 > -.24 && v < .1 ? 3 : 2;
    });
    if (mark) filled(T, i => { const X = i % W, [u, v] = inHead(X, (i - X) / W); T[i] = mark(Math.round(u * size) + 400, Math.round(v * size) + 400, T[i], .5, 0); });
    out.stamp(T, ramp, { far, join: (i, X, Y) => (out.t[i] >= 0 && back(X, Y)[0] > (hair ? -.3 : -.16) ? 1 : 0) });
  };
  const ear = (ox, far) => {
    if (g.look?.ear) { g.look.ear({ ...kit, h, fan }, ox, far); return; }
    if (D.earFan) { fan(ox, far); return; }
    const T = blank();
    if (D.earShape) { poly(T, D.earShape[0].map(v => h([v[0] + ox, v[1]])), 3); poly(T, D.earShape[1].map(v => h([v[0] + ox, v[1]])), D.earTone ?? 1); for (const [t, P] of D.earPlanes || []) poly(T, P.map(v => h([v[0] + ox, v[1]])), t); out.stamp(T, g.headCoat || g.coat, { far, join: rooted(D.earShape[0], ox) }); return; }
    if (D.ear === 'wolf') { poly(T, [[-10, -7], [-9, -23], [-6, -21], [2, -10]].map(v => h([v[0] + ox, v[1]])), 3); poly(T, [[-7, -9], [-7, -19], [-1, -10]].map(v => h([v[0] + ox, v[1]])), 1); }
    else { poly(T, [[-9, -9], [-10, -16], [-6, -19], [-1, -18], [1, -12]].map(v => h([v[0] + ox, v[1]])), 3); poly(T, [[-7, -11], [-7, -15], [-3, -16], [-2, -12]].map(v => h([v[0] + ox, v[1]])), 1); }
    out.stamp(T, g.headCoat || g.coat, { far, join: rooted(D.ear === 'wolf' ? [[-10, -7], [-9, -23], [-6, -21], [2, -10]] : [[-9, -9], [-10, -16], [-6, -19], [-1, -18], [1, -12]], ox) });
  };
  g.look?.nape?.({ ...kit, h });
  if (!D.earOver) ear(D.earGap ?? 7, 1);
  horns(1); palm(1);
  if (M.includes('venom')) { out.stamp(tube([a3(h([-6, 11]), 5), a3(h([1, 14]), 6.5), a3(h([7, 10]), 4)], { hatch: 0, add: glow }), 'venom'); }
  // The mouth is always a little open: gap, jaw and lower teeth behind, then the skull, lip line and upper fangs in front.
  const J = D.jaw, open = Math.min(1, Math.max(0, p.jaw) / .3), ja = J.rest * open + p.jaw, jc = Math.cos(ja), js = Math.sin(ja), j = ([x, y]) => h([J.at[0] + x * jc - y * js, J.at[1] - (D.shut ?? 3) * (1 - open) + x * js + y * jc]);
  // A tooth is a curved spike: wide at the gum, one pixel at the tip, leaning back toward the throat.
  const tooth = (to, x, y, len0, w0) => { const T = blank(), size = D.toothSize || 1, len = len0 * size, w = w0 * size * (D.toothWide || 1); for (let q = 0, n = Math.abs(len) * 2 * FINE; q <= n; q++) { const u = q / n, half = w / 2 * FINE * (1 - u) ** .8, [cx, cy] = to([x - 1.5 * u * u, y + len * u]); for (let a = -half; a <= half; a += .5) { const X = Math.round(zx(cx) + a), Y = Math.round(zy(cy)); if (X >= 0 && Y >= 0 && X < W && Y < H) T[Y * W + X] = 5; } } out.rim = true; out.stamp(T, 'bone', { line: false }); out.rim = false; };
  out.stamp(poly(blank(), [h([5, 2]), h([D.fangs[0][0] + 2, D.lipY - 3]), j([J.teeth[0][0] + 2, 2]), j([0, 3])], 0), 'mouth', { line: false });
  if (D.tongue) { if (p.jaw > .2 && !(p.wince && D.tongue.length > 3)) out.stamp(tube(D.tongue.map(([x, y, r]) => a3(j([x, y - p.jaw * x * .5]), r)), { hatch: 0, add: 1 }), 'mouth', { line: false }); } // a long tongue
  else if (p.jaw > .2 && !D.trunk) { const n = Math.min(1, J.teeth[0][0] / 15); out.stamp(poly(blank(), [j([3 * n, -3 * n]), j([10 * n, -4 * n]), j([15 * n, -2 * n]), j([15 * n, 1]), j([3 * n, 1])], 3), 'mouth', { line: false }); } // no longer than its jaw
  const chops = poly(blank(), J.p.map(j).map(([x, y]) => [x, Math.min(y, GY - 1)]), J.tone), shaggyJaw = BEASTS[g.head]?.mark === 'strands' && !p.dead;
  if (shaggyJaw) { const [ox, oy] = j([0, 0]), a = p.head + p.tilt + ja, c = Math.cos(a), s = Math.sin(a), dot = Z / FINE; filled(chops, i => { const X = i % W, dx = (X - zx(ox)) / Z * p.turn, dy = ((i - X) / W - zy(oy)) / Z; if (chops[i] > 0) chops[i] = MARKS.strands(Math.round((dx * c + dy * s) * dot) + 400, Math.round((dy * c - dx * s) * dot) + 400, chops[i]); }); } // long hair does not stop at the jaw
  out.stamp(chops, g.face || g.coat);
  const unbearded = maned && [out.t.slice(), out.r.slice()];
  if (g.beard) { // it hangs from the chin, straight down whatever the jaw does, swinging a little
    const hair = D.beardAt || BEARD, [rx, ry] = j(hair[0]), [ox, oy] = hair[0];
    out.stamp(tube(hair.map(([x, y, q]) => { const [hx, hy] = j([x, y]); return a3([hx * .25 + (rx + x - ox) * .75, Math.min(GY - q - 2, hy * .25 + (ry + y - oy) * .75)], q); }), { fur: 2, mark: shaggyJaw && MARKS.strands }), g.beard, { join: (i, X, Y) => { const [tx, ty] = j(hair.at(-1)), [a, c] = [zx(rx), zy(ry)], [ex, ey] = [zx(tx), zy(ty)], far = Math.hypot(ex - a, ey - c) || 1, up = ((X - a) * (ex - a) + (Y - c) * (ey - c)) / far / far, side = Math.floor(((X - a) * (ey - c) - (Y - c) * (ex - a)) / far / 1.5 / FINE), lock = (((side * 5) % 7) + 7) % 7; return up < lock * .06 - .12 || up > 1.05 - lock * .07 ? 2 : 1; } }); // its roots and its ends are ragged, and no line cuts it from the chin
  }
  if (maned) filled(out.t, i => { if (maned.leg[i]) { out.t[i] = unbearded[0][i]; out.r[i] = unbearded[1][i]; } }); // a raised near leg is in front of the beard
  if (open > .3 && !D.flat && !D.bare && !D.underLip) [[J.teeth[0][0], 5.5, 3], [J.teeth[0][0] - 5, 2.6, 1.4], [J.teeth[0][0] - 9, 2.6, 1.4]].filter(([x]) => x > (D.gum ?? -99)).forEach(([x, len, w]) => tooth(j, x, 0, -len, w));
  const tusks = () => { out.rim = true; for (const [set, add] of [[D.underLip && D.farTusks, 0], [D.tusks, 2]]) for (const P of set || []) { const T = tube(P.map(([x, y, q]) => { const [X, Y] = h([x, y]); return [X, Math.min(Y, GY - q - 1), q]; }), { hatch: 0, add }); if (D.tuskLip) filled(T, i => { const X = i % W, [u, v] = inHead(X, (i - X) / W); if (u < P[1][0] && v < D.tuskLip[0] + D.tuskLip[1] * [0, .7, .2, 1, .4][((Math.floor(u / 1.5) % 5) + 5) % 5]) T[i] = -1; }); out.stamp(T, 'bone'); } /* tuskLip: the lip, or its hair, hangs over the root */ out.rim = false; };
  if (D.farTusks && !D.trunk && !D.underLip) { out.rim = true; for (const Q of D.farTusks) out.stamp(tube(Q.map(([x, y, q]) => a3(h([x, y]), q)), { hatch: 0, add: 1 }), 'bone', { far: 1 }); out.rim = false; } // the far tusk is behind the snout
  if (D.underLip) tusks(); // rooted behind the lip, so the skull covers their tops
  const T = poly(blank(), D.shape.map(h), 3); for (const [t, P] of D.planes) poly(T, P.map(h), t);
  if (!p.dead) worked(T, D, coatOf(g, D), g.neckMark, (X, Y) => { const dx = (X - zx(A[0])) / Z * p.turn, dy = (Y - zy(A[1])) / Z; return [dx * hc + dy * hs, dy * hc - dx * hs]; }, (u, v) => { const [x, y] = h([u, v]); return Math.round(zy(y)) * W + Math.round(zx(x)); }, Z / FINE, (g.mark || g.neckMark) && !SLEEK.has(g.mark) ? 1 : g.mark || (B.fur || 0) > .5 ? .4 : .22);
  if (D.headMark) for (const [t, P] of D.headMark) poly(T, P.map(h), t);
  const tufted = g.neckFade && !his && g.furry && !g.mane?.endsWith('Mane');
  const join = (i, X, Y) => { // the back of the head has no edge: its fur runs into the neck's
    const dx = (X - zx(A[0])) / Z * p.turn, dy = (Y - zy(A[1])) / Z, u = dx * hc + dy * hs, v = Math.floor((dy * hc - dx * hs) / 1.5);
    if (throat[i] < 0 && trunk[i] < 0) return u < rear * .45 && !p.dead ? 2 : 0; // corners at the back of the skull are rounded off
    return u < rear * (1 - (tufted ? [.16, .6, .3, .78, .42, .68, .22] : [.1, .34, .2, .46, .26, .4, .14])[((v % 7) + 7) % 7]) ? 2 : u < rear * .3 ? 1 : 0; // 2: the neck shows, 1: the head shows, without a line
  };
  if (tufted) filled(T, i => { const X = i % W; if (neckT[i] >= 0 && join(i, X, (i - X) / W) === 2) { out.t[i] = neckT[i]; out.r[i] = neckR[i]; } }); // between the tufts it is neck, not the far ear
  out.stamp(T, g.face || g.coat, { join });
  if (g.face && !p.dead) { const back = out.ramp(g.neck || g.coat); filled(T, i => { const X = i % W, [u, v] = inHead(X, (i - X) / W), lock = [.5, .22, .66, .34, .58, .12, .42][((Math.floor(v * Z / FINE / 1.5) % 7) + 7) % 7]; if ((u < rear * lock || T[i] < 3 && v < D.eye[1] - 1.5 && u < D.eye[0] + 2) && out.t[i] === T[i]) { out.r[i] = back; if (g.neckMark === 'black') out.t[i] = Math.min(3, out.t[i]); } }); } // a face of another colour starts in locks of the neck's
  if (tufted) for (let v = -16; v < 18; v += .5 / Z) { // and its shades run out over the neck in tufts, so there is no line where one ends
    const lock = ((Math.floor(v / 1.5) % 7) + 7) % 7, from = rear * (1 - [.16, .6, .3, .78, .42, .68, .22][lock]) + 1.5, spot = u => { const [x, y] = h([u, v]); return Math.round(zy(y)) * W + Math.round(zx(x)); };
    const i = spot(from); if (T[i] < 1 || out.t[i] < 1) continue;
    for (let u = 0, long = [7, 2.5, 5, 1.5, 6, 3, 4][lock]; u < long; u += .5 / Z) { const q = spot(from - 1.5 - u); if (throat[q] >= 0 && out.t[q] > 0) { out.t[q] = T[i]; out.r[q] = out.r[i]; } }
  }
  if (D.skin) { const T = blank(); for (const [t, P] of D.skin[1]) poly(T, P.map(h), t); if (D.skinSoft && !p.dead) { const S = T.slice(), size = Z / FINE, edge = Math.min(...D.skin[1].flatMap(([, P]) => P.map(q => q[0]))) - 2; for (let i = 0; i < T.length; i++) { if (out.t[i] < 1) continue; const X = i % W, [u, v] = inHead(X, (i - X) / W); if (Math.abs(u - edge) > 16 || Math.abs(v) > 22) continue; const o = [-1.3, .9, -.2, 1.5, -.8, .4, 1.1][((Math.floor((u * .3 + v) * size / 1.2) % 7) + 7) % 7], [x, y] = h([u + o, v + o * .3]); T[i] = S[Math.round(zy(y)) * W + Math.round(zx(x))]; } } /* its shades run into each other in short hairs */ if (g.head !== 'boar' && !p.dead) { const S = T.slice(), size = Z / FINE; filled(T, i => { const X = i % W, [u, v] = inHead(X, (i - X) / W), lock = [0, 2.6, 1, 3.6, .4, 1.8][((Math.floor((u * .5 + v) * size / (D.skinHair || 1.5)) % 6) + 6) % 6] * (D.skinHair || 1) / size, [x, y] = h([u - lock, v - lock * .5]); if (u < D.eye[0] && S[Math.round(zy(y)) * W + Math.round(zx(x))] < 0) T[i] = -1; }); } out.stamp(T, D.skin[0], { line: false }); } // bare skin on a furry head
  const dots = (P, tone) => { const T = blank(); for (const [x, y] of P) T[(zy(y) | 0) * W + (zx(x) | 0)] = tone; out.stamp(T, g.headCoat || g.coat, { line: false }); };
  const lipMid = D.lip[D.lip.length >> 1]; if (!(D.ajar && across(D.shape, lipMid[0])[1] - lipMid[1] > 2.5)) dots(spline(D.lip.map(v => [...h(v), 1])), 0); // a mouth that stands open below a high lip line has no second, shut one
  if (D.bare) { /* a mutation brings its own teeth */ } else if (D.flat) { out.rim = true; if (open > .3) for (const [to, x, y, n] of [[h, D.flat[0], D.lipY, 3], [h, D.flat[0] - 3, D.lipY, 3], [j, D.flat[1], 1, -3], [j, D.flat[1] - 3, 1, -3]]) { if (D.inMouth && to === j) continue; const y0 = D.inMouth ? across(D.shape, x)[1] - 1 : y, T = poly(blank(), [to([x - 1.4, y0]), to([x + 1.4, y0]), to([x + 1.4, y0 + n + (D.inMouth ? 1 : 0)]), to([x - 1.4, y0 + n + (D.inMouth ? 1 : 0)])], D.inMouth ? 5 : 4); if (D.inMouth) { const R = out.ramp('mouth'); filled(T, i => { if (out.r[i] !== R) T[i] = -1; }); } out.stamp(T, 'bone', { line: !D.inMouth }); } } /* inMouth: they show only inside the open mouth */
  else if (D.underLip) { /* the sabers are its only teeth */ } else if (open > .3) { const f = D.fangs[0][0]; for (const [x, len, w] of [[f - 1, 8.5, 3.6], [f - 6, 3, 1.5], [f - 10, 3.4, 1.5], [f - 14, 2.6, 1.4]].filter(([x]) => x > (D.gum ?? -99))) tooth(h, x, D.lipY, len, w); }
  else if (!D.tucked) { tooth(h, D.fangs[0][0] - 2, D.lipY, 4.5, 3.4); tooth(h, D.fangs[2][0] - 1, D.lipY, 2, 2.2); }
  out.rim = false;
  if (p.lick > 0 && !D.tongue) { const [a, c] = D.lip, l = p.lick; out.stamp(tube([a3(h([c[0], c[1]]), 1.6), a3(h([a[0] - 1, a[1] + 1]), 2.2), a3(h([a[0] + 6 * l, a[1] + 3 * l]), 2.5), a3(h([a[0] + 9 * l, a[1] + 1.5 * l]), 1.9)], { hatch: 0, add: 1 }), 'mouth'); }
  if (D.tear) { const T = spline(D.tear.map(v => [...h(v), 1])); dots(T, 0); dots(T.map(([x, y]) => [x + 1 / FINE, y]), 0); } // a cheetah's black line from eye to mouth
  if (D.whiskers) dots(D.whiskers.map(h), 2);
  if (D.wrinkles) dots(D.wrinkles.flatMap(([x, y]) => [h([x, y]), h([x + .6, y + 1]), h([x + 1.2, y + 2])]), 1);
  if (!D.earOver && !D.earFront) ear(0, 0);
  if (!D.crown) horns(0);
  palm(0);
  if (D.lock) { const T = blank(); for (const [t, P] of D.lock) poly(T, P.map(h), t); out.stamp(T, g.mane); } // a forelock
  for (const [x, y, dx, dy, w] of D.bristles || []) out.stamp(poly(blank(), [[x - w, y + 1], [x + dx, y + dy], [x + w, y]].map(h), 4), 'bone', { line: false }); // short quills over the brow
  if (D.crown) out.stamp(tube(D.crown.map(([x, y, q]) => a3(h([x, y]), q)), { fur: 2.4 }), g.mane);
  if (D.crown) {
    horns(0);
    if (D.hornRoot) for (const { tubes } of D.horns || []) for (const [[x, y, q], [x1, y1]] of tubes) { const m = Math.hypot(x1 - x, y1 - y) || 1, u = (x1 - x) / m, v = (y1 - y) / m; out.stamp(tube([[-q * 1.1, q * 1.05], [q * .15, q * .95], [q * .9, q * .5]].map(([d, w]) => a3(h([x + u * d, y + v * d]), w)), { fur: 3, add: -1 }), g.mane, { line: false }); } // the wool closes over its root
  }
  if (D.trunk) {
    const P = trunkOf(D, p).map(([x, y, q]) => a3(h([x, y]), q));
    for (const q of P) q[1] = Math.min(q[1], GY - q[2] - 1); // never through the floor
    if (D.farTusks) { out.rim = true; for (const Q of D.farTusks) out.stamp(tube(Q.map(([x, y, q]) => a3(h([x, y]), q)), { hatch: 0, add: 1 }), 'bone', { far: 1 }); out.rim = false; } // the far tusk is behind the trunk
    out.stamp(tube(P, { mark: (x, y, v, t, n) => (t < .12 ? Math.min(v, 3) : MARKS.wrinkles(x, y, t < .3 ? Math.min(v, 3) : v, t, n)) }), g.headCoat || g.coat, { join: (i, X, Y) => { const [u, v] = inHead(X, Y), away = Math.hypot(u - D.trunk[0][0], v - D.trunk[0][1]) / D.trunk[0][2]; return out.t[i] >= 0 && away < 2.6 ? 1 : 0; } }); // it grows out of the face: no line around its root
  }
  if (!D.underLip) tusks();
  if (D.earOver || D.earFront) ear(0, 0);
  if (D.nose.length) out.stamp(poly(blank(), D.nose.map(h), 0), g.headCoat || g.coat, { line: false });
  g.look?.head?.({ ...kit, h, j, tooth });

  // colour, then a tinted outline around the whole animal
  const px = new Uint8ClampedArray(W * H * 4), RGB = {}, get = n => RGB[n] ||= PAL(n).map(hex);
  const put = (x, y, col) => { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= W || y >= H) return; const i = (y * W + x) * 4; px[i] = col[0]; px[i + 1] = col[1]; px[i + 2] = col[2]; px[i + 3] = 255; };
  for (let i = 0; i < W * H; i++) if (out.t[i] >= 0) put(i % W, i / W | 0, get(out.ramps[out.r[i]])[out.t[i]]);
  const solid = (x, y) => x >= 0 && y >= 0 && x < W && y < H && out.t[y * W + x] >= 0, ink = get(g.coat)[0];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (!solid(x, y) && (solid(x - 1, y) || solid(x + 1, y) || solid(x, y - 1) || solid(x, y + 1))) put(x, y, ink);
  const eye0 = h(D.eye), ex = zx(eye0[0]), ey = zy(eye0[1]), E = EYE[D.eyeMap], col = { K: hex('#120d1c'), A: hex((g.iris || D.iris)[0]), D: hex((g.iris || D.iris)[1]), P: hex('#120d1c'), W: hex('#fffbe8') }, lid = get(out.ramps[out.r[Math.round(ey - 5 * FINE) * W + Math.round(ex)]] || g.coat)[2];
  const cells = E.flatMap((row, v) => [...row].flatMap((q, u) => (q === '.' ? [] : [[u, v]]))), broad = cells.length ? Math.max(...cells.map(c => c[0])) - Math.min(...cells.map(c => c[0])) + 1 : 3;
  const creased = pale => { // on a black face: no patch of lid, only the ">" itself, pale, with a dark edge
    const n = Math.max(7, broad * .95) * FINE, a = Math.atan2(hs, hc) * .3, at = (x, y, c) => put(ex + (x * Math.cos(a) - y * Math.sin(a)) * (p.turn < 0 ? -1 : 1), ey + x * Math.sin(a) + y * Math.cos(a), c);
    for (const [dx, dy, c] of [[-1, 0, col.K], [1, 0, col.K], [0, -1, col.K], [0, 1, col.K], [0, 0, pale]]) for (let q = 0; q <= n * 3; q++) { const u = q / n / 3; for (const s of [-1, 1]) at(n * (.5 - u) + dx, s * u * n * .5 + dy, c); }
  };
  const squeezed = () => { // in pain: pressed shut to one sharp ">", two thin strokes that meet at the front, on a patch of plain fur
    if (g.darkLid) return creased(hex(g.darkLid));
    const ys = D.shape.map(v => v[1]), n = Math.min(11, Math.max(7, broad * .95, (Math.max(...ys) - Math.min(...ys)) * Z / FINE * .25)) * FINE, light = c => c[0] * .3 + c[1] * .59 + c[2] * .11, tones = {}, bald = ['mouth', 'bone', 'horn', 'antler', 'rim', 'hoof'];
    const around = (reach, each) => { for (let y = -Math.ceil(n * reach); y <= n * reach; y++) for (let x = -Math.ceil(n * reach); x <= n * reach; x++) { const X = Math.round(ex) + x, Y = Math.round(ey) + y, i = Y * W + X, r = Math.hypot(x / .95, y / .85) / n; if (r < reach && solid(X, Y) && !bald.includes(out.ramps[out.r[i]])) each(i, r, X, Y); } };
    around(1.5, (i, r) => { if (r > .8 && out.t[i] > 1) (tones[out.r[i]] ||= []).push(out.t[i]); });
    const [coat, all] = Object.entries(tones).sort((a, b) => b[1].length - a[1].length)[0] || [out.ramp(g.coat), [3]], fur = get(out.ramps[coat]); all.sort((a, b) => a - b); let tone = all[all.length >> 1]; const striped = light(fur[all[all.length * .85 | 0]]) - light(fur[all[all.length * .15 | 0]]) > 120; const black = striped && g.head === 'skunk'; if (black) tone = all[0]; if (striped && !black) tone = all[all.length * .85 | 0]; const plain = tone; // a black face with a white stripe stays black
    while (!black && tone < 5 && light(fur[tone]) < 92) tone++; // a dark face gets a lighter lid
    around(1.25, (i, r, X, Y) => { if (r < 1.02 + (X + Y * 2) % 3 * .08) put(X, Y, fur[r > .72 + (X * 3 + Y) % 4 * .06 ? Math.max(plain, tone - 1) : tone]); });
    const pale = (!striped || black) && light(fur[tone]) < 118 && fur[tone].map((c, i) => Math.round(c + ([236, 220, 196][i] - c) * (black ? .7 : .42))); // on a dark face the strokes get a pale rim
    const ink = col.K, a = Math.atan2(hs, hc) * .3, at = (x, y, c = ink) => put(ex + (x * Math.cos(a) - y * Math.sin(a)) * (p.turn < 0 ? -1 : 1), ey + x * Math.sin(a) + y * Math.cos(a), c); // it hardly turns with the head, or it reads as a 7
    if (pale) for (let q = 0; q <= n * 3; q++) { const u = q / n / 3; for (const s of [-1, 1]) for (const [i, j] of [[1.6, 0], [-2, 0], [0, 1.8], [0, -1.8]]) at(n * (.5 - u) + i, s * u * n * .5 + j, pale); }
    for (let q = 0; q <= n * 3; q++) { const u = q / n / 3; for (const s of [-1, 1]) { at(n * (.5 - u), s * u * n * .5); at(n * (.5 - u) - 1, s * u * n * .5); if (n > 7.4 * FINE && u > .2 && u < .8) at(n * (.5 - u), s * (u * n * .5 + 1)); } }
  };
  const level = g.look?.levelEye, [ec, es] = level ? [1, 0] : [hc, hs];
  if (p.dead) for (let i = -3 * FINE; i <= 3 * FINE; i++) for (const s of [1, -1]) for (const w of [0, 1]) put(ex + i + w, ey + i * s, col.K);
  else if (B.ball) for (let i = -3 * FINE; i <= 3 * FINE; i++) { const sag = (1 - (i / FINE / 3) ** 2) * 1.4 * FINE; for (const w of [0, .5]) put(ex + i * hc - (sag + w) * hs, ey + i * hs + (sag + w) * hc, col.K); } // a shut eye
  else if (p.wince) squeezed();
  else for (let y = -7 * FINE | 0; y <= 7 * FINE; y++) for (let x = -9 * FINE | 0; x <= 9 * FINE; x++) {
    const X = Math.round(ex) + x, Y = Math.round(ey) + y, m = x * (p.turn < 0 ? -1 : 1), u = Math.round((m * ec + y * es) / FINE) + 5, v = Math.round((-m * es + y * ec) / FINE) + 3, q = E[v]?.[u];
    if (q && q !== '.') put(X, Y, p.blink ? (!E[v + 1]?.[u] || E[v + 1][u] === '.' ? col.K : lid) : q !== 'K' && p.glare && !(level && D.eyeMap.startsWith('billy')) && !/[^.K]/.test(E[v - 1] || '') ? col.K : col[q]); // a glare lowers the lid
  }
  if (D.feelers && !p.dead && !B.ball) for (const [x, y, dx, dy] of D.feelers) for (let q = 0, n = Math.hypot(dx, dy) * Z * 1.6; q <= n; q++) { // long whiskers, right off the face: white, and dark underneath where they cross the fur
    const u = q / n, [X, Y] = h([x + dx * u, y + dy * u + 2.2 * u * u]), i = Math.round(zx(X)), k = Math.round(zy(Y)); if (solid(i, k + 1) && u > .12) put(i, k + 1, hex('#6b4a3a')); put(i, k, hex('#fffdf2'));
  }
  g.look?.paint?.({ ...kit, h, px, zx, zy, put, hex, solid });
  return B.ball ? landed(px, GY + (pose.drop || 0), p.out) : px;
}
const EXTRA = { rim: Array(6).fill('#0d0910'), venom: ['#12302c', '#1c5a43', '#2f9150', '#6ccb4f', '#bdf06a', '#f3ffc0'], chitin: ['#1d1426', '#3d2440', '#6a3a55', '#985a66', '#c98a7c', '#efc6a4'], glow: ['#10284a', '#1b5c8c', '#2aa3c4', '#5fe0e0', '#b4fff0', '#ffffff'], mouth: ['#2a0d1e', '#4d1530', '#8d2741', '#cf5462', '#ee8d86', '#ffc4b0'], bone: ['#3a3048', '#6b6072', '#a89ca0', '#d8cec2', '#f2ecdc', '#fffbee'] };
EXTRA.hoof = ['#120e18', '#241c28', '#3a2f38', '#584a4e', '#7a6a68', '#a08f86']; EXTRA.horn = ['#231a20', '#4a3a38', '#7a6450', '#a68c68', '#cdb68a', '#ecdcb4']; EXTRA.antler = ['#2c1f22', '#5a4338', '#8a6a4c', '#b89468', '#dcc08e', '#f4e4ba'];
const PAL = n => RAMP[n] || EXTRA[n];
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));

export const BEASTS = {
  wolf: { name: 'wolf', body: 'wolf', head: 'wolf', tail: 'brush', coat: 'wolf', saddle: 1 },
  lion: { name: 'lion', body: 'lion', head: 'lion', tail: 'tuft', coat: 'lion', mane: 'lionMane', size: 1.12 },
  liowolf: { name: 'liowolf', body: 'lion', head: 'wolf', tail: 'tuft', coat: 'mix', mane: 'mixMane', saddle: 1 },
  venomwolf: { name: 'venom liowolf', body: 'lion', head: 'wolf', tail: 'tuft', coat: 'mix', mane: 'mixMane', saddle: 1, mut: ['spines', 'venom'] },
  stingwolf: { name: 'sting wolf', body: 'wolf', head: 'wolf', tail: 'brush', coat: 'wolf', saddle: 1, mut: ['plates', 'stinger'] },
  glowlion: { name: 'glow lion', body: 'lion', head: 'lion', tail: 'tuft', coat: 'lion', mane: 'lionMane', mut: ['lights'] },
  ...ANIMALS, ...ANIMALS_B,
};
