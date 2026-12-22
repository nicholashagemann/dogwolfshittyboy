// Bodies, limbs and tails are generated from jointed parts and lit as one form. Heads and feet come from heads.js.
import { INK, KEYS } from './pad.js';
import { head, foot } from './heads.js';
export const W = 420, H = 280, GX = 200, GY = 262;
export const RAMP = {
  wolf: ['#1b1a2e', '#34365a', '#566080', '#8791a5', '#bac2c4', '#eeeade'], wolf6: ['#14121f', '#2a2a45', '#474e6b', '#737e98', '#a9b4bf', '#e9e6da'],
  grizzly: ['#22121a', '#45262b', '#714235', '#9d6644', '#c7915d', '#e9c58f'], deer: ['#2a1420', '#5e2f2c', '#914e35', '#bf7847', '#dfa86f', '#f9ecd4'],
};
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), INKRGB = KEYS.map(k => hex(INK[k]));
const spl = (P, step = 2.4) => { const out = [], q = [P[0], ...P, P[P.length - 1]]; for (let i = 1; i < q.length - 2; i++) { const n = Math.max(3, Math.hypot(q[i + 1][0] - q[i][0], q[i + 1][1] - q[i][1]) / step | 0); for (let k = 0; k < n; k++) { const t = k / n; out.push([0, 1, 2].map(j => { const a = q[i - 1][j], b = q[i][j], c = q[i + 1][j], d = q[i + 2][j]; return .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3); })); } } out.push(P[P.length - 1]); return out; };
const bend = (a, b, l1, l2, side) => { const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.min(Math.hypot(dx, dy), l1 + l2 - .1) || 1, k = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - k * k)); return [a[0] + dx / d * k - dy / d * h * side, a[1] + dy / d * k + dx / d * h * side]; };

// Many tubes, one surface: each pixel blends the normals of every tube near the top, so light runs across joints.
function form(tubes, flip, mark) {
  const Z = new Float32Array(W * H).fill(-1e9), own = new Uint8Array(W * H), S = [];
  tubes.forEach((t, id) => { let run = 0; const c = spl(t.p); c.forEach((s, k) => { if (k) run += Math.hypot(s[0] - c[k - 1][0], s[1] - c[k - 1][1]); S.push([s[0], s[1], Math.max(.7, s[2]), t.z || 0, id, k / c.length, run]); }); });
  const each = (s, f) => { const r = s[2]; for (let y = Math.max(0, Math.floor(s[1] - r)); y <= Math.min(H - 1, s[1] + r); y++) for (let x = Math.max(0, Math.floor(s[0] - r)); x <= Math.min(W - 1, s[0] + r); x++) { const dx = x + .5 - s[0], dy = y + .5 - s[1], q = r * r - dx * dx - dy * dy; if (q > 0) f(y * W + x, dx / r, dy / r, Math.sqrt(q) / r, Math.sqrt(q) + s[3]); } };
  const U = new Float32Array(W * H), V = new Float32Array(W * H);
  for (const s of S) each(s, (i, nx, ny, nz, z) => { if (z > Z[i]) { Z[i] = z; own[i] = s[4] + 1; U[i] = s[5]; V[i] = ny; } });
  const A = new Float32Array(W * H), B = new Float32Array(W * H); const lx = flip ? .42 : -.42, ly = -.78, lz = .46;
  for (const s of S) each(s, (i, nx, ny, nz, z) => { const g = Z[i] - z; if (g > 9) return; const w = Math.exp(-g / 2.6); A[i] += w * (nx * lx + ny * ly + nz * lz); B[i] += w; });
  let l = A.map((v, i) => B[i] ? v / B[i] : 0);
  for (let k = 0; k < 2; k++) { const o = new Float32Array(W * H); for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const i = y * W + x; if (!own[i]) continue; let s = 0, n = 0; for (const d of [-W - 1, -W, -W + 1, -1, 0, 1, W - 1, W, W + 1]) if (own[i + d] && Math.abs(Z[i + d] - Z[i]) < 7) { s += l[i + d]; n++; } o[i] = s / n; } l = o; }
  const T = new Int8Array(W * H).fill(-1), part = new Uint8Array(W * H);
  for (let i = 0; i < W * H; i++) { if (!own[i]) continue; const t = tubes[own[i] - 1], v = l[i]; let q = v > .74 ? 4 : v > .3 ? 3 : v > -.22 ? 2 : 1; if (mark) q = mark(t.id, U[i], V[i], q, i % W, i / W | 0, v); T[i] = Math.max(1, Math.min(5, q)); part[i] = t.part || 1; }
  // a crease where one form passes clearly in front of another
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const i = y * W + x; if (T[i] < 0) continue; for (const d of [1, -1, -W]) if (own[i + d] && own[i + d] !== own[i] && Z[i + d] - Z[i] > 6) { T[i] = Math.max(0, Math.min(1, T[i] - 1)); break; } }
  return { T, part };
}

const tri = (x, n) => .62 * tr(x, n) + .38 * tr(x + 3, n * 1.7);
const tr = (x, n) => Math.abs((((x % n) + n) % n) / n - .5) * 2;     // clumped fur edge for markings
export const SPEC = {
  wolf: {
    name: 'wolf', kind: 'wolf', paw: 'paw', top: 186,
    torso: [[-60, -90, 19], [-36, -95, 18], [-10, -91, 17], [20, -91, 24], [40, -88, 27]], neck: [[42, -98, 25], [66, -104, 21], [84, -106, 17]], head: [94, -106],
    tail: t => [[-74, -96, 6], [-96, -96 - t * 16, 9], [-118, -86 - t * 38, 8.5], [-136, -74 - t * 58, 1.5]],
    hip: [-60, -84], sh: [42, -78], hr: [17, 11, 6.4, 5.4], fr: [14, 9.4, 6.8, 6], hl: [36, 34], fl: [30, 32], hock: 30, wrist: 17,
    feet: { nF: 60, fF: 36, nH: -84, fH: -50 },
    tufts: [[[56, -72, 9], [58, -58, 5], [54, -47, 1]], [[44, -64, 9], [42, -52, 5], [36, -44, 1]], [[72, -88, 9], [74, -76, 5], [69, -67, 1]], [[-70, -76, 9], [-80, -68, 4], [-88, -64, 1]], [[30, -110, 9], [16, -115, 4], [7, -113, 1]], [[52, -116, 9], [38, -122, 4], [28, -121, 1]]],
    mark: (id, u, v, q, x) => { const e = tri(x + v * 9, 11) * .16; if (id === 'torso' || id === 'neck') { if (v < -.34 - e) return Math.max(1, q - 1); if (v > .5 + e) return q + 2; if (id === 'neck' && v > .2 + e) return q + 1; } if (id === 'tail') return u > .8 ? 1 : v > .3 + e ? q + 1 : q; if (id === 'fleg' || id === 'hleg') return u > .5 ? q + 1 : q; return q; },
  },
  grizzly: {
    name: 'grizzly', kind: 'bear', paw: 'bear', top: 186,
    torso: [[-66, -76, 32], [-36, -86, 34], [-2, -86, 35], [34, -86, 36]], extra: [[[10, -112, 14], [32, -119, 18], [54, -110, 15]]], neck: [[46, -98, 32], [70, -100, 28], [86, -98, 24]], head: [97, -96],
    tail: t => [[-94, -92, 7], [-103, -88 - t * 6, 5], [-108, -82 - t * 8, 2]],
    hip: [-66, -70], sh: [44, -78], hr: [27, 19, 13, 11], fr: [21, 17, 12.6, 11.4], hl: [34, 32], fl: [32, 34], hock: 18, wrist: 16,
    feet: { nF: 60, fF: 30, nH: -82, fH: -44 },
    tufts: [[[66, -72, 14], [68, -58, 7], [62, -47, 1]], [[14, -120, 9], [2, -122, 4], [-6, -118, 1]]],
    mark: (id, u, v, q, x) => { const e = tri(x + v * 12, 14) * .18; if (id === 'extra' || id === 'neck') { if (v < -.1 - e) return q + 1; } if (id === 'torso' && v < -.5 - e) return q + 1; if (id === 'fleg' || id === 'hleg') return u > .46 ? q - 1 : q; return q; },
  },
  deer: {
    name: 'deer', kind: 'deer', paw: 'hoof', top: 208,
    torso: [[-54, -106, 20], [-30, -106, 19], [-4, -103, 19], [26, -105, 22], [40, -106, 21]], neck: [[42, -112, 19], [66, -126, 14], [82, -136, 11]], head: [90, -140],
    tail: t => t > .5 ? [[-70, -114, 5], [-78, -126, 7], [-82, -142, 8], [-80, -156, 2]] : [[-70, -116, 5], [-79, -112, 6.4], [-85, -101, 5.6], [-86, -90, 1]],
    hip: [-54, -98], sh: [38, -96], hr: [17, 9, 4.6, 3.8], fr: [12, 7, 4.4, 3.8], hl: [38, 34], fl: [34, 34], hock: 36, wrist: 20,
    feet: { nF: 58, fF: 30, nH: -78, fH: -42 }, tufts: [],
    mark: (id, u, v, q, x) => { const e = tri(x, 13) * .1; if (id === 'torso') { if (v > .52 + e) return q + 2; if (v < -.6) return Math.max(2, q - 1); } if (id === 'neck' && u > .45 && v > .25) return 5; if (id === 'neck' && v > .5) return q + 1; if (id === 'flag') return u < .12 ? q : 5; if (id === 'tail') return u > .82 || v > .05 && u < .5 ? 5 : u > .34 ? Math.max(4, q + 1) : q; if (id === 'chest') return q + 1; if (id === 'hleg' && u < .3 && v > .72) return 5; return q; },
  },
};
SPEC.wolf1 = { ...SPEC.wolf, ramp: 'wolf', lv: 1 };
SPEC.wolf6 = { ...SPEC.wolf, ramp: 'wolf6', lv: 6, top: 196,
  torso: [[-62, -92, 23], [-36, -98, 22], [-10, -93, 21], [18, -95, 32], [40, -90, 36]], neck: [[38, -104, 34], [64, -110, 30], [84, -110, 24]], head: [99, -109],
  hr: [21, 13, 7.6, 6.6], fr: [18, 12, 8.4, 7.4],
  tail: t => [[-76, -97, 8], [-98, -98 - t * 16, 11.5], [-121, -88 - t * 38, 10.5], [-141, -74 - t * 58, 1.5]],
  tufts: [[[58, -70, 13], [62, -50, 7], [56, -36, 1]], [[42, -62, 12], [40, -46, 6], [32, -36, 1]], [[74, -86, 12], [79, -68, 6], [73, -56, 1]], [[-72, -76, 10], [-84, -66, 5], [-93, -62, 1]], [[20, -116, 12], [4, -123, 5], [-8, -121, 1]], [[40, -124, 12], [24, -134, 5], [11, -133, 1]], [[60, -126, 12], [45, -138, 5], [32, -139, 1]], [[-14, -106, 7], [-26, -111, 3], [-35, -109, 1]]],
  scars: [[[-28, -100], [-16, -90], [-10, -78]], [[-18, -102], [-7, -92], [-2, -82]], [[34, -84], [46, -74]], [[-66, -86], [-56, -76]]] };
SPEC.grizzly = { ...SPEC.grizzly, ramp: 'grizzly', lv: 3 }; SPEC.deer = { ...SPEC.deer, ramp: 'deer', lv: 2 }; delete SPEC.wolf;

export const REST = { dx: 0, dy: 0, tilt: 0, piv: [0, -90], head: 'snarl', hx: 0, hy: 0, tail: 0, look: 0 };
// foot: [x, height, state, angle]; state p planted, l lifted, s striking
export function draw(id, pose = {}, flip = false) {
  const g = SPEC[id], p = { ...REST, ...pose }, c = Math.cos(p.tilt), s = Math.sin(p.tilt), [vx, vy] = p.piv;
  const b = ([x, y, r]) => { const X = x - vx, Y = y - vy, q = [GX + p.dx + vx + X * c - Y * s, GY + p.dy + vy + X * s + Y * c]; return r == null ? q : [...q, r]; };
  const buf = new Uint8Array(W * H).fill(255), part = new Uint8Array(W * H), feet = [];
  const stamp = (F, far) => { for (let i = 0; i < W * H; i++) if (F.T[i] >= 0) { for (const d of [1, -1, W]) if (buf[i + d] !== 255 && F.T[i + d] < 0) buf[i + d] = 0; } for (let i = 0; i < W * H; i++) if (F.T[i] >= 0) { buf[i] = far ? [0, 0, 1, 1, 2, 3][F.T[i]] : F.T[i]; part[i] = F.part[i]; } };
  const pad = (q, x, y, pt, o = {}) => { x = Math.round(x - q.ox); y = Math.round(y - q.oy); for (let j = 0; j < q.h; j++) for (let i = 0; i < q.w; i++) { const v = q.b[j * q.w + (o.mir ? q.w - 1 - i : i)]; if (v === 255) continue; const X = x + (o.mir ? i - q.w + 1 + 2 * q.ox : i), Y = y + j; if (X < 0 || Y < 0 || X >= W || Y >= H) continue; const k = Y * W + X; buf[k] = v === 245 ? 255 : o.far && v < 10 ? [0, 0, 1, 1, 2, 3][v] : v; part[k] = pt; if (o.shade) for (let n = 1; n < 4; n++) { const m = k + n * W; if (m < W * H && buf[m] < 10 && part[m] !== 5 && !q.b[(j + n) * q.w + i]) {} } } };
  const leg = (n, fore, far) => {
    const F = p[n] || [g.feet[n], 0, 'p', 0], up = F[2] !== 'p', ankle = [GX + F[0], GY - 9 - F[1]], a = F[3] || 0, R = fore ? g.fr : g.hr, len = fore ? g.wrist : g.hock, lean = fore ? -.12 : g.kind === 'bear' ? -.12 : -.36;
    const th = -Math.PI / 2 + lean + (up ? a : 0), w = [ankle[0] + Math.cos(th) * len, ankle[1] + Math.sin(th) * len], top = b(fore ? [g.sh[0] + (far ? 8 : 0), g.sh[1]] : [g.hip[0] + (far ? 12 : 0), g.hip[1]]);
    const L = fore ? g.fl : g.hl, j = bend(top, w, L[0], L[1], fore ? 1 : -1);
    feet.push([n, ankle, F[2] === 'p' && g.paw === 'bear' && !fore ? 'flat' : { p: 'planted', l: 'lifted', s: 'striking' }[F[2]], up ? a : 0, far]);
    return { p: [[...top, R[0]], [...j, R[1]], [...w, R[2]], [...ankle, R[3]]], z: fore ? 9 : 7, part: 3, id: fore ? 'fleg' : 'hleg' };
  };
  const doFeet = far => { for (const f of feet.splice(0)) pad(foot(g.paw, f[2], f[3], g.lv), f[1][0], f[1][1], 3, { far }); };
  const tail = { p: g.tail(p.tail).map(b), part: 4, id: g.kind === 'deer' && p.tail > .5 ? 'flag' : 'tail', z: -4 };
  stamp(form([leg('fH', 0, 1), leg('fF', 1, 1)], flip, g.mark), 1); doFeet(1);
  const [hx, hy] = b([g.head[0] + p.hx, g.head[1] + p.hy]), look = p.look ? -1 : 1, N = g.neck.map((q, i) => { const w = i / (g.neck.length - 1); return b([q[0] + p.hx * w, q[1] + p.hy * w, q[2]]); });
  const tubes = [{ p: g.torso.map(b), part: 1, id: 'torso' }, { p: N, part: 1, id: 'neck', z: -2 }, tail, leg('nH', 0, 0), leg('nF', 1, 0), ...(g.extra || []).map(q => ({ p: q.map(b), part: 1, id: 'extra', z: -3 })), ...g.tufts.map(q => ({ p: q.map(b), part: 1, id: 'chest', z: -5 }))];
  stamp(form(tubes, flip, g.mark)); doFeet(0);
  for (const L of g.scars || []) for (let k = 0; k < 40; k++) { const t = k / 40 * (L.length - 1), i = Math.min(L.length - 2, t | 0), f = t - i, q = b([L[i][0] + (L[i + 1][0] - L[i][0]) * f, L[i][1] + (L[i + 1][1] - L[i][1]) * f]).map(Math.floor), w = Math.sin((k + 2) / 43 * Math.PI) * 2.4; for (let n = 0; n < w; n++) if (buf[q[1] * W + q[0] + n] < 10) buf[q[1] * W + q[0] + n] = 10 + KEYS.indexOf('V'); const d = q[1] * W + q[0] + Math.ceil(w); if (buf[d] < 10) buf[d] = 1; }
  const HD = head(g.kind, p.head, g.lv), before = buf.slice(); pad(HD, hx, hy, 5, { mir: look < 0 });
  // the head throws a soft shadow on the neck and chest
  for (let y = 4; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; if (part[i] !== 5 && buf[i] > 1 && buf[i] < 6 && (part[i - W * 3] === 5 || part[i - W] === 5)) buf[i]--; }
  // tinted outline: light on the sunny side, dark in shadow
  const R = RAMP[g.ramp].map(hex), px = new Uint8ClampedArray(W * H * 4), sun = flip ? 1 : -1;
  const put = (i, q) => { px[i * 4] = q[0]; px[i * 4 + 1] = q[1]; px[i * 4 + 2] = q[2]; px[i * 4 + 3] = 255; };
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const i = y * W + x, v = buf[i]; if (v !== 255) { put(i, v < 10 ? R[v] : INKRGB[v - 10]); continue; }
    const dn = buf[i + W] !== 255, up = buf[i - W] !== 255, toward = buf[i - sun] !== 255, away = buf[i + sun] !== 255; if (up || away) put(i, R[0]); else if (dn || toward) put(i, R[1]); }
  const E = HD.eye, M = HD.mouth, at = q => [hx + (q[0] - HD.ox) * look, hy + q[1] - HD.oy];
  return { px, part, eye: at(E), mouth: at(M) };
}
