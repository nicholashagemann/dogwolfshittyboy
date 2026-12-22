// The second half of the unique mutations. Living tissue only: even the chainsaw is made of tusk.
import { GX, GY, OY, RAMP } from './beast.js';
import { chance, clamp, loop, span, sting, tailRoot, wave } from './mutations.js';

Object.assign(RAMP, {
  tusk: ['#2a2028', '#7c6a62', '#b8a48c', '#ded0b0', '#f4ead0', '#fffdf0'],
  brick: ['#24140f', '#4a2a1a', '#6e4326', '#8f5e36', '#b17e4e', '#d3a572'],
  plush: ['#3a2018', '#7a4a2c', '#a86c3e', '#cc9458', '#e6b880', '#f8dcb0'],
  toy: ['#3a0c18', '#8a1c30', '#c2304a', '#e65a68', '#ff9a98', '#ffe0dc'],
});
const disc = (x, y, r, n = 14) => Array.from({ length: n }, (_, i) => [x + Math.cos(i / n * Math.PI * 2) * r, y + Math.sin(i / n * Math.PI * 2) * r]);
// A bar with round ends; `at` walks all the way round its edge.
const loopBar = ([x, y], turn, long, r) => {
  const c = Math.cos(turn), s = Math.sin(turn), to = (u, v) => [x + u * c - v * s, y + u * s + v * c], arc = Math.PI * r, all = 2 * long + arc;
  const at = (q, out = 0) => { let d = ((q % 1) + 1) % 1 * all; const R = r + out; if (d < long) return to(d, -R); d -= long; if (d < arc) { const a = d / r - Math.PI / 2; return to(long + Math.cos(a) * R, Math.sin(a) * R); } return to(long - (d - arc), R); };
  return { to, at, all };
};
const chainsaw = ({ out, poly, blank, h, tick }, root, turn, long, r, far) => {
  const { at, to, all } = loopBar(root, turn, long, r), n = Math.round(all / 6.4), T = blank(), run = tick * .5 / n;
  loop(n, i => { const q = (i + run * n % 1) / n; poly(T, [at(q - .3 / n), at(q + .12 / n, 3.6), at(q + .4 / n)].map(h), 5); }); // the teeth run round it
  poly(T, Array.from({ length: 40 }, (_, i) => at(i / 40)).map(h), 4); out.rim = true; out.stamp(T, 'bone', { far }); out.rim = false;
  out.stamp(poly(poly(blank(), Array.from({ length: 40 }, (_, i) => at(i / 40, -.9)).map(h), 1), Array.from({ length: 40 }, (_, i) => at(i / 40, -2)).map(h), 3), 'tusk', { far, line: false });
  out.stamp(poly(blank(), [to(2, -1), to(long - 2, -1), to(long - 2, .4), to(2, .4)].map(h), 5), 'tusk', { far, line: false });
};
const eyes = [[3.3, 1], [2.45, .8], [4.1, .85]];
const button = ({ out, poly, blank }, x, y, r, ramp = 'toy') => {
  out.stamp(poly(poly(poly(blank(), disc(x, y, r), 1), disc(x - r * .06, y - r * .08, r * .84), 3), disc(x, y, r * .55), 2), ramp);
  for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) out.stamp(poly(blank(), disc(x + dx * r * .24, y + dy * r * .24, Math.max(.7, r * .13), 6), 0), ramp, { line: false });
};
// A run of short stitches across a line.
const stitches = ({ out, poly, blank }, [ax, ay], [bx, by], n, size) => { const m = Math.hypot(bx - ax, by - ay) || 1, ux = (bx - ax) / m, uy = (by - ay) / m; loop(n, i => { const u = (i + .5) / n, x = ax + (bx - ax) * u, y = ay + (by - ay) * u; out.stamp(poly(blank(), [[x - uy * size - ux * .5, y + ux * size - uy * .5], [x - uy * size + ux * .5, y + ux * size + uy * .5], [x + uy * size + ux * .5, y - ux * size + uy * .5], [x + uy * size - ux * .5, y - ux * size - uy * .5]], 1), 'wet', { line: false }); }); };

export const UNIQUE_B = [
  { id: 'sawsage', mutation: 'saw', part: 'head', animals: ['boar'], name: 'Tusksaw Massacre', look: { // the tusks become the saws, so its own teeth stay
    data: D => ({ ...D, tusks: undefined }),
    head: k => { const buzz = wave(k.tick, 2.6) * .025; chainsaw(k, [15, 3], -1.42 + buzz, 22, 3.2, 1); chainsaw(k, [21, 9], -.42 - buzz, 31, 4.4, 0); },
    paint: ({ h, put, zx, zy, hex, tick }) => loop(5, i => { const t = (tick * .09 + i / 5) % 1, [x, y] = h([50, -3]), c = hex(i % 2 ? '#dc3a34' : '#a81a26'), X = zx(x) - 6 + t * (14 + i * 5), Y = zy(y) - 14 * t * (1.4 - i * .2) + t * t * 34; if (Y < GY + OY - 1) { put(X, Y, c); put(X + 1, Y, c); } }),
  } },
  { id: 'mane', mutation: 'dread', part: 'head', animals: ['lion'], name: 'Mane Event', look: { // the whole mane stands out like a cobra's hood, and it is looking at you
    top: 1,
    nape: ({ out, poly, blank, h, p, g, tick, D }) => {
      const open = clamp(p.jaw * 2.2, 0, 1), s = span(D), R = (34 + 9 * open + wave(tick, .2) * .7) * s, ramp = /Mane(>|$)/.test(g.mane) ? g.mane : 'lionMane', O = [-10 * s, 1], point = (a, r) => { const [x, y] = h([O[0] + Math.cos(a) * r * .94, O[1] + Math.sin(a) * r]); return [x, Math.min(y, GY - 2)]; }, T = blank(), n = 19;
      for (const [far, dip, tone, turn] of [[1, .8, 1, 0], [.88, .76, 2, .5], [.72, .74, 3, 0]]) { const P = []; loop(n * 2, i => { const a = (i / 2 + turn) / n * Math.PI * 2; P.push(point(a, R * far * (i % 2 ? dip : 1 + .06 * Math.sin(i * 2.4)))); }); poly(T, P, tone); }
      loop(n, i => { const a = i / n * Math.PI * 2; poly(T, [point(a - .03, R * .52), point(a, R * .95), point(a + .035, R * .52)], 4); });
      out.stamp(T, ramp);
      for (const [a, big] of eyes) { const [x, y] = point(a, R * .72), r = 5.4 * s * big, lid = clamp(open * 1.5, .16, 1), oval = (q, e) => disc(0, 0, 1, 12).map(([u, v]) => [x + u * q, y + v * q * e]); out.stamp(poly(poly(blank(), oval(r + 1.3, Math.max(.4, lid)), 0), oval(r, lid), open > .2 ? 5 : 1), 'frill', { line: false }); if (open > .2) out.stamp(poly(poly(blank(), disc(x + 1, y, r * .62 * Math.min(1, lid)), 3), disc(x + 1.2, y, r * .3), 0), 'frill', { line: false }); } // shut to a slit until it calls
    },
  } },
  { id: 'pogo', mutation: 'tendons', part: 'legs', animals: ['goat'], name: 'Pogoat', look: { // no shins, only springs, and it cannot stand still
    build: B => ({ ...B, shin: .34 }),
    pose: p => ({ dy: p.dy - Math.abs(Math.sin((p.tick || 0) * .32)) * 7 + 2 }),
    limb: ({ out, tube }, { bend, low, foot, far }) => {
      const P = [[foot[0] - 1, foot[1] - 7], low, [bend[0] + (low[0] - bend[0]) * .08, bend[1] + (low[1] - bend[1]) * .08]], A = Math.hypot(P[1][0] - P[0][0], P[1][1] - P[0][1]), C = Math.hypot(P[2][0] - P[1][0], P[2][1] - P[1][1]), at = u => { const d = u * (A + C); const [a, b, q] = d < A ? [P[0], P[1], d / A] : [P[1], P[2], (d - A) / C]; return [a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q]; };
      for (const front of [0, 1]) loop(4, i => { const [x, y] = at((i + (front ? .55 : .05)) / 4), w = 5.4; out.stamp(tube(front ? [[x - w, y - 1.8, 1.2], [x, y + .4, 1.4], [x + w, y + 1.6, 1.2]] : [[x + w, y - 1.8, .9], [x - w, y + 1.6, .9]], { hatch: 0, add: front ? 1 : -1 }), 'sinew', { far }); }); // the back of each coil first, then the front
    },
  } },
  { id: 'zoom', mutation: 'adrenal', part: 'head', animals: ['housecat'], name: 'Zoomies', look: { // all pupil, and a tail like a bottle brush
    data: D => ({ ...D, eyeMap: 'saucer', eye: [D.eye[0], D.eye[1] - .5] }),
    pose: p => ({ dy: p.dy + ((p.tick || 0) % 3 ? 0 : -1), tail: p.tail + wave(p.tick || 0, 1.9) * .05 }),
    tail: k => { const { out, tube, p, g } = k, [x, y] = tailRoot(k), w = p.tail; k.tailLine = [[x + 2, y, 4.6], [x - 9, y - 2 - w * 4, 8], [x - 17, y - 16 - w * 6, 10.5], [x - 18 + w * 10, y - 33 - w * 6, 10], [x - 12 + w * 24, y - 47 - w * 2, 7], [x - 8 + w * 30, y - 55, 1.2]]; out.stamp(tube(k.tailLine, { hatch: 0, fur: 5.5, mark: (X, Y, v, t) => t > .9 || (t * 9) % 1 > .74 ? 1 : v }), g.tailCoat || g.coat); },
    paint: k => { if (k.tick % 9 > 4) return; const c = k.hex('#fff6dc'); loop(4, i => { const [x, y] = k.b(-44 - (i % 2) * 7 - (k.tick % 9) * 2, -14 - i * 9); loop(9 + (i % 3) * 4, q => k.put(k.zx(x) - q, k.zy(y), c)); }); }, // speed lines, standing still
  } },
  { id: 'chem', mutation: 'stinger', part: 'tail', animals: ['skunk'], name: 'Chemical Weapon', look: { // the plume and the sting in one
    tail: k => sting(k, { ramp: k.g.tailCoat || k.g.coat, fat: 1.75, fur: 3.2, mark: (X, Y, v, t, n) => n < -.05 && n > -.75 ? 5 : Math.min(v, 2) }),
    paint: k => { const { tip } = k.memo; if (!tip) return; const X = k.zx(tip[0]), Y = k.zy(tip[1]), C = ['#c4f76c', '#74d84e', '#33a04c'].map(k.hex); loop(5, i => { const t = (k.tick * .022 + i / 5) % 1, r = 1.5 + t * 6, cx = X + 3 + Math.sin(t * 7 + i * 2) * 6 + t * 10, cy = Y - t * 34; for (let v = -r; v <= r; v++) for (let u = -r; u <= r; u++) { const d = Math.hypot(u, v); if (d < r && (Math.round(cx + u) + Math.round(cy + v) * 2) % (t < .45 ? 2 : t < .75 ? 3 : 5) === 0) k.put(cx + u, cy + v, C[d < r * .5 ? 0 : t > .6 ? 2 : 1]); } }); const t = (k.tick * .05) % 1; loop(2, q => k.put(X, Y + t * t * 26 + q, C[0])); },
  } },
  { id: 'brick', mutation: 'club', part: 'tail', animals: ['wombat'], name: 'Brick Shithouse', look: { // wombats really do make cubes
    tail: k => {
      const { out, tube, poly, blank, p, g, B } = k, [x, y] = tailRoot(k), w = p.tail, e = [x - 19 + w * 8, y + 4 - w * 34]; k.tailLine = [[x + 4, y, 6], [x - 8, y + 5 - w * 9, 5], [...e, 4.4]]; out.stamp(tube(k.tailLine, { hatch: 0, fur: 1.6 }), g.tailCoat || g.coat);
      const turn = w * .7, c = Math.cos(turn), s = Math.sin(turn), at = (u, v) => [e[0] - 2 + u * c - v * s, Math.min(GY - 1, e[1] + u * s + v * c)];
      const cube = (u, v, a) => { const f = P => P.map(([i, j]) => at(u + i * a, v + j * a)); out.stamp(poly(poly(poly(blank(), f([[-.5, -.5], [.5, -.5], [.5, .5], [-.5, .5]]), 3), f([[-.5, -.5], [.5, -.5], [.76, -.78], [-.24, -.78]]), 5), f([[.5, -.5], [.76, -.78], [.76, .22], [.5, .5]]), 1), 'brick'); for (const [i, j] of [[-.25, -.2], [.15, .1], [-.1, .3], [.3, -.3]]) out.stamp(poly(blank(), f(disc(i, j, .07, 6)), 2), 'brick', { line: false }); };
      cube(-13, 7, 11.5); cube(-.5, 7, 11.5); cube(-14, -5, 11.5); cube(-1.5, -5, 11.5); cube(-8, -17, 11.5); k.memo.pile = at(-6, -26);
    },
    paint: k => { const [x, y] = k.memo.pile || [0, 0], X = k.zx(x), Y = k.zy(y), ink = k.hex('#15121c'), wing = k.hex('#e8f0ff'); loop(3, i => { const a = k.tick * (.21 + i * .05) + i * 2.1, u = X + Math.cos(a) * (9 + i * 4), v = Y + Math.sin(a * 1.7) * 6 + i * 4; k.put(u, v, ink); k.put(u + 1, v, ink); k.put(u + (k.tick % 2), v - 1, wing); }); }, // it has flies
  } },
  { id: 'vac', mutation: 'hound', part: 'head', animals: ['elephant'], name: 'Shop Vac', look: { // the trunk hoovers the scent straight off the floor
    ear: undefined,
    data: D => ({ ...D, trunk: [[13, 8, 7.8], [22, 16, 7.4], [27, 31, 7], [25, 47, 6.6], [30, 61, 6.4]] }),
    head: ({ out, poly, blank, h, D, p, g, memo }) => { const u = Math.min(1, p.jaw * 1.6), [x, y] = D.trunk.at(-1), e = h([x + 25.6 * u, y - 51.2 * u]), low = Math.min(e[1], GY - 13 / 1); memo.vac = u > .2 ? null : [e[0], low + 11]; const c = Math.cos(1.5 * u), s = -Math.sin(1.5 * u), f = P => P.map(([a, b]) => [e[0] + a * c - b * s, low + a * s + b * c]); out.stamp(poly(poly(poly(blank(), f([[-6, -3], [6, -3], [8, 2], [17, 8], [17, 12], [-14, 12], [-14, 8], [-8, 2]]), 2), f([[-6, -3], [6, -3], [8, 2], [16, 7], [-13, 7], [-8, 2]]), 3), f([[-13, 10], [16, 10], [16, 12], [-13, 12]]), 0), g.headCoat || g.coat); out.stamp(poly(blank(), f([[-4, -1], [1, -1], [-1, 4], [-8, 6]]), 5), g.headCoat || g.coat, { line: false }); }, // the nozzle
    paint: ({ memo, put, zx, zy, hex, tick }) => { if (!memo.vac) return; const [x, y] = memo.vac, X = zx(x), Y = Math.min(GY + OY - 2, zy(y)); loop(22, i => { const t = (tick * .05 + chance(i)) % 1, side = i % 4 ? 1 : -1, far = 62 * (1 - t) ** 1.5, u = X + side * (20 + far) * (1 - t * .3), v = Y - Math.abs(Math.sin(t * 6 + i)) * 9 * (1 - t) - (i % 3), c = hex(['#fff3c0', '#e8b8f0', '#b8f0c0', '#8a6a48'][i % 4]); loop(2 + (i % 3) + Math.round(t * 5), q => put(u + side * q, v, c)); }); },
  } },
  { id: 'bed', mutation: 'trigger', part: 'body', animals: ['muskox'], name: 'Bed Head', look: { // every hair it owns, straight out
    genes: g => ({ ...g, drape: undefined }),
    behind: k => puff(k, [[.95, 25, 120, 0], [.9, 21, 110, 1]]),
    over: k => puff(k, [[.7, 17, 96, 1], [.45, 15, 70, 2], [.2, 13, 44, 3]]),
    limb: undefined,
    nape: k => { const { h, out, poly, blank, g, tick } = k; for (const [r, long, n, tone] of [[13, 19, 60, 1], [9, 15, 40, 2]]) { const T = blank(); loop(n, i => { const q = i * 7 % n, a = 1.5 + q / n * 3.5, c = Math.cos(a), s = Math.sin(a), len = r + long * (.75 + chance(q) * .5) + wave(tick, 1.6, q) * .8, P = [[-4 + c * r - s * 1.5, -2 + s * r + c * 1.5], [-4 + c * len, -2 + s * len], [-4 + c * r + s * 1.5, -2 + s * r - c * 1.5]].map(h).map(([x, y]) => [x, Math.min(y, GY - 4)]); poly(T, P, tone + (q % 3 === 0 ? 1 : 0)); }); out.stamp(T, g.coat, { line: false }); } },
    paint: k => { const C = ['#ffe04a', '#ffffff', '#f0b014'].map(k.hex), { b, B } = k; loop(7, i => { const t = k.tick + i * 5; if (t % 8 > 2) return; const a = chance(Math.floor(t / 8) + i * 3) * Math.PI * 1.7 + Math.PI * .95, [x, y] = b(B.mid[0] + Math.cos(a) * 58, B.mid[1] + Math.sin(a) * 41); let X = k.zx(x), Y = k.zy(y); loop(4, q => loop(3, w => { X += q % 2 ? 1 : -.4; Y += q % 2 ? -.4 : 1.2; k.put(X, Y, C[t % 3]); k.put(X + 1, Y, C[(t + 1) % 3]); })); }); }, // static
  } },
  { id: 'teddy', mutation: 'ragdoll', part: 'head', animals: ['bear'], name: 'Teddy', look: { // jointed, stitched and stuffed
    data: D => ({ ...D, wrinkles: undefined, tucked: 1, nose: undefined, ...{ nose: [[21, -8], [29, -7], [29, -2], [25, 1], [21, -3]] } }),
    genes: g => ({ ...g, coat: 'plush', headCoat: 'plush', face: undefined, neck: g.neck && 'plush', pawCoat: 'plush', legCoat: undefined }),
    over: k => { const l = k.limbs.find(l => !l.front && !l.far); button(k, l.top[0] + 1, l.top[1] + 5, 5.4); },
    nape: k => { const l = k.limbs.find(l => l.front && !l.far), { h, out, tube } = k; for (const [dx, dy, r] of [[-6, -9, 3.4], [-2, -12, 3.8], [3, -10, 3.2]]) out.stamp(tube([[l.top[0] + dx, l.top[1] + dy, r], [l.top[0] + dx + 1, l.top[1] + dy, r]], { hatch: 0, fur: 1 }), 'cream'); button(k, l.top[0] + 1, l.top[1] + 3, 5.4); stitches(k, h([-13, -11]), h([-11, 10]), 6, 2.6); }, // stuffing coming out over the shoulder
    head: k => { const { h, D } = k, [x, y] = h([D.eye[0] - .5, D.eye[1] + .5]); button(k, x, y, 4.6, 'wet'); stitches(k, h([25, 1]), h([25, 6]), 2, 1.4); stitches(k, h([24, 5]), h([13, 6.5]), 4, 1.8); k.memo.sewn = [x, y]; },
    paint: ({ memo: { sewn: [x, y] }, put, zx, zy, hex }) => { const X = Math.round(zx(x)), Y = Math.round(zy(y)), ink = hex('#2a2433'), mid = hex('#0a0810'), lit = hex('#8a8298'), thread = hex('#ff9a98'), R = 6; for (let v = -R; v <= R; v++) for (let u = -R; u <= R; u++) { const d = Math.hypot(u, v); if (d <= R) put(X + u, Y + v, d > R - 1 ? mid : d > R - 2.2 && u + v < -2 ? lit : ink); } loop(5, i => { put(X - 2 + i, Y - 2 + i, thread); put(X - 2 + i, Y + 2 - i, thread); }); }, // the button covers the eye it replaces
  } },
];
// Locks standing straight out from the body, all the way round; each row is a share of the way from the spine to the skin.
function puff({ out, poly, blank, b, B, g, tick }, rows) {
  const at = a => { const c = Math.cos(a), s = Math.sin(a), [hx, hy, hr] = B.hip, [cx, cy, cr] = B.chest, u = (c + 1) / 2; return [hx + (cx - hx) * u, hy + (cy - hy) * u, hr + (cr - hr) * u, c, s]; };
  for (const [deep, long, n, tone] of rows) { const T = blank(); loop(n, i => { const q = i * 7 % n, a = q / n * Math.PI * 2 + deep * 3, [x, y, r, c, s] = at(a), e = r * deep, len = long * (.75 + chance(q + n) * .5) * (s > .5 ? .8 : 1) + wave(tick, 1.6, q) * .8, w = 1.5, P = [[x + c * e - s * w, y + s * e + c * w], [x + c * (e + len), y + s * (e + len)], [x + c * e + s * w, y + s * e - c * w]].map(([X, Y]) => { const v = b(X, Y); return [v[0], Math.min(v[1], GY - 4)]; }); poly(T, P, Math.min(5, tone + (q % 3 === 0 ? 1 : 0))); }); out.stamp(T, g.coat, { line: false }); }
}
