import { handsOf, pointsOf, topIn } from '../art/animal.ts';
import type { Gene } from '../art/animal.ts';
import type { Side } from '../rules/fight.ts';
import { pivot } from './camera.ts';
import type { Stand, Standing } from './camera.ts';
import { poseFor } from './motion.ts';
import type { Stage } from './motion.ts';
import { motion } from './motions.ts';
import type { MotionName } from './motions.ts';

// A signature move can pick the enemy up. The attacker walks up until its front paws are around it; from then on the spot they hold stays between them.
export type Grip = { readonly stand: Stand; readonly by: Side; readonly gene: Gene }; // gene: the attacker's
type Held = { readonly shift: number; readonly rise: number; readonly over: boolean };
const DEEP = 0.36; // how far past its nose the paws reach, as a share of what it has in front of its middle
const CEILING = 215; // whoever would stick out above this is turned over sooner,
const CLEAR = 36; // though not before it is well off the ground
const TOO_BIG = 1.7; // this many times taller than the attacker, and it only gets a yank
const YANK = 16;
const tall = ({ reach, growth }: Standing): number => reach.top * growth;
export const isTooBig = (me: Standing, it: Standing): boolean => tall(it) > tall(me) * TOO_BIG;
const sidesOf = ({ stand, by }: Grip): readonly [me: Standing, it: Standing, d: number] => (by === 'you' ? [stand.you, stand.foe, 1] : [stand.foe, stand.you, -1]);

// The frame in which the paws close, or -1 if this motion holds nobody.
export const closesAt = (name: MotionName): number => motion(name).them?.find(([, { hold = 0 }]) => hold === 1)?.[0] ?? -1;

// Hands over the enemy's eyes: how much further forward, how far up in the air, how much lower the hands have to be to lie on them, and how far it ducks its head.
export type Fit = { readonly step: number; readonly rise: number; readonly sink: number; readonly duck: number };
const NOWHERE: Fit = { step: 0, rise: 0, sink: 0, duck: 0 };
const PALM = { ahead: 13, up: 7 }; // from the wrist to the middle of the palm
const HIGHEST = 190; // only the head of a grown hogzilla is out of reach
const PLATES = 164; // the name plates start this high, as the camera shows it
const under = (stand: Stand): number => PLATES * Math.max(1, stand.need);
const BOWS = 24; // no neck bends further than this
const smooth = (t: number): number => { const k = Math.min(1, Math.max(0, t)); return k * k * (3 - 2 * k); };
// How high its back, tail or antlers come while it hangs there. Drawn once for each animal.
const TOPS = new WeakMap<Gene, number>();
const topOf = (gene: Gene, name: MotionName, [on, off]: readonly [number, number]): number => {
  const frames = [on + 2, on + 4, off - 2, off + 1]; // when it throws its head back, when it looks up, when it leans back to punch, and when the punch swings its tail up
  const top = TOPS.get(gene) ?? Math.max(...frames.map((t) => topIn(gene, poseFor({ kind: 'acting', motion: name, t }, 1, 0, 0))));
  TOPS.set(gene, top);
  return top;
};
const fitEyes = (grip: Grip, name: MotionName, t: number): Fit => {
  const { eyes: span } = motion(name);
  if (span === undefined) return NOWHERE;
  const [on, off] = span;
  const [me, it, d] = sidesOf(grip);
  const [along, up] = it.reach.spots.eye;
  const hands = pawsAt(grip, name, on);
  const near = smooth((t - 2) / (on - 2)) * smooth((off + 7 - t) / 6);
  if (near === 0) return NOWHERE;
  const higher = up * it.growth - hands.up - PALM.up;
  const room = under(grip.stand) - topOf(grip.gene, name, span) * me.growth;
  const rise = Math.min(HIGHEST, Math.max(0, Math.min(higher, room))); // no part of it goes up behind the plates: the arms reach up instead
  return { step: ((it.x - me.x) * d - along * it.growth - hands.along - PALM.ahead) * d * near, rise: rise * near, sink: (rise - Math.min(higher, HIGHEST)) * near, duck: Math.min(BOWS, Math.max(0, -room / me.growth)) * near };
};

type Paws = { readonly along: number; readonly up: number; readonly off: number };
const pawsAt = ({ stand, gene, ...grip }: Grip, name: MotionName, t: number): Paws => {
  const [me] = sidesOf({ stand, gene, ...grip });
  const pose = poseFor({ kind: 'acting', motion: name, t }, 1, 0, 0);
  const [along, up] = motion(name).by === 'trunk' ? pointsOf(gene, pose).mouth : handsOf(gene, pose);
  return { along: pose.off * (pose.off > 0 ? stand.lunge : 1) + (pose.turned ? pivot(me.reach, me.growth) : 0) + along * me.growth, up: up * me.growth, off: pose.off };
};

// How much further than usual the attacker goes, so that its paws close around the enemy where it stands.
export const stepFor = (grip: Grip, name: MotionName, t: number): number => {
  const closed = closesAt(name);
  if (closed < 0) return 0;
  const [me, it, d] = sidesOf(grip);
  const there = pawsAt(grip, name, closed);
  const { front } = it.reach;
  const goal = (it.x - me.x) * d - front * (1 - DEEP) * it.growth;
  return (goal - there.along) * d * Math.max(0, pawsAt(grip, name, t).off / there.off);
};

const raised = ([x, y, spin]: Stage['paw']): Stage['paw'] => [x, y - 1, spin];
export const reaching = (gene: Gene, growth: number, stage: Stage, over: Fit): Stage => {
  const pace = (handsOf(gene, { ...stage, paw: raised(stage.paw), far: raised(stage.far) })[1] - handsOf(gene, stage)[1]) * growth; // a small animal's arm moves less for each step
  const lower = ([x, y, spin]: Stage['paw']): Stage['paw'] => [x, Math.min(0, y + over.sink / pace), spin];
  const cling = Math.min(1, over.rise / 40); // up there it holds on with its feet too
  const hang = ([x, y, spin]: Stage['paw'], up: number): Stage['paw'] => [x + 26 * cling, y - up * cling, spin];
  return { ...stage, rise: stage.rise + over.rise, hy: stage.hy + over.duck, paw: lower(stage.paw), far: lower(stage.far), rear: hang(stage.rear, 12), rearFar: hang(stage.rearFar, 20) };
};

// Whatever it is about to lay its hands on, it walks up to it first.
export const walkUp = (grip: Grip, name: MotionName, t: number): Fit => {
  const fit = fitEyes(grip, name, t);
  return { ...fit, step: fit.step + stepFor(grip, name, t) };
};

// A trunk lifts nobody up behind the name plates, though whoever it throws may fly there. Who has no room to go up is turned over instead.
const roomOver = ({ stand }: Grip, it: Standing): number => Math.max(0, under(stand) - tall(it));

// A boar throws a wolf high, a mammoth hardly at all, and nobody throws a mammoth far.
const HEAVY = 20000; // as much as anyone can throw all the way up
const weightOf = ({ reach: { top, front, back }, growth }: Standing): number => top * (front + back) * growth ** 2;
const liftOf = (me: Standing, it: Standing): number => Math.min(1, (weightOf(me) / weightOf(it)) * 1.5, HEAVY / weightOf(it));
export const heldBy = (grip: Grip, name: MotionName, t: number): Held => {
  const closed = closesAt(name);
  const { hold, over: turned, rise } = poseFor({ kind: 'taking', motion: name, t }, 1, 0, 0);
  const [me, it, d] = sidesOf(grip);
  if (closed < 0) return { shift: 0, rise: rise * liftOf(me, it), over: turned };
  if (t < closed) return { shift: 0, rise: 0, over: false };
  if (isTooBig(me, it)) return { shift: -YANK * hold * Math.min(1, (t - closed) / 2) * d, rise: 0, over: false };
  const [then, now] = [pawsAt(grip, name, closed), pawsAt(grip, name, t)];
  const up = now.up - then.up;
  const trunk = motion(name).by === 'trunk';
  const room = roomOver(grip, it);
  const over = turned || (up > CLEAR && (trunk ? room < CLEAR : up + tall(it) > CEILING));
  const spot = over ? tall(it) - then.up : then.up; // the height of the held spot above whatever is lowest
  const walked = stepFor(grip, name, t) - stepFor(grip, name, closed);
  return { shift: ((now.along - then.along) * d + walked) * hold, rise: rise + Math.min(trunk && rise === 0 ? room : Infinity, Math.max(0, now.up - spot) * hold), over };
};
