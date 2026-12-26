// The arenas of the bosses, each in its own area, in both rounds.
import { draw, geneOf, SHEET } from '../t2/game-make/src/art/animal.ts';
import { deltaArena, tundraArena } from '../t2/game-make/src/places/arena.ts';
import { deltaArena as lastDelta } from '../t2/game-make/src/places/arena-last.ts';
import { paintPlace } from '../t2/game-make/src/places/places.ts';
import { Plot } from '../t2/game-make/src/places/plot.ts';
import { born, purebred } from '../t2/game-make/src/rules/creature.ts';
import { ask } from './notes.js';
const AT = { mammoth: { area: 'tundra', name: 'mammoth', make: tundraArena }, megatherium: { area: 'delta', name: 'giant sloth', make: deltaArena } };

const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids.flat()); return e; };
const VIEW = { left: 80, right: 560, top: 143, bottom: 413 }, W = 480, H = 270, made = {};
const canvasOf = (pixels, w, h) => { const c = el('canvas', { width: w, height: h }); c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(pixels), w, h), 0, 0); return c; };
const place = s => { const key = s.old ? `old ${s.boss} ${s.round}` : `${s.boss} ${s.round} ${s.last}`; return (made[key] ??= (() => { if (s.old) return canvasOf(paintPlace(`${s.round} ${AT[s.boss].area}`, VIEW).pixels, W, H); const plot = new Plot(VIEW); let seed = 7; (s.last && s.boss === 'megatherium' ? lastDelta : AT[s.boss].make)(s.round)(plot, () => (seed = (seed * 16807) % 2147483647) / 2147483647); return canvasOf(plot.pixels, W, H); })()); };
export const arena = main => {
  main.className = 'wide'; const s = { boss: 'megatherium', round: 'wild', fight: true, old: false, last: false, tick: 0 }, calm = matchMedia('(prefers-reduced-motion: reduce)'), genes = Object.fromEntries(['wolf', 'mammoth', 'megatherium'].map(id => [id, geneOf(born(purebred(id)))]));
  const canvas = el('canvas', { width: W, height: H }); canvas.setAttribute('role', 'img'); const stage = el('div', { className: 'labstage' }, canvas), row = el('div', { className: 'fixrow' });
  const render = () => { const g = canvas.getContext('2d'); g.drawImage(place(s), 0, 0); if (s.fight) for (const [id, x, flip] of [['wolf', 110, false], [s.boss, 370, true]]) { const pic = canvasOf(draw(genes[id], { tick: s.tick }), SHEET.w, SHEET.h); g.save(); g.translate(x, 214); if (flip) g.scale(-1, 1); g.drawImage(pic, -SHEET.x, -SHEET.y); g.restore(); } canvas.setAttribute('aria-label', `${s.old ? `The normal ${AT[s.boss].area}` : `The arena of the ${AT[s.boss].name}`}, round ${s.round === 'wild' ? 'one' : 'two'}`); };
  const button = (label, on, press) => { const b = el('button', { textContent: label, onclick: () => { press(); all.forEach(f => f()); render(); } }), mark = () => b.setAttribute('aria-pressed', on()); mark(); all.push(mark); return b; }, all = [];
  row.append(button('Mammoth, tundra', () => s.boss === 'mammoth', () => { s.boss = 'mammoth'; }), button('Giant sloth, delta', () => s.boss === 'megatherium', () => { s.boss = 'megatherium'; }), button('Last drawing', () => s.last, () => { s.last = !s.last; s.old = false; }), button('The area today', () => s.old, () => { s.old = !s.old; s.last = false; }), button('Round two', () => s.round === 'mutated', () => { s.round = s.round === 'wild' ? 'mutated' : 'wild'; }), button('Animals', () => s.fight, () => { s.fight = !s.fight; }));
  row.className = 'demo'; const holder = el('div', { className: 'holder' }, stage), root = el('section', { className: 'fix labpage beside2' }, holder, el('div', { className: 'cards' }, el('section', {}, el('h3', { textContent: 'An arena for each boss' }), el('p', { textContent: 'Each boss lives in its own area. The giant sloth has dug a burrow into the river bank of the delta. Round two is the mutated one. The claw marks now stay on the cliff, and the cave is empty.' }), row, ask('arena-delta-2', 'the giant sloth’s arena', 'Boss arena, delta'), ask('arena-tundra', 'the mammoth’s arena', 'Boss arena, tundra'))));
  main.append(root); const fit = () => { const wide = Math.min(holder.clientWidth, Math.max(260, innerHeight - 124) * W / H) || 300, full = innerWidth < 620 ? holder.clientWidth : wide; stage.style.width = `${full}px`; stage.style.aspectRatio = `${W}/${H}`; }; addEventListener('resize', fit); fit(); render();
  let last = 0; const loop = now => { if (!root.isConnected) { removeEventListener('resize', fit); return; } if (s.fight && !document.hidden && !calm.matches && now - last >= 1000 / 12 - 4) { last = now; s.tick++; render(); } requestAnimationFrame(loop); }; requestAnimationFrame(loop); window.arenas = s;
};
