import { SHAPES } from '../shapes.js';
import { stuff, STUFF, SMALL, eye } from './stuff.js';
import { deed, DEEDS, face } from './deeds.js';
import { scene, SCENES } from './scenes.js';
import { land, LANDS, PLACE_OF } from './lands.js';
import { mark, MARKS } from './marks.js';
import { WAYS, PLACES } from '../patterns.js';
import { hash, pic, art } from './pixels.js';
// Everything is keyed by the label Nick sees: the last round mixed up two letters.
const $ = (q) => document.querySelector(q), u = (n) => `calc(${n} * var(--u))`;
const el = (html, parent) => { const t = document.createElement('template'); t.innerHTML = html.trim(); const n = t.content.firstChild; parent?.append(n); return n; };
const icon = (id) => `<svg viewBox="0 0 256 256" aria-hidden="true"><path d="${SHAPES[id]}"/></svg>`;
const at = (node, x, y) => { node.classList.add('at'); node.style.left = u(x); node.style.top = u(y); return node; };

// ---------- A, B, C: icons on a real attack ----------
const TINT = { A: ['#c04e1e', '#6e2712', 'Snap', 48], B: ['#96690f', '#573b08', 'Shove', 35], C: ['#8052c4', '#472a7a', 'Growl', ''] };
const NOTE = { A1: 'Fangs', A2: 'Closing jaws', A3: 'Long jaws', A4: 'Open mouth', B1: 'Ram', B2: 'Horns', B3: 'Charging', B4: 'Impact', C1: 'Howling wolf', C2: 'Out of the mouth', C3: 'Roar', C4: 'Rough sound', E1: 'Flame', E2: 'Cracked shield', E3: 'Sticking plaster', E4: 'Paw', M1: 'Ammonite', M2: 'Trilobite', M3: 'Amber, with a fly in it', M4: 'Rim of stone' };
for (const label of Object.keys(MARKS).filter((k) => 'ABC'.includes(k[0]))) {
  const [c, d, name, power] = TINT[label[0]], s = label[0] === 'C' ? [11.5, 2.5] : [8.8, 1.5], box = el(`<div><b class="tag">${label}<small>${NOTE[label]}</small></b><button class="pill atk" style="--c:${c};--d:${d}"><span class="medal"></span>${label[0] === 'C' ? '' : '<span class="lv">Lv. 3</span>'}<span style="left:${u(26.5)};top:${u(4)};font-size:${u(8)}">${name}</span><span style="right:${u(7)};top:${u(4)};font-size:${u(8)}">${power}</span><span class="pips">${'<i class="on"></i>'.repeat(4)}${'<i></i>'.repeat(2)}</span></button></div>`, $(`#${label[0]}`));
  const g = el(mark(label), box.querySelector('.medal')); g.style.cssText = `width:${u(s[0])};height:${u(s[0])};left:${u((16.5 - s[0]) / 2)};top:${u(s[1] - (label[0] === 'C' ? 0 : .9))}`;
  el(`<div class="three">${mark(label)}<span>close up</span></div>`, box);
}

// ---------- D: three ways to do every other button ----------
const LOW = { focus: 62, flee: 34, head: 42, body: 42, legs: 42, tail: 42 }, NAME = { guard: 'Guard', focus: 'Focus', flee: 'Flee', head: 'Head', body: 'Body', legs: 'Legs', tail: 'Tail', lick: 'Lick Wounds', feast: 'Feast', stalk: 'Stalk', retreat: 'Retreat', begin: 'Begin', union: 'Unholy Union', brags: 'Brags', record: 'Record', heal: 'Heal' };
const LOOK = { D1: DEEDS, D2: STUFF, D3: SCENES };
const picture = (way, id) => { const low = LOW[id]; if (way === 'D1') return low ? deed(id, id === 'focus' ? 84 : Math.round(low * 1.5), 45) : deed(id, 90, 52); return (way === 'D2' ? stuff : scene)(id, low ?? 93, low ? 30 : 35); };
const other = (way, id, { sub = '', count = '', state = '', off = false, left = 3, full = 100 } = {}) => {
  const [c, d] = LOOK[way][id], low = LOW[id], aim = low === 42, b = el(`<button class="pill ${way.toLowerCase()} ${low ? `low ${aim ? 'aim' : id}` : `big ${id} ${way === 'D1' ? 'left' : 'mid'} ${sub ? 'two' : ''} ${count ? 'two' : ''}`} ${state}" style="--c:${c};--d:${d}"><span class="art"></span><span class="t" data-fit>${NAME[id]}</span></button>`);
  b.disabled = off; b.querySelector('.art').append(picture(way, id)); if (off) b.style.setProperty('--s', '#1d1730');
  if (sub) el(`<span class="t sub">${sub}</span>`, b); if (count) el(`<span class="t sub n">${count}</span>`, b);
  if (aim) el(`<span class="bar ${full < 40 ? 'bad' : ''}"><i style="width:${full}%"></i></span>`, b);
  if (id === 'guard') el(`<span class="pips">${'<i class="on"></i>'.repeat(4)}${'<i></i>'.repeat(2)}</span>`, b);
  if (id === 'focus') { const dots = el('<span class="dots"></span>', b); for (let k = 0; k < 3; k++) way === 'D2' ? dots.append(eye(k < left)) : el(`<i class="${k < left ? '' : 'no'}"></i>`, dots); }
  return b;
};
const small = (way, what, on = true) => { // compare, sound, settings
  const c = SMALL[what === 'sound' && way === 'D3' ? 'bird' : what](on), big = what === 'compare', b = el(`<button class="${big ? 'pill round' : 'head'}" aria-label="${what}" style="--c:${way === 'D2' ? '#5a4326' : '#54418a'};--d:${way === 'D2' ? '#33240f' : '#33265c'}"></button>`);
  if (big && way !== 'D2') { const two = [face('bull', 26, 26), face('skunk', 26, 26, true)], s = el('<span class="art"></span>', b); two.forEach((f, i) => { f.style.cssText = `width:50%;height:100%;object-fit:cover;left:${i * 50}%;top:0`; s.append(f); }); el(`<span style="position:absolute;left:50%;top:0;bottom:0;width:${u(1.2)};margin-left:${u(-.6)};background:#fff"></span>`, s); }
  else { c.style.cssText = `width:${u(c.width * (big ? .92 : .82))};height:${u(c.height * (big ? .92 : .82))}`; b.append(c); } return b;
};
const cut = (parent, x, y, w, h) => el(`<span class="cut" style="left:${u(x)};top:${u(y)};width:${u(w)};height:${u(h)};background-position:${u(-x)} ${u(-y)}"></span>`, parent);
for (const [way, name, about] of [['D1', 'Your own animal', 'It shows your animal doing it, whichever one you play. The aim buttons show the real head, body, legs and tail of the enemy in front of you.'], ['D2', 'Made of things', 'A shell to hide behind, a tongue, a slab of meat, tall grass, a wooden sign. The three eyes are your focus: one closes each time you use it.'], ['D3', 'Tiny scenes', 'Each button is a little place, in the style of your area buttons. The part you aim at lights up.']]) {
  const s = el(`<section id="${way}"><h3><b>${way}</b>${name}<small>${about}</small></h3><div class="stage"></div></section>`, $('#D')), stage = s.querySelector('.stage');
  cut(stage, 0, 0, 104, 226); el(`<span style="position:absolute;left:0;top:${u(226)};width:${u(104)};height:${u(44)};background:#241a3a"></span>`, stage); cut(stage, 104, 0, 376, 14); cut(stage, 118, 24, 132, 24); cut(stage, 336, 24, 132, 24);
  for (const x of [107, 459]) el(`<span style="position:absolute;left:${u(x)};top:0;width:${u(18)};height:${u(14)};background:#1a1430"></span>`, stage);
  stage.append(at(small(way, 'sound'), 105, 0), at(small(way, 'settings'), 457, 0), at(small(way, 'compare'), 280, 26), at(other(way, 'guard'), 5, 227), at(other(way, 'focus'), 110, 235), at(other(way, 'flee'), 175, 235));
  ['head', 'body', 'legs', 'tail'].forEach((id, i) => stage.append(at(other(way, id, { state: id === 'body' ? 'sel' : '', full: [100, 72, 30, 100][i] }), 298 + i * 44.5, 235)));
  el(`<span class="say" style="left:${u(292)};top:${u(216)}">3 focus for the whole area</span>`, stage);
  const strip = (title, list) => { const box = el(`<div class="strip"><p>${title}</p></div>`, s); box.append(...list); };
  strip('After a win. The last one: you were here before, so there is nothing left to eat.', [other(way, 'lick'), other(way, 'feast'), other(way, 'stalk'), other(way, 'retreat'), other(way, 'feast', { sub: 'Picked clean', off: true })]);
  strip('At home and on the hunt. The last one: not unlocked yet.', [other(way, 'begin'), other(way, 'brags', { count: '12' }), other(way, 'record'), other(way, 'heal', { sub: '1 DNA' }), other(way, 'union', { off: true })]);
  strip('Unlocked, pointed at, pressed, one focus left, and sound off.', [other(way, 'union'), other(way, 'feast', { state: 'hov' }), other(way, 'stalk', { state: 'dwn' }), other(way, 'focus', { left: 1 }), small(way, 'sound', false)]);
}

// ---------- E: Last Stand ----------
const HUE = { E1: '#d2551c', E2: '#2f6f98', E3: '#b8703a', E4: '#8052a4' };
for (const label of ['E1', 'E2', 'E3', 'E4']) { const m = (gone) => `<span class="${gone ? 'gone' : ''}" style="position:static;${gone ? '' : `color:${HUE[label]}`}">${mark(label)}</span>`, plate = (list) => `<div class="plate"><span>Longhorn<em>Lv. 4</em></span><div class="has">${list.map(m).join('')}</div><i></i></div>`; el(`<div><b class="tag" style="margin:0">${label}<small>${NOTE[label]}</small></b>${plate([false])}${plate([true])}${plate([false, false])}</div>`, $('#E')); }

// ---------- F to K: areas ----------
const area = (label, state = '') => { const [name, [c, , d]] = PLACE_OF[LANDS[label][1]], b = el(`<button class="pill big ${state}" style="--c:${c};--d:${d}"><span class="art"></span>${state === 'bone' ? icon('bone') : ''}<span class="t">${name}</span></button>`); b.querySelector('.art').append(land(label)); b.disabled = state === 'done'; if (b.disabled) b.style.setProperty('--s', '#1d1730'); return b; };
for (const [letter, id] of [['F', 'jungle'], ['G', 'delta'], ['H', 'peaks'], ['J', 'fever'], ['K', 'drowned']]) { const grid = el(`<section><h3>${letter}. ${PLACE_OF[id][0]}</h3><div class="lands"></div></section>`, $('#lands')).querySelector('.lands');
  for (const n of [1, 2, 3]) { const label = letter + n, box = el(`<div><b class="tag">${label}<small>${LANDS[label][0]}</small></b></div>`, grid), tiny = el('<div class="tiny"></div>'); box.append(area(label), tiny); tiny.append(area(label, 'done'), area(label, 'bone')); } }

// ---------- L and M: animals ----------
const HOMES = { farm: ['Farm', '#a03c34', '#5c1d18'], woods: ['Woods', '#2b6e4b', '#163f2a'], mountains: ['Mountains', '#566a8a', '#333f55'], jungle: ['Jungle', '#4a7a26', '#2a4715'], savanna: ['Savanna', '#a8600f', '#613607'], tundra: ['Tundra', '#3579ab', '#1c4463'], delta: ['Delta', '#1c7583', '#0f434b'] };
$('.key').innerHTML = Object.values(HOMES).map(([n, c]) => `<span style="background:${c}">${n}</span>`).join('');
const barn = () => pic(81, 20, (put, w, h) => { put(0, 0, w, h, HOMES.farm[1]); for (let x = 0; x < w; x++) put(x, h - 4 - Math.sin(x / 9), 1, 6, '#7b2822'); for (const x of [3, 63]) { put(x + 1, 9, 12, 8, '#c9564b'); for (let k = 0; k < 4; k++) put(x + k * 1.6 - 1 + .5, 9 - k, 15 - k * 3.2, 1, '#5c1d18'); put(x + 5, 12, 4, 5, '#f3dcb0'); } for (let x = 18; x < 62; x += 7) put(x, 11, 2, 7, '#d98a7d'); put(16, 13, 46, 1, '#d98a7d'); });
const strip20 = async (home) => { if (home === 'farm') return barn(); const from = home === 'jungle' ? land('F2') : home === 'delta' ? land('G2') : await WAYS.B(home, false), c = document.createElement('canvas'); c.width = 81; c.height = 20; c.getContext('2d').drawImage(from, 0, -15); return c; };
const amber = () => pic(9, 10, (put) => art(put, 0, 0, ['...aaa...', '..abbca..', '.abbccba.', '.abkbkba.', 'abbbkbbba', 'abkkkkkba', 'abbbkbbba', '.abkbkba.', '.aabbbaa.', '...aaa...'], { a: '#a8560a', b: '#ffb02e', c: '#ffe6a0', k: '#3a1c06' }));
const stone = (w, h) => pic(w, h, (put) => { for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const r = 9, dx = Math.max(r - x, x - (w - 1 - r), 0), dy = Math.max(r - y, y - (h - 1 - r), 0), e = dx && dy ? r - Math.hypot(dx, dy) : Math.min(x, y, w - 1 - x, h - 1 - y); if (e >= -1 && e < 2.7) put(x, y, 1, 1, hash(x >> 2, y >> 1) > .82 ? '#5f5a66' : (x + y) % 23 === 0 ? '#46414f' : e < .9 ? '#e6e0ec' : '#a9a3b4'); } });
const who = async (way, id, name, home, { gone = false, sel = false, sign = 'M1' } = {}) => {
  const [, c, d] = HOMES[home], b = el(`<button class="pill who ${way.toLowerCase()} ${gone && sign !== 'M4' ? 'ex' : ''} ${gone && sign === 'M4' ? 'rimmed' : ''} ${sel ? 'sel' : ''}" style="--c:${c};--d:${d}"><span class="art"></span>${gone && sign !== 'M4' ? '<span class="badge"></span>' : ''}<span class="t" data-fit>${name}</span></button>`), a = b.querySelector('.art');
  if (way === 'L2') a.append(await strip20(home)); if (way === 'L3') a.append(face(id, 54, 37)); const badge = b.querySelector('.badge'); if (badge) sign === 'M3' ? badge.append(amber()) : badge.innerHTML = mark(sign); if (gone && sign === 'M4') { const s = stone(81, way === 'L3' ? 25 : 20); s.className = 'rim'; b.append(s); } return b;
};
const LIST = [['mammoth', 'Woolly Mammoth', 'tundra', true], ['grizzly', 'Grizzly', 'mountains'], ['skunk', 'Skunk', 'woods'], ['irishelk', 'Irish Elk', 'woods', true], ['zebra', 'Zebra', 'delta'], ['tiger', 'Tiger', 'jungle'], ['giraffe', 'Giraffe', 'savanna'], ['bull', 'Longhorn', 'farm']];
const go = (way, right, off, tall) => { const b = el(`<button class="pill go" aria-label="${right ? 'next' : 'back'}" style="--c:#54418a;--d:#33265c;height:${u(tall)}"><svg viewBox="0 0 10 10"><path d="${right ? 'M2 .5L9 5L2 9.500Z' : 'M8 .5L1 5L8 9.500Z'}"/></svg></button>`); b.disabled = off; return b; };
for (const [way, name, about] of [['L1', 'Plain colour', 'The colour alone.'], ['L2', 'With its landscape', 'The same scenery as the area button.'], ['L3', 'With its face', 'A little taller, and you see who it is.']]) {
  const stage = el(`<section id="${way}"><h3><b>${way}</b>${name}<small>${about}</small></h3><div class="stage home"></div></section>`, $('#L')).querySelector('.stage'), pitch = way === 'L3' ? 30 : 25, tall = pitch * 2 - 5;
  el(`<span class="cut" style="left:0;top:0;width:${u(104)};height:${u(118)};background-image:url(r3-home-ui.png);background-position:0 ${u(-14)}"></span>`, stage);
  stage.append(at(go(way, false, true, tall), 109, 8), at(go(way, true, false, tall), 461, 8)); for (const [i, [id, n, home, gone]] of LIST.entries()) stage.append(at(await who(way, id, n, home, { gone, sel: i === 4 }), 128.5 + (i % 4) * 83, 8 + (i >> 2) * pitch));
}
for (const sign of ['M1', 'M2', 'M3', 'M4']) { const box = el(`<div><b class="tag">${sign}<small>${NOTE[sign]}</small></b></div>`, $('#M')); for (const [way, id, n, home, sel] of [['L1', 'mammoth', 'Woolly Mammoth', 'tundra'], ['L2', 'irishelk', 'Irish Elk', 'woods'], ['L3', 'smilodon', 'Sabertooth', 'mountains', true]]) box.append(await who(way, id, n, home, { gone: true, sign, sel })); }

// words that are too long get smaller, never cut off
await document.fonts.load('600 20px rubik'); await document.fonts.load('400 20px rubik'); await document.fonts.ready;
for (const e of document.querySelectorAll('[data-fit]')) { const b = e.closest('button'), room = (b.classList.contains('ex') && !b.classList.contains('l3') ? .8 : b.classList.contains('left') ? .62 : b.classList.contains('l3') ? .74 : .9) * b.clientWidth, r = document.createRange(); r.selectNodeContents(e); const w = r.getBoundingClientRect().width; if (w > room) e.style.fontSize = `calc(${getComputedStyle(e).fontSize} * ${(room / w).toFixed(3)})`; }
document.body.dataset.ready = '1';
