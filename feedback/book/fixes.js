// Each fix, before and after, side by side and in step. Before: pold/. After: prototype5/.
import { born, purebred, ways } from '../game/src/rules/creature.ts';
import { secret } from '../game/src/rules/secrets.ts';
import { species } from '../game/src/rules/species.ts';
import { poseFor } from '../game/src/ui/motion.ts';
import { atFull, lengthOf, motionOf } from '../game/src/ui/motions.ts';
import * as WAS from '../ptoday/beast.js';
import * as WASMIX from '../ptoday/hybrid.js';
import { maim as wasMaim } from '../ptoday/gore.js';
import * as OLD from '../pold/beast.js';
import * as OLDMIX from '../pold/hybrid.js';
import { dress as oldDress } from '../pold/looks.js';
import { maim as oldMaim } from '../pold/gore.js';
import * as NEW from '../prototype5/beast.js';
import * as NEWMIX from '../prototype5/hybrid.js';
import { dress } from '../prototype5/looks.js';
import { maim } from '../prototype5/gore.js';
import { keep, kept } from './kept.js';
import { ask } from './notes.js';
import { how } from './stage.ts';

const SETS_AFTER = { ...NEW, ...NEWMIX, dress, maim };
const SETS = [['Before', { ...OLD, ...OLDMIX, dress: oldDress, maim: oldMaim }], ['After', SETS_AFTER]], TODAY = [['Today', { ...WAS, ...WASMIX, dress: oldDress, maim: wasMaim }], ['Fixed', SETS_AFTER]], PARTS = ['head', 'body', 'legs', 'tail'];
const title = text => text.charAt(0).toUpperCase() + text.slice(1), nice = id => title(species(id).name);
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids.flat()); return e; };
const STAND = ['stand', 'Standing', null], of = (id, name) => [name, title(name), name];
const own = id => { const c = born(purebred(id)), { special } = species(id), seen = new Set(), all = [['leg', motionOf(c, 'leg')], ['body', motionOf(c, 'body')], ...(special.kind === 'move' ? [['special', atFull(motionOf(c, 'special'))]] : [])]; return all.filter(([, m]) => !seen.has(m) && seen.add(m)).map(([k, m]) => [k, k === 'leg' ? 'Kick' : k === 'body' ? 'Body slam' : title(special.move.name), m]); };
const parts = (head, body, legs, tail) => [head, body, legs, tail].join('.');
const NARROW = { [parts('cheetah', 'cheetah', 'elephant', 'elephant')]: 'Cheetah, elephant legs', [parts('horse', 'horse', 'megatherium', 'megatherium')]: 'Horse, giant sloth legs', [parts('sable', 'sable', 'hippo', 'hippo')]: 'Sable, hippo legs' };
const LABELS = { ...NARROW, 'megatherium~legs': 'Broken leg', [parts('polarbear', 'polarbear', 'megatherium', 'megatherium')]: 'Polar bear, giant sloth legs' };
const TAILLESS = ['porcupine', 'wombat', 'gorilla', 'gigantopithecus', 'capybara'];
const STINKS = ways(...secret('stink').pair).filter((_, i) => i % 2 === 0).map(g => [parts(g.head, g.body, g.legs, g.tail), `${title(species(g.head).name)} head, ${species(g.body).name} body, ${species(g.legs).name} legs, ${species(g.tail).name} tail`]);

const PAGES = {
  necks: { name: 'Necks', first: ['bull', 'moose', 'bison', 'horse', 'camel', 'giraffe', 'irishelk', 'elephant'], start: 'growl', moves: id => [STAND, ...['growl', 'guard', 'howl', 'roar'].map(m => of(id, m)), ...own(id)] },
  claws: { name: 'Sloth’s claws', sets: TODAY, first: ['megatherium', 'megatherium~legs', parts('horse', 'horse', 'megatherium', 'megatherium'), parts('polarbear', 'polarbear', 'megatherium', 'megatherium')], start: 'stand', moves: () => [STAND, of('', 'growl'), of('', 'guard'), ['leg', 'Claw', 'maul'], ['special', 'Giant claws', 'cleaved']] },
  tails: { name: 'Broken tails', first: ['megatherium', 'cougar'], rest: id => !TAILLESS.includes(id), start: 'stand', broken: 'tail', moves: id => [STAND, of(id, 'growl')] },
  legs: { name: 'Broken legs', first: ['grizzly', 'megatherium', 'polarbear', 'hippo', 'rhino', 'elephant', 'mammoth', 'bison', 'gorilla', 'gigantopithecus', 'opossum', ...Object.keys(NARROW)], rest: () => true, start: 'stand', broken: 'legs', moves: id => [STAND, of(id, 'growl')] },
  faces: { name: 'Faces', first: ['megatherium', 'pig', 'mammoth', 'bison', 'muskox', 'hippo', 'porcupine', 'wombat'], start: 'stand', close: true, moves: id => [STAND, of(id, 'growl')] },
  stinkbomb: { name: 'Stink bomb', first: [], builds: STINKS, start: 'stand', look: 'stink', moves: id => [STAND, of(id, 'growl'), of(id, 'guard')] },
};
const labelOf = id => LABELS[id] ?? nice(id);
const geneOf = (E, page, all) => {
  const [id, broken = page.broken] = all.split('~'), four = id.split('.'), [head, body, legs, tail] = four.length > 1 ? four : [id, id, id, id], plain = E.hybrid({ head, body, legs, tail }, page.look ? 0 : E.MIXED), looked = page.look ? E.dress(plain, page.look) : plain;
  return broken ? E.maim(looked, [broken]) : looked;
};
// The room one picture takes, from the point it stands on.
const extent = (E, px, into, up) => { const { W, H } = E, dots = new Uint32Array(px.buffer, px.byteOffset, W * H); for (let i = 0; i < dots.length; i++) if (dots[i]) { const x = i % W - E.GX, y = (i - i % W) / W - E.GY - up; if (x < into[0]) into[0] = x; if (y < into[1]) into[1] = y; if (x > into[2]) into[2] = x; if (y > into[3]) into[3] = y; } };
const at = (motion, t, tick) => poseFor(motion === null ? { kind: 'waiting' } : { kind: 'acting', motion, t }, 1, tick, 0);
const points = ({ E, gene }, stance) => { const p = E.pointsOf(gene, stance), all = ['nape', 'skull', 'lip', 'low', 'rump', 'chest', 'shoulder', 'paw'].map(k => p[k]).filter(Boolean), X = all.map(v => v[0]), Y = all.map(v => -v[1]); return [Math.min(...X), Math.min(...Y), Math.max(...X), Math.min(0, Math.max(...Y))]; };
const head = (E, gene) => { const p = E.pointsOf(gene, {}), k = gene.size || 1; return [p.lip[0] - 52 * k, -p.skull[1] - 22 * k, p.lip[0] + 10 * k, -p.skull[1] + 32 * k]; };

export const PAGE_IDS = Object.keys(PAGES);
export const fixes = (main, key, everyone) => {
  const page = PAGES[key], saved = kept.fixes?.[key] ?? {}, choices = page.builds?.map(([id]) => id) ?? page.first, all = [...choices, ...(page.rest ? everyone.filter(id => page.rest(id) && !choices.includes(id)) : [])];
  let id = all.includes(saved.id) ? saved.id : choices[0], move = saved.move ?? page.start, motion = null, t = 0, tick = 0, pause = 0, room = [0, 0, 1, 1], stages = [];
  const calm = matchMedia('(prefers-reduced-motion: reduce)'), save = () => keep({ fixes: { ...kept.fixes, [key]: { id, move } } });
  const stage = name => { const canvas = el('canvas'); canvas.setAttribute('role', 'img'); return { canvas, figure: el('figure', {}, canvas, el('figcaption', { textContent: name })) }; };
  const shots = (page.sets ?? SETS).map(([name, E]) => ({ name, E, ...stage(name) })), model = page.close ? { name: 'The model: the wolf', E: SETS[1][1], ...stage('The model: the wolf') } : null;
  const picks = el('div', { className: 'fixrow' }), moves = el('div', { className: 'fixrow' });
  const slow = el('button', { textContent: 'Slow', onclick: () => { how.slow = !how.slow; slow.setAttribute('aria-pressed', how.slow); keep({ slow: how.slow }); } }); slow.setAttribute('aria-pressed', how.slow); slow.className = 'side';
  const paint = ({ E, canvas, gene, room }, stance) => {
    const g = canvas.getContext('2d'), { width, height } = canvas, [l, up, r, down] = room, fits = Math.min(width / (r - l + 9), height / (down - up + 9)), k = fits > 1 ? Math.floor(fits) : fits, part = paint.part ??= el('canvas'); // whole dots only
    part.width = E.W; part.height = E.H; part.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(E.draw(gene, stance)), E.W, E.H), 0, 0);
    g.imageSmoothingEnabled = false; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, width, height);
    const x0 = Math.round((width - (l + r) * k) / 2), ground = Math.round(page.close ? (height - (up + down) * k) / 2 : height - (height - (down - up) * k) * .4 - down * k);
    g.fillStyle = '#8ea590'; g.fillRect(0, ground, width, height); g.translate(x0, ground - Math.round(stance.rise ?? 0) * k); g.scale(stance.turned ? -k : k, k); g.drawImage(part, -E.GX, -E.GY);
  };
  const render = () => { for (const s of stages) if (s.canvas.width) paint(s, at(s === model ? null : motion, t, tick)); };
  const measure = () => { // The same room for both. Only the standing animal is drawn for it; how far a move takes it is read from its points.
    if (page.close) { for (const s of shots) s.room = head(s.E, s.gene); return; }
    const into = [0, 0, 0, 0], wider = ([l, up, r, down]) => { into[0] = Math.min(into[0], l); into[1] = Math.min(into[1], up); into[2] = Math.max(into[2], r); into[3] = Math.max(into[3], down); };
    for (const s of shots) {
      const rest = points(s, at(null, 0, 0)); if (!s.still) { s.still = [0, 0, 0, 0]; extent(s.E, s.E.draw(s.gene, at(null, 0, 0)), s.still, 0); } wider(s.still);
      for (let q = 0; motion !== null && q <= lengthOf(motion); q += 1) { const stance = at(motion, q, q), now = points(s, stance), [l, up, r, down] = s.still.map((v, i) => v + now[i] - rest[i]), lift = stance.rise; wider(stance.turned ? [-r, up - lift, -l, down] : [l, up - lift, r, down]); }
    }
    for (const s of shots) s.room = into;
  };
  const people = () => { for (const s of shots) { s.gene = geneOf(s.E, page, id); s.still = null; s.canvas.setAttribute('aria-label', `${page.builds ? page.name : labelOf(id)}, ${s.name}`); } };
  const start = () => { t = 0; pause = 0; const found = page.moves(id).find(([k]) => k === move) ?? page.moves(id)[0]; move = found[0]; motion = found[2]; measure(); };
  const list = () => {
    const chip = (text, on, onclick, more = {}) => { const b = el('button', { textContent: text, onclick, ...more }); b.setAttribute('aria-pressed', on); return b; };
    if (page.builds || page.first.length > 1 || page.rest) picks.replaceChildren(...(page.builds ? [] : page.first.map(each => chip(labelOf(each), each === id, () => choose(each)))));
    if (page.rest || page.builds) { const others = page.builds ?? everyone.filter(each => all.includes(each) && !page.first.includes(each)).map(each => [each, nice(each)]).sort((a, b) => a[1].localeCompare(b[1])), s = el('select', { onchange: () => s.value && choose(s.value) }, page.builds ? [] : el('option', { value: '', textContent: 'Another animal' }), others.map(([value, textContent]) => el('option', { value, textContent, selected: value === id }))); s.id = 'another'; s.setAttribute('aria-label', page.builds ? 'Which parts' : 'Another animal'); picks.append(s); }
    moves.replaceChildren(...page.moves(id).map(([k, text]) => chip(text, k === move, () => { move = k; start(); save(); list(); again(); })), slow);
  };
  const again = () => { if (calm.matches && motion !== null) once = true; render(); };
  const choose = next => { const spot = document.activeElement, words = spot?.textContent, picked = spot?.id === 'another'; id = next; people(); start(); save(); list(); again(); if (picked) document.getElementById('another')?.focus(); else [...picks.children].find(b => b.textContent === words)?.focus(); };
  let once = false;
  people(); start(); list(); stages = model ? [...shots, model] : shots;
  if (model) { model.gene = model.E.BEASTS.wolf; model.room = head(model.E, model.gene); model.canvas.setAttribute('aria-label', model.name); }
  const tabs = el('div', { className: 'fixtabs', role: 'navigation' }, PAGE_IDS.map(each => { const a = el('a', { href: `#fix-${each}`, textContent: PAGES[each].name }); if (each === key) a.setAttribute('aria-current', 'page'); return a; })); tabs.setAttribute('aria-label', 'Fixes');
  const root = el('section', { className: `fix${model ? ' withmodel' : ''}${page.first.length > 12 ? ' tworows' : ''}` }, tabs, picks, el('div', { className: 'fixpair' }, stages.map(s => s.figure)), el('div', { className: 'fixfoot' }, moves, ask(`fix-${key}`, 'fixes', page.name)));
  main.append(root);
  const size = new ResizeObserver(all => { for (const { target } of all) { const r = target.getBoundingClientRect(); target.width = Math.round(r.width * devicePixelRatio); target.height = Math.round(r.height * devicePixelRatio); } render(); }); for (const s of stages) size.observe(s.canvas);
  const frame = () => { tick += 1; if (motion !== null) { if (t < lengthOf(motion)) t += 1; else if (++pause === 6) { pause = 0; if (calm.matches) once = false; else t = 0; } } render(); };
  let last = 0; const loop = now => { if (!root.isConnected) { size.disconnect(); return; } if (!document.hidden && (!calm.matches || once) && now - last >= (how.slow ? 250 : 1000 / 12) - 4) { last = now; frame(); } requestAnimationFrame(loop); }; requestAnimationFrame(loop);
  window.fix = { all, choose, frame, moves: () => page.moves(id).map(([k]) => k), press: k => { move = k; start(); }, stages, at: () => t, long: () => (motion === null ? 0 : lengthOf(motion)) };
};
