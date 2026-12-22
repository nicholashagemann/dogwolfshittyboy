// Second art test: coarse backdrop (2x2 blocks), everything in front of it on the fine 960x540 grid.
import { draw, SPEC, W, H, GX, GY } from './beast.js';
import { TELL, ACT, HURT, IDLE, LIST } from './moves.js';
import { text, title, width } from './type.js';
import bg from './backdrop.js';
const SW = 960, SH = 540, FLOOR = 430, PANEL = 208, INK = '#1a1430', CREAM = '#f3e6cb', PLUM = '#2b1d3f';
const out = document.getElementById('game'), cv = document.createElement('canvas'); cv.width = SW; cv.height = SH; const g = cv.getContext('2d'), og = out.getContext('2d');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const rect = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
const back = document.createElement('canvas'); back.width = SW; back.height = SH; { const b = back.getContext('2d'); b.imageSmoothingEnabled = false; b.drawImage(bg, 0, 0, SW, SH); }

// ---------- move icons: colour and symbol, 24x24 ----------
const COL = { bite: ['#8a3420', '#dc6a34', '#ffc27a'], claw: ['#651a36', '#c53a52', '#ff9c92'], hoof: ['#651a36', '#c53a52', '#ff9c92'], body: ['#6b4a14', '#d29a2c', '#ffe08a'], cry: ['#3c2768', '#8156c6', '#d5b0ff'], eye: ['#3c2768', '#8156c6', '#d5b0ff'], special: ['#17523f', '#2f9c70', '#a6f0bd'], guard: ['#1c3d63', '#3b88ba', '#abe6f2'] };
const shape = (c, pts, x, y) => { g.fillStyle = c; const ys = pts.map(p => p[1]); for (let j = Math.floor(Math.min(...ys)); j <= Math.max(...ys); j++) { const X = [], m = j + .5; pts.forEach((a, i) => { const b = pts[(i + 1) % pts.length]; if ((a[1] <= m) !== (b[1] <= m)) X.push(a[0] + (m - a[1]) / (b[1] - a[1]) * (b[0] - a[0])); }); X.sort((a, b) => a - b); for (let k = 0; k + 1 < X.length; k += 2) { const l = Math.ceil(X[k] - .5), r = Math.floor(X[k + 1] - .5); if (r >= l) g.fillRect(Math.round(x) + l, Math.round(y) + j, r - l + 1, 1); } } };
const hook = (c, x, y, d) => shape(c, [[0, 0], [7, 1], [8, 8], [5, 15], [0, 20], [3, 12], [2, 6]].map(([a, b]) => [a * d, b]), x, y);
const ICON = {
  bite: (x, y, c) => { for (const i of [0, 1, 2, 3]) { shape(c, [[0, 0], [6, 0], [3, i % 3 ? 7 : 11]], x + i * 6, y + 1); shape(c, [[0, 0], [6, 0], [3, i % 3 ? -7 : -10]], x + i * 6, y + 23); } },
  claw: (x, y, c) => { for (const i of [0, 1, 2]) shape(c, [[8, 0], [6, 9], [0, 22], [2, 10]], x + 1 + i * 7, y + 1); },
  hoof: (x, y, c) => { shape(c, [[3, 2], [10, 0], [10, 21], [1, 21], [0, 12]], x + 1, y + 1); shape(c, [[0, 0], [7, 2], [10, 12], [9, 21], [0, 21]], x + 13, y + 1); },
  body: (x, y, c) => { shape(c, [[12, 0], [15, 7], [22, 3], [18, 10], [24, 13], [17, 15], [20, 23], [12, 18], [5, 23], [7, 15], [0, 13], [6, 10], [2, 3], [9, 7]], x, y); },
  cry: (x, y, c) => { shape(c, [[0, 8], [5, 8], [11, 2], [11, 22], [5, 16], [0, 16]], x, y); for (const [r, h] of [[14, 5], [18, 8], [22, 11]]) for (let k = -h; k <= h; k++) g.fillRect(x + r - Math.round(k * k / h / 3.2), y + 12 + k, 2, 1); },
  eye: (x, y, c) => { shape(c, [[0, 12], [6, 5], [12, 3], [18, 5], [24, 12], [18, 18], [12, 20], [6, 18]], x, y); shape('#3c2768', [[8, 12], [12, 6], [16, 12], [12, 18]], x, y); g.fillStyle = c; g.fillRect(x + 11, y + 9, 2, 6); },
  special: (x, y, c) => { shape(c, [[12, 0], [15, 9], [24, 12], [15, 15], [12, 24], [9, 15], [0, 12], [9, 9]], x, y); g.fillRect(x + 19, y + 2, 2, 5); g.fillRect(x + 17, y + 4, 6, 1); },
  guard: (x, y, c) => { shape(c, [[1, 3], [12, 0], [23, 3], [22, 14], [12, 24], [2, 14]], x, y); shape(c === '#fffaea' ? '#3b88ba' : '#4a3a63', [[4, 6], [11, 4], [11, 19], [5, 13]], x, y); },
};

// ---------- actors ----------
const ORDER = ['wolf1', 'wolf6', 'grizzly', 'deer'], PARTS = ['head', 'body', 'legs', 'tail'], PID = { head: 5, body: 1, legs: 3, tail: 4 };
const F = [mk('wolf1', 372, false), mk('grizzly', 764, true)];
function mk(id, x, flip) { const f = { x, flip }; load(f, id); return f; }
function load(f, id) { Object.assign(f, { id, g: SPEC[id], hp: 100, part: { head: 100, body: 100, legs: 100, tail: 100 }, ch: LIST[SPEC[id].kind].map((m, i) => 2 + (i * 2) % 3), act: null, i: 0, t: 0, off: 0, hurt: 0, shove: 0, guard: 0, next: null }); }
const list = f => LIST[f.g.kind], cache = new Map();
function sprite(id, pose, flip) {
  const mir = flip !== !!pose.turn, k = id + mir + JSON.stringify(pose); let c = cache.get(k); if (c) return c;
  const d = draw(id, pose, mir), a = document.createElement('canvas'); a.width = W; a.height = H; a.getContext('2d').putImageData(new ImageData(d.px, W, H), 0, 0); c = { a, part: d.part, eye: d.eye, mouth: d.mouth, mir };
  if (cache.size > 220) cache.delete(cache.keys().next().value); cache.set(k, c); return c;
}
function look(f, tick) {
  if (f.act) return f.act[f.i][1]; if (f.hurt > 0) return HURT[f.g.kind];
  const i = IDLE[f.g.kind][(tick / 22 | 0) % 4]; if (f.next == null) return i;
  const t = TELL[f.g.kind][list(f)[f.next][0]]; return { ...t, dy: (t.dy || 0) + (i.dy || 0), hy: (t.hy || 0) + (i.hy || 0), ...(t.turn && (tick / 14 | 0) % 3 === 0 ? { nH: [-84, 3, 'l', .3] } : {}) };
}
const at = (f, s, [x, y]) => { const X = Math.round(f.x + (f.off - f.shove) * (f.flip ? -1 : 1)); return [X + (s.mir ? GX - x : x - GX), FLOOR - GY + y]; };
function paint(f, tick) {
  const pose = look(f, tick), s = sprite(f.id, pose, f.flip), X = Math.round(f.x + (f.off - f.shove) * (f.flip ? -1 : 1)); f.s = s; f.X = X;
  g.fillStyle = 'rgba(38,22,52,.4)'; for (let k = -9; k <= 9; k++) { const w = 104 * Math.sqrt(1 - (k / 9.6) ** 2) | 0; g.fillRect(X - w, FLOOR + k - 1, w * 2, 1); }
  f.gone = !calm && f.hurt > 4 && f.hurt < 17 && f.hurt % 6 < 2; if (f.gone) return;     // solid through the freeze, then a brief flicker
  if (f.act && f.act[f.i][3]?.trail && !calm) { g.globalAlpha = .28; put(s, X - 34 * (f.flip ? -1 : 1)); g.globalAlpha = .14; put(s, X - 62 * (f.flip ? -1 : 1)); g.globalAlpha = 1; }
  put(s, X);
}
function put(s, X) { g.save(); if (s.mir) { g.translate(X + GX, FLOOR - GY); g.scale(-1, 1); } else g.translate(X - GX, FLOOR - GY); g.drawImage(s.a, 0, 0); g.restore(); }

// ---------- effects, on the fine grid ----------
let fx = [], shake = 0, dim = 0, log = '';
const add = (k, x, y, l, o = {}) => fx.push({ k, x, y, l, m: l, ...o });
const spark = (x, y, c, n, d, v = 1) => { for (let i = 0; i < n; i++) { const a = -1.57 + d * .9 + (Math.random() - .5) * 2.6, s = (1.5 + Math.random() * 5) * v; add('dot', x, y, 14 + Math.random() * 16 | 0, { vx: Math.cos(a) * s, vy: Math.sin(a) * s, c: c[1 + (i & 1)], s: 1 + i % 3 }); } };
const dust = (x, n = 10) => { for (let i = 0; i < n; i++) add('dust', x + (Math.random() - .5) * 90, FLOOR + 4 - Math.random() * 8, 20 + Math.random() * 18 | 0, { vx: (Math.random() - .5) * 2.4, r: 4 + Math.random() * 7 }); };
function taper(P, w, c) { const n = P.length; g.fillStyle = c; P.forEach(([x, y], i) => { const r = Math.sin((i + .5) / n * Math.PI) * w / 2; if (r > .4) g.fillRect(Math.round(x - r), Math.round(y - r / 1.4), Math.max(1, Math.round(r * 2)), Math.max(1, Math.round(r * 1.4))); }); }
const DRAW = {
  dot(e) { rect(e.x, e.y, e.s, e.s, e.c); e.x += e.vx; e.y += e.vy; e.vy += .22; e.vx *= .96; },
  dust(e) { const q = e.l / e.m, r = e.r * (1.3 - q * .5); g.globalAlpha = q * .7; for (let y = -r | 0; y <= r; y++) { const w = Math.sqrt(r * r - y * y) * 1.4 | 0; rect(e.x - w, e.y + y * .7, w * 2, 1, y < 0 ? '#e2cc92' : '#b59b66'); } g.globalAlpha = 1; e.x += e.vx; e.y -= .25; },
  num(e) { const y = Math.round(e.y - Math.min(18, (e.m - e.l) * 2)); text(g, e.v, e.x, y, e.c || '#fff6d8', { size: 2, align: 'mid', edge: INK }); },
  jaws(e) { const t = e.m - e.l, o = t < 3 ? 30 - t * 10 : 0, d = e.d; for (const [i, h] of [[-2, 17], [-1, 24], [0, 12], [1, 12], [2, 24], [3, 17]]) { const x = e.x + (i * 13 - 7) * d; shape(INK, [[-7, -2], [7, -2], [1, h + 3]], x, e.y - 24 - o); shape('#fffaea', [[-5, -1], [5, -1], [1, h]], x, e.y - 24 - o); shape('#d9cbb4', [[1, -1], [5, -1], [1, h]], x, e.y - 24 - o); shape(INK, [[-7, 2], [7, 2], [-1, -h - 1]], x + 6 * d, e.y + 24 + o); shape('#efe2cc', [[-5, 1], [5, 1], [-1, -h + 2]], x + 6 * d, e.y + 24 + o); } },
  claws(e) { const t = (e.m - e.l) / e.m, a = Math.max(0, t * 2.4 - 1), b = Math.min(1, .45 + t * 3); for (let q = 0; q < (e.n || 4); q++) { const P = [], n = 40; for (let i = 0; i <= n; i++) { const k = i / n; if (k < a || k > b) continue; P.push([e.x + (q * 19 - 44 + k * 58 - Math.sin(k * 3.1) * 16) * e.d, e.y - 62 + q * 5 + k * 116]); } if (P.length > 2) { taper(P, 13, '#6e1230'); taper(P, 8, '#ff8f86'); taper(P, 4, '#fff8ee'); } } },
  hooves(e) { const t = e.m - e.l, k = t < 2 ? 1.5 : 1; for (const [ox, oy] of [[0, 8], [22, -8]]) { for (const s of [-1, 1]) { const P = [[2, -13], [7, -11], [10, 0], [8, 10], [2, 12]].map(([a, b]) => [a * s * k, b * k]); shape(INK, P.map(([a, b]) => [a * 1.22 + s, b * 1.18]), e.x + ox * e.d, e.y + oy); shape('#ffe9b8', P, e.x + ox * e.d, e.y + oy); } } },
  star(e) { const t = (e.m - e.l) / e.m, r = 26 + t * 46; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283 + .2, r1 = r * (i % 2 ? .62 : .8), r2 = r * (i % 2 ? .95 : 1.35), P = []; for (let k = 0; k <= 12; k++) { const q = r1 + (r2 - r1) * k / 12; P.push([e.x + Math.cos(a) * q, e.y + Math.sin(a) * q * .9]); } taper(P, 7 * (1 - t) + 2, INK); taper(P, 5 * (1 - t) + 1, i % 2 ? e.c[2] : '#fffaea'); } },
  ring(e) { const t = (e.m - e.l) / e.m, r = 14 + t * 210; g.globalAlpha = Math.min(1, 2.2 - t * 2.2); for (const [w, c, o] of [[9, e.c[0], 0], [6, e.c[1], 0], [2.4, e.c[2], -1]]) { g.fillStyle = c; const n = r * 1.5 | 0; for (let i = 0; i < n; i++) { const a = e.a + (i / n - .5) * 1.15, q = Math.sin(i / n * Math.PI) * w; g.fillRect(Math.round(e.x + Math.cos(a) * (r + o) * e.d - q / 2), Math.round(e.y + Math.sin(a) * (r + o)), Math.max(1, Math.round(q)), 2); } } g.globalAlpha = 1; },
  glint(e) { const t = e.m - e.l, r = t < 6 ? t * 5 : Math.max(0, 30 - (t - 6) * 2.2); for (const [a, b] of [[1, 0], [0, 1]]) { shape('#d5b0ff', [[-r * (a ? 1 : .12), -r * (b ? 1 : .12) * .7], [r * (a ? 1 : .12), -r * (b ? 1 : .12) * .7], [r * (a ? 1 : .12), r * (b ? 1 : .12) * .7], [-r * (a ? 1 : .12), r * (b ? 1 : .12) * .7]].map(([x, y], i) => a ? [[-r, 0], [0, -2.5], [r, 0], [0, 2.5]][i] : [[0, -r * .8], [2.5, 0], [0, r * .8], [-2.5, 0]][i]), e.x, e.y); } rect(e.x - 2, e.y - 2, 4, 4, '#fff'); },
  shield(e) { const t = (e.m - e.l) / e.m, k = t < .12 ? t / .12 : 1; g.globalAlpha = Math.min(1, (1 - t) * 3); const P = [[-34, -46], [0, -56], [34, -46], [31, 10], [0, 46], [-31, 10]].map(([a, b]) => [a * k * .72, b * k]); shape(INK, P.map(([a, b]) => [a * 1.1, b * 1.07]), e.x, e.y); shape('#abe6f2', P, e.x, e.y); shape('#3b88ba', P.map(([a, b]) => [a * .8, b * .84]), e.x, e.y); shape('#6cbbdc', P.slice(0, 2).concat([[0, 46 * k], [-22 * k, 10 * k]]).map(([a, b]) => [a * .8, b * .84]), e.x, e.y); const s = -40 + t * 110; for (let j = -34; j < 30; j++) if (Math.abs(s - j) < 9) rect(e.x - 14 + (s - j), e.y + j, 7, 1, '#f2ffff'); g.globalAlpha = 1; },
};

// ---------- the turn ----------
let turn = 0, sel = 0, aim = 'body', peek = null, wait = 0, tick = 0, over = 0;
const say = { bite: 'bites', claw: 'claws', slam: 'slams', howl: 'howls', roar: 'roars', maul: 'mauls', kick: 'kicks', glare: 'glares', antlers: 'gores', guard: 'guards' };
function choose(f) { let j, n = 0; do j = Math.random() * list(f).length | 0; while (n++ < 4 && f.ch[j] < 2); f.next = j; }
function start(i, j) { const f = F[i], m = list(f)[j]; f.power = f.ch[j]; f.ch = f.ch.map((c, k) => k === j ? 1 : Math.min(6, c + 1)); f.next = null; f.guard = 0; f.act = ACT[f.g.kind][m[0]]; f.move = m; f.i = f.t = 0; f.from = 0; f.aim = i ? PARTS[Math.random() * 4 | 0] : aim; turn = 2; log = `${f.g.name} ${say[m[0]]}`; if (f.act[0][3]) event(i); }
function event(i) {
  const f = F[i], e = F[1 - i], d = f.flip ? -1 : 1, x = f.act[f.i][3], m = f.move, c = COL[m[1]]; if (!x) return;
  const s = sprite(f.id, f.act[f.i][1], f.flip); f.X = Math.round(f.x + f.act[f.i][2] * d);
  if (x.cast) {
    if (m[0] === 'guard') { f.guard = 1; add('shield', f.x + 104 * d, FLOOR - 78, 34); }
    else if (m[0] === 'glare') { dim = 34; const [ex, ey] = at({ ...f, off: f.act[f.i][2] }, s, s.eye); add('glint', ex, ey, 30); e.hurt = 5; }
    else { const [mx, my] = at({ ...f, off: f.act[f.i][2] }, s, s.mouth), a = m[0] === 'howl' ? -.75 : -.22; for (let k = 0; k < 4; k++) add('ring', mx, my, 26 + k * 7, { m: 26, d, a, c }); shake = m[0] === 'roar' ? 14 : 0; }
  }
  if (x.hit) {
    const px = m[0] === 'bite' ? 88 : m[1] === 'claw' || m[0] === 'maul' ? 66 : 74, X = e.x - px * d, Y = FLOOR - (m[0] === 'bite' ? 104 : m[0] === 'kick' ? 112 : m[0] === 'antlers' ? 92 : 88);
    if (m[0] === 'bite') add('jaws', X, Y, 9, { d }); if (m[0] === 'claw' || m[0] === 'maul') add('claws', X, Y, 15, { d, n: f.g.kind === 'bear' ? 5 : 3 }); if (m[0] === 'kick') { add('star', X, Y, 14, { c }); add('hooves', X + 26 * d, Y + 22, 10, { d }); } if (m[0] === 'slam' || m[0] === 'antlers') add('star', X, Y, 14, { c });
    let v = Math.max(1, Math.round(m[2] * (.6 + .12 * f.power) * x.hit)); if (e.guard) { v = Math.max(1, Math.round(v / 4)); add('shield', e.x - 104 * d, FLOOR - 78, 20); }
    const p = f.aim; e.part[p] = Math.max(0, e.part[p] - Math.round(v * 1.4)); e.hp = Math.max(0, e.hp - v); e.hurt = 24; e.shove = e.guard ? 4 : x.shove ? 22 : 12; shake = calm ? 0 : e.guard ? 2 : x.shake || 0; spark(X, Y, e.guard ? COL.guard : ['', '#a51e38', '#e2515a'], e.guard ? 10 : 16, d); add('num', e.x + 62 * d, plateY(e) + 40, 40, { v }); peek = i ? null : p; log += `${v ? ` for ${v}` : ''}`;
  }
  if (x.shove && !x.hit) { e.shove = 26; e.hurt = Math.max(e.hurt, 10); } if (x.trail || x.shove) dust(f.X, 7);
}
function play(j) { if (turn !== 0 || !list(F[0])[j]) return; sel = j; start(0, j); sync(); }
function step() {
  tick++; if (shake) shake--; if (dim) dim--;
  F.forEach((f, i) => {
    if (f.hurt > 0) f.hurt--; if (f.shove > 0) f.shove = f.shove > 8 && f.hurt > 12 ? f.shove : Math.max(0, f.shove - 2); if (!f.act) return;
    const a = f.act[f.i]; f.t++; f.off = f.from + (a[2] - f.from) * Math.min(1, f.t / Math.min(a[0], 6));
    if (f.t >= a[0]) { f.from = a[2]; f.t = 0; f.i++; if (f.i >= f.act.length) { f.act = null; f.off = 0; wait = 24; turn = i ? 3 : 1; peek = null; } else { if (f.act[f.i][3]?.hit) f.from = f.off = f.act[f.i][2]; event(i); } }
  });
  if (wait && !--wait) { if (F.some(f => f.hp <= 0)) { F.forEach(f => load(f, f.id)); choose(F[1]); turn = 0; log = ''; } else if (turn === 1) start(1, F[1].next); else { choose(F[1]); turn = 0; } sync(); }
}

// ---------- drawing ----------
const barCol = v => v > 50 ? ['#3fa66a', '#8fdc8a'] : v > 25 ? ['#d8932f', '#ffd268'] : ['#b52f45', '#f27a72'];
function bar(x, y, w, h, v) { rect(x - 2, y - 2, w + 4, h + 4, INK); rect(x, y, w, h, '#4b3a63'); const c = barCol(v); rect(x, y, w * v / 100, h, c[0]); rect(x, y, w * v / 100, Math.max(1, h / 3), c[1]); }
const plateY = f => FLOOR - f.g.top - 58;
function plate(f) {
  const x = f.x - 92, y = plateY(f); rect(x - 2, y - 2, 188, 38, INK); rect(x, y, 184, 34, CREAM); rect(x, y + 32, 184, 2, '#c9ab86');
  text(g, f.g.name, x + 8, y + 4, PLUM); for (let k = 0; k < 6; k++) { const px = x + 100 + k * 9; rect(px, y + 7, 7, 8, k < f.g.lv ? '#b9772a' : '#d9c7a6'); if (k < f.g.lv) rect(px, y + 7, 7, 3, '#e8ac4c'); }
  shape(PLUM, [[0, 4], [6, 0], [6, 8]], x + 160, y + 7); shape(PLUM, [[8, 0], [14, 4], [8, 8]], x + 162, y + 7); bar(x + 8, y + 21, 168, 6, f.hp);
}
function spot(f, p) {      // outline one body part and float its bar above it
  const s = f.s; if (!s || f.gone) return; s.edge ||= {}; let e = s.edge[p]; if (!e) { e = s.edge[p] = { px: [], x0: W, x1: 0, y0: H }; for (let y = 2; y < H - 2; y++) for (let x = 2; x < W - 2; x++) { const i = y * W + x; if (s.part[i] !== PID[p]) continue; if (x < e.x0) e.x0 = x; if (x > e.x1) e.x1 = x; if (y < e.y0) e.y0 = y; if ([1, -1, W, -W].some(d => s.part[i + d] !== PID[p])) e.px.push([x, y]); } }
  if (!e.px.length) return; g.fillStyle = tick % 40 < 26 ? '#ffe89a' : '#ffc23d'; for (const [x, y] of e.px) { const q = at(f, s, [x, y]); g.fillRect(q[0] - (s.mir ? 1 : 0), q[1], 1, 1); g.fillRect(q[0] - (s.mir ? 1 : 0), q[1] - 1, 1, 1); }
  let [cx, cy] = at(f, s, [(e.x0 + e.x1) / 2, e.y0]); cy = Math.max(plateY(f) + 62, cy - 14); cx = Math.max(PANEL + 40, Math.min(SW - 36, cx)); if (p === 'legs') cy = FLOOR + 18; bar(cx - 28, cy, 56, 6, f.part[p]);
}
const chips = PARTS.map((p, i) => ({ p, x: 600 + i * 84, y: 498, w: 78, h: 28 }));
function panel() {
  rect(0, 28, PANEL, SH - 28, '#241a3a'); rect(PANEL - 2, 28, 2, SH - 28, INK); const f = F[0], h = 76;
  list(f).forEach((m, j) => { const y = 42 + j * 82, c = COL[m[1]], off = turn !== 0, on = sel === j && !off, ch = f.ch[j];
    rect(10, y, 186, h, INK); rect(12, y + 2, 182, h - 4, on ? CREAM : '#3a2b56'); rect(14, y + 4, 48, h - 8, off ? '#4a3a63' : c[1]); rect(14, y + 4, 48, 3, off ? '#5a4875' : c[2]); rect(14, y + h - 7, 48, 3, off ? '#3f3158' : c[0]);
    ICON[m[1]](26, y + 26, off ? '#8c7aa6' : '#fffaea'); text(g, m[0], 74, y + 14, off ? '#8c7aa6' : on ? PLUM : CREAM); if (m[2]) text(g, Math.round(m[2] * (.6 + .12 * ch)), 184, y + 14, off ? '#8c7aa6' : on ? c[0] : c[2], { align: 'right' });
    for (let k = 0; k < 6; k++) { const x = 74 + k * 19, full = k < ch; rect(x, y + 46, 15, 10, INK); rect(x + 1, y + 47, 13, 8, full ? off ? '#7a6892' : c[1] : on ? '#d5c3a0' : '#2b1f42'); if (full && !off) rect(x + 1, y + 47, 13, 3, c[2]); } });
}
function render() {
  g.imageSmoothingEnabled = false; g.save(); if (shake) g.translate((shake % 4 < 2 ? 1 : -1) * Math.min(5, 1 + shake / 2) | 0, shake % 3 - 1);
  g.drawImage(back, 0, 0); if (dim) { g.globalAlpha = Math.min(.55, dim / 14); rect(0, 0, SW, SH, '#150d28'); g.globalAlpha = 1; }
  F.forEach(plate); const top = F[1].act ? 1 : 0; paint(F[1 - top], tick); paint(F[top], tick);
  if (!F[0].act && !F[1].act || peek && turn === 2) spot(F[1], peek || aim);
  fx = fx.filter(e => { if (e.l <= e.m) DRAW[e.k](e); return --e.l > 0; }); g.restore();
  panel();
  chips.forEach(({ p, x, y, w, h }) => { const on = aim === p, v = F[1].part[p]; rect(x, y, w, h, INK); rect(x + 2, y + 2, w - 4, h - 4, on ? '#ffd268' : '#3a2b56'); rect(x + 2, y + h - 5, (w - 4) * v / 100, 3, on ? '#a8692a' : barCol(v)[0]); text(g, p, x + w / 2, y + 4, on ? PLUM : CREAM, { align: 'mid' }); });
  rect(0, 0, SW, 28, INK); title(g, [['dogwolf', '#ffd268'], ['shitty', '#bd7d42'], ['boy', '#ffd268']], 12, 6); text(g, 'savanna', 584, 6, '#b9a6c9', { align: 'mid' }); for (let k = 0; k < 4; k++) rect(888 + k * 16, k === 3 ? 7 : 9, k === 3 ? 14 : 10, k === 3 ? 14 : 10, k ? '#5d4a72' : '#ffd268');
  if (log) { const w = width(log) + 28; rect(230, 498, w, 28, INK); text(g, log, 244, 503, CREAM); }
  og.imageSmoothingEnabled = false; og.drawImage(cv, 0, 0, out.width, out.height);
}

// ---------- real buttons on top, for mouse, touch, keyboard and screen readers ----------
const stage = document.getElementById('stage'), box = (b, x, y, w, h) => b.style.cssText = `left:${x / 9.6}%;top:${y / 5.4}%;width:${w / 9.6}%;height:${h / 5.4}%`;
const make = (x, y, w, h, fn, cls = '') => { const b = document.createElement('button'); b.type = 'button'; b.className = cls; box(b, x, y, w, h); b.onclick = fn; stage.append(b); return b; };
const mv = [0, 1, 2, 3, 4, 5].map(j => { const b = make(10, 42 + j * 82, 186, 76, () => play(j), 'move'); b.onpointerenter = b.onfocus = () => sel = j; return b; });
const swap = i => { if (turn) return; const f = F[i]; load(f, ORDER[(ORDER.indexOf(f.id) + 1) % ORDER.length]); if (i) choose(f); fx = []; log = ''; sel = 0; sync(); };
const own = make(F[0].x - 120, FLOOR - 160, 240, 165, () => swap(0), 'own');
const plates = F.map((f, i) => make(0, 0, 1, 1, () => swap(i), 'swap'));
const chip = chips.map(c => { const b = make(c.x, c.y, c.w, c.h, () => { aim = c.p; sync(); }, 'part'); b.onpointerenter = b.onfocus = () => peek = turn ? peek : c.p; b.onpointerleave = b.onblur = () => peek = null; return b; });
const foe = document.createElement('div'); foe.className = 'foe'; box(foe, 596, 190, 330, 262); stage.append(foe);
const under = e => { const r = stage.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * SW, y = (e.clientY - r.top) / r.height * SH, f = F[1], s = f.s, X = s.mir ? GX - (x - f.X) : x - f.X + GX, Y = y - FLOOR + GY; let hit = null, d0 = 99; for (const p of PARTS) for (let q = 0; q < 24; q++) { const a = q * 2.4, R = q * .62, i = (Y + Math.sin(a) * R | 0) * W + (X + Math.cos(a) * R | 0), d = R + (p === 'tail' ? -4 : 0); if (s.part[i] === PID[p] && d < d0) { d0 = d; hit = p; } } return hit; };
foe.onpointermove = e => { if (!turn) { peek = under(e); foe.style.cursor = peek ? 'pointer' : 'default'; } }; foe.onpointerleave = () => peek = turn ? peek : null; foe.onclick = e => { const p = under(e); if (p && !turn) { aim = p; sync(); } };
function sync() {
  mv.forEach((b, j) => { const m = list(F[0])[j]; b.hidden = !m; if (m) { b.setAttribute('aria-label', `${m[0]}, charge ${F[0].ch[j]} of 6`); b.setAttribute('aria-disabled', turn !== 0); } });
  chip.forEach((b, i) => { b.setAttribute('aria-label', `Aim at ${PARTS[i]}, ${F[1].part[PARTS[i]]}%`); b.setAttribute('aria-pressed', aim === PARTS[i]); });
  own.setAttribute('aria-label', `Change your ${F[0].g.name}`); own.tabIndex = -1; plates.forEach((b, i) => { box(b, F[i].x - 94, plateY(F[i]) - 2, 188, 38); b.setAttribute('aria-label', `Change ${i ? 'the enemy' : 'your'} ${F[i].g.name}, level ${F[i].g.lv}`); });
}
addEventListener('keydown', e => { const k = +e.key; if (k >= 1 && k <= 6 && !e.metaKey && !e.ctrlKey) play(k - 1); });
// Whole device pixels when they fill the window well; otherwise enlarge by whole pixels first, then fit, so edges stay even.
function size() { const d = devicePixelRatio || 1, fit = Math.min(innerWidth * d / SW, innerHeight * d / SH), n = Math.max(1, Math.floor(fit)), k = n >= fit * .86 ? n : fit, m = Math.min(4, Math.ceil(k)); out.width = SW * m; out.height = SH * m; stage.style.width = SW * k / d + 'px'; stage.style.height = SH * k / d + 'px'; out.style.imageRendering = k === n ? 'pixelated' : 'auto'; render(); }
choose(F[1]); addEventListener('resize', size); sync(); size();
let last = performance.now(), acc = 0; (function loop(now) { acc = Math.min(acc + (now - last || 0), 100); last = now; let n = 0; while (acc >= 1000 / 60) { step(); acc -= 1000 / 60; n++; } if (n) render(); requestAnimationFrame(loop); })(last);
window.TEST = { F, ACT, TELL, LIST, play, step, render, sync, set: (i, id) => { load(F[i], id); if (i) choose(F[1]); sync(); }, next: j => F[1].next = j, state: () => ({ turn, aim, peek, hp: F.map(f => f.hp), part: { ...F[1].part }, ids: F.map(f => f.id), act: F.map(f => f.act ? f.i : -1) }) };
