// Turns the drawings into rows of dots, as r5/bake.js does. window.BAKED: { id: picture }, to be added to the pictures in game/src/ui/dots.json once they are picked.
import { ALL } from './plain.js';
const LETTERS = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ!#$%&()*+,-/:;<=>?@[]^_{|}~';
const pack = (id, c) => { const { data } = c.getContext('2d').getImageData(0, 0, c.width, c.height), colours = []; let dots = '', last = '', n = 0; const flush = () => { if (last) dots += last + (n > 1 ? n : ''); };
  for (let i = 0; i < data.length; i += 4) { let k = '.'; if (data[i + 3]) { if (data[i + 3] !== 255) throw new Error(`${id}: half see-through`); const h = `#${[0, 1, 2].map((q) => data[i + q].toString(16).padStart(2, '0')).join('')}`; let at = colours.indexOf(h); if (at < 0) at = colours.push(h) - 1; if (at >= LETTERS.length) throw new Error(`${id}: too many colours`); k = LETTERS[at]; } if (k === last) n++; else { flush(); last = k; n = 1; } } flush(); if (!colours.length) throw new Error(`${id}: empty`); return { w: c.width, h: c.height, colours, dots }; };
window.BAKED = JSON.stringify(Object.fromEntries(ALL.map(([id, c]) => [id, pack(id, c)])));
for (const [id, c] of ALL) { const f = document.createElement('figure'); f.append(c, id); document.body.append(f); }
document.body.dataset.ready = 1;
