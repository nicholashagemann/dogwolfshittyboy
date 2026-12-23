// The lab where you do not know what you get. A toy to press; the drawings are the ones meant for the game (prototype5/look/r8/brew.ts). Rules of thumb only: which parts come from whom is pure luck here.
import { podRoom } from '../t2/game-make/src/places/lab.ts';
import { Plot } from '../t2/game-make/src/places/plot.ts';
import { born, purebred, statOf, titleOf } from '../t2/game-make/src/rules/creature.ts';
import { builds } from '../t2/game-make/src/rules/crossing.ts';
import { species, STATS } from '../t2/game-make/src/rules/species.ts';
import { CREAM, makeCanvas } from '../t2/game-make/src/ui/brush.ts';
import { drainAt, paintLikely, paintMaking, paintNoPower, paintPower, paintReject, paintRejected, TICKS } from '../t2/game-make/src/ui/brew.ts';
import { paintHeader } from '../t2/game-make/src/ui/header.ts';
import { chip } from '../t2/game-make/src/ui/page.ts';
import { paintChip } from '../t2/game-make/src/ui/controls.ts';
import { Pen } from '../t2/game-make/src/ui/pen.ts';
import { originOf } from '../t2/game-make/src/ui/home.ts';
import { homeSkin, homeStrip } from '../t2/game-make/src/ui/homes.ts';
import { edgeOf, paintPill } from '../t2/game-make/src/ui/pill.ts';
import { paintPod, scaleOf } from '../t2/game-make/src/ui/pods.ts';
import { ask } from './notes.js';

const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids.flat()); return e; };
const PAIRS = [['lion', 'boar'], ['moose', 'cheetah'], ['grizzly', 'zebra'], ['porcupine', 'hippo'], ['skunk', 'gorilla'], ['horse', 'tiger'], ['wombat', 'buffalo']];
const BOX = [[8, 30, 117, 104], [356, 30, 117, 104]], SIGN = [[16, 137, 100, 15], [364, 137, 100, 15]], WIDE = [178, 143, 124, 19], LEFT = [152, 143, 86, 19], RIGHT = [242, 143, 86, 19], ROOM = {};
const roomOf = lit => { if (ROOM[lit]) return ROOM[lit]; const plot = new Plot({ left: 28, right: 508, top: 143, bottom: 413 }); podRoom(lit)(plot); const c = makeCanvas(480, 270); c.getContext('2d').putImageData(new ImageData(plot.pixels, 480, 270), 0, 0); return (ROOM[lit] = c); };

export const making = main => {
  main.className = 'wide'; const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const s = { pair: 0, power: 3, rolled: null, brew: null, gone: null, pure: false, tick: 0 };
  const canvas = el('canvas'), spots = el('div', { className: 'labspots' }), stage = el('div', { className: 'labstage' }, canvas, spots); let pen = null, over = null, zones = [], laid = '';
  const dark = () => s.power === 0 && s.brew === null && s.rolled === null && s.gone === null, ids = () => (dark() ? [PAIRS[s.pair][0], null] : PAIRS[s.pair]);
  const likely = () => { const all = builds(...PAIRS[s.pair]).map(g => born(g)); return Object.fromEntries(STATS.map(stat => { const v = all.map(c => statOf(c, stat)); return [stat, [Math.min(...v), Math.max(...v)]]; })); };
  const next = () => { s.pair = (s.pair + 1) % PAIRS.length; s.rolled = null; s.brew = null; s.gone = null; };
  const make = () => { const all = builds(...PAIRS[s.pair]); s.rolled = born(all[Math.floor(Math.random() * all.length)]); s.brew = calm.matches ? TICKS : 0; };
  const reject = () => { s.gone = calm.matches ? 12 : 0; };
  const act = what => { if (what === 'make') make(); else if (what === 'skip') s.brew = TICKS; else if (what === 'reject') reject(); else if (what === 'pair') next(); render(); lay(); };
  const zone = (box, label, what) => zones.push({ box, label, what });
  const button = (box, kin, title, what) => { const [x, y, w, h] = box; paintChip(pen, chip(box, { kin, title, hint: '', press: { kind: 'unite' } }), over === what ? 'over' : 'none'); zone(box, title, what); };
  const render = () => {
    if (!pen) return; zones = []; const lit = !dark(), done = s.brew !== null && s.brew >= TICKS, t = s.brew === null ? 0 : s.brew / TICKS, busy = s.brew !== null && !done; pen.clear();
    pen.picture(roomOf(lit), [0, 0, 480, 270]); if (!lit) paintNoPower(pen, s.tick, calm.matches);
    paintHeader(pen, { place: 'lab', step: 0, quiet: { sound: false, music: false }, settings: true, dna: null });
    const [a, b] = ids(), scale = scaleOf([a, b].filter(Boolean)), drained = s.brew === null ? 0 : drainAt(t);
    [a, b].forEach((id, side) => { paintPod(pen, { box: BOX[side], side, id, sure: true, mix: null, open: false, power: lit || side === 0, drained, tick: s.tick, scale }, 'none'); if (id) { const look = homeSkin(originOf(id)), f = paintPill(pen, SIGN[side], look, 'none', whole => { const strip = homeStrip(originOf(id)); pen.picture(strip, [whole[0], whole[1] + whole[3] - 19, whole[2], 19]); }); pen.text(species(id).name, f[0] + f[2] / 2, f[1] + f[3] / 2 - 3.6, '#ffffff', { align: 'middle', edge: edgeOf(look) }); } });
    paintPower(pen, { power: s.power, using: s.brew !== null && s.brew < 12 ? s.brew / 12 : null, tick: s.tick });
    if (s.gone !== null) paintRejected(pen, { t: s.gone / 12, rolled: s.rolled, tick: s.tick }); else if (s.brew !== null) paintMaking(pen, { t, rolled: s.rolled, tick: s.tick }); else if (lit) { pen.text('?', 240, 92, '#ffd268', { align: 'middle', size: 1.4 }); }
    if (!lit) { const only = born(purebred(a)); paintMaking(pen, { t: 1, rolled: only, tick: s.tick }); }
    const show = done && s.gone === null; if (lit) paintLikely(pen, { at: [240, 214], likely: likely(), rolled: show ? s.rolled : null, chance: new Set(STATS) });
    if (show) { pen.slab([240 - pen.width(titleOf(s.rolled)) / 2 - 7, 18, pen.width(titleOf(s.rolled)) + 14, 13], '#1a1430', 5); pen.text(titleOf(s.rolled), 240, 20.6, CREAM, { align: 'middle' }); }
    if (!lit) { pen.slab([166, 168, 148, 14], '#1a1430', 5); pen.text('No power. Only whole animals.', 240, 171, CREAM, { align: 'middle', size: .85 }); button(WIDE, 'go', 'begin', 'none'); }
    else if (s.gone !== null) { /* wait */ } else if (busy) zone([130, 18, 220, 122], 'Skip', 'skip');
    else if (show) { button(LEFT, 'go', 'begin', 'none'); paintReject(pen, RIGHT, over === 'reject' ? 'over' : 'none'); zone(RIGHT, 'Reject', 'reject'); }
    else button(WIDE, 'go', 'Unholy Union', 'make');
  };
  const lay = () => { const now = zones.map(z => z.label + z.box).join('|'); if (now === laid) return; laid = now; spots.replaceChildren(...zones.map(z => { const [x, y, w, h] = z.box, b = el('button', { ariaLabel: z.label, onclick: () => act(z.what), onpointerenter: () => { over = z.what; render(); }, onpointerleave: () => { over = null; render(); } }); b.style.cssText = `left:${x / 4.8}%;top:${y / 2.7}%;width:${w / 4.8}%;height:${h / 2.7}%`; return b; })); };
  const step = () => { s.tick++; if (s.brew !== null && s.brew < TICKS) { s.brew++; if (s.brew === 12) s.power--; } if (s.gone !== null && ++s.gone > 12) next(); render(); lay(); };
  const again = el('button', { textContent: 'Fill the power', onclick: () => { Object.assign(s, { power: 3, rolled: null, brew: null, gone: null }); render(); lay(); } }), other = el('button', { textContent: 'Another pair', onclick: () => { if (s.brew === null && s.gone === null) next(); render(); lay(); } }), out = el('button', { textContent: 'Power gone', onclick: () => { Object.assign(s, { power: 0, rolled: null, brew: null, gone: null }); render(); lay(); } });
  main.append(el('section', { className: 'fix labpage' }, el('div', { className: 'fixrow' }, other, again, out), stage, el('div', { className: 'fixfoot' }, el('p', { className: 'labnote', textContent: 'Gold is certain, blue is possible, a die means luck decides. Three makings, then the lab is dark. In this picture luck picks every part; the real rule is still open.' }), ask('making', 'the lab', 'Making a creature'))));
  const root = stage.parentElement, fit = () => { const wide = Math.min(root.clientWidth, Math.max(260, innerHeight - 236) * 480 / 270) || 300; const full = innerWidth < 620 ? root.clientWidth : wide; stage.style.width = `${full}px`; stage.style.aspectRatio = '480/270'; pen ??= new Pen(canvas, 480, 270); pen.fit(Math.max(2, Math.round(full * devicePixelRatio / 480))); laid = ''; render(); lay(); };
  addEventListener('resize', fit); fit(); let last = 0; const loop = now => { if (!root.isConnected) { removeEventListener('resize', fit); return; } if (!document.hidden && (!calm.matches || s.gone !== null) && now - last >= 1000 / 12 - 4) { last = now; step(); } requestAnimationFrame(loop); }; requestAnimationFrame(loop);
  window.brewing = { s, step, render, act, halt: () => { last = Infinity; } };
};
