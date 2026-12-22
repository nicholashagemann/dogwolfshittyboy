// node make.mjs: draws the animals of the pixel-size page again at every size, from copies of the live drawing code. Run it again when a sprite changes.
import { cpSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { crc32, deflateSync } from 'node:zlib';
import * as kit from '../r4/kit.js';

const here = import.meta.dirname, live = join(here, '../..'), art = join(here, 'art'), SIZES = [0, 10, 20, 30, 40, 50, 60];
const png = (file, w, h, px) => { const raw = Buffer.alloc((w * 4 + 1) * h); for (let y = 0; y < h; y++) Buffer.from(px.buffer, px.byteOffset + y * w * 4, w * 4).copy(raw, y * (w * 4 + 1) + 1); const part = (t, d) => { const b = Buffer.concat([Buffer.from(t), d]), o = Buffer.alloc(b.length + 8); o.writeUInt32BE(d.length, 0); b.copy(o, 4); o.writeUInt32BE(crc32(b) >>> 0, b.length + 4); return o; }; const head = Buffer.alloc(13); head.writeUInt32BE(w, 0); head.writeUInt32BE(h, 4); head.set([8, 6, 0, 0, 0], 8); writeFileSync(join(art, file), Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), part('IHDR', head), part('IDAT', deflateSync(raw, { level: 9 })), part('IEND', Buffer.alloc(0))])); };
const cut = (px, W, H, x0, y0, w, h) => { const o = new Uint8Array(w * h * 4); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const X = x0 + x, Y = y0 + y; if (X >= 0 && Y >= 0 && X < W && Y < H) o.set(px.subarray((Y * W + X) * 4, (Y * W + X) * 4 + 4), (y * w + x) * 4); } return o; };
// the attacks behind 9c: which animal, which button, which frame, which foot
const HITS = [['bull', 'body', 8, 'head'], ['wolf', 'bite', 6, 'mouth'], ['wolf', 'leg', 6, 'paw'], ['skunk', 'special', 6, 'tail']];
rmSync(art, { recursive: true, force: true }); mkdirSync(art, { recursive: true });
const still = (g) => ({ ...g, look: { ...g.look, paint: undefined } }); // glints and other effects count in today's pixels: they land in the wrong place at another size until looks.js, mutations.js and gore.js scale them too
for (const size of SIZES) {
  const s = 1 / (1 - size / 100), dir = mkdtempSync(join(tmpdir(), 'pixels-')); for (const f of readdirSync(live)) if (f.endsWith('.js')) cpSync(join(live, f), join(dir, f)); writeFileSync(join(dir, 'package.json'), '{"type":"module"}');
  const file = join(dir, 'beast.js'), was = readFileSync(file, 'utf8'), now = was.replace('FINE = 1;', `FINE = ${s};`).replace('W = 400 * FINE, H = 312 * FINE, GX = 172 * FINE, GY = 296 * FINE', 'W = Math.ceil(100 * FINE) * 4, H = Math.ceil(312 * FINE), GX = Math.round(172 * FINE), GY = Math.round(296 * FINE)');
  if (now.split('Math.ceil(100 * FINE)').length !== 2 || (size && !now.includes(`FINE = ${s};`))) throw new Error('beast.js changed: the size could not be set'); writeFileSync(file, now);
  const E = { ...await import(file), ...await import(join(dir, 'hybrid.js')), ...await import(join(dir, 'looks.js')), ...await import(join(dir, 'mutations.js')) }, { W, H, GX, GY } = E;
  const pure = (id) => E.hybrid({ head: id, body: id, legs: id, tail: id }), shot = (g, pose) => { const out = {}; return { px: E.draw(g, { tick: 10, ...pose, out }).slice(), out }; };
  const save = (name, px, x0, y0, w, h) => { png(`${name}-${size}.png`, w, h, cut(px, W, H, x0, y0, w, h)); };
  const cast = { wolf: pure('wolf'), longhorn: pure('bull'), skunk: pure('skunk'), giraffe: pure('giraffe'), dogwolf: still(E.dress(E.hybrid({ head: 'wolf', body: 'dog', legs: 'wolf', tail: 'dog' }), 'dogwolf')), mutant: E.mutate(E.hybrid({ head: 'tiger', body: 'boar', legs: 'tiger', tail: 'boar' }, E.MIXED), ['spines', 'stinger']) };
  for (const [name, g] of Object.entries(cast)) { const { px } = shot(g, { tick: 20 }); let [l, r, t, b] = [W, 0, H, 0]; for (let i = 0; i < W * H; i++) if (px[i * 4 + 3]) { const x = i % W, y = i / W | 0; l = Math.min(l, x); r = Math.max(r, x); t = Math.min(t, y); b = Math.max(b, y); } save(name, px, l, t, r - l + 1, b - t + 1); }
  for (const [id, slot, t, at] of HITS) { const c = kit.fighter(kit.born(kit.purebred(id)), 'player').creature, motion = kit.motionOf(c, slot), pose = kit.poseFor({ kind: 'acting', motion, t }, 1, 10, 0), { px, out } = shot(pure(id), { ...pose, flip: !!pose.turned });
    if (pose.turned) { for (let y = 0; y < H; y++) for (let x = 0; x < W >> 1; x++) for (let k = 0; k < 4; k++) { const a = (y * W + x) * 4 + k, b = (y * W + W - 1 - x) * 4 + k; [px[a], px[b]] = [px[b], px[a]]; } for (const k in out) out[k] = [W - out[k][0], out[k][1]]; }
    const p = at === 'paw' ? [out.body[0] + 34 * s, out.body[1] + 14 * s] : out[at] ?? out.head, w = Math.round(93 * s), h = Math.round(34 * s); save(`${id}-${slot}`, px, Math.round(p[0] - w * .62), Math.round(p[1] - h / 2), w, h); if (size === 0) console.log(id, slot, motion, kit.moveOf(c, slot).name, pose.turned); }
  { const { px, out } = shot(pure('bull'), { tail: .5 }), w = Math.round(60 * s), h = Math.round(34 * s), m = new Uint8Array(W * H * 4); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) m.set(px.subarray((y * W + x) * 4, (y * W + x) * 4 + 4), (y * W + W - 1 - x) * 4); save('leaving', m, Math.round(W - (out.tail[0] + 36 * s)), Math.round(out.tail[1] - 15 * s), w, h); }
  rmSync(dir, { recursive: true });
}
console.log('drawn');
