// Three ways to fit two giants on one screen.
import { draw, BEASTS, W, H, GX, GY } from './beast.js';
const SW = 480, SH = 270, FLOOR = 214, PANEL = 104, WW = 960, WF = 428, $ = id => document.getElementById(id);
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], make = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
const world = make(WW, 540), w = world.getContext('2d'), P = (x, y, a, b, c) => { w.fillStyle = c; w.fillRect(x | 0, y | 0, a, b); };
const fade = (cols, y0, y1, rate) => { for (let y = y0; y < y1; y++) for (let x = 0; x < WW; x++) { const v = Math.min(cols.length - 1.01, (y - y0) * rate), k = v | 0; P(x, y, 1, 1, cols[k + ((v - k) * 16 > BAYER[(y & 3) * 4 + (x & 3)])]); } };
fade(['#40356b', '#5d4480', '#84568e', '#b26c91', '#dc8a88', '#f3ad86', '#fbd097'], 150, 390, 6 / 220); P(0, 0, WW, 150, '#40356b');
for (let y = -30; y <= 30; y++) for (let x = -30; x <= 30; x++) if (x * x + y * y < 880) P(600 + x, 335 + y, 1, 1, '#fff0bd');
for (const [x, a, h] of [[120, 90, 40], [330, 46, 34], [660, 74, 42], [860, 60, 30]]) for (let k = 0; k < h; k++) { const e = Math.max(0, k - h * .4) * .7 | 0; P(x - e, 384 - h + k, a + e * 2, 1, '#7f4f7f'); P(x - e, 384 - h + k, 3, 1, '#b7708c'); }
for (let x = 0; x < WW; x++) P(x, 380 - Math.sin(x * .05) * 2, 1, 14, '#5b4270');
fade(['#4a4358', '#5f5a55', '#7a744f', '#918a52', '#a59b5a'], 388, 540, 3.2 / 40);
for (let i = 0; i < 260; i++) { const x = i * 97 % WW, y = 396 + i * 53 % 140; if (Math.abs(y - WF) > 8) for (let q = 0; q < 6; q++) P(x + (q % 3) * 2, y - q, 1, 1, q > 3 ? '#8d8650' : '#54503f'); }

const buf = make(W, H), bx = buf.getContext('2d'), size = {};
const reach = id => size[id] ||= (() => { const px = draw(BEASTS[id], { tick: 0 }); let a = W, b = 0; for (let i = 3; i < px.length; i += 4) if (px[i]) { const x = (i >> 2) % W; a = Math.min(a, x); b = Math.max(b, x); } return { back: GX - a, front: b - GX }; })();
const ease = t => t * t * (3 - 2 * t), seg = (t, a, b) => ease(Math.max(0, Math.min(1, (t - a) / (b - a))));
function actor(g, id, x, floor, flip, tick, lunge) {
  const t = lunge, a = seg(t, 0, .28) * (1 - seg(t, .28, .45)), go = seg(t, .3, .5) * (1 - seg(t, .68, 1)), b = Math.sin(tick * .42 + x), d = flip ? -1 : 1;
  const at = Math.round(x + (-9 * a + 40 * go) * d), r = reach(id), wide = (r.back + r.front) * .36;
  g.fillStyle = 'rgba(40,24,54,.42)'; for (let k = -5; k <= 5; k++) { const h = wide * Math.sqrt(1 - (k / 5.6) ** 2) | 0; g.fillRect(at - h, floor + k, h * 2, 1); }
  bx.putImageData(new ImageData(draw(BEASTS[id], { dy: b > .3 ? 1 : 0, tail: Math.sin(tick * .3 + x) * .12, tick, flip, jaw: t < .52 ? .75 * seg(t, .1, .4) : .75 * (1 - seg(t, .52, .58)), head: -.2 * a }), W, H), 0, 0);
  g.save(); g.translate(at - GX * d, floor - GY); g.scale(d, 1); g.drawImage(buf, 0, 0); g.restore();
}
const dpr = devicePixelRatio || 1, unit = Math.max(2, Math.floor(Math.min(innerWidth - 40, 1200) * dpr / SW)); // screen pixels to one art pixel
const views = ['now', 'back', 'off'].map(id => { const c = $(id); c.width = SW * unit; c.height = SH * unit; c.style.width = SW * unit / dpr + 'px'; return { id, g: c.getContext('2d') }; });
const layer = make(WW, 540), l = layer.getContext('2d');
function paint({ id, g }, tick) {
  const A = $('a').value, B = $('b').value, a = reach(A), b = reach(B), GAP = 26, field = SW - PANEL, need = a.back + a.front + GAP + b.front + b.back + 16;
  let m = unit; if (id === 'back') while (m > 1 && field * unit / m < need) m--; // whole pixels only, so nothing shimmers
  const seen = field * unit / m, mid = WW / 2, slack = id === 'back' ? (seen - need) / 2 : 0, left = mid - seen / 2;
  const [xa, xb] = id === 'now' ? [left + 186 - PANEL, left + 382 - PANEL] : id === 'back' ? [left + 8 + slack + a.back, left + seen - 8 - slack - b.back] : [mid - GAP / 2 - a.front, mid + GAP / 2 + b.front];
  l.drawImage(world, 0, 0); const t = tick % 60, foe = t >= 30, lunge = (t % 30) / 13;
  const both = [[A, xa, false, foe ? 0 : lunge], [B, xb, true, foe ? lunge : 0]]; if (!foe) both.reverse();
  for (const [who, x, flip, go] of both) actor(l, who, x, WF, flip, tick, go > 1 ? 0 : go);
  g.imageSmoothingEnabled = false; g.drawImage(layer, left, WF - FLOOR * unit / m, seen, SH * unit / m, PANEL * unit, 0, field * unit, SH * unit);
  g.fillStyle = '#241a3a'; g.fillRect(0, 0, PANEL * unit, SH * unit); g.fillStyle = '#3a2b56'; for (let i = 0; i < 5; i++) g.fillRect(6 * unit, (22 + i * 46) * unit, 91 * unit, 38 * unit);
}
const ask = new URLSearchParams(location.search);
for (const [id, first] of [['a', 'elephant'], ['b', 'rhino']]) { for (const k of Object.keys(BEASTS)) $(id).append(new Option(BEASTS[k].name, k)); $(id).value = BEASTS[ask.get(id)] ? ask.get(id) : first; }
let tick = 0; const all = () => { for (const v of views) paint(v, tick); };
all(); setInterval(() => { tick++; all(); }, 1000 / 12);
