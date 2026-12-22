// Third art test: everything on one 480x270 grid.
import { draw, SPEC, W, H, GX, GY } from './beast.js';
import { tells, acts, HURT, IDLE } from './moves.js';
import { text, width } from './type.js';
import bg from './backdrop.js';
const SW = 480, SH = 270, FLOOR = 214, PANEL = 104, INK = '#1a1430', CREAM = '#f3e6cb', PLUM = '#2b1d3f', GOLD = '#ffd268', NIGHT = '#241a3a';
const cv = document.getElementById('game'), g = cv.getContext('2d'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const rect = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
const shape = (c, pts, x = 0, y = 0) => { g.fillStyle = c; const ys = pts.map(p => p[1]); for (let j = Math.floor(Math.min(...ys)); j <= Math.max(...ys); j++) { const X = [], m = j + .5; pts.forEach((a, i) => { const b = pts[(i + 1) % pts.length]; if ((a[1] <= m) !== (b[1] <= m)) X.push(a[0] + (m - a[1]) / (b[1] - a[1]) * (b[0] - a[0])); }); X.sort((a, b) => a - b); for (let k = 0; k + 1 < X.length; k += 2) { const l = Math.ceil(X[k] - .5), r = Math.floor(X[k + 1] - .5); if (r >= l) g.fillRect(Math.round(x) + l, Math.round(y) + j, r - l + 1, 1); } } };
const line = (x0, y0, x1, y1, c, w = 1) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1) | 0; for (let k = 0; k <= n; k++) rect(x0 + (x1 - x0) * k / n - (w >> 1), y0 + (y1 - y0) * k / n - (w >> 1), w, w, c); };

// ---------- moves: colour and symbol ----------
const COL = { bite: ['#7a2b22', '#d8622f', '#ffb45a'], claw: ['#5c1631', '#c22f4a', '#ff8f86'], kick: ['#5c1631', '#c22f4a', '#ff8f86'], body: ['#6d4a12', '#e0a92e', '#ffe98a'], cry: ['#3a2566', '#8052c4', '#d2aaff'], eye: ['#3a2566', '#8052c4', '#d2aaff'], special: ['#14503c', '#2f9c70', '#a6f0bd'], guard: ['#1c3d63', '#3a86b8', '#a5e3f0'] };
const ICON = {
  bite: ['###########', '###.###.###', '.##.###.##.', '.#...#...#.', '.#...#...#.', '...........', '...#...#...', '.#.#...#.#.', '.####.####.', '###########', '###########'],
  claw: ['...#...#..#', '..##..##.##', '..##..##.#.', '.##..##.##.', '.##..##.##.', '.#..##..#..', '##..##.##..', '##..#..##..', '#..##..#...', '#..#..##...', '...#..#....'],
  kick: ['..###.###..', '.####.####.', '.####.####.', '#####.#####', '#####.#####', '#####.#####', '#####.#####', '####...####', '####...####', '.###...###.', '...........'],
  body: ['.....#.....', '.#...#...#.', '..#.###.#..', '...#####...', '..#######..', '###########', '..#######..', '...#####...', '..#.###.#..', '.#...#...#.', '.....#.....'],
  cry: ['.......#...', '...#....#..', '..##.#..#..', '####..#..#.', '####..#..#.', '####..#..#.', '####..#..#.', '####..#..#.', '..##.#..#..', '...#....#..', '.......#...'],
  eye: ['...........', '##.........', '.####......', '..#######..', '.#..###..#.', '#..#####..#', '.#..###..#.', '..#.....#..', '...#####...', '...........', '...........'],
  special: ['.....#.....', '.....#.....', '....###....', '....###....', '..#######..', '###########', '..#######..', '....###....', '....###....', '.....#.....', '.....#.....'],
  guard: ['###########', '#....#....#', '#....#....#', '#....#....#', '###########', '#....#....#', '#....#....#', '.#...#...#.', '..#..#..#..', '...#.#.#...', '....###....'],
};
const icon = (f, x, y, c) => { g.fillStyle = c; ICON[f].forEach((r, j) => [...r].forEach((v, i) => v === '#' && g.fillRect(x + i, y + j, 1, 1))); };

// ---------- actors ----------
const ORDER = ['wolf1', 'wolf6', 'grizzly', 'deer', 'deerbear', 'wolfdeer'], PARTS = ['head', 'body', 'legs', 'tail'], PID = { head: 5, body: 1, legs: 3, tail: 4 };
const STATS = ['health', 'attack', 'defense', 'speed', 'dodge', 'senses'];       // placeholder values
const mk = (id, x, flip) => load({ x, flip }, id), F = [mk('wolf1', 190, false), mk('grizzly', 384, true)];
function load(f, id) { const G = SPEC[id]; return Object.assign(f, { id, g: G, tell: tells(G), acts: acts(G), hp: 100, part: { head: 100, body: 100, legs: 100, tail: 100 }, ch: G.moves.map((m, i) => 2 + (i * 2) % 3), act: null, i: 0, t: 0, off: 0, hurt: 0, hit: 0, shove: 0, guard: 0, next: null }); }
const cache = new Map();
function sprite(id, pose, flip) {
  const mir = flip !== !!pose.turn, k = id + mir + JSON.stringify(pose); let c = cache.get(k); if (c) return c;
  const d = draw(id, pose, mir), a = document.createElement('canvas'); a.width = W; a.height = H; const x = a.getContext('2d'); x.putImageData(new ImageData(d.px, W, H), 0, 0); c = { a, part: d.part, eye: d.eye, mouth: d.mouth, mir };
  if (cache.size > 240) cache.delete(cache.keys().next().value); cache.set(k, c); return c;
}
function look(f) {
  if (f.act) return f.act[f.i][1]; if (f.hurt > 0) return HURT;
  const n = (tick / 24 | 0) % 4; if (f.next == null) return IDLE[n]; const i = { dy: n % 3 ? 1 : 0, hy: n > 1 ? 1 : 0 };
  const m = f.g.moves[f.next][0], t = f.tell[m]; return { ...t, dy: (t.dy || 0) + (i.dy || 0), hy: (t.hy || 0) + (i.hy || 0), ...(m === 'kick' && (tick / 14 | 0) % 3 === 0 ? { nH: [-3, 0, 'l', .3] } : {}), ...(m === 'claw' && (tick / 16 | 0) % 3 === 0 ? { nF: [7, t.nF[1] + 4, 'l', .2] } : {}) };
}
const place = f => Math.round(f.x + (f.off - f.shove) * (f.flip ? -1 : 1));
const at = (f, s, [x, y]) => [place(f) + (s.mir ? GX - 1 - x : x - GX), FLOOR - GY + y];
const put = (s, X) => { g.save(); if (s.mir) { g.translate(X + GX, FLOOR - GY); g.scale(-1, 1); } else g.translate(X - GX, FLOOR - GY); g.drawImage(s.a, 0, 0); g.restore(); };
function paint(f) {
  const s = f.s = sprite(f.id, look(f), f.flip), X = f.X = place(f), d = f.flip ? -1 : 1;
  for (let k = -5; k <= 5; k++) { const w = 60 * Math.sqrt(1 - (k / 5.6) ** 2) | 0; g.fillStyle = 'rgba(38,22,52,.42)'; g.fillRect(X - w, FLOOR + k, w * 2, 1); }
  f.gone = !calm && f.hit && f.hurt > 4 && f.hurt < 17 && f.hurt % 6 < 2; if (f.gone) return;       // solid through the freeze, then a brief flicker
  if (f.act?.[f.i][3]?.trail && !calm) for (let k = 0; k < 7; k++) { const y = FLOOR - 14 - k * 11, w = 16 + (k * 13 + tick * 5) % 26; rect(X - d * 66 - (d > 0 ? w : 0), y, w, k % 3 ? 1 : 2, k % 2 ? '#fff3cf' : '#ffd9a0'); }
  put(s, X);
}

// ---------- effects: few, big, chunky ----------
let fx = [], shake = 0, dim = 0, log = '', tick = 0;
const add = (k, x, y, l, o = {}) => fx.push({ k, x, y, l, m: l, ...o });
const spark = (x, y, c, n, d) => { for (let i = 0; i < n; i++) { const a = -1.57 + d * .9 + (Math.random() - .5) * 2.6, s = 1 + Math.random() * 2.6; add('dot', x, y, 14 + Math.random() * 14 | 0, { vx: Math.cos(a) * s, vy: Math.sin(a) * s, c: c[1 + (i & 1)], s: 1 + (i % 3 > 0) }); } };
const dust = (x, n = 7) => { for (let i = 0; i < n; i++) add('dust', x + (Math.random() - .5) * 60, FLOOR + 3 - Math.random() * 3, 16 + Math.random() * 14 | 0, { vx: (Math.random() - .5) * 1.4, r: 3 + Math.random() * 4 }); };
const burst = (x, y, r, n, c, spin = 0) => shape(c, Array.from({ length: n * 2 }, (_, i) => { const a = i / n * Math.PI + spin, q = i % 2 ? r * .46 : r * (i % 4 ? .8 : 1); return [Math.cos(a) * q, Math.sin(a) * q]; }), x, y);
const DRAW = {
  dot(e) { rect(e.x, e.y, e.s, e.s, e.c); e.x += e.vx; e.y += e.vy; e.vy += .12; },
  dust(e) { const r = Math.ceil(e.r * Math.min(1, e.l / e.m * 1.6)); for (let y = -r; y <= r; y++) { const w = Math.sqrt(r * r - y * y) * 1.3 | 0; rect(e.x - w, e.y + y * .8, w * 2, 1, y < 0 ? '#ecd79c' : '#bfa56c'); } e.x += e.vx; e.y -= .15; },
  num(e) { text(g, e.v, e.x, e.y - Math.min(9, e.m - e.l), '#fff6d8', { size: 2, align: 'mid', edge: INK }); },
  jaws(e) { const t = e.m - e.l, o = t < 3 ? 15 - t * 5 : 0; for (const [i, h] of [[-2, 10], [-1, 14], [0, 8], [1, 8], [2, 14], [3, 10]]) { const x = e.x + (i * 8 - 4) * e.d; for (const [c, k] of [[INK, 1.5], ['#fffaea', 0]]) { shape(c, [[-4 - k, -k], [4 + k, -k], [0, h + k * 1.6]], x, e.y - 14 - o); shape(c, [[-4 - k, k], [4 + k, k], [0, -h - k * 1.6]], x + 4 * e.d, e.y + 14 + o); } } },
  claws(e) { const t = (e.m - e.l) / e.m, a = Math.max(0, t * 2.4 - 1), b = Math.min(1, .5 + t * 3); for (const [c, w] of [['#5c1631', 7], ['#ff8f86', 5], ['#fff8ee', 2]]) for (let q = 0; q < e.n; q++) for (let i = 0; i <= 50; i++) { const k = i / 50; if (k < a || k > b) continue; const r = Math.max(1, Math.round(Math.sin(k * Math.PI) * w)); rect(e.x + (q * 12 - e.n * 6 + 8 + k * 30 - Math.sin(k * 3.1) * 10) * e.d - r / 2, e.y - 34 + q * 3 + k * 66, r, 2, c); } },
  burst(e) { const t = e.m - e.l, r = [15, 28, 34, 34, 31, 26, 20, 13, 7][Math.min(8, t >> 1)] * (e.s || 1), n = 9; burst(e.x, e.y, r + 3, n, INK, .2); burst(e.x, e.y, r, n, e.c[1], .2); burst(e.x, e.y, r * .74, n, e.c[2], .2); burst(e.x, e.y, r * .42, n, '#fffaea', .2); },
  dash(e) { const t = e.m - e.l; for (const [a, l] of [[-.7, 24], [-.25, 32], [.2, 32], [.65, 24]]) { const q = 24 + t * 3, c = Math.cos(a) * e.d, s = Math.sin(a), k = Math.max(3, l - t * 2); line(e.x + c * q, e.y + s * q, e.x + c * (q + k), e.y + s * (q + k), INK, 4); line(e.x + c * q, e.y + s * q, e.x + c * (q + k), e.y + s * (q + k), '#fffaea', 2); } },
  // howl: tall hoops sent up and out. roar: heavy jagged wedges straight at the target
  hoop(e) {
    if (e.l > e.m) return; const t = (e.m - e.l) / e.m, r = 12 + t * 150, th = (e.jag ? 17 : 9) * (1 - t * .45), arc = e.jag ? 1.05 : 1.5;
    for (const [c, w] of [[INK, th + 3], [e.c[1], th], [e.c[2], th * .62], ['#fffaea', th * .26]]) { const A = [], B = [], n = 20; for (let i = 0; i <= n; i++) { const u = i / n - .5, q = w * Math.cos(u * 3) / 2, a = e.a + u * arc, p = k => [Math.cos(a) * (r + k) * e.d, Math.sin(a) * (r + k)]; A.push(p(q)); B.unshift(p(-q)); } shape(c, [...A, ...B], e.x, e.y); }
  },
  // glare: a beam of cold light from the eye, then the target locks up
  glare(e) { const t = e.m - e.l, k = Math.min(1, t / 5), h = t < 14 ? 15 : Math.max(0, 15 - (t - 14) * 2), x1 = e.x + (e.tx - e.x) * k, y1 = e.y + (e.ty - e.y) * k; if (h > 0) for (const [c, q] of [['#3a2566', 1], ['#8052c4', .74], ['#d2aaff', .42], ['#fffaea', .16]]) shape(c, [[e.x, e.y - 2 * q], [x1, y1 - h * q], [x1, y1 + h * q], [e.x, e.y + 2 * q]]); const r = t < 5 ? t * 4 : Math.max(0, 20 - (t - 5)); shape('#d2aaff', [[-r, 0], [0, -2], [r, 0], [0, 2]], e.x, e.y); shape('#fffaea', [[0, -r * .8], [2, 0], [0, r * .8], [-2, 0]], e.x, e.y); rect(e.x - 2, e.y - 2, 4, 4, '#fff'); },
  shield(e) { const t = (e.m - e.l) / e.m, k = t < .12 ? .6 + t * 3.3 : 1; if (e.l < 6 && e.l % 2) return; const P = [[-19, -26], [0, -32], [19, -26], [17, 6], [0, 26], [-17, 6]].map(([a, b]) => [a * k, b * k]), z = q => P.map(([a, b]) => [a * q, b * q]); shape(INK, z(1.12), e.x, e.y); shape('#a5e3f0', P, e.x, e.y); shape('#3a86b8', z(.8), e.x, e.y); shape('#63b3d6', [P[0], P[1], [0, 26 * k], P[5]].map(([a, b]) => [a * .8, b * .8]), e.x, e.y); const s = t * 60 - 20; for (let j = -18; j < 16; j++) if (Math.abs(s - j) < 14) rect(e.x - 7 + (s - j) / 2, e.y + j, 4, 1, '#f2ffff'); },
};

// ---------- the turn ----------
let turn = 0, sel = 0, aim = 'body', peek = null, wait = 0, chart = false;
const say = { bite: 'bites', claw: 'claws', kick: 'kicks', slam: 'slams', howl: 'howls', roar: 'roars', glare: 'glares', maul: 'mauls', antlers: 'gores', guard: 'guards' };
function choose(f) { let j, n = 0; do j = Math.random() * f.g.moves.length | 0; while (n++ < 4 && f.ch[j] < 2); f.next = j; }
function start(i, j) { const f = F[i], m = f.g.moves[j]; f.power = f.ch[j]; f.ch = f.ch.map((c, k) => k === j ? 1 : Math.min(6, c + 1)); f.next = null; f.guard = 0; f.act = f.acts[m[0]]; f.move = m; f.i = f.t = f.from = 0; f.aim = i ? PARTS[Math.random() * 4 | 0] : aim; turn = 2; log = `${f.g.name} ${say[m[0]]}`; }
function event(i) {
  const f = F[i], e = F[1 - i], d = f.flip ? -1 : 1, [, pose, off, x] = f.act[f.i], m = f.move, c = COL[m[1]]; if (!x) return;
  f.off = off; const s = sprite(f.id, pose, f.flip);
  if (x.cast) {
    if (m[0] === 'guard') { f.guard = 1; add('shield', f.x + 62 * d, FLOOR - 40, 30); }
    else if (m[0] === 'glare') { dim = 24; const [ex, ey] = at(f, s, s.eye), y = FLOOR - e.g.top * .6; add('glare', ex, ey, 26, { tx: e.x - 40 * d, ty: y }); e.hurt = 22; e.hit = 0; }
    else { const [mx, my] = at(f, s, s.mouth), roar = m[0] === 'roar'; for (let k = 0; k < 3; k++) add('hoop', mx, my, 24 + k * 7, { m: 24, d, a: roar ? .08 : -.6, c, jag: roar }); shake = roar && !calm ? 22 : 0; e.hurt = roar ? 24 : 0; e.hit = 0; }
  }
  if (x.hit) {
    const X = e.x - (m[0] === 'slam' ? 34 : 48) * d, Y = FLOOR - e.g.top * (m[0] === 'bite' ? .62 : .5);
    if (m[0] === 'bite') add('jaws', X, Y, 10, { d }); else if (m[1] === 'claw' || m[0] === 'maul') add('claws', X, Y, 15, { d, n: f.g.paw === 'bear' ? 4 : 3 }); else { add('burst', X, Y, 16, { c, s: m[0] === 'slam' ? 1.2 : 1 }); if (m[0] === 'kick') add('dash', X, Y, 10, { d }); }
    let v = Math.max(1, Math.round(m[2] * (.6 + .12 * f.power) * x.hit)); if (e.guard) { v = Math.max(1, Math.round(v / 4)); add('shield', e.x - 62 * d, FLOOR - 40, 18); }
    const p = f.aim; e.part[p] = Math.max(0, e.part[p] - Math.round(v * 1.4)); e.hp = Math.max(0, e.hp - v); e.hurt = 24; e.hit = 1; e.shove = e.guard ? 2 : x.shove ? 12 : 6; shake = calm ? 0 : e.guard ? 1 : x.shake || 0; spark(X, Y, e.guard ? COL.guard : c, e.guard ? 6 : 12, d); add('num', e.x + 34 * d, FLOOR - e.g.top - 14, 40, { v }); peek = i ? null : p; log = `${f.g.name} ${say[m[0]]} for ${v}`;
  }
  if (x.shove && !x.hit) { e.shove = 13; e.hurt = Math.max(e.hurt, 10); } if (x.trail || x.shove) dust(place(f), 6);
}
function play(j) { if (turn !== 0 || chart || !F[0].g.moves[j]) return; sel = j; peek = null; start(0, j); sync(); }
function step() {
  tick++; if (chart) return; if (shake) shake--; if (dim) dim--; fx.forEach(e => e.l--); fx = fx.filter(e => e.l > 0);
  F.forEach((f, i) => {
    if (f.hurt > 0) f.hurt--; if (f.shove > 0) f.shove = f.hurt > 12 ? f.shove : Math.max(0, f.shove - 1); if (!f.act) return;
    const a = f.act[f.i]; f.t++; f.off = f.from + (a[2] - f.from) * Math.min(1, f.t / Math.min(a[0], 6));
    if (f.t >= a[0]) { f.from = a[2]; f.t = 0; f.i++; if (f.i >= f.act.length) { f.act = null; f.off = 0; wait = 22; turn = i ? 3 : 1; peek = null; } else { if (f.act[f.i][3]?.hit) f.from = f.act[f.i][2]; event(i); } }
  });
  if (wait && !--wait) { if (F.some(f => f.hp <= 0)) { F.forEach(f => load(f, f.id)); choose(F[1]); turn = 0; log = ''; } else if (turn === 1) start(1, F[1].next); else { choose(F[1]); turn = 0; } sync(); }
}

// ---------- drawing ----------
const barCol = v => v > 50 ? ['#3fa66a', '#8fdc8a'] : v > 25 ? ['#d8932f', '#ffd268'] : ['#b52f45', '#f27a72'];
function bar(x, y, w, h, v) { rect(x - 1, y - 1, w + 2, h + 2, INK); rect(x, y, w, h, '#4b3a63'); const c = barCol(v); rect(x, y, w * v / 100, h, c[0]); rect(x, y, w * v / 100, 1, c[1]); }
const PW = 104, plateX = f => f.x - 52, plateY = () => 20;
const hex = (r, sy = 1) => STATS.map((_, i) => [Math.sin(i * Math.PI / 3) * r, -Math.cos(i * Math.PI / 3) * r * sy]);
function plate(f) {
  const x = plateX(f), y = plateY(f), hot = hover === 'plate' + F.indexOf(f); rect(x - 1, y - 1, PW + 2, 24, INK); rect(x, y, PW, 22, hot ? '#fffaea' : CREAM); rect(x, y + 21, PW, 1, '#c9ab86');
  text(g, f.g.name, x + 4, y + 3, PLUM); for (let k = 0; k < 6; k++) rect(x + 53 + k * 5, y + 5, 4, 5, k < f.g.lv ? '#c9822c' : '#d9c7a6');
  shape(PLUM, hex(7), x + 94, y + 8); shape(hot ? GOLD : CREAM, hex(5.4), x + 94, y + 8); shape('#c22f4a', hex(5).map(([a, b], i) => [a * [.9, .5, .8, .6, .9, .4][i], b * [.9, .5, .8, .6, .9, .4][i]]), x + 94, y + 8);
  bar(x + 4, y + 15, 84, 4, f.hp);
}
function spot(f, p) {      // outline one body part and float its small bar over it
  const s = f.s; if (!s || f.gone) return; s.edge ||= {}; let e = s.edge[p]; if (!e) { e = s.edge[p] = { px: [], x0: W, x1: 0, y0: H }; for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const i = y * W + x; if (s.part[i] !== PID[p]) continue; if (x < e.x0) e.x0 = x; if (x > e.x1) e.x1 = x; if (y < e.y0) e.y0 = y; if ([1, -1, W, -W].some(d => s.part[i + d] !== PID[p])) e.px.push([x, y]); } }
  if (!e.px.length) return; g.fillStyle = tick % 40 < 26 ? '#fff0a8' : '#ffc23d'; for (const q of e.px) { const [x, y] = at(f, s, q); g.fillRect(x, y, 1, 1); }
  let [cx, cy] = at(f, s, [(e.x0 + e.x1) / 2, e.y0]); cy = Math.max(plateY(f) + 27, cy - 7); cx = Math.max(PANEL + 20, Math.min(SW - 20, cx)); if (p === 'legs') cy = FLOOR + 7; bar(cx - 15, cy, 30, 3, f.part[p]);
}
const chips = PARTS.map((p, i) => ({ p, x: 296 + i * 45, y: 251, w: 42, h: 15 })), swaps = F.map(f => ({ x: f.x - 34, y: 228, w: 68, h: 15 }));
let hover = '';
function arrows(i) { const { x, y, w, h } = swaps[i], off = turn !== 0; for (const [k, X] of [[0, x], [1, x + w - 16]]) { rect(X, y, 16, h, INK); rect(X + 1, y + 1, 14, h - 2, off ? '#4a3a63' : hover === `swap${i}${k}` ? GOLD : CREAM); shape(off ? '#8c7aa6' : PLUM, k ? [[5, 3], [11, 7.5], [5, 12]] : [[11, 3], [5, 7.5], [11, 12]], X, y); } rect(x + 15, y, w - 30, h, INK); text(g, 'swap', x + w / 2, y + 3, off ? '#8c7aa6' : CREAM, { align: 'mid' }); }
function panel() {
  rect(0, 14, PANEL, SH - 14, NIGHT); rect(PANEL - 1, 14, 1, SH - 14, INK); const f = F[0], h = 38;
  f.g.moves.forEach((m, j) => { const y = 20 + j * 41, c = COL[m[1]], off = turn !== 0, on = sel === j && !off, ch = f.ch[j];
    rect(5, y, 93, h, INK); rect(6, y + 1, 91, h - 2, on ? CREAM : '#3a2b56'); rect(7, y + 2, 25, h - 4, off ? '#4a3a63' : c[1]); rect(7, y + 2, 25, 2, off ? '#5a4875' : c[2]); rect(7, y + h - 4, 25, 2, off ? '#3f3158' : c[0]);
    icon(m[1], 14, y + 13, off ? '#8c7aa6' : '#fffaea'); text(g, m[0], 37, y + 7, off ? '#8c7aa6' : on ? PLUM : CREAM); if (m[2]) text(g, Math.round(m[2] * (.6 + .12 * ch)), 93, y + 7, off ? '#8c7aa6' : on ? c[0] : c[2], { align: 'right' });
    for (let k = 0; k < 6; k++) { const x = 37 + k * 9, full = k < ch; rect(x, y + 23, 8, 6, INK); rect(x + 1, y + 24, 6, 4, full ? off ? '#7a6892' : c[1] : on ? '#d5c3a0' : '#2b1f42'); if (full && !off) rect(x + 1, y + 24, 6, 1, c[2]); } });
}
const CX = 288, CY = 142, CR = 62, two = ['#ffb52e', '#e0405c'], closeBox = { x: 393, y: 30, w: 18, h: 16 };
function drawChart() {
  g.globalAlpha = .62; rect(0, 0, SW, SH, '#150d28'); g.globalAlpha = 1; rect(164, 26, 252, 218, INK); rect(165, 27, 250, 216, CREAM); rect(165, 241, 250, 2, '#c9ab86');
  F.forEach((f, i) => { const x = 175 + i * 100; rect(x, 33, 9, 9, INK); rect(x + 1, 34, 7, 7, two[i]); text(g, f.g.name, x + 13, 34, PLUM); });
  const { x, y, w, h } = closeBox; rect(x, y, w, h, INK); rect(x + 1, y + 1, w - 2, h - 2, hover === 'close' ? GOLD : '#d9c7a6'); line(x + 5, y + 4, x + 12, y + 11, PLUM, 2); line(x + 12, y + 4, x + 5, y + 11, PLUM, 2);
  for (const k of [1, .75, .5, .25]) { const P = hex(CR * k); if (k === 1) shape('#e4d2ae', P, CX, CY); P.forEach((a, i) => { const b = P[(i + 1) % 6]; line(CX + a[0], CY + a[1], CX + b[0], CY + b[1], k === 1 ? '#8a6f86' : '#cdb693'); }); } hex(CR).forEach(p => line(CX, CY, CX + p[0], CY + p[1], '#cdb693'));
  F.forEach((f, i) => { const P = hex(CR).map(([a, b], k) => [a * f.g.stat[STATS[k]] / 10, b * f.g.stat[STATS[k]] / 10]); g.globalAlpha = .38; shape(two[i], P, CX, CY); g.globalAlpha = 1; P.forEach((a, k) => { const b = P[(k + 1) % 6]; line(CX + a[0], CY + a[1], CX + b[0], CY + b[1], i ? '#a81f3f' : '#b96a00', 2); }); P.forEach(a => { rect(CX + a[0] - 2, CY + a[1] - 2, 5, 5, INK); rect(CX + a[0] - 1, CY + a[1] - 1, 3, 3, two[i]); }); });
  STATS.forEach((n, i) => { const [a, b] = hex(CR + 14)[i], side = i === 0 || i === 3 ? 'mid' : i < 3 ? 'left' : 'right', X = CX + a + (side === 'left' ? -5 : side === 'right' ? 5 : 0), Y = CY + b + (i === 0 ? -6 : i === 3 ? -7 : -7); text(g, n, X, Y, PLUM, { align: side }); const p = F[0].g.stat[n], q = F[1].g.stat[n], w = width(p) + 6 + width(q), L = side === 'mid' ? X - w / 2 : side === 'left' ? X : X - w; text(g, p, L, Y + 9, '#a35c00'); text(g, q, L + width(p) + 6, Y + 9, '#a81f3f'); });
}
function render() {
  g.imageSmoothingEnabled = false; g.save(); if (shake) g.translate((shake % 4 < 2 ? 1 : -1) * Math.min(3, 1 + shake / 3) | 0, shake % 3 - 1);
  g.drawImage(bg, 0, 0); if (dim) { g.globalAlpha = Math.min(.66, dim / 8); rect(0, 0, SW, SH, '#150d28'); g.globalAlpha = 1; }
  F.forEach(plate); const top = F[1].act ? 1 : 0; paint(F[1 - top]); paint(F[top]);
  if (!F[0].act && !F[1].act || peek && turn === 2) spot(F[1], peek || aim);
  fx.forEach(e => DRAW[e.k](e)); g.restore(); panel(); F.forEach((f, i) => arrows(i));
  chips.forEach(({ p, x, y, w, h }) => { const on = aim === p, v = F[1].part[p]; rect(x, y, w, h, INK); rect(x + 1, y + 1, w - 2, h - 2, on ? GOLD : '#3a2b56'); rect(x + 1, y + h - 3, (w - 2) * v / 100, 2, barCol(v)[0]); text(g, p, x + w / 2, y + 2, on ? PLUM : CREAM, { align: 'mid' }); });
  rect(0, 0, SW, 14, INK); text(g, 'dogwolfshittyboy', 6, 3, GOLD); text(g, 'savanna', 292, 3, '#b9a6c9', { align: 'mid' }); for (let k = 0; k < 4; k++) rect(446 + k * 8, k === 3 ? 3 : 5, k === 3 ? 7 : 5, k === 3 ? 7 : 5, k ? '#5d4a72' : GOLD);
  if (log) { const w = width(log) + 14; rect(114, 251, w, 15, INK); text(g, log, 121, 254, CREAM); }
  if (chart) drawChart();
}

// ---------- real buttons on top, for mouse, touch, keyboard and screen readers ----------
const stage = document.getElementById('stage'), box = (b, { x, y, w, h }) => b.style.cssText = `left:${x / 4.8}%;top:${y / 2.7}%;width:${w / 4.8}%;height:${h / 2.7}%`;
const make = (r, fn, cls, key) => { const b = document.createElement('button'); b.type = 'button'; b.className = cls; box(b, r); b.onclick = fn; if (key) { b.onpointerenter = b.onfocus = () => hover = key; b.onpointerleave = b.onblur = () => hover = ''; } stage.append(b); return b; };
const mv = [0, 1, 2, 3, 4, 5].map(j => { const b = make({ x: 5, y: 20 + j * 41, w: 93, h: 38 }, () => play(j), 'move'); b.onpointerenter = b.onfocus = () => sel = j; return b; });
const swap = (i, d) => { if (turn || chart) return; const f = F[i]; load(f, ORDER[(ORDER.indexOf(f.id) + d + ORDER.length) % ORDER.length]); if (i) choose(f); fx = []; log = ''; sel = 0; sync(); };
const plates = F.map((f, i) => make({ x: 0, y: 0, w: 1, h: 1 }, e => openChart(e.currentTarget), 'plate', 'plate' + i));
const sw = F.flatMap((f, i) => [0, 1].map(k => { const r = swaps[i]; return make({ x: k ? r.x + r.w - 16 : r.x, y: r.y, w: 16, h: r.h }, () => swap(i, k ? 1 : -1), 'swap', `swap${i}${k}`); }));
const chip = chips.map(c => { const b = make(c, () => { aim = c.p; sync(); }, 'part'); b.onpointerenter = b.onfocus = () => peek = turn ? peek : c.p; b.onpointerleave = b.onblur = () => peek = turn ? peek : null; return b; });
const foe = document.createElement('div'); foe.className = 'foe'; box(foe, { x: 300, y: 96, w: 176, h: 128 }); stage.append(foe);
const under = e => { const r = stage.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * SW, y = (e.clientY - r.top) / r.height * SH, f = F[1], s = f.s, X = s.mir ? GX - (x - f.X) : x - f.X + GX, Y = y - FLOOR + GY; let hit = null, d0 = 99; for (const p of PARTS) for (let q = 0; q < 24; q++) { const a = q * 2.4, R = q * .36, i = (Y + Math.sin(a) * R | 0) * W + (X + Math.cos(a) * R | 0), d = R + (p === 'tail' ? -3 : 0); if (s.part[i] === PID[p] && d < d0) { d0 = d; hit = p; } } return hit; };
foe.onpointermove = e => { if (!turn) { peek = under(e); foe.style.cursor = peek ? 'pointer' : 'default'; } }; foe.onpointerleave = () => peek = turn ? peek : null; foe.onclick = e => { const p = under(e); if (p && !turn) { aim = p; sync(); } };
const veil = document.createElement('div'); veil.className = 'veil'; veil.setAttribute('role', 'dialog'); veil.setAttribute('aria-modal', 'true'); veil.hidden = true; stage.append(veil); veil.onclick = e => e.target === veil && closeChart();
const shut = make(closeBox, () => closeChart(), 'close', 'close'); shut.setAttribute('aria-label', 'Close stats'); veil.append(shut); let from = null;
function openChart(b) { if (turn || chart) return; chart = true; from = b; veil.hidden = false; for (const c of stage.children) if (c !== veil) c.inert = true; veil.setAttribute('aria-label', 'Stats out of 10. ' + F.map((f, i) => `${i ? 'Enemy' : 'Your'} ${f.g.name}: ` + STATS.map(s => `${s} ${f.g.stat[s]}`).join(', ')).join('. ')); shut.focus(); hover = ''; }
function closeChart() { if (!chart) return; chart = false; veil.hidden = true; for (const c of stage.children) c.inert = false; from?.focus(); hover = ''; }
function sync() {
  mv.forEach((b, j) => { const m = F[0].g.moves[j]; b.hidden = !m; if (m) { b.setAttribute('aria-label', `${m[0]}, charge ${F[0].ch[j]} of 6`); b.setAttribute('aria-disabled', turn !== 0); } });
  chip.forEach((b, i) => { b.setAttribute('aria-label', `Aim at ${PARTS[i]}, ${F[1].part[PARTS[i]]}%`); b.setAttribute('aria-pressed', aim === PARTS[i]); });
  F.forEach((f, i) => { const who = i ? 'enemy' : 'your'; box(plates[i], { x: plateX(f) - 1, y: plateY(f) - 1, w: PW + 2, h: 24 }); plates[i].setAttribute('aria-label', `Stats: ${who} ${f.g.name}, level ${f.g.lv}, health ${f.hp}%`); [0, 1].forEach(k => sw[i * 2 + k].setAttribute('aria-label', `${k ? 'Next' : 'Previous'} ${i ? 'enemy' : 'player'} animal, now ${f.g.name} level ${f.g.lv}`)); });
}
addEventListener('keydown', e => { if (e.key === 'Escape') closeChart(); const k = +e.key; if (k >= 1 && k <= 6 && !e.metaKey && !e.ctrlKey && !e.altKey) play(k - 1); });
// Always a whole number of device pixels per art pixel, so every pixel stays the same size.
function size() { const d = devicePixelRatio || 1, n = Math.max(1, Math.floor(Math.min(innerWidth * d / SW, innerHeight * d / SH) + .001)); stage.style.width = SW * n / d + 'px'; stage.style.height = SH * n / d + 'px'; }
choose(F[1]); addEventListener('resize', size); sync(); size(); render();
let last = performance.now(), acc = 0; (function loop(now) { acc = Math.min(acc + (now - last || 0), 100); last = now; let n = 0; while (!window.HOLD && acc >= 1000 / 60) { step(); acc -= 1000 / 60; n++; } if (n) render(); requestAnimationFrame(loop); })(last);
window.TEST = { F, ORDER, play, step, render, sync, swap, set: (i, id) => { load(F[i], id); if (i) choose(F[1]); fx = []; log = ''; sync(); }, next: j => F[1].next = j, clear: () => { fx = []; shake = dim = 0; }, state: () => ({ turn, aim, peek, chart, hp: F.map(f => f.hp), part: { ...F[1].part }, ids: F.map(f => f.id), act: F.map(f => f.act ? f.i : -1) }) };
