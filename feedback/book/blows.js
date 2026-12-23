// What the last notes asked for, today and new, played in the game's own fight. Each button is one animal; its moves take turns.
import { arena } from './arena.js';
import { LIVE, NEXT } from './arenas2.js';
import { keep, kept } from './kept.js';
import { ask } from './notes.js';
import { how } from './stage.ts';

const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids.flat()); return e; };
const at = aim => ['bite', false, { aim }], hurt = foe => ({ you: 'wolf', foe, where: 'wild savanna', plays: ['head', 'body', 'legs', 'tail'].map(at) }), guard = foe => ({ you: 'wolf', foe, where: 'wild savanna', plays: [['bite', false, { result: 'guarded' }], ['leg', true, { result: 'guarded' }]] });
const SCENES = {
  dog: ['Dog gets hurt', hurt('dog')], cat: ['Cat gets hurt', hurt('cat')],
  porcupine: ['Porcupine guards', guard('porcupine')], opossum: ['Opossum guards', guard('opossum')],
  bull: ['Longhorn', { you: 'bull', foe: 'horse', where: 'wild savanna', plays: [['special', true], ['call', false]] }],
  boar: ['Boar', { you: 'boar', foe: 'wolf', where: 'wild woods', plays: [['special', true], ['bite', false]] }],
  moose: ['Moose', { you: 'moose', foe: 'wolf', where: 'wild tundra', plays: [['bite', false], ['call', false]] }],
  tiger: ['Tiger', { you: 'tiger', foe: 'horse', where: 'wild savanna', plays: [['bite', false], ['call', false], ['body', false]] }],
  lynx: ['Lynx', { you: 'lynx', foe: 'goat', where: 'wild woods', plays: [['bite', false], ['leg', false]] }],
  grizzly: ['Grizzly', { you: 'grizzly', foe: 'horse', where: 'wild mountains', plays: [['special', false], ['leg', false]] }],
  horse: ['Horse', { you: 'horse', foe: 'goat', where: 'wild savanna', plays: [['leg', false]] }],
  legs: ['Broken legs', { you: 'opossum', foe: 'grizzly', where: 'wild mountains', wounds: ['legs'], mine: ['legs'], plays: [] }],
};
const REST = 12;

export const blows = (main, tabs) => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)'), pair = [arena(LIVE, 'Today'), arena(NEXT, 'New')], row = el('div', { className: 'fixrow' }), foot = el('div', { className: 'fixfoot' });
  let now = kept.blows in SCENES ? kept.blows : 'dog', turn = 0, pause = 0, waiting = calm.matches;
  const go = () => { const { plays, ...scene } = SCENES[now][1]; for (const each of pair) { each.set(scene); if (plays.length) each.strike(...plays[turn % plays.length]); } turn++; pause = 0; };
  const open = id => { now = id; turn = 0; keep({ blows: id }); fill(); foot.replaceChildren(ask(`note-${id}`, SCENES[id][0], SCENES[id][0])); go(); };
  const fill = () => {
    const slow = el('button', { textContent: 'Slow', className: 'side', onclick: () => { how.slow = !how.slow; slow.setAttribute('aria-pressed', how.slow); keep({ slow: how.slow }); } }); slow.setAttribute('aria-pressed', how.slow);
    row.replaceChildren(...Object.entries(SCENES).map(([id, [textContent]]) => { const b = el('button', { textContent, onclick: () => { open(id); row.querySelector(`[data-id="${id}"]`).focus(); } }); b.dataset.id = id; b.setAttribute('aria-pressed', id === now); return b; }), el('button', { textContent: 'Again', className: 'side apart', onclick: go }), slow);
  };
  const root = el('section', { className: 'fix' }, tabs, row, el('div', { className: 'fixpair' }, pair.map(each => each.figure)), foot); main.append(root); open(now);
  const frame = () => { for (const each of pair) each.frame(); if (pair.some(each => each.busy())) pause = 0; else if (++pause >= REST && !waiting && SCENES[now][1].plays.length) go(); };
  let last = 0; const loop = time => { if (!root.isConnected) { for (const each of pair) each.stop(); return; } if (!document.hidden && time - last >= (how.slow ? 250 : 1000 / 12) - 4) { last = time; frame(); } requestAnimationFrame(loop); }; requestAnimationFrame(loop);
  window.noting = { scenes: Object.keys(SCENES), open, frame, hold: () => { waiting = true; } };
};
