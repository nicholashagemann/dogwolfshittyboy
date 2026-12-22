// node genes.mjs: a close-up of every mutation for its button, in the small dots, from copies of the live drawing code. Run it again when a mutation changes.
// It looks at what the mutation changes and puts that in the clear right part of the button, as large as it fits.
import { cpSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { crc32, deflateSync } from 'node:zlib';
const here = import.meta.dirname, live = join(here, '../..'), art = join(here, 'genes'), W0 = 150, H0 = 80, CLEAR = 96; // the picture, and how much of its right side is clear
const png = (file, w, h, px) => { const raw = Buffer.alloc((w * 4 + 1) * h); for (let y = 0; y < h; y++) Buffer.from(px.buffer, px.byteOffset + y * w * 4, w * 4).copy(raw, y * (w * 4 + 1) + 1); const part = (t, d) => { const b = Buffer.concat([Buffer.from(t), d]), o = Buffer.alloc(b.length + 8); o.writeUInt32BE(d.length, 0); b.copy(o, 4); o.writeUInt32BE(crc32(b) >>> 0, b.length + 4); return o; }, head = Buffer.alloc(13); head.writeUInt32BE(w, 0); head.writeUInt32BE(h, 4); head.set([8, 6, 0, 0, 0], 8); writeFileSync(join(art, file), Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), part('IHDR', head), part('IDAT', deflateSync(raw, { level: 9 })), part('IEND', Buffer.alloc(0))])); };
rmSync(art, { recursive: true, force: true }); mkdirSync(art, { recursive: true });
const dir = mkdtempSync(join(tmpdir(), 'genes-')); for (const f of readdirSync(live)) if (f.endsWith('.js')) cpSync(join(live, f), join(dir, f)); writeFileSync(join(dir, 'package.json'), '{"type":"module"}');
{ const file = join(dir, 'beast.js'), was = readFileSync(file, 'utf8'), now = was.replace('FINE = 1;', 'FINE = 2;'); if (now === was) throw new Error('beast.js changed: the size could not be set'); writeFileSync(file, now); }
const E = { ...await import(join(dir, 'beast.js')), ...await import(join(dir, 'hybrid.js')), ...await import(join(dir, 'mutations.js')) }, { W, H } = E;
export const IDS = ['venom', 'saw', 'dread', 'spines', 'plates', 'glow', 'shock', 'tendons', 'adrenal', 'stinger', 'club', 'whip', 'third', 'echo', 'hound', 'skin', 'trigger', 'ragdoll'];
const ANIMALS = process.argv[2]?.split(',') ?? ['dog', 'bull'];
// how large the animal is drawn: 1 is a dog at its real size. Every animal is brought to the same height first, so a mutation looks alike on all of them.
const ZOOM = { venom: 1.4, saw: 1.7, dread: .95, spines: 1, plates: .95, glow: 1.05, shock: 1.3, tendons: 1.5, adrenal: 1.25, stinger: .85, club: 1.05, whip: .8, third: 1.25, echo: .9, hound: 1.6, skin: 1.75, trigger: 1.05, ragdoll: 1.6 };
const OWN = { 'whip-bull': .6 }; // a tail that would run out of the picture
const highOf = (g) => { const px = E.draw(g, { tick: 10 }); for (let i = 0; i < W * H; i++) if (px[i * 4 + 3]) return E.GY - Math.floor(i / W); return 1; }, pureOf = (animal) => E.hybrid({ head: animal, body: animal, legs: animal, tail: animal }), DOG = highOf(pureOf('dog'));
for (const animal of ANIMALS) for (const id of IDS) {
  let best = null;
  for (const zoom of [(OWN[`${id}-${animal}`] ?? ZOOM[id]) * (DOG / highOf(pureOf(animal))) ** .85]) { const pure = pureOf(animal), big = (g) => ({ ...g, size: (g.size || 1) * zoom }), pose = { tick: 10 };
    let a, b; try { a = E.draw(big(pure), pose).slice(); const worn = E.mutate(pure, [id]); b = E.draw(big({ ...worn, look: { ...worn.look, pose: undefined } }), pose).slice(); /* standing still: a ragdoll sways, and that is not what the picture is about */ } catch { continue; }
    const hit = new Float32Array(W * H); let total = 0, first = null; for (let i = 0; i < W * H; i++) { if ((id === 'stinger' || id === 'whip') && first !== null && i > first + W * 62) break; // the end of these tails is at the top
      const k = i * 4, d = Math.abs(a[k] - b[k]) + Math.abs(a[k + 1] - b[k + 1]) + Math.abs(a[k + 2] - b[k + 2]) + Math.abs(a[k + 3] - b[k + 3]); if (d > 40) { hit[i] = 1; total++; first ??= i; } }
    const sum = new Float64Array((W + 1) * (H + 1)); for (let y = 0; y < H; y++) { let row = 0; for (let x = 0; x < W; x++) { row += hit[y * W + x]; sum[(y + 1) * (W + 1) + x + 1] = sum[y * (W + 1) + x + 1] + row; } } const within = (x, y, w, h) => { const l = Math.max(0, x), t = Math.max(0, y), r = Math.min(W, x + w), d = Math.min(H, y + h); return r <= l || d <= t ? 0 : sum[d * (W + 1) + r] - sum[t * (W + 1) + r] - sum[d * (W + 1) + l] + sum[t * (W + 1) + l]; };
    let top = { score: -1 }; for (let y = -30; y < H - 40; y += 2) for (let x = -100; x < W - 60; x += 2) { const full = within(x + W0 - CLEAR + 4, y + 5, CLEAR - 14, H0 - 12); if (!full) continue; const mid = within(x + W0 - CLEAR + 24, y + 18, CLEAR - 52, H0 - 36), score = full + mid * .5; if (score > top.score) top = { score, x, y, full }; }
    const share = top.full / total; if (!best || share > .93 && best.share <= .93 || share > best.share + .12) best = { ...top, share, zoom, px: b }; if (share > .93) break; }
  const { x, y, px, share, zoom } = best, o = new Uint8Array(W0 * H0 * 4); for (let j = 0; j < H0; j++) for (let i = 0; i < W0; i++) { const X = x + i, Y = y + j; if (X >= 0 && Y >= 0 && X < W && Y < H) o.set(px.subarray((Y * W + X) * 4, (Y * W + X) * 4 + 4), (j * W0 + i) * 4); }
  png(`${id}-${animal}.png`, W0, H0, o); console.log(id, animal, `${Math.round(share * 100)}% in the clear, zoom ${zoom.toFixed(2)}`);
}
rmSync(dir, { recursive: true });
