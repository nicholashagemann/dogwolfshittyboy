// Backgrounds for the attack cards (9): the same whatever animal is playing, in the card's own colour, a little darker or lighter than its face. Each is a family of six, one for every kind of attack.
import { bayer, draw, hash, mix } from './ink.js';
const KINDS = ['bite', 'leg', 'body', 'call', 'special', 'guard'], each = (f) => (id, face) => (p) => { const dark = mix(face[0], face[1], .42), deep = mix(face[0], face[1], .75), pale = mix(face[0], '#ffffff', .13); f(p, { id, dark, deep, pale }); };
// what the blow leaves behind, large and cut off by the edge
const SHAPES = {
  bite: (p, c) => { for (let k = 0; k < 6; k++) { const x = 66 + k * 22, tall = [26, 34, 30, 38, 30, 26][k]; p.path(`M${x} 0 L${x + 20} 0 L${x + 10} ${tall} Z`, c); p.path(`M${x + 11} 68 L${x + 31} 68 L${x + 21} ${68 - tall * .62} Z`, c); } },
  leg: (p, c) => { for (let k = 0; k < 4; k++) { const x = 74 + k * 27, a = [6, -4, -2, 8][k], b = [60, 72, 68, 56][k]; p.path(`M${x + 34} ${a} Q${x + 22} ${(a + b) / 2 - 6} ${x} ${b} Q${x + 34} ${(a + b) / 2 + 8} ${x + 34} ${a} Z`, c); } },
  body: (p, c) => { p.path('M136 24 L146 28 L150 36 L142 42 L132 40 L127 32 Z', c); for (const d of ['M144 28 L156 20 L154 12 L170 2 L174 -4', 'M149 36 L164 38 L170 48 L190 50', 'M166 40 L178 32 L190 30', 'M142 41 L146 54 L138 60 L142 72', 'M131 39 L118 48 L120 58 L106 72', 'M119 48 L104 46 L92 54', 'M128 31 L112 26 L108 16 L92 10', 'M137 24 L132 12 L138 6 L134 -4', 'M155 14 L146 8 L148 -2']) p.stroke(d, c, 3); },
  call: (p, c) => { for (const r of [24, 42, 60, 78, 96]) for (let y = 0; y < p.h; y++) for (let x = 60; x < p.w; x++) { const d = Math.hypot(x - 52, y - 34); if (d > r && d < r + 7) p(x, y, 1, 1, c); } },
  special: (p, c) => { for (const [x, y, r] of [[150, 30, 34], [96, 12, 13], [102, 54, 10], [180, 62, 12]]) p.path(`M${x} ${y - r} Q${x + r * .16} ${y - r * .16} ${x + r} ${y} Q${x + r * .16} ${y + r * .16} ${x} ${y + r} Q${x - r * .16} ${y + r * .16} ${x - r} ${y} Q${x - r * .16} ${y - r * .16} ${x} ${y - r} Z`, c); },
  guard: (p, c) => { for (let r = 0; r < 5; r++) for (let k = 0; k < 7; k++) { const x = 66 + k * 22 + (r % 2) * 11, y = r * 15 - 4; p.stroke(`M${x} ${y} Q${x} ${y + 15} ${x + 11} ${y + 17} Q${x + 22} ${y + 15} ${x + 22} ${y}`, c, 2.4); } },
};
const HIDES = { // skin and fur close up
  bite: (p, c) => { for (let r = 0; r < 6; r++) for (let k = 0; k < 13; k++) { const x = k * 16 + (r % 2) * 8, y = r * 12; p.path(`M${x} ${y} L${x + 9} ${y} L${x + 2} ${y + 11} Z`, c); } },
  leg: (p, c) => { for (let r = 0; r < 7; r++) for (let k = 0; k < 9; k++) { const x = k * 24 + (r % 2) * 12, y = r * 10 + 4; p.stroke(`M${x} ${y} Q${x + 7} ${y + 5} ${x + 15} ${y}`, c, 2); } },
  body: (p, c) => { for (let k = 0; k < 9; k++) p.path(`M${k * 24} 0 Q${k * 24 + 14} 20 ${k * 24 + 4} 36 Q${k * 24 - 4} 52 ${k * 24 + 6} 70 L${k * 24 + 12} 70 Q${k * 24 + 6} 52 ${k * 24 + 13} 36 Q${k * 24 + 22} 20 ${k * 24 + 8} 0 Z`, c); },
  call: (p, c) => { for (let r = 0; r < 5; r++) for (let k = 0; k < 11; k++) p.disc(k * 20 + (r % 2) * 10, r * 16 + 2, 3 + hash(k, r) * 3, c); },
  special: (p, c) => { for (let r = 0; r < 4; r++) for (let k = 0; k < 7; k++) { const x = k * 30 + (r % 2) * 15 + hash(k, r) * 6, y = r * 19 + 6; p.stroke(`M${x - 6} ${y} a6 6 0 1 0 12 0 a6 6 0 1 0 -12 0 Z`, c, 3.4); } },
  guard: (p, c) => { for (let r = 0; r < 6; r++) for (let k = 0; k < 10; k++) { const x = k * 20 + (r % 2) * 10, y = r * 12 - 3; p.stroke(`M${x} ${y} Q${x} ${y + 12} ${x + 10} ${y + 14} Q${x + 20} ${y + 12} ${x + 20} ${y}`, c, 2); } },
};
const layer = (p, f, c) => p.g.drawImage(draw(p.w, p.h, (q) => { q.h = p.h; q.w = p.w; f(q, c); }), 0, 0);
const fadeLeft = (p, f, c, from = 58, to = 118) => p.g.drawImage(draw(p.w, p.h, (q) => { q.w = p.w; q.h = p.h; f(q, c); q.cut((z) => { for (let y = 0; y < p.h; y++) for (let x = 0; x < to; x++) if (bayer(x, y) >= (x - from) / (to - from)) z(x, y, 1, 1, '#000'); }); }), 0, 0);
export const BACKS = {
  '9d': ['What the blow leaves', 'Teeth, claw marks, a crack, sound, sparks, scales', each((p, { id, dark }) => layer(p, SHAPES[id], dark))],
  '9e': ['The same, fading in', 'Like the mutation buttons', each((p, { id, deep }) => fadeLeft(p, SHAPES[id], deep))],
  '9f': ['Hides', 'Fur, wrinkles, stripes, spots, rings, scales, all over', each((p, { id, dark }) => layer(p, HIDES[id], dark))],
  '9g': ['Rays from the sign', 'One pattern for all', each((p, { dark }) => { for (let k = 0; k < 18; k += 2) { const a = k / 18 * 6.283 + .12, b = a + .349; p.path(`M28 26 L${28 + Math.cos(a) * 240} ${26 + Math.sin(a) * 240} L${28 + Math.cos(b) * 240} ${26 + Math.sin(b) * 240} Z`, dark); } })],
  '9h': ['Dots, darker to the right', 'One pattern for all', each((p, { deep }) => { for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) if (bayer(x, y) < (x - 40) / 190) p(x, y, 1, 1, deep); })],
};
export { KINDS };
