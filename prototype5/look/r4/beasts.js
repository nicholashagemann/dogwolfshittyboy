import * as kit from './kit.js';
import { canvas, putter, recolour, scatter, mix, rgb, line, hash } from './px.js';
// Close-ups of real animals, in the middle of the real move, at their true size: never shrunk, never smoothed.
const { SHEET: { w: W, h: H, x: GX, y: GY } } = kit;
const ME = {}; export const me = (id) => ME[id] ??= kit.fighter(kit.born(kit.purebred(id)), 'player');
const SHOTS = new Map();
// pose: where in which motion. Turned round, it looks the other way.
export const shot = (id, pose) => { const key = id + JSON.stringify(pose); if (SHOTS.has(key)) return SHOTS.get(key); const out = {}, back = pose.turned, px = kit.draw(kit.geneOf(me(id).creature), { ...pose, flip: !!back, out }).slice(), c = canvas(W, H), g = c.getContext('2d'); g.putImageData(new ImageData(new Uint8ClampedArray(px), W, H), 0, 0);
  if (!back) { const r = { c, out }; SHOTS.set(key, r); return r; } const m = canvas(W, H), q = m.getContext('2d'); q.translate(W, 0); q.scale(-1, 1); q.drawImage(c, 0, 0); for (const k in out) out[k] = [W - out[k][0], out[k][1]]; const r = { c: m, out }; SHOTS.set(key, r); return r; };
const stage = (motion, t) => kit.poseFor({ kind: 'acting', motion, t }, 1, 10, 0);
const WHEN = { bite: 6, snap: 6, nip: 5, chomp: 7, hamstring: 6, swipe: 6, flurry: 5, maul: 6, punch: 7, buck: 7, chop: 6, stomp: 6, slam: 7, butt: 8, crash: 8, pounce: 7, rump: 8, hook: 8, charge: 8, spray: 6, beat: 5, howl: 8, moonsong: 11, roar: 6, growl: 8, glare: 8, guard: 6, rampage: 6, vanish: 9 };
const LIMB = { swipe: 'paw', flurry: 'paw', maul: 'paw', punch: 'paw', chop: 'paw', stomp: 'paw', buck: 'rear' };
// where the moving foot is: whatever changes when only that foot stays down
const foot = (id, pose, limb) => { const px = (p) => shot(id, p).c.getContext('2d').getImageData(0, 0, W, H).data, a = px(pose), b = px({ ...pose, [limb]: [0, 0, 0] }); let n = 0, sx = 0, sy = 0; const pts = []; for (let i = 0; i < W * H; i++) if (a[i * 4 + 3] && (a[i * 4] !== b[i * 4] || a[i * 4 + 3] !== b[i * 4 + 3])) pts.push([i % W, i / W | 0]); if (!pts.length) return [GX + 20, GY - 20]; const far = Math.max(...pts.map(([x]) => x)); for (const [x, y] of pts) if (x > far - 22) { n++; sx += x; sy += y; } return [sx / n, sy / n]; };
export const move = (id, slot) => { const c = me(id).creature, name = kit.motionOf(c, slot), pose = stage(name, WHEN[name]), { out } = shot(id, pose); const at = LIMB[name] ? foot(id, pose, LIMB[name]) : ['bite', 'snap', 'nip', 'chomp', 'hamstring'].includes(name) ? out.mouth ?? out.head : ['howl', 'moonsong', 'growl', 'glare', 'roar', 'butt', 'hook', 'charge'].includes(name) ? out.head : ['spray', 'rump'].includes(name) ? out.tail : name === 'guard' ? [(out.head[0] * 2 + out.body[0]) / 3, (out.head[1] * 2 + out.body[1]) / 3] : [(out.head[0] + out.body[0]) / 2, (out.head[1] + out.body[1]) / 2]; return { pose, at, name }; };
export const crop = (source, x, y, w, h, flip = false) => { const c = canvas(w, h), g = c.getContext('2d'); if (flip) { g.translate(w, 0); g.scale(-1, 1); } g.drawImage(source, -Math.round(x), -Math.round(y)); return c; };
// a: full colour, breaking up towards the words. b: in the button's own colour. c: full colour behind everything, but dim. d: a dark window on the right, cut off sharply
export const closeUp = (way, id, slot, [face, ledge], w, h) => {
  const { pose, at: [x, y] } = move(id, slot), src = shot(id, pose).c, light = (r, g, b) => (r * .3 + g * .59 + b * .11) / 255;
  if (way === 'a') { const v = 60, c = crop(src, x - v * .56, y - h / 2, v, h); scatter(c, (a) => (a - .06) * 2.6); const all = canvas(w, h); all.getContext('2d').drawImage(c, w - v, 0); return all; }
  const c = crop(src, x - w * .62, y - h / 2, w, h);
  if (way === 'b') { const tones = [mix(ledge, '#000000', .12), mix(face, ledge, .75), mix(face, ledge, .35), mix(face, '#ffffff', .1), mix(face, '#ffffff', .3)].map(rgb); return recolour(c, (r, g, b) => tones[Math.min(4, Math.floor(light(r, g, b) * 5.6))]); }
  if (way === 'c') { const f = rgb(face); return recolour(c, (r, g, b) => [r, g, b].map((v, i) => v * .5 + f[i] * .5 - 10)); }
  // d: a window cut into the button, its edge in steps
  const v = 56, win = crop(src, x - v * .5, y - h / 2, v, h), all = canvas(w, h), p = putter(all.getContext('2d')), night = mix(ledge, '#0c0818', .45); for (let k = 0; k < h; k++) { const from = w - v + 12 - Math.floor(k / 3) * 1 + 0; p(from, k, v, 1, night); } for (let k = 0; k < 7; k++) line(p, w - 4, h / 2, w - 44, k * 7 - 6, mix(night, face, .4), 2);
  const g = all.getContext('2d'); g.drawImage(win, w - v, 0); for (let k = 0; k < h; k++) { const from = w - v + 12 - Math.floor(k / 3); g.clearRect(0, k, from, 1); p(from, k, 2, 1, mix(face, '#ffffff', .45)); } return all;
};
// an animal doing something quiet, for the other buttons
export const own = (id, pose, spot, w, h, { flip = false, dx = 0, dy = 0 } = {}) => { const { c, out } = shot(id, { tick: 10, ...pose }), [x, y] = spot === 'feet' ? [GX, GY] : out[spot]; return crop(c, x - w / 2 + dx, y - h / 2 + dy, w, h, flip); };
const PLAYED = new Map(); export const played = (key, make, size, frame) => { if (PLAYED.has(key)) return PLAYED.get(key); const c = canvas(size.width, size.height); make()(c.getContext('2d'), frame); PLAYED.set(key, c); return c; };
export const licking = (id) => played(`lick ${id}`, () => kit.lick(kit.geneOf(me(id).creature)), kit.LICK, kit.LICK.lands[1] + 2);
export const eating = (id, prey) => played(`eat ${id}`, () => kit.feast(kit.geneOf(me(id).creature), kit.geneOf(me(prey).creature)), kit.FEAST, 46);
