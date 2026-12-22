// node make.mjs [id,id]: every place of the game, each with somebody who lives there. For scenes.html.
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { crc32, deflateSync } from 'node:zlib';
import { draw, geneOf, reachOf, SHEET } from '../../../game/src/art/animal.ts';
import { born, purebred } from '../../../game/src/rules/creature.ts';
import { paintPlace } from '../../../game/src/places/places.ts';
import { WORLD } from '../../../game/src/places/plot.ts';
const art = join(import.meta.dirname, 'art'), VIEW = { x: 150, y: 152, w: 340, h: 244 }, WIDE = { x: -25, y: 124, w: 690, h: 290 };
const png = (file, w, h, px) => { const raw = Buffer.alloc((w * 4 + 1) * h); for (let y = 0; y < h; y++) Buffer.from(px.buffer, px.byteOffset + y * w * 4, w * 4).copy(raw, y * (w * 4 + 1) + 1); const part = (t, d) => { const b = Buffer.concat([Buffer.from(t), d]), o = Buffer.alloc(b.length + 8); o.writeUInt32BE(d.length, 0); b.copy(o, 4); o.writeUInt32BE(crc32(b) >>> 0, b.length + 4); return o; }, head = Buffer.alloc(13); head.writeUInt32BE(w, 0); head.writeUInt32BE(h, 4); head.set([8, 6, 0, 0, 0], 8); writeFileSync(join(art, file), Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), part('IHDR', head), part('IDAT', deflateSync(raw, { level: 9 })), part('IEND', Buffer.alloc(0))])); };
const each = (creature, flip, dot) => { const gene = geneOf(creature), px = draw(gene, { tick: 0, flip }); for (let y = 0; y < SHEET.h; y++) for (let x = 0; x < SHEET.w; x++) { const i = (y * SHEET.w + x) * 4; if (px[i + 3]) dot((x - SHEET.x) * (flip ? -1 : 1), y - SHEET.y, [px[i], px[i + 1], px[i + 2]], px, i); } };
const hex = (c) => `#${c.map((v) => v.toString(16).padStart(2, '0')).join('')}`;
const lives = (plot, creature) => { const { front, back } = reachOf(geneOf(creature)), at = Math.round(WORLD.middle - (front - back) / 2), half = Math.round((front + back) * .42); for (let k = -5; k < 6; k++) { const wide = Math.floor(half * Math.sqrt(1 - (k / 5.6) ** 2)); for (let i = -wide; i < wide; i++) { const j = ((WORLD.floor + k) * WORLD.w + at + i - WORLD.left) * 4; for (const q of [0, 1, 2]) plot.pixels[j + q] = plot.pixels[j + q] * .6 + [30, 18, 44][q] * .4; } } each(creature, false, (x, y, c) => plot.dot(at + x, WORLD.floor + y, hex(c))); };
const save = (name, plot, creature, V = VIEW) => { if (creature) lives(plot, creature); const o = new Uint8Array(V.w * V.h * 4); for (let y = 0; y < V.h; y++) { const i = ((y + V.y) * WORLD.w + V.x - WORLD.left) * 4; o.set(plot.pixels.subarray(i, i + V.w * 4), y * V.w * 4); } png(`${name}.png`, V.w, V.h, o); };
const pure = (id) => born(purebred(id)), only = process.argv[2]?.split(',');
const WHOLE = new Set(['mutated woods', 'mutated mountains', 'mutated jungle', 'mutated delta', 'glacier 1', 'glacier 2', 'glacier 3']); // shown from edge to edge
const LIFE = { farm: 'dog', den: 'wolf', laboratory: null, 'wild woods': 'moose', 'wild mountains': 'bighorn', 'wild jungle': 'gorilla', 'wild savanna': 'lion', 'wild tundra': 'muskox', 'wild delta': 'hippo', 'mutated woods': 'wolf', 'mutated mountains': 'cougar', 'mutated jungle': 'tiger', 'mutated savanna': 'hyena', 'mutated tundra': 'arcticfox', 'mutated delta': 'boar', 'glacier 1': 'smilodon', 'glacier 2': 'irishelk', 'glacier 3': 'gigantopithecus' };
for (const [id, who] of Object.entries(LIFE)) if (!only || only.includes(id)) save(id.replace(' ', '-'), paintPlace(id), who === null ? born({ head: 'goat', body: 'tiger', legs: 'goat', tail: 'tiger' }) : pure(who), WHOLE.has(id) ? WIDE : VIEW);
