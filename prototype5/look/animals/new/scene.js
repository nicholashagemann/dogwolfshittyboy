// Art test: one fight scene on a 480x270 grid.
import { draw, BEASTS, W, H, GX, GY } from './beast.js';
const cv = document.getElementById('game'), g = cv.getContext('2d'), SW = 480, SH = 270, FLOOR = 214, PANEL = 104;
const FONT = { a:'2054545478', b:'7f48444438', c:'3844444420', d:'384444487f', e:'3854545418', f:'087e090102', g:'0c5252523e', h:'7f08040478', i:'00447d4000', j:'2040443d00', k:'7f10284400', l:'00417f4000', m:'7c04180478', n:'7c08040478', o:'3844444438', p:'7c14141408', q:'081414187c', r:'7c08040408', s:'4854545420', t:'043f444020', u:'3c4040207c', v:'1c2040201c', w:'3c4030403c', x:'4428102844', y:'0c5050503c', z:'4464544c44',
  0:'3e5149453e', 1:'00427f4000', 2:'4261514946', 3:'2141454b31', 4:'1814127f10', 5:'2745454539', 6:'3c4a494930', 7:'0171090503', 8:'3649494936', 9:'064949291e', '-':'0808080808', '.':'0060600000', '!':'00005f0000', '/':'2010080402', "'":'0005030000', '?':'0201510906', ' ':'0000000000' };
const glyph = {}; for (const k in FONT) glyph[k] = FONT[k].match(/../g).map(h => parseInt(h, 16));
const trim = c => { const a = glyph[c] || glyph[' ']; if (c === ' ') return [0, 0, 0]; let i = 0, j = 5; while (!a[i]) i++; while (!a[j - 1]) j--; return a.slice(i, j); };
const width = t => [...String(t)].reduce((n, c) => n + trim(c).length + 1, -1);
function text(t, x, y, col, o = {}) {
  t = String(t); if (o.align === 'right') x -= width(t); if (o.align === 'mid') x -= width(t) >> 1; const z = o.size || 1;
  const pass = (dx, dy, c) => { g.fillStyle = c; let X = x; for (const ch of t) { const G = trim(ch); G.forEach((b, i) => { for (let k = 0; k < 8; k++) if (b >> k & 1) g.fillRect(X + i * z + dx, y + k * z + dy, z, z); }); X += (G.length + 1) * z; } };
  if (o.edge) for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1], [1, 1]]) pass(a, b, o.edge); pass(0, 0, col);
}
const rect = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

const FAM = {
  strike: { c: ['#7a2b22', '#d8622f', '#ffb45a'], i: ['.....#.....', '.#...#...#.', '..#..#..#..', '...#####...', '...#####...', '###########', '...#####...', '...#####...', '..#..#..#..', '.#...#...#.', '.....#.....'] },
  rend: { c: ['#5c1631', '#c22f4a', '#ff8f86'], i: ['...........', '..#...#...#', '..#..##..##', '.##..#...#.', '.#..##..##.', '.#..#...#..', '##..#..##..', '#..##..#...', '#..#..##...', '...#..#....', '...........'] },
  stagger: { c: ['#6d4a12', '#e0a92e', '#ffe98a'], i: ['.....#.....', '.....#.....', '....###....', '....###....', '###########', '.#########.', '..#######..', '..#######..', '.####.####.', '.##.....##.', '#.........#'] },
  trick: { c: ['#3a2566', '#8052c4', '#d2aaff'], i: ['...........', '...........', '...#####...', '..#.....#..', '.#..###..#.', '#..#####..#', '.#..###..#.', '..#.....#..', '...#####...', '...........', '...........'] },
  guard: { c: ['#1c3d63', '#3a86b8', '#a5e3f0'], i: ['###########', '#....#....#', '#....#....#', '#....#....#', '###########', '#....#....#', '#....#....#', '.#...#...#.', '..#..#..#..', '...#.#.#...', '....###....'] },
};
const icon = (f, x, y, c) => { g.fillStyle = c; FAM[f].i.forEach((r, j) => [...r].forEach((v, i) => v === '#' && g.fillRect(x + i, y + j, 1, 1))); };
const MOVES = [
  { n: 'bite', f: 'strike', part: 'jaws', d: 24, rest: 1 }, { n: 'claw', f: 'rend', part: 'legs', d: 16, rest: 1 },
  { n: 'slam', f: 'stagger', part: 'tail', d: 11, rest: 2 }, { n: 'howl', f: 'trick', part: 'jaws', d: 0, rest: 2 },
  { n: 'guard', f: 'guard', part: 'body', d: 0, rest: 0 },
];

// ---------- background, painted once ----------
const bg = document.createElement('canvas'); bg.width = SW; bg.height = SH;
(() => {
  const x = bg.getContext('2d'), P = (a, b, w, h, c) => { x.fillStyle = c; x.fillRect(a, b, w, h); };
  let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const sky = ['#40356b', '#5d4480', '#84568e', '#b26c91', '#dc8a88', '#f3ad86', '#fbd097'];
  for (let y = 0; y < 170; y++) for (let i = 0; i < SW; i++) { const v = y / 170 * (sky.length - 1), k = v | 0; P(i, y, 1, 1, sky[Math.min(sky.length - 1, k + ((v - k) * 16 > BAYER[(y & 3) * 4 + (i & 3)] ? 1 : 0))]); }
  for (let y = -25; y <= 25; y++) for (let i = -25; i <= 25; i++) if (i * i + y * y < 610) P(298 + i, 128 + y, 1, 1, i * i + y * y < 520 ? '#fff0bd' : '#fddc9f');
  const cloud = (cx, cy, w, c, d) => { for (let k = 0; k < 5; k++) { const ww = w * (1 - Math.abs(k - 3) * .24), o = rnd() * 14 | 0; P(cx - ww / 2 + o | 0, cy + k * 2, ww | 0, 2, k > 2 ? d : c); } };
  cloud(170, 42, 90, '#a0658f', '#74508a'); cloud(390, 30, 120, '#8a5a8d', '#664884'); cloud(255, 78, 70, '#efa58c', '#c97c8e'); cloud(430, 92, 80, '#f6bd90', '#d98a8c');
  const ridge = (y0, amp, c, s2, step) => { let h = y0; for (let i = 0; i < SW; i++) { if (i % step === 0) h = y0 - Math.round((Math.sin(i * s2) + Math.sin(i * s2 * 2.3 + 1)) * amp); P(i, h, 1, 200 - h, c); } };
  ridge(152, 4, '#a9688f', .021, 3);
  const mesa = (a, w, h, c, l) => { for (let k = 0; k < h; k++) { const e = Math.max(0, k - h * .4) * .7 | 0; P(a - e, 166 - h + k, w + e * 2, 1, c); P(a - e, 166 - h + k, 3 + (e >> 1), 1, l); } };
  mesa(128, 46, 34, '#7f4f7f', '#b7708c'); mesa(360, 74, 42, '#7f4f7f', '#b7708c'); mesa(338, 18, 26, '#7f4f7f', '#b7708c');
  ridge(166, 2, '#5b4270', .05, 2);
  const tree = (tx, ty, z) => { const c = '#33294f', hi = '#5f4775', line = (x0, y0, x1, y1, w) => { for (let k = 0; k <= 30; k++) P(x0 + (x1 - x0) * k / 30 | 0, y0 + (y1 - y0) * k / 30 | 0, w, 2, c); };
    line(tx, ty, tx + 2, ty - 16 * z, 3); line(tx + 2, ty - 14 * z, tx - 13 * z, ty - 27 * z, 2); line(tx + 2, ty - 16 * z, tx + 14 * z, ty - 29 * z, 2); line(tx + 2, ty - 16 * z, tx + 1, ty - 32 * z, 2);
    for (const [ox, oy, w, h] of [[-13, -28, 32, 6], [15, -30, 32, 6], [0, -35, 38, 8]]) for (let k = 0; k < h; k++) { const ww = w * z * Math.sqrt(1 - ((k - h * .7) / (h * .8)) ** 2) + (k * 7 % 3) || 6; P(tx + ox * z - ww / 2 | 0, ty + oy * z + k | 0, ww | 0, 1, k < 2 ? hi : c); } };
  tree(246, 178, .8); tree(458, 181, 1.2); tree(130, 180, 1);
  const gr = ['#4a4358', '#5f5a55', '#7a744f', '#918a52', '#a59b5a'];
  for (let y = 174; y < SH; y++) for (let i = 0; i < SW; i++) { const v = Math.min(3.99, (y - 174) / 40 * 3.2), k = v | 0; P(i, y, 1, 1, gr[Math.min(4, k + ((v - k) * 16 > BAYER[(y & 3) * 4 + (i & 3)] ? 1 : 0))]); }
  for (const [cx, cy, rx, ry] of [[186, FLOOR + 1, 84, 12], [382, FLOOR + 1, 84, 12]]) for (let y = -ry; y <= ry; y++) for (let i = -rx; i <= rx; i++) { const d = (i / rx) ** 2 + (y / ry) ** 2; if (d < 1 - (BAYER[((y + 40) & 3) * 4 + ((i + 200) & 3)] / 16) * .22) P(cx + i, cy + y, 1, 1, d < .7 ? '#c9b071' : '#b39c62'); }
  const tuft = (tx, ty, n, c, l) => { for (let k = 0; k < n; k++) { const h = 3 + rnd() * n | 0, a = tx + k * 2; for (let q = 0; q < h; q++) P(a + (q > h * .6 ? (k % 2 ? 1 : -1) : 0), ty - q, 1, 1, q > h - 3 ? l : c); } };
  for (let k = 0; k < 46; k++) { const y = 180 + rnd() * 26 | 0; tuft(rnd() * SW | 0, y, 3, '#54503f', '#8d8650'); }
  for (let k = 0; k < 40; k++) tuft(PANEL + rnd() * (SW - PANEL) | 0, 250 + rnd() * 22 | 0, 7, '#4b4a3a', '#7f7c4a');
})();

// ---------- actors ----------
const ORDER = Object.keys(BEASTS), INK = '#1a1430';
const mk = (id, x, flip) => ({ id, x, flip, hp: 100, act: null, t: 0, hurt: 0, tail: Math.random() * 6 });
const F = [mk('tiger', 186, false), mk('bison', 382, true)];
const buf = document.createElement('canvas'); buf.width = W; buf.height = H; const bx = buf.getContext('2d');
const ease = t => t * t * (3 - 2 * t), seg = (t, a, b) => ease(Math.max(0, Math.min(1, (t - a) / (b - a))));
const LEN = { bite: 13, claw: 13, slam: 14, howl: 16, guard: 14 }, HIT = { bite: 7, claw: 7, slam: 8, howl: 6, guard: 3 };
function pose(f, tick) {
  const b = Math.sin(tick * .42 + f.x), p = { dy: b > .3 ? 1 : 0, hy: b > -.2 ? 0 : 1, tail: Math.sin(tick * .3 + f.x) * .12, blink: (tick + f.x) % 47 < 2, flip: f.flip, off: 0, tick };
  if (f.hp <= 30) { p.dy += 3; p.head = .16; p.hy += 3; }
  if (f.hurt) { p.off = -f.hurt * 2; p.tilt = -.07; p.head = -.2; p.jaw = .35; p.blink = 1; }
  if (!f.act) return p;
  const t = f.t / LEN[f.act.n], w = seg(t, 0, .28) * (1 - seg(t, .28, .45)), go = seg(t, .3, .5) * (1 - seg(t, .68, 1));
  if (f.act.n === 'bite') { p.off = -9 * w + 72 * go; p.dy += 5 * w; p.tilt = -.05 * w + .08 * go; p.head = -.25 * w + .05 * go; p.jaw = t < .52 ? .75 * seg(t, .1, .4) : .75 * (1 - seg(t, .52, .58)); p.hx = 6 * go; }
  if (f.act.n === 'claw') { p.off = -6 * w + 58 * go; p.tilt = -.24 * seg(t, .1, .35) * (1 - seg(t, .5, .7)); p.jaw = .35 * go; const a = seg(t, .1, .38), d = seg(t, .46, .58), r = 1 - seg(t, .7, .95); p.paw = [(8 * a + 22 * d) * r, (-44 * a + 26 * d) * r]; }
  if (f.act.n === 'slam') { p.off = -14 * w + 78 * go; p.dy += 7 * w + 3 * go; p.tilt = .05 * w + .1 * go; p.head = .3 * w + .4 * go; p.hy += 7 * go; p.hx = -5 * go; p.tail = -.3 * go; }
  if (f.act.n === 'howl') { const u = seg(t, .1, .3) * (1 - seg(t, .8, 1)); p.head = -.62 * u; p.jaw = .5 * u; p.hy = -4 * u; p.tilt = -.05 * u; }
  if (f.act.n === 'guard') { const u = seg(t, 0, .2) * (1 - seg(t, .8, 1)); p.dy += 8 * u; p.head = .25 * u; p.hy += 5 * u; p.hx = -5 * u; }
  return p;
}
function actor(f, tick, white) {
  const p = pose(f, tick), dir = f.flip ? -1 : 1, x = Math.round(f.x + p.off * dir), mir = f.flip !== !!p.spin;
  const px = draw(BEASTS[f.id], { ...p, flip: mir });
  if (white) for (let i = 0; i < px.length; i += 4) if (px[i + 3]) for (let c = 0; c < 3; c++) px[i + c] += (255 - px[i + c]) * .45;
  bx.putImageData(new ImageData(px, W, H), 0, 0);
  g.fillStyle = 'rgba(40,24,54,.42)'; for (let k = -4; k <= 4; k++) { const w = 56 * Math.sqrt(1 - (k / 4.6) ** 2) | 0; g.fillRect(x - w, FLOOR + k, w * 2, 1); }
  g.save(); if (mir) { g.translate(x + GX, FLOOR - GY); g.scale(-1, 1); } else g.translate(x - GX, FLOOR - GY); g.drawImage(buf, 0, 0); g.restore();
  return x;
}

// ---------- effects ----------
let fx = [], shake = 0, log = '';
const burst = (x, y, fam, n) => { for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, s = 1.5 + Math.random() * 4.5; fx.push({ k: 'dot', x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 1.5, l: 5 + Math.random() * 6 | 0, c: FAM[fam].c[1 + (i & 1)], s: 1 + (i & 1) }); } };
function drawFx() {
  fx = fx.filter(e => e.l-- > 0);
  for (const e of fx) {
    if (e.k === 'dot') { rect(e.x, e.y, e.s, e.s, e.c); e.x += e.vx; e.y += e.vy; e.vy += .5; e.vx *= .88; }
    if (e.k === 'num') { text(e.v, Math.round(e.x), Math.round(e.y), '#fff6d8', { size: 2, align: 'mid', edge: INK }); e.y -= e.l > 9 ? 3 : .5; }
    if (e.k === 'claw') for (let q = 0; q < 3; q++) for (let i = 0; i < 34; i++) { const t = i / 34; if (t > (7 - e.l) / 3.2 || t < (3.4 - e.l) / 4) continue; const w = 1 + Math.sin(t * 3.14) * 3 | 0; rect(e.x + (q * 11 - 20 + t * 24) * e.d, e.y - 24 + t * 46, w, 2, w > 2 ? '#fff1ea' : FAM.rend.c[2]); }
    if (e.k === 'bite') { // two rows of curved fangs snap shut, long canines at the ends
      const o = Math.max(0, e.l - 3) * 6;
      for (const [u, n, w] of [[-15, 15, 5], [-7, 6, 3], [-1, 6, 3], [5, 6, 3], [13, 15, 5]]) for (let q = 0; q < n; q++) {
        const k = Math.max(1, Math.round(w * (1 - q / n))), bend = Math.round(q * q / n * .25) * (u < 0 ? 1 : -1);
        for (const v of [-1, 1]) { const X = e.x + u * (v < 0 ? 1 : .8) + bend - k / 2, Y = e.y + v * (13 + o - q); rect(X - 1, Y, k + 2, 1, INK); rect(X, Y, k, 1, q < 2 ? '#e8cfae' : '#fffbee'); }
      }
    }
    if (e.k === 'slam') for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283 + .2, r0 = 8 + (8 - e.l) * 4, n = (i & 1 ? 7 : 13) * e.l / 8; for (let q = 0; q < n; q++) rect(e.x + Math.cos(a) * (r0 + q), e.y + Math.sin(a) * (r0 + q) * .9, q < n / 2 ? 2 : 1, q < n / 2 ? 2 : 1, i & 1 ? FAM.stagger.c[1] : '#fff7cf'); }
    if (e.k === 'ring') { const r = (12 - e.l) * 11, n = Math.max(12, r * 1.5 | 0); for (let i = 0; i < n; i++) { const u = i / n - .5, a = u * 1.5, w = Math.abs(u) < .3 ? 2 : 1; rect(e.x + Math.cos(a) * r * e.d, e.y + Math.sin(a) * r, w, 1, FAM.trick.c[Math.abs(u) < .3 ? 2 : 1]); } }
    if (e.k === 'shield') { const c = FAM.guard.c; for (let i = 0; i < 80; i++) { const a = -1.35 + i / 80 * 2.7; rect(e.x + Math.cos(a) * 44 * e.d, e.y + Math.sin(a) * 52, 3, 2, (i + e.l * 5) % 26 < 7 ? '#f0ffff' : c[2]); if (i % 3 === 0) rect(e.x + Math.cos(a) * 39 * e.d, e.y + Math.sin(a) * 47, 1, 1, c[1]); } }
  }
}

// ---------- the turn ----------
let turn = 0, rest = MOVES.map(() => 0), intent = MOVES[1], wait = 0, sel = 0, guard = [0, 0];
function start(i, m) { const f = F[i]; f.act = m; f.t = 0; log = `${BEASTS[f.id].name} ${{ guard: 'guards', howl: 'howls', bite: 'bites', claw: 'claws' }[m.n] || 'slams'}`; guard[i] = 0; turn = 2; }
function land(i, m) {
  const f = F[i], e = F[1 - i], d = f.flip ? -1 : 1, x = e.x - 34 * d, y = FLOOR - 58;
  if (m.n === 'guard') { guard[i] = 1; fx.push({ k: 'shield', x: f.x + 26 * d, y: FLOOR - 48, d, l: 10 }); return; }
  if (m.n === 'howl') { for (const l of [11, 13, 15]) fx.push({ k: 'ring', x: f.x + 62 * d, y: FLOOR - 82, d, l: Math.min(11, l) }); }
  if (m.n === 'bite') fx.push({ k: 'bite', x, y, l: 6 }); if (m.n === 'claw') fx.push({ k: 'claw', x, y, d, l: 7 }); if (m.n === 'slam') fx.push({ k: 'slam', x: x + 4 * d, y: y + 10, l: 8 });
  let dmg = m.d; if (guard[1 - i] && dmg) { dmg = Math.round(dmg / 3); fx.push({ k: 'shield', x: e.x - 26 * d, y: FLOOR - 48, d: -d, l: 7 }); }
  if (dmg) { e.hp = Math.max(0, e.hp - dmg); e.hurt = 5; shake = guard[1 - i] ? 1 : 4; burst(x, y, m.f, 18); fx.push({ k: 'num', v: dmg, x: e.x, y: FLOOR - 100, l: 13 }); log += ` for ${dmg}`; } else e.hurt = 2;
}
function play(j) { if (turn !== 0 || rest[j]) return; rest = rest.map(r => Math.max(0, r - 1)); rest[j] = MOVES[j].rest; start(0, MOVES[j]); sync(); }
let tick = 0;
function step() {
  tick++; if (shake) shake--;
  F.forEach((f, i) => { if (f.hurt) f.hurt--; if (!f.act) return; f.t++; if (f.t === HIT[f.act.n]) land(i, f.act); if (f.t >= LEN[f.act.n]) { f.act = null; wait = 7; turn = i ? 3 : 1; } });
  if (wait && !--wait) { if (F.some(f => f.hp <= 0)) { F.forEach(f => f.hp = 100); rest = MOVES.map(() => 0); log = ''; turn = 0; } else if (turn === 1) start(1, intent); else if (turn === 3) { intent = MOVES[Math.random() * 5 | 0]; turn = 0; } sync(); }
  render();
}
function plate(f, x, right) {
  rect(x, 24, 132, 24, INK); rect(x + 1, 25, 130, 22, '#f3e6cb'); rect(x + 1, 45, 130, 2, '#c9ab86');
  text(BEASTS[f.id].name, x + 6, 28, '#2b1d3f'); text(f.hp, x + 126, 28, '#2b1d3f', { align: 'right' });
  rect(x + 6, 38, 120, 5, INK); const w = f.hp / 100 * 118, c = f.hp > 50 ? ['#3fa66a', '#8fdc8a'] : f.hp > 25 ? ['#d8932f', '#ffd268'] : ['#b52f45', '#f27a72']; rect(x + 7, 39, w, 3, c[0]); rect(x + 7, 39, w, 1, c[1]);
}
function render() {
  g.imageSmoothingEnabled = false; g.save(); if (shake) g.translate((shake % 2 ? 2 : -2), shake % 3 ? 1 : -1);
  g.drawImage(bg, 0, 0); const first = F[0].act ? 1 : 0;
  for (const i of [first, 1 - first]) actor(F[i], tick, F[i].hurt === 4); drawFx(); g.restore();
  // header: one slim row
  rect(0, 0, SW, 14, INK); text('dogwolfshittyboy', 6, 3, '#ffd268'); text('savanna', 292, 3, '#b9a6c9', { align: 'mid' }); [0, 1, 2, 3].forEach(k => rect(448 + k * 7, 5, k === 3 ? 5 : 4, k === 3 ? 5 : 4, k ? '#5d4a72' : '#ffd268'));
  plate(F[0], 118); plate(F[1], 336);
  if (turn === 0) { const c = FAM[intent.f].c, x = F[1].x - 12, y = 58 + (tick % 12 < 6 ? 0 : 1); rect(x - 1, y - 1, 25, 21, INK); rect(x, y, 23, 19, '#f3e6cb'); rect(x + 2, y + 2, 19, 15, c[1]); icon(intent.f, x + 6, y + 4, '#fff8e4'); rect(x + 9, y + 20, 5, 1, INK); rect(x + 10, y + 21, 3, 1, INK); rect(x + 10, y + 19, 3, 1, '#f3e6cb'); }
  // moves
  rect(0, 14, PANEL, SH - 14, '#241a3a'); rect(PANEL - 1, 14, 1, SH - 14, INK);
  MOVES.forEach((m, j) => { const y = 22 + j * 46, c = FAM[m.f].c, off = rest[j] || turn !== 0, on = sel === j && !off;
    rect(5, y, 93, 40, INK); rect(6, y + 1, 91, 38, on ? '#f3e6cb' : '#3a2b56'); rect(7, y + 2, 25, 36, off ? '#4a3a63' : c[1]); rect(7, y + 2, 25, 2, off ? '#5a4875' : c[2]); rect(7, y + 36, 25, 2, off ? '#3a2b56' : c[0]);
    icon(m.f, 14, y + 14, off ? '#7a6892' : '#fff8e4'); text(m.n, 37, y + 10, off ? '#7a6892' : on ? '#2b1d3f' : '#f3e6cb');
    if (rest[j]) for (let k = 0; k < rest[j]; k++) rect(37 + k * 7, y + 24, 5, 5, '#7a6892'); else if (m.d) text(m.d, 37, y + 23, off ? '#7a6892' : on ? '#8a3a2a' : c[2]); });
  if (log) { const w = width(log) + 14, x = 292 - (w >> 1); rect(x, 246, w, 15, INK); text(log, 292, 250, '#f3e6cb', { align: 'mid' }); }
}

// ---------- real buttons over the canvas, so keyboard and screen readers work ----------
const stage = document.getElementById('stage'), btn = MOVES.map((m, j) => { const b = document.createElement('button'); b.style.cssText = `left:${5 / 4.8}%;width:${93 / 4.8}%;top:${(22 + j * 46) / 2.7}%;height:${40 / 2.7}%`; b.onclick = () => play(j); b.onpointerenter = b.onfocus = () => sel = j; stage.append(b); return b; });
const swap = F.map((f, i) => { const b = document.createElement('button'); b.style.cssText = `left:${(f.x - 62) / 4.8}%;width:${124 / 4.8}%;top:${(FLOOR - 98) / 2.7}%;height:${100 / 2.7}%`; b.onclick = () => { if (turn) return; f.id = ORDER[(ORDER.indexOf(f.id) + 1) % ORDER.length]; f.hp = 100; sync(); }; stage.append(b); return b; });
function sync() { btn.forEach((b, j) => { b.setAttribute('aria-label', `${MOVES[j].n}, ${MOVES[j].f}${rest[j] ? `, resting ${rest[j]}` : ''}`); b.setAttribute('aria-disabled', !!rest[j] || turn !== 0); }); swap.forEach((b, i) => b.setAttribute('aria-label', `Change ${BEASTS[F[i].id].name}`)); }
addEventListener('keydown', e => { const k = +e.key; if (k >= 1 && k <= 5) { sel = k - 1; play(k - 1); } });
const size = () => { const d = devicePixelRatio || 1, k = Math.max(1, Math.floor(Math.min(innerWidth * d / SW, innerHeight * d / SH))) / d, s = innerWidth < SW * k ? innerWidth / SW : k; stage.style.width = SW * s + 'px'; stage.style.height = SH * s + 'px'; };
addEventListener('resize', size); size(); sync(); render(); setInterval(step, 1000 / 12);
window.TEST = { F, play, sel: j => sel = j, state: () => ({ turn, hp: F.map(f => f.hp), rest, tick }) };
