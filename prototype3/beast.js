// Beasts on the 480x270 grid. Bodies, limbs and tails grow from jointed parts, redrawn for every pose; heads and feet come from heads.js.
import { INK, KEYS, NONE } from './pad.js';
import { head, foot } from './heads.js';
export const W = 236, H = 190, GX = 112, GY = 178;       // sprite canvas, and the point on the ground under the body
export const RAMP = {
  wolf: ['#1b1a2e', '#3b3f66', '#5f6a8e', '#8d99b0', '#bfc8cc', '#f2eee0'], wolf6: ['#151324', '#2e2f4e', '#4c5377', '#74809c', '#a6b2c0', '#eeeadd'],
  grizzly: ['#26131b', '#53292a', '#80472f', '#ad6f3f', '#d79f5c', '#f5d49a'], deer: ['#2c1420', '#6d322c', '#a35633', '#d08548', '#edb877', '#fdf0d6'],
};
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), INKRGB = KEYS.map(k => hex(INK[k]));
const spl = P => { const out = [], q = [P[0], ...P, P[P.length - 1]]; for (let i = 1; i < q.length - 2; i++) { const n = Math.max(3, Math.hypot(q[i + 1][0] - q[i][0], q[i + 1][1] - q[i][1]) / 1.2 | 0); for (let k = 0; k < n; k++) { const t = k / n; out.push([0, 1, 2].map(j => { const a = q[i - 1][j], b = q[i][j], c = q[i + 1][j], d = q[i + 2][j]; return .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3); })); } } out.push(P[P.length - 1]); return out; };
const bend = (a, b, l1, l2, side) => { const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.min(Math.hypot(dx, dy), l1 + l2 - .1) || 1, k = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - k * k)); return [a[0] + dx / d * k - dy / d * h * side, a[1] + dy / d * k + dx / d * h * side]; };
const jag = (x, n, h) => Math.abs(((x % n) + n) % n - n / 2) / n * 2 * h;       // clumped edge for coat markings

// All tubes light as one solid; a dark crease is cut where one form passes in front of another.
function form(tubes, flip, mark) {
  const Z = new Float32Array(W * H).fill(-1e9), own = new Uint8Array(W * H), U = new Float32Array(W * H), V = new Float32Array(W * H), S = [];
  tubes.forEach((t, id) => { const c = spl(t.p); c.forEach((s, k) => S.push([s[0], s[1], Math.max(.6, s[2]), t.z || 0, id, k / c.length])); });
  const each = f => { for (const s of S) { const r = s[2]; for (let y = Math.max(1, Math.floor(s[1] - r)); y <= Math.min(H - 2, s[1] + r); y++) for (let x = Math.max(1, Math.floor(s[0] - r)); x <= Math.min(W - 2, s[0] + r); x++) { const dx = x + .5 - s[0], dy = y + .5 - s[1], q = r * r - dx * dx - dy * dy; if (q > 0) f(y * W + x, dx / r, dy / r, Math.sqrt(q) / r, Math.sqrt(q) + s[3], s); } } };
  each((i, nx, ny, nz, z, s) => { if (z > Z[i]) { Z[i] = z; own[i] = s[4] + 1; U[i] = s[5]; V[i] = ny; } });
  const A = new Float32Array(W * H), B = new Float32Array(W * H), lx = flip ? .45 : -.45;
  each((i, nx, ny, nz, z) => { const g = Z[i] - z; if (g > 4) return; const w = Math.exp(-g / 1.2); A[i] += w * (nx * lx - ny * .78 + nz * .44); B[i] += w; });
  const l = A.map((v, i) => B[i] ? v / B[i] : 0), T = new Int8Array(W * H).fill(-1), part = new Uint8Array(W * H);
  for (let i = 0; i < W * H; i++) if (own[i]) { const t = tubes[own[i] - 1]; let s = 0, n = 0; for (const d of [-W, -1, 0, 1, W]) if (own[i + d] && Math.abs(Z[i + d] - Z[i]) < 4) { s += l[i + d]; n++; } const v = s / n; let q = v > .76 ? 4 : v > .24 ? 3 : v > -.3 ? 2 : 1; if (mark) q = mark(t.id, U[i], V[i], q, i % W, i / W | 0); T[i] = Math.max(1, Math.min(5, q)); part[i] = t.part || 1; }
  for (let i = W; i < W * H - W; i++) if (T[i] >= 0) for (const d of [1, -1, -W]) if (own[i + d] && own[i + d] !== own[i] && Z[i + d] - Z[i] > 3.2) { T[i] = Z[i + d] - Z[i] > 6 ? 0 : 1; break; }
  // single stray pixels read as noise at this size
  for (let i = W; i < W * H - W; i++) if (T[i] > 1) { const n = [1, -1, W, -W].map(d => T[i + d]); if (!n.includes(T[i]) && n[0] === n[1]) T[i] = Math.max(1, n[0]); }
  return { T, part };
}

// ---------- species. Everything a body gives is above the line, everything a head gives is below it. ----------
export const SPECIES = {
  wolf: {
    short: 'wolf', ramp: 'wolf', paw: 'paw', leg: 'claw', top: 90, neckR: 12,
    torso: [[-31, -48, 14], [-9, -47, 13], [16, -47, 18]], neck: [[17, -52, 17], [30, -58, 14], [36, -60, 12]], rump: [-41, -52],
    hip: [-32, -44], sh: [20, -40], hr: [12, 7, 4.4, 4], fr: [9, 6, 4.6, 4.2], hl: [20, 19], fl: [17, 18], hock: 14, wrist: 8, feet: { nF: 29, fF: 14, nH: -40, fH: -24 },
    tufts: [[[27, -38, 7], [30, -29, 4], [27, -23, .8]]],
    mark: (id, u, v, q, x) => id === 'torso' && v < -.35 - jag(x, 10, .3) ? 2 : id === 'torso' && v > .62 ? 4 : id === 'tuft' ? q + 1 : id === 'leg' && u > .8 ? q + 1 : q,
    base: { health: 5, attack: 6, defense: 4, speed: 8, dodge: 7, senses: 9 },
    kind: 'wolf', headR: 12, size: 1.16, status: 'howl', bite: 24, tail: t => [[0, 0, 5], [-10, 2 - t * 9, 7.5], [-20, 10 - t * 24, 7.5], [-28, 20 - t * 38, 1.4]], tailMark: (u, v, q) => u > .82 ? 1 : v > .35 ? q + 1 : q,
  },
  grizzly: {
    short: 'bear', ramp: 'grizzly', paw: 'bear', leg: 'claw', top: 100, neckR: 16,
    torso: [[-36, -42, 24], [-10, -47, 24], [17, -48, 26]], neck: [[21, -55, 23], [34, -58, 19], [41, -58, 17]], rump: [-58, -50], hump: [[0, -66, 8], [13, -72, 11], [28, -66, 9]],
    hip: [-37, -38], sh: [22, -41], hr: [18, 12, 8.4, 7], fr: [14, 11, 8.6, 7.6], hl: [18, 17], fl: [17, 19], hock: 8, wrist: 8, feet: { nF: 32, fF: 11, nH: -45, fH: -20 },
    tufts: [[[32, -40, 9], [34, -30, 5], [30, -23, .8]]],
    mark: (id, u, v, q, x) => id === 'leg' && u > .45 + jag(x, 6, .06) ? q - 1 : q,
    base: { health: 9, attack: 9, defense: 8, speed: 3, dodge: 2, senses: 6 },
    kind: 'bear', headR: 16, size: 1.2, status: 'roar', bite: 24, special: 'maul', tail: () => [[0, 0, 6], [-5, 1, 5], [-9, 4, 2.6]], tailMark: (u, v, q) => q,
  },
  deer: {
    short: 'deer', ramp: 'deer', paw: 'hoof', leg: 'kick', top: 114, neckR: 9.5,
    torso: [[-28, -52, 14.5], [-8, -51, 13], [16, -52, 15.5]], neck: [[17, -57, 14], [30, -64, 11], [38, -66, 9.5]], rump: [-39, -57],
    hip: [-29, -48], sh: [17, -46], hr: [11, 6, 3.4, 3], fr: [8, 5, 3.4, 3], hl: [21, 19], fl: [18, 18], hock: 17, wrist: 10, feet: { nF: 27, fF: 12, nH: -38, fH: -20 }, tufts: [],
    mark: (id, u, v, q, x) => id === 'torso' && v > .6 ? 4 : id === 'neck' && u > .35 && v > .45 ? 5 : id === 'torso' && u < .5 && v < -.1 && v > -.6 && ((x / 4 | 0) % 3 === 0) && Math.abs(v + .35) < .13 ? 5 : id === 'leg' && u > .85 ? q - 1 : q,
    base: { health: 5, attack: 6, defense: 3, speed: 9, dodge: 8, senses: 8 },
    kind: 'deer', headR: 9.5, size: 1.12, status: 'glare', bite: 8, special: 'antlers', tail: t => t > .5 ? [[0, 0, 4], [-5, -7, 5], [-7, -15, 5], [-5, -23, 1.4]] : [[0, 0, 4], [-6, 2, 4.6], [-9, 8, 3.6], [-9, 14, 1]], tailMark: (u, v, q) => u > .25 ? 5 : q,
  },
};
const HEAD_GIVES = ['kind', 'headR', 'size', 'status', 'bite', 'tail', 'tailMark'];
/** The one pairing rule. The body parent gives body, legs, size and coat; the head parent gives head and tail, resized to fit the neck and dyed to the coat. */
export function cross(bodyId, headId, extra = {}) {
  const B = SPECIES[bodyId], A = SPECIES[headId], same = B === A, g = { ...B, lv: 1 };
  for (const k of HEAD_GIVES) g[k] = A[k];
  g.headK = A.size * (same ? 1 : Math.max(.84, Math.min(1.2, Math.sqrt(B.neckR / A.headR)))); g.tailK = same ? 1 : Math.max(.8, Math.min(1.25, B.neckR / A.headR));
  g.special = A.special || (B.special === 'antlers' ? null : B.special) || null;           // antlers live on the head, so they never come from the body
  g.name = same ? bodyId : A.short + B.short; g.top = B.top + (same ? 0 : (A.top - A.torso[2][1] * -1) - (B.top - B.torso[2][1] * -1)) * .8;
  g.stat = {}; for (const k in B.base) g.stat[k] = k === 'senses' ? A.base[k] : k === 'dodge' || k === 'attack' ? Math.round((A.base[k] + B.base[k]) / 2) : B.base[k];
  Object.assign(g, extra); g.moves = [['bite', 'bite', g.bite], [g.leg, g.leg, g.leg === 'kick' ? 26 : g.paw === 'bear' ? 24 : 18], ['slam', 'body', Math.round(8 + g.stat.health * 1.4)], [g.status, g.status === 'glare' ? 'eye' : 'cry', 0], ...(g.special ? [[g.special, 'special', 32]] : []), ['guard', 'guard', 0]];
  return g;
}
const V = SPECIES.wolf;
export const SPEC = {
  wolf1: cross('wolf', 'wolf'),
  wolf6: cross('wolf', 'wolf', { lv: 6, ramp: 'wolf6', top: 102, headK: 1.3, torso: [[-33, -49, 16], [-9, -49, 16], [15, -51, 24]], neck: [[14, -57, 23], [29, -63, 19], [37, -64, 15]], rump: [-45, -54], hr: [14, 9, 5.6, 5], fr: [12, 8, 6, 5.4], tailK: 1.2, feet: { nF: 31, fF: 13, nH: -42, fH: -24 },
    tufts: [[[29, -46, 11], [34, -30, 5], [31, -17, .8]], [[20, -40, 10], [21, -27, 5], [15, -16, .8]], [[20, -74, 9], [9, -84, 4], [2, -88, .8]], [[8, -70, 9], [-5, -78, 4], [-13, -80, .8]], [[-4, -62, 9], [-17, -69, 4], [-25, -69, .8]]],
    scars: [[[-18, -54], [-9, -43]], [[-12, -55], [-3, -44]], [[-6, -55], [2, -46]], [[-39, -48], [-32, -40]]], stat: { health: 8, attack: 9, defense: 7, speed: 8, dodge: 7, senses: 9 } }),
  grizzly: cross('grizzly', 'grizzly', { lv: 3 }), deer: cross('deer', 'deer', { lv: 2 }),
  deerbear: cross('grizzly', 'deer', { lv: 2 }), wolfdeer: cross('deer', 'wolf', { lv: 2 }),
};

export const REST = { dx: 0, dy: 0, air: 0, tilt: 0, piv: 'h', head: 'snarl', hx: 0, hy: 0, tail: 0, look: 0 };
const FAR = [0, 1, 1, 2, 3, 4];
// feet in a pose are [shift from rest, height, state, angle]; state p planted, l lifted, s striking
export function draw(g, pose = {}, flip = false) {
  if (typeof g === 'string') g = SPEC[g];
  const p = { ...REST, ...pose }, c = Math.cos(p.tilt), s = Math.sin(p.tilt), [vx, vy] = p.piv === 'f' ? g.sh : g.hip;
  const b = ([x, y, r]) => { const X = x - vx, Y = y - vy, q = [GX + p.dx + vx + X * c - Y * s, GY + p.dy - p.air + vy + X * s + Y * c]; return r == null ? q : [...q, r]; };
  const buf = new Uint8Array(W * H).fill(NONE), part = new Uint8Array(W * H), feet = [];
  const stamp = (F, far) => { for (let i = W; i < W * H - W; i++) if (F.T[i] >= 0) for (const d of [1, -1, W]) if (buf[i + d] !== NONE && F.T[i + d] < 0) buf[i + d] = 0; for (let i = 0; i < W * H; i++) if (F.T[i] >= 0) { buf[i] = far ? FAR[F.T[i]] : F.T[i]; part[i] = F.part[i]; } };
  const lay = (q, x, y, pt, o = {}) => {
    x = Math.round(x - (o.mir ? q.w - q.ox : q.ox)); y = Math.round(y - q.oy); const at = (i, j) => i < 0 || j < 0 || i >= q.w || j >= q.h ? NONE : q.b[j * q.w + (o.mir ? q.w - 1 - i : i)];
    for (let j = 0; j < q.h; j++) for (let i = 0; i < q.w; i++) { const v = at(i, j), X = x + i, Y = y + j; if (X < 1 || Y < 1 || X >= W - 1 || Y >= H - 1) continue; const k = Y * W + X;
      if (v === NONE) { if (o.edge && buf[k] !== NONE && part[k] !== pt && (at(i + 1, j) !== NONE || at(i, j + 1) !== NONE || at(i, j - 1) !== NONE || at(i - 1, j) !== NONE)) buf[k] = Math.min(buf[k] < 10 ? buf[k] : 1, 1); continue; }
      buf[k] = o.far && v < 10 ? FAR[v] : v; part[k] = pt; }
  };
  const leg = (n, fore, far) => {
    const F = p[n] || [0, 0, 'p', 0], up = F[2] !== 'p', ankle = [GX + g.feet[n] + F[0], GY - 6 - F[1] - p.air], a = F[3] || 0, R = fore ? g.fr : g.hr, len = fore ? g.wrist : g.hock;
    const th = -Math.PI / 2 + (fore ? -.1 : g.paw === 'bear' ? -.12 : -.34) + (up ? a : 0), w = [ankle[0] + Math.cos(th) * len, ankle[1] + Math.sin(th) * len], top = b(fore ? [g.sh[0] + (far ? 3 : 0), g.sh[1]] : [g.hip[0] + (far ? 3 : 0), g.hip[1] - (far ? 5 : 0)]);
    const L = (fore ? g.fl : g.hl).map(v => v * (fore && F[2] === 's' ? 1.32 : 1)), max = L[0] + L[1] - .5, ex = w[0] - top[0], ey = w[1] - top[1], ed = Math.hypot(ex, ey);
    if (ed > max) { const X = up || Math.abs(ey) >= max ? top[0] + ex / ed * max : top[0] + Math.sign(ex) * Math.sqrt(max * max - ey * ey), Y = up || Math.abs(ey) >= max ? top[1] + ey / ed * max : w[1]; ankle[0] += X - w[0]; ankle[1] += Y - w[1]; w[0] = X; w[1] = Y; }
    const j = bend(top, w, L[0], L[1], fore ? 1 : -1); j[1] = Math.min(j[1], GY - R[1] - 2);
    feet.push([ankle, F[2] === 'p' && g.paw === 'bear' && !fore ? 'flat' : { p: 'planted', l: 'lifted', s: 'striking' }[F[2]], up ? a : 0]);
    return { p: [[...top, far && !fore ? R[0] * .72 : R[0]], [...j, R[1]], [...w, R[2]], [...ankle, R[3]]], z: fore ? 6 : 5, part: 3, id: 'leg' };
  };
  const mark = (id, u, v, q, x, y) => id === 'tail' ? g.tailMark(u, v, q) : g.mark(id, u, v, q, x, y), doFeet = far => { for (const f of feet.splice(0)) lay(foot(g.paw, f[1], f[2], g.lv), ...f[0], 3, { far }); };
  const [rx, ry] = g.rump, tail = { p: g.tail(p.tail).map(([x, y, r]) => b([rx + x * g.tailK, ry + y * g.tailK, r * g.tailK])), part: 4, id: 'tail', z: -4 };
  stamp(form([leg('fH', 0, 1), leg('fF', 1, 1)], flip, mark), 1); doFeet(1);
  const n = g.neck.length - 1, N = g.neck.map((q, i) => b([q[0] + p.hx * i / n, q[1] + p.hy * i / n, q[2]])), floor = GY - (g.kind === 'deer' && p.head === 'lowered' ? 40 : 22) * g.headK, sink = Math.max(0, N[n][1] - floor); N.forEach((q, i) => q[1] -= sink * i / n); const [hx, hy] = N[n];       // the head never goes through the ground
  stamp(form([{ p: g.torso.map(b), id: 'torso' }, { p: N, id: 'neck', z: -1 }, tail, leg('nH', 0, 0), leg('nF', 1, 0), ...(g.hump ? [{ p: g.hump.map(b), id: 'hump', z: -1 }] : []), ...g.tufts.map(q => ({ p: q.map(b), id: 'tuft', z: 3 }))], flip, mark)); doFeet(0);
  for (const L of g.scars || []) { const q = L.map(b); for (let k = 0; k <= 20; k++) { const x = Math.round(q[0][0] + (q[1][0] - q[0][0]) * k / 20), y = Math.round(q[0][1] + (q[1][1] - q[0][1]) * k / 20), i = y * W + x; if (buf[i] < 10) { buf[i] = 10 + KEYS.indexOf('V'); if (buf[i + 1] < 10 && buf[i + 1] > 1) buf[i + 1] = 1; } } }
  const HD = head(g.kind, p.head, g.lv, g.headK), mir = !!p.look; lay(HD, hx, hy, 5, { mir, edge: 1 });
  const R = RAMP[g.ramp].map(hex), px = new Uint8ClampedArray(W * H * 4), sun = flip ? 1 : -1, put = (i, q) => { px[i * 4] = q[0]; px[i * 4 + 1] = q[1]; px[i * 4 + 2] = q[2]; px[i * 4 + 3] = 255; };
  for (let i = W; i < W * H - W; i++) { const v = buf[i]; if (v !== NONE) put(i, v < 10 ? R[v] : INKRGB[v - 10]); else { const top = buf[i + W] !== NONE, near = buf[i - sun] !== NONE, dark = buf[i - W] !== NONE || buf[i + sun] !== NONE; if (dark) put(i, R[0]); else if (top || near) put(i, R[1].map((v, k) => (v + R[0][k]) >> 1)); } }
  const at = q => [hx + (q[0] - HD.ox) * (mir ? -1 : 1), hy + q[1] - HD.oy];
  return { px, part, eye: at(HD.eye), mouth: at(HD.mouth) };
}
