// What a broken jaw, leg or tail looks like: silly first, gory second. Works on any animal, mutated or not.
import { aside, FINE, GX, GY, H, OX, OY, W, RAMP, trunkOf } from './beast.js';
import { clamp, shank, span, up, wave, wear } from './mutations.js';

RAMP.tongue = ['#260a24', '#54204a', '#7f3568', '#a65084', '#c478a0', '#e2a6c0']; // a bruised plum
RAMP.gut = ['#2c0610', '#6a0f1e', '#a81a26', '#dc3a34', '#f0605a', '#ffb0a0'];
const jag = n => [0, 1.4, .4, 2, .8, 1.7][((Math.round(n) % 6) + 6) % 6];
// The end of a bone, with its two round knobs, pointing along (dx, dy).
const bone = ({ out, tube }, [x, y], [dx, dy], r, len) => {
  const e = [x + dx * len, y + dy * len], knob = s => tube([[e[0] - dy * r * s, e[1] + dx * r * s, r * 1.15], [e[0] - dy * r * s + .4, e[1] + dx * r * s, r * 1.15]], { hatch: 0, add: 1 });
  out.rim = true; out.stamp(tube([[x, y, r * .85], [...e, r * .85]], { hatch: 0 }), 'bone'); out.stamp(knob(1), 'bone'); out.stamp(knob(-1), 'bone'); out.rim = false;
};
// Drops falling from a wound, and a small puddle under it.
const bleed = ({ zx, zy, put, hex, tick, memo }) => {
  const ground = (GY + OY) / FINE;
  for (const [n, [x, y]] of (memo.wounds || []).entries()) {
    const X = Math.round(zx(x)), Y = Math.round(zy(y)), red = hex('#dc3a34'), dark = hex('#a81a26');
    for (const o of [0, .5]) { const t = (tick * .045 + n * .3 + o) % 1, at = Y + t * t * (ground - Y); if (at < ground - 1) { put(X + n % 2 + o * 4 - 1, at, red); put(X + n % 2 + o * 4 - 1, at + 1, red); put(X + n % 2 + o * 4 - 1, at + 2, dark); } }
    for (let i = -6; i <= 6; i++) { put(X + i, ground, Math.abs(i) > 4 ? dark : red); if (Math.abs(i) < 5) put(X + i, ground + 1, dark); }
  }
};
const wound = (k, at) => { (k.memo.wounds ||= []).push(at); };

const HURT = {
  head: { // the jaw hangs off its hinge, one tooth left, tongue out
    data: D => ({ ...D, bare: 1, lame: 1, tongue: undefined, trunk: D.trunk?.slice(0, Math.ceil(D.trunk.length * .55)), tusks: D.tusks?.map(P => P.slice(0, Math.max(2, Math.ceil(P.length * .55)))), jaw: { ...D.jaw, at: [D.jaw.at[0] - 1, D.jaw.at[1] + 3.5] } }),
    pose: p => ({ jaw: .62 + (p.jaw || 0) * .35 + wave(p.tick || 0, .21) * .09, hy: p.hy + 2 }),
    head: k => {
      const { out, tube, poly, blank, h, j, D, tick, tooth, a3 } = k, s = span(D), J = D.jaw, sway = wave(tick, .21, 1) * 2.4;
      for (const [x, w] of [[-1, 1.5], [3, 1.2]]) out.stamp(tube([a3(h([J.at[0] + x, J.at[1] - 5.5]), w), a3(j([x + .6, .5]), w)], { hatch: 0 }), 'gut', { line: false }); // the last strands
      const tip = J.teeth[0][0] - 2, root = j([tip - 5, -1]), lip = j([tip + 1, 0]);
      out.stamp(tube([a3(root, 1.8 * s), a3(lip, 2.4 * s), [lip[0] + 1.6 + sway * .3, Math.min(GY - 5, lip[1] + 4 * s), 3.1 * s], [lip[0] + 1.4 + sway * .6, Math.min(GY - 4, lip[1] + 6.5 * s), 3.3 * s]], { hatch: 0, add: 1 }), 'tongue'); // short and flat, widest at the round end
      out.stamp(tube([[lip[0] + .4, lip[1] + .5, .5], [lip[0] + 1.6 + sway * .5, Math.min(GY - 5, lip[1] + 6 * s), .5]], { hatch: 0, mark: () => 1 }), 'tongue', { line: false }); // the crease down the middle
      if (D.trunk || D.tusks) for (const P of [D.trunk, ...(D.tusks || [])].filter(Boolean)) { const [x, y, r] = (P === D.trunk ? trunkOf(D, k.p) : P).at(-1), q = h([x, y]); // a trunk swings up with the jaw
        out.stamp(tube([[q[0] - r * .3, q[1], r * .95], [q[0] + r * .3, q[1] + .6, r * .9]], { hatch: 0 }), 'gut'); wound(k, [q[0], q[1] + r]); }
      if (!D.trunk) tooth(h, D.fangs?.[0]?.[0] - 3 || D.lip[0][0] - 4, D.lipY, 4.6 * s, 3);
      if (!D.flat && !D.trunk) out.stamp(poly(blank(), [[tip - 9, .5], [tip - 7, -3.4], [tip - 5.4, .5]].map(j), 4), 'bone', { line: false });
      wound(k, j([tip - 7, 4]));
    },
    paint: bleed,
  },
  legs: { // the near front foot stays where it stood while the stump waves about above it
    pose: p => ({ dy: p.dy + 1.5, tilt: p.tilt + .035 + wave(p.tick || 0, .3) * .012 }),
    sever: (k, leg, lift) => {
      const { out, tube, limbs, B, zx, zy, tick, memo } = k, old = [out.t.slice(), out.r.slice()], hairs = k.hairs?.length, gut = out.ramp('gut'), r = shank(B);
      const keep = (cut, [dx, dy], side, ours = () => true) => { const X = zx(cut[0]), Y = zy(cut[1]), got = []; for (let i = 0; i < W * Math.min(H, GY + OY); i++) { if (out.t[i] === old[0][i] && out.r[i] === old[1][i]) continue; const u = (i % W - X) / FINE, v = ((i / W | 0) - Y) / FINE, deep = (u * dx + v * dy) * side; if (deep < 0) continue; const d = deep > 4.5 ? deep : deep - jag(u * dy - v * dx); if (d >= 0 && ours(i)) got.push(i, d < 2.4 ? 2 + (((i % W - OX + ((i / W | 0) - OY) * W) % 3 + 3) % 3 > 0) : out.t[i], d < 2.4 ? gut : out.r[i]); } return got; }, lay = (got, by = 0) => { for (let q = 0; q < got.length; q += 3) { out.t[got[q] - by] = got[q + 1]; out.r[got[q] - by] = got[q + 2]; } };
      const near = (x, y, [ax, ay], [bx, by]) => { const [x0, y0, x1, y1] = [zx(ax), zy(ay), zx(bx), zy(by)], q = clamp(((x - x0) * (x1 - x0) + (y - y0) * (y1 - y0)) / ((x1 - x0) ** 2 + (y1 - y0) ** 2 || 1), 0, 1); return Math.hypot(x - x0 - (x1 - x0) * q, y - y0 - (y1 - y0) * q); };
      const size = ({ foot, low, bend }) => Math.hypot(foot[0] - low[0], foot[1] - low[1]) + Math.hypot(low[0] - bend[0], low[1] - bend[1]);
      const away = Math.round(9 * (zx(1) - zx(0))), later = FINE > 1 ? 0 : away; // big dots draw the foot in its place and then move it
      const { n, at, cutA, foot } = aside(later - away, () => { leg([0, 0, 0]); const stood = limbs.pop(), n = size(stood), at = clamp(n * .42, 8.5, 15), cutA = up(stood, at); return { n, at, cutA, foot: keep(cutA, [0, 1], 1) }; }); if (k.hairs) k.hairs.length = hairs || 0;
      out.t.set(old[0]); out.r.set(old[1]);
      leg([lift[0] + wave(tick, .5) * 1.6, lift[1] - 1, lift[2] || 0]); const raised = limbs.at(-1), { top, bend, low } = raised, folded = lift[1] < -6, mid = u => [0, 1].map(i => bend[i] + (top[i] - bend[i]) * u); // a raised leg folds, so it is cut across the upper arm
      const cutB = folded ? mid(.3) : up(raised, Math.max(at + 8, n * .86)), a = folded ? bend : up(raised, Math.max(at + 2, n * .6)), m = Math.hypot(a[0] - cutB[0], a[1] - cutB[1]) || 1, dir = [(a[0] - cutB[0]) / m, (a[1] - cutB[1]) / m], stump = keep(cutB, dir, -1, i => !folded || near(i % W, i / W | 0, top, bend) <= near(i % W, i / W | 0, bend, low));
      out.t.set(old[0]); out.r.set(old[1]);
      cutA[0] -= 9; // it stands a little apart, so the gap shows
      if (!k.p.lying) { // a dead one lies on top of it
      out.rim = true; out.stamp(tube([[cutA[0], cutA[1] + 2, clamp(r * .4, 1.1, 2.2)], [cutA[0] + .4, cutA[1] - 3, clamp(r * .4, 1.1, 2.2)]], { hatch: 0, add: 1 }), 'bone'); out.rim = false;
      lay(foot, later);
      }
      bone(k, [cutB[0] - dir[0] * 2, cutB[1] - dir[1] * 2], dir, clamp(r * .36, 1.2, 2.2), clamp(r * 1.7, 6, 10));
      lay(stump);
      wound(k, [cutB[0] - 2, cutB[1]]); memo.lost = cutA;
    },
    paint: bleed,
  },
  tail: { // bitten off, and still twitching on the floor
    cut: (k, root) => {
      k.tips = k.memo.tip = undefined; // nothing drips or cracks from a tail that is gone
      const { out, zx, zy, tick } = k, X = zx(root[0]), Y = zy(root[1]), all = [], gut = out.ramp('gut'); let far = 0;
      for (let i = 0; i < W * Math.min(H, GY + OY); i++) if (out.t[i] >= 0) { const d = Math.hypot(i % W - X, (i / W | 0) - Y) / FINE; all.push([i, d]); far = Math.max(far, d); }
      const bob = far < 24, L = bob ? far * .6 : clamp(far * .3, 7, 15), off = bob ? all.map(([i]) => [i % W, i / W | 0, out.t[i], out.r[i]]) : [];
      let sx = 0, sy = 0, n = 0;
      for (const [i, d] of all) { const e = d - L - jag((i % W + (i / W | 0) - OY) / FINE) + 1; if (e > 0) { if (!bob) off.push([i % W, i / W | 0, e < 2.2 ? 2 : out.t[i], e < 2.2 ? gut : out.r[i]]); out.t[i] = -1; } else if (e > -2.4) { out.t[i] = 3; out.r[i] = gut; sx += i % W; sy += i / W | 0; n++; } }
      if (!n) return;
      const size = zy(1) - zy(0), end = bob ? [root[0] - L * .6, root[1] - L * .2] : [root[0] + (sx / n - X) / size, root[1] + (sy / n - Y) / size], m = Math.hypot(end[0] - root[0], end[1] - root[1]) || 1, dir = [(end[0] - root[0]) / m, (end[1] - root[1]) / m];
      const stump = [out.t.slice(), out.r.slice()]; bone(k, end, dir, 1.4, 5); for (let i = 0; i < W * Math.min(H, GY + OY); i++) if (stump[0][i] >= 0) { out.t[i] = stump[0][i]; out.r[i] = stump[1][i]; }
      wound(k, [end[0] + dir[0] * 3, end[1] + 2]);
      if (off.length < 6) return;
      const xs = off.map(p => p[0]), ys = off.map(p => p[1]), w = Math.max(...xs) - Math.min(...xs), tall = Math.max(...ys) - Math.min(...ys), lie = tall > w, x0 = Math.min(...xs), y1 = Math.max(...ys), y0 = Math.min(...ys), long = lie ? tall : w, heel = Math.min(X, zx(GX + k.B.hindX - 12)), left = Math.max(3, Math.round(heel - long - 5 * FINE)), flick = Math.sin(tick * .45) > .55 ? 1 : 0;
      for (const [x, y, t, q] of off) { const u = lie ? y1 - y : x - x0, v = lie ? x - x0 : y - y0, high = lie ? w : tall, lift = flick * Math.round(Math.max(0, 1 - u / long * 1.6) * 4) * FINE, i = (GY + OY - 1 - high + v - lift) * W + left + u; if (i >= 0 && i < W * Math.min(H, GY + OY)) { out.t[i] = t; out.r[i] = q; } }
    },
    paint: bleed,
  },
};
export const PARTS = ['head', 'legs', 'tail'];
export const maim = (g, parts) => wear(g, parts.map((id, i) => (i ? { ...HURT[id], paint: undefined } : HURT[id])), []);
