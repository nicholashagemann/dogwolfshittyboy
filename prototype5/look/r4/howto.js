import { art, canvas, disc, line, mix, pill, putter } from './px.js';
import { EYES, ICONS } from './icons.js';
import { AREAS, land } from './lands.js';
import { own } from './beasts.js';
import { PETITE, THINGS } from './things.js';
import * as kit from './kit.js';
// The words of the sheet. {names} are numbers the game fills in from its own rules, so they can never be wrong.
const RULES = { focus: 3, 'focus charge': 2, full: 6, 'bleed turns': 3 };
export const WORDS = [
  ['Every turn', 'You both pick a move. Guard goes first, then the faster animal.'],
  ['Charge', 'Moves you don\'t use grow stronger. Effects start at the flag.'],
  ['Guard', 'Stops attacks charged no higher than it is. Halves the rest.'],
  ['Watch', 'How the enemy stands shows its next move. Bosses can bluff.'],
  ['Attacks can miss', 'Senses hit, dodge avoids. A full charge can\'t be dodged.'],
  ['Aim', 'Click a part to weaken what it does. The body loses most health.'],
  ['Focus', '+{focus charge} charge for a move. {focus} an area, and a block gives one back.'],
  ['After a win', 'Pick one. DNA heals, mends, and grows mutations.'],
  ['When you die', 'Next life, play an animal you beat. Your old body holds DNA.'],
];
const fill = (s) => s.replace(/\{([^}]+)\}/g, (_, k) => RULES[k]);
const d = devicePixelRatio || 1, fit = () => document.documentElement.style.setProperty('--u', `${Math.max(1, Math.floor(Math.min(innerWidth / 480, innerHeight / 270) * d) / d)}px`); fit(); addEventListener('resize', fit);
const main = document.querySelector('main'), W = 149, H = 72;
const say = (to, text, x, y, colour) => { const s = document.createElement('span'); s.className = 'in'; s.textContent = text; s.style.left = `calc(${x} * var(--u))`; s.style.top = `calc(${y} * var(--u))`; if (colour) s.style.color = colour; to.append(s); };
const pips = (p, x, y, n, w = 7, on = '#fff') => { for (let k = 0; k < 6; k++) { const c = k < n ? (n === 6 ? '#ffd268' : on) : '#120d22'; p(x + k * (w + 2) + 1, y, w - 2, 4, c); p(x + k * (w + 2), y + 1, w, 2, c); } };
// a close-up of an animal in a small frame
const frame = (p, g, id, x, y, w, h, back, { pose = { kind: 'waiting' }, spot = 'eye', flip = false, dx = 0, dy = 0 } = {}) => { p(x - 1, y, w + 2, h, '#120d22'); p(x, y - 1, w, h + 2, '#120d22'); const c = canvas(w, h), q = c.getContext('2d'); q.fillStyle = back; q.fillRect(0, 0, w, h); q.drawImage(own(id, kit.poseFor(pose, 1, 10, 0), spot, w, h, { flip, dx, dy }), 0, 0); g.drawImage(c, x, y); };
const arrow = (p, x, y, c = '#8a76b8') => { p(x, y + 2, 5, 1, c); for (let k = 0; k < 3; k++) p(x + 5 + k, y + k, 1, 5 - k * 2, c); };
const icon = (p, k, x, y, c = '#fff') => art(p, x, y, ICONS[k], { '#': c, o: mix(c, '#54418a', .5) });
const DRAW = [
  (p, g) => { icon(p, 'shield', 8, 25, '#6fc3e8'); arrow(p, 29, 29); frame(p, g, 'cat', 42, 17, 44, 32, '#4a7a5a', { dx: 6, dy: 4 }); arrow(p, 91, 29); frame(p, g, 'pig', 103, 17, 40, 32, '#7a4a5a', { flip: true, dx: 6, dy: 4 }); },
  (p) => { const burst = (x, y, r, c) => { for (let q = 0; q < 8; q++) { const t = q / 8 * Math.PI * 2; line(p, x + Math.cos(t) * 3, y + Math.sin(t) * 3, x + Math.cos(t) * r, y + Math.sin(t) * r, c, 2); } }; burst(27, 29, 5, '#e8864a'); pips(p, 9, 42, 1, 5); arrow(p, 56, 28); burst(84, 27, 10, '#ffb03c'); pips(p, 74, 42, 5, 9); p(103, 26, 34, 11, '#ff8b98'); p(102, 27, 36, 9, '#ff8b98'); for (let k = 0; k < 3; k++) p(120 + k, 37 + k, 5 - k * 2, 1, '#ff8b98'); },
  (p) => { icon(p, 'shield', 8, 20, '#6fc3e8'); pips(p, 27, 23, 4, 4, '#6fc3e8'); icon(p, 'fangs', 82, 20, '#e8864a'); pips(p, 103, 23, 3, 4, '#e8864a'); art(p, 67, 22, ['.......#', '......##', '#....##.', '##..##..', '.####...', '..##....'], { '#': '#8fe8a0' }); icon(p, 'shield', 8, 37, '#6fc3e8'); pips(p, 27, 41, 2, 4, '#6fc3e8'); icon(p, 'fangs', 82, 37, '#e8864a'); pips(p, 103, 41, 5, 4, '#e8864a'); art(p, 67, 40, ['##...##', '.##.##.', '..###..', '.##.##.', '##...##'], { '#': '#ff8b98' }); },
  (p, g) => { frame(p, g, 'wolf', 38, 15, 58, 34, '#4a5a8a', { pose: { kind: 'threatening', motion: 'howl' }, flip: true, spot: 'head', dx: 4, dy: 2 }); arrow(p, 103, 30); icon(p, 'moonhowl', 119, 25, '#c9a8ff'); },
  (p, g) => { frame(p, g, 'lynx', 8, 17, 46, 32, '#566a8a', { dx: 4, dy: 3 }); icon(p, 'claw', 60, 26, '#e8864a'); const x = 82, w = 59; p(x - 1, 17, w + 2, 32, '#120d22'); p(x, 16, w, 34, '#120d22'); const c = canvas(w, 32), q = c.getContext('2d'); q.fillStyle = '#3579ab'; q.fillRect(0, 0, w, 32); [[-16, .25], [-8, .5], [0, 1]].forEach(([dx, how]) => { q.globalAlpha = how; q.drawImage(own('hare', kit.poseFor({ kind: 'waiting' }, 1, 10, 0), 'eye', w, 32, { flip: true, dx: -8 + 0, dy: 1 }), dx, 0); }); g.drawImage(c, x, 17); },
  (p, g) => { frame(p, g, 'bull', 48, 15, 90, 34, '#8a6a3a', { spot: 'eye', dx: 4, dy: 0 }); const x = 94, y = 32; for (const [a, b, w, h] of [[-13, -11, 7, 2], [-13, -11, 2, 7], [6, -11, 7, 2], [11, -11, 2, 7], [-13, 10, 7, 2], [-13, 5, 2, 7], [6, 10, 7, 2], [11, 5, 2, 7]]) p(x + a, y + b, w, h, '#ffd268'); },
  (p) => { for (let k = 0; k < 3; k++) { const e = EYES.cat; for (let j = 0; j < 7; j++) for (let i = 0; i < 9; i++) { const c = e[1][e[k < 2 ? 2 : 3][j][i]]; if (c) p(14 + k * 22 + i * 2, 24 + j * 2, 2, 2, c); } } arrow(p, 81, 29); pips(p, 95, 29, 5, 6); for (const k of [3, 4]) p(95 + k * 8 + 1, 29, 4, 4, '#ffd268'); },
  (p, g) => { ['lick', 'feast', 'stalk', 'retreat'].forEach((k, i) => { const [, face, ledge, cover] = THINGS[k][1].a; g.drawImage(pill(66, 15, face, ledge, { cover: (q, w, h, gg) => { const c = canvas(93, 34), cg = c.getContext('2d'); cover(putter(cg), 93, 34, cg); gg.drawImage(c, k === 'retreat' ? -27 : -14, -12); }, round: 6 }), 4 + (i & 1) * 71, 15 + (i >> 1) * 18); }); },
  (p, g) => { p(9, 32, 20, 3, '#f3e6cb'); for (const [x, y] of [[9, 31], [9, 35], [29, 31], [29, 35]]) disc(p, x, y, 2.4, '#f3e6cb'); arrow(p, 36, 31); for (let k = 0; k < 24; k++) { const t = k / 3.4, q = Math.sin(t) * 6; if (k % 3 === 1) p(56 - Math.abs(q), 21 + k * 1.1, Math.abs(q) * 2 + 1, 1, '#8a76b8'); p(55 + q, 21 + k * 1.1, 3, 2, '#6fd0ff'); p(55 - q, 21 + k * 1.1, 3, 2, '#ff8ac0'); } [['wolf', '#2b6e4b'], ['lion', '#a8600f'], ['grizzly', '#566a8a']].forEach(([id, c], i) => frame(p, g, id, 70 + i * 25, 21, 22, 26, c, { dx: 3, dy: 2 })); },
];
WORDS.forEach(([title, words], i) => { const s = document.createElement('section'), c = canvas(W, H), g = c.getContext('2d'), p = putter(g), h = document.createElement('h2'), t = document.createElement('p'); s.style.cssText = `left:calc(${10 + (i % 3) * 155.5} * var(--u));top:calc(${22 + Math.floor(i / 3) * 74} * var(--u))`; p(2, 0, W - 4, H, '#2a2046'); p(0, 2, W, H - 4, '#2a2046'); p(1, 1, W - 2, H - 2, '#2a2046'); DRAW[i](p, g); h.textContent = title; t.textContent = fill(words); s.append(c, h, t);
  if (title === 'Charge') say(s, 'Bleeds', 120, 28, '#1a1430'); if (title === 'After a win') [['Lick wounds', 39, 20], ['Feast', 110, 20], ['Stalk', 39, 38], ['Retreat', 110, 38]].forEach(([w, x, y]) => { say(s, w, x, y); s.lastChild.style.cssText += 'paint-order:stroke;-webkit-text-stroke:calc(1.6 * var(--u)) #1a1430'; }); main.append(s); });
{ const f = document.createElement('footer'), c = canvas(460, 18), g = c.getContext('2d'), p = putter(g); const strip = (x, k) => Object.keys(AREAS).forEach((a, i) => { const s = land(a, k); g.drawImage(s, 20, 11, 22, 18, x + i * 24, 0, 22, 18); for (const [q, r] of [[0, 0], [21, 0], [0, 17], [21, 17]]) p(x + i * 24 + q, r, 1, 1, '#1a1430'); }); strip(48, 'a'); arrow(p, 200, 7, '#ffd268'); strip(310, 'd'); f.append(c); main.append(f); say(f, 'Beat all', 0, 5); say(f, 'then again, mutated', 214, 5, '#ff9aa6'); }
document.fonts.load('10px dots').then(() => document.fonts.ready).then(() => { document.body.dataset.ready = 1; });
