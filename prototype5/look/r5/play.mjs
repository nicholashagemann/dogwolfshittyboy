// node play.mjs: the game's own dog at play, one dot for each of its pixels. Writes playing.js.
import { writeFileSync } from 'node:fs';
import { draw, H, W } from '../../beast.js';
import { geneOf } from '../../../game/src/art/animal.ts';
import { born, purebred } from '../../../game/src/rules/creature.ts';
const whole = geneOf(born(purebred('dog'))), dog = { ...whole, size: (whole.size ?? 1) * .66 }, KEYS = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
const POSES = {
  leap: { tilt: -.25, dy: -5, head: -.35, hx: 5, hy: -4, jaw: .5, tail: .5, paw: [15, -34], far: [21, -27], rear: [-15, -4, .8], rearFar: [-9, -2, .7], tick: 3 },
  bow: { tilt: .34, dy: 6, head: -.32, hx: 4, hy: 8, jaw: .04, lick: .9, tail: -.7, paw: [20, 0], far: [27, 0], rear: [2, 0], rearFar: [6, 0], tick: 3 },
  chew: { tilt: .3, dy: 8, head: .32, hx: 5, hy: 18, jaw: .3, tail: -.6, paw: [17, 0], far: [25, 0], tick: 3 },
  run: { tilt: -.06, dy: -5, head: -.05, hx: 7, hy: 0, jaw: .3, tail: .1, paw: [25, -13], far: [15, -8], rear: [-25, -9, .9], rearFar: [-17, -5, .7], tick: 3 },
};
const out = {};
for (const [name, pose] of Object.entries(POSES)) { const px = draw(dog, pose), seen = new Map(), at = (x, y) => (y * W + x) * 4; let b = [W, H, 0, 0];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (px[at(x, y) + 3]) b = [Math.min(b[0], x), Math.min(b[1], y), Math.max(b[2], x), Math.max(b[3], y)];
  if (name !== 'bow') for (let y = b[1]; y < b[1] + (b[3] - b[1]) * (name === 'chew' ? .88 : .45); y++) for (let x = Math.floor(b[0] + (b[2] - b[0]) * .74); x <= b[2]; x++) { const i = at(x, y), c = px[i] * 65536 + px[i + 1] * 256 + px[i + 2]; if (c === 0xfffbee) px.set([238, 141, 134], i); if (c === 0x0d0910) px.set([141, 39, 65], i); } // no snarling: tongue where the teeth would show
  const rows = []; for (let y = b[1]; y <= b[3]; y++) { let s = ''; for (let x = b[0]; x <= b[2]; x++) { const i = at(x, y); if (!px[i + 3]) { s += '.'; continue; } const c = `#${[0, 1, 2].map((q) => px[i + q].toString(16).padStart(2, '0')).join('')}`; if (!seen.has(c)) seen.set(c, KEYS[seen.size]); s += seen.get(c); } rows.push(s); }
  out[name] = { colours: Object.fromEntries([...seen].map(([c, k]) => [k, c])), rows }; console.log(name, rows[0].length, rows.length, seen.size); }
writeFileSync(new URL('./playing.js', import.meta.url), `// the game's own dog at play, made by play.mjs\nexport const PLAYING = ${JSON.stringify(out)};\n`);
