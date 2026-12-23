import { BEASTS, draw, GX, GY, H, W } from '../../../prototype5/beast.js';
import type { Anchors, Gene, Pose } from '../../../prototype5/beast.js';
import { maim } from '../../../prototype5/gore.js';
import { hybrid, MIXED } from '../../../prototype5/hybrid.js';
import { dress } from '../../../prototype5/looks.js';
import { mutate } from '../../../prototype5/mutations.js';
import { crowned, shed } from '../../../prototype5/shed.js';
import type { Creature } from '../rules/creature.ts';
import type { Fighter } from '../rules/fight.ts';
import { PARTS } from '../rules/moves.ts';
import type { Part } from '../rules/moves.ts';

// From the rules' idea of an animal to the picture of it: its parts, its special look, its mutations, then its wounds.
export const SHEET = { w: W, h: H, x: GX, y: GY } as const;
type Looks = Pick<Creature, 'genome' | 'secret'> & { readonly mutations: Readonly<Creature['mutations']> };

const GENES = new Map<string, Gene>();
export type Gone = Part | 'antlers';
const sheds = ({ genome, secret }: Looks): boolean => secret === null && genome.special === 'moose'; // a special pair has an ability of its own
const hurt = (gene: Gene, broken: readonly Gone[]): Gene => {
  const parts = broken.filter((part) => part !== 'antlers');
  const maimed = parts.length === 0 ? gene : maim(gene, parts);
  return broken.includes('antlers') ? shed(maimed) : maimed;
};
export const geneOf = (looks: Looks, broken: readonly Gone[] = []): Gene => {
  const { genome: { head, body, legs, tail }, mutations, secret } = looks;
  const key = [head, body, legs, tail, secret ?? '', sheds(looks) ? 'sheds' : '', ...mutations, '-', ...broken].join(' ');
  const known = GENES.get(key);
  if (known !== undefined) return known;
  const plain = hybrid({ head, body, legs, tail }, secret === null ? MIXED : 0); // parents' colours blend, but a special pair has a coat of its own
  if (plain === null) throw new Error(`no picture of ${key}`);
  const born = secret === null ? plain : dress(plain, secret);
  const topped = sheds(looks) ? crowned(born) : born;
  const gene = hurt(mutations.length === 0 ? topped : mutate(topped, mutations), broken);
  GENES.set(key, gene);
  return gene;
};
export const woundsOf = (fighter: Fighter): Gone[] => [...PARTS.filter((part) => part !== 'body' && fighter.parts[part] === 0), ...(fighter.shed ? ['antlers' as const] : [])];

// How far an animal reaches from the point it stands on, and where its parts are, measured from the picture itself.
export type Reach = { readonly front: number; readonly back: number; readonly top: number; readonly spots: Readonly<Record<Part | 'eye', readonly [number, number]>> };
const REACHES = new WeakMap<Gene, Reach>();
const spot = ([x, y]: readonly [number, number] = [GX, GY - 40]): readonly [number, number] => [x - GX, GY - y];
const measure = (gene: Gene): Reach => {
  const out: Anchors = {};
  const pixels = draw(gene, { tick: 0, out });
  let [left, right, top] = [W, 0, H];
  for (let i = 0; i < W * H; i++) {
    if (pixels[i * 4 + 3] === 0) continue;
    left = Math.min(left, i % W);
    right = Math.max(right, i % W);
    top = Math.min(top, Math.floor(i / W));
  }
  return { front: right - GX, back: GX - left, top: GY - top, spots: { eye: spot(out.eye ?? out.head), head: spot(out.head), body: spot(out.body), legs: spot(out.legs), tail: spot(out.tail) } };
};
export const reachOf = (gene: Gene): Reach => {
  const known = REACHES.get(gene) ?? measure(gene);
  REACHES.set(gene, known);
  return known;
};

// How high it comes in one pose, tail, horns and all.
export const topIn = (gene: Gene, pose: Pose): number => {
  const first = draw(gene, pose).findIndex((value, i) => i % 4 === 3 && value > 0);
  return GY - Math.floor(first / 4 / W);
};

export const isDrawn = (id: string): boolean => BEASTS[id] !== undefined;
export type { Anchors, Gene, Pose } from '../../../prototype5/beast.js';
export { draw, handsOf, pointsOf } from '../../../prototype5/beast.js';
export { feast, FEAST, remains } from '../../../prototype5/feast.js';
export { lick, LICK } from '../../../prototype5/lick.js';
