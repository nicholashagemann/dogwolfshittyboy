import * as kit from './kit.js';
import { art, bayer, canvas, disc, ground, hash, line, mix, putter, recolour, rgb, scatter } from './px.js';
import { closeUp, crop, eating, licking, own, shot } from './beasts.js';
import { ICONS } from './icons.js';
// Every other button. a: what the game has now. The rest: new. Each: [what it is, face, ledge, picture, words on the left?]
const now = (id) => (p, w, h, g) => g.drawImage(kit.coverOf(id, [w, h], false), 0, 0);
const right = (p, w, h, g, c, from = .1) => { scatter(c, (a) => (a - from) * 2.8); g.drawImage(c, w - c.width, h - c.height); };
const stars = (p, w, h, c, n = 12) => { for (let i = 0; i < n; i++) p(hash(i, 41) * w, hash(i, 42) * h * .6, 1, 1, c); };
const paw = (p, x, y, c, s = 1) => { disc(p, x, y + 2 * s, 2.6 * s, c, .8); for (const [a, b] of [[-3.6, -1], [-1.4, -3], [1.4, -3], [3.6, -1]]) p(x + a * s - s / 2, y + b * s - s / 2, 1.8 * s, 1.8 * s, c); };
const blades = (p, w, h, lo, hi, tones, k = 0) => { for (let x = -2; x < w + 2; x += 2) line(p, x, h, x + (hash(x, 2 + k) - .5) * 7, h - h * (lo + hash(x, k) * (hi - lo)), tones[Math.floor(hash(x, 4 + k) * tones.length)], 2); };
const puff = (p, list, a = '#e0c69a', b = '#c4a472') => { for (const [x, y, r] of list) { disc(p, x, y, r, b); disc(p, x - 1, y - 1, r * .75, a); } };
const barn = (p, x, y, s) => { p(x - 8 * s, y - 11 * s, 17 * s, 11 * s, '#8c2f2a'); for (let k = 0; k < 6 * s; k++) p(x - 10 * s + k * 1.5, y - 11 * s - k, 21 * s - k * 3, 1, '#3a1420'); p(x - 3 * s, y - 7 * s, 7 * s, 7 * s, '#ffd268'); };
const behind = (id, w, h, dust) => (p, W, H, g) => { right(p, W, H, g, own(id, { tail: .5 }, 'tail', w, H, { flip: true, dx: 6, dy: 2 }), .06); if (dust) puff(p, [[W - 4, H - 4, 6], [W - 13, H - 2, 5], [W - 20, H, 4], [W - 8, H - 10, 3]]); };
export const THINGS = {
  begin: ['Begin', {
    a: ['Sunrise', '#c2701f', '#74390a', now('begin')],
    b: ['Tracks to the horizon', '#7f6a9c', '#4a3a60', (p, w, h) => { p(0, 0, w, h, '#e08a5a'); for (let k = 0; k < 5; k++) p(0, k * 3, w, 3, ['#6a5a94', '#8f6a94', '#b87a84', '#d88a70', '#f0a868'][k]); disc(p, 66, 15, 5, '#ffe9a8'); p(0, 15, w, h, '#5a4038'); for (let k = 0; k < 20; k++) p(62 - k * 1.7, 15 + k, 6 + k * 2.2, 1, '#8a6448'); paw(p, 66, 18, '#3a261e', .5); paw(p, 60, 22, '#3a261e', .8); paw(p, 63, 28, '#3a261e', 1.1); }],
    c: ['Your animal, ready to go', '#b8621a', '#6d350a', (p, w, h, g) => right(p, w, h, g, own('bull', { glare: true, jaw: .2 }, 'eye', 58, h, { dx: 6, dy: 2 })), 1],
  }],
  union: ['Unholy Union', {
    a: ['Lightning', '#4b3a86', '#28204f', now('union')],
    b: ['Two strands become one', '#3a2f6e', '#1f1844', (p, w, h) => { for (let x = 0; x < w; x++) { const t = x / 7, s = x < w / 2 ? 1 : .55, a = h / 2 + Math.sin(t) * 11 * s, b = h / 2 - Math.sin(t) * 11 * s; if (x % 4 === 0) p(x, Math.min(a, b), 1, Math.abs(a - b), '#6a5cb0'); p(x, a - 1, 1, 3, x < w / 2 ? '#ff8a5a' : '#e06ad0'); p(x, b - 1, 1, 3, x < w / 2 ? '#6fd0ff' : '#b07aff'); } }],
    c: ['Two heads, sewn together', '#6f4bb0', '#3e2670', (p, w, h, g) => { const half = w >> 1, a = own('wolf', { glare: true }, 'eye', half, h, { dx: -3, dy: 3 }), b = own('horse', { glare: true }, 'eye', half + 1, h, { flip: true, dx: 0, dy: 5 }); p(half, 0, half + 1, h, '#4a7a5a'); g.drawImage(a, 0, 0); g.drawImage(b, half, 0); p(half - 1, 0, 2, h, '#24140f'); for (let y = 2; y < h; y += 5) p(half - 4, y, 8, 1, '#f3e6cb'); }],
    d: ['Bubbling flasks', '#3d4f7a', '#222e4c', (p, w, h) => { p(0, h - 6, w, 7, '#2a2438'); p(0, h - 6, w, 1, '#5a4e74'); const f = (x, c, d) => { p(x - 2, h - 25, 5, 9, '#a9c4d8'); p(x - 3, h - 26, 7, 1, '#dcebf5'); for (let k = 0; k < 11; k++) p(x - 2 - k * .7, h - 17 + k, 5 + k * 1.4, 1, k < 3 ? '#a9c4d8' : c); p(x - 5, h - 10, 1, 3, '#fff'); for (const [a, b] of [[-1, -13], [2, -9], [-3, -8]]) p(x + a, h + b, 1, 1, d); for (const [a, b] of [[0, -29], [3, -31], [-3, -30]]) p(x + a, h + b, 2, 2, c); }; f(12, '#7fe05a', '#d8ffb0'); f(81, '#ff6ab0', '#ffd0e8'); }],
  }],
  brags: ['Brags', {
    a: ['Trophies', '#8a5f16', '#513506', now('brags')],
    b: ['Crowns on cushions', '#7a2f4a', '#451528', (p, w, h) => { for (const x of [13, w - 14]) { disc(p, x, h - 6, 11, '#b8486a', .42); disc(p, x, h - 7, 9, '#d8648a', .35); const y = h - 20; p(x - 6, y + 6, 13, 4, '#e0a83a'); p(x - 6, y + 8, 13, 1, '#fff0b8'); for (const a of [-6, 0, 6]) for (let k = 0; k < 7; k++) { const q = k >> 1; p(x + a - q, y + k, q * 2 + 1, 1, '#ffd268'); } for (const a of [-6, 0, 6]) p(x + a - (a > 0 ? 1 : 0), y - 1, 2, 2, '#ff6a5a'); p(x - 1, y + 7, 2, 1, '#d8323f'); } }],
    c: ['Medals', '#2f4a7a', '#192a4a', (p, w, h) => { for (const [x, c] of [[8, '#d8323f'], [21, '#3a9a50'], [w - 22, '#8052c4'], [w - 9, '#e0882a']]) { for (let k = 0; k < 13; k++) p(x - 3, k, 7, 1, k % 100 ? c : c); p(x - 1, 0, 3, 13, '#f3e6cb'); disc(p, x, 18, 5.4, '#a87a1c'); disc(p, x, 17.6, 4.6, '#ffd268'); p(x - 2, 15, 2, 1, '#fff6cf'); p(x, 16, 1, 4, '#a87a1c'); } }],
  }],
  record: ['Record', {
    a: ['Plain', '#54418a', '#33265c', () => {}],
    b: ['Graves at night', '#4c5468', '#292e3c', (p, w, h) => { stars(p, w, h, '#aab4cc'); disc(p, 80, 8, 5, '#e6ecf8'); ground(p, w, h, (x) => 7 + Math.sin(x / 9) * 1.5, '#2d3344'); for (const [x, t] of [[9, 14], [22, 11], [70, 11], [84, 14]]) { for (let k = 0; k < t; k++) p(x - 5 + (k < 2 ? 2 - k : 0), h - 6 - t + k, 10 - (k < 2 ? 4 - k * 2 : 0), 1, k < 1 ? '#aab4cc' : '#79839b'); p(x - 1, h - 3 - t, 2, 6, '#4c5468'); p(x - 3, h - 1 - t, 6, 1, '#4c5468'); } }],
    c: ['Scratched into a cave wall', '#6a5a4e', '#3a3029', (p, w, h) => { for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const v = hash(x >> 2, y >> 1); if (v > .85) p(x, y, 1, 1, '#7a695b'); else if (v < .12) p(x, y, 1, 1, '#5a4b40'); } const t = (x, y) => { for (let k = 0; k < 4; k++) line(p, x + k * 4, y, x + k * 4 - 1, y + 11, '#2a211b', 2); line(p, x - 3, y + 9, x + 15, y + 2, '#2a211b', 2); }; t(7, 4); t(74, 19); t(6, 21); t(73, 3); }],
  }],
  lick: ['Lick wounds', {
    a: ['Cat by the water', '#a3506e', '#602a40', now('lick')],
    b: ['Your animal licking', '#a8465f', '#641f33', (p, w, h, g) => { right(p, w, h, g, crop(licking('bull'), 180, 222, 60, h)); }, 1],
    c: ['A big tongue', '#d4627c', '#8c2f48', (p, w, h) => { p(0, 0, w, h, '#7a2338'); for (let k = 0; k < 9; k++) { const x = 4 + k * 11; for (let q = 0; q < 6; q++) p(x - 3 + q / 2, q, 7 - q, 1, '#fff6e6'); } for (let y = 9; y < h; y++) { const l = y < 14 ? (14 - y) * 3 : 0; p(6 + l, y, w - 12 - l * 2, 1, '#e87a94'); } p(12, 11, w - 24, 1, '#ffb0c2'); p(w / 2 - 1, 14, 2, h, '#c4506c'); for (let i = 0; i < 26; i++) p(12 + hash(i, 3) * 68, 14 + hash(i, 4) * 18, 1, 1, '#ffb0c2'); }],
    d: ['Bandages', '#c9b48a', '#7a6646', (p, w, h) => { p(0, 0, w, h, '#8a5a40'); for (let k = -1; k < 6; k++) for (let x = 0; x < w; x++) { const y = k * 9 - x * .14 + 8; p(x, y, 1, 7, '#e9dcbf'); p(x, y + 6, 1, 1, '#b8a47c'); if (x % 3 === 0) p(x, y + 2, 1, 1, '#d4c4a0'); } disc(p, 16, 12, 4, '#c8404a'); disc(p, 16, 12, 2, '#a02833'); disc(p, 78, 22, 3, '#c8404a'); }],
  }],
  feast: ['Feast', {
    a: ['Bones at sunset', '#8f2f2a', '#521512', now('feast')],
    b: ['Your animal eating', '#7a2328', '#431014', (p, w, h, g) => right(p, w, h, g, crop(eating('wolf', 'skunk'), 274, 176, 66, h)), 1],
    c: ['A leg of meat', '#5d3a2a', '#332017', (p, w, h) => { for (let x = 0; x < w; x += 9) p(x, 0, 1, h, '#4c2e20'); const x = 76, y = 17; line(p, x - 10, y + 9, x - 19, y + 15, '#f3e6cb', 3); disc(p, x - 19, y + 13, 2.4, '#f3e6cb'); disc(p, x - 17, y + 16, 2.4, '#f3e6cb'); disc(p, x, y, 13, '#6a1e1a', .85); disc(p, x, y - 1, 12, '#b8442f', .82); disc(p, x + 2, y - 3, 8, '#d8694a', .7); p(x - 4, y - 8, 6, 2, '#f0a07a'); p(x - 6, y - 6, 2, 2, '#f0a07a'); for (const [a, b] of [[58, 5], [64, 2], [90, 4]]) p(a, b, 2, 1, '#1a0f0a'); }, 1],
  }],
  stalk: ['Stalk', {
    a: ['Eyes in the grass', '#1a3a1c', '#173316', now('stalk')],
    b: ['Your animal in the grass', '#2f5a34', '#183119', (p, w, h, g) => { g.drawImage(own('wolf', { dy: 14, head: .34, hy: 16, hx: 8, glare: true, tilt: .06 }, 'head', w, h, { dx: -22, dy: 0 }), 0, 0); blades(p, w, h, .15, .6, ['#3f7d35', '#2d5f2a', '#54963f']); }],
    c: ['Many eyes', '#16241f', '#0b1310', (p, w, h) => { for (const [x, y, s, c] of [[8, 6, 1, '#ffd84a'], [20, 24, 1, '#a6e05a'], [74, 5, 1, '#ff8f5a'], [82, 23, 2, '#ffd84a'], [36, 4, 1, '#ffd84a'], [60, 27, 1, '#ff8f5a']]) for (const f of [0, 4 * s]) { p(x + f, y, 2 * s, 2 * s, c); p(x + f + s / 2, y, s > 1 ? 1 : 0.01, 2 * s, '#16241f'); } blades(p, w, h, .02, .22, ['#0f1a15', '#1f3329']); }],
  }],
  retreat: ['Retreat', {
    a: ['Your animal leaves', '#5d5470', '#352e44', behind('bull', 60, 34), 1],
    b: ['...in a cloud of dust', '#8a6a3c', '#523c1e', behind('bull', 60, 34, true), 1],
    c: ['The lights at home', '#3f3a6e', '#232046', (p, w, h) => { stars(p, w, h, '#cbb8ee'); ground(p, w, h, (x) => 9 + Math.sin(x / 14) * 2, '#2a2650'); barn(p, w - 15, h - (h > 24 ? 8 : 5), h > 24 ? 1.1 : .75); for (let k = 0; k < 9; k++) p(w - 25 - k * 7, h - 6 + Math.sin(k) * 1.2 + k * .3, 5, 1, '#8a76b0'); }, 1],
  }],
  guard: ['Guard', {
    a: ['Scales', '#2f78a8', '#184362', now('guard')],
    b: ['Your animal behind its guard', '#2f78a8', '#184362', (p, w, h, g) => g.drawImage(closeUp('b', 'bull', 'guard', ['#2f78a8', '#184362'], w, h), 0, 0)],
    c: ['Stone wall', '#4d6f8c', '#2a4156', (p, w, h) => { for (let r = 0; r < 4; r++) for (let c = -1; c < 5; c++) { const x = c * 22 + (r & 1) * 11, y = r * 9; p(x, y, 21, 8, '#547795'); p(x, y, 21, 1, '#6388a6'); p(x + 20, y + 1, 1, 7, '#446580'); } }],
    d: ['Quills', '#2c6488', '#163a52', (p, w, h) => { for (let r = 4; r >= 0; r--) for (let x = -6 + (r & 1) * 5; x < w + 6; x += 10) line(p, x, r * 9 + 4, x + 7, r * 9 - 9, r & 1 ? '#347298' : '#3a7ba3', 2); }],
  }],
};
// Smaller ones, each with its own size: [name, width, height, options]
export const PETITE = {
  heal: ['Heal', 62, 24, '1 DNA', {
    a: ['Plain', '#23804a', '#14502d', () => {}],
    b: ['Meadow', '#2c8050', '#164a2b', (p, w, h) => { disc(p, 9, 6, 3, '#ffe9a8'); ground(p, w, h, (x) => 7 + Math.sin(x / 9) * 2, '#3d9a62'); ground(p, w, h, (x) => 3 + Math.sin(x / 7 + 2) * 1.5, '#1e6039'); for (let i = 0; i < 9; i++) { const x = 3 + i * 7, t = 4 + hash(i, 71) * 4, c = ['#ffd268', '#ff9ab0', '#fff'][i % 3]; p(x, h - t, 1, t, '#1e6039'); p(x - 1, h - t - 1, 3, 1, c); p(x, h - t - 2, 1, 3, c); } }],
    c: ['Rising crosses', '#1f6e46', '#103f27', (p, w, h) => { for (const [x, y, r] of [[8, 14, 3], [16, 6, 2], [53, 9, 3], [46, 18, 2], [58, 18, 1], [5, 5, 1]]) { p(x - r, y, r * 2 + 1, r > 2 ? 2 : 1, '#8fe8a0'); p(x, y - r, r > 2 ? 2 : 1, r * 2 + 1 + (r > 2 ? 1 : 0), '#8fe8a0'); } }],
  }],
  mend: ['Mend: Legs', 89, 32, '2 DNA', {
    a: ['The part itself', '#c22f4a', '#6d1730', (p, w, h, g) => right(p, w, h, g, own('bull', {}, 'feet', 60, h, { dx: 26, dy: -12 })), 1],
    b: ['Stitches', '#c22f4a', '#6d1730', (p, w, h, g) => { right(p, w, h, g, own('bull', {}, 'feet', 60, h, { dx: 26, dy: -12 })); for (let k = 0; k < 6; k++) { const x = w - 40 + k * 7, y = 23 - k * 3; line(p, x, y, x + 7, y - 3, '#5c0f22', 1); line(p, x + 1, y - 4, x + 4, y + 2, '#fff6e6', 1); } }, 1],
    c: ['Plaster', '#c22f4a', '#6d1730', (p, w, h, g) => { right(p, w, h, g, own('bull', {}, 'feet', 60, h, { dx: 26, dy: -12 })); for (const f of [1, -1]) for (let k = -9; k <= 9; k++) { p(w - 20 + k, 15 + k * f - 3, 2, 6, f > 0 ? '#e9c39a' : '#f4d6b2'); if (Math.abs(k) < 3) p(w - 20 + k, 15 + k * f - 2, 2, 4, '#fff2dc'); } }, 1],
  }],
  back: ['Back', 93, 34, '', {
    a: ['Plain', '#54418a', '#33265c', () => {}],
    b: ['Signpost', '#4a5a6e', '#28323f', (p, w, h) => { ground(p, w, h, (x) => 5 + Math.sin(x / 8), '#3a7a4a'); p(17, 14, 4, 20, '#5a3a1e'); for (let y = 0; y < 10; y++) p(10 - Math.min(y, 9 - y), 6 + y, 21 + Math.min(y, 9 - y), 1, y === 0 ? '#c9925a' : '#a5703f'); p(12, 10, 14, 2, '#4e3017'); for (let k = 0; k < 4; k++) p(12 + k, 10 - k, 1, 2 + k * 2, '#4e3017'); }],
    c: ['An arrow of paw prints', '#54418a', '#33265c', (p) => { for (const [x, y] of [[8, 16], [15, 9], [15, 23], [18, 16], [27, 16]]) paw(p, x, y, '#8a76c4', .9); }],
  }],
};
const cog = (put, a, b, c) => { for (let y = 0; y < 13; y++) for (let x = 0; x < 13; x++) { const d = Math.hypot(x - 6, y - 6), t = Math.atan2(y - 6, x - 6), r = Math.cos(t * 6) > .1 ? 6.6 : 4.7; if (d < r && d > 1.9) put(x + 1, y, 1, 1, d > r - 1.1 ? c : x + y < 11 ? a : b); } };
const C = { a: '#d2aaff', b: '#8f74bd', k: '#3a2b56', y: '#ffd268', w: '#fff', r: '#ff8b98', g: '#8fdc5a', d: '#4f9a34', o: '#ffb02e', s: '#6fc3e8', t: '#3a86b4', c: '#ffe0b0', n: '#8a5f3a' };
const say = (rows) => (p) => art(p, 0, 0, rows, C);
// for the top bar, 16 by 13: [name, on, off]
export const SOUNDS = {
  a: ['Loudspeaker', say(['.....a..........', '....aa....a.....', '...aaa.....a....', 'bbaaaa..a...a...', 'bbaaaa...a..a...', 'bbaaaa...a..a...', 'bbaaaa...a..a...', 'bbaaaa..a...a...', '...aaa.....a....', '....aa....a.....', '.....a..........']), say(['.....b..........', '....bb..........', '...bbb..r...r...', 'kkbbbb...r.r....', 'kkbbbb....r.....', 'kkbbbb....r.....', 'kkbbbb...r.r....', 'kkbbbb..r...r...', '...bbb..........', '....bb..........', '.....b..........'])],
  b: ['Bird', say(['............yy..', '.....sss....y.y.', '....swkso...y...', '....ssssoo.yy...', '...sssscc..yy...', 'ttssssccc.......', '.tttsscc........', '..tttcc.........', '....k.k.........', 'nnnnnnnnnnn.....']), say(['................', '................', '.....bbb........', '....bkkbo...w...', '...bbbbbb..w....', 'kkbbbbbb........', '.kkkbbbb........', '..kkkbb.........', '....k.k.........', 'nnnnnnnnnnn.....'])],
  c: ['Frog', say(['..gg....gg......', '.gwkg..gwkg.....', '.gkkggggkkg.....'.replace(' ', 'g'), 'gggggggggggg....', 'gddddddddddg....', 'gkkkkkkkkkkg..y.', '.gggggggggg..y..', '..cccccccc...y..', '.cccccccccc..y..', '..cccccccc....y.', '.gg.gggg.gg.....']), say(['................', '..gg....gg......', '.gggg..gggg.....', '.kkkggggkkk.....', 'gggggggggggg....', 'gggggggggggg....', 'gkkkkkkkkkkg....', '.gggggggggg.....', '..gggggggg......', '.gg.gggg.gg.....'])],
};
export const SETTINGS = {
  a: ['Cog', (p) => cog(p, '#c3b0e0', '#a08cc4', '#6a5890')],
  b: ['Wrench with a bone handle', say(['........aa......', '.......aa.......', '.......aa...a...', '.......aaa.aa...', '........aaaaa...', '.......aaaaa....', '......aaa.......', '.....aaa........', '..w.aaa.........', '.wwwaa..........', '.wwwww..........', '...www..........', '....w...........'])],
  c: ['Paw', say(['...aa...aa......', '...aa...aa......', 'aa.aa...aa.aa...', 'aa...aaa...aa...', 'aa.aaaaaaa.aa...', '..aaaakaaaa.....', '..aaakkkaaa.....', '..aaaakaaaa.....', '..aaaaaaaaa.....', '...aaa.aaa......'])],
};
export const COMPARES = {
  a: ['Hexagon', '#54418a', '#33265c', (p, w, h) => { for (let y = 0; y < 13; y++) { const q = Math.min(6, 1 + Math.min(y, 12 - y) * 1.7); p(w / 2 - q, h / 2 - 6 + y, q * 2, 1, '#fff'); } }],
  b: ['Nose to nose', '#54418a', '#33265c', (p, w, h, g) => { const s = (w >> 1) - 1; g.drawImage(own('bull', {}, 'eye', s, h, { dx: 2, dy: 3 }), 0, 0); p(s + 2, 0, s + 1, h, '#8a4a5a'); g.drawImage(own('skunk', {}, 'eye', s, h, { flip: true, dy: 2, dx: 1 }), s + 2, 0); p(s, 0, 2, h, '#fff'); }],
  c: ['Scales', '#54418a', '#33265c', (p, w, h) => { const x = w / 2; p(x - 1, 2, 2, 12, '#e0b25a'); p(x - 5, 14, 10, 2, '#e0b25a'); line(p, x - 9, 6, x + 9, 3, '#e0b25a', 1); for (const [a, y] of [[-9, 6], [9, 3]]) { p(x + a - 1, y + 1, 1, 4, '#f3e6cb'); p(x + a + 1, y + 1, 1, 4, '#f3e6cb'); p(x + a - 3, y + 5, 7, 2, '#ffd268'); } }],
  d: ['Stronger, weaker', '#54418a', '#33265c', (p, w, h) => { for (const [x, f, c] of [[w / 2 - 6, 1, '#8fdc8a'], [w / 2 + 5, -1, '#ff8b98']]) { for (let k = 0; k < 5; k++) p(x - k, f > 0 ? 3 + k : h - 4 - k, k * 2 + 1, 1, c); p(x - 1, f > 0 ? 8 : h - 13, 3, 5, c); } }],
};
