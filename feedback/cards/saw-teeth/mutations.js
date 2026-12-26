// The normal mutations, drawn over any animal. Everything hangs from the animal's own joints, back, head and jaw, so it fits every body and follows every pose.
import { BODY, FINE, GX, GY, H, HEAD, OX, OY, RAMP, trunkOf, W } from './beast.js';
import { unique } from './unique.js';

Object.assign(RAMP, {
  toxin: ['#0f2e24', '#1c6440', '#33a04c', '#74d84e', '#c4f76c', '#f6ffc8'],
  gore: ['#2c0610', '#6a0f1e', '#a81a26', '#dc3a34', '#ff7a5c', '#ffd0b0'],
  frill: ['#26081c', '#5a0f30', '#9c1c3c', '#d8403c', '#ff8a48', '#ffdc84'],
  scute: ['#1d1426', '#3d2440', '#6a3a55', '#985a66', '#c98a7c', '#efc6a4'],
  lamp: ['#10284a', '#1b5c8c', '#2aa3c4', '#5fe0e0', '#b4fff0', '#ffffff'],
  volt: ['#4a2c08', '#a86c0c', '#f0b014', '#ffdc3c', '#fff48c', '#ffffff'],
  sinew: ['#3c1018', '#84303a', '#c85a5c', '#f0948a', '#ffc8b4', '#fff2e6'],
  rush: ['#2a0408', '#6c0a12', '#a8121a', '#d8202a', '#f4483c', '#ffb09a'],
  club: ['#2a2430', '#5d5158', '#94867c', '#c4b69c', '#e6dabd', '#fff8e0'],
  stone: ['#1c1824', '#453d48', '#756a6c', '#a3968c', '#cfc2ac', '#f4ead0'],
  keratin: ['#2a1c1e', '#5e4840', '#9c8468', '#d0bc94', '#f0e4c4', '#fffbec'],
  pink: ['#4a1c2c', '#8a3c50', '#c46a78', '#e89c9c', '#f8c8bc', '#fff0e4'],
  wet: ['#07060c', '#15121c', '#2a2433', '#4a4256', '#8a8298', '#ffffff'],
  calico: ['#3a1810', '#7a3416', '#c0601c', '#e88c34', '#f8bc68', '#ffe6b4'],
  cream: ['#4c3c3c', '#8c7468', '#c8b098', '#e8d8bc', '#f8f0dc', '#ffffff'],
  slate: ['#14141e', '#262838', '#3e4256', '#5c6278', '#848c9e', '#b8bec8'],
});

// A colour part of the way from the animal's own coat, so a growth looks like it belongs.
export const tint = (coat, ramp, t) => {
  const name = `${coat}~${ramp}${t}`, hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
  RAMP[name] ||= RAMP[coat].map((c, i) => { const [a, b] = [hex(c), hex(RAMP[ramp][i])]; return '#' + a.map((v, k) => Math.round(v * (1 - t) + b[k] * t).toString(16).padStart(2, '0')).join(''); });
  return name;
};
const worn = (g, ...ids) => ids.some(id => g.look.has.includes(id));
export const loop = (n, f) => { for (let i = 0; i < n; i++) f(i); };
export const chance = i => { const v = Math.sin(i * 127.1) * 43758.5; return v - Math.floor(v); };
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const wave = (tick, speed, i = 0) => Math.sin(tick * speed + i);

// A point on the flank: t runs from hip to shoulder, v from the spine (-1) to the belly (1).
const flank = ({ back }, t, v) => { const [x, y, r] = back(t); return [x, y + r + v * r, r]; };
// The real top of the animal over that point: humps, shells and shaggy backs included.
const ridge = (k, t) => {
  const { out, zx, zy } = k, [x, y, r] = k.back(t), X = Math.round(zx(x)), size = zy(1) - zy(0), stop = zy(y) - 26 * size; let Y = Math.round(zy(y + r));
  while (Y > stop && Y > 1 && out.t[(Y - 1) * W + X] >= 0) Y--;
  return [x, GY + (Y - GY - OY) / size, r];
};
// Plated hide over any round part, given its centre line. The hexagons are laid out on the curved skin itself, so they squeeze together where it turns away and shrink where the part gets thin,
// and each one is a raised bump with its own light and shade.
const SUN = [-.447, -.745, .496], MIX = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], H3 = Math.sqrt(3);
export const cellOf = (x, y, s) => { const q = x * 2 / 3 / s, r = (-x / 3 + H3 / 3 * y) / s; let a = Math.round(q), c = Math.round(r); const e = Math.round(-q - r), da = Math.abs(a - q), dc = Math.abs(c - r), de = Math.abs(e + q + r); if (da > dc && da > de) a = -c - e; else if (dc > de) c = -a - e; return [s * 1.5 * a, s * H3 * (c + a / 2)]; };
// Every pixel of a round part, with where it sits on the skin: u along it, phi round it (0 faces you, -1.57 is the top), and the way the skin faces there.
export const skin = (k, S, { thin, R, allow, only, reach = 1.08, start = 1, end = 1 }, visit) => {
  const { out, zx, zy } = k, size = zy(1) - zy(0), U = [0], n = S.length - 1;
  for (let i = 1; i <= n; i++) U.push(U[i - 1] + Math.hypot(S[i][0] - S[i - 1][0], S[i][1] - S[i - 1][1]) * R / Math.max(thin, (S[i][2] + S[i - 1][2]) / 2));
  const box = q => [Math.min(...S.map(v => v[q] - v[2] * reach)), Math.max(...S.map(v => v[q] + v[2] * reach))], [x0, x1] = box(0), [y0, y1] = box(1), tall = allow ? 26 : 0;
  for (let Y = Math.max(0, Math.round(zy(y0 - tall))); Y <= Math.min(H - 1, GY + OY - 1, zy(y1)); Y++) for (let X = Math.max(0, Math.round(zx(x0))); X <= Math.min(W - 1, zx(x1)); X++) {
    const i = Y * W + X; if (out.t[i] < 0 || (allow && !allow(X, Y, i)) || (only && !only(i))) continue; // allow also looks for skin above the part itself
    const px = GX + (X + .5 - GX - OX) / size, py = GY + (Y + .5 - GY - OY) / size; let q = 0, best = 1e9;
    for (let c = 0; c <= n; c++) { const d = (px - S[c][0]) ** 2 + (py - S[c][1]) ** 2; if (d < best) { best = d; q = c; } }
    const A = S[Math.max(0, q - 1)], E = S[Math.min(n, q + 1)], m = Math.hypot(E[0] - A[0], E[1] - A[1]) || 1, ax = (E[0] - A[0]) / m, ay = (E[1] - A[1]) / m, side = ax < -.2 ? -1 : 1, qx = -ay * side, qy = ax * side; // along the part, and across it
    const ox = px - S[q][0], oy = py - S[q][1], slip = ox * ax + oy * ay, over = (q === 0 && slip < 0) || (q === n && slip > 0) ? slip : 0, r = S[q][2]; if (Math.abs(over) > r * (over < 0 ? start : end)) continue;
    const near = Math.sqrt(Math.max(.12, 1 - (over / r) ** 2)), v = (ox * qx + oy * qy) / (r * near); if (v > reach || (!tall && v < -reach)) continue;
    const phi = Math.asin(clamp(v, -1, 1)) + (Math.abs(v) > 1 ? v - Math.sign(v) : 0), u = U[q] + (over ? Math.asin(clamp(over / r, -1, 1)) : slip / Math.max(thin, r)) * R;
    visit({ X, Y, i, u, phi, v, px, long: U[n], ax, ay, qx, qy });
  }
};
export const sunOf = ({ p }) => [p.flip ? -SUN[0] : SUN[0], SUN[1], SUN[2]];
// How much sun falls on a bump on that skin: a leans along the part, c across it.
export const litAt = ({ phi, ax, ay, qx, qy }, a, c, sun) => { const turn = clamp(phi, -1.35, 1.35), sn = Math.sin(turn), cs = Math.cos(turn), N = [qx * (sn + c * cs) + ax * a, qy * (sn + c * cs) + ay * a, cs - c * sn]; return (N[0] * sun[0] + N[1] * sun[1] + N[2] * sun[2]) / Math.hypot(...N); };
export const toneOf = l => l > .93 ? 5 : l > .68 ? 4 : l > .3 ? 3 : l > -.1 ? 2 : 1;
export const hide = (k, S, { s, R, fade, dark = 0, ...rest }) => {
  const { out, g } = k, ramp = out.ramp(tint(g.coat, 'stone', .42)), sun = sunOf(k);
  skin(k, S, { ...rest, R, thin: R * 2.3 / s }, at => {
    const { X, Y, i, u, phi, v, px, long } = at, w = phi * R, [cu, cw] = cellOf(u, w, s), du = (u - cu) / s, dw = (w - cw) / s;
    const power = (fade(u / long, v, px) + fade(cu / long, Math.sin(clamp(cw / R, -1.57, 1.57)), px)) / 2 + (chance(Math.round(cu * 3 + cw * 7)) - .5) * .2; if (power <= .06) return;
    const edge = Math.max(Math.abs(dw), Math.abs(du) * H3 / 2 + Math.abs(dw) / 2) / (H3 / 2), B = .35 + edge * edge * 1.05, l = litAt(at, du * B, dw * B, sun), groove = edge > .86;
    const face = toneOf(l), mix = MIX[(Y % 4) * 4 + X % 4] / 16;
    if (power > .4 + mix * .4) { out.t[i] = Math.max(dark ? 0 : 1, (groove ? (l > .5 ? 2 : 1) : face) - dark); out.r[i] = ramp; } else if (power > .06 + mix * .3) { if (groove || l < .1) out.t[i] = Math.max(1, out.t[i] - 1); else if (l > .86) out.t[i] = Math.min(5, out.t[i] + 1); } // toward the rim they turn see-through: the coat shows, with only the grooves and a little shine over it
  });
};
// The line of the back, humps and shells included, before anything is painted on it.
const backLine = ({ out, zx, zy }, S) => { const size = zy(1) - zy(0), old = out.t.slice(), top = new Map(); return X => { if (top.has(X)) return top.get(X); const x = GX + (X - GX - OX) / size; let q = S[0]; for (const v of S) if (v[0] <= x) q = v; let Y = Math.round(zy(q[1])); const stop = Y - (q[2] + 26) * size; while (Y > stop && Y > 1 && old[(Y - 1) * W + X] >= 0) Y--; top.set(X, Y); return Y; }; };
// One thorn, coat-coloured where it leaves the skin and pale at the point.
const thorn = ({ out, tube, g }, x, y, n, lean, w) => out.stamp(tube([[x, y + 1, w], [x - lean * .3, y - n * .5, w * .62], [x - lean, y - n, .1]], { hatch: 0, mark: (X, Y, v, t) => t < .18 ? 1 : t < .4 ? Math.min(v, 2) : Math.min(5, v + (t > .7 ? 2 : 1)) }), tint(g.coat, 'keratin', .7));
// The top and bottom of an outline at x.
const across = (P, x) => { const Y = P.flatMap(([x0, y0], i) => { const [x1, y1] = P[(i + 1) % P.length]; return (x0 <= x) === (x1 <= x) ? [] : [y0 + (x - x0) / (x1 - x0) * (y1 - y0)]; }); return [Math.min(...Y), Math.max(...Y)]; };
// How far a jaw must drop before teeth show between the lips: heavy lips need more than thin ones.
const ajar = D => {
  const most = D.tongue ? .2 : .4; // any wider and a long tongue comes out
  const J = D.jaw, need = 4.6 * clamp(span(D), .8, 1.15), end = J.teeth[0][0], xs = J.p.map(v => v[0]), to = Math.max(...D.shape.map(v => v[0])) - .5;
  for (let a = .1; a < most; a += .02) {
    const open = a / .3 < 1 ? a / .3 : 1, q = J.rest * open + a, c = Math.cos(q), n = Math.sin(q);
    for (let x = end * .45; x <= end; x += 1) { const y = across(J.p, clamp(x, Math.min(...xs) + .5, Math.max(...xs) - .5))[0], X = J.at[0] + x * c - y * n, Y = J.at[1] - (D.shut ?? 3) * (1 - open) + x * n + y * c; if (X < to && Y - across(D.shape, X)[1] >= need) return a; }
  }
  return most;
};
const edged = (out, T, how) => { out.rim = true; out.stamp(T, 'bone', how); out.rim = false; };
// A thin line that only ever shows on the animal itself.
const thread = ({ out, spline, blank, zx, zy }, P, ramp, tone, n) => {
  const T = blank(); spline(P.map(([x, y]) => [x, y, 1]), n).forEach(([x, y]) => { const i = (zy(y) | 0) * W + (zx(x) | 0); if (out.t[i] >= 0) T[i] = tone; }); out.stamp(T, ramp, { line: false });
};
// Where a pixel sits on the body: t along the spine (0 hip, 1 shoulder), v from the spine (-1) to the belly (1), and body coordinates that move with it.
const bodyMap = ({ B, p, spline, zx, zy }) => {
  const S = spline([B.hip, B.mid, B.chest]), size = zy(1) - zy(0), c = Math.cos(p.tilt), s = Math.sin(p.tilt);
  return i => {
    const dx = (i % W + .5 - GX - OX) / size - p.dx, dy = ((i / W | 0) + .5 - GY - OY) / size + 44 - p.dy, x = dx * c + dy * s, y = dy * c - dx * s - 44;
    let k = 0; while (k < S.length - 1 && S[k + 1][0] < x) k++;
    return { x, y, t: x < S[0][0] ? (x - S[0][0]) / 48 : k / (S.length - 1), v: (y - S[k][1]) / S[k][2] };
  };
};
// A point some way up a leg from the sole, following its joints.
export const up = ({ foot, low, bend }, d) => {
  const P = [foot, low, bend]; let left = d;
  for (let i = 0; i < 2; i++) { const [a, b] = [P[i], P[i + 1]], m = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; if (left <= m || i) return [a[0] + (b[0] - a[0]) * left / m, a[1] + (b[1] - a[1]) * left / m]; left -= m; }
};
// Darken or lighten what is already there along a line, whatever its colour.
const crease = ({ out, spline, zx, zy }, P, by) => { const seen = new Set(); spline(P.map(([x, y]) => [x, y, 1])).forEach(([x, y]) => { const i = (zy(y) | 0) * W + (zx(x) | 0); if (seen.has(i) || out.t[i] < 0) return; seen.add(i); out.t[i] = clamp(out.t[i] + by, 0, 5); }); };
// A flat ring round a limb.
const roll = (tube, x, y, r, h, o) => tube([[x - Math.max(0, r - h), y, h], [x + Math.max(.1, r - h), y - .4, h]], { hatch: 0, ...o });
// A spring between two points: the far side of every turn is dark and thin, the near side bright and thick, and you can see between them.
// `swell` makes it narrow at both ends and wide in the middle, standing out behind the line between them, with a strand that ties each end down.
export const coil = ({ out, tube }, [x0, y0], [x1, y1], { w, wire, turns, far = 0, swell = false }) => {
  const m = Math.hypot(x1 - x0, y1 - y0) || 1, ax = (x1 - x0) / m, ay = (y1 - y0) / m, at = q => { const u = q / turns, wide = swell ? w * (.22 + .78 * Math.sin(Math.PI * clamp(u, 0, 1)) ** .8) : w, a = -Math.cos(q * 2 * Math.PI) * wide - (swell ? wide * .8 : 0); return [x0 + ax * m * u - ay * a, y0 + ay * m * u + ax * a]; }; // across the spring once for every half turn
  const half = (from, r, how) => out.stamp(tube([0, .12, .25, .38, .5].map(d => [...at(from + d), r]), { hatch: 0, ...how }), 'sinew', { far, line: how.line });
  if (swell) for (const [end, q] of [[-3.4, 0], [m + 3.4, turns]]) out.stamp(tube([[x0 + ax * end, y0 + ay * end, wire * 1.5], [...at(q), wire * 1.1]], { hatch: 0 }), 'sinew', { far });
  loop(turns, i => half(i + .5, wire * .7, { mark: () => 1, line: false })); loop(turns + 1, i => { if (i < turns) half(i, wire, { add: 1, line: true }); });
};
// How thick a leg is just above the foot.
export const shank = B => 3.2 * B.leg * (B.shin || 1);
// How big this head is, next to a wolf's, and where its ear is rooted.
export const span = D => { const y = D.shape.map(v => v[1]); return clamp((Math.max(...y) - Math.min(...y)) / 26, .62, 1.25); };
const crown = D => Math.min(...D.shape.map(v => v[1]));
export const earRoot = D => { const P = [...(D.earShape?.[0] || [[-10, -7], [2, -10]])].sort((a, b) => Math.hypot(...a) - Math.hypot(...b)); return [(P[0][0] + P[1][0]) / 2, (P[0][1] + P[1][1]) / 2]; };
const snout = D => { const far = Math.max(...D.shape.map(v => v[0])), P = D.shape.filter(v => v[0] > far - 3); return [far - 1, P.reduce((a, v) => a + v[1], 0) / P.length - 2.5]; };
const muzzle = (D, p) => D.trunk ? trunkOf(D, p).at(-1) : D.flat ? snout(D) : D.nose.length ? [D.nose.reduce((a, v) => a + v[0], 0) / D.nose.length, D.nose.reduce((a, v) => a + v[1], 0) / D.nose.length] : D.lip[0];
export const tailRoot = ({ b, B }) => b(B.hip[0] - B.hip[2] + 4, B.hip[1] - 4);

// The lowest a tail may pass over the animal at x: above its back, neck, ears and any spikes. Past the nose it may drop.
export const nose = ({ nape, D }) => nape()[0] + Math.max(...D.shape.map(v => v[0]));
export const towering = ({ b, back, D }) => b(...D.at)[1] + crown(D) < back(1)[1] - 62; // a neck too tall to reach over
export const roof = (k, x) => {
  const { back, B, D } = k, spiky = worn(k.g, 'spines'), gap = B.quills ? (spiky ? 62 : 34) : spiky ? 27 * clamp(B.mid[2] / 13, .85, 1.3) : 5, [X, ay] = k.nape(), head = ay + crown(D) - 15 * span(D), front = nose(k), from = X + Math.min(...D.shape.map(v => v[0])) - 4, end = back(1);
  if (x > front) return Math.min(GY, head + (x - front) * 6);
  if (towering(k)) return Math.min(back(clamp((x - back(0)[0]) / (end[0] - back(0)[0]), 0, 1))[1], end[1] + 6) - gap;
  if (x > from) return head;
  if (x > end[0]) return end[1] - gap + (head - end[1] + gap) * (x - end[0]) / Math.max(1, from - end[0]);
  return back(clamp((x - back(0)[0]) / (end[0] - back(0)[0]), 0, 1))[1] - gap;
};

export const MUTANTS = {
  // Head
  venom: {
    nape: k => {
      const { out, tube, h, a3, b, B, D, tick } = k, s = span(D), low = Math.max(...D.shape.map(v => v[1])), pulse = wave(tick, .3) > 0 ? 1 : 0, [jx] = D.jaw.at, [cx, cy, cr] = B.chest;
      const from = h([jx - 8 * s, low - 3]), to = b(cx + cr * .3, cy - cr * .1), at = (u, o) => [from[0] + (to[0] - from[0]) * u + o, from[1] + (to[1] - from[1]) * u + o * .6];
      for (const o of [-6, 0, 6]) thread(k, [from, at(.4, o * .5), at(.75, o)], 'toxin', 3 + pulse); // veins stop at the neck
      out.stamp(tube([a3(h([jx - 9 * s, low - 2.5]), 4.8 * s), a3(h([jx - 2 * s, low + 1]), 6.4 * s + pulse * .5), a3(h([jx + 5 * s, low - 1.5]), 3.8 * s)], { hatch: 0, add: pulse }), 'toxin');
    },
    head: ({ out, h, D, tooth, poly, blank }) => {
      const s = Math.max(.8, span(D)), x = D.fangs[0][0] - 2, y = D.lipY;
      for (const [dx, n] of [[-6 * s, 7 * s], [0, 10 * s]]) { tooth(h, x + dx, y, n, 3.6); out.stamp(poly(blank(), [[x + dx - 1.4, y + n * .42], [x + dx + 1.2, y + n * .42], [x + dx - .8, y + n * .95]].map(h), 4), 'toxin', { line: false }); }
    },
    paint: ({ h, D, put, zx, zy, hex, tick }) => loop(2, i => { const t = (tick * .045 + i * .5) % 1, s = Math.max(.8, span(D)), [x, y] = h([D.fangs[0][0] - 3 - i * 6 * s, D.lipY + (i ? 7 : 10) * s]), Y = zy(y) + t * t * 34, c = hex(i ? '#74d84e' : '#c4f76c'); if (Y > GY + OY - 1) return; put(zx(x), Y, c); put(zx(x), Y + 1, c); put(zx(x) + 1, Y + 1, c); }),
  },
  saw: {
    data: D => (D.trunk ? D : { ...D, bare: 1, ajar: Math.min(D.tongue ? .2 : .42, ajar(D) + .09), ...(D.tongue && { shut: 0 }) }), // the old teeth fall out, and the mouth never quite shuts over the new ones
    head: ({ out, h, j, D, g, poly, blank, spline, zx, zy }) => {
      const nick = (to, x, y, n) => out.stamp(poly(blank(), [[x - 1, y + n * .55], [x + 1, y + n * .55], [x - .2, y + n]].map(to), 3), 'gore', { line: false });
      if (D.trunk && D.tusks) { // no teeth to speak of, so the tusks grow the saw, all of a piece with the tusk
        for (const P of D.tusks) { const S = spline(P); const m = Math.floor(.12 * (S.length - 1)), gapped = Math.hypot(S[m * 5][0] - S[m * 4][0], S[m * 5][1] - S[m * 4][1]), big = clamp(gapped / 4.6, 1.2, 1.8); loop(6, i => { const q = S[Math.floor((.3 + i * .12) * (S.length - 1))], n = (5.4 - i * .4) * big, was = [out.t.slice(), out.r.slice()], T = (poly(blank(), [[q[0] - 2.2 * big, q[1]], [q[0] + 2.2 * big, q[1]], [q[0] + 1.4, q[1] + q[2] + n]].map(h), 5)); edged(out, T); for (let e = 0; e < T.length; e++) if (T[e] < 0 && out.ramps[was[1][e]] === 'bone') { out.t[e] = was[0][e]; out.r[e] = was[1][e]; } nick(h, q[0] + 1.2, q[1] + q[2] - 1, n); }); }
        return;
      }
      // Two rows of even points inside the mouth: the upper row hangs from behind the upper lip, the lower one stands behind the lower lip, half a tooth further back so they close like a saw.
      // Whatever is not over the open mouth is hidden, so the lips always lie in front.
      const M = out.ramp('mouth'), J = D.jaw, s = clamp(span(D), .8, 1.15), end = J.teeth[0][0], hole = poly(blank(), [h([2, D.lipY - 9]), h([D.fangs[0][0] + 2, D.lipY - 9]), j([end + 2, 4]), j([0, 4])], 1);
      const gap = hole.map((v, i) => (v >= 0 && out.r[i] === M && out.t[i] >= 0 ? 1 : 0)), inside = T => T.map((v, i) => (gap[i] ? v : -1)), points = [];
      const rim = (to, P, x, low) => { const [a, b] = across(P, x), way = low ? 1 : -1, y = low ? b : a; for (let v = -5; v < 7; v += .25) { const [X, Y] = to([x, y + v * way]); if (gap[Math.round(zy(Y)) * W + Math.round(zx(X))]) return y + v * way; } return y; }, xs = P => P.map(v => v[0]), row = (to, P, low, front, back, len, shift) => {
        const n = clamp(Math.round((front - back) / (slim ? 5.6 : 5)), slim ? 2 : 3, 5), w = (front - back) / n, T = blank(), way = low ? 1 : -1, at = x => rim(to, P, clamp(x, Math.min(...xs(P)) + .5, Math.max(...xs(P)) - .5), low);
        loop(n, i => { const a = front - (i + shift) * w, c = a - w, m = (a + c) / 2, y = at(m); points.push([m - .6, y + way * (len - i * .3) * s]); poly(T, [[a, y - way * 3], [a - w * .06, y], [m - .6, y + way * (len - i * .3) * s], [c + w * .1, y], [c, y - way * 3]].map(to), 5); }); return T; };
      // Each point is rooted where the lip really ends, whatever a cross has drawn over it.
      const front = D.lip[0][0] - .5, long = clamp(front - Math.min(...D.lip.map(v => v[0])), 9, 23), slim = long * (g.size || 1) < 15 && !D.tongue || g.cross === 'zen'; // a small mouth has room for one row of bigger points
      const lower = inside(row(j, J.p, false, end + 1, Math.max(end + 1 - long, 1), 5, .5)); points.length = 0; const upper = inside(row(h, D.shape, true, front, front - long, 7.4, 0));
      if (!slim) { edged(out, lower, { line: false }); const near = i => upper[i] < 0 && lower[i] >= 0 && [i - 1, i + 1, i - W, i + W, i + W - 1, i + W + 1, i - W - 1, i - W + 1].some(n => upper[n] >= 0); for (let i = 0; i < upper.length; i++) if (near(i)) { out.t[i] = 0; out.r[i] = M; } } edged(out, upper, { line: false }); // the upper points stand in front
      for (const [x, y] of slim ? points.slice(0, 1) : [points[0], points[2]]) out.stamp(poly(blank(), [[x - 1.6, y - 2.4], [x + 1.6, y - 2.4], [x + 1, y + 1], [x - 1, y + 1]].map(h), 3).map((v, i) => (upper[i] >= 0 ? v : -1)), 'gore', { line: false }); // the bite bleeds
    },
  },
  dread: { // a collar in the animal's own colour. It lies half folded, and flares with staring eyes when it calls or bites
    top: 1, // always over the glands
    nape: ({ out, poly, blank, h, B, D, p, g, tick }) => {
      const s = span(D), tight = worn(g, 'adrenal') && (B.chest[1] > -44 || Math.hypot(D.at[0] - 5 * s - B.chest[0] - 1, D.at[1] - B.chest[1] - 6) < 24 * s), open = clamp(p.jaw * 2.2, 0, 1), R = (22.5 + 11 * open + wave(tick, .2) * .6) * s, n = tight ? 9 : 8, from = 1.75 - .2 * open, to = (tight ? 4.7 : 4.55) + .3 * open, O = [-5 * s, 1], T = blank(), skin = tint(g.neck || g.coat, 'frill', open > .5 ? .72 : .5);
      const size = i => { const u = clamp(i / n, 0, 1); return tight ? .5 + .74 * u * u * (3 - 2 * u) : 1; }; // on a small or low-headed animal the glands need the room, so the fan is tall at the top and tapers away toward the throat
      const spoke = (i, r) => { const a = from + (to - from) * i / n, q = r * size(i), [x, y] = h([O[0] + Math.cos(a) * q, O[1] + Math.sin(a) * q]); return [x, Math.min(y, GY - 3)]; };
      loop(n, i => { poly(T, [h(O), spoke(i, R), spoke(i + .5, R * .88), spoke(i + 1, R)], i > n * .5 ? 3 : 2); poly(T, [spoke(i, R), spoke(i + .5, R * .88), spoke(i + 1, R), spoke(i + .5, R * .78)], 4); });
      out.stamp(T, skin);
      loop(n - 1, i => thread({ out, blank, spline: v => { const [a, e] = v; return Array.from({ length: 40 }, (_, q) => [a[0] + (e[0] - a[0]) * q / 39, a[1] + (e[1] - a[1]) * q / 39]); }, zx: k => GX + OX + (k - GX) * (g.size || 1), zy: k => GY + OY + (k - GY) * (g.size || 1) }, [h(O), spoke(i + 1, R * .97)], skin, 1));
      if (open > .35) for (const [i, big] of tight ? [[4.1, .85], [6.9, 1.1]] : [[2.5, 1], [5.5, 1]]) for (const [r, tone] of [[4.6, 0], [3.3, 5], [1.6, 0]]) { const c = spoke(i, R * .74), P = []; loop(10, q => { const a = q / 10 * Math.PI * 2; P.push([c[0] + Math.cos(a) * r * s * open * big, c[1] + Math.sin(a) * r * s * open * big]); }); out.stamp(poly(blank(), P, tone), 'frill', { line: false }); }
    },
  },
  // Body
  spines: { // long keratin thorns from the rump to the back of the head, tallest in the middle
    data: D => (D.bristles ? { ...D, bristles: D.bristles.map(([x, y, dx, dy, w]) => [x, y, dx * 1.7, dy * 1.7, w]) } : D),
    pose: p => ({ tail: p.tail + .22 * (1 - clamp(p.tail, 0, 1)) }), // it carries its tail higher, clear of the spikes
    over: k => {
      if (k.B.quills) return; // its own quills grow instead
      const { B, b } = k, size = clamp(B.mid[2] / 13, .85, 1.3), [hx, hy, hr] = B.hip;
      [2.3, 1.95].forEach((a, i) => { const [x, y] = b(hx + Math.cos(a) * hr * .92, hy - Math.sin(a) * hr * .92); thorn(k, x, y, (7 + i * 3) * size, (3 + i) * size, (1.7 + i * .3) * size); });
      loop(4, i => { const [x, y, q] = ridge(k, .12 + i * .23); thorn(k, x, y + q * .42, (9 + chance(i + 4) * 3) * size, 7 * size, 1.9 * size); });
      loop(7, i => { const u = i / 6, [x, y] = ridge(k, .02 + u * .92); thorn(k, x, y + 2.5, (15 + 9 * Math.sin((.1 + u * .85) * Math.PI) + (i % 2 ? -5 : 1)) * size, (6 + chance(i + 2) * 5) * size, 2.7 * size); });
    },
    nape: k => { // smaller and smaller up the neck
      if (k.B.quills) return;
      const { h, D, B, zx, zy, out } = k, size = clamp(B.mid[2] / 13, .85, 1.3), a = ridge(k, .97), e = h([Math.min(...D.shape.map(v => v[0])) + 2, crown(D) * .55]), long = Math.hypot(e[0] - a[0], e[1] - a[1]), n = clamp(Math.round(long / 6), 2, 8), scale = zy(1) - zy(0);
      loop(n, i => { const u = (i + .6) / n, x = a[0] + (e[0] - a[0]) * u, X = Math.round(zx(x)); let Y = Math.round(zy(a[1] + (e[1] - a[1]) * u)); const from = Y; while (Y < from + 30 && out.t[Y * W + X] < 0) Y++; if (out.t[Y * W + X] < 0) return; /* nothing here to grow out of */ while (Y > from - 22 && out.t[(Y - 1) * W + X] >= 0) Y--; thorn(k, x, GY + (Y - GY - OY) / scale + 1.5, (12.5 - 8 * u + (i % 2 ? -1.5 : 0)) * size, (6 - 2.5 * u) * size, (2.1 - 1 * u) * size); });
    },
  },
  plates: { // the hide hardens into hexagons over the whole body, fading out down the legs and up the neck; every other mutation is drawn on top
    cut: k => { if (!k.tailLine) return; const S = k.spline(k.tailLine, 14), R = Math.max(...S.map(v => v[2])); hide(k, S, { R, s: clamp(R * .62, 2.7, 4.6), reach: 1.3, start: 1, end: .8, fade: () => 1 }); }, // the tail is all there is to paint on yet
    hide: k => {
      const { zy, D, B, b, spline } = k, size = zy(1) - zy(0), S = spline([B.hip, B.mid, B.chest].map(([x, y, r]) => [...b(x, y), r]), 14), short = B.shell || B.quills, face = b(D.at[0] + Math.min(...D.shape.map(q => q[0])), D.at[1])[0], ridgeAt = backLine(k, S);
      hide(k, S, { R: B.mid[2], s: 6.2 / Math.min(1, size) ** .5, reach: 1, allow: (X, Y) => Y >= ridgeAt(X), fade: (a, v, x) => Math.min(((short ? .22 : .98) - v) / .5, (1.3 - a) / .4, (face - x - 1) / 17) });
    },
    limb: (k, { top, bend, low, far, front }) => { if (!far && !k.g.skirt && !k.g.drape && !k.g.shag && !k.B.shell && !k.B.quills) { const leg = k.B.leg, R = (front ? 8.5 : 11) * leg ** .5; hide(k, k.spline([[...top, R], [...bend, (front ? 5 : 6.6) * leg], [...low, 3.3 * leg * (k.B.shin || 1)]], 14), { R, s: 5.2, reach: .98, end: 0, fade: u => .95 - u * 1.5 }); } },
    nape: k => { const { h, D, B, b, g, out } = k, coats = [g.coat, g.neck].filter(Boolean).map(n => out.ramp(n)), N = b(B.chest[0] + 4, B.chest[1] - 5), E = h([-5, 3]), [bx, by] = D.bow || [0, 0], M = [N[0] + (E[0] - N[0]) * .55 + bx, N[1] + (E[1] - N[1]) * .5 + by]; hide(k, k.spline([[...N, D.neck[0] + 2.8], [...M, (D.neck[0] + D.neck[1]) / 2 + 2.8], [...E, D.neck[1] + 2.8]], 14), { R: D.neck[0], s: 5.4, reach: 1, start: .9, end: 0, allow: (X, Y, i) => coats.includes(out.r[i]), fade: u => .95 - u * 1.75 }); }, // the neck's fur sticks out a little past its radius
  },
  glow: {
    hide: k => lamps(k), // in the skin itself, so the legs, the neck and a mane pass over them
    paint: k => { const { out, tick, put } = k, ramp = out.ramp('lamp'), c = k.hex('#b4fff0'); (k.memo.lamps || []).forEach(([X, Y], i) => { if ((i + (tick >> 2)) % 6 >= 1 || out.r[Y * W + X] !== ramp) return; loop(2 + tick % 2, q => { for (const [a, b] of [[q + 3, 0], [-q - 3, 0], [0, q + 3], [0, -q - 3]]) put(X + a, Y + b, c); }); }); },
  },
  // Legs
  shock: {
    limb: ({ out, tube, B, tick }, joints) => { // fat round pads set all about the ankle, smaller where it turns away
      const { far, front } = joints, r = shank(B) + .5, on = (tick >> 1) % 3 === (front ? 0 : 1) ? 1 : 0, R = clamp(r * .66, 2.5, 4.1), n = Math.max(1, Math.round(r / R / 1.15));
      const row = (d, size, half) => { const [x, y] = up(joints, d), turns = []; for (let q = -n + half; q <= n - half; q++) turns.push(q * 1.25 / n); turns.sort((a, b) => Math.abs(b) - Math.abs(a)).forEach(a => { const c = Math.cos(a), w = size * (.45 + .55 * c), X = x + Math.sin(a) * r; out.stamp(tube([[X, y - size * (1 - w / size) * .3, w], [X + .3, y, w]], { hatch: 0, add: on - (a > .8 ? 1 : 0) }), 'volt', { far }); }); };
      row(5 + R * 2.35, R * .8, .5); row(5 + R, R, 0);
    },
    paint: ({ limbs, put, zx, zy, hex, tick }) => {
      const near = limbs.filter(l => !l.far); if (near.length < 2) return; const [a, b] = near.map(l => { const [x, y] = up(l, 9); return [zx(x), zy(y)]; }), c = [hex('#fff48c'), hex('#ffffff'), hex('#f0b014')];
      loop(2, n => { if ((tick + n * 3) % 7 > 3) return; let py = a[1] + n * 6; const steps = Math.floor(Math.abs(b[0] - a[0])) - 8; loop(steps, i => { const t = i / steps, goal = a[1] + (b[1] - a[1]) * t + n * 6 + (chance(Math.floor(i / 4) + (tick >> 1) * 17 + n * 5) - .5) * 15; const y = Math.min(GY + OY - 3, py + clamp(goal - py, -2, 2)), x = a[0] + 5 + i; for (let q = Math.min(py, y); q <= Math.max(py, y); q++) { put(x, q, c[n]); put(x, q + 1, c[2]); } py = y; }); });
      limbs.forEach((l, i) => loop(3, q => { const t = tick + i * 5 + q * 3; if (t % 6 > 2) return; const x = zx(l.foot[0]) + (chance(t + q) - .3) * 22, y = zy(l.foot[1]) - 2 - chance(t * 3 + q) * 10; put(x, y, c[1]); put(x + 1, y - 1, c[0]); }));
    },
  },
  tendons: { limb: (k, joints) => { // the tendon behind each ankle, wound into a spring
    const { far } = joints, r = shank(k.B), s = clamp(r / 3.2, .9, 1.5), w = 2.7 * s, off = ([x, y]) => [x - r * .7, y]; coil(k, off(up(joints, 6)), off(up(joints, 6 + 13.5 * s)), { w: w * 1.15, wire: 1.05 * s, turns: 4, far, swell: true });
  } },
  adrenal: { // on the hip and the shoulder, with veins running up over the back and down to the feet
    over: k => {
      const { b, B, limbs } = k, lit = beat(k) > 1.05 ? 1 : 0;
      for (const l of limbs.filter(l => !l.far)) for (const [dx, stop] of [[-4.6, .2], [-2.2, 1], [1.8, 1], [4.4, .1]]) { const low = [l.bend[0] + (l.low[0] - l.bend[0]) * stop + dx * .5, l.bend[1] + (l.low[1] - l.bend[1]) * stop]; thread(k, [[l.top[0] + dx, l.top[1] - 4], [(l.top[0] + l.bend[0]) / 2 + dx * 1.3, (l.top[1] + l.bend[1]) / 2], [l.bend[0] + dx * .8, l.bend[1]], low, ...(stop === 1 ? [[l.foot[0] + dx * .55, l.foot[1] - 6]] : [])], 'rush', 2 + lit); }
      const [x, y, r] = B.hip; gland(k, b(x + r * .1, y - r * .3), r);
    },
    nape: k => { const l = k.limbs.find(l => l.front && !l.far); gland(k, [l.top[0] - 1, l.top[1] - 1], k.B.chest[2] * .85); }, // over the shoulder, where the neck cannot hide it
  },
  // Tail
  stinger: {
    tail: k => sting(k),
    paint: k => { const { tip } = k.memo; if (!tip) return; const t = (k.tick * .05) % 1, Y = k.zy(tip[1]) + t * t * 26, c = k.hex('#c4f76c'); k.put(k.zx(tip[0]), Y, c); k.put(k.zx(tip[0]), Y + 1, c); },
  },
  club: { tail: k => {
    const { out, tube, p, B, g } = k, [x, y] = tailRoot(k), w = p.tail, s = clamp(B.hip[2] / 13, .85, 1.3), long = Math.min(33 * s, x - (GX - 110 * FINE / (k.zy(1) - k.zy(0))) - 17 * s), e = [x - long + w * 10, y + 6 * s - w * 38];
    k.tailLine = [[x + 2, y, 6 * s], [x - long * .4, y + 9 * s - w * 12, 4.8 * s], [x - long * .75, y + 10 * s - w * 27, 4 * s], [...e, 3.6 * s]];
    out.stamp(tube(k.tailLine, { hatch: 0 }), g.tailCoat || g.coat);
    const c = [e[0] - 4 * s, e[1]], stud = (a, from, to, r, add) => out.stamp(tube([[c[0] + Math.cos(a) * from * s, c[1] + Math.sin(a) * from * s * .9, r * s], [c[0] + Math.cos(a) * to * s, c[1] + Math.sin(a) * to * s * .9, r * .72 * s]], { hatch: 0, add }), 'club');
    loop(7, i => stud(.75 + i * .8, 7, 12.6, 2.9, 1)); // blunt spikes all the way round
    out.stamp(tube([[c[0] + 1.6 * s, c[1], 7.6 * s], [c[0] - 1.6 * s, c[1], 7.8 * s]], { hatch: 0 }), 'club');
    for (const [dx, dy] of [[-3, -2.4], [3, .4], [-1.6, 3.8]]) out.stamp(tube([[c[0] + dx * s, c[1] + dy * s, 2.2 * s], [c[0] + (dx - .8) * s, c[1] + (dy - .8) * s, 1.7 * s]], { hatch: 0, add: 1 }), 'club');
  } },
  whip: {
    tail: k => lash(k),
    paint: k => { const c = k.hex('#ffffff'); if (k.p.tail > .5 || k.tick % 26 < 3) for (const tip of k.tips || []) { const [x, y] = [k.zx(tip[0]), k.zy(tip[1])]; loop(6, i => loop(5, q => { if (q > 1) k.put(x + Math.cos(i * 1.05) * q * 1.6, y + Math.sin(i * 1.05) * q * 1.6, c); })); } },
  },
  // Senses
  third: { // on a stalk, because of course it is
    head: k => { const { D } = k, s = clamp(span(D), .8, 1.1), [x, y] = D.eye; eyeStalk(k, [x - 1.5 * s, Math.max(crown(D) + 2, y - 7 * s)], s); },
    paint: k => { for (const stalk of k.memo.stalks || []) stalkEye(k, stalk); },
  },
  echo: {
    ear: (k, ox, far) => {
      const { out, poly, blank, h, D, g, tick } = k, [x, y] = earRoot(D), s = Math.max(.8, span(D)), turn = (tick % 40 < 4 ? .14 : 0) + (far ? .3 : 0), c = Math.cos(turn), n = Math.sin(turn), at = P => P.map(([u, v]) => h([x + ox + (u * c - v * n) * s, y + 2 + (u * n + v * c) * s])), T = blank();
      poly(T, at([[5, 2], [9, -9], [9, -22], [3, -36], [-1, -42], [-9, -33], [-15, -22], [-14, -9], [-6, 2]]), 3); poly(T, at([[-1, -42], [-9, -33], [-15, -22], [-14, -9], [-11.5, -9], [-12.4, -21], [-7.4, -31]]), 4); poly(T, at([[5, 2], [9, -9], [9, -22], [7, -22], [7, -10], [3, 1]]), 2); (k.memo.ears ||= []).push(T); out.stamp(T, g.headCoat || g.coat, { far });
      cup(k, at, [[3, -2], [6, -10], [6, -21], [1, -33], [-1, -36], [-7, -29], [-11, -20], [-10, -9], [-4, -1]], { far });
    },
    paint: ({ h, D, put, zx, zy, hex, tick }) => { const [x, y] = h([D.lip[0][0] + 2, D.lipY - 1]), X = zx(x), Y = zy(y); loop(3, i => { const t = (tick * .035 + i / 3) % 1, r = 5 + t * 30, c = hex(t < .4 ? '#ffffff' : t < .75 ? '#a8e8ff' : '#5aa8e0'); for (let a = -.75; a <= .75; a += 1 / r) if (X + r < W - 2 && (t < .6 || Math.floor(a * r) % 3)) put(X + Math.cos(a) * r, Y + Math.sin(a) * r, c); }); },
  },
  hound: { // the nose does the work; it keeps its own ears
    head: ({ out, tube, h, a3, D, p, poly, blank }) => { const [x, y] = muzzle(D, p), s = Math.max(.85, span(D)); out.stamp(tube([a3(h([x - 2.4 * s, y]), 4.4 * s), a3(h([x + 1.6 * s, y + .4]), 4.8 * s)], { hatch: 0, add: -1 }), 'wet'); out.stamp(poly(blank(), [[x - 1, y - 3 * s], [x + 2, y - 3 * s], [x + 2, y - 1.6 * s], [x - 1, y - 1.6 * s]].map(h), 5), 'wet', { line: false }); },
    paint: ({ h, D, p, put, zx, zy, hex, tick }) => { const [x, y] = h(muzzle(D, p)), X = zx(x) + 5, Y = zy(y) + 1; loop(3, i => { const c = hex(['#fff3c0', '#e8b8f0', '#b8f0c0'][i]); loop(26, q => { const u = 4 + q * 1.3, a = (q + tick * 2 + i * 9) % 26; if (a > 15) return; const wob = Math.sin(u * .26 + tick * .25 + i * 2) * (1 + u * .1) + (i - 1) * u * .34; put(X + u, Y + wob, c); put(X + u, Y + wob + 1, c); }); }); },
  },
  // Reflexes
  skin: { belly: k => { // a soft, creased belly that hangs a little low
    if (k.B.ball) return; // rolled up, there is no belly to see
    const { out, tube, g, tick } = k, w = wave(tick, .3) * .5;
    loop(4, i => { const [x, y, r] = flank(k, .24 + i * .15, .78), sag = r * .12 + 1.5 + (i % 2) * 1.5; out.stamp(tube([[x - 4, y - 1, r * .26], [x + w, y + sag, r * .3], [x + 4, y - 1, r * .26]], { hatch: 0, mark: (X, Y, v) => clamp(v, 2, 3) }), g.coat); });
    loop(5, i => { const [x, y, r] = flank(k, .2 + i * .14, .3); crease(k, [[x + 2, y], [x - 2, y + r * .22], [x + 1, y + r * .44]], -1); });
  } },
  trigger: { // single hairs, one pixel wide, so they are painted last and get no outline
    limb: (k, { bend, low, top, far, front }) => { if (far) return; const r = shank(k.B); loop(9, i => { const u = .42 + i / 22, [p, q, v] = u < .5 ? [top, bend, u * 2] : [bend, low, u * 2 - 1], side = i % 2 ? 1 : -1; (k.hairs ||= []).push([p[0] + (q[0] - p[0]) * v + side * r, p[1] + (q[1] - p[1]) * v, side * (7 + (i * 5) % 6), -4 - (i * 3) % 5, i + (front ? 9 : 0)]); }); }, // around the knees, clear of the ankles
    over: k => { if (worn(k.g, 'spines', 'plates')) { loop(20, i => { const [x, y] = flank(k, .16 + i * .036, .97); (k.hairs ||= []).push([x, y - 1, -5 + (i * 5) % 9, 7 + (i * 7) % 6, i]); }); return; } loop(30, i => { const [x, y] = ridge(k, .01 + i * .03); (k.hairs ||= []).push([x, y + 1, -7 + (i * 5) % 9, -12 - (i * 7) % 10, i]); }); }, // when the back is taken, they hang from the belly instead
    paint: ({ hairs = [], put, zx, zy, hex, tick }) => { const dark = hex('#1b1726'), tip = hex('#ffe04a'), hot = hex('#ffffff'); for (const [x, y, dx, dy, i] of hairs) { const j = wave(tick, 1.7, i * 1.3) * 1.3, n = Math.ceil(Math.hypot(dx, dy)); loop(n + 1, q => { const u = q / n; put(zx(x + dx * u * u + j * u), zy(y + dy * u + Math.abs(dx) * .12 * u * u), u > .8 ? (tick + i) % 9 < 2 ? hot : tip : dark); }); } },
  },
  ragdoll: {
    pose: p => ({ head: p.head + .1 + Math.sin((p.tick || 0) * .16) * .09, hy: p.hy + 2, tail: p.tail + Math.sin((p.tick || 0) * .16) * .14 }),
    belly: k => { // patches along the belly, between the legs
      const { out, poly, blank, zx, zy } = k, at = bodyMap(k); [...(k.g.look.has.includes('glow') ? [] : [[.42, .04, .36, 'slate', .25], [.63, .06, .34, 'calico', -.2]]), [.7, .42, .44, 'slate', .12], [.33, .42, .46, 'calico', -.1], [.52, .56, .42, 'cream', .2]].forEach(([t, v, size, ramp, turn], n) => {
        const low = worn(k.g, 'glow'), [x, y, r] = flank(k, t, v + (low ? .14 : 0)), R = r * size * (low ? .84 : 1), c = Math.cos(turn), q = Math.sin(turn), to = (a, e) => [x + (a * c - e * q) * R, y + (a * q + e * c) * R], P = [[-.95, -.75], [.1, -.9], [.9, -.7], [.98, .15], [.8, .85], [-.2, .92], [-.9, .7]].map(([a, e], i) => to(a * (.9 + .2 * chance(i + n * 7)), e * (.9 + .2 * chance(i + n * 13)))), T = poly(blank(), P, 3);
        poly(T, [to(-.7, -.62), to(.65, -.6), to(.3, .05), to(-.72, .2)], 4); for (let i = 0; i < T.length; i++) if (T[i] >= 0 && (out.t[i] < 0 || at(i).v > 1)) T[i] = -1; out.stamp(T, ramp);
        const seams = blank(); P.forEach((a, i) => { const e = P[(i + 1) % P.length], m = Math.hypot(e[0] - a[0], e[1] - a[1]), steps = Math.max(1, Math.round(m / 4)); loop(steps, w => { const u = (w + .5) / steps, X = a[0] + (e[0] - a[0]) * u, Y = a[1] + (e[1] - a[1]) * u, dx = -(e[1] - a[1]) / m, dy = (e[0] - a[0]) / m; for (const o of [-1.4, -.5, .5, 1.4]) { const i = (zy(Y + dy * o) | 0) * W + (zx(X + dx * o) | 0); if (out.t[i] >= 0 && at(i).v < 1) seams[i] = 1; } }); });
        out.stamp(seams, 'wet', { line: false });
      });
    },
  },
};
// An eye on a soft, ringed stalk growing from a point on the head.
// The inside of a big ear: a hollow with folds running across it. The wall turned to the sun is light, the deep part dark, and every fold has a lit top and a shadow under it.
export const cup = ({ out, poly, blank, zx, zy, p }, at, E, { far, folds = 6 }) => {
  const T = poly(blank(), at(E), 3), [O, A, B] = at([[0, 0], [1, 0], [0, 1]]).map(([x, y]) => [zx(x), zy(y)]), a = A[0] - O[0], b = B[0] - O[0], c = A[1] - O[1], d = B[1] - O[1], det = a * d - b * c, sun = [p.flip ? -SUN[0] : SUN[0], SUN[1], SUN[2]], top = Math.min(...E.map(v => v[1])), low = Math.max(...E.map(v => v[1]));
  const wide = v => { const X = []; E.forEach((q, i) => { const n = E[(i + 1) % E.length]; if ((q[1] <= v) !== (n[1] <= v)) X.push(q[0] + (v - q[1]) / (n[1] - q[1]) * (n[0] - q[0])); }); return X.length > 1 ? [Math.min(...X), Math.max(...X)] : [0, 0]; };
  for (let i = 0; i < T.length; i++) { if (T[i] < 0) continue; const x = i % W + .5 - O[0], y = (i / W | 0) + .5 - O[1], u = (x * d - y * b) / det, v = (y * a - x * c) / det, [l, r] = wide(v), q = r > l ? clamp((u - (l + r) / 2) / ((r - l) / 2), -1, 1) : 0, down = clamp((v - top) / (low - top), 0, 1);
    const wave = ((down + (1 - q * q) * .075) * folds) % 1, fold = down > .08 && down < .93 ? (wave < .5 ? -1.05 : wave < .74 ? 1.3 : .1) * (1 - q ** 4) : 0, N = [-q * 1.15, (.5 - down) * .7 + fold, 1], light = (N[0] * sun[0] + N[1] * sun[1] + N[2] * sun[2]) / Math.hypot(...N) - (1 - q * q) * down * .3;
    T[i] = light > .82 ? 4 : light > .5 ? 3 : light > .06 ? 2 : light > -.3 ? 1 : 0; }
  out.stamp(T, 'pink', { far, line: false });
};
export const eyeStalk = (k, root, s, { lag = 0, up = 1, lean = 7, size = 1 } = {}) => {
  const { out, tube, h, a3, g, tick, p } = k, sway = wave(tick, .16, lag) * 1.6 - p.head * 5 - p.dx * .12, coat = tint(g.face || g.headCoat || g.coat, 'pink', .35), tip = [root[0] + lean * s + sway, root[1] - 17 * s * up + Math.abs(sway) * .3];
  const P = [[...root, 2.8 * s], [root[0] - 1 * s + sway * .2, root[1] - 7 * s * up, 2.1 * s], [root[0] + lean * .28 * s + sway * .6, root[1] - 14 * s * up, 1.8 * s], [...tip, 2 * s]];
  out.stamp(tube(P.map(([a, c, r]) => a3(h([a, c]), r)), { hatch: 0, mark: (X, Y, v, t) => Math.floor(t * 9) % 3 === 2 ? Math.max(1, v - 1) : v }), coat);
  const at = h([tip[0] + 1.5 * s, tip[1] - .5]); (k.memo.stalks ||= []).push([...at, lag, size]); out.stamp(tube([[...at, 6 * s * size], [at[0] + .4, at[1], 6 * s * size]], { hatch: 0 }), coat);
};
export const stalkEye = ({ D, g, put, zx, zy, hex, tick }, [sx, sy, lag, size]) => { // nearly all white, with a small pupil that wanders
  const X = Math.round(zx(sx)) + 1, Y = Math.round(zy(sy)), shut = (tick + lag * 11) % 53 < 3, iris = (g.iris || D.iris).map(hex), R = Math.max(4, Math.round(5.4 * clamp(span(D), .8, 1.1) * size * (zy(1) - zy(0)))), roam = R * .2, lx = Math.round(roam + wave(tick, .07, lag) * roam), ly = Math.round(wave(tick, .11, 2 + lag * 2) * roam), ink = hex('#120d1c'), ring = Math.max(2.6, (R * .36) ** 2), dot = Math.max(1, (R * .2) ** 2);
  for (let v = -R; v <= R; v++) for (let u = -R; u <= R; u++) { const d = Math.hypot(u, v); if (d > R + .3) continue; const e = (u - lx + .5) ** 2 + (v - ly + .5) ** 2; put(X + u, Y + v, shut ? (v === 0 ? ink : hex(RAMP[g.coat][3])) : d > R - .75 ? ink : e < dot ? ink : e < ring ? iris[v < ly ? 0 : 1] : hex(u + v > R * .75 ? '#d8cfc8' : '#fffbe8')); }
  if (!shut) put(X + lx - 1, Y + ly - 1, hex('#ffffff'));
};
// A scorpion's tail, in any coat and thickness.
export const sting = (k, { ramp = 'scute', fat = 1, fur = 0, mark } = {}) => {
  const { out, tube, spline, p, B, tick } = k, [x, y] = tailRoot(k), w = p.tail, stab = clamp(w, 0, 1), s = clamp(B.hip[2] / 13, .85, 1.35), far = towering(k) ? k.back(1)[0] - 26 * s : nose(k) - 14 * s, ex = x - 1 + w * 30 + stab * Math.max(0, far - x - 29), turn = -stab * .75, c = Math.cos(turn), q = Math.sin(turn);
  const ey = Math.min(y - 45 * s, roof(k, ex + 12 * s) - (21 - 9 * stab) * s), rise = y - 45 * s - ey, S = spline([[x, y, 6 * s], [x - 14 * s, y - 6, 5.6 * s], [x - 22 * s, y - 21 * s - rise * .4, 5 * s], [x - 16 * s + (ex - x) * .3, y - 37 * s - rise * .85 - stab * 9, 4.5 * s], [ex, ey, 4 * s]], 40), n = S.length - 1, e = S[n], lit = wave(tick, .3) > 0 ? 1 : 0;
  for (let i = 0; i < 8; i++) { const q = S[Math.floor(i / 8 * n)], z = S[Math.floor((i + .8) / 8 * n)]; out.stamp(tube([[q[0], q[1], q[2] * 1.1 * fat], [z[0], z[1], z[2] * .86 * fat]], { hatch: 0, fur, mark }), ramp); }
  const at = (dx, dy, r) => [e[0] + (dx * c - dy * q) * s, e[1] + (dx * q + dy * c) * s, r * s]; // the needle swings up to point ahead as it stabs
  edged(out, tube([at(10, 6, 2.4), at(14.5, 10, 1.6), at(15.5, 15, 1), at(13, 20, .2)], { hatch: 0, add: 1 })); // a thin hooked needle
  out.stamp(tube([at(1, -.5, 3.4), at(5, .5, 5.4), at(9, 4, 4.4), at(11.5, 7.5, 2.4)], { hatch: 0 }), 'scute'); // growing out of a round bulb
  out.stamp(tube([at(5.4, 1.6, 2.6), at(8, 4, 2)], { hatch: 0, add: lit }), 'toxin', { line: false }); k.memo.tip = at(13, 20, 0); // with the venom glowing through
};
// One whip of a tail. A second one can lag behind the first, hang higher and swing less.
export const lash = (k, { lag = 0, lift = 0, pull = 1, far = 0, back = 0 } = {}) => {
  const { out, tube, p, B, g, tick } = k, [x, y] = tailRoot(k), w = p.tail * pull, reach = clamp(w, 0, 1), s = clamp(B.hip[2] / 13, .85, 1.2), u = i => wave(tick, .22, lag - i * .8) * 1.6 * i, end = towering(k) ? k.back(1)[0] - 12 : Math.min(nose(k) + 12, GX + (W - 17 * FINE - GX) / FINE / (g.size || 1)), long = 1 + reach * ((end - x) / (20 * s + 96) - 1);
  const over = (dx, dy, r) => { const X = x + dx * (dx > 0 ? long : 1); return [X, Math.min(y + dy, roof(k, X) - 4), r]; }; // up over the back and head, and down in front of the nose
  const P = [[x + 2, y, 5 * s], [x - 13 * s, y + 5 - w * 8, 4 * s], [x - 26 * s - back * .5 + u(1), y - 6 * s - w * 10, 3.2 * s], over(-27 * s - back + u(1.6) + w * 8, -26 * s - lift * .5, 2.6 * s), over(-12 * s - back + u(2) + w * 34, -42 * s - reach * 8 - lift, 2.1 * s), over(5 * s + u(2.6) + w * 62, -50 * s + w * 10 - lift, 1.6), over(18 * s + u(3) + w * 82, -43 * s + w * 20 - lift, 1.1), over(20 * s + u(3) + w * 96, -33 * s + w * 44 - lift, .7)];
  k.tailLine = P;
  out.stamp(tube(P, { hatch: 0, mark: (X, Y, v, t) => t > .35 && Math.floor(t * 22) % 2 ? Math.max(1, v - 1) : v }), g.tailCoat || g.coat, { far });
  out.stamp(tube(P.slice(-3), { hatch: 0, add: 1 }), 'gore', { line: false, far }); (k.tips ||= []).push(P.at(-1));
};
// Lenses set in the skin, on the same curved surface as the plates: round where the flank faces you, squeezed flat toward the back, each in a dark socket. The largest sit lowest.
const lamps = k => {
  const { out, spline, b, B, D, tick } = k, S = spline([B.hip, B.mid, B.chest].map(([x, y, r]) => [...b(x, y), r]), 14), R = B.mid[2], ramp = out.ramp('lamp'), sun = sunOf(k), ridgeAt = backLine(k, S), face = b(D.at[0] + Math.min(...D.shape.map(q => q[0])), D.at[1])[0];
  const E = clamp(R, 11, 16), low = -.02 * R, up = .98 * R, count = Math.max(3, Math.round((low + up) / (E * .58)) + 1), [from, to] = worn(k.g, 'adrenal') ? [.3, .7] : [.06, .97], best = new Map(); // a giant gets more of them, not bigger ones
  const rows = Array.from({ length: count }, (_, i) => { const q = i / (count - 1), size = E * (.35 - .2 * q); return { w: low - (low + up) * (q * 1.12 - q * q * .12), r: size, step: size * (2.75 + q * .4), shift: (i % 2) * .5 }; });
  skin(k, S, { R, thin: R * .55, reach: 1, allow: (X, Y) => Y >= ridgeAt(X) }, at => {
    const { X, Y, i, u, phi, px, long } = at; if (px > face - 3) return; const w = phi * R;
    rows.forEach(({ w: cw, r, step, shift }, row) => {
      const n = Math.max(1, Math.floor(long * (to - from) / step)), gap = long * (to - from) / n, q = Math.round((u - long * from) / gap - shift), cu = long * from + (q + shift) * gap; if (q < 0 || q + shift > n) return;
      const a = (u - cu) / r, c = (w - cw) / r, d = Math.hypot(a, c), on = (q * 2 + row + (tick >> 2)) % 6 < 2; if (d > 1.7) return;
      if (d <= 1) { const l = litAt(at, a * .95, c * .95, sun), key = row * 40 + q; out.t[i] = d > .8 && l < .6 ? (on ? 2 : 1) : l > .965 && d < .75 ? 5 : clamp(toneOf(l) - (on ? 0 : 1), 1, 4); out.r[i] = ramp; if (row < 2 && d < (best.get(key)?.[2] ?? .5)) best.set(key, [X, Y, d]); }
      else if (out.r[i] !== ramp) { if (d < 1 + 1.5 / r) out.t[i] = Math.max(0, Math.min(out.t[i], 1)); else if (on && (X + Y) % 2 && row < 2) out.t[i] = Math.min(5, out.t[i] + 1); } // the socket, and light spilling on the coat
    });
  });
  k.memo.lamps = [...best.values()];
  // a string of small ones right along the spine, from the hip to the neck
  const size = k.zy(1) - k.zy(0), bead = clamp(R / 13, .8, 1.35) * 1.55 * size, pitch = bead * 2 + size, X0 = k.zx(S[0][0] + (worn(k.g, 'adrenal') ? R * .7 : -R * .25)), X1 = k.zx(Math.min(face - 2, S.at(-1)[0] + (worn(k.g, 'adrenal') ? -R * .7 : R * .5)));
  loop(Math.max(0, Math.floor((X1 - X0) / pitch)), n => { const cx = X0 + (n + .5) * pitch, cy = ridgeAt(Math.round(cx)) + bead * 1.75 + size, on = (n + (tick >> 1)) % 9 < 3 ? 1 : 0;
    for (let Y = Math.floor(cy - bead - 1); Y <= cy + bead + 1; Y++) for (let X = Math.floor(cx - bead - 1); X <= cx + bead + 1; X++) { const i = Y * W + X, a = (X + .5 - cx) / bead, c = (Y + .5 - cy) / bead, d = Math.hypot(a, c); if (out.t[i] < 0) continue; if (d <= 1) { out.t[i] = clamp((a + c < -.5 ? 4 : a + c > .7 ? 2 : 3) + on, 1, 5); out.r[i] = ramp; } else if (d < 1 + 1.1 * size / bead && out.r[i] !== ramp) out.t[i] = Math.min(out.t[i], 1); } });
};
const beat = ({ tick }) => [1.12, 1.2, 1.06, 1, 1, 1.08, 1, 1, 1, 1][tick % 10];
const gland = (k, c, r) => {
  const R = clamp(r * .4, 4.2, 8) * (worn(k.g, 'dread', 'glow') ? .8 : 1) * beat(k), lit = beat(k) > 1.05 ? 1 : 0;
  loop(5, i => { const a = -.6 + i * 1.15; thread(k, [c, [c[0] + Math.cos(a) * R * 1.5 + 1, c[1] + Math.sin(a) * R * 1.5 - 1], [c[0] + Math.cos(a + .25) * R * 2.3, c[1] + Math.sin(a + .25) * R * 2.3]], 'rush', 2 + lit); });
  for (const o of [-1, 1]) thread(k, [c, [c[0] + o * R * .7, c[1] - R * 1.4], [c[0] + o * R * .5 - 2, c[1] - R * 2.6]], 'rush', 2 + lit); // up over the back
  k.out.stamp(k.tube([[c[0] - R * .5, c[1] + 1, R], [c[0] + R * .55, c[1] - 1, R * .82]], { hatch: 0, add: lit }), 'rush');
};

// Put any number of mutations on an animal, over whatever look it already has.
const ONE = new Set(['tail', 'ear']); // drawn in place of the animal's own
export const wear = (g, extra, ids) => {
  const looks = [g.look, ...extra.filter(l => l.hide), ...extra.filter(l => !l.hide && !l.top), ...extra.filter(l => l.top)].filter(Boolean).map(({ belly, hide, data, top, genes, build, ...look }) => (hide ? { ...look, [g.skirt || g.drape || g.shag || (g.bodyData || BODY[g.body]).shell || (g.bodyData || BODY[g.body]).quills ? 'over' : 'body']: hide } : belly ? { ...look, [g.skirt || g.drape || g.shag || ((g.bodyData || BODY[g.body]).shell && ids.includes('plates')) ? 'over' : 'body']: belly } : look)); // the belly is drawn behind the near legs, unless long hair or a plated shell would hide it
  const names = [...new Set(looks.flatMap(l => Object.keys(l)))].filter(name => name !== 'has'), headData = extra.reduce((D, l) => l.data?.(D) ?? D, g.headData || HEAD[g.head]);
  const look = Object.fromEntries(names.map(name => { const all = looks.map(l => l[name]).filter(Boolean); return [name, name === 'pose' ? p => all.reduce((a, f) => ({ ...a, ...f(a) }), p) : ONE.has(name) ? all.at(-1) : (...a) => all.forEach(f => f(...a))]; }));
  const bodyData = extra.some(l => l.build) ? extra.reduce((B, l) => l.build?.(B) ?? B, g.bodyData || BODY[g.body]) : g.bodyData, own = extra.reduce((q, l) => l.genes?.(q) ?? q, g);
  return { ...own, ...(bodyData && { bodyData }), headData, look: { ...look, has: [...(g.look?.has || []), ...ids] } };
};
export const mutate = (g, ids) => wear(g, ids.flatMap(id => { if (id === 'plates' && g.scaled) return []; /* its own scales turn into hexagons */ const { after, ...look } = unique(g, id)?.look || {}, one = { ...MUTANTS[id], ...look }; return after ? [one, { paint: after }] : [one]; }), ids);
