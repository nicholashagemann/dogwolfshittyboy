// The buttons Nick chose on round four, by their numbers there.
import { ICONS } from '../r4/icons.js';
import { LANDS, AREAS, land } from '../r4/lands.js';
import { COMPARES, PETITE, SETTINGS, SOUNDS, THINGS } from '../r4/things.js';
import { disc, hash, line, mix, recolour, rgb } from '../r4/px.js';
import { fade, rows } from './dots.js';
const TINT = { bite: ['#c04e1e', '#6e2712'], leg: ['#c22f4a', '#6d1730'], body: ['#96690f', '#573b08'], call: ['#8052c4', '#472a7a'], special: ['#25845a', '#134a33'] };
const SKULL = ['.#####.', '#######', '#..#..#', '#######', '.#####.', '.#.#.#.'], TARGET = ['..###..', '.#...#.', '#..#..#', '#.###.#', '#..#..#', '.#...#.', '..###..'], tint = (n) => (n >= 85 ? '#8fe8a0' : n >= 60 ? '#ffd268' : '#ff9aa6');
const soft = (c) => (p, w, h) => { p(1, 0, w - 2, h, c); p(0, 1, w, h - 2, c); };
export const attack = ({ id, name, sign, power, level, kills, note, mark, charge = 3, chance, plain, pic }) => { const face = TINT[id], dark = mix(face[1], '#000000', .35), art = ICONS[sign], pieces = [[`${sign} shade ${id}`, 6, 3, 16, art.length, rows(art, { '#': dark, o: dark })], [`${sign} ${id}`, 5, 2, 16, art.length, rows(art, { '#': '#ffffff', o: mix(face[0], '#ffffff', .5) })]], texts = [[name, 25, 7.3, 'name']];
  if (power) texts.push([power, 87, 7.3, 'name', { align: 'r' }]); if (level) { pieces.push(['level', 5, 13, 18, 8, soft('#1a1430')]); texts.push([`Lv. ${level}`, 14, 17, 'tiny', { colour: '#ffd268', flat: true, align: 'c' }]); } if (note) texts.push([note, 8, level ? 23.4 : 22.2, 'small']);
  if (kills) for (let k = 0; k < kills[1]; k++) pieces.push([`skull ${k < kills[0]}`, 26 + k * 8, 13, 7, 6, rows(SKULL, { '#': k < kills[0] ? '#ffffff' : '#1d1532' }), true]);
  if (mark) { pieces.push([`flag ${mark[0]}`, mark[2], 18, mark[3], 9, (p, w) => { p(1, 0, w - 2, 7, mark[1]); p(0, 1, w, 5, mark[1]); p((w >> 1) - 1, 7, 3, 1, mark[1]); p(w >> 1, 8, 1, 1, mark[1]); }]); texts.push([mark[0], mark[2] + mark[3] / 2, 21.6, 'tiny', { colour: '#1a1430', flat: true, align: 'c' }]); }
  if (chance) { texts.push([`${chance}%`, 87, 14.7, 'small', { align: 'r', colour: plain ? tint(chance) : '#ffffff' }]); if (!plain) pieces.push(['target', 63, 11, 7, 7, rows(TARGET, { '#': '#ffffff' })]); }
  for (let k = 0; k < 6; k++) pieces.push([`pip ${k < charge}`, 8 + k * 13, 27, 11, 4, soft(k < charge ? '#ffffff' : '#1d1532')]);
  const f = rgb(face[0]), covers = pic ? [{ pic, dots: (c) => recolour(c, (...v) => v.map((q, i) => q * .5 + f[i] * .5 - 10)) }] : []; return { key: name, w: 93, h: 34, face, covers, pieces, texts, name }; };
export const wide = (key, name, face, covers, left) => ({ key, name, w: 93, h: 34, face, covers, texts: [[name, left ? 9 : 46.5, 16.6, 'name', left ? {} : { align: 'c' }]] });
export const area = (id, k) => wide(`${id} ${k}`, AREAS[id][k > 'c' ? 1 : 0], AREAS[id][k > 'c' ? 3 : 2], [(p, w, h, g) => g.drawImage(land(id, k), 0, 0)]);
export const thing = (id, k, covers) => { const [name, opts] = THINGS[id], [, face, ledge, cover, left] = opts[k]; return wide(`${id} ${k}`, name, [face, ledge], covers ?? [cover], left); };
// 27a again, with the grass parted wider, so both eyes show in full
const GRASS = ['#3f7d35', '#2d5f2a', '#54963f'], stalk = (p, w, h) => { p(0, 0, w, h, '#1a3a1c'); const y = 7; for (let x = -2; x < w + 2; x += 2) { const near = Math.abs(x - w + 23) < 15, high = h * (.45 + hash(x) * .5), top = near ? Math.max(h - high, y + 8 + hash(x, 5) * 4) : h - high; line(p, x, h, x + (hash(x, 2) - .5) * (near ? 3 : 7), top, GRASS[Math.floor(hash(x, 4) * 3)], 2); } };
const EYE = ['.akka.', 'aakkaa', 'aakkaa', 'aakkaa', 'aakkaa', '.akka.'], eye = (x) => ['eye', x, 6, 6, 6, rows(EYE, { a: '#ffd84a', k: '#1a1408' })];
const dust = (p, w, h) => { const list = [[w - 4, h - 4, 6], [w - 13, h - 2, 5], [w - 20, h, 4], [w - 8, h - 10, 3]]; for (const [x, y, r] of list) { disc(p, x, y, r, '#c4a472'); disc(p, x - 1, y - 1, r * .75, '#e0c69a'); } };
const heal = PETITE.heal[4].c, back = PETITE.back[4].b, compare = COMPARES.c, bird = SOUNDS.b, frog = SOUNDS.c;
export const SNAP = attack({ id: 'bite', name: 'Snap', sign: 'fangs', power: '38', level: 3, kills: [2, 4] }), BEGIN = thing('begin', 'a'), RETREAT = thing('retreat', 'b', [{ pic: 'leaving', dots: fade((a) => (a - .06) * 2.8) }, dust]), HEAL = { key: 'heal', name: 'Heal', w: 62, h: 24, face: [heal[1], heal[2]], covers: [heal[3]], texts: [['Heal', 31, 7.4, 'name', { align: 'c' }], ['1 DNA', 31, 16.8, 'small', { align: 'c', colour: '#ffd268' }]] };
export const GLARE = attack({ id: 'call', name: 'Glare', sign: 'slit', note: 'Dodge, speed down' });
const sound = (name, set) => ({ name, small: [[`${name} on`, 16, 13, set[1]], [`${name} off`, 16, 13, set[2]]] });
export const CHOSEN = [
  ['3b', [GLARE]], ['6a', [SNAP]], ['7c', [attack({ id: 'body', name: 'Shove', sign: 'burst', power: '26', level: 1, kills: [0, 1], note: 'Drains charge' })]],
  ['9c', [attack({ id: 'body', name: 'Shove', sign: 'burst', power: '34', level: 2, kills: [1, 3], pic: 'bull-body' }), attack({ id: 'leg', name: 'Swipe', sign: 'claw', power: '31', level: 1, kills: [0, 1], pic: 'wolf-leg' }), attack({ id: 'special', name: 'Spray', sign: 'star', power: '30', mark: ['Blinds', '#ffe27a', 60, 25], charge: 5, pic: 'skunk-special' })], 'Not decided yet'],
  ['10a', [{ ...attack({ id: 'bite', name: 'Snap', sign: 'fangs', power: '38', level: 2, kills: [1, 3], chance: 85, charge: 4 }), key: 'Snap 85' }], '10a or 10b? The number follows 11c'], ['10b', [{ ...attack({ id: 'leg', name: 'Swipe', sign: 'claw', power: '31', level: 2, kills: [1, 3], chance: 55, plain: true, charge: 4 }), key: 'Swipe 55' }], '10a or 10b? The number follows 11c'],
  ['14a', [area('jungle', 'a')]], ['14d', [area('jungle', 'd')]], ['15a', [area('savanna', 'a')]], ['16b', [area('tundra', 'b')]], ['17a', [area('delta', 'a')]], ['17d', [area('delta', 'd')]],
  ['21a', [BEGIN]], ['22b', [thing('union', 'b')]], ['23a', [thing('brags', 'a')]], ['24b', [thing('record', 'b')]], ['26a', [thing('feast', 'a')]], ['27a', [{ ...wide('stalk', 'Stalk', ['#1a3a1c', '#173316'], [stalk]), pieces: [eye(62), eye(73)] }], 'Now with both eyes in full'],
  ['28b', [RETREAT]], ['28c', [thing('retreat', 'c')], 'Kept as a spare'], ['29a', [thing('guard', 'a')]], ['29c', [thing('guard', 'c')], 'Kept as a spare'], ['30c', [HEAL]],
  ['32b', [{ ...wide('back', 'Back', [back[1], back[2]], [back[3]]) }]], ['33c', [{ key: 'compare', name: 'Compare', w: 40, h: 20, face: [compare[1], compare[2]], covers: [compare[3]] }]], ['34b', [sound('Bird', bird)], 'Music, on and off'], ['34c', [sound('Frog', frog)], 'Sound, on and off'], ['35a', [{ name: 'Settings', small: [['cog', 16, 13, SETTINGS.a[1]]] }]],
];
