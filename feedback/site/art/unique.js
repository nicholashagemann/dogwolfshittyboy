// One animal for each mutation takes it further than any other. These replace parts of the normal look, never the rules.
import { GY, H, OY, W } from './beast.js';
import { UNIQUE_B } from './unique-b.js';
import { chance, clamp, earRoot, eyeStalk, hide, lash, loop, wave } from './mutations.js';

const WHERE = { head: g => g.head, body: g => g.body, legs: g => g.legs || g.body, tail: g => (g.tailGene || g).body };
const lit = (tick, i) => (tick >> 3) % 2 === i; // the two humps take turns

export const UNIQUE = [
  { id: 'rack', mutation: 'third', part: 'head', animals: ['moose', 'irishelk'], name: 'Eye Rack', look: { // every eye grows out of the antlers
    head: k => { const { D } = k, tip = (side, i) => D.tips?.[side][i] ?? D.palm[side][i][1][1]; [['far', 2, .5, 4], ['far', 4, .42, -3], ['near', 1, .5, -3], ['near', 3, .42, 3]].forEach(([side, i, up, lean], n) => { const [x, y] = tip(side, i); eyeStalk(k, [x, y + 4], .82, { lag: n * 1.7, up, lean, size: 1.05 }); }); },
  } },
  { id: 'dutch', mutation: 'whip', part: 'tail', animals: ['spidermonkey'], name: 'Double Dutch', look: { tail: k => { lash(k, { lag: 2.6, lift: 26, pull: .8, far: 1, back: 13 }); lash(k); } } }, // two of them
  { id: 'dish', mutation: 'echo', part: 'head', animals: ['hare'], name: 'Satellite Dish', look: { // ears taller than the hare
    ear: ({ out, poly, blank, h, D, g, tick }, ox, far) => {
      const [x, y] = earRoot(D), turn = (far ? .34 : -.1) + (tick % 40 < 4 ? .1 : 0) + wave(tick, .13, far ? 1 : 0) * .025, c = Math.cos(turn), n = Math.sin(turn), coat = g.headCoat || g.coat, at = P => P.map(([u, v]) => h([x + ox + u * c - v * n, y + 2 + u * n + v * c]));
      const E = [[5, 2], [11, -14], [15, -36], [12, -60], [4, -78], [-2, -84], [-10, -74], [-18, -54], [-19, -32], [-14, -12], [-6, 2]], T = poly(blank(), at(E), 3);
      poly(T, at([[12, -60], [4, -78], [-2, -84], [-10, -74], [-14.5, -63], [-2, -66]]), 0); out.stamp(T, coat, { far }); // the black tips it was born with
      const I = poly(blank(), at([[3, -3], [8, -16], [11, -36], [8, -56], [0, -66], [-9, -58], [-14, -44], [-14, -30], [-10, -12], [-4, -1]]), 2); poly(I, at([[3, -3], [8, -16], [11, -36], [8, -56], [2, -62], [1, -24]]), 3); out.stamp(I, 'pink', { far, line: false });
      loop(8, i => out.stamp(poly(blank(), at([[-11 + Math.abs(i - 4) * .7, -10 - i * 6], [8 - Math.abs(i - 4) * .7, -13 - i * 6], [8 - Math.abs(i - 4) * .7, -11.4 - i * 6], [-11 + Math.abs(i - 4) * .7, -8.4 - i * 6]]), 1), 'pink', { far, line: false }));
    },
  } },
  { id: 'metal', mutation: 'plates', part: 'body', animals: ['armadillo'], name: 'Full Metal Armadillo', look: { // plated from nose to tail, legs too: only the eyes show
    hide: k => { const { B, b, spline } = k; hide(k, spline([B.hip, B.mid, B.chest].map(([x, y, r], i) => [...b(x + (i - 1) * 3, y - 2), r + B.shell])), { R: B.mid[2] + B.shell, s: 6.4, reach: 1, fade: () => 1 }); },
    limb: (k, { top, bend, low, foot, far, front }) => { const leg = k.B.leg, R = (front ? 8.5 : 11) * leg ** .5; hide(k, k.spline([[...top, R], [...bend, (front ? 5 : 6.6) * leg], [...low, 4 * leg], [foot[0] + 1, foot[1] - 4, 5]], 14), { R, s: 4.4, dark: far ? 1 : 0, fade: () => 1, allow: (X, Y, i) => k.out.ramps[k.out.r[i]] !== 'bone' }); },
    nape: k => { const { h, D, B, b } = k; hide(k, k.spline([[...b(B.chest[0] + 4, B.chest[1] - 5), D.neck[0] + 2], [...h([-5, 3]), D.neck[1] + 2]], 14), { R: D.neck[0], s: 4.6, reach: 1, end: 0, fade: () => 1 }); },
    head: k => { const { h, D, out, g } = k, own = ['headCoat', 'face', 'coat'].map(n => g[n]).filter(Boolean).map(n => out.ramp(n)), box = D.shape, back = Math.min(...box.map(v => v[0])), front = Math.max(...box.map(v => v[0])), mid = x => { const near = box.filter(v => Math.abs(v[0] - x) < 6).map(v => v[1]); return [(Math.max(...near) + Math.min(...near)) / 2, (Math.max(...near) - Math.min(...near)) / 2]; };
      hide(k, k.spline([0, .35, .7, 1].map(u => { const x = back + 6 + (front - back - 8) * u, [y, r] = mid(x); return [...h([x, y]), Math.max(4, r + 1.5)]; }), 14), { R: 10, s: 4.6, reach: 1.25, fade: () => 1, allow: (X, Y, i) => out.t[i] > 0 && own.includes(out.r[i]) }); },
  } },
  { id: 'beams', mutation: 'glow', part: 'body', animals: ['camel'], name: 'High Beams', look: { // both humps are lamps
    nape: undefined,
    over: k => { const { out, tube, b, B, tick } = k; B.humps.forEach(([dx, dy, r], i) => { const [x, y] = b(B.mid[0] + dx, B.mid[1] + dy), on = lit(tick, i) ? 1 : 0; for (const [wide, add, line] of [[1, on - 1, false], [.72, on, false]]) out.stamp(tube([[x + 1, y + 9, r * 1.12 * wide], [x, y + 3, r * .98 * wide], [x - 1, y - 4, r * .8 * wide]], { hatch: 0, add }), 'lamp', { line }); }); },
    paint: k => { const { b, B, put, zx, zy, hex, tick, out } = k, pale = hex('#b4fff0'), blue = hex('#5fe0e0'); B.humps.forEach(([dx, dy, r], i) => { if (!lit(tick, i)) return; const [x, y] = b(B.mid[0] + dx, B.mid[1] + dy), X = Math.round(zx(x - 1)), Y = Math.round(zy(y - 1)), n = 11 + tick % 2; loop(n, q => { const a = Math.PI * (1.04 + .92 * q / (n - 1)), long = q % 2 ? 9 : 15; for (let d = r + 4; d < r + 4 + long; d++) { const px = Math.round(X + Math.cos(a) * d), py = Math.round(Y + Math.sin(a) * d); if (px >= 0 && px < W && py >= 0 && out.t[py * W + px] < 0) { put(px, py, d < r + 9 ? pale : blue); if (d < r + 9) put(px + 1, py, pale); } } }); }); },
  } },
  { id: 'bolt', mutation: 'shock', part: 'head', animals: ['bull'], name: 'Bull Lightning', look: { // a bolt from horn tip to horn tip
    after: k => { const { h, D, put, zx, zy, hex, tick } = k, tips = (D.tips ? [D.tips.near[0], D.tips.far[0]] : [D.horns[0].tubes[0].at(-1), D.horns[0].farTubes[0].at(-1)]).map(([x, y]) => h([x, y])).map(([x, y]) => [zx(x), zy(y)]), C = ['#f0b014', '#ffdc3c', '#ffffff'].map(hex), [a, e] = tips;
      loop(2, n => { if (n && tick % 5 > 2) return; let old = a[1]; const steps = Math.round(e[0] - a[0]); for (let i = 0; i <= steps; i++) { const t = i / steps, goal = a[1] + (e[1] - a[1]) * t - Math.sin(t * Math.PI) * (n ? 4 : 13) + (chance(Math.floor(i / 5) + (tick >> 1) * 31 + n * 7) - .5) * 17 * Math.min(1, t * 6, (1 - t) * 6), y = Math.max(2, old + clamp(goal - old, -3, 3)); for (let q = Math.min(old, y); q <= Math.max(old, y); q++) { put(a[0] + i, q - 1, C[0]); put(a[0] + i, q + 1, C[0]); put(a[0] + i, q, C[n ? 1 : 2]); } old = y; } });
      for (const [x, y] of tips) loop(6, i => { const u = i * 1.05 + tick * .4; loop(4, q => put(x + Math.cos(u) * (q + 1) * 1.5, y + Math.sin(u) * (q + 1) * 1.5, C[q < 2 ? 2 : 1])); }); },
  } },
  { id: 'neck', mutation: 'skin', part: 'head', animals: ['giraffe'], name: 'Turtleneck', look: { // folds of spare skin all the way down the neck
    nape: k => { const { out, tube, h, b, B, D, tick, g } = k, N = b(B.chest[0] + 4, B.chest[1] - 5), E = h([-5, 3]), m = Math.hypot(E[0] - N[0], E[1] - N[1]), ax = (E[0] - N[0]) / m, ay = (E[1] - N[1]) / m, qx = -ay, qy = ax, n = 7, coat = out.ramp(g.neck || g.coat);
      loop(n, i => { const u = .95 - i * .13, r = D.neck[0] + (D.neck[1] - D.neck[0]) * u + 1.5, [x, y] = [N[0] + (E[0] - N[0]) * u, N[1] + (E[1] - N[1]) * u], sag = 6 + (i % 2) * 4 + wave(tick, .3, i * .9) * .7, old = [out.t.slice(), out.r.slice()], fold = tube([[x - qx * r * .9, y - qy * r * .9, 3.2], [x, y + 3, 4.8], [x + qx * (r + sag * .45), y + qy * r + sag, 5.6]], { hatch: 0 });
        out.stamp(fold, g.neck || g.coat); for (let q = 0; q < W * Math.min(H, GY + OY); q++) if (fold[q] >= 0 && old[0][q] >= 0 && old[1][q] === coat && out.t[q] > 1) out.t[q] = clamp(old[0][q] + (fold[q] > 3 ? 1 : fold[q] < 2 ? -1 : 0), 1, 5); }); }, // its own patches run over every fold
  } },
  { id: 'kiss', mutation: 'venom', part: 'head', animals: ['anteater'], name: 'Kiss of Death', look: { // no teeth to put it in, so it all goes in the tongue
    data: D => ({ ...D, tongue: undefined }),
    head: k => { const { out, tube, h, p, tick } = k, out1 = 1 + clamp(p.jaw * 1.4, 0, .7), w = i => wave(tick, .25, -i * .9) * i * .9, P = [[36, 12.5, 2.2], [45 * 1, 17 + w(.6), 2.2], [38 + 15 * out1, 21 + w(1.4), 2.1], [38 + 23 * out1, 17 + w(2.2), 2], [38 + 27 * out1, 9 + w(3), 2.3], [38 + 23 * out1, 5 + w(3.2), 1.4]].map(([x, y, r]) => [...h([x, y]), r]); out.stamp(tube(P, { hatch: 0, add: 1 }), 'toxin'); k.memo.drops = [P[1], P[2], P[3]]; },
    paint: ({ memo, put, zx, zy, hex, tick }) => (memo.drops || []).forEach(([x, y], i) => { const t = (tick * .045 + i * .37) % 1, X = zx(x), Y = zy(y) + 2 + t * t * 40, c = hex(i % 2 ? '#74d84e' : '#c4f76c'); if (Y > GY + OY - 1) return; put(X, Y, c); put(X, Y + 1, c); put(X + 1, Y + 1, c); }),
  } },
];
export const unique = (g, id) => [...UNIQUE, ...UNIQUE_B].find(u => u.mutation === id && u.animals.includes(WHERE[u.part](g)));
