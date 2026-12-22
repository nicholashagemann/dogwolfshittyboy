import { draw, BEASTS, W, H, GX, GY } from '../../beast.js';
import { mutate } from '../../mutations.js';
import { lick, LICK } from '../../lick.js';
import { feast, FEAST } from '../../feast.js';
import { motionPose } from './poses.js';
import { hash, line } from './pixels.js';
// D1: your own animal doing it, and the enemy's own head, body, legs and tail to aim at.
const shot = (gene, pose) => { const out = {}, px = draw(gene, { tick: 10, ...pose, out }).slice(), c = document.createElement('canvas'); c.width = W; c.height = H; c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(px), W, H), 0, 0); return [c, out]; };
const played = (play, { width, height }, frame) => { const c = document.createElement('canvas'); c.width = width; c.height = height; play(c.getContext('2d'), frame); return [c, {}]; };
export const crop = (source, x, y, w, h, flip = false) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; if (flip) { g.translate(w, 0); g.scale(-1, 1); } g.drawImage(source, -Math.round(x), -Math.round(y)); return c; };
const { bull, skunk, horse, wolf } = BEASTS;
const by = (point, dx = 0, dy = 0) => (out, w, h) => [out[point][0] - w / 2 + dx, out[point][1] - h / 2 + dy];
// colours, then the picture, then where to look
export const DEEDS = {
  guard: ['#2f78a8', '#184362', () => shot(bull, { head: .8, hy: 13, hx: 4, dy: 6, tilt: .08, glare: true }), by('head', 10, 2)],
  focus: ['#54418a', '#33265c', () => shot(bull, { glare: true }), by('eye', 5, 2)],
  flee: ['#7d5b2c', '#472f10', () => shot(bull, { ...motionPose('pounce', 5), turn: -1, glare: true }), by('eye', 4, 6), true, (put, w, h) => { for (const [x, y, r] of [[w - 4, h - 6, 5], [w - 12, h - 2, 4]]) for (let k = -r; k <= r; k++) { const q = Math.sqrt(r * r - k * k); put(x - q, y + k, q * 2, 1, k < 0 ? '#e0c69a' : '#c4a472'); } }],
  head: ['#4a3a63', '#2a2040', () => shot(skunk, {}), by('head', 4, 9), true], body: ['#4a3a63', '#2a2040', () => shot(skunk, {}), by('body', 0, 12), true],
  legs: ['#4a3a63', '#2a2040', () => shot(skunk, {}), (o, w, h) => [GX - w / 2 - 6, GY - 26], true], tail: ['#4a3a63', '#2a2040', () => shot(skunk, {}), by('tail', 2, 14), true],
  lick: ['#a8465f', '#641f33', () => played(lick(bull), LICK, LICK.lands[1] + 2), (o, w, h) => [LICK.width / 2 - w / 2 + 6, 172]],
  feast: ['#9c2b33', '#57121b', () => played(feast(bull, skunk), FEAST, 46), (o, w, h) => [FEAST.width / 2 - w / 2 - 8, FEAST.height - h - 6]],
  stalk: ['#2f6b3a', '#173c1e', () => shot(bull, { dy: 14, head: .34, hy: 16, hx: 8, glare: true, tilt: .06 }), by('head', 0, 2), false, (put, w, h) => { for (let x = 0; x < w; x += 2) { const t = h * (.3 + hash(x) * .42), c = ['#3f7d35', '#2d5f2a', '#54963f'][Math.floor(hash(x, 4) * 3)]; line(put, x, h, x + (hash(x, 2) - .5) * 8, h - t, c, 2); } }],
  retreat: ['#5d5470', '#352e44', () => shot(bull, { tail: .5 }), by('tail', 10, 0), true],
  begin: ['#b8621a', '#6d350a', () => shot(bull, { ...motionPose('howl', 6) }), by('head', -4, 4)],
  union: ['#6f4bb0', '#3e2670', () => { const a = shot(wolf, {})[1], [p] = shot(wolf, {}), [q, b] = shot(horse, {}), c = document.createElement('canvas'); c.width = 110; c.height = 80; const g = c.getContext('2d'); g.drawImage(p, 34 - a.head[0], 50 - a.head[1]); g.translate(110, 0); g.scale(-1, 1); g.drawImage(q, 32 - b.head[0], 34 - b.head[1]); return [c, {}]; }, (o, w, h) => [55 - w / 2, 44 - h / 2]],
  brags: ['#b07d1c', '#694708', () => shot(bull, { head: -.35, hy: -6, blink: true }), by('head', 2, -4), false, (put) => { for (const [x, y] of [[8, 8], [70, 10], [62, 40], [77, 28], [16, 20]]) { put(x, y - 2, 1, 5, '#ffe9a0'); put(x - 2, y, 5, 1, '#ffe9a0'); } }],
  record: ['#66606f', '#38343f', () => shot(bull, { fallen: true }), (o, w, h) => [GX - w / 2 + 34, GY - h + 4]],
  heal: ['#23804a', '#14502d', () => shot(bull, { head: -.3, hy: -4, blink: true }), by('head', -6, 0), false, (put) => { for (const [x, y, r] of [[66, 12, 3], [76, 26, 2], [58, 30, 2]]) for (const [g, c] of [[1, '#123d24'], [0, '#b9f28a']]) { put(x - r - g, y - g, r * 2 + 1 + g * 2, 1 + g * 2, c); put(x - g, y - r - g, 1 + g * 2, r * 2 + 1 + g * 2, c); } }],
};
const TAKEN = {};
export const deed = (id, w, h) => { const [, , make, look, back, over] = DEEDS[id], [source, out] = TAKEN[id] ??= make(), c = crop(source, ...look(out, w, h), w, h, back); if (over) { const g = c.getContext('2d'); over((x, y, a, b, k) => { g.fillStyle = k; g.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(a)), Math.max(1, Math.round(b))); }, w, h); } return c; };
const NEAR = { mammoth: .28, smilodon: .52, grizzly: .55, bull: .5 }; // where its eye is, across the picture
// an animal's head, looking left or right
export const face = (id, w, h, flip = false) => { const [source, out] = TAKEN[`face ${id}`] ??= shot(BEASTS[id], {}); const [x, y] = out.eye; return crop(source, x - w * (NEAR[id] ?? .45), y - h * .42, w, h, flip); };
// a whole animal as a shadow, small; lit: which part glows
export const shadow = (id, high, colour, { lit = null, glow = '#ffd268', flip = false, pose = {} } = {}) => {
  const [source, out] = shot(BEASTS[id], pose), px = source.getContext('2d').getImageData(0, 0, W, H).data; let l = W, r = 0, t = H, b = 0;
  for (let i = 0; i < W * H; i++) if (px[i * 4 + 3]) { const x = i % W, y = i / W | 0; l = Math.min(l, x); r = Math.max(r, x); t = Math.min(t, y); b = Math.max(b, y); }
  const s = (b - t + 1) / high, c = document.createElement('canvas'); c.width = Math.ceil((r - l + 1) / s); c.height = high; const g = c.getContext('2d'), where = ['head', 'body', 'legs', 'tail'];
  const spot = (p, x, y) => { const [a, q] = out[p]; return p === 'legs' ? (y > q - 12 ? 0 : 999) : Math.hypot(x - a, y - q) / (p === 'body' ? 1.5 : 1); };
  for (let y = 0; y < high; y++) for (let x = 0; x < c.width; x++) { const X = Math.round(l + (x + .5) * s), Y = Math.round(t + (y + .5) * s); if (!px[(Y * W + X) * 4 + 3]) continue; const near = where.reduce((a, p) => (spot(p, X, Y) < spot(a, X, Y) ? p : a), 'body'); g.fillStyle = near === lit ? glow : colour; g.fillRect(flip ? c.width - 1 - x : x, y, 1, 1); }
  return c;
};
