// Play and How to play, in the family of the other menu buttons. 186 by 68 dots, like COVERS in things.js: [[face, ledge], draw].
import { hash } from './ink.js';
import { PLAYING } from './playing.js';
const dog = (p, name, x, foot) => { const { rows, colours } = PLAYING[name]; p.map(x, foot - rows.length, rows, colours); };
const ball = (p, x, y, r = 7) => { p.disc(x, y, r + 1, '#5a1420'); p.disc(x, y, r, '#e0424a'); p.stroke(`M${x - r + 1} ${y - 2} Q${x} ${y + 4} ${x + r - 1} ${y - 2}`, '#fff6e6', 1.6); p.disc(x - 2, y - r * .5, 1.6, '#ff9a94'); };
const puffs = (p, spots, c) => { for (const [x, y, r] of spots) p.disc(x, y, r, c); };
const meadow = (p, back, mid, front) => { p.ground((x) => 20 + Math.sin(x / 26 + 1) * 5, back); p.ground((x) => 11 + Math.sin(x / 19) * 2, mid); p.ground((x) => 3 + hash(x) * 6, front); };
const paw = (p, x, y, c, s = 1) => { const q = p.at(x, y, s); q.path('M0 0 Q6 0 8 6 Q9 11 4 11 L0 10 L-4 11 Q-9 11 -8 6 Q-6 0 0 0 Z', c); for (const [a, b] of [[-9, -1], [-3.6, -5], [3.6, -5], [9, -1]]) q.disc(a, b, 2.5, c, 1.3); };
export const MENUS = {
  // a dog that wants to play, and its ball
  play: [['#3f8f4a', '#1f5230'], (p) => { const { w, h } = p;
    p.disc(150, 12, 40, '#4a9c54'); p.disc(150, 12, 26, '#58aa5e');
    p.ground((x) => 24 + Math.sin(x / 26 + 1) * 5, '#347a40'); p.ground((x) => 12 + Math.sin(x / 19) * 2, '#28663a');
    for (const [x, y] of [[4, 34], [9, 24], [15, 17], [22, 15], [29, 19], [34, 28], [38, 40]]) p(x, y, 2, 2, '#d8f0b0');
    p.disc(44, h - 16, 9, '#5a1420'); p.disc(44, h - 16, 8, '#e0424a'); p.stroke(`M37 ${h - 19} Q44 ${h - 13} 51 ${h - 19}`, '#fff6e6', 2); p.disc(41, h - 20, 2, '#ff9a94');
    const q = p.at(w - 40, h - 11), o = '#1c1420', c = '#c98a52', l = '#e8bc84';
    const dog = (d, k) => q.path(d, k);
    dog('M27 1 L20 1 L19 -14 Q8 -12 -4 -3 L-16 1 L-28 1 L-28 -3 L-19 -5 L-14 -11 L-22 -11 Q-29 -12 -29 -17 L-22 -22 Q-20 -29 -12 -29 Q-5 -28 -3 -21 Q8 -26 17 -31 Q21 -36 20 -45 Q22 -49 26 -46 Q30 -36 26 -28 Q31 -22 29 -12 Z', o);
    dog('M25 -1 L22 -1 L21 -16 Q8 -14 -5 -5 L-16 -1 L-26 -1 L-18 -4 L-11 -12 L-22 -13 Q-27 -14 -27 -16.4 L-21 -20.6 Q-19 -27 -12 -27 Q-6 -26 -5 -18 Q8 -24 18.6 -29.6 Q23 -36 22.4 -45 Q24 -46 25 -44 Q28 -36 24 -28 Q29 -22 27 -13 Z', c);
    dog('M-5 -18 Q8 -24 18.6 -29.6 L24 -27 Q12 -21 -3 -13 Z', l); dog('M-13 -27 Q-6 -27 -5 -19 L-7 -12 Q-12 -14 -12 -20 Z', '#7a4a2c'); q.dot(-29, -18, 4, 3, o); q.dot(-19, -22, 2, 3, o); dog('M-24 -13 L-18 -13 Q-18 -7 -21 -7 Q-24 -8 -24 -13 Z', '#ee8d86');
    p.ground((x) => 4 + hash(x) * 6, '#1f5230'); }],
  playA: [['#3f93b8', '#1c5230'], (p) => { const { h } = p; puffs(p, [[128, 14, 7], [138, 11, 9], [149, 15, 6]], '#7fc0d6'); p(122, 15, 33, 6, '#7fc0d6'); meadow(p, '#4f9c58', '#38803f', '#24602f'); // up it goes
    for (const [x, y] of [[176, 47], [181, 34], [178, 24]]) p.disc(x, y, 1.2, '#dff0e8'); dog(p, 'leap', 4, h - 1); ball(p, 158, 20); p.ground((x) => 1 + hash(x, 2) * 4, '#1c5230'); }],
  playB: [['#3f8f4a', '#1f5230'], (p) => { const { h } = p; p.disc(150, 12, 40, '#4a9c54'); p.disc(150, 12, 26, '#58aa5e'); meadow(p, '#347a40', '#2d7039', '#28663a'); // come on then
    dog(p, 'bow', 4, h - 5); ball(p, 152, h - 14, 8); p.ground((x) => 2 + hash(x) * 5, '#1f5230'); }],
  playC: [['#7a9a3a', '#40541c'], (p) => { const { h } = p; p.disc(140, 8, 24, '#8fae48'); meadow(p, '#66862f', '#587628', '#4a6622'); // the bone of somebody much bigger
    const y = h - 13; p.stroke(`M66 ${y} L160 ${y - 5}`, '#3a3020', 12); for (const [a, b] of [[164, y - 11], [166, y + 1]]) p.disc(a, b, 8.4, '#3a3020'); p.stroke(`M66 ${y} L160 ${y - 5}`, '#f3e6c8', 9.4); p.stroke(`M68 ${y + 3} L158 ${y - 2}`, '#cdb88e', 2.6); for (const [a, b] of [[164, y - 11], [166, y + 1]]) p.disc(a, b, 7, '#f3e6c8'); dog(p, 'chew', 2, h - 4); p.ground((x) => 2 + hash(x) * 5, '#40541c'); }],
  playD: [['#3f8f4a', '#1f5230'], (p) => { const { h } = p; p.disc(40, 10, 34, '#4a9c54'); p.disc(40, 10, 22, '#58aa5e'); meadow(p, '#347a40', '#2d7039', '#28663a'); // got it, and not giving it back
    puffs(p, [[80, h - 9, 5], [70, h - 11, 4], [60, h - 8, 3], [50, h - 11, 2]], '#b9d69a'); dog(p, 'run', 92, h - 4); ball(p, 170, 27, 5); p.ground((x) => 2 + hash(x) * 5, '#1f5230'); }],
  // the plan for the fight, in chalk
  howto: [['#2f4f4a', '#1a2e2c'], (p) => { const { w, h } = p, k = '#dfeee6', y = '#ffd268', r = '#ff9a94';
    for (let i = 0; i < 26; i++) p(hash(i, 1) * w, hash(i, 2) * h, 8 + hash(i, 3) * 20, 1, '#36584f');
    paw(p, 24, 40, k, 1.15);
    const dash = (d, c, long) => { const e = document.createElementNS('http://www.w3.org/2000/svg', 'path'); e.setAttribute('d', d); const n = e.getTotalLength(); for (let at = 0; at < n - long; at += long * 2) { const a = e.getPointAtLength(at), b = e.getPointAtLength(at + long); p.stroke(`M${a.x} ${a.y} L${b.x} ${b.y}`, c, 1.8); } };
    dash('M32 26 Q60 4 96 9 Q128 12 142 22', y, 4); p.stroke('M135 24 L144 24 L142 15', y, 2);
    p.stroke('M150 26 L166 42 M166 26 L150 42', r, 2.8);
    p.stroke('M46 52 Q42 58 48 60 Q55 60 53 54 Q50 50 46 52', k, 1.8); p.stroke('M132 53 L140 61 M140 53 L132 61', r, 1.8);
    dash('M59 57 Q90 62 124 57', k, 4);
    p(0, h - 4, w, 4, '#8a5a30'); p(0, h - 4, w, 1, '#b98250'); p(150, h - 6, 12, 2, '#fff6e6'); p(166, h - 6, 7, 2, y); }],
};
