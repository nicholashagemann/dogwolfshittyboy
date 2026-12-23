// The coat of the body carried onto the face. Today beside new, large, standing and breathing.
import * as OLD from '../t1/prototype5/beast.js';
import { hybrid as oldCross } from '../t1/prototype5/hybrid.js';
import * as NEW from '../t2/prototype5/beast.js';
import { hybrid as newCross, MIXED } from '../t2/prototype5/hybrid.js';
import { keep, kept } from './kept.js';
import { ask } from './notes.js';

const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids.flat()); return e; };
const PICKS = { wolf: 'Wolf', lynx: 'Lynx', grizzly: 'Grizzly', lion: 'Lion', tiger: 'Tiger', horse: 'Horse', bull: 'Longhorn', rhino: 'Rhino', wombat: 'Wombat', pig: 'Pig, the one you liked', 'wolf.grizzly.grizzly.wolf': 'Wolf and grizzly', 'horse.tiger.tiger.horse': 'Horse and tiger' };
const SIDES = [['Today', OLD, oldCross], ['New', NEW, newCross]];
export const faces = main => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)'); let id = kept.face in PICKS ? kept.face : 'wolf', close = kept.close ?? true, tick = 0, box = [0, 0, 1, 1], cells = [];
  const row = el('div', { className: 'fixrow' }), pair = el('div', { className: 'fixpair' }), foot = el('div', { className: 'fixfoot' }), part = document.createElement('canvas');
  const gene = (E, cross) => { const [head, body, legs, tail] = id.split('.'); return body ? cross({ head, body, legs, tail }, MIXED) : E.BEASTS[id]; };
  const pose = () => ({ tick, dy: calm.matches ? 0 : Math.round(Math.sin(tick * .16)), tail: calm.matches ? 0 : Math.sin(tick * .09) * .08 });
  const paint = ({ canvas, E, own }) => {
    const { width, height } = canvas; if (!width) return; const [l, t, r, b] = box, k = Math.max(1, Math.floor(Math.min(width / (r - l + 6), height / (b - t + 6)))), g = canvas.getContext('2d');
    part.width = E.W; part.height = E.H; part.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(E.draw(own, pose())), E.W, E.H), 0, 0);
    g.imageSmoothingEnabled = false; g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#8ea590'; g.fillRect(0, 0, width, height); g.drawImage(part, Math.round(width / 2 - (l + r) / 2 * k), Math.round(height / 2 - (t + b) / 2 * k), E.W * k, E.H * k);
  };
  const measure = () => { const { E, own } = cells[1], out = {}, px = new Uint32Array(E.draw(own, { out }).buffer), v = [1e9, 1e9, 0, 0]; px.forEach((c, i) => { if (!c) return; const x = i % E.W, y = (i - x) / E.W; v[0] = Math.min(v[0], x); v[1] = Math.min(v[1], y); v[2] = Math.max(v[2], x); v[3] = Math.max(v[3], y); }); const [hx, hy] = out.head, s = 27 * (own.size || 1) * E.FINE; box = close ? [hx - s * 1.5, hy - s, hx + s, hy + s * .9] : v; };
  const size = new ResizeObserver(all => { for (const { target } of all) { const r = target.getBoundingClientRect(); target.width = Math.round(r.width * devicePixelRatio); target.height = Math.round(r.height * devicePixelRatio); } cells.forEach(paint); });
  const open = () => {
    size.disconnect(); cells = SIDES.map(([name, E, cross]) => { const canvas = el('canvas'); canvas.setAttribute('role', 'img'); canvas.setAttribute('aria-label', `${PICKS[id]}, ${name.toLowerCase()}`); return { E, own: gene(E, cross), canvas, figure: el('figure', {}, canvas, el('figcaption', { textContent: name })) }; });
    pair.replaceChildren(...cells.map(each => each.figure)); measure(); for (const { canvas } of cells) size.observe(canvas);
    const near = el('button', { textContent: 'Close up', className: 'side apart', onclick: () => { close = !close; keep({ close }); near.setAttribute('aria-pressed', close); measure(); cells.forEach(paint); } }); near.setAttribute('aria-pressed', close);
    row.replaceChildren(...Object.entries(PICKS).map(([key, textContent]) => { const b = el('button', { textContent, onclick: () => { id = key; keep({ face: id }); open(); row.querySelector(`[data-id="${key}"]`).focus(); } }); b.dataset.id = key; b.setAttribute('aria-pressed', key === id); return b; }), near);
    foot.replaceChildren(ask(`face-${id.replaceAll('.', '-')}`, 'faces', PICKS[id]));
  };
  main.className = 'wide'; const root = el('section', { className: 'fix' }, row, pair, foot); main.append(root); open();
  let last = 0; const loop = now => { if (!root.isConnected) { size.disconnect(); return; } if (!document.hidden && !calm.matches && now - last > 80) { last = now; tick++; cells.forEach(paint); } requestAnimationFrame(loop); }; requestAnimationFrame(loop);
  window.facing = { picks: Object.keys(PICKS), pick: key => { id = key; open(); } };
};
