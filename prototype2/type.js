// One pixel alphabet, two grains: chunky for the title, smoothed to the fine grid for everything you read.
const FONT = { a:'2054545478', b:'7f48444438', c:'3844444420', d:'384444487f', e:'3854545418', f:'087e090102', g:'0c5252523e', h:'7f08040478', i:'00447d4000', j:'2040443d00', k:'7f10284400', l:'00417f4000', m:'7c04180478', n:'7c08040478', o:'3844444438', p:'7c14141408', q:'081414187c', r:'7c08040408', s:'4854545420', t:'043f444020', u:'3c4040207c', v:'1c2040201c', w:'3c4030403c', x:'4428102844', y:'0c5050503c', z:'4464544c44',
  0:'3e5149453e', 1:'00427f4000', 2:'4261514946', 3:'2141454b31', 4:'1814127f10', 5:'2745454539', 6:'3c4a494930', 7:'0171090503', 8:'3649494936', 9:'064949291e', '-':'0808080808', '.':'0060600000', '!':'00005f0000', '/':'2010080402', "'":'0005030000', '?':'0201510906', ' ':'0000000000' };
const glyph = {}; for (const k in FONT) glyph[k] = FONT[k].match(/../g).map(h => parseInt(h, 16));
const trim = c => { const a = glyph[c] || glyph[' ']; if (c === ' ') return [0, 0, 0]; let i = 0, j = 5; while (!a[i]) i++; while (!a[j - 1]) j--; return a.slice(i, j); };
const smooth = {};   // each letter doubled with its corners cut, so strokes stay 2px but curves read as curves
function fine(c) {
  if (smooth[c]) return smooth[c]; const G = trim(c), w = G.length, on = (x, y) => x >= 0 && x < w && y >= 0 && y < 8 && G[x] >> y & 1, out = [];
  for (let y = 0; y < 8; y++) for (let x = 0; x < w; x++) { const P = on(x, y), A = on(x, y - 1), B = on(x + 1, y), C = on(x - 1, y), D = on(x, y + 1), q = [P, P, P, P];
    if (C === A && C !== D && A !== B) q[0] = A; if (A === B && A !== C && B !== D) q[1] = B; if (D === C && D !== B && C !== A) q[2] = C; if (B === D && B !== A && D !== C) q[3] = D;
    q.forEach((v, i) => v && out.push([x * 2 + (i & 1), y * 2 + (i >> 1)])); }
  return smooth[c] = { w: w * 2, px: out };
}
export const width = t => [...String(t)].reduce((n, c) => n + trim(c).length * 2 + 2, -2);
export function text(g, t, x, y, col, o = {}) {
  t = String(t); const z = o.size || 1; if (o.align === 'right') x -= width(t) * z; if (o.align === 'mid') x -= width(t) * z >> 1;
  const pass = (dx, dy, c) => { g.fillStyle = c; let X = x; for (const ch of t) { const f = fine(ch); for (const [a, b] of f.px) g.fillRect(X + a * z + dx, y + b * z + dy, z, z); X += (f.w + 2) * z; } };
  if (o.edge) for (const [a, b] of [[-2, 0], [2, 0], [0, -2], [0, 2], [2, 2], [-2, 2]]) pass(a, b, o.edge); pass(0, 0, col);
}
export function title(g, parts, x, y) { for (const [t, col] of parts) { g.fillStyle = col; for (const ch of t) { const G = trim(ch); G.forEach((b, i) => { for (let k = 0; k < 8; k++) if (b >> k & 1) g.fillRect(x + i * 2, y + k * 2, 2, 2); }); x += (G.length + 1) * 2; } } }
