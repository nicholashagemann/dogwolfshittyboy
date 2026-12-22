// A small indexed canvas for heads and feet. Tones 0-5 are the coat, dark to light; letters are fixed colours.
export const INK = { K: '#120d1c', W: '#fffaea', S: '#d3c5b3', M: '#3a0e22', T: '#d4566a', N: '#1d1728', H: '#7d7391', I: '#ffc23d', J: '#d9842a', V: '#e79a8c', A: '#e6d3a2', B: '#a98a60', D: '#7a4a2c', O: '#241c2b', U: '#66576a' };
export const KEYS = Object.keys(INK);
const code = t => typeof t === 'number' ? t : 10 + KEYS.indexOf(t);
export const NONE = 255;
export class Pad {
  constructor(w = 120, h = 130, ox = 45, oy = 80) { Object.assign(this, { w, h, ox, oy, b: new Uint8Array(w * h).fill(NONE), a: 0, px: 0, py: 0, k: 1, base: 0 }); }
  turn(ang = 0, px = 0, py = 0) { this.a = ang; this.px = px; this.py = py; return this; }     // turn what is drawn next about a point (the jaw hinge)
  pt([x, y]) { const c = Math.cos(this.a), s = Math.sin(this.a), X = x - this.px, Y = y - this.py, A = (this.px + X * c - Y * s) * this.k, B = (this.py + X * s + Y * c) * this.k, C = Math.cos(this.base), D = Math.sin(this.base); return [A * C - B * D + this.ox, A * D + B * C + this.oy]; }
  set(x, y, t, clip) { x = Math.floor(x); y = Math.floor(y); if (x < 0 || y < 0 || x >= this.w || y >= this.h) return; const i = y * this.w + x; if (clip && !clip[i]) return; this.b[i] = t === NONE ? NONE : code(t); }
  poly(P, t, clip) {
    P = P.map(p => this.pt(p)); const ys = P.map(p => p[1]);
    for (let y = Math.max(0, Math.floor(Math.min(...ys))); y <= Math.min(this.h - 1, Math.max(...ys)); y++) {
      const X = [], c = y + .5; P.forEach((a, i) => { const b = P[(i + 1) % P.length]; if ((a[1] <= c) !== (b[1] <= c)) X.push(a[0] + (c - a[1]) / (b[1] - a[1]) * (b[0] - a[0])); });
      X.sort((a, b) => a - b); for (let k = 0; k + 1 < X.length; k += 2) for (let x = Math.max(0, Math.ceil(X[k] - .5)); x <= X[k + 1] - .5; x++) this.set(x, y, t, clip);
    }
    return this;
  }
  blob(P, t, clip) { return this.poly(curve(P, true), t, clip); }
  line(P, t, w = 1, clip) { const C = curve(P, false, 14); for (const p of C) { const q = this.pt(p); if (w <= 1) this.set(q[0], q[1], t, clip); else for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) this.set(q[0] - w / 2 + i + .5, q[1] - w / 2 + j + .5, t, clip); } return this; }
  // tiny hand-placed detail (eyes, teeth, noses), never rotated so its pixels stay exact; [x,y] is its middle
  map(rows, at, clip) { const q = this.pt(at), w = rows[0].length, X = Math.round(q[0] - w / 2), Y = Math.round(q[1] - rows.length / 2); rows.forEach((r, j) => [...r].forEach((c, i) => c !== '.' && this.set(X + i, Y + j, c >= '0' && c <= '5' ? +c : c, clip))); return this; }
  only(fn) { const keep = this.b; this.b = new Uint8Array(this.w * this.h).fill(NONE); fn(); const top = this.b, m = top.map(v => v === NONE ? 0 : 1); this.b = keep; top.forEach((v, i) => { if (v !== NONE) this.b[i] = v; }); return m; }
}
export function curve(P, closed, n = 8) {
  const out = [], N = P.length, g = i => closed ? P[(i + N) % N] : P[Math.max(0, Math.min(N - 1, i))];
  for (let i = 0; i < (closed ? N : N - 1); i++) for (let k = 0; k < n; k++) { const t = k / n, a = g(i - 1), b = g(i), c = g(i + 1), d = g(i + 2); out.push([0, 1].map(j => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3))); }
  if (!closed) out.push(P[N - 1]); return out;
}
