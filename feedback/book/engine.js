// One drawing engine for both pixel sizes: where its Low differs from today's.
import * as BASE from '../prototype5/beast.js';
import * as MIX from '../prototype5/hybrid.js';
import { dress } from '../prototype5/looks.js';
import * as ONEBASE from '../one/fine/beast.js';
import * as ONEMIX from '../one/fine/hybrid.js';
import { dress as oneDress } from '../one/fine/looks.js';
import { ask } from './notes.js';
const OLD = { ...BASE, ...MIX, dress }, ONE = { ...ONEBASE, ...ONEMIX, dress: oneDress };
const make = (tag, text = '', more = {}) => Object.assign(document.createElement(tag), { textContent: text }, more), blank = (w, h) => make('canvas', '', { width: w, height: h }), put = (c, E, px, x, y) => c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(px), E.W, E.H), x, y);
// An animal too big for one drawing is put together from several, as the game does it.
const whole = (E, gene, [x, y, w, h]) => { const c = blank(w, h), g = c.getContext('2d'), part = blank(E.W, E.H); for (let row = 0; row * E.GY < h; row++) for (let shift = -Math.ceil((x + w) / E.W) * E.W; shift < E.W - x; shift += E.W) { put(part, E, E.draw(gene, { tick: 4, shift, drop: row * E.GY }), 0, 0); if (row) g.drawImage(part, 0, 0, E.W, E.GY, -E.GX - shift - x, h - (row + 1) * E.GY - y, E.W, E.GY); else g.drawImage(part, -E.GX - shift - x, h - E.GY - y); } return c; };
const pair = (el, name, shots) => { const p = make('div', '', { className: 'pair' }); el.append(p); for (const [title, c] of shots) { const f = make('figure'); c.setAttribute('role', 'img'); c.setAttribute('aria-label', `${name}, ${title}`); f.append(c, make('figcaption', title)); p.append(f); } };
export const engine = main => {
  const section = (tag, name, ...lines) => { const el = make('section', '', { className: tag === 'h2' ? '' : 'group' }); el.append(make(tag, name), ...lines.map(l => make('p', l))); main.append(el); return el; };
  const first = section('h2', 'One drawing engine', 'One engine would draw both pixel sizes, in place of two. Low looks the same and draws about three times faster.', 'With the engine the game has now, a giant with mutations is already too slow in Firefox, even in Low. A picture has 83 thousandths of a second to appear.'), table = make('table');
  table.innerHTML = '<tr><th scope="col">Two giants in Firefox, thousandths of a second</th><th scope="col">Now</th><th scope="col">One engine</th></tr><tr><td>Mammoth and giant sloth</td><td>82</td><td>23</td></tr><tr><td>The same two with spines and plates</td><td>111 to 117</td><td>37 to 42</td></tr>';
  first.append(table, make('p', '16,053 pictures in Low were compared. 12 differ, and only in the two ways below.'), make('p', 'Switch to the one engine?'), ask('engine--switch', 'one engine', 'Switch to the one engine', ['Yes', 'No']));
  const hog = E => { const h = E.dress(E.BEASTS.boar, 'hogzilla'); return { ...h, size: (h.size || 1) * 3.4 }; }, room = [-250, 0, 540, 310];
  pair(section('h3', 'A very big hogzilla', 'Eight of the twelve. Today’s engine leaves stray lines around it; the one engine does not.'), 'Hogzilla', [['Now', whole(OLD, hog(OLD), room)], ['One engine', whole(ONE, hog(ONE), room)]]);
  const crop = E => { const c = blank(61, 41); put(c, E, E.draw(E.hybrid({ head: 'grizzly', body: 'grizzly', legs: 'cheetah', tail: 'cheetah' }, E.MIXED), { tick: 4 }), -164, -199); return c; };
  pair(section('h3', 'One dot', 'The other four differ by a single dot each. This is part of a grizzly with cheetah legs, much enlarged; the dot is in the middle.'), 'Grizzly with cheetah legs', [['Now', crop(OLD)], ['One engine', crop(ONE)]]);
  const smoke = section('h3', 'Raise the smoke?', 'A separate choice. On animals bigger than a wolf, smoke and gas rise from too low down. The one engine can put them on the animal’s back.'), paints = [];
  for (const [name, id, look] of [['Ghost smoke on an elephant', 'elephant', 'ghost'], ['Stink on a moose', 'moose', 'stink']]) pair(smoke, name, [false, true].map(up => { const c = blank(280, 190), gene = ONE.dress(ONE.BEASTS[id], look); paints.push(t => { globalThis.raised = up; const px = ONE.draw(gene, { tick: t }); globalThis.raised = false; c.getContext('2d').clearRect(0, 0, 280, 190); put(c, ONE, px, 130 - ONE.GX, 180 - ONE.GY); }); return [up ? 'Raised' : 'Now', c]; }));
  smoke.append(ask('engine--smoke', 'one engine', 'Raise the smoke', ['Yes', 'No']));
  let t = 0; const paint = () => { for (const p of paints) p(t); }, calm = matchMedia('(prefers-reduced-motion: reduce)').matches; paint(); const beat = setInterval(() => { if (!smoke.isConnected) { clearInterval(beat); return; } if (document.hidden || calm) return; t += 1; paint(); }, 1000 / 12);
};
