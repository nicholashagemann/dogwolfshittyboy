// Play and How to play, in the family of the other menu buttons. 186 by 68 dots, like COVERS in things.js: [[face, ledge], draw].
import { hash } from './ink.js';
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
