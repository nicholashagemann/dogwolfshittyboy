import * as kit from './kit.js';
import { art, canvas, mix, pill, putter, recolour } from './px.js';
import { AIMS, BEAST, EYES, ICONS, partOf, STANDS } from './icons.js';
import { AREAS, land, LANDS } from './lands.js';
import { closeUp, me } from './beasts.js';
import { COMPARES, PETITE, SETTINGS, SOUNDS, THINGS } from './things.js';

const el = (tag, cls = '', text = '') => { const e = document.createElement(tag); e.className = cls; e.textContent = text; return e; };
const cap = (s) => s[0].toUpperCase() + s.slice(1);
const fit = () => { const d = devicePixelRatio || 1; document.documentElement.style.setProperty('--u', `${Math.min(3, Math.max(1, Math.floor((innerWidth - 40) * d / 480) / d))}px`); }; fit(); addEventListener('resize', fit);

// Picks, kept between visits.
const picks = new Set(JSON.parse(localStorage.getItem('round4') ?? '[]')), order = [];
const tell = () => { const on = order.filter((k) => picks.has(k)); document.getElementById('picks').textContent = on.length ? on.join(', ') : 'Nothing picked yet'; localStorage.setItem('round4', JSON.stringify(on)); };
document.getElementById('copy').onclick = async ({ target }) => { await navigator.clipboard.writeText(order.filter((k) => picks.has(k)).join(', ')); target.textContent = 'Copied'; setTimeout(() => { target.textContent = 'Copy'; }, 1200); };

let count = 0; const all = document.getElementById('all');
const section = (title, note, tall = false) => { const n = ++count, h = el('h2'), row = el('div', `row${tall ? ` tall ${tall === true ? '' : tall}` : ''}`); h.append(el('b', '', n), title); all.append(h); if (note) all.append(el('p', '', note)); all.append(row);
  return (letter, name, things) => { const key = `${n}${letter}`, box = el('div', `opt${picks.has(key) ? ' on' : ''}`), b = el('button', 'pick'), set = el('div', 'set'); order.push(key); b.append(el('b', '', key), name); b.setAttribute('aria-pressed', picks.has(key)); b.onclick = () => { picks.has(key) ? picks.delete(key) : picks.add(key); box.classList.toggle('on', picks.has(key)); b.setAttribute('aria-pressed', picks.has(key)); tell(); }; set.append(...things); box.append(b, set); row.append(box); }; };

// A button of the game: its picture on the grid, its words on top. words: [text, x, y, class]
const button = (w, h, [face, ledge], cover, words, { state = '', dead = false, stroke = mix(ledge, '#000000', .25) } = {}) => { const b = el('div', 'b'); b.style.cssText = `width:calc(${w + 4} * var(--u));height:calc(${h + 6} * var(--u))`; b.style.setProperty('--s', state === 'off' ? '#2a2240' : stroke);
  let c = null; const show = (s) => { const n = pill(w, h, face, ledge, { state: s, cover }); c ? c.replaceWith(n) : b.append(n); c = n; b.classList.toggle('down', s === 'down'); }; show(state);
  if (state !== 'off' && !dead) { b.onpointerenter = () => show('over'); b.onpointerleave = () => show(state); b.onpointerdown = () => show('down'); b.onpointerup = () => show('over'); }
  for (const [text, x, y, cls = ''] of words) { const t = el('span', `t ${cls}${state === 'off' ? ' off' : ''}`, text); t.style.left = `calc(${x + 2} * var(--u))`; t.style.top = `calc(${y + 2} * var(--u))`; b.append(t); } return b; };
const picture = (w, h, f, zoom = 1) => { const c = canvas(w, h); f(putter(c.getContext('2d')), c.getContext('2d')); c.style.width = `calc(${w * zoom} * var(--u))`; return c; };

// ---- attacks
const TINT = { bite: ['#c04e1e', '#6e2712'], leg: ['#c22f4a', '#6d1730'], body: ['#96690f', '#573b08'], call: ['#8052c4', '#472a7a'], special: ['#25845a', '#134a33'], guard: ['#2f78a8', '#184362'] };
const SKULL = ['.#####.', '#######', '#..#..#', '#######', '.#####.', '.#.#.#.'], TARGET = ['..###..', '.#...#.', '#..#..#', '#.###.#', '#..#..#', '.#...#.', '..###..'];
const icon = (p, rows, face) => { art(p, 6, 3, rows, { '#': mix(face[1], '#000000', .35), o: mix(face[1], '#000000', .35) }); art(p, 5, 2, rows, { '#': '#ffffff', o: mix(face[0], '#ffffff', .5) }); };
const pipsOn = (p, full) => { for (let k = 0; k < 6; k++) { const x = 8 + k * 13, c = k < full ? (full === 6 ? '#ffd268' : '#fff') : '#1d1532'; p(x + 1, 27, 9, 4, c); p(x, 28, 11, 2, c); } };
const flag = (p, x, w, c) => { p(x + 1, 18, w - 2, 7, c); p(x, 19, w, 5, c); p(x + (w >> 1) - 1, 25, 3, 1, c); p(x + (w >> 1), 26, 1, 1, c); };
const chanceTint = (n) => (n >= 85 ? '#8fe8a0' : n >= 60 ? '#ffd268' : '#ff9aa6');
const attack = ({ id, name, sign, power = '', level = 1, kills = null, note = '', mark = null, charge = 3, cover = null, chance = null, way = '', state = '' }) => { const face = TINT[id], w = 93, words = [[name, 25, 3.2], [power, 86, 3.2, 'r']];
  if (level) words.push([`Lv. ${level}`, 14, 14.3, 'xs gold c']); if (note) words.push([note, 8, level ? 20.8 : 20, level ? 's n' : 's']); if (mark) words.push([mark[0], mark[2] + mark[3] / 2, 18.6, 'xs no c']);
  if (chance !== null && way !== 'c') words.push([`${chance}%`, 86, 11.6, 's r']);
  const b = button(w, 34, face, (p, W, H, g) => { cover?.(p, W, H, g); icon(p, sign, face); if (level) { p(6, 13, 16, 8, '#1a1430'); p(5, 14, 18, 6, '#1a1430'); }
    if (kills) for (let k = 0; k < kills[1]; k++) art(p, 26 + k * 8, 12, SKULL, { '#': k < kills[0] ? '#fff' : '#1d1532' });
    if (mark) flag(p, mark[2], mark[3], charge >= mark[4] ? mark[1] : '#1a1430'); pipsOn(p, charge);
    if (chance !== null && way !== 'b') { const x = way === 'c' ? 77 : 64, c = way === 'c' ? '#fff' : '#ffffff'; if (way === 'c') { art(p, x, 11, TARGET.map((r, j) => (j > 1 && j < 5 ? r.slice(0, 2) + '...' + r.slice(5) : r)), { '#': c }); const off = chance >= 85 ? [3, 3] : chance >= 60 ? [5, 1] : [-3, 6]; p(x + off[0] - 1, 11 + off[1] - 1, 3, 3, chanceTint(chance)); } else art(p, x, 11, TARGET, { '#': c }); }
  }, words, { state }); const [pow, lv] = [b.querySelectorAll('.t')[1], b.querySelector('.gold')]; if (lv) lv.style.webkitTextStroke = '0'; if (mark) [...b.querySelectorAll('.t')].find((t) => t.textContent === mark[0]).style.color = charge >= mark[4] ? '#1a1430' : mark[1]; if (way === 'b' || way === 'd') [...b.querySelectorAll('.t')].find((t) => t.textContent === `${chance}%`).style.color = chanceTint(chance); return b; };

const symbols = (title, id, name, list, extra = {}, note = '') => { const add = section(title, note); list.forEach(([k, what], i) => add('abc'[i], what, [attack({ id, name, sign: ICONS[k], level: 0, ...extra }), picture(16, 14, (p) => art(p, 0, 0, ICONS[k], { '#': '#fff', o: mix(TINT[id][0], '#ffffff', .5) }), 2)])); };
const CALL = { note: '', charge: 3 };
symbols('Howl', 'call', 'Howl', [['moonhowl', 'Howling head'], ['sithowl', 'Sitting wolf and moon'], ['uphowl', 'Head against the moon']], { ...CALL, note: 'Attack up' }, 'Every call gets its own symbol.');
symbols('Growl', 'call', 'Growl', [['snarl', 'Angry brows, bared teeth'], ['wolfface', 'Wolf face'], ['rumble', 'Rumbling jaws']], { ...CALL, note: 'Attack down' });
symbols('Glare', 'call', 'Glare', [['eyes', 'Narrowed eyes'], ['slit', 'Slit pupil'], ['stare', 'Wide stare']], { ...CALL, note: 'Dodge, speed down' });
symbols('Roar', 'call', 'Roar', [['roarside', 'Wide open mouth'], ['mane', 'Lion'], ['rings', 'Sound waves']], { ...CALL, note: 'Defense down' });
symbols('Chest beat', 'special', 'Chest beat', [['ape', 'Gorilla'], ['fist', 'Fist']], { ...CALL, note: 'Attack, defense up' });
symbols('Snap', 'bite', 'Snap', [['fangs', 'Four fangs'], ['jaws', 'Jaws'], ['zigzag', 'Full set of teeth']], { power: '38', level: 3, kills: [2, 4] }, 'Also for Bite, Nip and the other mouth attacks. "a" is the one you picked, in pixels.');
symbols('Shove', 'body', 'Shove', [['shove', 'A push'], ['ram', 'Ram'], ['burst', 'Impact']], { power: '26', level: 1, kills: [0, 1], note: 'Drains charge' }, 'For every attack with the whole body.');
{ const add = section('The rest, to match', 'Claws, hooves, fists, specials and Guard. One pick for all five.', 'wide'); add('a', 'All five', [['leg', 'Slash', 'claw', '31'], ['leg', 'Kick', 'hoof', '29'], ['leg', 'Punch', 'fist', '33'], ['special', 'Leap', 'star', '40'], ['guard', 'Guard', 'shield', '']].map(([id, name, k, power]) => attack({ id, name, sign: ICONS[k], power, level: 0 }))); }

// ---- backgrounds
{ const add = section('Attack backgrounds', 'A close-up of your own animal in the middle of that very attack. Longhorn, wolf and skunk, each in one row.', 'wide');
  const SIGN = { claw: 'claw', stomp: 'hoof', howl: 'moonhowl', growl: 'snarl', glare: 'eyes' }, SPECIAL = { bull: ['Rages', '#ff9a5a', 60, 26, 3], wolf: null, skunk: ['Blinds', '#ffe27a', 60, 25, 5] };
  const ways = [['a', 'In full colour, breaking up towards the words'], ['b', 'In the colour of the button'], ['c', 'In its own colours, but faded'], ['d', 'In a window']];
  for (const [way, what] of ways) add(way, what, ['bull', 'wolf', 'skunk'].flatMap((who) => ['bite', 'leg', 'body', 'call', 'special'].map((id, i) => { const { creature } = me(who), m = kit.moveOf(creature, id), base = me(who); const sign = id === 'leg' ? SIGN[who === 'bull' ? 'stomp' : 'claw'] : id === 'call' ? SIGN[m.name] : { bite: 'fangs', body: 'shove', special: 'star' }[id];
    return attack({ id, name: cap(m.name), sign: ICONS[sign], power: String(kit.powerOf(base, id, false) ?? ''), level: id === 'call' || id === 'special' ? 0 : 1 + i, kills: id === 'call' || id === 'special' ? null : [1, 2 + i], mark: id === 'special' ? SPECIAL[who] : null, charge: id === 'special' ? 5 : 3 + (i === 1 ? 3 : 0), cover: (p, w, h, g) => g.drawImage(closeUp(way, who, id, TINT[id], w, h), 0, 0) }); }))); }

// ---- chance to hit
{ const add = section('Chance to hit', 'New: attacks can miss. Ways to show how likely it is to land; the numbers are examples.', true);
  for (const [way, what] of [['a', 'Target and number'], ['b', 'Number in green, yellow or red'], ['c', 'No number: how close the dot is to the middle'], ['d', 'Target and coloured number']]) add(way, what, [[95, 'body', 'Shove', 'shove', '26'], [85, 'bite', 'Snap', 'fangs', '38'], [70, 'special', 'Saber stab', 'star', '52'], [40, 'leg', 'Slash', 'claw', '31']].map(([chance, id, name, k, power]) => attack({ id, name, sign: ICONS[k], power, way, chance, level: id === 'special' ? 0 : 2, kills: id === 'special' ? null : [1, 3], mark: id === 'special' ? ['Bleeds', '#ff8b98', 60, 26, 5] : null, charge: 4 }))); }
{ const add = section('Which chance', 'The same Snap three times: against an ordinary enemy, an easy one and one that dodges well.', true);
  for (const [way, what, list] of [['a', "The attack's own number, always the same, like its power", [[85, ''], [85, ''], [85, '']]], ['b', "Its own number, green when this enemy is easier to hit, red when harder", [[85, '#fff'], [85, '#8fe8a0'], [85, '#ff9aa6']]], ['c', 'The real chance against this enemy', [[85, ''], [95, ''], [55, '']]]]) add(way, what, list.map(([chance, tint]) => { const b = attack({ id: 'bite', name: 'Snap', sign: ICONS.fangs, power: '38', way: 'a', chance, level: 2, kills: [1, 3], charge: 4 }); if (tint) [...b.querySelectorAll('.t')].find((t) => t.textContent === `${chance}%`).style.color = tint; return b; })); }

// ---- areas
for (const [key, [good, bad, ca, cb]] of Object.entries(AREAS)) { const add = section(good, `"a" is in the game now. "d" and "e" are for ${bad}: the same place, gone wrong.`, 'areas'); for (const k of 'abcde') { const wild = k > 'c', c = wild ? cb : ca, name = wild ? bad : good; add(k, LANDS[key][k][0] || 'Now', [button(93, 34, c, (p, w, h, g) => g.drawImage(land(key, k), 0, 0), [[name, 46.5, 12.5, 'c']])]); } }

// ---- last stand
{ const add = section('Last Stand', 'All new. Left: you still have it. Middle: used up. Right: an animal with two.');
  const plate = (rows, colours, n, used) => { const b = el('div', 'b'); b.style.cssText = 'margin:0;width:calc(104 * var(--u));height:calc(24 * var(--u))'; b.append(picture(104, 24, (p, g) => { p(1, 0, 102, 24, '#1a1430'); p(0, 1, 104, 22, '#1a1430'); p(1, 1, 102, 22, '#f4e6cb'); p(4, 14, 96, 7, '#1a1430'); p(5, 15, used ? 34 : 94, 5, '#2f9a55'); p(5, 15, used ? 34 : 94, 1, '#63c784'); for (let i = 0; i < n; i++) { const c = canvas(11, 11); art(putter(c.getContext('2d')), 0, 0, rows, colours); if (used) recolour(c, (r, gg, bb) => { const l = (r * .3 + gg * .59 + bb * .11) / 255; return [186 + l * 40, 170 + l * 40, 142 + l * 40]; }); g.drawImage(c, 89 - i * 12, 2); } })); const t = el('span', 't no', 'Longhorn'); t.style.cssText = 'left:calc(5 * var(--u));top:calc(3.6 * var(--u));color:#2b1d3f'; b.append(t); return b; };
  Object.entries(STANDS).filter(([k]) => k !== 'shield').forEach(([, [name, c, rows]], i) => add('abcdefgh'[i], name, [plate(rows, c, 1, false), plate(rows, c, 1, true), plate(rows, c, 2, false)]));
  const [name, c, rows] = STANDS.shield; add('i', name, [plate(rows, c, 1, false), plate(rows, c, 1, true), plate(rows, c, 2, false)]); }

// ---- focus
{ const add = section('Focus', 'One open eye for every focus you have left. From left: three, two, switched on, none.'), F = ['#5a478f', '#33265c'];
  const focus = ([, colours, open, shut], left, state) => button(66, 20, F, (p) => { for (let k = 0; k < 3; k++) art(p, 32 + k * 10, 6, k < left ? open : shut, colours); }, [['Focus', 7, 6.2]], { state });
  Object.values(EYES).forEach((e, i) => add('abcd'[i], e[0], [focus(e, 3, ''), focus(e, 2, ''), focus(e, 2, 'sel'), focus(e, 0, 'off')])); }

// ---- aim
{ const add = section('Aim', 'The word and its health, nothing else. In each: Head is aimed at, Body is healthy, Legs are hurt, Tail is broken.');
  const aim = (way) => [['head', 1, 'sel'], ['body', 1, ''], ['legs', .45, ''], ['tail', 0, '']].map(([part, life, state]) => { const mark = way === 'a' ? null : way === 'd' ? BEAST : AIMS[way === 'b' ? 'parts' : 'marks'][part], wide = mark?.[0].length ?? 0, dead = life === 0, c = dead ? '#a897c4' : '#fff', W = way === 'd' ? 46 : 42;
    const b = button(W, 20, ['#54418a', '#33265c'], (p) => { if (mark) (way === 'd' ? BEAST.forEach((r, y) => [...r].forEach((v, x) => v === '#' && p(4 + x, 4 + y, 1, 1, partOf(x, y) === part ? (dead ? '#ff8b98' : '#ffd268') : '#2a2048'))) : art(p, 5, 5, mark, { '#': c })); p(6, 14, W - 12, 4, '#1a1430'); p(5, 15, W - 10, 2, '#1a1430'); if (life) p(6, 15, (W - 12) * life, 2, life < .6 ? '#ffd268' : '#6fdc92'); else for (let x = 6; x < W - 7; x += 4) p(x, 15, 2, 2, '#ff6b7d'); }, [[cap(part), wide ? 5 + wide + (W - 7 - wide) / 2 : W / 2, 4.4, 'c']], { state }); const t = b.querySelector('.t'); t.style.fontSize = 'calc(7.4 * var(--u))'; t.style.color = c; return b; });
  add('a', 'Plain', aim('a')); add('b', 'Face, ribs, foot, tail', aim('b')); add('c', 'Skull, heart, paw, curl', aim('c')); add('d', 'The animal, with that part lit', aim('d')); }

// ---- the other buttons
for (const [key, [name, opts]] of Object.entries(THINGS)) { const add = section(key === 'retreat' ? 'Retreat and Flee' : name, key === 'begin' ? '"a" is always what the game has now.' : ''); for (const [k, [what, face, ledge, cover, left]] of Object.entries(opts)) { const at = left ? [9, ''] : [46.5, 'c'], list = [button(93, 34, [face, ledge], cover, [[name, at[0], 12.5, at[1]]])]; if (key === 'retreat') list.push(button(58, 20, [face, ledge], cover, [['Flee', 7, 6.2]])); add(k, what, list); } }
for (const [name, w, h, cost, opts] of Object.values(PETITE)) { const add = section(name.split(':')[0]); for (const [k, [what, face, ledge, cover, left]] of Object.entries(opts)) { const x = left ? 8 : w / 2, c = left ? '' : 'c'; add(k, what, [button(w, h, [face, ledge], cover, cost ? [[name, x, h / 2 - 9, c], [cost, x, h / 2 + 1.5, `s gold ${c}`]] : [[name, x, 12.5, c]])]); } }
{ const add = section('Compare'); for (const [k, [what, face, ledge, cover]] of Object.entries(COMPARES)) add(k, what, [button(40, 20, [face, ledge], cover, [])]); }
{ const add = section('Sound', 'On and off, in the top right corner.'); for (const [k, [what, on, off]] of Object.entries(SOUNDS)) add(k, what, [picture(16, 13, on), picture(16, 13, off)]); }
{ const add = section('Settings', 'Also in the top right corner.'); for (const [k, [what, f]] of Object.entries(SETTINGS)) add(k, what, [picture(16, 13, f)]); }
tell(); document.fonts.ready.then(() => { document.body.dataset.ready = 1; });
