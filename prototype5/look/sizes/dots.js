// Draws things of the game with smaller pixels. A thing keeps its size on screen; it is made of more, smaller dots.
// Units: one unit is one of today's pixels, 3 screen pixels wide. A dot is one of the new pixels.
import { art, bayer, canvas, mix, putter } from '../r4/px.js';
export const SIZES = [10, 20, 30, 40, 50, 60], UNIT = 3;
const per = (size) => 1 / (1 - size / 100), R = Math.round;

// ---- today's drawings on a finer grid: diagonals and curves get their extra steps, straight edges stay straight
const double = ({ w, h, d }) => { const o = new Uint32Array(w * h * 4), W = w * 2; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x, p = d[i], a = y ? d[i - w] : p, b = x < w - 1 ? d[i + 1] : p, c = x ? d[i - 1] : p, e = y < h - 1 ? d[i + w] : p, j = y * 2 * W + x * 2; o[j] = c === a && c !== e && a !== b ? a : p; o[j + 1] = a === b && a !== c && b !== e ? b : p; o[j + W] = e === c && e !== b && c !== a ? c : p; o[j + W + 1] = b === e && b !== a && e !== c ? e : p; } return { w: W, h: h * 2, d: o }; };
const BIG = new WeakMap(), big = (c) => { if (!BIG.has(c)) BIG.set(c, double(double(double({ w: c.width, h: c.height, d: new Uint32Array(c.getContext('2d').getImageData(0, 0, c.width, c.height).data.buffer) })))); return BIG.get(c); };
const same = (c) => ({ w: c.width, h: c.height, d: new Uint32Array(c.getContext('2d').getImageData(0, 0, c.width, c.height).data.buffer) });
// square: only enlarge, for shapes so small that rounder corners would change them
export const finer = (c, w, h, square = false) => { const { w: W, h: H, d } = square ? same(c) : big(c), out = canvas(w, h), px = new Uint32Array(w * h), at = (i, n, N) => { const v = (i + .5) * N / n; return v < N / 2 ? Math.floor(v) : Math.ceil(v) - 1; }; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) px[y * w + x] = d[at(y, h, H) * W + at(x, w, W)]; out.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(px.buffer), w, h), 0, 0); return out; };
const KEPT = new Map(), drawn = (key, w, h, f) => { if (!KEPT.has(key)) { const c = canvas(w, h), g = c.getContext('2d'); f(putter(g), w, h, g); KEPT.set(key, c); } return KEPT.get(key); };

// ---- letters
const FONTS = new Map(); export const font = async (id, from = 'glyphs') => { const key = `${from}/${id}`; if (!FONTS.has(key)) FONTS.set(key, await (await fetch(new URL(`${key}.json`, import.meta.url))).json()); return FONTS.get(key); };
// room between two letters: one gap everywhere, a little less where their shapes leave a hole
const between = ([ta, a], [tb, b], gap) => { if (!a.length || !b.length) return gap; const wide = a[0].length; let near = 99; for (let j = 0; j < a.length; j++) for (let n = -1; n <= 1; n++) { const k = tb - ta + j + n; if (b[k]) { const l = wide - 1 - a[j].lastIndexOf('#'), r = b[k].indexOf('#'); if (r >= 0 && l < wide) near = Math.min(near, l + r); } } return gap - Math.min(near === 99 ? 0 : near, Math.ceil(gap * .7)); };
export const words = (f, size, role, text) => { const em = f.roles[`${size} ${role}`], g = f.dots[em], cap = g.H[1].length, gap = Math.max(1, R(cap / 8)), spots = []; let x = 0, last = null; for (const ch of text) { if (ch === ' ') { x += Math.max(2, R(cap * .38)); last = null; continue; } const it = g[ch]; if (!it) continue; if (last) x += between(last, it, gap); else if (x) x += gap; spots.push([x, it]); x += it[1][0].length; last = it; } return { spots, wide: x, cap }; };
// x and y in dots; y is the middle of a capital. edge: how thick the dark line around the letters is
export const write = (g, f, size, role, text, x, y, { colour = '#ffffff', edge = null, align = '' } = {}) => { const { spots, wide, cap } = words(f, size, role, text), left = R(align === 'c' ? x - wide / 2 : align === 'r' ? x - wide : x), base = R(y + cap / 2), t = edge ? Math.max(1, R(per(size) * .9)) : 0;
  const lay = (dx, dy) => { for (const [at, [top, rows]] of spots) rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] === '#') { let n = 1; while (row[i + n] === '#') n++; g.fillRect(left + at + i + dx, base - top + j + dy, n, 1); i += n; } }); };
  if (edge) { g.fillStyle = edge; for (let b = -t; b <= t; b++) for (let a = -t; a <= t; a++) if (a * a + b * b <= t * t + .5) lay(a, b); } g.fillStyle = colour; lay(0, 0); return wide; };

// ---- animals, drawn by the game's own code at each size (see make.mjs)
const PICS = new Map(); export const load = (name, size) => { const key = `${name}-${size}`; if (!PICS.has(key)) PICS.set(key, new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = new URL(`art/${key}.png`, import.meta.url); })); return PICS.get(key); };

// ---- a button. cover: a list of [draw in units] or { pic, dots(canvas) } laid over each other
const deep = (x, y, w, h, r) => { const dx = Math.max(r - x - .5, x + .5 - (w - r), 0), dy = Math.max(r - y - .5, y + .5 - (h - r), 0); return dx && dy ? r - Math.hypot(dx, dy) : Math.min(x, y, w - 1 - x, h - 1 - y) + .5; };
export const button = async (size, f, { key, w, h, face: [face, ledge], covers = [], pieces = [], texts = [] }) => {
  const s = per(size), W = R(w * s), H = R(h * s), m = R(2 * s), c = canvas(W + m * 2, H + m * 3), g = c.getContext('2d'), r = Math.min(9 * s, H / 2), rim = Math.max(1, R(s * .9)), top = canvas(W, H), tg = top.getContext('2d'); tg.fillStyle = face; tg.fillRect(0, 0, W, H);
  for (const [n, v] of covers.entries()) { if (typeof v === 'function') tg.drawImage(finer(drawn(`${key} ${n}`, w, h, v), W, H), 0, 0); else { const i = await load(v.pic, size), p = canvas(i.width, i.height); p.getContext('2d').drawImage(i, 0, 0); v.dots?.(p); tg.drawImage(p, W - p.width, H - p.height); } }
  const lit = mix(face, '#ffffff', .42), low = mix(face, '#ffffff', .2), px = tg.getImageData(0, 0, W, H).data, out = g.getImageData(0, 0, c.width, c.height), set = (x, y, col) => { const i = (y * c.width + x) * 4; out.data[i] = col[0]; out.data[i + 1] = col[1]; out.data[i + 2] = col[2]; out.data[i + 3] = 255; }, rgb = (q) => [1, 3, 5].map((i) => parseInt(q.slice(i, i + 2), 16)), [L, O, D] = [lit, low, ledge].map(rgb);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (deep(x, y, W, H, r) > 0) set(m + x, m * 2 + y, D);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const e = deep(x, y, W, H, r), i = (y * W + x) * 4; if (e > 0) set(m + x, m + y, e < rim + .05 ? (y < H * .55 ? L : O) : [px[i], px[i + 1], px[i + 2]]); }
  g.putImageData(out, 0, 0);
  for (const [name, x, y, pw, ph, draw, square, dots] of pieces) if (dots) { g.save(); g.translate(m + R(x * s), m + R(y * s)); dots(putter(g)); g.restore(); } else g.drawImage(finer(drawn(name, pw, ph, draw), Math.max(1, R(pw * s)), Math.max(1, R(ph * s)), square), m + R(x * s), m + R(y * s));
  const line = mix(ledge, '#000000', .25); for (const [text, x, y, role, o = {}] of texts) write(g, f, size, role, text, m + x * s, m + y * s, { edge: o.flat ? null : line, ...o }); return c; };
export const picture = (size, key, w, h, draw) => finer(drawn(key, w, h, draw), R(w * per(size)), R(h * per(size)));
export const sheet = (size, w, h) => canvas(R(w * per(size)), R(h * per(size)));

// ---- on screen: every dot equally large, also where a dot is not a whole number of screen pixels
const SHOWN = []; let ratio = devicePixelRatio || 1;
const lay = ({ el, c, size }) => { const dot = UNIT * (1 - size / 100) * ratio, k = Math.ceil(dot - .001), w = R(c.width * dot), h = R(c.height * dot); el.width = w; el.height = h; el.style.width = `${w / ratio}px`; el.style.height = `${h / ratio}px`; const g = el.getContext('2d'); g.imageSmoothingEnabled = false; if (Math.abs(k - dot) < .01) { g.drawImage(c, 0, 0, w, h); return; } const b = canvas(c.width * k, c.height * k), q = b.getContext('2d'); q.imageSmoothingEnabled = false; q.drawImage(c, 0, 0, b.width, b.height); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(b, 0, 0, w, h); };
export const show = (c, size, label) => { const it = { el: document.createElement('canvas'), c, size }; it.el.setAttribute('role', 'img'); it.el.setAttribute('aria-label', label); SHOWN.push(it); lay(it); return it.el; };
addEventListener('resize', () => { if (devicePixelRatio !== ratio) { ratio = devicePixelRatio; SHOWN.forEach(lay); } });
export const fade = (how) => (c) => { const g = c.getContext('2d'), d = g.getImageData(0, 0, c.width, c.height); for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) if (bayer(x, y) >= how(x / c.width)) d.data[(y * c.width + x) * 4 + 3] = 0; g.putImageData(d, 0, 0); };
export const rows = (r, colours) => (p) => art(p, 0, 0, r, colours);
