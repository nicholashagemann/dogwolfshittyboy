// A small indexed canvas for drawing heads. Tones 0-5 are the coat, dark to light; letters are fixed colours.
export const INK = { K: '#120d1c', W: '#fffaea', S: '#cbbfae', M: '#340c20', G: '#8b2440', T: '#cf5668', P: '#ee9390', N: '#1d1728', H: '#6d6680', I: '#ffc23d', J: '#c97f1c', Q: '#7a1f33', V: '#d98d85', A: '#d8c396', B: '#a58762', C: '#f6ebca', D: '#6b5047', O: '#2a2029', U: '#5a4b55' };
export const KEYS = Object.keys(INK);
const code = t => typeof t === 'number' ? t : 10 + KEYS.indexOf(t);
export class Pad {
  constructor(w = 150, h = 140, ox = 60, oy = 80) { Object.assign(this, { w, h, ox, oy, b: new Uint8Array(w * h).fill(255), a: 0, cx: 0, cy: 0, px: 0, py: 0 }); this.m = null; }
  // turn everything drawn next by ang around (px,py)
  turn(ang = 0, px = 0, py = 0) { this.a = ang; this.px = px; this.py = py; return this; }
  pt([x, y]) { const c = Math.cos(this.a), s = Math.sin(this.a), X = x - this.px, Y = y - this.py; let q = [this.px + X * c - Y * s, this.py + X * s + Y * c].map(v => v * (this.k || 1)); if (this.base) { const [A, B] = q, C = Math.cos(this.base), D = Math.sin(this.base); q = [A * C - B * D, A * D + B * C]; } return [q[0] + this.ox, q[1] + this.oy]; }
  set(x, y, t, clip) { x |= 0; y |= 0; if (x < 0 || y < 0 || x >= this.w || y >= this.h) return; const i = y * this.w + x; if (clip && !clip[i]) return; this.b[i] = code(t); }
  fill(P, t, clip) {
    const ys = P.map(p => p[1]);
    for (let y = Math.max(0, Math.floor(Math.min(...ys))); y <= Math.min(this.h - 1, Math.max(...ys)); y++) {
      const X = [], c = y + .5; P.forEach((a, i) => { const b = P[(i + 1) % P.length]; if ((a[1] <= c) !== (b[1] <= c)) X.push(a[0] + (c - a[1]) / (b[1] - a[1]) * (b[0] - a[0])); });
      X.sort((a, b) => a - b); for (let k = 0; k + 1 < X.length; k += 2) for (let x = Math.max(0, Math.ceil(X[k] - .5)); x <= X[k + 1] - .5; x++) this.set(x, y, t, clip);
    }
    return this;
  }
  poly(P, t, clip) { return this.fill(P.map(p => this.pt(p)), t, clip); }
  // smooth closed shape through the points
  blob(P, t, clip) { return this.fill(curve(P, true).map(p => this.pt(p)), t, clip); }
  // tapering stroke
  line(P, t, w = 1.2, w2 = w, clip) {
    const C = curve(P, false); C.forEach((p, i) => { const q = this.pt(p), r = (w + (w2 - w) * i / C.length) / 2; if (r <= .62) return this.set(q[0], q[1], t, clip);
      for (let y = Math.floor(q[1] - r); y <= q[1] + r; y++) for (let x = Math.floor(q[0] - r); x <= q[0] + r; x++) if ((x + .5 - q[0]) ** 2 + (y + .5 - q[1]) ** 2 <= r * r) this.set(x, y, t, clip); }); return this;
  }
  mask() { return this.b.map(v => v === 255 ? 0 : 1); }
  only(fn) { const keep = this.b; this.b = new Uint8Array(this.w * this.h).fill(255); fn(); const m = this.mask(); const top = this.b; this.b = keep; top.forEach((v, i) => { if (v !== 255) this.b[i] = v; }); return m; }
}
export function curve(P, closed, n = 10) {
  const out = [], N = P.length, g = i => closed ? P[(i + N) % N] : P[Math.max(0, Math.min(N - 1, i))];
  for (let i = 0; i < (closed ? N : N - 1); i++) for (let k = 0; k < n; k++) { const t = k / n, a = g(i - 1), b = g(i), c = g(i + 1), d = g(i + 2); out.push([0, 1].map(j => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3))); }
  if (!closed) out.push(P[N - 1]); return out;
}
