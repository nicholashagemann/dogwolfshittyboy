// Play and How to play, in the family of the other menu buttons. 186 by 68 dots, like COVERS in things.js: [[face, ledge], draw].
import { hash } from './ink.js';
import { PLAYING } from './playing.js';
const dog = (p, name, x, foot) => { const { rows, colours } = PLAYING[name]; p.map(x, foot - rows.length, rows, colours); };
const ball = (p, x, y, r = 7) => { p.disc(x, y, r + 1, '#5a1420'); p.disc(x, y, r, '#e0424a'); p.stroke(`M${x - r + 1} ${y - 2} Q${x} ${y + 4} ${x + r - 1} ${y - 2}`, '#fff6e6', 1.6); p.disc(x - 2, y - r * .5, 1.6, '#ff9a94'); };
const puffs = (p, spots, c) => { for (const [x, y, r] of spots) p.disc(x, y, r, c); };
const meadow = (p, back, mid, front) => { p.ground((x) => 20 + Math.sin(x / 26 + 1) * 5, back); p.ground((x) => 11 + Math.sin(x / 19) * 2, mid); p.ground((x) => 3 + hash(x) * 6, front); };
const paw = (p, x, y, c, s = 1) => { const q = p.at(x, y, s); q.path('M0 0 Q6 0 8 6 Q9 11 4 11 L0 10 L-4 11 Q-9 11 -8 6 Q-6 0 0 0 Z', c); for (const [a, b] of [[-9, -1], [-3.6, -5], [3.6, -5], [9, -1]]) q.disc(a, b, 2.5, c, 1.3); };
export const MENUS = {
  // it has the ball, and it is not giving it back
  play: [['#3f93b8', '#1c5230'], (p) => { const { h } = p; puffs(p, [[60, 12, 6], [69, 9, 8], [79, 13, 5]], '#7fc0d6'); p(55, 12, 29, 6, '#7fc0d6'); meadow(p, '#4f9c58', '#38803f', '#24602f');
    puffs(p, [[80, h - 9, 5], [70, h - 11, 4], [60, h - 8, 3], [50, h - 11, 2]], '#a8d09a'); dog(p, 'run', 92, h - 4); ball(p, 170, 27, 5); p.ground((x) => 1 + hash(x, 2) * 4, '#1c5230'); }],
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
