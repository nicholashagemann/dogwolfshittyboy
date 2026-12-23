import { crc32, deflateSync } from 'node:zlib';
import { draw, geneOf, SHEET } from '../src/art/animal.ts';
import { born, builds, purebred } from '../src/rules/creature.ts';
import type { Genome } from '../src/rules/creature.ts';
import { PARTS } from '../src/rules/moves.ts';
import type { Part } from '../src/rules/moves.ts';
import { secret } from '../src/rules/secrets.ts';
import type { SecretId } from '../src/rules/secrets.ts';
import type { SpeciesId } from '../src/rules/species.ts';

// The small picture beside a name. The game's own artist draws it at this size, dot by dot: nothing is ever shrunk, so it stays sharp.
const SIZE = 0.35; // of its size in a fight, the same for everyone, so they can be compared; the widest is a mammoth, 98 dots
const TICK = 10; // its eyes are open, and the herd behind Stampede is not in its way
const GROUND = SHEET.y + 3; // where every picture ends: a big paw comes two dots below the line it stands on

type Pixels = Uint8ClampedArray;
const isInk = (pixels: Pixels, at: number): boolean => (pixels[at * 4 + 3] ?? 0) > 0;

// Everything that hangs together, side against side, with the dot at `start`.
const BESIDE = [1, -1, SHEET.w, -SHEET.w];
const pieceFrom = (pixels: Pixels, start: number, seen: Set<number>): number[] => {
  const piece = [start];
  seen.add(start);
  for (const at of piece) { // it grows while it is read
    for (const next of BESIDE.map((step) => at + step)) {
      if (seen.has(next) || !isInk(pixels, next)) continue;
      seen.add(next);
      piece.push(next);
    }
  }
  return piece;
};
// The animal without what flies around it. Sparks, wind and smoke are as big as in a fight whatever the size of the animal, so they would bury it.
const bodyOf = (pixels: Pixels): number[] => {
  const seen = new Set<number>();
  let biggest: number[] = [];
  for (let at = 0; at < SHEET.w * SHEET.h; at++) {
    if (seen.has(at) || !isInk(pixels, at)) continue;
    const piece = pieceFrom(pixels, at, seen);
    if (piece.length > biggest.length) biggest = piece;
  }
  return biggest;
};

type Picture = { readonly w: number; readonly h: number; readonly pixels: Pixels };
const pictureOf = (genome: Genome): Picture => {
  const gene = geneOf(born(genome));
  const sheet = draw({ ...gene, size: (gene.size ?? 1) * SIZE }, { tick: TICK });
  const body = bodyOf(sheet).map((at) => ({ at, x: at % SHEET.w, y: Math.floor(at / SHEET.w) }));
  let [left, right, top, end] = [SHEET.w, 0, SHEET.h, GROUND];
  for (const { x, y } of body) [left, right, top, end] = [Math.min(left, x), Math.max(right, x), Math.min(top, y), Math.max(end, y + 1)];
  const [w, h] = [right - left + 1, end - top];
  const pixels = new Uint8ClampedArray(w * h * 4);
  for (const { at, x, y } of body) pixels.set(sheet.subarray(at * 4, at * 4 + 4), ((y - top) * w + x - left) * 4);
  return { w, h, pixels };
};

// A PNG file: its size, then every row of dots with a 0 in front, packed.
const chunk = (name: string, data: Buffer): Buffer => {
  const named = Buffer.concat([Buffer.from(name, 'latin1'), data]);
  const [length, sum] = [Buffer.alloc(4), Buffer.alloc(4)];
  length.writeUInt32BE(data.length);
  sum.writeUInt32BE(crc32(named));
  return Buffer.concat([length, named, sum]);
};
const pngOf = ({ w, h, pixels }: Picture): Buffer => {
  const header = Buffer.from([0, 0, 0, 0, 0, 0, 0, 0, 8, 6, 0, 0, 0]); // 8 bits each for red, green, blue and how solid it is
  header.writeUInt32BE(w, 0);
  header.writeUInt32BE(h, 4);
  const rows = Array.from({ length: h }, (_, y) => Buffer.from([0, ...pixels.subarray(y * w * 4, (y + 1) * w * 4)]));
  return Buffer.concat([Buffer.from('\x89PNG\r\n\x1a\n', 'latin1'), chunk('IHDR', header), chunk('IDAT', deflateSync(Buffer.concat(rows), { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
};

// Drawn once, however often it is shown. The name beside it already says what it is, so a screen reader skips it.
const DRAWN = new Map<string, string>();
const image = (id: string, genome: Genome): string => {
  const known = DRAWN.get(id);
  if (known !== undefined) return known;
  const picture = pictureOf(genome);
  const made = `<img alt="" width="${picture.w}" height="${picture.h}" src="data:image/png;base64,${pngOf(picture).toString('base64')}">`;
  DRAWN.set(id, made);
  return made;
};
export const animalImage = (id: SpeciesId): string => image(id, purebred(id));
// Any ordinary cross of these two, to stand for all ordinary crosses: the first way their parts can be split.
export const mixImage = (first: SpeciesId, second: SpeciesId): string => {
  const [genome] = builds(first, second);
  if (genome === undefined) throw new Error(`no cross of ${first} and ${second} to show`);
  return image(`${first}+${second}`, genome);
};

// Which of its fourteen mixes a special cross is shown as, by the parts that the first animal of its pair gives: the looks the creature book opens with.
const SHOWN: Readonly<Record<SecretId, readonly Part[]>> = {
  dogwolf: ['head', 'legs'], stink: ['head', 'tail'], blur: ['head', 'tail'], undying: ['head', 'tail'],
  phantom: ['body', 'legs'], zen: ['head', 'tail'], fortress: ['head', 'tail'], ghost: ['body', 'tail'],
  bone: ['body', 'legs'], eyes: ['head', 'body'], minotaur: ['head', 'tail'], reaper: ['head', 'tail'],
  evergreen: ['head', 'body'], juggernaut: ['head', 'body'], devil: ['head', 'body'], ego: ['head', 'tail'],
  headbanger: ['head', 'body'], highhorse: ['head', 'tail'], loudmouth: ['head', 'tail'], ninetails: ['head', 'body'],
  unbreakable: ['head', 'body'], hogzilla: ['head', 'tail'], awakening: ['head', 'tail'], stampede: ['head', 'body'],
};
export const crossImage = (id: SecretId): string => {
  const [first, second] = secret(id).pair;
  const genome = builds(first, second).find((each) => PARTS.every((part) => each[part] === (SHOWN[id].includes(part) ? first : second)));
  if (genome === undefined) throw new Error(`no build of ${id} to show`);
  return image(id, genome);
};
