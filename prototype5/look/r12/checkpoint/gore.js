// What a broken jaw, leg or tail looks like: silly first, gory second. Works on any animal, mutated or not.
import { BODY, FINE, GX, GY, H, OY, W, RAMP, trunkOf } from './beast.js';
import { clamp, shank, span, up, wave, wear } from './mutations.js';

RAMP.tongue = ['#260a24', '#54204a', '#7f3568', '#a65084', '#c478a0', '#e2a6c0']; // a bruised plum
RAMP.gut = ['#2c0610', '#6a0f1e', '#a81a26', '#dc3a34', '#f0605a', '#ffb0a0'];
// Where to cut a leg so that the two bones never crowd: the lower one stands up, the other hangs down, and this much ground shows between them.
const GAP = 10, HIGHEST = .85; // dots on the screen; and how far up the upper leg a cut may go
const along = ({ foot, low, bend, top }) => { const P = [foot, low, bend, top.map((v, i) => bend[i] + (v - bend[i]) * HIGHEST)], long = P.slice(1).map((q, i) => Math.hypot(q[0] - P[i][0], q[1] - P[i][1])); return { most: long[0] + long[1] + long[2], at: d => { let left = d, i = 0; while (i < 2 && left > long[i]) left -= long[i++]; const m = long[i] || 1; return { cut: [0, 1].map(k => P[i][k] + (P[i + 1][k] - P[i][k]) * Math.min(1, left / m)), dir: [0, 1].map(k => (P[i][k] - P[i + 1][k]) / m) }; } }; };
const parted = (stood, raised, n, knob, size, belly) => { // a stump ends below the belly if the leg is long enough
  const path = along(raised); let at = clamp(n * .42, 9.5, 13), len = clamp(knob * 3.8, 5, 8.5);
  for (;;) {
    const top = up(stood, at)[1] - 3 - knob, clear = d => path.at(d).cut[1] + len - 2 + knob * 2.2 + GAP / size <= top; let d = at + 8;
    while (d < n * .86 && path.at(d).cut[1] > belly + 6) d += .5;
    while (d < path.most && !clear(d)) d += .5;
    if (clear(d) || (at <= 9.5 && len <= 4.5)) return { at, len, ...path.at(d) };
    at = Math.max(9.5, at - .5); len = Math.max(4.5, len - .5);
  }
};
// A loose piece lies down: turned until its long side is level, wound towards the animal, and then let down until all of it rests on the ground. Only a curl keeps its shape.
const settled = (off, gut) => {
  const n = off.length, mx = off.reduce((a, d) => a + d[0], 0) / n, my = off.reduce((a, d) => a + d[1], 0) / n; let xx = 0, yy = 0, xy = 0, far = 0;
  const at = new Map(); for (const d of off) { const [x, y] = [d[0] - mx, d[1] - my]; xx += x * x; yy += y * y; xy += x * y; far = Math.max(far, Math.hypot(x, y)); at.set(d[1] * W + d[0], d); }
  const a = Math.atan2(2 * xy, xx - yy) / 2, c = Math.cos(a), s = Math.sin(a), R = Math.ceil(far) + 1, columns = []; let side = 0;
  for (let u = -R; u <= R; u++) { const got = []; for (let v = -R; v <= R; v++) { const d = at.get(Math.round(my + u * s + v * c) * W + Math.round(mx + u * c - v * s)); if (d) { got.push([v, d[2], d[3]]); if (d[3] === gut) side += u; } } if (got.length) columns.push(got); }
  if (side < 0) columns.reverse();
  const floor = Math.max(...columns.map(got => got.at(-1)[0])), high = columns.map(got => got.at(-1)[0] - got[0][0] + 1), usual = [...high].sort((p, q) => p - q)[high.length >> 1], curls = columns.filter((got, i) => high[i] > got.length + 3).length > columns.length * .12;
  if (curls) { // it rests on its curve, never on two ends
    const top = Math.min(...columns.map(got => got[0][0])), heavy = columns.flat().reduce((q, [v]) => q + v, 0) / columns.flat().length > (top + floor) / 2;
    return { long: columns.length, dots: columns.flatMap((got, u) => got.map(([v, t, r]) => [u, heavy ? floor - v : v - top, t, r])) };
  }
  const low = columns.map(got => got.at(-1)[0]), ease = low.map((_, i) => { const near = low.slice(Math.max(0, i - 2), i + 3); return near.reduce((p, q) => p + q, 0) / near.length; });
  return { long: columns.length, dots: columns.flatMap((got, u) => { const flat = Math.min(1, usual * 1.35 / high[u]); return got.map(([v, t, r]) => [u, Math.max(0, Math.round((ease[u] - v) * flat)), t, r]); }) }; // an end that stands up is pressed flat
};
const jag = n => [0, 1.4, .4, 2, .8, 1.7][((Math.round(n) % 6) + 6) % 6];
// The end of a bone, with its two round knobs, pointing along (dx, dy).
const bone = ({ out, tube }, [x, y], [dx, dy], r, len) => {
  const e = [x + dx * len, y + dy * len], knob = s => tube([[e[0] - dy * r * s, e[1] + dx * r * s, r * 1.15], [e[0] - dy * r * s + .4, e[1] + dx * r * s, r * 1.15]], { hatch: 0, add: 1 });
  out.rim = true; out.stamp(tube([[x, y, r * .85], [...e, r * .85]], { hatch: 0 }), 'bone'); out.stamp(knob(1), 'bone'); out.stamp(knob(-1), 'bone'); out.rim = false;
};
// A bone that snapped: it ends in two uneven splinters.
const snapped = ({ out, tube, poly, blank, zx }, [x, y], [dx, dy], r, len) => {
  const at = (u, v) => [x + dx * u - dy * v, y + dy * u + dx * v]; out.rim = zx(r) - zx(0) > 2.6; // a thin one is all bone, no black edge
  out.stamp(tube([[x, y, r], [...at(len * .55, 0), r]], { hatch: 0, add: 1 }), 'bone');
  out.stamp(poly(blank(), [at(len * .4, -r * 1.05), at(len * 1.05, -r * .9), at(len * .72, -r * .1), at(len * 1.3, r * .8), at(len * .4, r * 1.05)], 4), 'bone'); out.rim = false;
};
// Drops falling from a wound, and a small puddle under it.
const bleed = ({ zx, zy, put, hex, tick, memo }) => {
  for (const [n, [x, y, pool, half = 6]] of (memo.wounds || []).entries()) {
    const X = Math.round(zx(x)), Y = Math.round(zy(y)), P = pool ?? X, few = pool !== undefined && GY + OY - Y < 30, red = hex('#dc3a34'), dark = hex('#a81a26');
    for (const o of few ? [0] : [0, .5]) { const t = (tick * .045 + n * .3 + o) % 1, at = Y + t * t * (GY + OY - Y); if (at < GY + OY - 1 && !(few && GY + OY - Y < 20)) { put(X + n % 2 + o * 4 - 1, at, red); put(X + n % 2 + o * 4 - 1, at + 1, red); if (!few) put(X + n % 2 + o * 4 - 1, at + 2, dark); } }
    for (let i = -half; i <= half; i++) { put(P + i, GY + OY, Math.abs(i) > half - 2 ? dark : red); if (Math.abs(i) < half - 1) put(P + i, GY + OY + 1, dark); }
  }
};
// On a cross the stump is the standing leg itself, cut just under the belly as it is drawn here, so it always comes out below it, with its own coat, and a bone under it.
const ownStump = (k, leg, { old, stood, cutA, stub, r, scale, raw, keep, hairs }) => {
  const { out, limbs, zx, zy, B, tick } = k, X = Math.round(zx(cutA[0])), from = Math.round(zy(k.b(B.chest[0], B.chest[1])[1])), ends = [];
  for (let x = Math.round(X - r * 1.6 * scale); x <= X - r * .2 * scale; x++) { let y = from; while (y < GY + OY && old[0][y * W + x] >= 0) y++; ends.push(y); }
  ends.sort((a, b) => a - b); const belly = (ends[Math.floor(ends.length * .2)] - zy(0)) / scale, room = cutA[1] - stub - belly; if (room < 5 || room > 45) return null;
  const long = clamp((room - 3.5) * .45, 1.4, 6.5), cut = belly + clamp(room - long - 7, .8, 4.5), now = [out.t.slice(), out.r.slice()], n0 = limbs.length;
  out.t.set(old[0]); out.r.set(old[1]); leg([wave(tick, .5) * 1.2, 0, 0]); limbs.length = n0; if (k.hairs) k.hairs.length = hairs || 0;
  const { foot, low, bend, top } = stood, P = [foot, low, bend, top], i = Math.max(0, [1, 2, 3].findIndex(q => P[q][1] <= cut)), q = clamp((cut - P[i][1]) / ((P[i + 1][1] - P[i][1]) || 1), 0, 1), at = [P[i][0] + (P[i + 1][0] - P[i][0]) * q, cut];
  const stump = keep(at, [0, 1], -1, Math.max(raw, 1.6)), gut = out.ramp('gut');
  out.t.fill(-1); leg([wave(tick, .5) * 1.2, 0, 0]); limbs.length = n0; if (k.hairs) k.hairs.length = hairs || 0; stump.push(...keep(at, [0, 1], -1, Math.max(raw, 1.6), 1).filter(v => v[2] === gut)); // the torn edge runs right across, also where leg and belly have one colour
  out.t.set(now[0]); out.r.set(now[1]);
  const w = Math.max(clamp(r * .4, 1.2, 2.2), 1.7 / scale, Math.min(2.4 / scale, r * .6)); out.rim = true; out.stamp(k.tube([[at[0], cut - 1.5, w], [at[0] + .3, cut + long - w, w]], { hatch: 0, add: 1 }), 'bone'); out.rim = false;
  for (const [j, t, c] of stump) { out.t[j] = t; out.r[j] = c; }
  return at;
};
// Cut through a slanting wrist, a sharp corner stays behind the foot: nothing sticks out further back than the foot itself.
const trimmed = (foot, on) => { if (!on || !foot.length) return foot; const rows = foot.map(([i]) => i / W | 0), mid = (Math.min(...rows) + Math.max(...rows)) / 2, back = Math.min(...foot.filter((_, n) => rows[n] > mid).map(([i]) => i % W)); return foot.filter(([i]) => i % W >= back); };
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
      const keep = (cut, [dx, dy], side, raw, bare) => { const X = zx(cut[0]), Y = zy(cut[1]), got = [], whole = k.g.look?.scythes && side > 0; for (let i = 0; i < W * Math.min(H, GY + OY); i++) { if (bare ? out.t[i] < 0 : out.t[i] === old[0][i] && out.r[i] === old[1][i]) continue; const u = i % W - X, v = (i / W | 0) - Y, d = (u * dx + v * dy) * side - jag(u * dy - v * dx) * raw / 2.4; if (whole && u > r * .9 * scale && v > -9 * scale && out.ramps[out.r[i]] === 'bone') got.push([i, out.t[i], out.r[i]]); else if (d >= 0) { const red = d < raw && Math.abs(u * dy - v * dx) < r * 2 * scale; got.push([i, red ? 2 + (i % 3 > 0) : out.t[i], red ? gut : out.r[i]]); } } return got; };
      const near = (x, y, [ax, ay], [bx, by]) => { const [x0, y0, x1, y1] = [zx(ax), zy(ay), zx(bx), zy(by)], q = clamp(((x - x0) * (x1 - x0) + (y - y0) * (y1 - y0)) / ((x1 - x0) ** 2 + (y1 - y0) ** 2 || 1), 0, 1); return Math.hypot(x - x0 - (x1 - x0) * q, y - y0 - (y1 - y0) * q); };
      const size = ({ foot, low, bend }) => Math.hypot(foot[0] - low[0], foot[1] - low[1]) + Math.hypot(low[0] - bend[0], low[1] - bend[1]);
      const scale = zx(1) - zx(0), knob = Math.max(clamp(r * .36, 1.2, 2.2), 1.7 / scale), n0 = limbs.length;
      leg([lift[0] + wave(tick, .5) * 1.6, lift[1] - 1, lift[2] || 0]); const plan = limbs[n0]; limbs.length = n0; if (k.hairs) k.hairs.length = hairs || 0; out.t.set(old[0]); out.r.set(old[1]);
      leg([0, 0, 0]); const stood = limbs.pop(), n = size(stood), apart = parted(stood, plan, n, knob, scale / FINE, k.b(B.chest[0], B.chest[1])[1] + B.chest[2]), at = k.g.cross && apart.cut[1] > up(stood, apart.at)[1] - 15 ? Math.max(7.4, apart.at - 2.4) : apart.at, cutA = up(stood, at), raw = clamp(at * scale * .14, 1, 2.4), foot = trimmed(keep(cutA, [0, 1], 1, raw), k.g.cross && !k.g.look.scythes); // the smaller the foot, the less of it is red
      if (k.hairs) k.hairs.length = hairs || 0;
      out.t.set(old[0]); out.r.set(old[1]);
      leg([lift[0] + wave(tick, .5) * 1.6, lift[1] - 1, lift[2] || 0]); const raised = limbs.at(-1), { top, bend, low } = raised, folded = lift[1] < -6, mid = u => [0, 1].map(i => bend[i] + (top[i] - bend[i]) * u); // a raised leg folds, so it is cut across the upper arm
      const whole = [out.t.slice(), out.r.slice()], high = !folded && apart.cut[1] < bend[1], cutB = folded ? mid(.3) : [...apart.cut], m = Math.hypot(bend[0] - cutB[0], bend[1] - cutB[1]) || 1, dir = folded ? [(bend[0] - cutB[0]) / m, (bend[1] - cutB[1]) / m] : apart.dir, hidden = high && (k.g.drape || k.g.skirt || k.g.shag || cutB[1] < k.b(B.chest[0], B.chest[1])[1] + B.chest[2] + 2); if (hidden) { dir[0] = .26; dir[1] = .966; } // it hangs straight down in front of the belly
      const stump = keep(cutB, dir, -1, Math.max(raw, 1.6)).filter(([i]) => !(folded || high) || (([x, y]) => near(x, y, top, bend) <= near(x, y, bend, low))([i % W, i / W | 0]));
      out.t.set(old[0]); out.r.set(old[1]);
      // it moves back until it no longer stands on the other front foot
      const onFoot = d => foot.reduce((n, [i]) => n + (old[0][i - d] >= 0), 0), few = foot.length * .06, far = Math.round(7 * scale); let away = memo.apart ?? Math.round(scale); if (k.g.cross && !k.p.lying && !memo.apart) { let best = away; for (let d = away; d <= far; d++) { if (onFoot(d) < onFoot(best)) best = d; if (onFoot(d) <= few) break; } away = memo.apart = best; }
      const aside = k.g.cross ? away / scale : 1, stub = clamp(apart.len * .3, .8, 3); cutA[0] -= aside; // it stays where it stood, only clear of the other front foot
      if ((k.g.drape || k.g.skirt) && !folded) { // a long coat is torn open there, or it fills the gap
        const X = Math.round(zx(cutB[0])), top = Math.round(zy(cutB[1] + 3)), low = Math.round(zy(cutA[1])) + 1, belly = zy(k.b(B.chest[0], B.chest[1])[1] + B.chest[2] * .55);
        for (let y = Math.max(top, Math.round(belly)); y <= low; y++) for (let x = -Math.round(r * 1.5 * scale); x <= r * 1.5 * scale; x++) { const u = Math.abs(x) / (r * scale), i = y * W + X + x, lock = Math.abs(((x / scale + 60) % 5) / 2.5 - 1); if (y > Math.max(top, belly) + (lock * 5 + u * u * 5) * scale && u < 1.3 + jag(y / scale) * .09) out.t[i] = -1; } // hair hangs down in locks round the hole
      }
      if (!k.p.lying) { // a dead one lies on top of it
      const w = k.g.cross ? Math.max(clamp(r * .4, 1.1, 2.2), 1.7 / scale, Math.min(2.4 / scale, r * .6)) : clamp(r * .4, 1.1, 2.2); out.rim = true; out.stamp(tube([[cutA[0], cutA[1] + 2, w], [cutA[0] + .4, cutA[1] - stub, w]], { hatch: 0, add: 1 }), 'bone'); out.rim = false;
      for (const [i, t, q] of foot) { out.t[i - away] = t; out.r[i - away] = q; }
      }
      const own = k.g.cross && !folded && !k.p.lying && ownStump(k, leg, { old, stood, cutA, stub, r, scale, raw, keep, hairs });
      if (!own) (folded ? bone : snapped)(k, folded ? [cutB[0] - dir[0] * 2, cutB[1] - dir[1] * 2] : [cutB[0], cutB[1] + knob], folded ? dir : [.2, .98], folded ? knob : Math.max(knob * 1.15, 1.8 / scale), folded ? clamp(r * 1.7, 6, 10) : Math.max(hidden ? clamp((cutA[1] - stub - cutB[1] - knob - 9 * FINE / scale) / 1.3, 2.6, 4.4 / Math.min(1, scale / FINE)) : 2.6, (apart.len - 3.5 + knob) / 1.3)); // it hangs
      if (own) { /* drawn above */ } else if (hidden) { const teeth = Math.max(1, r * scale / 7); // cut through the upper arm, it stands out from the belly in the body's own shade, with a dark edge that runs out above
        for (let y = -40 * scale | 0; y < 12 * scale; y++) for (let x = -30 * scale | 0; x < 30 * scale; x++) {
          const u = x / scale, v = y / scale, back = -(u * dir[0] + v * dir[1]), inside = r * 1.6 + .22 * Math.max(0, back) - Math.abs(u * dir[1] - v * dir[0]), i = (Math.round(zy(cutB[1])) + y) * W + Math.round(zx(cutB[0])) + x, e = back * scale - jag(x / teeth) * .5 * teeth;
          if (inside < 0 || e < 0 || back > r * (k.g.shag ? 1.1 : 2.6) + jag(x + 3) || whole[0][i] < 0) continue; // under a long mane only the end looks out
          const edge = back < r * 1.1 + jag(x + y) * .7, shade = back < r * .9 + jag(x) * .8 ? 2 : 1; out.t[i] = edge && inside * scale < 1 ? 0 : e < 1.7 ? 3 : Math.max(shade, whole[0][i]); out.r[i] = e < 1.7 && inside * scale >= 1 ? gut : whole[1][i];
        }
      } else for (const [i, t, q] of stump) { // under a long mane only the end of the stump looks out
        const x = i % W, up = zy(cutB[1]) - (i / W | 0); if (k.g.shag && up > (r * 1.1 + jag(x) * 1.2) * scale) continue; out.t[i] = t; out.r[i] = q;
      }
      const xs = foot.map(([i]) => i % W - away), [x0, x1] = [Math.min(...xs), Math.max(...xs)]; wound(k, [(own || cutB)[0] - 2, (own || cutB)[1], ...(xs.length && !k.p.lying ? [Math.round((x0 + x1) / 2), Math.round((x1 - x0) / 2) + 1] : [])]); memo.lost = cutA;
    },
    paint: bleed,
  },
  tail: { // bitten off, and still twitching on the floor
    cut: (k, root) => {
      k.tips = k.memo.tip = undefined; // nothing drips or cracks from a tail that is gone
      const { out, zx, zy, tick } = k, X = zx(root[0]), Y = zy(root[1]), all = [], gut = out.ramp('gut'); let far = 0;
      for (let i = 0; i < W * Math.min(H, GY + OY); i++) if (out.t[i] >= 0) { const d = Math.hypot(i % W - X, (i / W | 0) - Y); all.push([i, d]); far = Math.max(far, d); }
      const bob = far < 24, L = bob ? far * .6 : clamp(far * .3, 7, 15), off = bob ? all.map(([i]) => [i % W, i / W | 0, out.t[i], out.r[i]]) : [];
      let sx = 0, sy = 0, n = 0;
      for (const [i, d] of all) { const e = d - L - jag(i % W + (i / W | 0) - OY) + 1; if (e > 0) { if (!bob) off.push([i % W, i / W | 0, e < 2.2 ? 2 : out.t[i], e < 2.2 ? gut : out.r[i]]); out.t[i] = -1; } else if (e > -2.4) { out.t[i] = 3; out.r[i] = gut; sx += i % W; sy += i / W | 0; n++; } }
      if (!n) return;
      const size = zy(1) - zy(0), end = [root[0] + (sx / n - X) / size, root[1] + (sy / n - Y) / size], m = Math.hypot(end[0] - root[0], end[1] - root[1]) || 1, dir = [(end[0] - root[0]) / m, (end[1] - root[1]) / m];
      const stump = [out.t.slice(), out.r.slice()]; bone(k, end, dir, 1.4, 5); for (let i = 0; i < W * Math.min(H, GY + OY); i++) if (stump[0][i] >= 0) { out.t[i] = stump[0][i]; out.r[i] = stump[1][i]; }
      wound(k, [end[0] + dir[0] * 3, end[1] + 2]);
      if (off.length < 6) return;
      const flat = settled(off, gut), long = flat.long, heel = Math.min(X, zx(GX + k.B.hindX - 12)), left = Math.max(3, Math.round(heel - long - 5 * size)), flick = Math.sin(tick * .45) > .55 ? 1 : 0;
      for (const [u, v, t, q] of flat.dots) { const lift = flick * Math.round(Math.max(0, 1 - u / long * 1.6) * 4 * size), i = (GY + OY - 1 - v - lift) * W + left + u; if (i >= 0 && i < W * Math.min(H, GY + OY)) { out.t[i] = t; out.r[i] = q; } }
    },
    paint: bleed,
  },
};
export const PARTS = ['head', 'legs', 'tail'];
// A low belly leaves no room between the two ends of a broken leg: it stands taller on the other three.
const raised = g => { const [, y, r] = (g.bodyData || BODY[g.body]).chest, up = Math.max(0, clamp(((g.cross ? 35 : 25) + y + r) * .55, 0, g.cross ? 11.5 : 8) - (g.stands || 0)), { pose } = HURT.legs, step = g.look?.scythes ? 17 : 0; return up || step ? { ...HURT.legs, pose: p => { const now = pose(p); return { ...now, dy: now.dy - (up && 1.5 + up), ...(step && p.far && p.far[1] > -4 && { far: [p.far[0] + step, ...p.far.slice(1)] }) }; } } : HURT.legs; }; // huge claws need room: the other front foot stands further forward
export const maim = (g, parts) => wear(g, parts.map((id, i) => { const how = id === 'legs' ? raised(g) : HURT[id]; return i ? { ...how, paint: undefined } : how; }), []);
