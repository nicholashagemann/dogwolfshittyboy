// Area button proposals: four ways to pattern a button, drawn in the same pixels as the animals. 93 by 35 steps.
export const PW = 93, PH = 35;
const hash = (x, y = 0) => { const v = Math.sin(x * 127.1 + y * 311.7) * 43758.5; return v - Math.floor(v); };
// base colour, then lighter, darker, and an accent
export const PLACES = {
  woods: { wild: ['#2b6e4b', '#3c8a60', '#1d5237', '#5aa87a'], mutated: ['#1c4a4c', '#2c6a69', '#113335', '#5fe0d0'] },
  mountains: { wild: ['#566a8a', '#7488a8', '#3f506d', '#dfe8f5'], mutated: ['#6e2a35', '#8f3b44', '#4b1a26', '#ff9a3c'] },
  jungle: { wild: ['#4a7a26', '#63983a', '#345a18', '#a6d86a'], mutated: ['#7a2f68', '#9c4587', '#551d4a', '#ffd24a'] },
  savanna: { wild: ['#a8600f', '#c47c24', '#7e4508', '#ffd98a'], mutated: ['#8a1f22', '#ab3230', '#5e1016', '#ffb27a'] },
  tundra: { wild: ['#3579ab', '#5596c6', '#235b86', '#e8f6ff'], mutated: ['#28406f', '#3c5a92', '#182a4e', '#a8f07a'] },
  delta: { wild: ['#1c7583', '#33929f', '#105561', '#a5e8ee'], mutated: ['#3a5648', '#527262', '#263b31', '#e6e08a'] },
};
const art = (t) => t.trim().split('\n').map((r) => r.trim());
const MOTIF = {
  woods: [art(`...#...\n..###..\n.#####.\n..###..\n.#####.\n#######\n...#...\n...#...`), art(`#..#..#\n.#.#.#.\n.##.##.\n#.###..\n.###..#\n..####.\n..##...\n..##...\n.####..`)],
  mountains: [art(`.....#.....\n....###....\n...#.###...\n..#...###..\n.#..#..###.\n#..#....###`), art(`.....#.....\n....##.....\n...###.##..\n..###.####.\n.####..####\n#####.#####`)],
  jungle: [art(`.....###\n...##.##\n..##.###\n.##.###.\n##.###..\n#.###...\n.##.....\n#.......`), art(`..##.##..\n.###.###.\n.##.#.##.\n...###...\n.##.#.##.\n.###.###.\n..##.##..\n....#....\n...##....`)],
  savanna: [art(`..######...\n###########\n.#..#..#...\n..#.#.#....\n...###.....\n....#......\n....#......\n...###.....`), art(`...#...\n...#...\n..###..\n..###..\n.#####.\n.#.###.\n.#.###.\n..###..`)],
  tundra: [art(`....#....\n..#.#.#..\n...###...\n.#.###.#.\n#########\n.#.###.#.\n...###...\n..#.#.#..\n....#....`), art(`...#.....\n..##...#.\n..##..##.\n#.###.##.\n#.###.##.\n########.\n.#######.`)],
  delta: [art(`...###......\n..#...#....#\n.#.....#..#.\n#.......##..`), art(`#....#..#....\n.#..#..#..##.\n..#########.#\n.#..#..#..##.\n#....#..#....`)],
};
const paint = (f) => { const c = document.createElement('canvas'); c.width = PW; c.height = PH; const g = c.getContext('2d'); f((x, y, w, h, colour) => { g.fillStyle = colour; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }, g); return c; };

// A: one small shape, repeated
const repeat = (id, bad) => paint((px) => { const [base, light] = PLACES[id][bad ? 'mutated' : 'wild'], m = MOTIF[id][+bad], w = m[0].length + 5, h = m.length + 4; px(0, 0, PW, PH, base);
  for (let r = -1; r * h < PH; r++) for (let c = -1; c * w < PW + w; c++) m.forEach((row, y) => [...row].forEach((dot, x) => dot === '#' && px(c * w + x + (r & 1 ? w >> 1 : 0), r * h + y + 2, 1, 1, light))); });

// B: a frieze along the bottom, two layers deep
const FRIEZE = {
  woods: (px, [, light, dark, hot], bad) => { for (const [n, step, top, c] of [[0, 9, 12, light], [1, 12, 17, dark]]) for (let x = -4; x < PW + 6; x += step) { const h = top + hash(x, n) * 7, m = PH - h; if (bad && n) { px(x, m, 2, h, c); for (let k = 0; k < 4; k++) { px(x - 2 - k, m + 6 - k * 2, 2, 1, c); px(x + 2 + k, m + 8 - k * 2, 2, 1, c); } } else for (let y = 0; y < h; y++) { const w = 1 + (y % 5) + y / 4; px(x - w / 2, m + y, w, 1, c); } } if (bad) for (const x of [16, 47, 76]) { px(x, PH - 4, 1, 4, hot); px(x - 2, PH - 6, 5, 2, hot); } },
  mountains: (px, [, light, dark, hot], bad) => { for (const [xs, c] of [[[10, 38, 70, 92], light], [[-2, 24, 54, 82], dark]]) xs.forEach((x, i) => { const h = (c === light ? 24 : 16) + hash(i, xs[0]) * 5; for (let y = 0; y < h; y++) { px(x - y, PH - h + y, y * 2 + 1, 1, c); if (y < 5 && c === light && !bad) px(x - y + (y > 3 ? 1 : 0), PH - h + y, y * 1.4 + 1, 1, hot); } }); if (bad) for (const [x, y] of [[24, 20], [54, 21], [83, 20]]) for (let k = 0; k < PH - y; k++) px(x + [0, 1, 2, 1, 0, -1][k % 6], y + k, 1, 1, hot); },
  jungle: (px, [, light, dark, hot], bad) => { for (let x = 0; x < PW; x += 1) { px(x, 0, 1, 3 + Math.sin(x / 4) * 2 + hash(x) * 2, dark); px(x, PH - 9 - Math.sin(x / 5) * 4 - Math.sin(x / 2.3) * 1.5, 1, 20, light); px(x, PH - 5 - Math.cos(x / 6) * 3 - hash(x) * 2, 1, 14, dark); } for (const [x, l] of [[8, 16], [21, 9], [69, 11], [84, 18]]) { for (let y = 0; y < l; y++) { px(x + Math.sin(y / 3) * 1.4, y, 1, 1, dark); if (y % 4 === 2) px(x + (y % 8 === 2 ? 1 : -2), y, 2, 1, bad ? hot : light); } } if (bad) for (const x of [14, 46, 78]) { px(x - 2, PH - 9, 5, 3, '#ff7ab0'); px(x - 1, PH - 10, 3, 5, '#ff7ab0'); px(x, PH - 8, 1, 1, hot); } },
  savanna: (px, [, light, dark, hot], bad) => { const r = bad ? 11 : 9; for (let y = -r; y <= r; y++) { const w = Math.sqrt(r * r - y * y); px(68 - w, 20 + y, w * 2, 1, hot); } if (bad) for (let y = -9; y <= 9; y++) { const w = Math.sqrt(81 - y * y); px(68 - w, 20 + y, w * 2, 1, '#2a0a14'); } for (let x = 0; x < PW; x++) { px(x, PH - 8 - Math.sin(x / 11) * 2, 1, 12, light); px(x, PH - 4 - hash(x) * 3, 1, 8, dark); } for (const [x, s] of [[20, 1], [44, .7]]) { px(x - 11 * s, PH - 20 * s - 2, 22 * s, 3, dark); px(x - 8 * s, PH - 22 * s - 2, 15 * s, 2, dark); px(x, PH - 18 * s, 2, 20, dark); px(x - 4 * s, PH - 16 * s, 4 * s, 1, dark); } },
  tundra: (px, [, light, dark, hot], bad) => { if (bad) for (let x = 0; x < PW; x++) { const y = 7 + Math.sin(x / 9) * 4; for (let k = 0; k < 7; k++) if ((x + k) % 2 || k > 4) px(x, y - k, 1, 1, k > 4 ? hot : '#5fae7c'); } else for (let i = 0; i < 22; i++) px(hash(i) * PW, hash(i, 3) * 22, 1, 1, hot); for (const [x, h, c] of [[26, 17, light], [66, 20, light], [88, 12, dark]]) for (let y = 0; y < h; y++) { px(x - y * 1.6, PH - h + y - 3, y * 3.2 + 1, 1, c); if (y < 5) px(x - y * 1.4, PH - h + y - 3, y * 2, 1, hot); } for (let x = 0; x < PW; x++) px(x, PH - 6 - Math.sin(x / 8) * 2, 1, 12, bad ? dark : hot); },
  delta: (px, [, light, dark, hot], bad) => { for (let r = 0; r < 4; r++) for (let x = 0; x < PW; x++) px(x, 14 + r * 6 + Math.sin(x / 3.5 + r * 2) * 1.4, 1, 7, r % 2 ? light : dark); for (let x = 3; x < PW; x += 6 + hash(x) * 5) { const h = 9 + hash(x, 1) * 11; px(x, PH - h, 1, h, bad ? '#1a2620' : hot); if (hash(x, 2) > .4) px(x - 1, PH - h - 3, 3, 5, bad ? '#1a2620' : '#7a4a22'); } if (bad) for (const x of [30, 64]) { px(x, 26, 2, 2, hot); px(x + 5, 26, 2, 2, hot); } },
};
const frieze = (id, bad) => paint((px) => { const P = PLACES[id][bad ? 'mutated' : 'wild']; px(0, 0, PW, PH, P[0]); FRIEZE[id](px, P, bad); });

// C: the hide of an animal that lives there
export const HIDES = { woods: 'porcupine quills', mountains: 'lynx spots', jungle: 'tiger stripes', savanna: 'giraffe patches', tundra: 'snow leopard rosettes', delta: 'zebra stripes' };
const cells = (sx, sy) => { const P = []; for (let r = -1; r * sy < PH + sy; r++) for (let c = -1; c * sx < PW + sx; c++) P.push([c * sx + (r & 1 ? sx / 2 : 0) + hash(r, c) * sx * .45, r * sy + hash(c, r + 9) * sy * .45, hash(r + 3, c + 5)]); return P; };
const near = (P, x, y) => { let a = 1e9, b = 1e9, w = 0; for (const [u, v, k] of P) { const d = Math.hypot(u - x, v - y); if (d < a) { b = a; a = d; w = k; } else if (d < b) b = d; } return [a, b, w]; };
const HIDE = {
  woods: (x, y) => { const k = Math.floor((x + y * .55) / 4), t = (y + hash(k) * 13) % 13, on = Math.floor(x + y * .55) % 4 === 0; return on ? (t < 4 ? 3 : 1) : Math.floor(x + y * .55) % 4 === 1 ? 2 : 0; },
  mountains: ((P) => (x, y) => { const [d, , w] = near(P, x, y); return d < 1.3 + w * 1.2 ? 2 : (x * 3 + y * 5) % 11 === 0 ? 1 : 0; })(cells(8, 7)),
  jungle: (x, y) => { const v = x + Math.sin(y / 4 + Math.floor(x / 11)) * 3 + (y - 17) * .25, k = Math.floor(v / 9), t = v - k * 9, wide = 3.4 * Math.sin(Math.PI * Math.min(1, Math.max(0, (y + (k % 2 ? 6 : -2)) / 36))); return t < wide ? 2 : t < wide + 1 ? 1 : 0; },
  savanna: ((P) => (x, y) => { const [a, b] = near(P, x, y); return b - a < 1.7 ? 1 : b - a < 3 ? 0 : 2; })(cells(14, 12)),
  tundra: ((P) => (x, y) => { const [d, , w] = near(P, x, y); const r = 3 + w * 1.3; return d < r && d > r - 1.5 && Math.atan2(y - 3, x) * 7 % 1 < 2 ? (hash(x, y) > .14 ? 2 : 0) : d < 1.2 ? 1 : 0; })(cells(12, 11)),
  delta: (x, y) => { const v = x + Math.sin(y / 6) * 4 + Math.sin(x / 13) * 3; return (v % 9 + 9) % 9 < 4 ? 2 : 1; },
};
const hide = (id, bad) => paint((px) => { const [base, light, dark, hot] = PLACES[id][bad ? 'mutated' : 'wild'], C = bad ? [base, base, dark, light] : [base, light, dark, hot]; px(0, 0, PW, PH, base);
  for (let y = 0; y < PH; y++) for (let x = 0; x < PW; x++) { const k = HIDE[id](x, y); if (k) px(x, y, 1, 1, C[k]); }
  if (bad) for (let y = 1; y < PH; y++) for (let x = 1; x < PW; x++) if ((HIDE[id](x, y) === 2) !== (HIDE[id](x - 1, y) === 2)) px(x, y, 1, 1, hot + '99'); });

// D: the place itself, at half size
const LOOKOUT = { 'wild-woods': [60, 92], 'wild-mountains': [165, 58], 'wild-jungle': [170, 112], 'wild-savanna': [100, 112], 'wild-tundra': [90, 106], 'wild-delta': [150, 118], 'mutated-woods': [90, 56], 'mutated-mountains': [150, 62], 'mutated-jungle': [130, 106], 'mutated-savanna': [90, 88], 'mutated-tundra': [60, 62], 'mutated-delta': [190, 112] };
const view = async (id, bad) => { const key = `${bad ? 'mutated' : 'wild'}-${id}`, img = new Image(); img.src = `places/${key}.png`; await img.decode(); const [x, y] = LOOKOUT[key]; return paint((px, g) => { g.imageSmoothingEnabled = true; g.drawImage(img, x, y, PW * 2, PH * 2, 0, 0, PW, PH); }); };
export const WAYS = { A: repeat, B: frieze, C: hide, D: view };
