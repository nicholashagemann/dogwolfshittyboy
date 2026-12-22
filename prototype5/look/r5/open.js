// Focus (19) and Aim (20), still for Nick to pick, in the small dots.
import { button, draw, slab, u } from './ink.js';
const PALE = '#fff6d8', INK = '#1a1430', K = '#1c1230', FACE = ['#54418a', '#33265c'], GOLD = ['#ffd268', '#a87a1c'], SHUT = ['#3d3355', '#2a2240'];
// ---- eyes: [name, open, shut], each on 20 by 14
const lid = (p, c, l = c) => { p.stroke('M2 7 Q10 12.6 18 7', c, 1.8); p.stroke('M5 10 L4 12 M10 11.4 L10 13.4 M15 10 L16 12', l, 1.4); };
const almond = (rim, fill, slit = 1) => (p) => { p.path('M1 7 Q10 -2.6 19 7 Q10 16.6 1 7 Z', rim); p.path('M2.6 7 Q10 -.4 17.4 7 Q10 14.4 2.6 7 Z', fill); if (slit) p.path('M10 2.8 Q12.4 7 10 11.2 Q7.6 7 10 2.8 Z', K); }, shutDark = (p) => p.stroke('M2 7 Q10 10.6 18 7', '#2a2048', 1.8);
export const EYES = {
  '19a': ['Cat', (p) => { p.path('M0 7 Q10 -5 20 7 Q10 19 0 7 Z', K); p.path('M2 7 Q10 -2.6 18 7 Q10 16.6 2 7 Z', '#ffd23c'); p.path('M4 6 Q10 -.6 16 6 Q10 2.6 4 6 Z', '#fff0a0'); p.path('M10 3.2 Q12.2 7 10 10.8 Q7.8 7 10 3.2 Z', K); }, (p) => lid(p, '#241a40')],
  '19b': ['Angry', (p) => { p.path('M1 3 L19 7.6 Q17 13.6 10 13.6 Q2.6 13 1 3 Z', K); p.path('M3 5.4 L17 8.8 Q15 12 10 12 Q5 11.6 3 5.4 Z', '#f4f0e0'); p.disc(10.4, 9.4, 2.7, '#d8452c'); p(10, 9, 1, 2, K); p.stroke('M1 1.6 L18.6 6', K, 2.2); }, (p) => { p.stroke('M1 1.6 L18.6 6', '#241a40', 2.2); p.stroke('M3 8 Q9 12.6 17 10', '#241a40', 1.6); }],
  '19c': ['Round', (p) => { p.disc(10, 7, 7.4, K); p.disc(10, 7, 5.8, '#fbf6ea'); p.disc(10.6, 7, 3.8, '#8a5226'); p.disc(10.6, 7, 2.4, K); p(9, 5, 2, 2, '#ffffff'); }, (p) => { p.disc(10, 7, 7.4, '#241a40'); p.disc(10, 7, 5.8, '#6b569c'); p.stroke('M4 8 Q10 11.6 16 8', '#241a40', 1.6); }],
  '19d': ['In the dark', (p) => { p.path('M1 7 Q10 -2.6 19 7 Q10 16.6 1 7 Z', '#e0a81e'); p.path('M2.6 7 Q10 -.4 17.4 7 Q10 14.4 2.6 7 Z', '#ffe45a'); p.path('M10 2.8 Q12.4 7 10 11.2 Q7.6 7 10 2.8 Z', K); }, (p) => p.stroke('M2 7 Q10 10.6 18 7', '#2a2048', 1.8)],
  '19e': ['Green', almond('#4c9a2a', '#a8ea4e'), shutDark],
  '19f': ['Wide pupil', (p) => { almond('#e0a81e', '#ffe45a', 0)(p); p.disc(10, 7, 3.6, K); p(8, 5, 2, 2, '#fffbe0'); }, shutDark],
  '19g': ['Slanted, hunting', (p) => { p.path('M0 3 Q8 2 20 9.4 Q12 15.6 5 11.4 Q1.4 8.6 0 3 Z', '#e0a81e'); p.path('M1.8 4.4 Q8 3.6 18 9.4 Q11.6 13.8 5.8 10.2 Q2.8 8 1.8 4.4 Z', '#ffe45a'); p.path('M10.4 4.8 Q12.2 8.6 9.6 12.4 Q7.8 8.4 10.4 4.8 Z', K); }, (p) => p.stroke('M1.4 5 Q9 11.6 19 10', '#2a2048', 1.8)],
  '19h': ['Glowing', (p) => { for (let y = 0; y < 14; y++) for (let x = 0; x < 20; x++) { const d = Math.hypot((x - 9.5) / 10.4, (y - 6.5) / 7.2); if (d < 1 && (x + y) % 2) p(x, y, 1, 1, '#a07a2e'); } p.path('M2.4 7 Q10 -.8 17.6 7 Q10 14.8 2.4 7 Z', '#ffd23c'); p.path('M4.6 7 Q10 1.6 15.4 7 Q10 12.4 4.6 7 Z', '#fff7a8'); p.path('M10 3 Q12.2 7 10 11 Q7.8 7 10 3 Z', K); }, shutDark],
  '19i': ['On a dark strip', almond('#e0a81e', '#ffe45a'), (p) => p.stroke('M2 7 Q10 10.6 18 7', '#6b569c', 1.8)],
};
export const focus = (key, left, state) => { const [, open, shut] = EYES[key], on = state === 'on', off = left === 0; return button({ w: 62, h: 20, face: on ? GOLD : off ? SHUT : FACE, on: (p) => { if (on || key === '19i') slab(p, 55, 10, 66, 18, 9, INK); /* yellow eyes need the dark on a gold button */ for (let k = 0; k < 3; k++) p.g.drawImage(draw(20, 14, k < left ? open : on ? EYES['19i'][2] : shut), 58 + k * 20, 12); }, texts: [['Focus', 6, 9.6, 'small', { colour: on ? '#2b1d3f' : off ? '#b3a6c9' : '#ffffff', flat: on }]] }); };

// ---- aim: the part's own mark, its name and its health
const MARKS = {
  '20b': { // touched up: one dot at a time, two dots thick at the least
    head: (p, c, d) => p.map(0, 0, ['##..............##', '###............###', '####..........####', '#####.######.#####', '##################', '##################', '###..########..###', '###...######...###', '####..######..####', '.################.', '..#####dddd#####..', '....###dddd###....', '.....###dd###.....', '......######......'], { '#': c, d }),
    body: (p, c) => p.map(0, 0, ['........##........', '...############...', '.################.', '.###....##....###.', '.##.....##.....##.', '...############...', '.################.', '.###....##....###.', '.##.....##.....##.', '....##########....', '..##############..', '..###...##...###..', '..##....##....##..', '........##........'], { '#': c }),
    legs: (p, c, d) => p.map(0, 0, ['..#######.........', '..########........', '..########........', '...#######........', '...######.........', '....#####.........', '....#####.........', '....#####.........', '....######........', '....##########....', '...#############..', '..######d###d####.', '..######d###d####.', '..###############.'], { '#': c, d }),
    tail: (p, c) => p.map(0, 0, ['............##....', '..........#####...', '.........#######..', '........########..', '........########..', '........########..', '........#######...', '.........######...', '..........####....', '...........###....', '###.......####....', '.####....####.....', '..##########......', '....######........'], { '#': c }) },
  '20c': { head: (p, c, d) => { slab(p, 2, 0, 14, 10, 4, c); p(5, 9, 8, 4, c); p(5, 4, 3, 3, d); p(10, 4, 3, 3, d); p(8, 8, 2, 1, d); p(7, 11, 1, 2, d); p(10, 11, 1, 2, d); }, body: (p, c) => p.path('M9 14 L1.4 6.4 Q0 1 4.6 .6 Q8 .6 9 3.4 Q10 .6 13.4 .6 Q18 1 16.6 6.4 Z', c), legs: (p, c) => { p.path('M9 6.4 Q14.6 8 14 12 Q12.6 14.4 9 13 Q5.4 14.4 4 12 Q3.4 8 9 6.4 Z', c); p.disc(2.8, 6.4, 1.9, c); p.disc(6.6, 2.6, 2.1, c); p.disc(11.4, 2.6, 2.1, c); p.disc(15.2, 6.4, 1.9, c); }, tail: (p, c) => p.stroke('M2 13 Q15 14 15 7 Q15 1.4 9.4 1.6 Q5.4 2 6 5.4 Q7 8 10 6.6', c, 2.2) },
};
// the whole animal, with the part lit
const WOLF = { tail: 'M1 6 L4 2.6 L8 8.6 L6 11 Q2 10 1 6 Z', body: 'M6 6.4 Q14 4.6 23 6 L24 12 Q15 14 6 12.4 Z', legs: 'M6 12 L10.4 12 L9.4 20 L6 20 Z M12 13 L15 13 L14 20 L11.6 20 Z M18 13 L21 12.6 L20.6 20 L17.6 20 Z M22 12 L25 11 L25.4 20 L22.6 20 Z', head: 'M22 7 L24 0 L27 2.4 L29 0 L30 4 L36 7 L35 10 L27 11.6 Z' };
const DEAD = '#a897c4';
export const aim = (key) => [['head', 1, true], ['body', 1], ['legs', .45], ['tail', 0]].map(([part, life, on]) => { const dead = !life, c = on ? '#2b1d3f' : dead ? DEAD : '#ffffff', whole = key === '20d', mark = MARKS[key]?.[part], w = whole ? 48 : 42, left = whole ? 23 : mark ? 13.6 : 0, name = part[0].toUpperCase() + part.slice(1);
  return button({ w, h: 20, face: on ? GOLD : FACE, on: (p) => { const m = p.at(8, 7); if (mark) p.g.drawImage(draw(18, 14, (q) => mark(q, c, on ? GOLD[0] : FACE[0])), 8, 8); if (whole) for (const k in WOLF) m.path(WOLF[k], k === part ? (dead ? '#ff8b98' : on ? '#c2401e' : '#ffd268') : on ? '#8a6414' : '#2a2048');
    slab(p, 10, 28, u(w) - 20, 6, 3, INK); if (life) slab(p, 11, 29, (u(w) - 22) * life, 4, 2, life < .6 ? '#ffd268' : '#6fdc92'); else for (let x = 13; x < u(w) - 14; x += 8) p(x, 30, 4, 2, '#ff6b7d'); }, texts: [[name, left + (w - left) / 2, 7, 'small', { align: 'c', colour: c, flat: on }]] }); });
export const AIMS = { '20a': 'Plain', '20b': 'Face, ribs, foot, tail', '20c': 'Skull, heart, paw, curl', '20d': 'The animal, with that part lit' };
export const AIM_MARKS = MARKS['20b'];
