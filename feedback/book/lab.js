// A working picture of the lab: two pods, a part from either parent, one ability. Drawn with the game's own buttons, letters and animals. Nothing of it is in the game yet.
import { draw, geneOf, reachOf, SHEET } from '../game-lab/src/art/animal.ts';
import { hash } from '../game-lab/src/places/plot.ts';
import { born, purebred } from '../game-lab/src/rules/creature.ts';
import { secret, secretBetween } from '../game-lab/src/rules/secrets.ts';
import { area, AREA_IDS, species, STARTERS } from '../game-lab/src/rules/species.ts';
import { CREAM, GOLD, INK, makeCanvas } from '../game-lab/src/ui/brush.ts';
import { DOT, pictureOf } from '../game-lab/src/ui/dots.ts';
import { originOf } from '../game-lab/src/ui/home.ts';
import { homeSkin, homeStrip } from '../game-lab/src/ui/homes.ts';
import { linesIn, Pen } from '../game-lab/src/ui/pen.ts';
import { paintHeader } from '../game-lab/src/ui/header.ts';
import { edgeOf, outline, paintPill, PICKED, SHUT, skin } from '../game-lab/src/ui/pill.ts';
import { paintChip } from '../game-lab/src/ui/controls.ts';
import { chip } from '../game-lab/src/ui/page.ts';
import { keep, kept } from './kept.js';
import { GLASS, hoseAt, LIQUID, roomOf } from './labroom.js';
import { ask } from './notes.js';

const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids.flat()); return e; };
const PARTS = ['head', 'body', 'legs', 'tail'], CARRIES = { head: ['attack', 'senses'], body: ['health', 'defense'], legs: ['speed'], tail: ['dodge'] }, CAP = 20, DARK = '#2b1d3f';
const title = text => text.charAt(0).toUpperCase() + text.slice(1);
// where everything is, on a wide screen and on a phone held upright
const WIDE = { id: 'wide', w: 480, h: 270, ground: 128, base: 19, shelf: [150, 62], mid: { x: 240, top: 33, floor: 136, half: 78, sag: 10 }, pods: { a: { x: 66, top: 30, foot: 134 }, b: { x: 414, top: 30, foot: 134 } },
  sign: 137, row: i => ({ a: [6, 159 + i * 17, 194, 16], mid: [203, 159 + i * 17, 74, 15], b: [280, 159 + i * 17, 194, 16] }), gift: { a: [6, 228, 194, 27], mid: [203, 229, 74, 25], b: [280, 228, 194, 27] }, go: [186, 139, 108, 18], back: [6, 256, 50, 13], words: [240, 257], list: { x: 8, y: 158, cols: 5, rows: 4, w: 91, h: 17, step: 18 } };
const TALL = { id: 'tall', w: 270, h: 560, ground: 268, base: 24, mid: { x: 135, top: 172, floor: 282, half: 84, sag: -6 }, pods: { a: { x: 68, top: 30, foot: 134 }, b: { x: 202, top: 30, foot: 134 } },
  sign: 138, row: i => ({ a: [5, 296 + i * 33, 100, 31], mid: [107, 297 + i * 33, 56, 29], b: [165, 296 + i * 33, 100, 31] }), gift: { a: [5, 429, 129, 44], b: [136, 429, 129, 44] }, go: [60, 508, 150, 34], back: [5, 510, 50, 30], words: [135, 480], list: { x: 5, y: 296, cols: 2, rows: 5, w: 129, h: 31, step: 33 } };

const special = id => species(id).special, giftName = id => title(special(id).kind === 'move' ? special(id).move.name : special(id).name), needs = id => (special(id).kind === 'move' ? special(id).move.part : null);
const ANIMALS = [...STARTERS, ...AREA_IDS.flatMap(id => [...area(id).prey, area(id).boss])].toSorted((x, y) => species(x).name.localeCompare(species(y).name));
const HOMES = [['all', 'All'], ['farm', 'Farm'], ...AREA_IDS.map(id => [id, title(id)])];
const PICTURES = new Map(), pictureFor = (key, gene, tick) => { const k = `${key} ${tick}`, known = PICTURES.get(k); if (known) return known; if (PICTURES.size > 90) PICTURES.clear(); const c = makeCanvas(SHEET.w, SHEET.h); c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(draw(gene, { tick })), SHEET.w, SHEET.h), 0, 0); PICTURES.set(k, c); return c; };

export const lab = main => {
  main.className = 'wide';
  const s = { a: 'lion', b: 'boar', from: { head: 'a', body: 'b', legs: 'b', tail: 'a' }, gift: 'a', open: null, home: 'all', page: 0, shown: 'cross', born: null, tick: 0, over: null, ...kept.lab, open: null, born: null };
  if (!(s.a in Object.fromEntries(ANIMALS.map(id => [id, 1])))) s.a = 'wolf';
  let plan = null, pen = null, rooms = {}, zones = [];
  const canvas = el('canvas'), spots = el('div', { className: 'labspots' }), stage = el('div', { className: 'labstage' }, canvas, spots);
  const save = () => { const { a, b, from, gift, shown } = s; keep({ lab: { a, b, from, gift, shown } }); };

  // ---- what it is right now
  const two = () => s.b !== null && s.shown === 'cross', hidden = () => (two() ? secretBetween(s.a, s.b) : null), sideOf = part => (two() ? s.from[part] : 'a'), idOf = side => s[side];
  const creature = () => { const secretId = hidden(), genome = Object.fromEntries(PARTS.map(p => [p, idOf(sideOf(p))])); const senses = genome.head, gift = two() ? s[s.gift] : s.a; return { ...born({ ...genome, senses, special: gift }), secret: secretId }; };
  const numbers = part => CARRIES[part].map(name => { const own = hidden(); return [name, own ? Number(secret(own).line[['health', 'attack', 'defense', 'speed', 'dodge', 'senses'].indexOf(name)]) : species(idOf(sideOf(part))).stats[name]]; });
  const points = () => PARTS.flatMap(numbers).reduce((n, [, v]) => n + v, 0);
  const lost = () => { const all = PARTS.flatMap(numbers).map(([name, v]) => [name, v]), off = {}; if (!two() || hidden()) return off; for (let over = points() - CAP; over > 0; over--) { const most = all.reduce((x, y) => (y[1] > x[1] ? y : x)); most[1]--; off[most[0]] = (off[most[0]] ?? 0) + 1; } return off; }; // more than 20: one at a time, from the highest
  const left = part => { const off = lost(); return numbers(part).map(([name, v]) => [v - (off[name] ?? 0), off[name] ?? 0]); };
  const lacks = side => { if (two() && s[side] === 'cat') return 'cat'; const part = needs(s[side]); return part !== null && two() && s.from[part] !== side ? part : null; };
  const mended = () => { if (two() && lacks(s.gift) && !lacks(s.gift === 'a' ? 'b' : 'a')) s.gift = s.gift === 'a' ? 'b' : 'a'; };
  const trouble = () => { if (!two()) return ''; const n = PARTS.filter(p => s.from[p] === 'a').length; if (s.a === s.b) return 'two different animals'; if (n === 0 || n === 4) return 'take a part from both'; if (!hidden() && lacks(s.gift)) return 'neither ability fits these parts'; return ''; };

  // ---- painting
  const button = (box, look, { on = false, shut = false, over = false, cover } = {}) => paintPill(pen, box, on ? PICKED : shut ? SHUT.plain : look, shut ? 'none' : over ? 'over' : 'none', cover);
  const animal = (id, side, x, foot, room, high, look = {}) => { // full size if there is room, else half
    const gene = look.gene ?? geneOf(born(purebred(id))), { front, back, top } = reachOf(gene), dots = canvas.width / plan.w, size = look.size ?? Math.max(1, Math.floor(Math.min(1, room / (front + back), high / top) * dots)) / dots, flip = side === 'b', c = pictureFor(look.key ?? id, gene, s.tick % 24 === 0 ? 3 : 10), g = pen.context;
    g.save(); g.imageSmoothingEnabled = false; g.translate(Math.round(x), Math.round(foot)); if (flip) g.scale(-1, 1); const off = Math.round((back - front) / 2 * size); if (look.dark) g.filter = 'brightness(0)'; g.drawImage(c, off - SHEET.x * size, -SHEET.y * size, SHEET.w * size, SHEET.h * size); g.restore(); return { size, off: flip ? -off : off, gene, flip };
  };
  const scale = () => { const dots = canvas.width / plan.w, high = plan.pods.a.foot - plan.pods.a.top - 10; return Math.max(1, Math.min(...(two() ? [s.a, s.b] : [s.a]).map(id => { const { front, back, top } = reachOf(geneOf(born(purebred(id)))); return Math.floor(Math.min(1, (GLASS * 2 + 6) / (front + back), high / top) * dots); }))) / dots; }; // both at one size, so you see which is bigger
  const zone = (box, label, press, state = {}) => zones.push({ box, label, press, ...state });
  const paintPod = side => {
    const { x, top, foot } = plan.pods[side], id = side === 'b' && !two() ? null : s[side], g = pen.context, open = s.open === side, drained = s.born === null ? 0 : Math.min(1, s.born / 10);
    pen.context.save(); g.beginPath(); g.rect(x - GLASS, top, GLASS * 2 + 1, foot - top); g.clip();
    let stood = null;
    if (id && drained < 1) { g.globalAlpha = 1 - drained; stood = animal(id, side, x, foot - 6 + Math.round(Math.sin(s.tick / 9 + (side === 'a' ? 0 : 2)) * 1.5), GLASS * 2 - 1, foot - top - 6, { size: scale() }); g.globalAlpha = 1; }
    const lit = side === 'a' || two(), dark = s.shown === 'locked' && side === 'b';
    if (lit) { const low = top + (foot - top) * drained; g.fillStyle = LIQUID[side].flat; g.fillRect(x - GLASS, low, GLASS * 2 + 1, foot - low); for (let i = 0; i < 9; i++) { const y = foot - ((s.tick * (.7 + hash(i, 3) * .7) + hash(i) * 100) % (foot - top)), bx = x - GLASS + 8 + hash(i, 7) * (GLASS * 2 - 16) + Math.sin(s.tick / 6 + i) * 1.5; if (y > low) pen.rect(Math.round(bx), Math.round(y), i % 3 ? 1 : 2, i % 3 ? 1 : 2, LIQUID[side].glow); } }
    pen.rect(x - GLASS + 6, top + 5, 3, foot - top - 14, lit ? 'rgba(230,255,240,.55)' : 'rgba(200,220,230,.18)'); pen.rect(x - GLASS + 11, top + 5, 1, foot - top - 30, 'rgba(230,255,240,.3)'); g.restore();
    if (open) pen.ring([x - GLASS - 1, top - 1, GLASS * 2 + 3, foot - top + 2], GOLD, 2, 2);
    if (dark) { for (const [ax, ay, bx, by] of [[12, 1, 24, 22], [24, 22, 15, 38], [24, 22, 38, 30]]) for (let i = 0; i <= 24; i++) pen.rect(Math.round(x + ax + (bx - ax) * i / 24), Math.round(top + ay + (by - ay) * i / 24), 1, 1, '#7b8d9a'); const f = button([x - 50, plan.sign, 100, plan.id === 'tall' ? 18 : 15], SHUT.plain, { shut: true }); pen.text('beat a mutant boss first', x, f[1] + f[3] / 2 - 3.4, '#c6cdd8', { align: 'middle', room: 90, size: .85 }); return; }
    const sign = [x - 50, plan.sign, 100, plan.id === 'tall' ? 18 : 15], over = s.over === `sign ${side}`;
    if (!id) { const f = button(sign, skin('#54418a', '#33265c'), { over }); pen.text('add an animal', x, f[1] + f[3] / 2 - 3.6, '#ffffff', { align: 'middle', room: 88, edge: '#1f1540' }); const cy = (top + foot) / 2; pen.rect(x - 9, cy - 2, 19, 4, '#7b8d9a'); pen.rect(x - 1.5, cy - 9.5, 4, 19, '#7b8d9a'); }
    else { const home = originOf(id), look = homeSkin(home), f = button(sign, look, { over, cover: whole => { const strip = homeStrip(home); pen.dots(strip, whole[0], whole[1] + whole[3] - strip.height * DOT); pen.dots(strip, whole[0] + 79, whole[1] + whole[3] - strip.height * DOT); } }); pen.text(species(id).name, x, f[1] + f[3] / 2 - 3.6, '#ffffff', { align: 'middle', room: 88, edge: edgeOf(look) }); }
    zone([x - GLASS, top, GLASS * 2, foot - top], `${id ? species(id).name : 'empty pod'}: choose another animal`, () => { s.open = open ? null : side; s.page = 0; }, { quiet: true }); zone(sign, `${id ? species(id).name : 'Add an animal'}, choose`, () => { s.open = open ? null : side; s.page = 0; }, { key: `sign ${side}` });
    if (stood && two() && s.born === null) for (const part of PARTS) { // a mark on each part: gold if the cross takes it from here
      const [px, py] = reachOf(stood.gene).spots[part], way = stood.flip ? -1 : 1, mx = x + stood.off + px * stood.size * way, my = foot - 6 - py * stood.size, bx = Math.max(x - GLASS + 8, Math.min(x + GLASS - 8, mx)), by = Math.max(top + 8, Math.min(foot - 9, my)), on = s.from[part] === side;
      pen.disc?.(bx, by, 6, INK); pen.slab([bx - 6.5, by - 6.5, 13, 13], INK, 6.5); pen.slab([bx - 5.5, by - 5.5, 11, 11], on ? GOLD : '#4a5563', 5.5);
      g.save(); g.translate(bx - 4, by - 2.8); g.scale(.85, .85); pen.picture(markOf(part, on), [0, 0, 9.4, 6.6]); g.restore(); zone([bx - 8, by - 8, 16, 16], `${title(part)} from the ${species(id).name}`, () => take(part, side), { quiet: true }); }
  };
  const markOf = (part, on) => pictureOf(`aim ${part}`, undefined, colour => (colour === '#010101' ? (on ? DARK : '#e8eef2') : on ? GOLD : '#4a5563'), `lab ${on}`);
  const take = (part, side) => { s.from = { ...s.from, [part]: side }; mended(); save(); };
  const says = ([name, value]) => `${title(name)} ${value}`;
  const paintRow = (part, i) => {
    const boxes = plan.row(i), tall = plan.id === 'tall', own = hidden();
    for (const side of two() ? ['a', 'b'] : ['a']) { const id = s[side], on = sideOf(part) === side, look = homeSkin(originOf(id)), key = `${part} ${side}`, f = button(boxes[side], look, { on, over: s.over === key }), ink = on ? DARK : '#ffffff', edge = on ? '' : edgeOf(look), mine = CARRIES[part].map(name => [name, species(id).stats[name]]), [x, y, w, h] = f, off = on ? lost() : {}, less = ([name]) => (off[name] ? `-${off[name]}` : '');
      if (own) pen.text(species(id).name, x + w / 2, y + h / 2 - 3.6, ink, { align: 'middle', edge, room: w - 12 });
      else if (tall) mine.forEach((each, k) => { const at = y + h / 2 - 3.6 + (k - (mine.length - 1) / 2) * 10; pen.text(says(each), x + w / 2, at, ink, { align: 'middle', edge }); pen.text(less(each), x + w / 2 + pen.width(says(each)) / 2 + 4, at, '#b3202c'); });
      else mine.forEach((each, k) => { pen.text(says(each), x + 14 + k * 88, y + h / 2 - 3.6, ink, { edge }); pen.text(less(each), x + 18 + k * 88 + pen.width(says(each)), y + h / 2 - 3.6, '#b3202c'); });
      zone(boxes[side], `${title(part)} from the ${species(id).name}: ${mine.map(says).join(', ')}`, () => take(part, side), { key, on }); }
    const [x, y, w, h] = boxes.mid; pen.slab([x, y, w, h], INK, 5); pen.slab([x + 1, y + 1, w - 2, h - 2], CREAM, 4);
    pen.dots(pictureOf(`aim ${part}`, undefined, colour => (colour === '#010101' ? DARK : CREAM), 'label'), x + 5, y + h / 2 - (tall ? 10 : 3.5)); const words = own ? (s.met || s.born !== null ? numbers(part).map(([, v]) => v).join('  ') : '?') : '';
    if (tall) pen.text(part, x + w / 2 + 5, y + h / 2 - 11, DARK, { align: 'middle', room: w - 22 }), (own ? pen.text(words, x + w / 2, y + h / 2 + 1, '#8f5710', { align: 'middle' }) : left(part).forEach(([v, off], k, all) => pen.text(String(v), x + w / 2 + (k - (all.length - 1) / 2) * 12, y + h / 2 + 1, off ? '#b3202c' : '#8f5710', { align: 'middle' })));
    else pen.text(part, x + 18, y + h / 2 - 3.6, DARK), own ? pen.text(words, x + w - 8, y + h / 2 - 3.6, '#8f5710', { align: 'right' }) : left(part).forEach(([v, off], k, all) => pen.text(String(v), x + w - 8 - (all.length - 1 - k) * 12, y + h / 2 - 3.6, off ? '#b3202c' : '#8f5710', { align: 'right' }));
  };
  const paintGifts = () => {
    const own = hidden(), tall = plan.id === 'tall';
    if (own) { const { ability, text } = secret(own), [x, y, , h] = plan.gift.a, wide = plan.w - x * 2, seen = s.met || s.born !== null, f = button([x, y, wide, h], skin('#25845a', '#134a33'), { on: false }); pen.text(seen ? ability : '???', plan.w / 2, f[1] + 4, '#ffffff', { align: 'middle', edge: '#0c3323' }); const lines = linesIn(seen ? text : 'an ability of its own', wide - 30, w => pen.width(w, { size: .85 })); lines.slice(0, 2).forEach((line, k) => pen.text(line, plan.w / 2, f[1] + 14 + k * 9, '#ffe9a8', { align: 'middle', size: .85, room: wide - 16, edge: '#0c3323' })); return; }
    if (!tall) { const [x, y, w, h] = plan.gift.mid; pen.slab([x, y, w, h], INK, 5); pen.slab([x + 1, y + 1, w - 2, h - 2], CREAM, 4); pen.text('ability', x + w / 2, y + h / 2 - (two() ? 7.6 : 3.6), DARK, { align: 'middle' }); if (two()) pen.text('pick one', x + w / 2, y + h / 2 + 1.6, '#8f5710', { align: 'middle', size: .85 }); }
    for (const side of two() ? ['a', 'b'] : ['a']) { const id = s[side], lack = lacks(side), on = !lack && (s.gift === side || !two()), box = plan.gift[side], key = `gift ${side}`, look = skin('#25845a', '#134a33'), [x, y, w, h] = button(box, look, { on, shut: Boolean(lack), over: s.over === key }), ink = on ? DARK : lack ? '#c6cdd8' : '#ffffff', edge = on ? '' : lack ? '#171b23' : edgeOf(look);
      pen.text(giftName(id), x + 12, y + 3.4, ink, { edge, room: w - 20 }); const text = lack === 'cat' ? 'only a whole cat has nine lives' : lack ? `needs the ${species(id).name}'s ${lack}` : special(id).text; const lines = linesIn(text, w - 22, words => pen.width(words, { size: .85 })); (tall ? lines : [text]).slice(0, 3).forEach((line, k) => pen.text(line, x + 12, y + 13.4 + k * 8.4, lack ? '#ffb0a0' : on ? DARK : '#d8f5e0', { size: .85, room: w - 20, edge, raw: k > 0 }));
      zone(box, `Ability from the ${species(id).name}: ${giftName(id)}. ${text}`, lack ? null : () => { s.gift = side; save(); }, { key, on }); }
  };
  const paintMiddle = () => {
    const { x, floor, top } = plan.mid, own = hidden(), t = s.born, unseen = own && !s.met && (t === null || t < 16), c = creature(), key = [...PARTS.map(p => c.genome[p]), own].join(' '), g = pen.context;
    if (t === null || t >= 12) { if (t === null) g.globalAlpha = two() ? .88 : 1; animal(null, 'a', x, floor - 1, plan.mid.half * 2 + (plan.id === 'tall' ? 70 : 40), floor - top - 22, { gene: geneOf(c), key, dark: unseen }); g.globalAlpha = 1; if (unseen) pen.text('?', x, floor - 58, '#ffd268', { align: 'middle', size: 1.4 }); }
    if (t !== null && t < 14) for (const side of ['a', 'b']) for (let i = 0; i < 7; i++) { const at = t / 10 - i * .09; if (at > 0 && at < 1) { const [hx, hy] = hoseAt(plan, side, at); pen.slab([hx - 1, hy, 5, 5], LIQUID[side].glow, 2.5); } }
    if (t !== null && t >= 9 && t < 15) { g.globalAlpha = [.35, .8, 1, .9, .55, .25][t - 9]; pen.slab([x - plan.mid.half, top + 6, plan.mid.half * 2, floor - top], '#fffbe0', 40); g.globalAlpha = 1; }
    const why = trouble(), name = own ? (unseen ? '???' : title(secret(own).name)) : two() ? `${title(species(s.a).name)} + ${species(s.b).name}` : species(s.a).name, words = t === null && why ? why : own ? name : Object.keys(lost()).length ? `${name}: too many points` : `${name}, ${points()} points`, wide = pen.width(words) + 16, sy = plan.id === 'tall' ? 184 : 17;
    pen.slab([x - wide / 2, sy, wide, 13], INK, 5); pen.text(words, x, sy + 2.6, why && t === null ? '#ff9a8c' : CREAM, { align: 'middle' });
    const ready = t !== null && t >= 16, label = ready || !two() ? 'begin' : 'Unholy Union', look = ready || !two() ? skin('#b8651b', '#6e3a0e') : skin('#54418a', '#33265c'), shut = Boolean(why) || (t !== null && !ready), f = button(plan.go, look, { shut, over: s.over === 'go' });
    pen.text(label, x, f[1] + f[3] / 2 - 3.6, shut ? '#b4bcc9' : '#ffffff', { align: 'middle', edge: shut ? '#171b23' : edgeOf(look) }); zone(plan.go, title(label), shut ? null : () => { if (ready || !two()) { s.born = null; if (own) s.met = true; } else { s.born = calm.matches ? 16 : 0; if (own && calm.matches) s.met = true; } }, { key: 'go' });
  };
  const found = () => ANIMALS.filter(id => s.home === 'all' || originOf(id).home === s.home);
  const paintList = () => { // all your animals, with room for any filter
    const { x, y, cols, rows, w, h } = plan.list, tall = plan.id === 'tall', each = tall ? 4 : HOMES.length, wide = (plan.w - x * 2) / each, all = found(), many = cols * rows, pages = Math.ceil(all.length / many); s.page = Math.min(s.page, pages - 1); pen.rect(0, y - 3, plan.w, plan.h - y + 3, 'rgba(20,14,40,.82)');
    HOMES.forEach(([id, name], i) => { const box = [x + (i % each) * wide, y + Math.floor(i / each) * 25, wide - 2, tall ? 23 : 16], on = s.home === id, look = id === 'all' ? skin('#54418a', '#33265c') : homeSkin({ home: id }), f = button(box, look, { on, over: s.over === `home ${id}` }); pen.text(name, f[0] + f[2] / 2, f[1] + f[3] / 2 - 3.4, on ? DARK : '#ffffff', { align: 'middle', size: .85, room: f[2] - 6, edge: on ? '' : edgeOf(look) }); zone(box, name, () => { s.home = id; s.page = 0; }, { key: `home ${id}`, on }); });
    const from = y + (tall ? 52 : 19); all.slice(s.page * many, (s.page + 1) * many).forEach((id, i) => { const box = [x + (i % cols) * (w + 2), from + Math.floor(i / cols) * plan.list.step, w, h], c = { ...chip(box, { title: species(id).name, origin: originOf(id), on: s[s.open] === id, press: { kind: 'skip' } }) }; paintChip(pen, c, s.over === `pick ${id}` ? 'over' : 'none'); zone(box, species(id).name, () => { s[s.open] = id; if (s.open === 'b') s.shown = 'cross'; s.open = null; s.born = null; mended(); save(); }, { key: `pick ${id}`, on: s[s.open] === id }); });
    const low = plan.h - (tall ? 33 : 19), turn = (kin, words, bx, to) => { const box = [bx, low, 62, tall ? 30 : 17], c = chip(box, { title: '', label: words, kin, press: to ? { kind: 'skip' } : null }); paintChip(pen, c, to && s.over === words ? 'over' : 'none'); zone(box, words, to, { key: words }); };
    turn('done', 'Done', x, () => { s.open = null; }); pen.text('done', x + 31, low + (tall ? 10 : 3.6), '#ffffff', { align: 'middle', edge: '#2a1808' }); if (pages > 1) { turn('leaf back', 'Earlier animals', plan.w - x - 127, s.page > 0 ? () => { s.page--; } : null); turn('leaf on', 'More animals', plan.w - x - 63, s.page < pages - 1 ? () => { s.page++; } : null); }
  };
  const render = () => {
    if (!pen) return; const g = pen.context, lit = two() ? true : 'a', key = `${plan.id} ${lit}`; rooms[key] ??= roomOf(plan, lit); zones = []; pen.clear(); g.imageSmoothingEnabled = false; g.drawImage(rooms[key], 0, 0);
    paintHeader(pen, { place: 'lab', step: 0, quiet: { sound: false, music: false }, settings: true, dna: null }); paintPod('a'); paintPod('b');
    paintMiddle(); if (s.open) paintList(); else { PARTS.forEach(paintRow); paintGifts(); }
    if (!s.open) { const look = skin('#9a6636', '#4e3017'), f = button(plan.back, look, { over: s.over === 'back' }); pen.text('back', f[0] + f[2] / 2, f[1] + f[3] / 2 - 3.4, '#ffffff', { align: 'middle', edge: edgeOf(look), size: .85 }); zone(plan.back, 'Back (does nothing here)', () => {}, { key: 'back' }); }
  };
  // real buttons over the picture, so keyboard and touch work as in the game
  let laid = '';
  const lay = () => { const now = zones.map(z => `${z.label}${z.box}${!z.press}${z.on}`).join('|'); if (now === laid) return; laid = now; const at = document.activeElement?.dataset?.key; spots.replaceChildren(...zones.map(z => { const b = el('button', { title: '', ariaLabel: z.label, disabled: !z.press, onclick: () => { z.press(); render(); lay(); tell(); }, onpointerenter: () => { s.over = z.key ?? null; }, onpointerleave: () => { s.over = null; } }); if (z.quiet) b.tabIndex = -1; if (z.key) b.dataset.key = z.key; if (z.on !== undefined) b.setAttribute('aria-pressed', z.on); const [x, y, w, h] = z.box; b.style.cssText = `left:${x / plan.w * 100}%;top:${y / plan.h * 100}%;width:${w / plan.w * 100}%;height:${h / plan.h * 100}%`; return b; })); if (at) [...spots.children].find(b => b.dataset.key === at)?.focus({ preventScroll: true }); };
  const calm = matchMedia('(prefers-reduced-motion: reduce)');

  // ---- around it: which moment to look at
  const VIEWS = [['cross', 'Two animals', () => { s.a = 'lion'; s.b = 'boar'; s.from = { head: 'a', body: 'b', legs: 'b', tail: 'a' }; s.gift = 'a'; s.shown = 'cross'; }], ['special', 'A special cross', () => { s.a = 'dog'; s.b = 'wolf'; s.from = { head: 'b', body: 'b', legs: 'a', tail: 'a' }; s.shown = 'cross'; s.met = false; }], ['strong', 'Too many points', () => { s.a = 'mammoth'; s.b = 'smilodon'; s.from = { head: 'b', body: 'a', legs: 'b', tail: 'b' }; s.gift = 'b'; s.shown = 'cross'; }], ['one', 'One animal', () => { s.a = 'grizzly'; s.shown = 'one'; }], ['pick', 'Choosing an animal', () => { s.a = 'lion'; s.b = 'boar'; s.from = { head: 'a', body: 'b', legs: 'b', tail: 'a' }; s.shown = 'cross'; s.open = 'b'; }], ['locked', 'Before you unlock it', () => { s.shown = 'locked'; }]];
  const row = el('div', { className: 'fixrow' }), foot = el('div', { className: 'fixfoot' }), shape = el('button', { className: 'side', textContent: 'On a phone', onclick: () => { s.phone = !s.phone; fit(); tell(); } });
  const tell = () => { shape.setAttribute('aria-pressed', Boolean(s.phone)); };
  row.append(...VIEWS.map(([, textContent, go]) => el('button', { textContent, onclick: () => { s.open = null; s.born = null; go(); mended(); save(); render(); lay(); } })), shape);
  foot.append(el('p', { className: 'labnote', textContent: 'A cross with too many points loses them one at a time from its highest number, shown in red. How many is too many is still being tested.' }), ask('lab-pods', 'the lab', 'The lab with two pods'));
  const root = el('section', { className: 'fix labpage' }, row, stage, foot); main.append(root);
  const fit = () => { const narrow = s.phone || innerWidth < 620, next = narrow ? TALL : WIDE; const width = stage.parentElement.clientWidth, height = Math.max(260, innerHeight - (narrow && innerWidth < 620 ? 0 : 236)), wide = Math.min(width, height * next.w / next.h, narrow ? 460 : Infinity) || 300, full = innerWidth < 620 ? width : wide; stage.style.width = `${full}px`; stage.style.aspectRatio = `${next.w}/${next.h}`; if (plan !== next) { plan = next; pen = new Pen(canvas, plan.w, plan.h); laid = ''; } pen.fit(Math.max(2, Math.round(full * devicePixelRatio / plan.w))); render(); lay(); };
  addEventListener('resize', fit); fit(); tell();
  const step = () => { s.tick++; if (s.born !== null && s.born < 40) { s.born++; if (s.born === 16 && hidden()) s.met = true; } render(); lay(); };
  let last = 0; const loop = now => { if (!root.isConnected) { removeEventListener('resize', fit); return; } if (!document.hidden && !calm.matches && now - last >= 1000 / 12 - 4) { last = now; step(); } requestAnimationFrame(loop); }; requestAnimationFrame(loop);
  window.labbing = { state: s, view: id => { s.open = null; s.born = null; VIEWS.find(([each]) => each === id)[2](); mended(); render(); lay(); }, step, zones: () => zones, render };
};
