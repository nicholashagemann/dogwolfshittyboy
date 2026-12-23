// Eating what you beat: the loser lies flat with crossed-out eyes, and the winner pulls it apart down to the ribs.
import { draw, FINE, flat, BODY, HEAD, W, H, GX, GY } from './beast.js';

const TABLE = { width: 560, height: 250 }; // in steps; a step is FINE dots
export const FEAST = { width: TABLE.width * FINE, height: TABLE.height * FINE, frames: 92 };
const BITES = 5, WALK = 12, EACH = 12, DONE = WALK + BITES * EACH;
const ease = t => t * t * (3 - 2 * t), seg = (t, a, b) => ease(Math.max(0, Math.min(1, (t - a) / (b - a))));
const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
const RED = ['#6a0f1e', '#a81a26', '#dc3a34', '#f0605a'].map(hex), BONE = hex('#f2ecdc'), SHADE = hex('#a89ca0'), INK = hex('#1b1230');
const chance = i => { const v = Math.sin(i * 127.1) * 43758.5; return v - Math.floor(v); };

// The loser, and the shape of its trunk column by column.
const lay = foe => {
  const B = foe.bodyData || BODY[foe.body], D = foe.headData || HEAD[foe.head], S = (foe.size || 1) * FINE, spine = [B.hip, B.mid, B.chest];
  const pose = flat(foe), { dy } = pose, px = draw(foe, pose), solid = (x, y) => px[(y * W + x) * 4 + 3] > 0;
  px.fill(0, (GY + 1) * W * 4); // nothing sinks into the floor
  const at = v => Math.round(GX + v * S), from = at(B.hip[0] - B.hip[2] * .3), to = at(B.chest[0] + B.chest[2] * .3), top = {}, low = {};
  const edge = (x, side) => { const u = (x - GX) / S, [a, b] = u < spine[1][0] ? [spine[0], spine[1]] : [spine[1], spine[2]], t = Math.max(0, Math.min(1, (u - a[0]) / (b[0] - a[0]))), mid = a[1] + (b[1] - a[1]) * t, thick = a[2] + (b[2] - a[2]) * t; return Math.round(GY + (mid + dy + side * thick) * S); };
  for (let x = from - 14 * FINE; x <= to + 14 * FINE; x++) { let y = edge(x, -1); if (!solid(x, y - 12 * FINE)) while (solid(x, y - 1)) y--; while (y < GY && !solid(x, y)) y++; top[x] = y; low[x] = Math.min(GY - 1, edge(x, 1)); } // humps and shells count, antlers in front do not
  return { px, from, to, top, low, S, mid: (from + to) / 2 | 0 };
};
// Every bite takes a round piece of flesh and leaves the spine and ribs.
const eaten = ({ px, from, to, top, low, S }, bites) => {
  const out = px.slice(), R = (to - from) / BITES * .62 + 3 * FINE;
  for (let x = from - 10 * FINE; x <= to + 10 * FINE; x++) for (let y = top[x] || 0; y <= (low[x] || 0); y++) {
    const i = (y * W + x) * 4; if (!px[i + 3]) continue;
    let gone = -9; for (let n = 0; n < bites; n++) { const cx = from + (n + .5) * (to - from) / BITES, deep = (low[Math.round(cx)] - top[Math.round(cx)]) * .92, d = 1 - Math.hypot((x - cx) / (R * 1.12), Math.max(0, y - top[x]) / (deep * 1.06)) - .1 * chance(x * 3 + y) * (y - top[x] > 3 * FINE); gone = Math.max(gone, d); }
    if (gone < -.14) continue;
    if (gone < 0 && y - top[x] < low[x]) { [out[i], out[i + 1], out[i + 2]] = RED[1 + (x + y) % 3]; continue; }
    const v = (y - top[x]) / FINE, bend = Math.round((v / 9) ** 2 * 1.5 * FINE) / FINE, rib = ((x / FINE + bend) % 8 + 8) % 8, row = Math.floor(v), spine = row >= 2 && row <= 4, knob = (row === 1 || row === 5) && x / FINE % 4 < 2, last = v > (low[x] - top[x]) / FINE * (.8 - .3 * Math.abs((x - from) / (to - from) * 2 - 1) ** 2);
    if (spine || knob || (rib < 2 && row > 4 && !last)) { [out[i], out[i + 1], out[i + 2]] = (rib >= 1 && rib < 2) || row === 4 ? SHADE : BONE; } else if (row > 5 && !last && (Math.floor(x / FINE) + Math.floor(y / FINE) * 3) % 23 === 0) { [out[i], out[i + 1], out[i + 2]] = RED[1]; } else out[i + 3] = 0;
  }
  return out;
};
// What is left when nothing more can be got off it: one sheet, like draw() makes.
export const remains = foe => eaten(lay(foe), BITES);
const sheet = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; };

export const feast = (eater, foe) => {
  const w = W / FINE, h = H / FINE, floor = GY / FINE; // the scene is laid out in steps
  const you = { ...eater, headData: { ...(eater.headData || HEAD[eater.head]), tongue: undefined } }; // no tongues at the table
  const laid = lay(foe), it = { from: laid.from / FINE, to: laid.to / FINE, mid: Math.floor(laid.mid / FINE), top: x => laid.top[Math.round(x * FINE)] / FINE }, layers = Array.from({ length: BITES + 1 }, (_, n) => { const c = sheet(); c.getContext('2d').putImageData(new ImageData(eaten(laid, n), W, H), 0, 0); return c; });
  const D = { reach: -.9 * (you.headData || HEAD[you.head]).at[1] }; // how far its head can come down
  const me = sheet(), mg = me.getContext('2d'), rest = {}; draw(you, { out: rest });
  const down = TABLE.height - 14 - floor, foeX = 300 - it.from, biteX = n => foeX + it.from + (n + .5) * (it.to - it.from) / BITES;
  return (g, frame) => {
    const t = Math.min(frame, FEAST.frames - 1), n = Math.max(0, Math.min(BITES - 1, Math.floor((t - WALK) / EACH))), u = t < WALK || t >= DONE ? 0 : (t - WALK) % EACH / EACH, bites = t < WALK ? 0 : t >= DONE ? BITES : n + (u > .42 ? 1 : 0);
    const dip = t < WALK ? seg(t, 4, WALK) * .55 : t >= DONE ? .55 * (1 - seg(t, DONE, DONE + 6)) : .55 + .45 * seg(u, .05, .36) - .45 * seg(u, .5, .75), jaw = t < WALK || t >= DONE ? 0 : u < .3 ? .5 * seg(u, 0, .2) : u < .42 ? .5 * (1 - seg(u, .3, .42)) : .07 + .1 * Math.max(0, Math.sin(u * 40));
    const burp = t >= DONE + 9 && t < DONE + 15, target = [biteX(n), it.top(biteX(n) - foeX) + down + 6], wide = target[0] - (t < DONE ? 0 : 4), pose = { tick: t, tail: Math.sin(t * .5) * .3, jaw: burp ? .5 : jaw, head: .62 * dip - (burp ? .22 : 0), tilt: .07 * dip, dy: 3 * dip, blink: t >= DONE + 5 && t < DONE + 9, out: {} };
    draw(you, pose); pose.out.mouth = pose.out.mouth.map(v => v / FINE); const lack = target[1] - down - pose.out.mouth[1], S = you.size || 1; pose.hy = Math.max(-20, Math.min(D.reach, lack / S)) * dip; pose.hx = 5 * dip;
    const px = draw(you, pose); pose.out.mouth = pose.out.mouth.map(v => v / FINE); const x0 = Math.round(wide - pose.out.mouth[0] - (t < WALK ? 30 * (1 - seg(t, 0, WALK)) : 0)), mouth = [x0 + pose.out.mouth[0], down + pose.out.mouth[1]];
    mg.putImageData(new ImageData(px, W, H), 0, 0); g.save(); g.scale(FINE, FINE); g.imageSmoothingEnabled = false; g.clearRect(0, 0, TABLE.width, TABLE.height);
    const dot = (x, y, c, w = 1, h = w) => { g.fillStyle = `rgb(${c})`; g.fillRect(Math.round(x), Math.round(y), w, h); }, ground = down + floor;
    if (bites) for (let i = -8 * bites; i < 8 * bites; i++) if (chance(i) > .12 || Math.abs(i) < 5 * bites) dot(foeX + it.mid + i, ground - 1 + (i % 3 ? 0 : 1), RED[Math.abs(i) > 5 * bites ? 0 : 1], 1, 2);
    g.drawImage(layers[bites], foeX, down, w, h); g.drawImage(me, x0, down, w, h);
    for (let b = 0; b < bites; b++) for (let i = 0; i < 7; i++) { // crumbs of the last bites, arcing to the floor
      const age = (t - WALK - b * EACH - EACH * .42) / 11; if (age < 0 || age > 1.3 + i * .2) continue; const a = Math.min(1, age), vx = (chance(b * 9 + i) - .5) * 60, up = 18 + 22 * chance(b * 5 + i * 3), x = biteX(b) + vx * a, y = Math.min(ground - 2, it.top(biteX(b) - foeX) + down - up * 4 * a * (1 - a) + (ground - it.top(biteX(b) - foeX) - down) * a * a);
      dot(x - 1, y - 1, INK, i % 3 ? 3 : 4, i % 3 ? 3 : 4); dot(x, y, i % 4 === 3 ? BONE : RED[2 + i % 2], i % 3 ? 1 : 2);
    }
    if (burp) { const q = (t - DONE - 9) / 6; for (let i = 0; i < 6; i++) { const r = 2 + (1 - Math.abs(i - 3) / 3) * 3 * q; dot(mouth[0] + 4 + i * 3 * q + q * 8, mouth[1] - 3 - q * 7 + (i % 2) * 4 - r / 2, i % 2 ? [190, 226, 120] : [150, 198, 90], Math.ceil(r)); } }
    if (t >= DONE + 6) { const y = mouth[1] - 26 - (t - DONE - 6) * .8; for (let i = 0; i < 18; i++) { const s = Math.sin(i * .55 + t * .25), x = mouth[0] - 6; dot(x + s * 5, y + i, [255, 201, 77], 2); dot(x - s * 5, y + i, [95, 224, 224], 2); if (i % 4 === 1) for (let q = -3; q <= 3; q++) if (Math.abs(q) < Math.abs(s * 5) - 1) dot(x + q, y + i, [244, 231, 198]); } }
    g.restore();
  };
};
