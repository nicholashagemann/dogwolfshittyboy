// node all.mjs <proto dir> <out dir> <set a|b> <rows per picture> id id look:h.b.l.t ... -> labelled pictures out/<set>-<n>.png
const Z = process.env.ZZ; import { deflateSync } from 'node:zlib'; import { writeFileSync, mkdirSync } from 'node:fs';
const [, , dir, out, set, per, ...ids] = process.argv, G = `file://${Z}/game/src/`;
const E = await import(`${dir}/beast.js`), X = await import(`${dir}/hybrid.js`), Lo = await import(`${dir}/looks.js`), Go = await import(`${dir}/gore.js`), { poseFor } = await import(G + 'ui/motion.ts'), { motionOf, motion } = await import(G + 'ui/motions.ts'), { born, purebred } = await import(G + 'rules/creature.ts');
mkdirSync(out, { recursive: true });
const CW = 380, CH = 290, FONT = { A: 'x' };
const act = (name, k) => { const m = motion(name), t = Math.round(m.hit * k); const s = poseFor(k === 0 ? { kind: 'threatening', motion: name } : { kind: 'acting', motion: name, t }, 1, 3, 0); return { ...s, dx: 0 }; };
const HURT = { blink: true, wince: true, off: -5, tilt: -.22, head: -.38, hx: -5, dy: 4, jaw: .5, tail: .7, paw: [12, -14], far: [8, -8] }, BRACED = { dy: 9, tilt: .09, head: .16, hx: -4, hy: 0, tail: -.5, paw: [-5, 0], far: [7, 0], rear: [-8, 0], rearFar: [3, 0] };
const SETS = { a: n => [{}, act(n.bite, 0), act(n.bite, 1), act(n.call, .9), BRACED], b: n => [act(n.leg, 1), HURT, 'maim', act(n.special, 0), act(n.special, 1)] };
const crc32 = (() => { const T = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ n >>> 1 : n >>> 1; return n >>> 0; }); return b => { let c = -1; for (const v of b) c = T[(c ^ v) & 255] ^ c >>> 8; return (c ^ -1) >>> 0; }; })();
const png = (f, w, h, d) => { const raw = Buffer.alloc((w * 4 + 1) * h); for (let y = 0; y < h; y++) Buffer.from(d.buffer, y * w * 4, w * 4).copy(raw, y * (w * 4 + 1) + 1); const ch = (t, d) => { const b = Buffer.concat([Buffer.from(t), d]), l = Buffer.alloc(4), e = Buffer.alloc(4); l.writeUInt32BE(d.length); e.writeUInt32BE(crc32(b)); return Buffer.concat([l, b, e]); }, H = Buffer.alloc(13); H.writeUInt32BE(w, 0); H.writeUInt32BE(h, 4); H[8] = 8; H[9] = 6; writeFileSync(f, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), ch('IHDR', H), ch('IDAT', deflateSync(raw)), ch('IEND', Buffer.alloc(0))])); };
const list = [];
for (let n = 0; n * per < ids.length; n++) {
  const some = ids.slice(n * per, (n + 1) * per), w = CW * 5, h = CH * some.length, big = new Uint8Array(w * h * 4); for (let i = 0; i < big.length; i += 4) { big[i] = 122; big[i + 1] = 148; big[i + 2] = 128; big[i + 3] = 255; }
  some.forEach((full, r) => {
    const [lk, id] = full.includes(':') ? full.split(':') : [null, full], [head, body, legs, tail] = id.split('.'); let g = body ? X.hybrid({ head, body, legs, tail }, lk ? 0 : X.MIXED) : E.BEASTS[id]; if (lk) g = Lo.dress(g, lk);
    const owner = born(body ? { ...purebred(body), head, bite: head, call: head } : purebred(id)), of = k => { try { return motionOf(owner, k); } catch { return motionOf(born(purebred(body || id)), k); } }, names = Object.fromEntries(['bite', 'call', 'leg', 'special'].map(k => [k, of(k)]));
    const shots = SETS[set](names).map(p => p === 'maim' ? E.draw(Go.maim(g, ['legs']), {}) : E.draw(g, p)), box = [1e9, 1e9, 0, 0];
    for (const px of shots) for (let i = 3; i < px.length; i += 4) if (px[i]) { const x = (i >> 2) % E.W, y = ((i >> 2) - x) / E.W; box[0] = Math.min(box[0], x); box[1] = Math.min(box[1], y); box[2] = Math.max(box[2], x); box[3] = Math.max(box[3], y); }
    const k = Math.max(1, Math.min(3, Math.floor(Math.min((CW - 8) / (box[2] - box[0]), (CH - 8) / (box[3] - box[1])) * 2) / 2)), cx = (box[0] + box[2]) / 2, base = box[3];
    shots.forEach((px, c) => { for (let y = 0; y < CH - 3; y++) for (let x = 0; x < CW - 3; x++) { const X0 = Math.floor((x - CW / 2) / k + cx), Y0 = Math.floor((y - CH + 8) / k + base), i = (Y0 * E.W + X0) * 4; if (X0 < 0 || Y0 < 0 || X0 >= E.W || Y0 >= E.H || !px[i + 3]) continue; const o = ((r * CH + y) * w + c * CW + x) * 4; big[o] = px[i]; big[o + 1] = px[i + 1]; big[o + 2] = px[i + 2]; } for (let y = 0; y < CH; y++) { const o = ((r * CH + y) * w + (c + 1) * CW - 2) * 4; big[o] = big[o + 1] = big[o + 2] = 255; } });
    for (let x = 0; x < w; x++) { const o = (((r + 1) * CH - 2) * w + x) * 4; big[o] = big[o + 1] = big[o + 2] = 255; }
  });
  const f = `${out}/${set}-${String(n + 1).padStart(2, '0')}.png`; png(f, w, h, big); list.push(`${f}  rows top to bottom: ${some.join(' | ')}`);
}
console.log(list.join('\n'));
