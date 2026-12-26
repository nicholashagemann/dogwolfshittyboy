// How each attack starts, today and new, playing in step. Two attacks of one animal at a time: they must be easy to tell apart.
import * as TODAY from '../game-live/src/rules/creature.ts';
import { species } from '../game-live/src/rules/species.ts';
import { poseFor as poseToday } from '../game-live/src/ui/motion.ts';
import { lengthOf as longToday, motionOf as todayOf } from '../game-live/src/ui/motions.ts';
import * as NEXT from '../game-new/src/rules/creature.ts';
import { poseFor as poseNew } from '../game-new/src/ui/motion.ts';
import { lengthOf as longNew, motionOf as newOf } from '../game-new/src/ui/motions.ts';
import * as E from '../prototype5/beast.js';
import { hybrid, MIXED } from '../prototype5/hybrid.js';
import { keep, kept } from './kept.js';
import { ask } from './notes.js';
import { antlers } from './antlers.js';
import { burp } from './burp.js';
import { hyena } from './hyena.js';
import { signature } from './signature.js';
import { how } from './stage.ts';

const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids.flat()); return e; };
const title = text => text.charAt(0).toUpperCase() + text.slice(1), LEGS = { scratch: 'Claw', kick: 'Kick', jab: 'Punch' };
const PAIRS = [['grizzly', 'leg', 'special'], ['bighorn', 'leg', 'special'], ['smilodon', 'leg', 'special'], ['polarbear', 'leg', 'special'], ['rhino', 'body', 'special'],
  ['boar', 'bite', 'special'], ['boar', 'body', 'special'], ['bull', 'body', 'special'], ['capybara', 'leg', 'call'], ['lion', 'call', 'special'], ['mammoth', 'bite', 'special'], ['elephant', 'bite', 'special'], ['hyena', 'bite', 'special'], ['bison', 'body', 'special'], ['megatherium', 'leg', 'special'], ['megatherium', 'body', 'guard'], ['gigantopithecus', 'body', 'guard'], ['wombat', 'bite', 'call'], ['armadillo', 'body', 'special'], ['snowleopard', 'body', 'special'], ['dog', 'bite', 'call'], ['tiger', 'body', 'guard']];
const FIRST = 5, HELD = 20, REST = 8, keyOf = pair => pair.join('-');
const SETS = [['Today', TODAY, poseToday, todayOf, longToday], ['New', NEXT, poseNew, newOf, longNew]];
const nameOf = (id, kind) => { const { name } = TODAY.moveOf(TODAY.born(TODAY.purebred(id)), kind); return kind === 'leg' ? LEGS[name] ?? title(name) : kind === 'body' ? 'Body attack' : kind === 'bite' ? 'Bite' : title(name); };
const namesOf = ([id, ...kinds]) => `${title(species(id).name)}: ${kinds.map(kind => nameOf(id, kind)).join(' and ')}`;
// Some attacks leave the picture altogether. Here they stay in it, or the animal would be a speck.
const inside = stance => ({ ...stance, off: Math.max(-40, Math.min(120, stance.off)), rise: Math.min(60, stance.rise ?? 0) });
const extent = (px, into, up) => { const dots = new Uint32Array(px.buffer, px.byteOffset, E.W * E.H); for (let i = 0; i < dots.length; i++) if (dots[i]) { const x = i % E.W - E.GX, y = (i - i % E.W) / E.W - E.GY - up; if (x < into[0]) into[0] = x; if (y < into[1]) into[1] = y; if (x > into[2]) into[2] = x; if (y > into[3]) into[3] = y; } };

const PAGES = { signature: 'Signature moves', antlers: 'Great antlers', hyena: 'The hyena', blows: 'In a fight', burp: 'The burp', starts: 'How attacks start' };
export const moves = (main, asked) => {
  const key = asked in PAGES ? asked : kept.judge in PAGES ? kept.judge : 'antlers'; if (asked in PAGES) keep({ judge: asked });
  const tabs = el('div', { className: 'fixtabs', role: 'navigation' }, Object.entries(PAGES).map(([id, textContent]) => { const a = el('a', { href: `#moves-${id}`, textContent }); if (id === key) a.setAttribute('aria-current', 'page'); return a; })); tabs.setAttribute('aria-label', 'Moves to judge');
  main.className = 'wide';
  if (key === 'blows') import('./blows.js').then(({ blows }) => blows(main, tabs)); else if (key === 'antlers') antlers(main, tabs); else if (key === 'hyena') hyena(main, tabs); else if (key === 'signature') signature(main, tabs); else if (key === 'burp') burp(main, tabs); else starts(main, tabs);
};

const starts = (main, tabs) => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)'), part = el('canvas', { width: E.W, height: E.H });
  let pair = PAIRS.find(each => keyOf(each) === kept.moves) ?? PAIRS[0], tick = 0, t = 0, room = [0, 0, 1, 1], cells = [], still = false;
  const picks = el('div', { className: 'fixrow' }), grid = el('div', { className: 'fixpair fourfold' }), foot = el('div', { className: 'fixfoot' });
  const stanceOf = ({ pose, motion, long }, at) => inside(pose(at < HELD ? { kind: 'threatening', motion } : at < HELD + long ? { kind: 'acting', motion, t: at - HELD } : { kind: 'waiting' }, 1, tick, 0));
  const paint = cell => {
    const { canvas, gene } = cell, { width, height } = canvas; if (!width) return;
    const stance = stanceOf(cell, t), g = canvas.getContext('2d'), [l, up, r, down] = room, fits = Math.min(width / (r - l + 8), (height - 8) / (down - up + 14)), k = fits > 1 ? Math.floor(fits) : fits; // whole dots only
    part.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(E.draw(gene, stance)), E.W, E.H), 0, 0);
    g.imageSmoothingEnabled = false; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, width, height);
    const ground = Math.round(height - (down + 7) * k); g.fillStyle = '#8ea590'; g.fillRect(0, ground, width, height);
    g.translate(Math.round((width - (l + r) * k) / 2), ground - Math.round(stance.rise) * k); g.scale(stance.turned ? -k : k, k); g.drawImage(part, -E.GX, -E.GY);
  };
  const render = () => { for (const cell of cells) paint(cell); };
  const measure = () => { // One room for all four, from a few moments of each, so they stay the same size.
    const into = [0, 0, 0, 0];
    for (const cell of cells) for (const at of [0, HELD + 4, HELD + Math.round(cell.long / 2)]) { const stance = stanceOf(cell, at); extent(E.draw(cell.gene, stance), into, stance.rise); }
    room = into;
  };
  const size = new ResizeObserver(all => { for (const { target } of all) { const r = target.getBoundingClientRect(); target.width = Math.round(r.width * devicePixelRatio); target.height = Math.round(r.height * devicePixelRatio); } render(); });
  const slow = el('button', { textContent: 'Slow', className: 'side', onclick: () => { how.slow = !how.slow; slow.setAttribute('aria-pressed', how.slow); keep({ slow: how.slow }); } }), again = el('button', { textContent: 'Again', className: 'side', onclick: () => { t = 0; still = false; } });
  slow.setAttribute('aria-pressed', how.slow);
  const open = () => {
    const [id, ...kinds] = pair, gene = hybrid({ head: id, body: id, legs: id, tail: id }, MIXED); t = 0; still = calm.matches;
    size.disconnect();
    cells = kinds.flatMap(kind => SETS.map(([name, C, pose, motionOf, lengthOf]) => {
      const motion = motionOf(C.born(C.purebred(id)), kind), canvas = el('canvas'), says = `${name}: ${nameOf(id, kind)}`; canvas.setAttribute('role', 'img'); canvas.setAttribute('aria-label', `${title(species(id).name)}, ${says}`);
      return { gene, pose, motion, long: lengthOf(motion), canvas, figure: el('figure', {}, canvas, el('figcaption', { textContent: says })) };
    }));
    grid.replaceChildren(...cells.map(cell => cell.figure)); measure(); for (const { canvas } of cells) size.observe(canvas);
    const chosen = keyOf(pair), rest = PAIRS.slice(FIRST), other = el('select', { id: 'otherpair', onchange: () => other.value && choose(other.value) }, el('option', { value: '', textContent: 'Another pair' }), rest.map(each => el('option', { value: keyOf(each), textContent: namesOf(each), selected: keyOf(each) === chosen })));
    other.setAttribute('aria-label', 'Another pair');
    picks.replaceChildren(...PAIRS.slice(0, FIRST).map(each => { const b = el('button', { textContent: title(species(each[0]).name), onclick: () => choose(keyOf(each)) }); b.dataset.pair = keyOf(each); b.setAttribute('aria-pressed', keyOf(each) === chosen); return b; }), other);
    foot.replaceChildren(el('div', { className: 'fixrow' }, again, slow), ask(`move-${chosen}`, 'wind-ups', namesOf(pair)));
  };
  const choose = key => { pair = PAIRS.find(each => keyOf(each) === key); keep({ moves: key }); open(); (picks.querySelector(`[data-pair="${key}"]`) ?? document.getElementById('otherpair')).focus(); };
  const root = el('section', { className: 'fix' }, tabs, picks, grid, foot); main.append(root); open();
  const frame = () => { tick += 1; t += 1; if (t >= HELD + Math.max(...cells.map(cell => cell.long)) + REST) { t = 0; still = calm.matches; } render(); };
  let last = 0; const loop = now => { if (!root.isConnected) { size.disconnect(); return; } if (!document.hidden && !still && now - last >= (how.slow ? 250 : 1000 / 12) - 4) { last = now; frame(); } requestAnimationFrame(loop); }; requestAnimationFrame(loop);
  window.judging = { pairs: PAIRS.map(keyOf), choose, seek: at => { t = at; still = true; render(); }, cells: () => cells };
};
