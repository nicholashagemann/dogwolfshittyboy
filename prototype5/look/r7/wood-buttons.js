// The wooden buttons of the small lab, in the same form as low-buttons.js: [width, height, [face, ledge], draw], in dots (two to a unit), without the ledge.
// 'wood back' and 'wood done' are 130 by 35 units, the arrows 64 by 35. The game writes the word in the middle: "Back" and "Done". The arrows carry no word.
import { draw } from '../r5/ink.js';
const FACE = '#9a6233', LEDGE = '#5c3518', DARK = '#84512a', LIGHT = '#ad7440', CUT = '#4a2a12', CREAM = '#fbf3dc';
// A broad board over a narrow one, long grain that bends round a knot and stays away from the word, and light along the seam.
const SEAM = 50;
const boards = (p, w, h, knots, word = 0) => {
  const bend = (x, y) => knots.reduce((d, [kx, ky]) => { const a = Math.abs(x - kx), away = y - ky; return a > 18 || Math.abs(away) > 11 ? d : d + (away < 0 ? -1 : 1) * Math.cos(a / 18 * Math.PI / 2) * (6 - Math.abs(away) * .4); }, 0);
  for (const [y, from, to, c] of [[8, .08, .62, DARK], [14, .3, .96, LIGHT], [22, .04, .34, DARK], [22, .7, .97, DARK], [30, .03, .2, LIGHT], [30, .78, .96, DARK], [40, .05, .3, DARK], [42, .66, .95, LIGHT], [57, .1, .55, DARK], [62, .4, .92, DARK]]) for (let x = Math.round(from * w / 2) * 2; x < to * w; x += 2) if ((x + y * 13) % 74 > 5 && !(Math.abs(x - w / 2) < word && y > 18 && y < 48)) p(x, Math.round((y + bend(x, y)) / 2) * 2, 2, 2, c);
  for (const [x, y] of knots) { p.disc(x, y, 5, DARK); p.disc(x, y, 3, CUT); }
  p(0, SEAM, w, 2, CUT); p(0, SEAM + 2, w, 2, LIGHT);
};
const arrow = (long, half) => Array.from({ length: half * 2 }, (_, y) => { const off = Math.abs(y - half + .5), tip = Math.floor(off / 1) , shaft = off < half * .32; return Array.from({ length: long }, (_, x) => (x >= tip && (x <= half + 1 || shaft) ? '#' : '.')).join(''); });
const TICK = ['............##', '...........###', '..........###.', '##.......###..', '###.....###...', '.###...###....', '..###.###.....', '...#####......', '....###.......', '.....#........'];
const big = (rows, k) => rows.flatMap(row => Array.from({ length: k }, () => [...row].map(c => c.repeat(k)).join('')));
const flip = rows => rows.map(row => [...row].reverse().join(''));
const carved = (p, x, y, rows) => { p.map(x, y + 2, rows, { '#': CUT }); p.map(x, y, rows, { '#': CREAM }); }; // cut into the wood: its shadow lies under it
export const WOOD = {
  'wood back': [260, 70, [FACE, LEDGE], (p) => { boards(p, 260, 70, [[212, 24]], 50); carved(p, 26, 21, big(arrow(17, 7), 2)); }],
  'wood done': [260, 70, [FACE, LEDGE], (p) => { boards(p, 260, 70, [[50, 24]], 50); carved(p, 206, 25, big(TICK, 2)); }],
  'wood left': [128, 70, [FACE, LEDGE], (p) => { boards(p, 128, 70, [[108, 16]]); carved(p, 36, 17, big(arrow(28, 9), 2)); }],
  'wood right': [128, 70, [FACE, LEDGE], (p) => { boards(p, 128, 70, [[20, 16]]); carved(p, 36, 17, big(flip(arrow(28, 9)), 2)); }],
};
export const made = (id) => { const [w, h, face, f] = WOOD[id]; return draw(w, h, (p) => { p(0, 0, w, h, face[0]); f(p); }); };
export const ALL = Object.keys(WOOD).map((id) => [id, made(id)]);
