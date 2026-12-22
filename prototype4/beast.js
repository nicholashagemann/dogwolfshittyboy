// Beasts are drawn from jointed parts straight onto the pixel grid, once per pose.
// Nothing is ever rotated or scaled as an image, so every frame is clean pixel art.
export const W = 200, H = 136, GX = 92, GY = 124;   // sprite canvas and the point on the ground under the body
let L = (() => { const v = [-0.45, -0.75, 0.5], n = Math.hypot(...v); return v.map(a => a / n); })();
const lerp = (a, b, t) => a + (b - a) * t;

// Colour ramps run dark to light and drift from cool shadow to warm light.
export const RAMP = {
  wolf: ['#1b1a2e', '#34365a', '#566080', '#8791a5', '#bac2c4', '#eeeade'],
  lion: ['#2a1426', '#6a2d33', '#a55734', '#d68c45', '#f0c06a', '#fce8b2'],
  lionMane: ['#22101f', '#43202e', '#73322b', '#a04c2c', '#c97236', '#e59a4c'],
  mix: ['#211831', '#463350', '#77585f', '#ab8672', '#d9bd94', '#f6ead0'],
  mixMane: ['#19162b', '#2c2a4a', '#46466b', '#676c8c', '#949bae', '#c3c7ca'],
};

const spline = (P, n = 26) => {
  const out = [], q = [P[0], ...P, P[P.length - 1]];
  for (let i = 1; i < q.length - 2; i++) for (let k = 0; k < n; k++) {
    const t = k / n, a = q[i - 1], b = q[i], c = q[i + 1], d = q[i + 2];
    out.push([0, 1, 2].map(j => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3)));
  }
  out.push(P[P.length - 1]);
  return out;
};

class Layer {
  constructor() { this.t = new Int8Array(W * H).fill(-1); this.r = new Uint8Array(W * H); this.ramps = []; }
  ramp(name) { let i = this.ramps.indexOf(name); if (i < 0) i = this.ramps.push(name) - 1; return i; }
  // Lay a finished part over what is already there. Its lower and right edges get a dark line, so parts read apart.
  stamp(tone, ramp, { line = true, far = 0 } = {}) {
    const R = this.ramp(ramp);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x; if (tone[i] < 0) continue;
      let v = tone[i];
      const open = (dx, dy) => { const X = x + dx, Y = y + dy; return X < 0 || Y < 0 || X >= W || Y >= H || tone[Y * W + X] < 0; };
      if (line && this.t[i] >= 0 && (open(0, 1) || open(1, 0) || open(-1, 0))) v = Math.min(v, 1);
      this.t[i] = Math.max(0, v - far); this.r[i] = R;
    }
  }
}
const blank = () => new Int8Array(W * H).fill(-1);

// A limb, neck, body or tail: a round tube with a changing radius, lit as a solid form.
function tube(P, o = {}) {
  const S = spline(P), T = blank(), Z = new Float32Array(W * H).fill(-1), fur = o.fur || 0;
  let run = 0;
  S.forEach((s, k) => {
    if (k) run += Math.hypot(s[0] - S[k - 1][0], s[1] - S[k - 1][1]);
    const saw = fur ? (o.belly ? fur : fur * .6) * (1 - (run % 7) / 7) : 0, r = Math.max(.6, s[2]), R = r + saw;
    for (let y = Math.max(0, Math.floor(s[1] - R)); y <= Math.min(H - 1, s[1] + R); y++)
      for (let x = Math.max(0, Math.floor(s[0] - R)); x <= Math.min(W - 1, s[0] + R); x++) {
        const dx = x + .5 - s[0], dy = y + .5 - s[1], d = Math.hypot(dx, dy); if (d > R) continue;
        const i = y * W + x, z = Math.sqrt(Math.max(0, 1 - (d / R) ** 2)) * R; if (z <= Z[i]) continue; Z[i] = z;
        let l = (dx / R) * L[0] + (dy / R) * L[1] + (z / R) * L[2];
        if (o.hatch !== 0) l += (((x * 2 + y * 3) % 7) / 7 - .5) * (o.hatch || .07);
        let v = l > .8 ? 4 : l > .4 ? 3 : l > -.02 ? 2 : 1;
        if (o.belly && dy / R > o.belly + [0, .05, .1, .15, .1, .05][(x >> 1) % 6]) v = Math.min(5, Math.max(3, v + 2));
        if (o.mark) v = o.mark(x, y, v, k / S.length, dy / R);
        T[i] = Math.max(1, Math.min(5, v + (o.add || 0)));
      }
  });
  return T;
}
function poly(T, pts, tone) {
  const ys = pts.map(p => p[1]);
  for (let y = Math.max(0, Math.floor(Math.min(...ys))); y <= Math.min(H - 1, Math.max(...ys)); y++) {
    const X = [], c = y + .5;
    pts.forEach((a, i) => { const b = pts[(i + 1) % pts.length]; if ((a[1] <= c) !== (b[1] <= c)) X.push(a[0] + (c - a[1]) / (b[1] - a[1]) * (b[0] - a[0])); });
    X.sort((a, b) => a - b);
    for (let k = 0; k + 1 < X.length; k += 2) for (let x = Math.max(0, Math.ceil(X[k] - .5)); x <= Math.min(W - 1, X[k + 1] - .5); x++) T[y * W + x] = tone;
  }
  return T;
}
const bend = (a, b, l1, l2, side) => {           // two-bone joint between a and b
  const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.min(Math.hypot(dx, dy), l1 + l2 - .1) || 1, k = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - k * k));
  return [a[0] + dx / d * k - dy / d * h * side, a[1] + dy / d * k + dx / d * h * side];
};

// ---- species, as swappable genes ----
export const BODY = {
  wolf: { hip: [-29, -45, 12], mid: [-5, -43, 11.5], chest: [19, -45, 16], leg: 1, belly: .5, fur: 1.6, paw: 'dog' },
  lion: { hip: [-32, -44, 14], mid: [-5, -42, 13.5], chest: [20, -45, 17.5], leg: 1.28, belly: .58, fur: 0, paw: 'cat' },
};
// Eyes are tiny pixel maps: K rim, A iris, D iris in shade, P pupil, W glint.
const EYE = {
  wolf: ['KKK.......', '.KKKKK....', '..KDDPKKK.', '...KAWPKKK', '....KKKK..'],
  lion: ['KKKK......', '.KKKKKKK..', '..KADPDKK.', '..KAAPWK..', '...KKKKKK.'],
};
export const HEAD = {
  wolf: {
    neck: [13, 9.5], at: [45, -67], ear: 'wolf', eye: [7, -4], eyeMap: 'wolf', iris: ['#ffc23a', '#c97a1e'],
    shape: [[-12, -2], [-9, -9], [-1, -12], [7, -9], [12, -5], [23, -3], [27, -1], [27, 3], [22, 4], [14, 3], [8, 5], [5, 9], [1, 12], [-7, 15], [-9, 10], [-15, 10], [-14, 4]],
    planes: [[4, [[-9, -9], [-1, -12], [7, -9], [11, -6], [0, -7]]], [2, [[-12, -1], [-4, -5], [4, -4], [12, -3], [22, -1], [12, 0], [2, 1], [-6, 4], [-13, 5]]], [5, [[4, 1], [12, 0], [24, 1], [26, 3], [22, 4], [14, 3], [8, 5], [5, 9], [1, 12], [-7, 14], [-6, 7]]]],
    nose: [[23, -4], [27, -4], [29, -2], [28, 1], [25, 1]], wrinkles: [[15, -3], [18, -2]],
    lip: [[27, 3], [22, 4], [14, 3], [8, 5], [5, 8]], fangs: [[23, 6, 3], [19, 2, 2], [16, 3, 2], [13, 2, 2], [10, 2, 2]], lipY: 4,
    jaw: { at: [4, 8], rest: .1, tone: 3, p: [[-3, -1], [9, 0], [19, -1], [20, 1], [17, 4], [8, 6], [-1, 6]], teeth: [[17, 5, 2], [13, 2, 2], [10, 2, 2], [7, 2, 2]] },
  },
  lion: {
    neck: [16, 13], at: [43, -64], ear: 'round', eye: [9, -5], eyeMap: 'lion', iris: ['#ffd84f', '#d3922a'],
    shape: [[-13, -3], [-8, -12], [1, -14], [8, -12], [14, -9], [22, -8], [27, -6], [28, -1], [26, 4], [20, 5], [13, 4], [9, 7], [4, 11], [-5, 13], [-13, 7]],
    planes: [[4, [[-8, -12], [1, -14], [8, -12], [14, -9], [22, -8], [21, -5], [12, -6], [2, -9]]], [2, [[-13, 1], [-6, 3], [2, 5], [8, 7], [4, 11], [-5, 13], [-13, 7]]], [5, [[13, -1], [18, -3], [24, -3], [28, -1], [26, 4], [20, 5], [13, 4], [11, 2]]], [5, [[5, 0], [12, 0], [11, 2], [6, 3]]]],
    nose: [[22, -8], [27, -7], [28, -4], [25, -2], [22, -4]], whiskers: [[17, 1], [20, 0], [19, 3]],
    lip: [[26, 4], [20, 5], [13, 4], [9, 7], [6, 9]], fangs: [[23, 7, 3], [19, 2, 2], [16, 2, 2], [13, 2, 2]], lipY: 5,
    jaw: { at: [4, 9], rest: .1, tone: 4, p: [[-3, 0], [9, 0], [20, -1], [22, 2], [20, 6], [12, 8], [-1, 7]], teeth: [[18, 6, 3], [14, 2, 2], [11, 2, 2], [8, 2, 2]] },
  },
};

const LX = L[0];
const REST = { dx: 0, dy: 0, tilt: 0, head: 0, hx: 0, hy: 0, jaw: 0, tail: 0, paw: [0, 0], brow: 0, blink: 0 };
export function draw(g, pose = {}) {
  L = [pose.flip ? -LX : LX, L[1], L[2]];   // keep the sun on the left when the sprite is mirrored
  const p = { ...REST, ...pose }, B = BODY[g.body], D = HEAD[g.head], out = new Layer(), k = B.leg, c = Math.cos(p.tilt), s = Math.sin(p.tilt);
  const b = (x, y) => [GX + p.dx + x * c - (y + 44) * s, GY + p.dy - 44 + x * s + (y + 44) * c];
  const a3 = (v, r) => [...v, r];
  const [hx, hy, hr] = B.hip, [mx, my, mr] = B.mid, [cx, cy, cr] = B.chest;

  const hind = (ox, far) => {
    const F = [GX - 35 + ox, GY], h = b(hx - 1, hy + 3), hock = [F[0] - 4, F[1] - 15], kn = bend(h, hock, 19, 17, -1);
    out.stamp(tube([a3(h, 11 * k ** .5), a3(kn, 6.6 * k), a3(hock, 3.3 * k), a3([F[0] - 1, F[1] - 4], 2.9 * k)], { fur: B.fur * .5 }), g.coat, { far });
    foot(F, far);
  };
  const fore = (ox, far, lift) => {
    const F = [GX + 21 + ox + lift[0], GY + lift[1]], sh = b(cx + 2, cy + 7), wr = [F[0] - 1, F[1] - 8], el = bend(sh, wr, 17, 17, 1);
    out.stamp(tube([a3(sh, 8.5 * k ** .5), a3(el, 5 * k), a3(wr, 3.3 * k), a3([F[0], F[1] - 4], 3 * k)], { fur: B.fur * .3 }), g.coat, { far });
    foot(F, far, lift[1] < -6);
  };
  // Toes and claws. Dogs: narrow foot, dark blunt nails. Cats: broad round foot, pale hooks that shoot out to strike.
  const foot = (F, far, striking) => {
    const cat = B.paw === 'cat', f = P => P.map(([x, y]) => [F[0] + x, F[1] + y]), T = blank();
    poly(T, f(cat ? [[-5, 0], [-5, -4], [-4, -7], [3, -8], [8, -6], [11, -3], [11, 0]] : [[-3, 0], [-3, -4], [-2, -6], [3, -6], [7, -5], [10, -2], [10, 0]]), 3);
    poly(T, f(cat ? [[-3, -6], [3, -8], [8, -6], [10, -4], [4, -5]] : [[-1, -5], [3, -6], [7, -5], [9, -3], [3, -4]]), 4);
    const toes = cat ? [3, 7, 11] : [3, 6, 10];
    for (const x of toes.slice(0, 2)) poly(T, f([[x, -4], [x + 1.2, -4], [x + 1.2, 0], [x, 0]]), 1);
    out.stamp(T, g.coat, { far });
    toes.forEach((x, i) => {
      if (striking) out.stamp(poly(blank(), f(cat ? [[10 - i * 3, -8 + i * 4], [14 - i * 3, -7 + i * 4], [18 - i * 3, -2 + i * 4], [13 - i * 3, -5 + i * 4]] : [[9 - i * 2.5, -5 + i * 3], [13 - i * 2.5, -4 + i * 3], [16 - i * 2.5, 0 + i * 3], [12 - i * 2.5, -2 + i * 3]]), 5), 'bone');
      else out.stamp(poly(blank(), f(cat ? [[x - 2, -2], [x, -2], [x + 1, 1], [x - 1, 1]] : [[x - 1, -2], [x + 1, -2], [x + 2, 1], [x, 1]]), cat ? 5 : 0), 'bone', { line: false, far: cat ? far : 0 });
    });
  };
  const tail = () => {
    const [x, y] = b(hx - hr + 3, hy - 5), w = p.tail;
    if (g.tail === 'brush') out.stamp(tube([[x, y, 4], [x - 11, y + 5 - w * 12, 6.5], [x - 19, y + 17 - w * 26, 7], [x - 23 + w * 3, y + 32 - w * 44, 1.5]], { fur: 2, belly: .45 }), g.coat);
    else {
      const e = [x - 27 + w * 6, y + 2 - w * 34];
      out.stamp(tube([[x + 1, y, 3], [x - 13, y + 13 - w * 10, 2.3], [x - 25, y + 14 - w * 22, 2], [...e, 2]], { hatch: 0 }), g.coat);
      out.stamp(tube([[e[0] + 1, e[1] + 2, 3], [e[0] - 2, e[1] - 4, 4.4], [e[0] - 1, e[1] - 11, 1]], { fur: 1.6 }), g.mane || g.coat);
    }
  };
  // Mutations grow out of the body, so they follow every pose.
  const M = g.mut || [], glow = Math.sin((p.tick || 0) * .35) > 0 ? 0 : 1;
  const back = t => { const S = spline([a3(b(hx, hy), hr), a3(b(mx, my), mr), a3(b(cx, cy), cr)]), q = S[Math.round(t * (S.length - 1))]; return [q[0], q[1] - q[2], q[2]]; };
  if (M.includes('stinger')) {
    const [x, y] = b(hx - hr + 4, hy - 4), w = p.tail, P = [[x, y, 5.5], [x - 14, y - 6, 5], [x - 21, y - 21, 4.6], [x - 16 + w * 12, y - 36, 4.2], [x - 2 + w * 30, y - 44 + w * 8, 3.6]], S = spline(P, 40);
    for (let i = 0; i < S.length; i += 15) out.stamp(tube([[S[i][0], S[i][1], S[i][2]], [S[Math.min(i + 5, S.length - 1)][0], S[Math.min(i + 5, S.length - 1)][1], S[i][2] - .4]], { hatch: 0 }), 'chitin');
    const e = P[4]; out.stamp(tube([[e[0] + 3, e[1], 4.4], [e[0] + 8, e[1] + 2, 3.6]], { hatch: 0, add: glow }), 'venom');
    out.stamp(poly(blank(), [[e[0] + 9, e[1] - 2], [e[0] + 19, e[1] + 8], [e[0] + 8, e[1] + 5]], 5), 'bone');
  } else tail();
  if (M.includes('spines')) for (let i = 0; i < 8; i++) { const [x, y] = back(.06 + i * .125), n = 9 + 7 * Math.sin((i + 1) / 9 * Math.PI); out.stamp(poly(poly(blank(), [[x - 3, y + 5], [x - 6, y - n], [x + 4, y + 5]], 3), [[x - 3, y + 5], [x - 6, y - n], [x - 1, y + 5]], 5), 'bone'); }
  hind(13, 1); fore(12, 1, [0, 0]);
  out.stamp(tube([a3(b(hx, hy), hr), a3(b(mx, my), mr), a3(b(cx, cy), cr)], { belly: B.belly, fur: B.fur, mark: g.saddle ? (x, y, v, t, n) => n < -.35 + ((x * 3 + y) % 5) * .05 ? Math.max(1, v - 1) : v : null }), g.coat);
  if (M.includes('plates')) for (let i = 0; i < 6; i++) { const [x, y, R] = back(.05 + i * .17); out.stamp(tube([[x - 3, y + R * .75, 4], [x - 1, y + R * .3, 6.5], [x + 2, y + 1, 5.5]], { hatch: 0 }), 'chitin'); }
  if (M.includes('venom')) for (const V of [[[-24, -47], [-14, -41], [-8, -45], [4, -39], [14, -44]], [[-12, -41], [-6, -34], [3, -33]]]) { const T = blank(); spline(V.map(v => [...b(...v), 1])).forEach(q => { const i = (q[1] | 0) * W + (q[0] | 0); T[i] = 3 + glow; }); out.stamp(T, 'venom', { line: false }); }
  if (M.includes('lights')) for (let i = 0; i < 7; i++) { const [x, y, R] = back(.08 + i * .14); out.stamp(tube([[x, y + R * (i % 2 ? .75 : 1.1), i % 2 ? 2.4 : 3.6], [x + 1, y + R * (i % 2 ? .75 : 1.1), i % 2 ? 2.4 : 3.6]], { hatch: 0, add: (i + ((p.tick || 0) >> 2)) % 3 ? 1 : 3 }), 'glow', { line: false }); }
  hind(-4, 0); fore(-3, 0, p.paw);

  // neck and head
  const [ax, ay] = D.at, N = b(cx + 4, cy - 5), A = b(ax, ay); A[0] += p.hx; A[1] += p.hy;
  out.stamp(tube([a3(N, D.neck[0]), a3([lerp(N[0], A[0], .55), lerp(N[1], A[1], .5)], (D.neck[0] + D.neck[1]) / 2), a3([A[0] - 5, A[1] + 3], D.neck[1])], { fur: g.mane ? 0 : 2.2, belly: .62 }), g.coat, { line: false });
  const hc = Math.cos(p.head + p.tilt), hs = Math.sin(p.head + p.tilt), h = ([x, y]) => [A[0] + x * hc - y * hs, A[1] + x * hs + y * hc];
  if (g.mane) {
    const ring = (R, n, tone, ox, oy, depth, turn) => { const P = []; for (let i = 0; i < n * 2; i++) { const a = i / (n * 2) * Math.PI * 2 + turn, r = i % 2 ? R - depth : R * (1 + .08 * Math.sin(i * 2.4)); P.push(h([ox + Math.cos(a) * r * .92, oy + Math.sin(a) * r * 1.08])); } return [P, tone]; };
    const T = blank(); for (const [P, t] of [ring(29, 15, 1, -11, 7, 6, .1), ring(25, 14, 2, -11, 5, 6, .3), ring(20, 12, 3, -10, 2, 5, .0), ring(15, 11, 4, -9, -2, 5, .2)]) poly(T, P, t);
    out.stamp(T, g.mane);
  }
  const ear = (ox, far) => {
    const T = blank();
    if (D.ear === 'wolf') { poly(T, [[-10, -7], [-9, -23], [-6, -21], [2, -10]].map(v => h([v[0] + ox, v[1]])), 3); poly(T, [[-7, -9], [-7, -19], [-1, -10]].map(v => h([v[0] + ox, v[1]])), 1); }
    else { poly(T, [[-9, -9], [-10, -16], [-6, -19], [-1, -18], [1, -12]].map(v => h([v[0] + ox, v[1]])), 3); poly(T, [[-7, -11], [-7, -15], [-3, -16], [-2, -12]].map(v => h([v[0] + ox, v[1]])), 1); }
    out.stamp(T, g.coat, { far });
  };
  ear(7, 1);
  if (M.includes('venom')) { out.stamp(tube([a3(h([-6, 11]), 5), a3(h([1, 14]), 6.5), a3(h([7, 10]), 4)], { hatch: 0, add: glow }), 'venom'); }
  // The mouth is always a little open: gap, jaw and lower teeth behind, then the skull, lip line and upper fangs in front.
  const J = D.jaw, open = Math.min(1, Math.max(0, p.jaw) / .3), ja = J.rest * open + p.jaw, jc = Math.cos(ja), js = Math.sin(ja), j = ([x, y]) => h([J.at[0] + x * jc - y * js, J.at[1] - 3 * (1 - open) + x * js + y * jc]);
  // A tooth is a curved spike: wide at the gum, one pixel at the tip, leaning back toward the throat.
  const tooth = (to, x, y, len, w) => { const T = blank(); for (let q = 0, n = Math.abs(len) * 2; q <= n; q++) { const u = q / n, half = w / 2 * (1 - u) ** .8, [cx, cy] = to([x - 1.5 * u * u, y + len * u]); for (let a = -half; a <= half; a += .5) { const X = Math.round(cx + a), Y = Math.round(cy); if (X >= 0 && Y >= 0 && X < W && Y < H) T[Y * W + X] = 5; } } out.stamp(T, 'bone', { line: false }); };
  out.stamp(poly(blank(), [h([5, 2]), h([D.fangs[0][0] + 2, D.lipY - 3]), j([J.teeth[0][0] + 2, 2]), j([0, 3])], 0), 'mouth', { line: false });
  if (p.jaw > .2) out.stamp(poly(blank(), [j([3, -3]), j([10, -4]), j([15, -2]), j([15, 1]), j([3, 1])], 3), 'mouth', { line: false });
  out.stamp(poly(blank(), J.p.map(j), J.tone), g.coat);
  if (open > .3) [[J.teeth[0][0], 5.5, 3], [J.teeth[0][0] - 5, 2.6, 1.4], [J.teeth[0][0] - 9, 2.6, 1.4]].forEach(([x, len, w]) => tooth(j, x, 0, -len, w));
  const T = poly(blank(), D.shape.map(h), 3); for (const [t, P] of D.planes) poly(T, P.map(h), t);
  out.stamp(T, g.coat);
  const dots = (P, tone) => { const T = blank(); for (const [x, y] of P) T[(y | 0) * W + (x | 0)] = tone; out.stamp(T, g.coat, { line: false }); };
  dots(spline(D.lip.map(v => [...h(v), 1])), 0);
  if (open > .3) { const f = D.fangs[0][0]; for (const [x, len, w] of [[f - 1, 8.5, 3.6], [f - 6, 3, 1.5], [f - 10, 3.4, 1.5], [f - 14, 2.6, 1.4]]) tooth(h, x, D.lipY, len, w); }
  else { tooth(h, D.fangs[0][0] - 2, D.lipY, 4.5, 3.4); tooth(h, D.fangs[2][0] - 1, D.lipY, 2, 2.2); }
  if (D.whiskers) dots(D.whiskers.map(h), 2);
  if (D.wrinkles) dots(D.wrinkles.flatMap(([x, y]) => [h([x, y]), h([x + .6, y + 1]), h([x + 1.2, y + 2])]), 1);
  ear(0, 0);
  out.stamp(poly(blank(), D.nose.map(h), 0), g.coat, { line: false });

  // colour, then a tinted outline around the whole animal
  const px = new Uint8ClampedArray(W * H * 4), RGB = {}, get = n => RGB[n] ||= PAL(n).map(hex);
  const put = (x, y, col) => { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= W || y >= H) return; const i = (y * W + x) * 4; px[i] = col[0]; px[i + 1] = col[1]; px[i + 2] = col[2]; px[i + 3] = 255; };
  for (let i = 0; i < W * H; i++) if (out.t[i] >= 0) put(i % W, i / W | 0, get(out.ramps[out.r[i]])[out.t[i]]);
  const solid = (x, y) => x >= 0 && y >= 0 && x < W && y < H && out.t[y * W + x] >= 0, ink = get(g.coat)[0];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (!solid(x, y) && (solid(x - 1, y) || solid(x + 1, y) || solid(x, y - 1) || solid(x, y + 1))) put(x, y, ink);
  const [ex, ey] = h(D.eye), E = EYE[D.eyeMap], col = { K: hex('#120d1c'), A: hex(D.iris[0]), D: hex(D.iris[1]), P: hex('#120d1c'), W: hex('#fffbe8') };
  for (let y = -7; y <= 7; y++) for (let x = -9; x <= 9; x++) {
    const X = Math.round(ex) + x, Y = Math.round(ey) + y, u = Math.round(x * hc + y * hs) + 5, v = Math.round(-x * hs + y * hc) + 3, q = E[v]?.[u];
    if (q && q !== '.') put(X, Y, p.blink && q !== 'K' ? col.K : col[q]);
  }
  return px;
}
const EXTRA = { venom: ['#12302c', '#1c5a43', '#2f9150', '#6ccb4f', '#bdf06a', '#f3ffc0'], chitin: ['#1d1426', '#3d2440', '#6a3a55', '#985a66', '#c98a7c', '#efc6a4'], glow: ['#10284a', '#1b5c8c', '#2aa3c4', '#5fe0e0', '#b4fff0', '#ffffff'], mouth: ['#2a0d1e', '#4d1530', '#8d2741', '#cf5462', '#ee8d86', '#ffc4b0'], bone: ['#3a3048', '#6b6072', '#a89ca0', '#d8cec2', '#f2ecdc', '#fffbee'] };
const PAL = n => RAMP[n] || EXTRA[n];
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));

export const BEASTS = {
  wolf: { name: 'wolf', body: 'wolf', head: 'wolf', tail: 'brush', coat: 'wolf', saddle: 1 },
  lion: { name: 'lion', body: 'lion', head: 'lion', tail: 'tuft', coat: 'lion', mane: 'lionMane' },
  liowolf: { name: 'liowolf', body: 'lion', head: 'wolf', tail: 'tuft', coat: 'mix', mane: 'mixMane', saddle: 1 },
  venomwolf: { name: 'venom liowolf', body: 'lion', head: 'wolf', tail: 'tuft', coat: 'mix', mane: 'mixMane', saddle: 1, mut: ['spines', 'venom'] },
  stingwolf: { name: 'sting wolf', body: 'wolf', head: 'wolf', tail: 'brush', coat: 'wolf', saddle: 1, mut: ['plates', 'stinger'] },
  glowlion: { name: 'glow lion', body: 'lion', head: 'lion', tail: 'tuft', coat: 'lion', mane: 'lionMane', mut: ['lights'] },
};
