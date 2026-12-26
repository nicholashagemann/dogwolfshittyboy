// The things that came back in many notes, one page each: today beside new, the same animal doing the same thing in step. One answer for the whole page.
import * as TODAY from '../t1/game/src/rules/creature.ts';
import { poseFor as poseToday } from '../t1/game/src/ui/motion.ts';
import { lengthOf as longToday, motionOf as todayOf } from '../t1/game/src/ui/motions.ts';
import { reactionTo as answerToday } from '../t1/game/src/ui/reaction.ts';
import * as E1 from '../t1/prototype5/beast.js';
import { maim as maim1 } from '../t1/prototype5/gore.js';
import { hybrid as cross1, MIXED as M1 } from '../t1/prototype5/hybrid.js';
import { dress as dress1 } from '../t1/prototype5/looks.js';
import { mutate as mutate1 } from '../t1/prototype5/mutations.js';
import * as NEXT from '../t2/game/src/rules/creature.ts';
import { poseFor as poseNew } from '../t2/game/src/ui/motion.ts';
import { lengthOf as longNew, motionOf as newOf } from '../t2/game/src/ui/motions.ts';
import { reactionTo as answerNew } from '../t2/game/src/ui/reaction.ts';
import * as E2 from '../t2/prototype5/beast.js';
import { maim as maim2 } from '../t2/prototype5/gore.js';
import { hybrid as cross2, MIXED as M2 } from '../t2/prototype5/hybrid.js';
import { dress as dress2 } from '../t2/prototype5/looks.js';
import { mutate as mutate2 } from '../t2/prototype5/mutations.js';
import { mutate as mutate3 } from '../t4/prototype5/mutations.js';
import * as E5 from '../t5/prototype5/beast.js';
import { maim as maim5 } from '../t5/prototype5/gore.js';
import { hybrid as cross5, MIXED as M5 } from '../t5/prototype5/hybrid.js';
import { dress as dress5 } from '../t5/prototype5/looks.js';
import { mutate as mutate5 } from '../t5/prototype5/mutations.js';
import { AREA_IDS, area, species, STARTERS } from '../t1/game/src/rules/species.ts';
import { keep, kept } from './kept.js';
import { ask } from './notes.js';
import { beforeLine, crossKey, SECOND, THIRD } from './things.js';
import { OFF } from './off.js';
import { how } from './stage.ts';

const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids.flat()); return e; };
const title = text => text.charAt(0).toUpperCase() + text.slice(1), nice = id => title(species(id).name);
const SIDES = [
  { name: 'Today', C: TODAY, pose: poseToday, motionOf: todayOf, lengthOf: longToday, answer: answerToday, E: E1, maim: maim1, cross: cross1, mixed: M1, dress: dress1, mutate: mutate1 },
  { name: 'New', C: NEXT, pose: poseNew, motionOf: newOf, lengthOf: longNew, answer: answerNew, E: E2, maim: maim2, cross: cross2, mixed: M2, dress: dress2, mutate: mutate2 },
];
const AGAIN = [{ ...SIDES[1], name: 'Last' }, { ...SIDES[1], mutate: mutate3 }]; // drawn again: the one judged last beside the newest
const NEWEST = { ...SIDES[1], E: E5, maim: maim5, cross: cross5, mixed: M5, dress: dress5, mutate: mutate5 }, LATER = [AGAIN[0], NEWEST]; // the drawings after his notes of 26 December
const EVERYONE = [...STARTERS, ...AREA_IDS.flatMap(id => [...area(id).prey, area(id).boss])];
// picks: the animals named in the notes first, then some others. plays: what they do, in turn.
export const PAGES = {
  faces: { name: 'Faces', picks: ['tiger', 'lynx', 'wolf', 'wombat', 'grizzly', 'lion', 'horse', 'rhino'], plays: ['call'], close: true },
  markings: { name: 'Markings', picks: ['tiger', 'lynx', 'hyena', 'cheetah', 'zebra', 'giraffe', 'gorilla'], plays: ['bite', 'leg', 'body'] },
  hooves: { name: 'Hooves', picks: ['bull', 'horse', 'goat', 'moose', 'zebra', 'bison', 'pig'], plays: ['leg'] },
  necks: { name: 'Necks', picks: ['boar', 'bull', 'moose', 'horse', 'buffalo', 'camel', 'polarbear'], plays: ['bite', 'call'] },
  guard: { name: 'Guard', picks: ['porcupine', 'boar', 'wolf', 'grizzly', 'horse', 'hare', 'lion'], plays: ['guarded'] },
  hurt: { name: 'Getting hurt', picks: ['dog', 'cat', 'wolf', 'capybara', 'horse', 'grizzly', 'elephant'], plays: ['hurt'] },
  legs: { name: 'Broken leg', picks: ['opossum', 'grizzly', 'dog', 'horse', 'rhino', 'lion', 'giraffe'], plays: ['call', 'bite'], broken: true },
  stuck: { name: 'Teeth, ears, tails', picks: ['smilodon', 'boar', 'anteater', 'wombat', 'elephant', 'goat', 'mammoth'], plays: ['bite', 'call'] },
  idle: { name: 'Standing still', picks: ['mammoth', 'elephant', 'bison', 'muskox', 'camel', 'megatherium', 'mammothbison', 'wolfmammoth', 'fortress'], plays: ['hold-special', 'wait', 'tired', 'hold-bite', 'hold-body'], only: true },
  feet: { name: 'Giant sloth’s feet', picks: ['megatherium', 'reaper'], plays: ['special', 'leg', 'call', 'hurt'], only: true, sides: LATER, key: 'newest2-megatherium' },
  ears: { name: 'Elephant and mammoth ears', picks: ['elephant', 'mammoth', 'juggernaut', 'elewolf', 'mammothlion'], plays: ['call', 'bite', 'guarded', 'hurt', 'special'], close: true, wider: 1.45, only: true },
  saw: { name: 'Saw teeth', picks: ['dog', 'wolf', 'grizzly', 'horse', 'hippo', 'giraffe', 'gorilla', 'elephant'], plays: ['bite', 'call', 'hurt'], close: true, mutation: 'saw', sides: AGAIN, key: 'pattern-saw-2' }, // a mutation: on every animal and on the special crosses
  crosses: { name: 'Special crosses', picks: SECOND, plays: ['special', 'bite', 'leg', 'call', 'guarded', 'hurt'], each: 'redrawn' },
};
// look: head, body, legs and tail; what stands in the game today when there are more versions of it
const CROSSES = {
  ego: ['Big ego', 'cat.lion.lion.cat'], fortress: ['Fortress', 'armadillo.mammoth.mammoth.armadillo'], blur: ['Blur', 'hare.cheetah.cheetah.hare'],
  minotaur: ['Minotaur', 'bull.gigantopithecus.gigantopithecus.bull'], evergreen: ['Evergreen', 'irishelk.moose.moose.irishelk'], bone: ['Bone eater', 'daeodon.hyena.hyena.daeodon'], awakening: ['Rude awakening', 'grizzly.buffalo.buffalo.grizzly'], zen: ['Zen', 'capybara.camel.camel.capybara'],
  unbreakable: ['Unbreakable', 'honeybadger.honeybadger.wombat.wombat'], phantom: ['Phantom stripes', 'tiger.zebra.zebra.tiger'], juggernaut: ['Juggernaut', 'elephant.elephant.rhino.rhino'], stampede: ['Stampede', 'bison.bison.boar.boar'], hogzilla: ['Hogzilla', 'pig.polarbear.polarbear.pig'],
  ninetails: ['Nine tails', 'arcticfox.arcticfox.spidermonkey.spidermonkey'], highhorse: ['High horse', 'horse.giraffe.giraffe.horse'], loudmouth: ['Loudmouth', 'gorilla.hippo.hippo.gorilla'], dogwolf: ['Dogwolf', 'dog.wolf.dog.wolf'], stink: ['Stink bomb', 'skunk.porcupine.porcupine.skunk'], undying: ['Undying', 'opossum.wolverine.wolverine.opossum'], reaper: ['Reaper', 'anteater.megatherium.megatherium.anteater'], devil: ['Devil horns', 'goat.goat.sable.sable'], headbanger: ['Headbanger', 'bighorn.bighorn.muskox.muskox'],
  eyes: ['Dead eye', 'lynx.lynx.cougar.cougar'], ghost: ['Ghost saber', 'smilodon.snowleopard.smilodon.snowleopard'],
};
const MIXES = { elewolf: ['Elephant head, wolf', 'elephant.wolf.wolf.wolf'], mammothlion: ['Mammoth head, lion', 'mammoth.lion.lion.lion'], mammothbison: ['Mammoth head, bison', 'mammoth.bison.bison.bison'], wolfmammoth: ['Wolf head, mammoth', 'wolf.mammoth.mammoth.wolf'] }; // plain crosses, for a head on another body
const LEGS = { loudmouth: 'gorilla' }; // new legs, so a new leg attack
const HELD = 12, REST = 8, GROUND = '#8ea590';
const inside = stance => ({ ...stance, off: Math.max(-24, Math.min(24, stance.off * .35)), rise: Math.min(60, stance.rise ?? 0) }); // it stays in the picture

export const patterns = (main, hash) => {
  const [asked, who] = (hash ?? '').split('-');
  const key = asked in PAGES ? asked : kept.pattern in PAGES ? kept.pattern : 'faces', page = PAGES[key]; keep({ pattern: key });
  const names = page.each ? Object.fromEntries(Object.entries(CROSSES).filter(([id]) => !page.picks || page.picks.includes(id)).map(([id, [name]]) => [id, name])) : Object.fromEntries([...EVERYONE.map(id => [id, nice(id)]), ...(page.mutation || page.only ? Object.entries({ ...CROSSES, ...MIXES }).map(([id, [name]]) => [id, name]) : [])].filter(([id]) => !page.only || page.picks.includes(id))), picks = page.picks ?? Object.keys(CROSSES), off = page.each ? [] : OFF[key] ?? []; // the remarks on the crosses were about the drawings before these
  const calm = matchMedia('(prefers-reduced-motion: reduce)'), part = document.createElement('canvas'), chosen = `pattern-${key}`;
  let broken = Boolean(page.broken), id = names[who] ? who : names[kept[chosen]] ? kept[chosen] : picks[0], cells = [], turn = 0, t = 0, tick = 0, room = [0, 0, 1, 1], still = calm.matches;
  const tabs = el('div', { className: 'fixtabs', role: 'navigation' }, Object.entries(PAGES).map(([each, { name }]) => { const a = el('a', { href: `#patterns-${each}`, textContent: name }); if (each === key) a.setAttribute('aria-current', 'page'); return a; })); tabs.setAttribute('aria-label', 'Patterns'); tabs.hidden = true; // one thing at a time: each is opened from the To judge page
  const row = el('div', { className: 'fixrow' }), pair = el('div', { className: 'fixpair' }), foot = el('div', { className: 'fixfoot' }), left = el('div', { className: 'stilloff' });

  const cellOf = side => {
    const { C, E, name } = side, look = id in CROSSES ? (name === 'Today' ? CROSSES[id][2] ?? id : id) : null, mixed = Boolean(look) || id in MIXES, [head, body, legs, tail] = mixed ? (CROSSES[id] ?? MIXES[id])[1].split('.') : [id, id, id, id];
    const plain = side.cross({ head, body, legs, tail }, look ? 0 : side.mixed), whole = look ? side.dress(plain, look) : plain, worn = page.mutation ? side.mutate(whole, [page.mutation]) : whole, gene = broken ? side.maim(worn, ['legs']) : worn;
    const own = C.born(mixed ? { ...C.purebred(body), head, body, legs: (name === 'New' && LEGS[look]) || legs, tail, bite: head, call: head } : C.purebred(id)), canvas = el('canvas'); canvas.setAttribute('role', 'img'); canvas.setAttribute('aria-label', `${names[id]}, ${name.toLowerCase()}`);
    const plays = page.plays.map(kind => {
      if (kind === 'guarded' || kind === 'hurt') { // what the game itself makes of a blow, from its first frame on
        const { keys, kind: doing } = side.answer({ kind: 'move', by: 'you', id: 'bite', move: C.moveOf(own, 'bite'), aim: 'body', result: kind === 'hurt' ? 'hit' : 'guarded', critical: false, full: false, damage: kind === 'hurt' ? .3 : 0 }, 'bite', gene), first = keys[0][0];
        return { long: keys.at(-1)[0] - first, at: n => ({ kind: doing, keys, t: first + n }) };
      }
      if (kind === 'wait' || kind === 'tired') return { long: 26, hp: kind === 'tired' ? .2 : 1, at: () => ({ kind: 'waiting' }) };
      const hold = kind.startsWith('hold-'); if (hold) kind = kind.slice(5); // between two turns an animal stands in the first pose of what it will do next
      let motion; try { motion = side.motionOf(own, kind); } catch { motion = side.motionOf(own, 'bite'); }
      if (hold) { const doing = { kind: 'threatening', motion }; return { long: 22, threat: doing, at: () => doing }; }
      return { long: side.lengthOf(motion), threat: { kind: 'threatening', motion }, at: n => ({ kind: 'acting', motion, t: n }) };
    });
    return { ...side, gene, canvas, plays, figure: el('figure', {}, canvas, el('figcaption', { textContent: name })) };
  };
  const stanceOf = (cell, play, at) => { const { long, threat, at: acting } = play; return inside(cell.pose(at < HELD ? threat ?? { kind: 'waiting' } : at < HELD + long ? acting(at - HELD) : { kind: 'waiting' }, play.hp ?? 1, tick, 0)); };
  const seen = (E, px, into, up, aside) => { new Uint32Array(px.buffer, px.byteOffset, E.W * E.H).forEach((dot, i) => { if (!dot) return; const y = (i - i % E.W) / E.W - E.GY - up, x = i % E.W - E.GX + aside; into[0] = Math.min(into[0], x); into[1] = Math.min(into[1], y); into[2] = Math.max(into[2], x); into[3] = Math.max(into[3], y); }); };
  const measure = () => { // one room for both, so they stay the same size
    if (page.close) { const { E, gene } = cells[1], out = {}; E.draw(gene, { out }); const [x, y] = out.head, s = 30 * (gene.size || 1) * E.FINE * (page.wider ?? 1); room = [x - E.GX - s * 1.15, y - E.GY - s * .75, x - E.GX + s * 1.5, y - E.GY + s * 1.15]; return; }
    const into = [0, 0, 0, 0]; for (const cell of cells) for (const play of cell.plays) for (const at of [0, HELD + Math.round(play.long * .35), HELD + Math.round(play.long * .6)]) { const stance = stanceOf(cell, play, at); seen(cell.E, cell.E.draw(cell.gene, stance), into, stance.rise, stance.off); } room = into;
  };
  const paint = cell => {
    const { canvas, E, gene, plays } = cell, { width, height } = canvas; if (!width) return;
    const stance = still && !broken ? stanceOf(cell, plays[turn % plays.length], HELD + Math.round(plays[turn % plays.length].long / 2)) : stanceOf(cell, plays[turn % plays.length], t), g = canvas.getContext('2d'), [l, up, r, down] = room, fits = Math.min(width / (r - l + 8), (height - 8) / (down - up + 14)), k = fits > 1 ? Math.floor(fits) : fits;
    part.width = E.W; part.height = E.H; part.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(E.draw(gene, stance)), E.W, E.H), 0, 0);
    g.imageSmoothingEnabled = false; g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = GROUND; g.fillRect(0, 0, width, height);
    const ground = page.close ? Math.round(height / 2 - (up + down) / 2 * k) : Math.round(height - (down + 7) * k);
    g.translate(Math.round((width - (l + r) * k) / 2 + stance.off * k * (page.close ? .4 : 1)), ground - Math.round(stance.rise) * k); g.scale(stance.turned ? -k : k, k); g.drawImage(part, -E.GX, -E.GY);
  };
  const render = () => { for (const cell of cells) paint(cell); };
  const size = new ResizeObserver(all => { for (const { target } of all) { const r = target.getBoundingClientRect(); target.width = Math.round(r.width * devicePixelRatio); target.height = Math.round(r.height * devicePixelRatio); } render(); });
  const choose = (next, focus) => { id = next; keep({ [chosen]: id }); open(); if (focus) (row.querySelector(`[data-id="${id}"]`) ?? row.querySelector('select')).focus(); };
  const slow = el('button', { textContent: 'Slow', className: 'side', onclick: () => { how.slow = !how.slow; slow.setAttribute('aria-pressed', how.slow); keep({ slow: how.slow }); } }); slow.setAttribute('aria-pressed', how.slow);
  const leg = el('button', { textContent: 'Broken leg', className: 'side', onclick: () => { broken = !broken; leg.setAttribute('aria-pressed', broken); open(); leg.focus(); } }); leg.setAttribute('aria-pressed', broken);
  const open = () => {
    size.disconnect(); cells = (page.sides ?? (page.each ? (THIRD.includes(id) ? LATER : [SIDES[0], NEWEST]) : SIDES)).map(cellOf); turn = 0; t = 0; pair.replaceChildren(...cells.map(cell => cell.figure)); measure(); for (const { canvas } of cells) size.observe(canvas);
    const others = page.each ? [] : Object.keys(names).filter(each => !picks.includes(each)), more = el('select', { onchange: () => more.value && choose(more.value, true) }, el('option', { value: '', textContent: 'Another animal' }), others.map(each => el('option', { value: each, textContent: names[each], selected: each === id }))); more.setAttribute('aria-label', 'Another animal');
    row.replaceChildren(...picks.map(each => { const b = el('button', { textContent: names[each], onclick: () => choose(each, true) }); b.dataset.id = each; b.setAttribute('aria-pressed', each === id); return b; }), ...(others.length ? [more] : []), ...(page.each ? [leg] : []), slow);
    { const base = page.key ?? `pattern-${key}`, asked = page.each ? crossKey(id) : `${base}--${id}`; foot.replaceChildren(ask(asked, 'patterns', page.each ? names[id] : `${page.name}: ${names[id]}`), beforeLine(page.each ? asked : base)); } // one answer for each animal shown
    left.replaceChildren(...(off.length ? [el('h3', { textContent: 'Not right yet' }), el('ul', {}, off.map(([who, what]) => { const b = el('button', { textContent: names[who], onclick: () => { choose(who, false); root.scrollIntoView({ block: 'start' }); } }); if (who === id) b.setAttribute('aria-current', 'true'); return el('li', {}, b, ` ${what}`); }))] : []));
  };
  main.className = 'wide'; const root = el('section', { className: `fix patterned${page.each ? ' tworows' : ''}` }, tabs, row, pair, foot, left); main.append(root); open();
  const frame = () => { tick++; t++; const play = Math.max(...cells.map(({ plays }) => plays[turn % plays.length].long)); if (t >= HELD + play + REST) { t = 0; turn++; } render(); };
  let last = 0; const loop = now => { if (!root.isConnected) { size.disconnect(); return; } if (!document.hidden && !still && now - last >= (how.slow ? 250 : 1000 / 12) - 4) { last = now; frame(); } requestAnimationFrame(loop); }; requestAnimationFrame(loop);
  window.patterning = { pages: Object.keys(PAGES), picks, all: Object.keys(names), choose, frame, seek: (at, which = 0) => { still = false; t = at; turn = which; render(); }, hold: () => { still = true; } };
};
