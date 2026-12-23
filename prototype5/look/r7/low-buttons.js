// The five low buttons of the lab, in the same form as plain.js: [width, height, [face, ledge], draw], in dots (two to a unit). The height is the button without its ledge (2 units): 108 by 18 is 216 by 32, 62 by 13 is 124 by 22.
// Goes in r6/, beside plain.js: import { LOWS } from './low-buttons.js' and spread it into PLAIN. The colours are those of the tall drawings (COVERS and MENUS in r5). The words are written by the game, in the middle of the button; no picture reaches behind them.
// The dark line and the rim cover the outer 4 dots on every side.
import { draw, hash, mix } from '../r5/ink.js';
// two strands over 24 dots from one crossing to the next, 8 dots up and down; the one in front changes at every crossing
const helix = (p, from, [c, d]) => { for (const k of [5, 11, 17, 29, 35, 41]) { const a = Math.abs(Math.sin((k + 1) * Math.PI / 24)) * 8; p(from + k, 16 - a, 2, a * 2, '#6a5cb0'); }
  for (let i = 0; i < 48; i++) { const t = (i + .5) * Math.PI / 24, a = Math.sin(t) * 8, one = [15 + a, c], two = [15 - a, d]; for (const [y, v] of Math.cos(t) > 0 ? [two, one] : [one, two]) { p(from + i, y - 1, 1, 5, mix(v, '#1f1844', .45)); p(from + i, y, 1, 3, v); p(from + i, y, 1, 1, mix(v, '#ffffff', .5)); } } };
const RUNNER = ['............................#..#..', '...........................##.##..', '..........................#######.', '.##......................#########', '.####.....########################', '..#####.########################..', '....###########################...', '......########################....', '......#######################.....', '.....########################.....', '.....##########.....##########....', '....######.####.......#########...', '...####.....###.........###.####..', '..###......###...........###..###.', '.###......###.............###..###', '###......###...............##...##'];
const TROPHY = ['..kkkkkkkkkk..', 'hhkclllcccdkhh', 'h.kclllccddk.h', 'h.kcllcccddk.h', 'hhkcllcccddkhh', '..kcclcccddk..', '...kccccddk...', '....kcccdk....', '.....kcdk.....', '....kkcdkk....', '...kccccddk...', '...kkkkkkkk...'], GOLD = { k: '#4a2f05', h: '#d9992e', c: '#ffd268', l: '#fff4cf', d: '#e0a83a' };
const STONE = ['...llllll...', '.llssssssss.', '.lssssssssd.', 'lssssccssssd', 'lssssccssssd', 'lssccccccssd', 'lssccccccssd', 'lssssccssssd', 'lssssccssssd', 'lssssccssssd', 'lssssssssssd', 'lssssssssssd'];
const PRINT = ['....##..##....', '...###..###...', '...###..###...', '##.###..###.##', '###.#....#.###', '###...##...###', '.##..####..##.', '....######....', '...########...', '..##########..', '..##########..', '...###..###...'];
const MISS = ['##.......##', '###.....###', '.###...###.', '..###.###..', '...#####...', '....###....', '...#####...', '..###.###..', '.###...###.', '###.....###', '##.......##'];
export const LOWS = {
  // two strands of one animal, two of another, and the word between them
  'low union': [216, 32, ['#3a2f6e', '#1f1844'], (p) => { helix(p, 4, ['#ff8a5a', '#6fd0ff']); helix(p, 164, ['#e06ad0', '#b07aff']); }],
  // sunrise at the left, already running at the right. This one has a tail: so small, it is what tells it from a hill
  'low begin': [216, 32, ['#c2701f', '#74390a'], (p) => { const ray = '#d98a35'; p(43, 4, 2, 5, ray); for (const d of ['M56 12 L62 6', 'M61 18 L74 13']) { p.stroke(d, ray, 2); p.stroke(d, ray, 2, { flip: 88 }); } p.disc(44, 24, 13, '#ffe08a'); p.disc(43, 23, 9.5, '#fff0b8');
    p.ground((x) => 8.5 + Math.sin(x / 24 + 2) * 1.5, '#7a3d0f'); p.ground((x) => 6 + Math.sin(x / 15), '#5f2d0a'); p.map(155, 9, RUNNER, { '#': '#40200a' }); }],
  'low brags': [124, 22, ['#8a5f16', '#513506'], (p) => { for (const x of [12, 98]) p.map(x, 5, TROPHY, GOLD); }],
  // a grave at the left, the moon at the right
  'low record': [124, 22, ['#4c5468', '#292e3c'], (p) => { p(95, 6, 1, 1, '#aab4cc'); p(115, 13, 1, 1, '#aab4cc'); p.disc(106, 10, 5, '#e6ecf8'); p(103, 7, 2, 2, '#c3cce0'); p(107, 10, 2, 2, '#c3cce0'); p(105, 13, 1, 1, '#c3cce0'); p.map(12, 5, STONE, { l: '#aab4cc', s: '#79839b', d: '#626c84', c: '#3f475a' }); p.ground((x) => 5 + hash(x) * 1.4, '#232838'); }],
  // chalk: your paw, and where it goes
  'low howto': [124, 22, ['#2f4f4a', '#1a2e2c'], (p) => { p.map(10, 5, PRINT, { '#': '#dfeee6' }); p.map(102, 5, MISS, { '#': '#ff9a94' }); }],
};
export const made = (id) => { const [w, h, face, f] = LOWS[id]; return draw(w, h, (p) => { p(0, 0, w, h, face[0]); f(p); }); };
export const ALL = Object.keys(LOWS).map((id) => [id, made(id)]);
