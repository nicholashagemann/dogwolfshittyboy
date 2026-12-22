// Round five draws in dots: one dot is half an old pixel. Nothing here is enlarged from an older drawing.
import { words, write } from '../sizes/dots.js';
import { bayer, canvas, hash, mix, recolour, rgb } from '../r4/px.js';
export { bayer, canvas, hash, mix, recolour, rgb, words, write };
const { sizes } = await (await fetch(new URL('../font/font.json', import.meta.url))).json(); // font 62 with its small letters drawn by hand, see font/make.mjs
export const FONT = { roles: Object.fromEntries(Object.keys(sizes).map((k) => [`50 ${k}`, k])), dots: Object.fromEntries(Object.entries(sizes).map(([k, { glyphs }]) => [k, glyphs])) }, S = 50, R = Math.round;
export const u = (n) => R(n * 2); // an old pixel is two dots

// A pen in dots. path and stroke take SVG path text and fill every dot whose middle lies inside: no soft edges.
const probe = canvas(1, 1).getContext('2d');
export const pen = (g) => {
  const W = g.canvas.width, H = g.canvas.height, p = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(R(x), R(y), Math.max(1, R(w)), Math.max(1, R(h))); };
  const rows = (hit, c) => { g.fillStyle = c; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (hit(x + .5, y + .5)) { let n = 1; while (x + n < W && hit(x + n + .5, y + .5)) n++; g.fillRect(x, y, n, 1); x += n; } };
  const made = (d, flip, at) => { const a = new Path2D(d); if (!flip && !at) return a; const b = new Path2D(); b.addPath(a, new DOMMatrix(flip ? [-1, 0, 0, 1, flip, 0] : [1, 0, 0, 1, ...at])); return b; };
  p.path = (d, c, { flip, at } = {}) => { const a = made(d, flip, at); rows((x, y) => probe.isPointInPath(a, x, y), c); };
  p.stroke = (d, c, w = 2, { flip, at } = {}) => { const a = made(d, flip, at); probe.lineWidth = w; probe.lineCap = 'round'; probe.lineJoin = 'round'; rows((x, y) => probe.isPointInStroke(a, x, y), c); };
  p.sym = (d, c, wide = W) => { p.path(d, c); p.path(d, c, { flip: wide }); };
  p.disc = (x, y, r, c, squash = 1) => { for (let k = Math.floor(y - r * squash); k <= y + r * squash; k++) { const q = r * r - ((k + .5 - y) / squash) ** 2; if (q > 0) { const h = Math.sqrt(q), a = R(x - h), b = R(x + h); if (b > a) p(a, k, b - a, 1, c); } } };
  p.line = (x1, y1, x2, y2, c, t = 1) => { const n = Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1), 1); for (let i = 0; i <= n; i++) p(x1 + (x2 - x1) * i / n - (t - 1) / 2, y1 + (y2 - y1) * i / n - (t - 1) / 2, t, t, c); };
  p.ground = (f, c) => { for (let x = 0; x < W; x++) { const t = f(x); p(x, H - t, 1, t + 1, c); } };
  p.map = (x, y, art, colours, flip) => art.forEach((row, j) => [...row].forEach((k, i) => colours[k] && p(x + (flip ? row.length - 1 - i : i), y + j, 1, 1, colours[k])));
  p.cut = (f) => { g.globalCompositeOperation = 'destination-out'; f(p, '#000'); g.globalCompositeOperation = 'source-over'; };
  // the same pen, moved and scaled: for drawings that are used at two sizes
  p.at = (x, y, s = 1, flip = false) => { const m = new DOMMatrix([flip ? -s : s, 0, 0, s, x, y]), f = flip ? -1 : 1, go = (d) => { const b = new Path2D(); b.addPath(new Path2D(d), m); return b; }; return { path: (d, c) => { const a = go(d); rows((i, j) => probe.isPointInPath(a, i, j), c); }, stroke: (d, c, w = 2) => { const a = go(d); probe.lineWidth = Math.max(1.1, w * s); probe.lineCap = 'round'; probe.lineJoin = 'round'; rows((i, j) => probe.isPointInStroke(a, i, j), c); }, disc: (a, b, r, c, q) => p.disc(x + a * s * f, y + b * s, r * s, c, q), map: (a, b, art, colours) => p.map(R(x + a * s), R(y + b * s), art, colours), dot: (a, b, w, h, c) => p(x + (flip ? -a - w : a) * s, y + b * s, w * s, h * s, c) }; };
  p.g = g; p.w = W; p.h = H; return p; };
export const draw = (w, h, f) => { const c = canvas(w, h); f(pen(c.getContext('2d', { willReadFrequently: true }))); return c; };
export const slab = (p, x, y, w, h, r, c) => { for (let k = 0; k < h; k++) { const d = Math.max(r - k - .5, k + .5 - (h - r), 0), q = d ? r - Math.sqrt(Math.max(0, r * r - d * d)) : 0; p(x + R(q), y + k, w - R(q) * 2, 1, c); } };

// ---- a button: w and h in old pixels. cover draws on a pen of w by h, then `on` draws what lies on the button.
const deep = (x, y, w, h, r) => { const dx = Math.max(r - x - .5, x + .5 - (w - r), 0), dy = Math.max(r - y - .5, y + .5 - (h - r), 0); return dx && dy ? r - Math.hypot(dx, dy) : Math.min(x, y, w - 1 - x, h - 1 - y) + .5; };
export const button = ({ w = 93, h = 34, face: [face, ledge], cover, on, texts = [] }) => {
  const W = u(w), H = u(h), m = 4, c = canvas(W + m * 2, H + m * 3), g = c.getContext('2d'), r = Math.min(18, H / 2), top = draw(W, H, (p) => { p(0, 0, W, H, face); cover?.(p); }), px = top.getContext('2d').getImageData(0, 0, W, H).data, out = g.getImageData(0, 0, c.width, c.height);
  const set = (x, y, v) => { const i = (y * c.width + x) * 4; out.data.set(v, i); out.data[i + 3] = 255; }, [L, O, D] = [mix(face, '#ffffff', .42), mix(face, '#ffffff', .2), ledge].map(rgb);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (deep(x, y, W, H, r) > 0) set(m + x, m * 2 + y, D);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const e = deep(x, y, W, H, r), i = (y * W + x) * 4; if (e > 0) set(m + x, m + y, e < 2.05 ? (y < H * .55 ? L : O) : px.subarray(i, i + 3)); }
  g.putImageData(out, 0, 0); if (on) { const top2 = draw(W, H, on); g.drawImage(top2, m, m); }
  for (const [text, x, y, role = 'name', o = {}] of texts) write(g, FONT, S, role, text, m + u(x), m + u(y), { edge: o.flat ? null : mix(ledge, '#000000', .25), ...o }); return c; };
