// Backgrounds for the attack cards (9): the same whatever animal is playing, in the card's own colour, a little darker or lighter than its face. Each is a family of six, one for every kind of attack.
import { bayer, draw, hash, mix } from './ink.js';
const SPLIT = { kickB: 'kick', punchC: 'punch' }, each = (f) => (id, face, art) => (p) => { const dark = mix(face[0], face[1], .42), deep = mix(face[0], face[1], .75), pale = mix(face[0], '#ffffff', .13); f(p, { id: SPLIT[art] ?? id, dark, deep, pale }); };
// what the blow leaves behind, large and cut off by the edge
const SHAPES = {
  bite: (p, c) => { for (let k = 0; k < 6; k++) { const x = 66 + k * 22, tall = [26, 34, 30, 38, 30, 26][k]; p.path(`M${x} 0 L${x + 20} 0 L${x + 10} ${tall} Z`, c); p.path(`M${x + 11} 68 L${x + 31} 68 L${x + 21} ${68 - tall * .62} Z`, c); } },
  leg: (p, c, lit, wet) => { for (const [x, top, tall, lean, wide] of [[104, 6, 44, 20, 7], [126, -4, 66, 27, 9.4], [150, -6, 72, 29, 9.8], [175, 4, 56, 23, 7.6]]) { // cuts: thin at both ends, torn at the edges, wet inside
    const mid = (t) => [x + lean * (.5 - t) - Math.sin(t * Math.PI) * 3, top + tall * t], half = (t, s) => Math.sin(t * Math.PI) ** .7 * wide * .5 * (1 + (hash(Math.floor(t * 13), x + s) - .5) * .5), side = (s, grow) => Array.from({ length: 27 }, (_, n) => { const t = n / 26, [a, b] = mid(t); return [a + s * half(t, s) * grow, b]; });
    const cut = (grow) => `M${[...side(-1, grow), ...side(1, grow).reverse()].map((q) => q.join(' ')).join(' L')} Z`; p.path(cut(1.45), lit); p.path(cut(1), c); p.path(cut(.42), wet);
    const [a, b] = mid(.9); p(a - 1, b + 6, 2, 5, c); p(a - 1, b + 13, 2, 2, c); } },
  body: (p, c) => { p.path('M136 24 L146 28 L150 36 L142 42 L132 40 L127 32 Z', c); for (const d of ['M144 28 L156 20 L154 12 L170 2 L174 -4', 'M149 36 L164 38 L170 48 L190 50', 'M166 40 L178 32 L190 30', 'M142 41 L146 54 L138 60 L142 72', 'M131 39 L118 48 L120 58 L106 72', 'M119 48 L104 46 L92 54', 'M128 31 L112 26 L108 16 L92 10', 'M137 24 L132 12 L138 6 L134 -4', 'M155 14 L146 8 L148 -2']) p.stroke(d, c, 3); },
  call: (p, c) => { for (const r of [24, 42, 60, 78, 96]) for (let y = 0; y < p.h; y++) for (let x = 60; x < p.w; x++) { const d = Math.hypot(x - 52, y - 34); if (d > r && d < r + 7) p(x, y, 1, 1, c); } },
  kick: (p, c) => { for (const [x, y, s, a] of [[140, 34, 2.5, -.3], [92, 14, 1.1, .2], [96, 56, 1.1, -.1]]) for (const o of [1, -1]) { const at = (u, v) => `${x + (u * Math.cos(a) - v * Math.sin(a)) * s} ${y + (u * Math.sin(a) + v * Math.cos(a)) * s}`; p.path(`M${at(o * 1.4, -11)} Q${at(o * 11, -11)} ${at(o * 11, 1)} Q${at(o * 10, 12)} ${at(o * 1.8, 12)} Q${at(o * .6, 0)} ${at(o * 1.4, -11)} Z`, c); } },
  punch: (p, c) => { p.path('M150 -8 L156 14 L178 2 L170 22 L192 28 L172 38 L184 60 L160 48 L152 74 L142 50 L118 62 L128 40 L98 34 L126 26 L114 4 L138 14 Z', c); for (const [x, y] of [[92, 12], [84, 52], [106, 62]]) p.path(`M${x} ${y - 6} L${x + 6} ${y} L${x} ${y + 6} L${x - 6} ${y} Z`, c); },
  special: (p, c) => { for (const [x, y, r] of [[150, 30, 34], [96, 12, 13], [102, 54, 10], [180, 62, 12]]) p.path(`M${x} ${y - r} Q${x + r * .16} ${y - r * .16} ${x + r} ${y} Q${x + r * .16} ${y + r * .16} ${x} ${y + r} Q${x - r * .16} ${y + r * .16} ${x - r} ${y} Q${x - r * .16} ${y - r * .16} ${x} ${y - r} Z`, c); },
  guard: (p, c) => { for (let r = 0; r < 5; r++) for (let k = 0; k < 7; k++) { const x = 66 + k * 22 + (r % 2) * 11, y = r * 15 - 4; p.stroke(`M${x} ${y} Q${x} ${y + 15} ${x + 11} ${y + 17} Q${x + 22} ${y + 15} ${x + 22} ${y}`, c, 2.4); } },
};
const fadeLeft = (p, f, c, from = 58, to = 118) => p.g.drawImage(draw(p.w, p.h, (q) => { q.w = p.w; q.h = p.h; f(q, c); q.cut((z) => { for (let y = 0; y < p.h; y++) for (let x = 0; x < to; x++) if (bayer(x, y) >= (x - from) / (to - from)) z(x, y, 1, 1, '#000'); }); }), 0, 0);
export const BACKS = {
  '9e': ['What the blow leaves', 'Fading in from the right', each((p, { id, dark, deep, pale }) => fadeLeft(p, (q, c) => SHAPES[id](q, c, pale, mix(deep, '#000000', .45)), deep))],
};
