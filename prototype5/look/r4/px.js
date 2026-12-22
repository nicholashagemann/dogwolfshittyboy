// Everything on this page is drawn on the game's own grid: one pixel here is one pixel of an animal.
export const hash = (x, y = 0) => { const v = Math.sin(x * 127.1 + y * 311.7) * 43758.5; return v - Math.floor(v); };
export const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
export const putter = (g) => (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(w)), Math.max(1, Math.round(h))); };
export const disc = (put, x, y, r, c, squash = 1) => { for (let k = -Math.ceil(r * squash); k <= r * squash; k++) { const q = Math.sqrt(Math.max(0, r * r - (k / squash) ** 2)); if (q > .3) put(x - q, y + k, q * 2, 1, c); } };
export const line = (put, x1, y1, x2, y2, c, t = 1) => { const n = Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1), 1); for (let i = 0; i <= n; i++) put(x1 + (x2 - x1) * i / n, y1 + (y2 - y1) * i / n, t, t, c); };
export const ground = (put, w, h, f, c) => { for (let x = 0; x < w; x++) { const t = f(x); put(x, h - t, 1, t + 1, c); } };
export const art = (put, x, y, rows, colours, flip = false) => rows.forEach((row, j) => [...row].forEach((k, i) => colours[k] && put(x + (flip ? row.length - 1 - i : i), y + j, 1, 1, colours[k])));
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
export const bayer = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + .5) / 16;
// a picture that breaks up into scattered pixels towards one side, instead of a smooth fade
export const scatter = (c, how) => { const g = c.getContext('2d'), d = g.getImageData(0, 0, c.width, c.height); for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) if (bayer(x, y) >= how(x / c.width, y / c.height)) d.data[(y * c.width + x) * 4 + 3] = 0; g.putImageData(d, 0, 0); return c; };
export const recolour = (c, f) => { const g = c.getContext('2d'), d = g.getImageData(0, 0, c.width, c.height), p = d.data; for (let i = 0; i < p.length; i += 4) if (p[i + 3]) { const n = f(p[i], p[i + 1], p[i + 2]); p[i] = n[0]; p[i + 1] = n[1]; p[i + 2] = n[2]; } g.putImageData(d, 0, 0); return c; };
export const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
export const mix = (a, b, t) => { const [p, q] = [rgb(a), rgb(b)]; return `#${p.map((v, i) => Math.round(v + (q[i] - v) * t).toString(16).padStart(2, '0')).join('')}`; };
const GREY = (r, g, b) => { const l = (r * .3 + g * .59 + b * .11) / 255; return [42 + l * 66, 34 + l * 60, 62 + l * 70]; };
// how deep a pixel is inside a box with round corners; below zero is outside
const deep = (x, y, w, h, r) => { const dx = Math.max(r - x - .5, x + .5 - (w - r), 0), dy = Math.max(r - y - .5, y + .5 - (h - r), 0); return dx && dy ? r - Math.hypot(dx, dy) : Math.min(x, y, w - 1 - x, h - 1 - y) + .5; };
// Style B with stepped edges: a solid face, a rim that is lighter on top, a ledge below. state: '', 'over', 'down', 'sel', 'off'
export const pill = (w, h, face, ledge, { state = '', cover = null, round = 9 } = {}) => {
  const c = canvas(w + 4, h + 6), g = c.getContext('2d'), put = putter(g), r = Math.min(round, h / 2), down = state === 'down' ? 2 : 0, off = state === 'off'; if (off) { face = '#3d3355'; ledge = '#2a2240'; }
  const shape = (ox, oy, sw, sh, sr, f) => { for (let y = 0; y < sh; y++) for (let x = 0; x < sw; x++) { const e = deep(x, y, sw, sh, sr); if (e > 0) { const k = f(e, x, y); if (k) put(ox + x, oy + y, 1, 1, k); } } };
  if (state === 'over' || state === 'down') shape(1, 1 + down, w + 2, h + 4 - down, r + 1, () => '#ffffff'); if (state === 'sel') shape(0, 0, w + 4, h + 6, r + 2, () => '#ffd268');
  shape(2, 4, w, h, r, () => ledge); const top = canvas(w, h), tg = top.getContext('2d'); const tp = putter(tg); tp(0, 0, w, h, face); if (cover) cover(tp, w, h, tg); if (off) recolour(top, GREY);
  const lit = mix(face, '#ffffff', off ? .14 : .42), low = mix(face, '#ffffff', off ? .08 : .2), px = tg.getImageData(0, 0, w, h).data;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const e = deep(x, y, w, h, r); if (e <= 0) continue; const i = (y * w + x) * 4; put(2 + x, 2 + down + y, 1, 1, e < 1.05 ? (y < h * .55 ? lit : low) : `rgb(${px[i]} ${px[i + 1]} ${px[i + 2]})`); }
  return c;
};
