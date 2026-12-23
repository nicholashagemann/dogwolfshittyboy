// Every button in the game, drawn by one function: a slanted slab in its icon's colour, printed all over with that icon, the icon itself large on the left.
// All places and sizes are steps of the 480 by 270 stage; the context must already be scaled to it.
import { ICON, pictureOf } from './icons.js';

export const FACE = '"Sofia Sans Semi Condensed", sans-serif';
const INK = '#1b1230', CREAM = '#fff6df', GOLD = '#ffcc45', LEAN = .16;
export const COLOURS = { // each button has its icon's colour
  bite: '#cc4f1e', leg: '#bb2745', kick: '#bb2745', stomp: '#bb2745', punch: '#bb2745', body: '#bd7c0e', call: '#7446c4', special: '#128070', guard: '#2272ad',
  skull: '#5b4585', ribs: '#5b4585', shank: '#5b4585', tail: '#5b4585', brain: '#a83d78', tracks: '#5c6480', tongue: '#b8324f', meat: '#a34a22', eyes: '#54348c', helix: '#2b8a4c', heart: '#b8324f', union: '#7a2f86', lock: '#4a3b66', back: '#5c6480', next: '#5c6480', again: '#2b8a4c', trophy: '#8a5a1c', gear: '#5c6480', versus: '#5b4585', sound: '#7446c4',
  woods: '#2f7a48', mountains: '#5a6796', jungle: '#17806a', savanna: '#cf7a1c', tundra: '#3f8fc0', delta: '#237f9c',
};
const letters = (g, words, x, y, size, { colour = CREAM, weight = 600, align = 'left', room = Infinity, shade = true } = {}) => {
  g.font = `${weight} ${size}px ${FACE}`; g.textAlign = align; const wide = g.measureText(words).width; if (wide > room) g.font = `${weight} ${size * room / wide}px ${FACE}`;
  if (shade) { g.fillStyle = 'rgba(27,18,48,.8)'; g.fillText(words, x + .45, y + .6); } g.fillStyle = colour; g.fillText(words, x, y); return Math.min(wide, room);
};
const slab = (g, [x, y, w, h], round, fill) => { g.save(); g.transform(1, 0, -LEAN, 1, x + h * LEAN / 2, y); g.beginPath(); g.roundRect(0, 0, w, h, round); g.restore(); if (fill) { g.fillStyle = fill; g.fill(); } };
const grown = ([x, y, w, h], by) => [x - by, y - by, w + by * 2, h + by * 2];
// Whole screen pixels for each pixel of the icon, so it stays crisp at any size of window.
// The height sets the scale, so a button can be turned edge-on without its icon growing.
const picture = (g, id, kind, x, y, size) => {
  const { d: dots, e, f } = g.getTransform(), cell = Math.max(1, Math.round(size * dots / ICON - .15)), real = cell * ICON / dots, whole = (at, from) => (Math.round((at - real / 2) * dots + from) - from) / dots;
  g.imageSmoothingEnabled = false; g.drawImage(pictureOf(id, kind), whole(x, e), whole(y, f), real, real);
};
// An icon on its own, around a point.
export const paintPicture = (g, id, x, y, size) => picture(g, id, 'icon', x, y, size);

const pips = (g, x, y, [full, all, extra = 0], needs) => {
  slab(g, [x - 1.6, y - 1.4, all * 5.6 + 2.2, 5.8], 1.6, 'rgba(27,18,48,.78)');
  for (let k = 0; k < all; k++) {
    const box = [x + k * 5.6, y, 4.6, 3], lit = k < full + extra; if (k === needs - 1) { slab(g, grown(box, .9), 1.2, GOLD); slab(g, grown(box, .25), .8, INK); }
    slab(g, box, .7, lit ? full + extra >= all ? GOLD : k < full ? CREAM : 'rgba(255,246,223,.5)' : 'rgba(255,246,223,.16)');
  }
};
const meter = (g, [x, y, w, h], full) => { slab(g, [x, y, w, h], .7, 'rgba(27,18,48,.75)'); if (full > 0) slab(g, [x, y, Math.max(1, w * full), h], .7, full < .35 ? '#ff5a62' : '#6fdc85'); };

// what: { box, icon, title, colour?, note?, word?, ready?, level?, pips?: [has, most, focus adds], needs?, meter?: 0-1, marks?: [lit, all], on, over, down, focus, off }
export const paintButton = (g, what) => {
  const { icon, title = '', note = '', word = '', level = 0, needs = 0, on, over, down, focus, off } = what, [bx, by, w, h] = what.box, big = h > 36, slim = w < 44;
  const y = by + (off ? 0 : down ? .9 : over ? -.9 : 0), box = [bx, y, w, h], text = off ? '#b5a6cc' : on ? INK : CREAM, how = { colour: text, shade: !on && !off };
  g.save(); g.textBaseline = 'alphabetic';
  slab(g, grown(box, 1.3), 4.2, focus || (over && !off) ? '#fff' : INK); if (focus || (over && !off)) slab(g, grown(box, .45), 3.4, INK);
  slab(g, box, 3, off ? '#40345c' : on ? GOLD : what.colour ?? COLOURS[icon]);
  g.save(); g.clip();
  g.globalAlpha = off ? .5 : on ? .55 : 1; const step = big ? 26 : 15, size = big ? 22 : 12.5; for (let k = 0, row = 0; row * step * .8 < h + step; row++) for (k = 0; k * step < w + step; k++) picture(g, icon, 'print', bx + k * step + (row % 2) * step / 2, y + 3 + row * step * .8, size); g.globalAlpha = 1;
  if (over && !off) { g.fillStyle = 'rgba(255,255,255,.16)'; g.fillRect(bx - 9, y, w + 18, h); }
  g.fillStyle = 'rgba(255,255,255,.3)'; g.fillRect(bx - 9, y, w + 18, down ? 0 : 1); g.fillStyle = 'rgba(27,18,48,.34)'; g.fillRect(bx - 9, y + h - 2.1, w + 18, down ? 0 : 2.1);
  g.restore();
  const wide = big ? 44 : slim ? 15 : 25.5; g.globalAlpha = off ? .45 : 1; picture(g, icon, 'icon', bx + (title === '' ? w / 2 : slim ? 8.6 : wide / 2 + (big ? 5 : .6)), y + h / 2 - (slim && title ? 1.6 : .4), wide); g.globalAlpha = 1;
  const x = bx + (slim ? 16.4 : big ? 56 : 29), end = bx + w - (slim ? 2.4 : 5), middle = y + h / 2;
  if (level) { g.fillStyle = INK; g.beginPath(); g.arc(bx + 23.4, y + h - 4.4, 4.3, 0, 7); g.fill(); letters(g, String(level), bx + 23.4, y + h - 2.2, 6.4, { colour: off ? '#b5a6cc' : GOLD, weight: 700, align: 'center', shade: false }); }
  if (slim) letters(g, title, x, middle + 1.6, 7.6, { ...how, room: end - x });
  else if (what.pips) {
    const taken = note ? letters(g, note, end + 1, y + 9.4, 9.6, { ...how, align: 'right' }) + 3 : 0; letters(g, title, x, y + 9.2, 8.8, { ...how, room: end - x - taken });
    pips(g, x + 1, y + h - 8.2, what.pips, needs); const from = x + what.pips[1] * 5.6 + 3; letters(g, word, end, y + h - 5, 6.4, { ...how, colour: what.ready && !off ? '#ffee9c' : text, align: 'right', room: end - from });
  } else {
    const two = word || what.marks; letters(g, title, x, middle + (two ? big ? -1 : -.8 : 2.8), big ? 13 : 8.8, { ...how, room: end - x });
    if (word) letters(g, word, x, middle + (big ? 10.5 : 7.4), big ? 8.4 : 6.4, { ...how, room: end - x });
    if (what.marks) for (let k = 0; k < what.marks[1]; k++) { g.save(); g.translate(x + 2.4 + k * 6.2, middle + 5); g.rotate(Math.PI / 4); g.fillStyle = off ? '#8d7daa' : INK; g.fillRect(-2.3, -2.3, 4.6, 4.6); g.fillStyle = k < what.marks[0] ? on ? '#fff' : GOLD : 'rgba(255,246,223,.25)'; g.fillRect(-1.5, -1.5, 3, 3); g.restore(); }
  }
  if (what.meter !== undefined) meter(g, [bx + 3.4, y + h - 4.6, w - 7, 2], what.meter);
  g.restore();
};

const MOODS = { bleed: '#ff9db0', poison: '#a6e05a', stun: '#ffd84f', blind: '#c9bce8', fear: '#86cdf5', rage: '#ff5a4a', up: '#a5ecb4', down: '#ff9a8c' };
// who: { x, name, level, hp: 0-1, hearts?: [left, all] }. 132 wide; the labels go under it.
// A plain strip, for things that are only read.
export const paintStrip = (g, words, box, lit) => { g.save(); g.textBaseline = 'alphabetic'; const [x, y, w, h] = box; slab(g, grown(box, .8), 2.6, INK); slab(g, box, 2, lit ? GOLD : '#40345c'); letters(g, words, x + w / 2, y + h / 2 + 2.4, 7, { colour: lit ? INK : '#cbbfe0', align: 'center', room: w - 8, shade: false }); g.restore(); };
export const paintPlate = (g, { x, y = 21, name, level, hp, hearts = [0, 0] }) => {
  g.save(); g.textBaseline = 'alphabetic'; slab(g, [x - 1.2, y - 1.2, 134.4, 25.4], 4, INK); slab(g, [x, y, 132, 23], 3, CREAM);
  const flat = { colour: INK, shade: false }, wide = letters(g, `Level ${level}`, x + 125, y + 10, 7, { ...flat, align: 'right' });
  const { d } = g.getTransform(), heart = Math.max(1, Math.round(11 * d / ICON - .15)) * ICON / d; // a small window cannot draw it any smaller
  for (let k = 0; k < hearts[1]; k++) { g.globalAlpha = k < hearts[0] ? 1 : .25; picture(g, 'heart', 'icon', x + 123.5 - wide - heart / 2 - k * heart, y + 7.4, 11); g.globalAlpha = 1; }
  letters(g, name, x + 6, y + 10.6, 9, { ...flat, room: 110 - wide - hearts[1] * heart }); slab(g, [x + 4.6, y + 14, 121, 5.4], 1.6, INK);
  if (hp > 0) { slab(g, [x + 5.5, y + 14.9, Math.max(1.5, 119.2 * hp), 3.6], 1, hp > .5 ? '#37a866' : hp > .25 ? '#e59a22' : '#d63a4c'); slab(g, [x + 6.2, y + 15.3, Math.max(.5, 119.2 * hp - 1.4), .9], .4, 'rgba(255,255,255,.4)'); }
  g.restore();
};
// A status under the plate. Rage is the loud one.
export const paintTag = (g, words, mood, [x, y, w, h]) => { g.save(); g.textBaseline = 'alphabetic'; slab(g, [x, y, w, h], 2, INK); letters(g, words, x + w / 2, y + h / 2 + 2.2, mood === 'rage' ? 7.4 : 6.6, { colour: MOODS[mood], weight: mood === 'rage' ? 'italic 700' : 600, align: 'center', room: w - 4, shade: false }); g.restore(); };
// What the enemy is about to do, and how charged it is: compare with your guard. 56 wide, 13 high.
export const paintThreat = (g, { x, y, icon, charge, most = 6 }) => { g.save(); slab(g, most ? [x, y, 56, 12] : [x + 37, y, 19, 12], 2, INK); picture(g, icon, 'icon', x + (most ? 9 : 46.5), y + 5.6, 14); if (most) pips(g, x + 19, y + 4.4, [charge, most], 0); g.restore(); };
// One line that explains what you point at.
export const paintHint = (g, words, x, y, align = 'left') => { g.save(); g.textBaseline = 'alphabetic'; g.font = `500 7.6px ${FACE}`; const w = Math.min(300, g.measureText(words).width) + 13, from = align === 'right' ? x - w : align === 'center' ? x - w / 2 : x; slab(g, [from, y, w, 13], 2.4, INK); letters(g, words, from + w / 2, y + 9.1, 7.6, { weight: 500, align: 'center', room: w - 12, shade: false }); g.restore(); };
