// The end of a feast, today and new, in step: it swallows the last bite, looks up, burps, and the DNA rises over the burp with the number beside it.
import { hybrid as oldHybrid, MIXED as OLD } from '../ptoday/hybrid.js';
import { FEAST as BEFORE, feast as oldFeast } from '../ptoday/feast.js';
import { hybrid, MIXED } from '../prototype5/hybrid.js';
import { FEAST, feast } from '../prototype5/feast.js';
import { BURP, writeGain } from '../game-new/src/ui/burp.ts';
import SOUND from './burp.mp3?inline';
import { keep, kept } from './kept.js';
import { ask } from './notes.js';
import { how } from './stage.ts';

const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids.flat()); return e; };
const EATERS = [['wolf', 'Wolf', 'hare', 3], ['goat', 'Goat, +4', 'wolf', 4], ['giraffe', 'Giraffe', 'zebra', 3]], START = 56, HELD = 16, FLOOR = 14;
const same = (id) => ({ head: id, body: id, legs: id, tail: id });

export const burp = (main, tabs) => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)'), noise = new Audio(SOUND);
  let who = EATERS.find(([id]) => id === kept.burp) ?? EATERS[0], frame = START, loud = false, waiting = calm.matches, sides = [], room = [0, 1, 1];
  const row = el('div', { className: 'fixrow' }), boxes = ['Today', 'New'].map(name => { const canvas = el('canvas'); return { canvas, figure: el('figure', {}, canvas, el('figcaption', { textContent: name })) }; });
  const extent = () => { const [, side] = sides, g = side.table.getContext('2d'), { width, height } = side.table; let [l, r, top] = [width, 0, height]; // the new one is the taller: both keep its size
    for (const at of [START + 8, FEAST.frames - 1]) { side.play(g, at); const px = new Uint32Array(g.getImageData(0, 0, width, height).data.buffer); for (let i = 0; i < px.length; i++) if (px[i]) { const x = i % width, y = (i - x) / width; if (x < l) l = x; if (x > r) r = x; if (y < top) top = y; } } return [l, r, height - top]; };
  const open = () => {
    const [id, , meal, gained] = who, tell = feast(hybrid(same(id), MIXED), hybrid(same(meal), MIXED));
    sides = [[BEFORE, oldFeast(oldHybrid(same(id), OLD), oldHybrid(same(meal), OLD))], [FEAST, (g, at) => { const up = tell(g, at); if (up) writeGain(g, up, gained); }]].map(([size, play]) => ({ table: el('canvas', { width: size.width, height: size.height }), play }));
    room = extent(); frame = calm.matches ? FEAST.frames - 1 : START; render();
  };
  const render = () => sides.forEach(({ table, play }, k) => {
    const { canvas } = boxes[k], { width, height } = canvas, g = canvas.getContext('2d'); if (!width) return;
    const [l, r, tall] = room, fits = Math.min((width - 8) / (r - l), (height - 8) / tall), zoom = fits > 1 ? Math.floor(fits) : fits, own = table.getContext('2d', { willReadFrequently: true }); play(own, Math.min(frame, FEAST.frames - 1));
    g.imageSmoothingEnabled = false; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, width, height); const ground = height - Math.round(FLOOR * zoom); g.fillStyle = '#8ea590'; g.fillRect(0, ground, width, height);
    g.drawImage(table, Math.round((width - (l + r) * zoom) / 2), Math.round(height - table.height * zoom), Math.round(table.width * zoom), Math.round(table.height * zoom));
  });
  const again = () => { frame = START; waiting = false; };
  const pressed = (b, on) => { b.setAttribute('aria-pressed', on); return b; };
  const fill = () => row.replaceChildren(...EATERS.map(each => pressed(el('button', { textContent: each[1], onclick: () => { who = each; keep({ burp: each[0] }); fill(); open(); again(); [...row.children].find(b => b.textContent === each[1])?.focus(); } }), each === who)), el('button', { textContent: 'Again', className: 'side', onclick: again }), slow, sound);
  const slow = pressed(el('button', { textContent: 'Slow', className: 'side', onclick: () => { how.slow = !how.slow; pressed(slow, how.slow); keep({ slow: how.slow }); } }), how.slow);
  const sound = pressed(el('button', { textContent: 'Sound', className: 'side', onclick: () => { loud = !loud; pressed(sound, loud); if (loud) { noise.play().catch(() => {}); } } }), loud);
  const root = el('section', { className: 'fix' }, tabs, row, el('div', { className: 'fixpair' }, boxes.map(({ figure }) => figure)), el('div', { className: 'fixfoot' }, ask('move-burp', 'burp', 'The burp after a feast')));
  const size = new ResizeObserver(all => { for (const { target } of all) { const b = target.getBoundingClientRect(); target.width = Math.round(b.width * devicePixelRatio); target.height = Math.round(b.height * devicePixelRatio); } render(); });
  main.append(root); fill(); open(); for (const { canvas } of boxes) size.observe(canvas);
  const step = () => { if (++frame === BURP && loud) { noise.currentTime = 0; noise.play().catch(() => {}); } if (frame > FEAST.frames + HELD) { if (calm.matches) waiting = true; else frame = START; } render(); };
  let last = 0; const loop = now => { if (!root.isConnected) { size.disconnect(); noise.pause(); return; } if (!document.hidden && !waiting && now - last >= (how.slow ? 250 : 1000 / 12) - 4) { last = now; step(); } requestAnimationFrame(loop); }; requestAnimationFrame(loop);
  window.burping = { at: n => { waiting = true; frame = n; render(); }, pick: id => { who = EATERS.find(([each]) => each === id); fill(); open(); } };
};
