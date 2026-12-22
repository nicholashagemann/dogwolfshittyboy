// The fonts still in the race, only at 50%, in everything the game writes. Here the signs, skulls and pips are drawn again in single dots.
import { mix, putter } from '../r4/px.js';
import { area, attack, HEAL, RETREAT, thing } from './buttons.js';
import { button, font, load, sheet, show, words, write } from './dots.js';
const LEFT = { 61: 'Rubik', 62: 'Fredoka', 63: 'Grandstander', 68: 'Averia' }, S = 50, INK = '#1a1430', CREAM = '#f3e6cb', GOLD = '#ffd268', R = Math.round;

// ---- signs in single dots, 32 by 28
const tooth = (p, x, w, y, len, c, up) => { for (let k = 0; k < len; k++) { const q = Math.max(1, R(w * (1 - (k / len) ** 1.7))); p(x + (w - q) / 2, up ? y - k : y + k, q, 1, c); } };
const SIGNS = {
  fangs: (p, c) => { for (const [x, w, l] of [[1, 7, 17], [10, 4, 8], [17, 4, 8], [23, 7, 17]]) tooth(p, x, w, 0, l, c); for (const [x, w, l] of [[4, 5, 9], [11, 4, 6], [17, 4, 6], [22, 5, 9]]) tooth(p, x, w, 26, l, c, true); },
  slit: (p, c) => { for (let x = 0; x < 32; x++) { const t = (x - 15.5) / 15.5, o = 11 * (1 - t * t) ** .8, i = x > 3 && x < 28 ? 8 * (1 - ((x - 15.5) / 12.5) ** 2) ** .8 : 0; p(x, 12 - o, 1, Math.max(1, o - i), c); p(x, 12 + i, 1, Math.max(1, o - i), c); } for (let k = -7; k <= 7; k++) { const q = 5 * (1 - (k / 8) ** 2); p(15.5 - q / 2, 12 + k, q, 1, c); } },
  star: (p, c) => { for (let k = -13; k <= 13; k++) { const a = Math.abs(k), q = a > 5 ? (13 - a) * .5 + 1 : 5 + (5 - a) ** 1.75 * .62; p(16 - q, 13 + k, q * 2, 1, c); } },
  claw: (p, c) => { for (const [x, y, l] of [[3, 8, 17], [10, 2, 24], [18, 0, 25], [26, 4, 19]]) for (let k = 0; k < l; k++) { const q = 4.6 * Math.sin(Math.PI * Math.min(.98, (k + 2) / (l + 2)) ** .7); p(x + 2 - q / 2 + (x < 14 ? 1 : -1) * k * .12, y + k, Math.max(1, q), 1, c); } },
};
const SKULL = ['..##########..', '.############.', '##############', '##############', '##...####...##', '#.....##.....#', '#.....##.....#', '##...####...##', '######..######', '.############.', '..##.####.##..', '..##.####.##..'];
const map = (p, rows, c) => rows.forEach((r, y) => [...r].forEach((v, x) => v === '#' && p(x, y, 1, 1, c)));
const slab = (p, x, y, w, h, r, c) => { for (let k = 0; k < h; k++) { const d = Math.max(r - k - .5, k + .5 - (h - r), 0), q = d ? r - Math.sqrt(Math.max(0, r * r - d * d)) : 0; p(x + R(q), y + k, w - R(q) * 2, 1, c); } };
const crisp = (b) => ({ ...b, pieces: (b.pieces ?? []).map((it) => { const [name, , , w, h] = it, [first, second] = name.split(' '), shade = second === 'shade', dark = mix(b.face[1], '#000000', .35), full = second === 'true';
  const dots = SIGNS[first] ? (p) => SIGNS[first](p, shade ? dark : '#ffffff') : first === 'skull' ? (p) => map(p, SKULL, full ? '#ffffff' : '#1d1532') : first === 'pip' ? (p) => slab(p, 0, 0, w * 2, h * 2, 4, full ? '#ffffff' : '#1d1532') : first === 'level' ? (p) => slab(p, 0, 0, w * 2, h * 2, 4, INK) : first === 'flag' ? (p) => { slab(p, 0, 0, w * 2, 14, 4, '#ffe27a'); for (let k = 0; k < 4; k++) p(w - 4 + k, 14 + k, 8 - k * 2, 1, '#ffe27a'); } : first === 'target' ? (p) => { for (let y = 0; y < 14; y++) for (let x = 0; x < 14; x++) { const d = Math.hypot(x - 6.5, y - 6.5); if ((d < 7 && d > 5) || d < 2.4) p(x, y, 1, 1, '#ffffff'); } } : undefined;
  return [...it.slice(0, 6), it[6], dots]; }) });

// ---- examples: each fills one column. u: units to dots
const u = (n) => R(n * 2), W = 104;
const page = (h, f, draw) => { const c = sheet(S, W, h), g = c.getContext('2d'); draw(putter(g), (role, text, x, y, o) => write(g, f, S, role, text, u(x), u(y), o), g); return [c]; };
const wrap = (f, role, text, room) => { const out = ['']; for (const w of text.split(' ')) { const t = `${out.at(-1)} ${w}`.trim(); if (words(f, S, role, t).wide > u(room)) out.push(w); else out[out.length - 1] = t; } return out; };
const CARDS = [attack({ id: 'bite', name: 'Snap', sign: 'fangs', power: '38', level: 3, kills: [2, 4], chance: 85 }), attack({ id: 'leg', name: 'Hamstring', sign: 'claw', power: '29', level: 10, kills: [4, 4], charge: 6, chance: 60 }), attack({ id: 'call', name: 'Glare', sign: 'slit', note: 'Dodge, speed down' }), attack({ id: 'special', name: 'Spray', sign: 'star', power: '30', mark: ['Blinds', '#ffe27a', 60, 25], charge: 5, chance: 75 })].map((b, i) => crisp({ ...b, key: `${b.name} ${i}` }));
const OTHERS = [thing('begin', 'a'), thing('union', 'b'), thing('brags', 'a'), RETREAT, HEAL];
const PLACES = [area('jungle', 'a'), area('jungle', 'd'), area('tundra', 'b'), area('delta', 'd')];
const GENES = [['Stinger', 'Body attack poisons', '2 DNA', ['#4a7a26', '#2a4715'], [26, -3, 27]], ['Spines', 'Biting it hurts', '3 DNA', ['#96690f', '#573b08'], [28, 30]]];
const gene = async (f, [name, does, price, [face, ledge], [ox, oy, end = 99]]) => { const w = 97, h = 40, i = await load('mutant', S), b = await button(S, f, { key: name, w, h, face: [face, ledge], covers: [{ pic: 'mutant', dots: (c) => { c.width = u(48); c.height = u(h); const q = c.getContext('2d'); q.drawImage(i, -u(ox), -u(oy)); q.clearRect(0, u(end), c.width, c.height); } }] }), g = b.getContext('2d'), p = putter(g), t = (role, text, x, y, o) => write(g, f, S, role, text, u(x + 2), u(y + 2), o), edge = mix(face, '#000000', .25);
  t('name', name, 8, 9, { edge }); t('tiny', does, 8, 18.5, { edge }); const wide = words(f, S, 'small', price).wide; slab(p, u(10), u(26), wide + 20, u(10), 9, INK); t('small', price, 13, 29, { colour: GOLD }); return b; };
const plate = (p, t, name, lv, hp, colour) => { slab(p, 0, 0, u(W), u(24), 8, INK); slab(p, 2, 2, u(W) - 4, u(24) - 4, 7, '#f4e6cb'); t('name', name, 5, 7.5, { colour: '#2b1d3f' }); t('name', lv, W - 5, 7.5, { colour: '#8f5710', align: 'r' }); slab(p, u(5), u(14), u(W - 10), 11, 5, INK); slab(p, u(5) + 2, u(14) + 2, R((u(W - 10) - 4) * hp), 7, 3, colour); };
const tag = (p, t, f, text, x, y, colour) => { const w = words(f, S, 'small', text).wide + 12; slab(p, u(x), u(y), w, u(9), 7, INK); t('small', text, x + 3, y + 4.5, { colour }); return x + w / 2 + 2; };
const PARTS = [
  ['Attacks', async (f) => Promise.all(CARDS.map((b) => button(S, f, b)))],
  ['In a fight', async (f) => { const i = await load('skunk', S); return page(140, f, (p, t, g) => { plate(p, t, 'Skunk', 'Lv. 6', .42, '#d8932f'); let x = tag(p, t, f, 'Bleeds 3', 0, 26, '#ff9db0'); tag(p, t, f, 'Poisoned', x, 26, '#a6e05a'); x = tag(p, t, f, 'Stunned', 0, 37, '#ffd84f'); tag(p, t, f, 'Scared', x, 37, '#86cdf5'); g.drawImage(i, u(-10), u(138) - i.height); t('title', '-34', 74, 57, { colour: '#ff6b7d', edge: INK, align: 'c' }); t('name', 'Critical!', 74, 69, { colour: GOLD, edge: INK, align: 'c' }); t('head', 'Missed!', 74, 83, { edge: INK, align: 'c' }); }); }],
  ['Buttons', async (f) => Promise.all(OTHERS.map((b) => button(S, f, b)))],
  ['Areas', async (f) => Promise.all(PLACES.map((b) => button(S, f, b)))],
  ['Mutations', async (f) => Promise.all(GENES.map((g) => gene(f, g)))],
  ['How to play', async (f) => { const notes = [['Charge', "Moves you don't use grow stronger. Effects start at the flag."], ['Attacks can miss', "Senses hit, dodge avoids. A full charge can't be dodged."], ['When you die', 'Next life, play an animal you beat. Your old body holds DNA.']], rows = notes.map(([a, b]) => [a, wrap(f, 'small', b, W - 12)]), h = rows.reduce((n, [, l]) => n + 19 + l.length * 8.4, 0); return page(h, f, (p, t) => { let y = 0; for (const [a, lines] of rows) { const tall = 15 + lines.length * 8.4; slab(p, 0, u(y), u(W), u(tall), 8, '#33265c'); t('name', a, 6, y + 7.5, { colour: GOLD }); lines.forEach((l, k) => t('small', l, 6, y + 17 + k * 8.4, { colour: CREAM })); y += tall + 4; } }); }],
  ['Stats and numbers', async (f) => page(74, f, (p, t) => { [['Health', '4'], ['Attack', '3.5'], ['Defense', '2'], ['Speed', '5'], ['Dodge', '1.5'], ['Senses', '4']].forEach(([a, b], k) => { t('small', a, k % 2 * 54, 5 + (k >> 1) * 10); t('small', b, k % 2 * 54 + 46, 5 + (k >> 1) * 10, { align: 'r', colour: GOLD }); }); t('head', '0123456789', 0, 41); t('name', '+2 focus, 95%, 12 DNA', 0, 54); t('tiny', 'Lv. 1  Lv. 4  Lv. 7  Lv. 10', 0, 66, { colour: GOLD }); })],
  ['Every letter', async (f) => page(62, f, (p, t) => { ['ABCDEFGHIJKLM', 'NOPQRSTUVWXYZ', 'abcdefghijklm', 'nopqrstuvwxyz'].forEach((l, k) => t('name', l, 0, 6 + k * 11)); t('small', "Don't stop! Why? (It's 50%.)", 0, 52, { colour: '#d9cbe8' }); })],
];
const el = (tag, cls = '', ...kids) => { const e = document.createElement(tag); e.className = cls; e.append(...kids); return e; };
const all = document.getElementById('all'), fonts = Object.fromEntries(await Promise.all(Object.keys(LEFT).map(async (k) => [k, await font(k, 'glyphs50')])));
const bigs = el('div', 'bigs'); for (const [k, f] of Object.entries(fonts)) { const c = sheet(S, 224, 24); write(c.getContext('2d'), f, S, 'big', 'dogwolfshittyboy', 0, 20, { colour: GOLD }); bigs.append(el('div', '', el('b', '', k), show(c, S, `The title in ${LEFT[k]}`))); } all.before(bigs);
for (const [name, make] of PARTS) { const row = el('div', 'cols'); for (const [k, f] of Object.entries(fonts)) row.append(el('div', 'col', ...(await make(f)).map((c) => show(c, S, `${name} in ${LEFT[k]}`)))); all.append(el('h2', '', name), row); }
document.getElementById('names').append(...Object.entries(LEFT).map(([k, n]) => el('div', '', el('b', '', k), n))); document.body.dataset.ready = 1;
