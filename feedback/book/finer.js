// Low beside Higher. The second engine is only loaded when this tab is opened.
import * as LOW from '../prototype5/beast.js';
import * as HIGH from '../finer/fine/beast.js';
import { ask } from './notes.js';
const LIST = [['Longhorn', 'bull', true], ['Elephant', 'elephant'], ['Cat', 'cat'], ['Skunk', 'skunk'], ['Tiger', 'tiger'], ['Grizzly', 'grizzly'], ['Bison', 'bison'], ['Gorilla', 'gorilla'], ['Arctic fox', 'arcticfox'], ['Wolf', 'wolf']];
const make = (tag, text = '', more = {}) => Object.assign(document.createElement(tag), { textContent: text }, more);
const LOOP = 42, pose = t => ({ tick: t, dy: Math.sin(t / 21 * 2 * Math.PI) * .8, tail: Math.sin(t / 42 * 2 * Math.PI) * .25, blink: t > 39, jaw: t > 26 && t < 36 ? .3 : 0 });
const extent = id => { const px = LOW.draw(LOW.BEASTS[id], pose(0)); let l = LOW.W, r = 0, t = LOW.H; for (let i = 3; i < px.length; i += 4) if (px[i]) { const x = (i >> 2) % LOW.W; l = Math.min(l, x); r = Math.max(r, x); t = Math.min(t, (i >> 2) / LOW.W | 0); } return [l - 8, t - 6, r - l + 17, LOW.GY - t + 10]; };
export const finer = main => {
  const live = [], seen = new IntersectionObserver(all => { for (const { target, isIntersecting } of all) { const one = live.find(l => l.c === target); one.on = isIntersecting; if (isIntersecting) one.paint(t); } }, { rootMargin: '200px' }); let t = 0;
  const top = make('section'); top.append(make('h2', 'Finer pixels'), make('p', 'Low stays the normal setting. Higher has dots half the size, and real fur.'), make('p', 'Should every animal get this?'), ask('finer--all', 'finer pixels', 'Every animal in Higher', ['Yes', 'No'])); main.append(top);
  for (const [name, id, short] of LIST) {
    const el = make('section', '', { className: 'group' }), row = make('div', '', { className: `pair${short ? ' three' : ''}` }), room = extent(id); el.append(make('h3', name), row); main.append(el);
    for (const [title, E, more] of [['Low', LOW], ['Higher', HIGH], ...(short ? [['Higher, short hair', HIGH, { shortHair: 45 }]] : [])]) {
      const f = make('figure'), F = E.W / LOW.W, [x, y, w, h] = room.map(v => v * F), c = make('canvas', '', { width: w, height: h }), gene = { ...E.BEASTS[id], ...more }, frames = [], g = c.getContext('2d'); c.setAttribute('role', 'img'); c.setAttribute('aria-label', `${name}, ${title}`);
      f.append(c, make('figcaption', title)); row.append(f); live.push({ c, on: false, paint: at => { frames[at] ??= new ImageData(new Uint8ClampedArray(E.draw(gene, pose(at))), E.W, E.H); g.clearRect(0, 0, w, h); g.putImageData(frames[at], -x, -y); } }); seen.observe(c);
    }
    el.append(short ? ask(`finer--${id}`, 'finer pixels', name, ['Low', 'Higher', 'Short hair']) : ask(`finer--${id}`, 'finer pixels', name));
  }
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, beat = setInterval(() => { if (!top.isConnected) { clearInterval(beat); seen.disconnect(); return; } if (document.hidden || calm) return; t = (t + 1) % LOOP; for (const l of live) if (l.on) l.paint(t); }, 1000 / 12);
};
