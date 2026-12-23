// A hybrid's sprite: each part drawn in its own parent's shape and resized to fit the body. The whole animal is one colour, with a slight shift in tone for each borrowed part.
import { BEASTS, BODY, HEAD, RAMP, TALLEST } from './beast.js';

const mix = (a, b, t) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('');
// A coat part of the way to another. Named once, then kept with the other coats.
export const blend = (coat, toward, t = .3) => {
  if (!coat || !toward || coat === toward || !RAMP[coat] || !RAMP[toward]) return coat;
  const name = `${coat}>${toward}@${t}`;
  RAMP[name] ||= RAMP[coat].map((c, i) => mix(c, RAMP[toward][i], t));
  return name;
};
const LEGS = { hindX: -35, foreX: 21, hock: [-4, -15], seg: [19, 17, 17, 17], shin: 1 };
const mean = (...v) => v.reduce((a, b) => a + b) / v.length;
const bulk = B => mean(B.hip[2], B.mid[2], B.chest[2]);
const clearance = B => -mean(B.hip[1] + B.hip[2], B.chest[1] + B.chest[2]);
const at = (v, k) => v.map(n => n * k);

// Heads resize as data: everything measured from the head's centre is multiplied.
const deep = (v, k, key) => typeof v === 'number' ? v * k : Array.isArray(v) ? v.map(n => deep(n, k)) : v && typeof v === 'object' ? resizeHead(v, k) : v;
const KEEP = new Set(['ear', 'eyeMap', 'iris', 'earTone', 'earOver', 'earFront', 'lifts', 'toothEdge', 'rest', 'tone', 'ramp', 'shut', 'at', 'flow', 'slim', 'nod', 'coat']);
const TONED = new Set(['planes', 'headMark', 'earPlanes', 'near', 'far', 'lock']); // lists of [tone, points]
export const resizeHead = (D, k) => Object.fromEntries(Object.entries(D).map(([key, v]) =>
  [key, KEEP.has(key) && !(key === 'at' && D.p) ? v : TONED.has(key) && Array.isArray(v) ? v.map(([t, P]) => [t, deep(P, k)]) : key === 'toothSize' ? v * k : deep(v, k)]));

const HEAD_KEYS = ['neck', 'neckMark', 'face', 'mane', 'crest', 'crestAt', 'crestTop', 'crestShade', 'crestUp', 'tufts', 'beard'], BODY_KEYS = ['mark', 'saddle', 'shag', 'skirt', 'drape', 'ridge'], TAIL_KEYS = ['tail', 'tailShape', 'tailFur', 'tailMark', 'mane'];
const take = (g, keys) => Object.fromEntries(keys.filter(k => g[k] !== undefined).map(k => [k, g[k]]));

// A borrowed tail may not leave the picture or drag through the ground.
const LONG = { cat: 36, brush: 25, tuft: 32, cord: 12, plume: 31, stub: 9 }, DROP = { cat: 16, brush: 34, tuft: 18, cord: 38, plume: 6, stub: 9 };
const fitTail = (g, B, size, want) => {
  const S = g.tailShape?.length ? g.tailShape : null, fur = g.tailFur || 0;
  const long = S ? Math.max(1, ...S.map(([x, , r]) => r + fur - x)) : LONG[g.tail] ?? 30, drop = S ? Math.max(1, ...S.map(([, y, r]) => y + r + fur)) : DROP[g.tail] ?? 20;
  return Math.min(want, (112 / size + B.hip[0] - B.hip[2]) / long, (-B.hip[1] + 4) / drop);
};

// Hair that hangs from the body rides up and down with it, but never into the ground.
const hung = (g, lift) => Object.fromEntries(['shag', 'skirt'].filter(k => g[k]).map(k => [k, g[k].map(([P, ...how]) => [P.map(([x, y, r]) => [x, Math.min(y - lift, Math.max(y, -r - 5)), r]), ...how])]).concat(g.drape ? [['drape', g.drape.map(d => ({ ...d, line: d.line.map(([x, y]) => [x, y - lift]) }))]] : []));

// The body's own coat, part of the way to the other parent's. Every colour it wears moves together, so patterns stay clear.
const steep = (g, toward, t) => {
  const dye = c => blend(c, toward, t), hair = list => list?.map(([P, c, ...how]) => [P, dye(c), ...how]);
  return { ...g, coat: dye(g.coat), ...Object.fromEntries(['neck', 'face', 'mane', 'legCoat', 'tailCoat', 'crest', 'beard'].filter(k => g[k]).map(k => [k, dye(g[k])])), ...(g.skirt && { skirt: hair(g.skirt) }), ...(g.shag && { shag: hair(g.shag) }), ...(g.drape && { drape: g.drape.map(d => ({ ...d, coat: dye(d.coat) })) }) };
};

// A cross's body takes part of its shape from the other parent: how deep the chest is next to the hips, and how the back slopes. Its bulk stays its own.
const SHAPED = .35;
const shaped = (B, O) => {
  const k = bulk(B) / bulk(O), keys = ['hip', 'mid', 'chest'], thick = keys.map(key => B[key][2] ** (1 - SHAPED) * (O[key][2] * k) ** SHAPED), even = bulk(B) / mean(...thick);
  const slope = ((O.chest[1] - O.hip[1]) * k - (B.chest[1] - B.hip[1])) * SHAPED / 2;
  thick[1] = Math.max(thick[1], B.mid[2] / even * .97); // a big barrel never sags in the middle
  return { ...B, ...Object.fromEntries(keys.map((key, i) => [key, [B[key][0], B[key][1] + slope * (i - 1), thick[i] * even]])) };
};
// Every real animal's neck fits its legs, or it could not drink: mostly around .6 of its shoulder height. A borrowed neck goes most of the way there when it is too short, and a little of the way when it is too long, because a giraffe has to stay a giraffe.
const neckOf = ([dx, dy], high, fits) => {
  const long = Math.hypot(dx, dy), k = fits * high / long, f = k > 1 ? k ** .6 : k ** .22, a = Math.atan2(-dy, dx), up = f > 1 && a < .95 ? a + (.95 - a) * Math.min(1, (f - 1) * .6) : a; // a longer one also stands steeper
  return { f, by: [Math.cos(up) * long * f, -Math.sin(up) * long * f] };
};
const carries = (B, D) => Math.hypot(D.at[0] - B.chest[0], D.at[1] - B.chest[1]) / -B.chest[1];

// Front legs from one parent and hind legs from another: these hind legs, sized to this body.
export const withHind = (g, id) => {
  const B = g.bodyData || BODY[g.body], own = BEASTS[id], L = { ...LEGS, ...BODY[own.body] }, tall = B.hip[1] / L.hip[1];
  return { ...g, bodyData: { ...B, hindLeg: { paw: L.paw, whole: L.whole, kick: L.kick, flick: L.flick, shin: L.shin, leg: L.leg * (B.hip[2] / L.hip[2]) ** .6, hock: at(L.hock, tall), seg: at(L.seg, tall), pawSize: L.pawSize, fold: L.fold, blunt: L.blunt, claws: L.claws, clawsOut: L.clawsOut } } };
};
const BOLD = new Set(['zebraLeg', 'giraffeLeg', 'tigerThigh']); // legs everybody knows by their pattern
const SAME = { leg: .72, marked: .5, tail: .7, fur: .8, face: .68, hair: .75, skin: .45 }; // how far each borrowed coat goes toward the body's: enough left to tell the parents apart
export const MIXED = .3; // enough to see both parents, not enough to turn muddy
export function hybrid({ head, body, legs, tail }, mixed = 0) {
  const [gh, own, gl, gt] = [head, body, legs, tail].map(id => BEASTS[id]);
  if (![gh, own, gl, gt].every(Boolean)) return null;
  if (head === body && legs === body && tail === body) return own;
  const gb = mixed ? steep(own, BEASTS[[head, legs, tail].find(id => id !== body)].coat, mixed) : own;
  const other = [head, legs, tail].find(id => id !== body), Bb = mixed ? shaped(BODY[gb.body], BODY[BEASTS[other].body]) : BODY[gb.body], Bl = { ...LEGS, ...BODY[gl.body] }, Bh = BODY[gh.body];
  // Nick's sizes for an ordinary cross: a body on smaller legs shrinks towards them; a body on bigger legs grows half as much, and the legs come down to it. Special crosses keep their body's own size.
  const stand = bulk(Bl) * (gl.size || 1) / (bulk(Bb) * (gb.size || 1)), ordinary = mixed > 0 && legs !== body;
  let size = (gb.size || 1) * (ordinary ? stand ** (stand < 1 ? 1 / 3 : 1 / 6) : 1);
  const grow = (from, g, how = .55) => (bulk(Bb) * size / (bulk(from) * (g.size || 1))) ** how * (g.size || 1) / size; // resized a little more than half of the way
  const kl = body === legs ? 1 : grow(Bl, gl, ordinary && stand > 1 ? .75 : .55), kh = body === head ? 1 : grow(Bh, gh) ** .8;
  const lift = clearance(Bl) * kl - clearance(Bb), up = ([x, y, r]) => [x, y - lift, r]; // the body rides as high as its legs
  const tall = (-Bb.hip[1] + lift) / -Bl.hip[1];
  const B = { ...Bb, hip: up(Bb.hip), mid: up(Bb.mid), chest: up(Bb.chest), leg: Bl.leg * kl, paw: Bl.paw, whole: Bl.whole, kick: Bl.kick, flick: Bl.flick, stretch: Bl.stretch, shin: Bl.shin, hock: at(Bl.hock, tall), seg: at(Bl.seg, tall),
    apart: Bb.apart ?? (Bl.apart && Math.min(Bl.apart, 15)), edge: Bl.edge, farTop: Bl.farTop, farTone: Bl.farTone, reach: Bl.reach, blunt: Bl.blunt, claws: Bl.claws };
  if (legs !== body) { B.hindX = (Bb.hindX ?? LEGS.hindX); B.foreX = (Bb.foreX ?? LEGS.foreX); }
  const D0 = HEAD[gh.head], D = kh === 1 ? { ...D0 } : resizeHead(D0, kh);
  const from = [(D0.at[0] - Bh.chest[0]) * kh, (D0.at[1] - Bh.chest[1]) * kh], fits = Math.min(.8, Math.max(.45, mean(carries(Bh, D0), carries(BODY[gb.body], HEAD[gb.head]))));
  const { f, by } = mixed && !(D0.trunk && Math.hypot(...from) < fits * -B.chest[1]) ? neckOf(from, -B.chest[1], fits) : { f: 1, by: from }; // a trunk reaches the ground by itself
  D.at = [B.chest[0] + by[0], B.chest[1] + by[1]];
  if (D.bow) D.bow = at(D.bow, Math.min(1, B.chest[2] * .8 / D.bow[1])); // a curved neck never hangs below a small chest
  const lowest = Math.max(...[...D.shape, ...(D.trunk || []), ...D.jaw.p.map(([x, y]) => [x, y + D.jaw.at[1]])].map(([, y, r = 0]) => y + r), gh.beard ? D.jaw.at[1] + 25 : 0); // a head hung low on short legs is lifted clear of the ground
  D.at[1] = Math.min(D.at[1], -4 - lowest);
  const highest = Math.min(...[D.shape, ...(D.horns || []).flatMap(h => [...h.tubes, ...(h.farTubes || [])]), ...(D.palm ? [...D.palm.near, ...D.palm.far].map(([, P]) => P) : []), ...(D.earShape || [])].flat().map(([, y, r = 0]) => y - r));
  size *= Math.min(1, TALLEST / (-(D.at[1] + highest) * size)); // and a crown too tall for the picture shrinks the whole animal
  D.neck = [Math.min(B.chest[2] * .98, mean(D0.neck[0] * kh, HEAD[gb.head].neck[0])), D0.neck[1] * kh];
  const coat = gb.coat, lean = (c, how = 'fur') => blend(c, coat, SAME[how]);
  const g = { head: gh.head, body: gb.body, legs: gl.body, name: head === body ? gb.name : `${gh.name} ${gb.name}`, size, coat, bodyData: B, headData: D, ...take(gb, BODY_KEYS), ...hung(gb, lift), ...take(gh, HEAD_KEYS), legMark: gl.legMark ?? (gl.body === 'elephant' ? 'creases' : undefined), hindMark: gl.hindMark, ridgeCoat: gb.mane };
  if (legs !== body) g.pawCoat = lean(gl.legCoat || gl.coat, 'leg');
  if (head !== body) { g.headCoat = lean(gh.coat); g.neck = lean(gh.neck || gh.coat); g.face = lean(gh.face || gh.coat, gh.face ? 'face' : 'fur'); for (const k of ['mane', 'crest', 'beard']) if (g[k]) g[k] = lean(g[k], 'hair'); if (D.skin) D.skin = [lean(D.skin[0], 'skin'), D.skin[1]]; if (D.comb) D.comb = { ...D.comb, coat: lean(D.comb.coat) }; }
  const wool = g.neckMark !== 'shaggy' && g.shag?.[0][1]; // wool on the shoulders runs on up the neck and thins out there
  if (head !== body) g.neckFade = [1, .8, .6, .4, .2].map(t => blend(g.neck, wool || coat, t));
  if (head !== body && wool) g.woolNeck = 1;
  g.legCoat = legs === body ? gb.legCoat : lean(gl.legCoat || gl.coat, BOLD.has(gl.hindMark || gl.legMark) ? 'marked' : 'leg');
  if (head !== body && Bh.fur >= 1) g.furry = 1;
  if (D.comb && head !== body) g.combFade = [1, .8, .6, .4, .2].map(t => blend(D.comb.coat, coat, t));
  const fades = to => [1, .75, .5, .25].map(t => blend(to, coat, t));
  if (mixed && legs !== body) g.legFade = fades(g.legCoat);
  const ends = BOLD.has(gt.hindMark || gt.legMark) ? 'marked' : 'tail';
  g.tailGene = { body: gt.body, ...take(gt, TAIL_KEYS), coat: tail === body ? coat : lean(gt.coat, ends), tailCoat: tail === body ? gb.tailCoat : lean(gt.tailCoat || gt.coat, ends), ...(gt.mane && { mane: tail === body ? gb.mane : ends === 'marked' ? gt.mane : lean(gt.mane, ends) }), tailScale: fitTail(gt, B, size, tail === body ? 1 : grow(BODY[gt.body], gt)) };
  if (mixed && tail !== body) g.tailFade = fades(g.tailGene.tailShape ? g.tailGene.tailCoat : g.tailGene.coat);
  return g;
}
