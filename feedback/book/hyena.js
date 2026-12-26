// The hyena's neck bite: the one judged last and the new one, on a small, a middling and a giant enemy, at both charges. Both play in step.
import { arena } from './arena.js';
import { LIVE, NEXT } from './arenas3.js';
import { keep, kept } from './kept.js';
import { ask } from './notes.js';
import { how } from './stage.ts';

const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids.flat()); return e; };
const FOES = [['hare', 'Arctic hare'], ['wolf', 'Wolf'], ['horse', 'Horse'], ['giraffe', 'Giraffe'], ['mammoth', 'Woolly mammoth']], CHARGES = [['full', 'Full charge'], ['plain', 'Without full charge']], REST = 14;

export const hyena = (main, tabs) => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)'), pair = [arena(LIVE, 'Last'), arena(NEXT, 'New')];
  let [foe, charge] = kept.hyena ?? ['wolf', 'full'], pause = 0, waiting = calm.matches;
  const row = el('div', { className: 'fixrow' }), foot = el('div', { className: 'fixfoot' }), scene = () => ({ you: 'hyena', foe, where: 'wild savanna' });
  const go = () => { for (const each of pair) { each.set(scene()); each.strike('special', charge === 'full', { aim: 'head' }); } pause = 0; waiting = false; };
  const chips = (list, now, press) => list.map(([id, textContent]) => { const b = el('button', { textContent, onclick: () => { press(id); keep({ hyena: [foe, charge] }); fill(); go(); [...row.children].find(each => each.textContent === textContent)?.focus(); } }); b.setAttribute('aria-pressed', id === now); return b; });
  const fill = () => {
    const slow = el('button', { textContent: 'Slow', className: 'side', onclick: () => { how.slow = !how.slow; slow.setAttribute('aria-pressed', how.slow); keep({ slow: how.slow }); } }); slow.setAttribute('aria-pressed', how.slow);
    const charges = chips(CHARGES, charge, id => { charge = id; }); charges[0].classList.add('apart');
    row.replaceChildren(...chips(FOES, foe, id => { foe = id; }), ...charges, el('button', { textContent: 'Again', className: 'side', onclick: go }), slow);
    foot.replaceChildren(ask(`move-hyena-2--${foe}`, 'easy pickings', `The hyena’s neck bite on the ${FOES.find(([id]) => id === foe)?.[1] ?? foe}`)); // one answer for each enemy shown
  };
  fill();
  main.append(el('section', { className: 'fix' }, tabs, row, el('div', { className: 'fixpair' }, pair.map(each => each.figure)), foot)); const root = main.lastElementChild;
  for (const each of pair) each.set(scene()); if (!waiting) go();
  const frame = () => { for (const each of pair) each.frame(); if (pair.some(each => each.busy())) pause = 0; else if (++pause >= REST) { if (calm.matches) { waiting = true; pause = 0; } else go(); } };
  let last = 0; const loop = now => { if (!root.isConnected) { for (const each of pair) each.stop(); return; } if (!document.hidden && !waiting && now - last >= (how.slow ? 250 : 1000 / 12) - 4) { last = now; frame(); } requestAnimationFrame(loop); }; requestAnimationFrame(loop);
  window.biting = { frame, hold: () => { waiting = true; }, pick: (against, much) => { foe = against; charge = much; fill(); go(); waiting = true; } };
};
