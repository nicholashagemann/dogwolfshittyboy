// Great antlers, today and new, on a small, a middling and a giant enemy, at both charges. Both fights play in step.
import { arena } from './arena.js';
import { LIVE, NEXT } from './arenas.js';
import { keep, kept } from './kept.js';
import { ask } from './notes.js';
import { how } from './stage.ts';

const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids.flat()); return e; };
const FOES = [['hare', 'Arctic hare'], ['wolf', 'Wolf'], ['giraffe', 'Giraffe'], ['mammoth', 'Woolly mammoth']], WHO = [['irishelk', 'Great antlers'], ['boar', 'A boar loses its tusks']], CHARGES = [['full', 'Full charge'], ['plain', 'Without full charge']], REST = 14;

export const antlers = (main, tabs) => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)'), pair = [arena(LIVE, 'Today'), arena(NEXT, 'New')];
  let [foe, charge, who = 'irishelk'] = kept.antlers ?? ['wolf', 'full'], pause = REST - 6, waiting = calm.matches;
  const row = el('div', { className: 'fixrow' }), foot = el('div', { className: 'fixfoot' });
  const scene = () => (who === 'boar' ? { you: 'wolf', foe: 'boar', where: 'wild woods' } : { you: 'irishelk', foe, where: 'wild mountains' });
  const go = () => { for (const each of pair) { each.set(scene()); if (who === 'boar') each.strike('bite', false, { aim: 'head', breaks: true }); else each.strike('special', charge === 'full'); } pause = 0; waiting = false; };
  const chips = (list, now, press) => list.map(([id, textContent]) => { const b = el('button', { textContent, onclick: () => { press(id); keep({ antlers: [foe, charge, who] }); fill(); go(); [...row.children].find(each => each.textContent === textContent)?.focus(); } }); b.setAttribute('aria-pressed', id === now); return b; });
  const fill = () => {
    const slow = el('button', { textContent: 'Slow', className: 'side', onclick: () => { how.slow = !how.slow; slow.setAttribute('aria-pressed', how.slow); keep({ slow: how.slow }); } }); slow.setAttribute('aria-pressed', how.slow);
    const charges = chips(CHARGES, charge, id => { charge = id; }); charges[0].classList.add('apart');
    const foes = chips(FOES, foe, id => { foe = id; }); foes[0].classList.add('apart'); row.replaceChildren(...chips(WHO, who, id => { who = id; }), ...(who === 'boar' ? [] : [...foes, ...charges]), el('button', { textContent: 'Again', className: 'side', onclick: go }), slow);
    const shown = who === 'boar' ? 'boar' : foe; foot.replaceChildren(ask(`move-antlers-2--${shown}`, 'great antlers', who === 'boar' ? 'A boar loses its tusks' : `Great antlers on the ${FOES.find(([id]) => id === foe)?.[1] ?? foe}`)); // one answer for each enemy shown
  };
  fill();
  const root = el('section', { className: 'fix' }, tabs, row, el('div', { className: 'fixpair' }, pair.map(each => each.figure)), foot);
  main.append(root); for (const each of pair) each.set(scene()); if (!waiting) go();
  const frame = () => { for (const each of pair) each.frame(); if (pair.some(each => each.busy())) pause = 0; else if (++pause >= REST) { if (calm.matches) { waiting = true; pause = 0; } else go(); } };
  let last = 0; const loop = now => { if (!root.isConnected) { for (const each of pair) each.stop(); return; } if (!document.hidden && !waiting && now - last >= (how.slow ? 250 : 1000 / 12) - 4) { last = now; frame(); } requestAnimationFrame(loop); }; requestAnimationFrame(loop);
  window.tossing = { frame, hold: () => { waiting = true; }, pick: (against, how, by = 'irishelk') => { foe = against; charge = how; who = by; fill(); go(); waiting = true; } };
};
