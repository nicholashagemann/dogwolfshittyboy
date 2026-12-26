// The move each extinct animal has of its own: how it starts, at a low charge and at a full one, as it was and as it is now. All four play in step.
import { arena } from './arena.js';
import { LIVE, NEXT } from './arenas4.js';
import { keep, kept } from './kept.js';
import { ask } from './notes.js';
import { beforeLine } from './things.js';
import { how } from './stage.ts';

const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids.flat()); return e; };
const WHO = { megatherium: ['Giant sloth', 'Giant claws', 'wild delta'], gigantopithecus: ['Giant ape', 'Grab', 'wild jungle'], smilodon: ['Sabertooth', 'Saber stab', 'wild mountains'], irishelk: ['Irish elk', 'Great antlers', 'wild woods'], mammoth: ['Woolly mammoth', 'Tusk charge', 'wild tundra'], daeodon: ['Hell pig', 'Bone crusher', 'wild savanna'] };
const HELD = 14, REST = 12;

export const signature = (main, tabs) => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)'), four = [[LIVE, 'Last, low charge', false], [LIVE, 'Last, full charge', true], [NEXT, 'New, low charge', false], [NEXT, 'New, full charge', true]].map(([G, name, full]) => ({ stage: arena(G, name), full }));
  let id = kept.signature in WHO ? kept.signature : 'megatherium', t = 0, still = calm.matches;
  const row = el('div', { className: 'fixrow' }), foot = el('div', { className: 'fixfoot' });
  const go = () => { t = 0; for (const { stage, full } of four) { stage.set({ you: id, foe: 'wolf', where: WHO[id][2] }); stage.threaten('special', full); } };
  const fill = () => {
    const slow = el('button', { textContent: 'Slow', className: 'side', onclick: () => { how.slow = !how.slow; slow.setAttribute('aria-pressed', how.slow); keep({ slow: how.slow }); } }); slow.setAttribute('aria-pressed', how.slow);
    row.replaceChildren(...Object.entries(WHO).map(([each, [name]]) => { const b = el('button', { textContent: name, onclick: () => { id = each; keep({ signature: id }); fill(); go(); row.querySelector(`[data-id="${each}"]`).focus(); } }); b.dataset.id = each; b.setAttribute('aria-pressed', each === id); return b; }), el('button', { textContent: 'Again', className: 'side', onclick: () => { still = false; go(); } }), slow);
    foot.replaceChildren(ask(`move-signature--${id}`, 'signature moves', `${WHO[id][1]} starts the same, charged or not`), beforeLine('move-signature')); // one answer for each animal shown
  };
  fill();
  main.append(el('section', { className: 'fix' }, tabs, row, el('div', { className: 'fixpair fourfold' }, four.map(({ stage }) => stage.figure)), foot)); const root = main.lastElementChild; go();
  const frame = () => {
    if (t === HELD) for (const { stage, full } of four) { stage.threaten(null); stage.strike('special', full); }
    for (const { stage } of four) stage.frame();
    t = t > HELD && four.every(({ stage }) => !stage.busy()) ? t + 1 : Math.min(t + 1, HELD + 1);
    if (t > HELD + REST) { go(); if (calm.matches) still = true; }
  };
  let last = 0; const loop = now => { if (!root.isConnected) { for (const { stage } of four) stage.stop(); return; } if (!document.hidden && !still && now - last >= (how.slow ? 250 : 1000 / 12) - 4) { last = now; frame(); } requestAnimationFrame(loop); }; requestAnimationFrame(loop);
  window.signing = { frame, hold: () => { still = true; }, pick: each => { id = each; fill(); go(); still = true; } };
};
