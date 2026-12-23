// The tall home strips of the small lab, in dots (two to a unit), in the same form as low-buttons.js.
// 'farm strip' is 80 by 35 units: a big barn at each end, a silo, hay and a fence, quiet in the middle where face and name lie. 'stone rim' is 91 by 33 units: see-through inside, today's stones with taller sides.
import { draw } from '../r5/ink.js';
const [FACE, HILL, NEAR, RED, TRIM, ROOF, WHITE, FENCE, HAY, STRAW] = ['#a03c34', '#8c322c', '#7b2822', '#c9564b', '#e58a76', '#5c1d18', '#f3dcb0', '#d98a7d', '#d9a24a', '#b07a30'];
const barn = (p, x, y) => { // 30 wide, 34 high, its feet at y
  p.path(`M${x + 1} ${y}V${y - 18}L${x + 5} ${y - 28}L${x + 15} ${y - 34}L${x + 25} ${y - 28}L${x + 29} ${y - 18}V${y}Z`, RED);
  p.stroke(`M${x - 1} ${y - 16}L${x + 4} ${y - 28}L${x + 15} ${y - 35}L${x + 26} ${y - 28}L${x + 31} ${y - 16}`, ROOF, 3);
  p(x + 11, y - 27, 8, 6, WHITE); p(x + 13, y - 25, 4, 4, ROOF); // the hatch of the hay loft
  p(x + 8, y - 15, 14, 15, WHITE); p(x + 10, y - 13, 10, 13, RED); p.line(x + 10, y - 13, x + 19, y - 1, WHITE, 2); p.line(x + 19, y - 13, x + 10, y - 1, WHITE, 2);
};
const farm = (p) => {
  p.ground((x) => 17 + 4 * Math.sin(x / 21 + 1), HILL); p.ground((x) => 9 + 2 * Math.sin(x / 15), NEAR);
  p(38, 26, 9, 36, TRIM); p(38, 26, 3, 36, RED); p.disc(42.5, 26, 4.5, ROOF); for (const y of [36, 46]) p(38, y, 9, 1, RED); // the silo behind the left barn
  for (const y of [50, 56]) p(48, y, 74, 2, FENCE); for (let x = 52; x < 122; x += 14) p(x, 46, 3, 16, FENCE);
  barn(p, 7, 62); barn(p, 123, 62);
  p.disc(112, 57, 6, HAY); p.disc(112, 57, 3.5, STRAW); p.disc(112, 57, 1.8, HAY);
};
const hash = (x, y) => { const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return n - Math.floor(n); };
const rim = (p) => { const [w, h, round] = [91, 33, 9];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const [dx, dy] = [Math.max(round - x, x - (w - 1 - round), 0), Math.max(round - y, y - (h - 1 - round), 0)], deep = dx && dy ? round - Math.hypot(dx, dy) : Math.min(x, y, w - 1 - x, h - 1 - y);
    if (deep < -1 || deep >= 2.7) continue;
    p(x * 2, y * 2, 2, 2, deep >= .9 && hash(x >> 2, y >> 1) > .82 ? '#5f5a66' : (x + y) % 23 === 0 ? '#46414f' : deep < .9 ? '#e6e0ec' : '#a9a3b4');
  } };
export const HOMES = { 'farm strip': [160, 70, [FACE, ROOF], farm], 'stone rim': [182, 66, null, rim] };
export const made = (id) => { const [w, h, face, f] = HOMES[id]; return draw(w, h, (p) => { if (face) p(0, 0, w, h, face[0]); f(p); }); };
export const ALL = Object.keys(HOMES).map((id) => [id, made(id)]);
