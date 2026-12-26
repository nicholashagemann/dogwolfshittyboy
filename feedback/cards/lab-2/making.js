// The lab where you do not know what you get. A toy to press; the drawings are the ones meant for the game (prototype5/look/r8/brew.ts). The rolls here are made up to fit the rule; the real ones belong to the game.
import { geneOf, reachOf, SHEET } from '../t2/game-make/src/art/animal.ts';
import { podRoom } from '../t2/game-make/src/places/lab.ts';
import { Plot } from '../t2/game-make/src/places/plot.ts';
import { born, purebred, statOf, titleOf } from '../t2/game-make/src/rules/creature.ts';
import { abilitiesOf, builds } from '../t2/game-make/src/rules/crossing.ts';
import { species } from '../t2/game-make/src/rules/species.ts';
import { CREAM, makeCanvas } from '../t2/game-make/src/ui/brush.ts';
import { pictureOf } from '../t2/game-make/src/ui/dots.ts';
import { drainAt, FATE_TICKS, MATCH_TICKS, MATCHES, paintCount, paintDie, paintFate, paintGive, paintMaking, paintMatch, paintNoPower, paintOutlook, paintPower, paintReject, paintRejected, paintSign, paintUsed, paintWays, paintWish, statBox, TICKS, wayBox, WAYS } from '../t2/game-make/src/ui/brew.ts';
import { paintHeader } from '../t2/game-make/src/ui/header.ts';
import { chip } from '../t2/game-make/src/ui/page.ts';
import { paintChip } from '../t2/game-make/src/ui/controls.ts';
import { Pen } from '../t2/game-make/src/ui/pen.ts';
import { originOf } from '../t2/game-make/src/ui/home.ts';
import { homeSkin, homeStrip } from '../t2/game-make/src/ui/homes.ts';
import { edgeOf, KINS, paintPill, PICKED, skin } from '../t2/game-make/src/ui/pill.ts';
import { fitIn, paintPod, scaleOf, stillOf } from '../t2/game-make/src/ui/pods.ts';
import { ask } from './notes.js';

const GOLD_ = '#ffd268', LOW = { union: skin('#3a2f6e', '#1f1844'), begin: skin('#c2701f', '#74390a') };
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids.flat()); return e; };
const HERD = ['lion', 'boar', 'moose', 'cheetah', 'grizzly', 'zebra', 'porcupine', 'gorilla', 'skunk', 'hippo', 'horse', 'tiger'], FREE = ['attack', 'defense', 'dodge', 'senses'], AT = [240, 221], WAYS_AT = [9, 193], PARTS = ['head', 'body', 'legs', 'tail'], GIVE_AT = [92, 336], giveBox = (part, side) => [GIVE_AT[side], 183 + PARTS.indexOf(part) * 19.5, 52, 18];
const BOX = [[8, 30, 117, 104], [356, 30, 117, 104]], SIGN = [[16, 137, 100, 15], [364, 137, 100, 15]], WIDE = [186, 157, 108, 18], LEFT = [130, 157, 108, 18], RIGHT = [242, 157, 108, 18], SIGN_AT = [168, 159], GIFT = [[397, 200, 76, 24], [397, 227, 76, 24]], ROOM = {};
// What a risky cross can come to, by how well the two suit. A safe one: 17 to 19.
const TOTALS = { poor: [16, 17], fair: [16, 17, 18], good: [17, 18, 19], great: [18, 19, 20], unique: [17, 18, 19] };
const roomOf = lit => { if (ROOM[lit]) return ROOM[lit]; const plot = new Plot({ left: 28, right: 508, top: 143, bottom: 413 }); podRoom(lit)(plot); const c = makeCanvas(480, 270); c.getContext('2d').putImageData(new ImageData(plot.pixels, 480, 270), 0, 0); return (ROOM[lit] = c); };
const giftOf = g => giftIn(g.special), giftIn = id => { const { special } = species(id); return special.kind === 'move' ? special.move.name : special.name; };
const any = list => list[Math.floor(Math.random() * list.length)], tileBox = i => [130 + (i % 4) * 56, 24 + Math.floor(i / 4) * 47, 52, 43];

export const making = main => {
  main.className = 'wide'; const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const s = { ids: ['lion', 'boar'], mix: { body: 0, legs: 1 }, gift: 0, way: 'safe', pick: 'attack', used: new Set(), power: 3, open: null, word: 'mutation', rolled: null, got: null, fate: null, force: null, match: null, wish: null, told: 0, brew: null, luck: 0, gone: null, tick: 0 };
  const canvas = el('canvas'), spots = el('div', { className: 'labspots' }), stage = el('div', { className: 'labstage' }, canvas, spots); let pen = null, over = null, zones = [], laid = '';
  const dark = () => s.power === 0 && s.brew === null && s.gone === null, ready = () => s.ids.every(Boolean);
  const paired = () => { s.rolled = s.got = s.fate = s.brew = s.gone = null; if (!ready()) return; if (!can({ part: 'body', side: 0 })) s.mix.body = 1; settle('body'); };
  // Every cross that can still come out of it: the body and legs you chose, and in a risky one your ability.
  const from = (part, g) => s.ids.indexOf(g[part]), every = () => builds(...s.ids), own = () => every().filter(g => PARTS.every(part => s.mix[part] === undefined || from(part, g) === s.mix[part]));
  const secretly = () => every().some(g => born(g).secret !== null), offered = side => s.ids[side] !== 'cat' && (secretly() || own().some(g => g.special === s.ids[side])), chances = () => (s.way === 'safe' || secretly() ? own() : own().filter(g => g.special === s.ids[s.gift]));
  const can = ({ part, side }) => every().some(g => from(part, g) === side);
  const settle = kept => { if (!own().length) { const other = kept === 'body' ? 'legs' : 'body'; s.mix[other] = 1 - s.mix[other]; } if (!offered(s.gift)) s.gift = 1 - s.gift; };
  const needs = side => abilitiesOf(s.ids, { head: null, body: null, legs: null, tail: null })[side].needs ?? null;
  const giveOf = (part, side) => { if (part === 'body' || part === 'legs') return !can({ part, side }) ? 'never' : s.mix[part] === side ? 'picked' : 'free'; const all = chances(); if (all.length && !secretly() && s.way === 'risky' && needs(s.gift) === part) return side === s.gift ? 'fixed' : 'never'; return 'luck'; };
  // What is promised: health and speed for certain, then either a floor under the other four, or one of them for certain.
  const base = () => { const c = born(own()[0]); return { health: statOf(c, 'health'), speed: statOf(c, 'speed') }; };
  const promised = () => {
    const sure = base(), [a, b] = s.ids.map(id => born(purebred(id))), out = { health: { least: sure.health, sure: true }, speed: { least: sure.speed, sure: true } };
    const floors = Object.fromEntries(FREE.map(stat => [stat, Math.min(3, statOf(a, stat), statOf(b, stat))])); let spare = 16 - sure.health - sure.speed; while (FREE.reduce((n, stat) => n + floors[stat], 0) > spare) { const high = FREE.reduce((p, q) => (floors[q] > floors[p] ? q : p)); if (floors[high] <= 1) break; floors[high]--; }
    for (const stat of FREE) out[stat] = s.way === 'safe' ? { least: floors[stat], sure: false } : { least: stat === s.pick ? Math.max(1, Math.min(5, 13 - sure.health - sure.speed, Math.max(statOf(a, stat), statOf(b, stat)))) : null, sure: stat === s.pick };
    return out;
  };
  const roll = () => {
    const p = promised(), got = Object.fromEntries(Object.entries(p).map(([stat, { least }]) => [stat, least ?? 1])), free = FREE.filter(stat => !p[stat].sure), sum = () => Object.values(got).reduce((n, v) => n + v, 0);
    const match = s.rolled.secret !== null ? 'unique' : s.wish ?? { jackpot: 'great', 'snake eyes': 'poor' }[s.force] ?? any(MATCHES.slice(0, 4)), can = s.way === 'safe' ? [17, 18, 19] : TOTALS[match], calm = can.filter(n => n > 16 && n < 20), rare = can.filter(n => n === 16 || n === 20);
    const total = { jackpot: 20, 'snake eyes': 16 }[s.force] ?? any(rare.length && !s.wish && Math.random() < .16 ? rare : calm), fate = { 20: 'jackpot', 16: 'snake eyes' }[total] ?? null;
    while (sum() < total) { const open = free.filter(stat => got[stat] < 6); if (!open.length) break; got[any(open)]++; }
    return { got, fate, match };
  };
  const make = () => { s.rolled = born(any(chances())); Object.assign(s, roll()); s.force = s.wish = null; s.told = calm.matches ? MATCH_TICKS : 0; s.brew = calm.matches ? TICKS : 0; s.luck = calm.matches ? FATE_TICKS : 0; };
  const act = what => {
    const [kind, value] = what.split(':');
    if (kind === 'make') make(); else if (kind === 'skip') s.brew = TICKS; else if (kind === 'reject') { s.gone = calm.matches ? 12 : 0; }
    else if (kind === 'open') s.open = s.open === +value ? null : +value; else if (kind === 'way') s.way = value; else if (kind === 'stat') s.pick = value; else if (kind === 'gift') s.gift = +value; else if (kind === 'part') { const [part, side] = value.split('-'); s.mix[part] = +side; settle(part); }
    else if (kind === 'take') { s.ids[s.open] = value; const empty = dark() ? -1 : s.ids.indexOf(null); s.open = empty < 0 ? null : empty; paired(); }
    render(); lay();
  };
  const zone = (box, label, what, on) => zones.push({ box, label, what, on });
  // the five low buttons: a picture on the face, the word in the middle
  const low = (box, id, title, what) => { const look = LOW[id], [x, y, w, h] = paintPill(pen, box, look, over === what ? 'over' : 'none', ([left, top]) => pen.dots(pictureOf(`low ${id}`), left, top)); pen.text(title, x + w / 2, y + h / 2 - 3.5, look.ink, { align: 'middle', edge: edgeOf(look) }); if (what) zone(box, title, what); };
  const button = (box, title, what) => { paintChip(pen, chip(box, { kin: 'go', title, hint: '', press: { kind: 'unite' } }), over === what ? 'over' : 'none'); if (what) zone(box, title, what); };
  const animalIn = (id, [x, y, w, h]) => { const creature = born(purebred(id)), reach = reachOf(geneOf(creature)), size = Math.min(.5, fitIn(reach, [w - 6, h - 7])); pen.picture(stillOf(creature, 0), [x + w / 2 + (reach.back - reach.front) / 2 * size - SHEET.x * size, y + h - 4 - SHEET.y * size, SHEET.w * size, SHEET.h * size]); };
  const list = () => { pen.slab([124, 18, 232, 148], '#1a1430', 8); HERD.forEach((id, i) => { const box = tileBox(i), gone = !dark() && s.used.has(id), taken = s.ids[1 - s.open] === id && !dark(); pen.slab(box, over === `take:${id}` ? '#54667a' : '#33455c', 5); pen.inside(box, 5, () => animalIn(id, box)); if (gone) paintUsed(pen, box); else if (taken) pen.slab(box, 'rgba(26,20,48,.6)', 5); if (s.ids[s.open] === id) pen.ring(box, '#ffd268', 5, 1.5); if (!gone && !taken) zone(box, species(id).name, `take:${id}`); }); };
  const gifts = () => {
    pen.slab([393, 185, 84, s.way === 'safe' ? 26 : 70], '#1a1430', 9); pen.text('ability', 435 - (s.way === 'safe' ? 8 : 0), s.way === 'safe' ? 194 : 189, CREAM, { align: 'middle', size: .85 });
    if (s.way === 'safe') { paintDie(pen, [454, 192], 11, 3, 'gold'); return; }
    s.ids.forEach((id, i) => { const name = giftIn(id), why = offered(i) ? '' : id === 'cat' ? 'only a pure cat' : `needs its ${needs(i)}`; paintWish(pen, { box: GIFT[i], name, why, on: i === s.gift }, over === `gift:${i}` ? 'over' : 'none'); if (!why) zone(GIFT[i], `${name}, ability of the ${species(id).name}`, `gift:${i}`, i === s.gift); });
  };
  const parts = () => PARTS.forEach(part => [0, 1].forEach(side => { const give = giveOf(part, side), box = giveBox(part, side), what = `part:${part}-${side}`; paintGive(pen, { box, part, give }, over === what ? 'over' : 'none'); if (give === 'picked' || give === 'free') zone(box, `${part} of the ${species(s.ids[side]).name}`, what, give === 'picked'); }));
  const render = () => {
    if (!pen) return; zones = []; const lit = !dark(), done = s.brew !== null && s.brew >= TICKS, t = s.brew === null ? 0 : s.brew / TICKS, idle = s.brew === null && s.gone === null; pen.clear();
    pen.picture(roomOf(lit), [0, 0, 480, 270]); if (!lit) paintNoPower(pen, s.tick, calm.matches);
    paintHeader(pen, { place: 'lab', step: 0, quiet: { sound: false, music: false }, settings: true, dna: null });
    const ids = lit ? s.ids : [s.ids[0] ?? 'wolf', null], scale = scaleOf(ids.filter(Boolean)), drained = s.brew === null ? 0 : drainAt(t);
    ids.forEach((id, side) => { const on = lit || side === 0; paintPod(pen, { box: BOX[side], side, id, sure: true, mix: idle && lit && ready() && s.open === null ? s.mix : null, open: s.open === side, power: on, drained, tick: s.tick, scale }, over === `open:${side}` ? 'over' : 'none'); if (id) { const look = homeSkin(originOf(id)), f = paintPill(pen, SIGN[side], look, 'none', whole => { pen.picture(homeStrip(originOf(id)), [whole[0], whole[1] + whole[3] - 19, whole[2], 19]); }); pen.text(species(id).name, f[0] + f[2] / 2, f[1] + f[3] / 2 - 3.6, '#ffffff', { align: 'middle', edge: edgeOf(look) }); } if (idle && on) zone(BOX[side], `${side ? 'Right' : 'Left'} pod, choose an animal`, `open:${side}`); });
    if (lit) paintCount(pen, { left: s.power, word: s.word, going: s.gone === null ? null : s.gone / 12 });
    if (lit) paintPower(pen, { power: s.power, using: s.gone === null ? null : s.gone / 12, tick: s.tick });
    const luck = s.luck / FATE_TICKS, fated = done && s.fate && s.gone === null;
    if (fated) paintFate(pen, { fate: s.fate, t: luck, tick: s.tick, layer: 'behind' });
    if (s.gone !== null) paintRejected(pen, { t: s.gone / 12, rolled: s.rolled, tick: s.tick }); else if (s.brew !== null) paintMaking(pen, { t, rolled: s.rolled, tick: s.tick }); else if (!lit) paintMaking(pen, { t: 1, rolled: born(purebred(ids[0])), tick: s.tick }); else if (s.open === null) pen.text('?', 240, 92, '#ffd268', { align: 'middle', size: 1.4 });
    if (fated) paintFate(pen, { fate: s.fate, t: luck, tick: s.tick, layer: 'front' });
    const show = done && s.gone === null;
    if (lit && ready()) { paintOutlook(pen, { at: AT, promised: promised(), got: done ? s.got : null, picking: s.way === 'risky' && !done ? s.pick : null }); if (done) paintMatch(pen, { at: [22, 188], match: s.match, t: s.told / MATCH_TICKS, tick: s.tick }); if (!done) { paintWays(pen, WAYS_AT, s.way, way => (over === `way:${way}` ? 'over' : 'none')); gifts(); parts(); } if (idle) { for (const way of WAYS) zone(wayBox(WAYS_AT, way), way, `way:${way}`, s.way === way); if (s.way === 'risky') for (const stat of FREE) zone(statBox(AT, stat), `guarantee ${stat}`, `stat:${stat}`, s.pick === stat); } else zones = zones.filter(z => !/^(gift|part)/.test(z.what)); }
    if (show) { const name = titleOf(s.rolled), wide = pen.width(name) + 14; pen.slab([240 - wide / 2, 18, wide, 13], '#1a1430', 5); pen.text(name, 240, 20.6, CREAM, { align: 'middle' }); const gift = giftOf(s.rolled.genome); pen.slab([339, 185, 132, 26], '#1a1430', 9); pen.text(gift, 405, 194, '#a5f5b4', { align: 'middle', room: 122 }); }
    if (idle && s.open !== null) { zones = zones.filter(z => z.what.startsWith('open')); list(); }
    else if (!lit) { pen.slab([166, 141, 148, 14], '#1a1430', 5); pen.text('No power. Only pure animals.', 240, 144, CREAM, { align: 'middle', size: .85 }); low(WIDE, 'begin', 'begin', null); }
    else if (show && s.power === 1) { low(LEFT, 'begin', 'begin', null); button(RIGHT, 'choose a pure animal', 'reject'); }
    else if (show) { low(LEFT, 'begin', 'begin', null); paintReject(pen, RIGHT, over === 'reject' ? 'over' : 'none'); zone(RIGHT, 'Discard', 'reject'); }
    else if (s.brew !== null) zone([130, 18, 220, 122], 'Skip', 'skip'); else if (idle && ready()) { low(WIDE, 'union', 'Unholy Union', 'make'); pen.slab([SIGN_AT[0], SIGN_AT[1], 15, 14], '#1a1430', 5); paintSign(pen, s.way, [SIGN_AT[0] + 2.2, SIGN_AT[1] + 1.8], CREAM, GOLD_); }
  };
  const lay = () => { const now = zones.map(z => z.label + z.box + z.on).join('|'); if (now === laid) return; laid = now; const had = document.activeElement?.dataset?.what; spots.replaceChildren(...zones.map(z => { const [x, y, w, h] = z.box, b = el('button', { ariaLabel: z.label, onclick: () => act(z.what), onpointerenter: () => { over = z.what; render(); }, onpointerleave: () => { over = null; render(); } }); if (z.on !== undefined) b.setAttribute('aria-pressed', z.on); b.dataset.what = z.what; b.style.cssText = `left:${x / 4.8}%;top:${y / 2.7}%;width:${w / 4.8}%;height:${h / 2.7}%`; return b; })); if (had) spots.querySelector(`[data-what="${had}"]`)?.focus(); };
  const rejected = () => { for (const id of s.ids) s.used.add(id); s.power--; s.ids = [null, null]; paired(); s.open = 0; };
  const step = () => { s.tick++; if (s.brew !== null && s.brew < TICKS) s.brew++; else if (s.brew !== null) { if (s.fate && s.luck < FATE_TICKS) s.luck++; if (s.told < MATCH_TICKS) s.told++; } if (s.gone !== null && ++s.gone > 12) rejected(); render(); lay(); };
  const fresh = (more = {}) => { Object.assign(s, { ids: ['lion', 'boar'], used: new Set(), power: 3, open: null, force: null, wish: null, luck: 0, gift: 0, ...more, mix: { body: 0, legs: 1, ...more.mix } }); paired(); render(); lay(); };
  const see = () => { if (stage.getBoundingClientRect().top < 0) stage.scrollIntoView({ block: 'start' }); }, chip_ = (textContent, press) => el('button', { textContent, onclick: () => { press(); see(); } });
  const lucky = (text, fate) => chip_(text, () => { fresh({ way: 'risky', force: fate }); act('make'); }), way = id => chip_(id === 'safe' ? 'Safe' : 'Risky', () => fresh({ way: id }));
  const suits = match => chip_(match.charAt(0).toUpperCase() + match.slice(1), () => { fresh(match === 'unique' ? { ids: ['cat', 'lion'], way: 'safe' } : { way: 'safe', wish: match }); act('make'); act('skip'); });
  const left = (text, word, power) => chip_(text, () => { fresh({ power, word: word ?? s.word }); act('make'); act('skip'); });
  const card = (id, name, about, text, ...buttons) => el('section', {}, el('h3', { textContent: name }), el('p', { textContent: text }), el('div', { className: 'demo' }, buttons), ask(id, 'the lab', about));
  main.append(el('section', { className: 'fix labpage beside2' }, el('div', { className: 'holder' }, stage, el('p', { className: 'labnote', textContent: 'It works: press the pods, the stats and the buttons in the picture.' })), el('div', { className: 'cards' },
    card('making', 'The making', 'Making a creature', 'Two animals drain away and one steps out.', chip_('Make one', () => { fresh(); act('make'); })),
    card('making-choice-2', 'Safe or risky', 'Safe or risky', 'You always pick the body and the legs, so health and speed are certain. Grey with a die is luck. Safe: the other four stats have a minimum. Risky: you pick the ability and one stat, the rest is luck.', way('safe'), way('risky')),
    card('making-left', 'How many are left', 'Lights, Discard and the last choice', 'Three lights above the buttons, and the three vials on the wall. Each discard puts one out. With one left, the choice is Begin or a pure animal. Which words do you want?', left('“3 mutations left”', 'mutation', 3), left('“3 unions left”', 'union', 3), left('The last one', null, 1)),
    card('making-luck', 'Jackpot and snake eyes', 'Jackpot and snake eyes', '20 points or 16. Only a risky cross can get either.', lucky('Jackpot', 'jackpot'), lucky('Snake eyes', 'snake eyes')),
    card('making-grade', 'How well they suit', 'How well they suit', 'The lab says it after the making, never before.', ...MATCHES.map(suits)),
    el('section', { className: 'rules' }, el('h3', { textContent: 'The rules behind it' }), el('p', { textContent: 'Every animal has exactly three great partners. A cross you discard uses up both animals. After three makings the lab goes dark, and the power returns only when you beat a boss.' }), el('div', { className: 'demo' }, chip_('Used up', () => fresh({ used: new Set(['moose', 'tiger', 'grizzly', 'skunk']), open: 0 })), chip_('Power gone', () => fresh({ power: 0 }))),
      el('table', {}, el('caption', { textContent: 'Total points. The player never sees these.' }), [['Safe', '17 to 19'], ['Risky, great pair', '18 to 20'], ['Risky, good pair', '17 to 19'], ['Risky, fair pair', '16 to 18'], ['Risky, poor pair', '16 or 17']].map(([a, b]) => el('tr', {}, el('th', { scope: 'row', textContent: a }), el('td', { textContent: b }))))))));
  const root = stage.parentElement, fit = () => { const wide = Math.min(root.clientWidth, Math.max(260, innerHeight - 170) * 480 / 270) || 300; const full = innerWidth < 620 ? root.clientWidth : wide; stage.style.width = `${full}px`; stage.style.aspectRatio = '480/270'; pen ??= new Pen(canvas, 480, 270); pen.fit(Math.max(2, Math.round(full * devicePixelRatio / 480))); laid = ''; render(); lay(); };
  paired(); addEventListener('resize', fit); fit(); let last = 0; const loop = now => { if (!root.isConnected) { removeEventListener('resize', fit); return; } if (!document.hidden && (!calm.matches || s.gone !== null) && now - last >= 1000 / 12 - 4) { last = now; step(); } requestAnimationFrame(loop); }; requestAnimationFrame(loop);
  window.brewing = { s, step, render, act, fresh, halt: () => { last = Infinity; } };
};
