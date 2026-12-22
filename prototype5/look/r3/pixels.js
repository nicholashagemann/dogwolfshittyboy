// Small helpers for drawing buttons in the game's own pixels: one pixel is one step of the 480 by 270 stage.
export const hash = (x, y = 0) => { const v = Math.sin(x * 127.1 + y * 311.7) * 43758.5; return v - Math.floor(v); };
export const pic = (w, h, paint) => {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d');
  paint((x, y, a, b, colour) => { g.fillStyle = colour; g.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(a)), Math.max(1, Math.round(b))); }, w, h, g); return c;
};
export const disc = (put, x, y, r, c, squash = 1) => { for (let k = -Math.ceil(r * squash); k <= r * squash; k++) { const q = Math.sqrt(Math.max(0, r * r - (k / squash) ** 2)); if (q > 0) put(x - q, y + k, q * 2, 1, c); } };
export const line = (put, x1, y1, x2, y2, c, t = 1) => { const n = Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1), 1); for (let i = 0; i <= n; i++) put(x1 + (x2 - x1) * i / n - (t - 1) / 2, y1 + (y2 - y1) * i / n - (t - 1) / 2, t, t, c); };
export const art = (put, x, y, rows, colours) => rows.forEach((row, j) => [...row].forEach((k, i) => colours[k] && put(x + i, y + j, 1, 1, colours[k])));
// rolling ground: f gives how high it is at x
export const ground = (put, w, h, f, c) => { for (let x = 0; x < w; x++) { const t = f(x); put(x, h - t, 1, t + 1, c); } };
