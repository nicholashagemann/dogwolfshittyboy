import { geneOf, pointsOf, reachOf } from '../art/animal.ts';
import type { Gene } from '../art/animal.ts';
import type { Fight, Side } from '../rules/fight.ts';
import { roomBehind } from './camera.ts';
import type { Stand } from './camera.ts';
import { heldBy, reaching, walkUp } from './grip.ts';
import type { Grip } from './grip.ts';
import { poseFor } from './motion.ts';
import type { Doing, Stage } from './motion.ts';
import { fromBehind } from './motions.ts';
import { carry } from './reach.ts';

// Where each of the two is in this frame, and how it stands there.
const other = (side: Side): Side => (side === 'you' ? 'foe' : 'you');
const facing = (side: Side): number => (side === 'you' ? 1 : -1);
const PHASE = { you: 3, foe: 8 } as const; // they do not breathe in step
type Placing = { readonly does: Doing; readonly plain: Stage; readonly gripOf: (by: Side) => Grip; readonly side: Side; readonly target: Gene };
const placed = ({ does, plain, gripOf, side, target }: Placing): Stage & { readonly shift: number } => {
  if (does.kind === 'taking') return { ...plain, ...heldBy(gripOf(other(side)), does.motion, does.t) };
  if (does.kind !== 'acting') return { ...plain, shift: 0 };
  const { ahead, stage } = carry({ ...gripOf(side), target, ...(does.blow ?? { aim: 'body' }) }, does.motion, does.t, plain);
  const over = walkUp(gripOf(side), does.motion, does.t);
  return { ...reaching(gripOf(side).gene, gripOf(side).stand[side].growth, stage, over), shift: over.step + ahead * facing(side) };
};

// Whoever rolled up stays a ball until the turn is over.
const standingAs = ({ hp, stance }: Fight[Side], does: Doing, tick: number, side: Side): Stage => {
  const pose = poseFor(does, hp, tick, PHASE[side]);
  return stance === 'rolled' && does.kind !== 'acting' ? { ...pose, ball: true, turned: false } : pose;
};
// A ball turns as far as it goes.
const turning = (gene: Gene, growth: number, stage: Stage, gone: number): Stage => {
  if (!stage.ball) return stage;
  const { chest, rump } = pointsOf(gene, { ball: true });
  return { ...stage, tilt: stage.tilt + gone / (((chest[0] - rump[0]) / 2) * growth) };
};

// The name plates hang over the field. Whoever rears or lands up there ducks, as far as its neck is long.
const CEILING = 156;
const STIFF = 34; // this much of a neck does not bend
const ducked = (gene: Gene, growth: number, stage: Stage, need: number): Stage => {
  const { nape, neck, lip, size } = pointsOf(gene, stage);
  const over = Math.max(nape[1], lip[1]) * growth + stage.rise - CEILING * Math.max(1, need);
  const long = Math.hypot(nape[0] - neck[0], nape[1] - neck[1]) / size - STIFF;
  return over <= 0 || long <= 0 || stage.ball ? stage : { ...stage, hy: stage.hy + Math.min(over / (size * growth), long) };
};

const LOOSE: ReadonlySet<Doing['kind']> = new Set(['taking', 'leaving']);
const isLoose = (does: Doing): boolean => LOOSE.has(does.kind) || (does.kind === 'acting' && fromBehind(does.motion));
type Scene = { readonly fight: Fight; readonly stand: Stand; readonly doing: Readonly<Record<Side, Doing>>; readonly tick: number };
export const placeOf = ({ fight, stand, doing, tick }: Scene, side: Side): { readonly x: number; readonly stage: Stage } => {
  const { x, growth } = stand[side];
  const does = doing[side];
  const [gene, target] = [geneOf(fight[side].creature), geneOf(fight[other(side)].creature)];
  const gripOf = (by: Side): Grip => ({ stand, by, gene: by === side ? gene : target });
  const { shift, ...free } = placed({ does, plain: standingAs(fight[side], does, tick, side), gripOf, side, target });
  const kept = isLoose(does) ? free : { ...free, off: Math.max(free.off, -roomBehind(stand, side)) }; // nobody steps back out of the picture
  const deep = Math.max(0, kept.sink) * Math.max(8, reachOf(gene).spots.eye[1] - 7) * growth;
  const risen = { ...kept, rise: kept.rise - deep };
  return { x: x + shift, stage: turning(gene, growth, does.kind === 'acting' ? ducked(gene, growth, risen, stand.need) : risen, kept.off * (kept.off > 0 ? stand.lunge : 1) + shift * facing(side)) };
};
