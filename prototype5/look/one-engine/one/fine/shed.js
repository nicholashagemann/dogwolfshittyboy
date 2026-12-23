// Shed, the moose's ability: once a fight its antlers break instead of another part. A cross sheds whatever its head carries; a bare head grows a small pair first.
import { MARKS } from './animals.js';
import { GX, GY, HEAD, TALLEST } from './beast.js';
import { clamp, span, wear } from './mutations.js';

const topOf = D => Math.min(...D.shape.map(v => v[1]));
const headOf = g => g.headData || HEAD[g.head];
const armed = D => Boolean(D.horns?.length || D.palm);

// Two forked spikes, enough to tell that this one can shed.
const SPIKES = [[[0, 2, 2.6], [-5, -7, 2.3], [-13, -13, 2], [-20, -22, .7]], [[-5, -7, 1.9], [-5, -14, 1.5], [-2, -20, .6]], [[-12, -12, 1.8], [-14, -19, 1.4], [-12, -26, .6]]];
export const crowned = g => {
  const D = headOf(g);
  if (armed(D)) return g;
  const s = clamp(span(D), .8, 1.15), y = topOf(D) + 1, put = (side, dx) => SPIKES.map(P => P.map(([u, v, r]) => [u * s * side + dx, y + v * s, r * s]));
  const top = (g.size || 1) * -(D.at[1] + y - 27 * s);
  return { ...g, size: (g.size || 1) * Math.min(1, TALLEST / top), headData: { ...D, horns: [{ ramp: 'antler', shift: [0, 0], tubes: put(1, -1), farTubes: put(-.84, 4) }] } };
};

// Everything on the head as loose pieces: a pair of antlers comes off whole, horns one by one.
const side = (D, far) => {
  const all = [], whole = { ramp: 'antler', tubes: [], polys: far ? D.palm?.far || [] : D.palm?.near || [], far };
  for (const { ramp, tubes, farTubes, shift } of D.horns || []) {
    if (far && !farTubes && !shift[0] && !shift[1]) continue; // horns in a row down the nose have no far side
    const list = (far && farTubes) || tubes.map(P => P.map(([x, y, r]) => [x + (far ? shift[0] : 0), y + (far ? shift[1] : 0), r]));
    if (ramp === 'antler') whole.tubes.push(...list); else for (const P of list) all.push({ ramp, tubes: [P], polys: [], far });
  }
  return whole.tubes.length || whole.polys.length ? [whole, ...all] : all;
};
const piecesOf = D => [...side(D, 1), ...side(D, 0)];

// What is left standing: a short stump, and the raw middle of the break.
const stump = ([[x, y, r], [u, v]], s) => {
  const m = Math.hypot(u - x, v - y) || 1, at = n => [x + (u - x) / m * n, y + (v - y) / m * n], n = r * .7 + 1.8 * s;
  return [[[x, y, r], [...at(n), r * .92]], [[...at(n + r * .3), r * .5], [...at(n + r * .5), r * .5]]];
};
const stumps = (D, s) => {
  const cut = (ramp, tubes) => (ramp === 'antler' ? tubes.slice(0, 1) : tubes).map(P => stump(P, s));
  return (D.horns || []).flatMap(({ ramp, tubes, farTubes, shift }) => { const near = cut(ramp, tubes), far = farTubes && cut(ramp, farTubes); return [0, 1].map(i => ({ ramp: i ? 'gut' : ramp, shift, tubes: near.map(P => P[i]), ...(far && { farTubes: far.map(P => P[i]) }) })); });
};

const smooth = t => t * t * (3 - 2 * t);
// Where a piece is on its way down: straight off the head, over once, a small bounce, then flat with its points up.
const fallen = (k, { tubes, polys }, i, t, slot) => {
  const root = tubes[0]?.[0] || polys[0][1][0], ends = [...tubes.map(P => P.at(-1)), ...polys.flatMap(([, P]) => P)];
  const tip = ends.reduce((a, b) => (Math.hypot(b[0] - root[0], b[1] - root[1]) > Math.hypot(a[0] - root[0], a[1] - root[1]) ? b : a));
  const way = tip[0] < root[0] ? -1 : 1, lie = Math.atan2(tip[1] - root[1], (tip[0] - root[0]) * way) * -way * .72, u = clamp(t * 1.25 - i * .12, 0, 1), down = Math.min(1, (u / .72) ** 2), hop = u > .72 ? Math.sin((u - .72) / .28 * Math.PI) * 7 : 0;
  const turn = lie * smooth(Math.min(1, u / .8)) + (1 - u) * u * way * 1.6, c = Math.cos(turn), n = Math.sin(turn), spin = ([x, y]) => [(x - root[0]) * c - (y - root[1]) * n, (x - root[0]) * n + (y - root[1]) * c];
  const low = Math.max(...tubes.flatMap(P => P.map(v => spin(v)[1] + v[2])), ...polys.flatMap(([, P]) => P.map(v => spin(v)[1])));
  const from = k.h(root), to = [slot, GY - low + 1], x = from[0] + (to[0] - from[0]) * down, y = from[1] + (to[1] - from[1]) * down - hop;
  const { stay = 0, about = 1, lift: rise = 0 } = k.p, size = k.g.size || 1; // while the animal lunges or turns around, they stay where they fell
  return v => { const [a, b] = spin(v); return [GX + (x + a - GX) * about + stay / size, y + b + rise / size, v[2]]; };
};

export const shed = g => {
  const D = headOf(g);
  if (!armed(D)) return g;
  const s = clamp(span(D), .8, 1.25), pieces = piecesOf(D), y = topOf(D), tips = Array.from({ length: 7 }, (_, i) => [-4 + i * 1.6, y - 3]);
  return wear(g, [{
    data: d => ({ ...d, horns: stumps(D, s), palm: undefined, tips: { near: tips, far: tips } }),
    head: k => { // on the ground behind everything, for the rest of the fight
      const { out, tube, poly, blank } = k, t = k.p.shed ?? 1, front = [out.t.slice(), out.r.slice(), out.lies?.slice(), out.fur?.slice()], x = D.at[0] + GX;
      out.t.fill(-1);
      pieces.forEach((piece, i) => {
        const wide = Math.max(...piece.tubes.flat().map(v => Math.abs(v[0])), ...piece.polys.flatMap(([, P]) => P.map(v => Math.abs(v[0])))), at = fallen(k, piece, piece.far ? 1 : 0, t, x + (piece.far ? -.55 : .3) * wide);
        for (const P of piece.tubes) out.stamp(tube(P.map(at), { hatch: 0, mark: piece.ramp === 'horn' ? MARKS.rings : null }), piece.ramp, { far: piece.far });
        if (piece.polys.length) { const T = blank(); for (const [tone, P] of piece.polys) poly(T, P.map(v => at([...v, 0]).slice(0, 2)), tone); out.stamp(T, 'antler', { far: piece.far }); }
      });
      for (let i = 0; i < front[0].length; i++) if (front[0][i] >= 0) { out.t[i] = front[0][i]; out.r[i] = front[1][i]; if (front[2]) { out.lies[i] = front[2][i]; out.fur[i] = front[3][i]; } }
    },
  }], []);
};
