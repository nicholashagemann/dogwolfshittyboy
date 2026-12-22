// The 5x7 pixel lettering from the first art test, with a clearer g.
const FONT = { a:'2054545478', b:'7f48444438', c:'3844444420', d:'384444487f', e:'3854545418', f:'087e090102', g:'18a4a4a47c', h:'7f08040478', i:'00447d4000', j:'2040443d00', k:'7f10284400', l:'00417f4000', m:'7c04180478', n:'7c08040478', o:'3844444438', p:'fc24242418', q:'18242424fc', r:'7c08040408', s:'4854545420', t:'043f444020', u:'3c4040207c', v:'1c2040201c', w:'3c4030403c', x:'4428102844', y:'1ca0a0a07c', z:'4464544c44',
  0:'3e5149453e', 1:'00427f4000', 2:'4261514946', 3:'2141454b31', 4:'1814127f10', 5:'2745454539', 6:'3c4a494930', 7:'0171090503', 8:'3649494936', 9:'064949291e', '%':'2313086462', ' ':'0000000000' };
const glyph = {}; for (const k in FONT) glyph[k] = FONT[k].match(/../g).map(h => parseInt(h, 16));
const trim = c => { const a = glyph[c] || glyph[' ']; if (c === ' ') return [0, 0, 0]; let i = 0, j = 5; while (!a[i]) i++; while (!a[j - 1]) j--; return a.slice(i, j); };
export const width = t => [...String(t)].reduce((n, c) => n + trim(c).length + 1, -1);
export function text(g, t, x, y, col, o = {}) {
  t = String(t); const z = o.size || 1; if (o.align === 'right') x -= width(t) * z; if (o.align === 'mid') x -= width(t) * z >> 1; x = Math.round(x); y = Math.round(y);
  const pass = (dx, dy, c) => { g.fillStyle = c; let X = x; for (const ch of t) { const G = trim(ch); G.forEach((b, i) => { for (let k = 0; k < 8; k++) if (b >> k & 1) g.fillRect(X + i * z + dx, y + k * z + dy, z, z); }); X += (G.length + 1) * z; } };
  if (o.edge) for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1], [1, 1], [-1, -1], [1, -1], [-1, 1]]) pass(a, b, o.edge); pass(0, 0, col);
}
