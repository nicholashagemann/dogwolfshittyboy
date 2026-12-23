import { geneOf } from '../art/animal.ts';
import { WORLD } from '../places/plot.ts';
import type { Fight, Fighter, FightEvent, Side } from '../rules/fight.ts';
import { RULES } from '../rules/balance.ts';
import type { Part } from '../rules/moves.ts';
import { roomBehind, standFor } from './camera.ts';
import type { Stand, Standing } from './camera.ts';
import { DUST, LIFE } from './effects.ts';
import type { Effect } from './effects.ts';
import { isTooBig } from './grip.ts';
import { gathered, markSize, timingOf } from './impact.ts';
import type { Moved } from './impact.ts';
import type { Strike } from './motion.ts';
import { motion, motionAt, motionOf, runsOn } from './motions.ts';
import type { MotionName } from './motions.ts';
import { pointsLost } from './points.ts';
import { aimed, edgeAt, isOnTop, riderAt } from './reach.ts';
import type { Lunge } from './reach.ts';
import { pastFor, sinkOf, steppedBack } from './reaction.ts';

// One blow in the picture: which motion it is, how far it goes, what it leaves behind and where the words about it hang.
const other = (side: Side): Side => (side === 'you' ? 'foe' : 'you');
export const motionIn = ({ after, by, id, full, result }: Moved): MotionName => {
  const { creature, charge } = after[by]; // the charge it was made at: it starts over only at the end of the turn
  const name = motionOf(creature, id); // nobody lifts what got away, or what is too big to throw
  const stand = standFor(after);
  if (result === 'hit') return name === 'toss' && isTooBig(stand[by], stand[other(by)]) ? name : motionAt(creature, id, full ? RULES.full : charge[id]);
  return result === 'guarded' && runsOn(name) ? 'charge' : name; // a guard stops whoever would have run on
};

const STOPPED = -28; // a guard keeps it this far off
const pastOf = (event: Moved, name: MotionName): number => {
  if (event.result !== 'dodged') return event.result === 'guarded' ? STOPPED : 0;
  const them = other(event.by);
  return pastFor(event, name, geneOf(event.after[them].creature), roomBehind(standFor(event.after), them));
};
// Whoever hops away is not run through, and a foot that misses comes down on the ground.
const missedAt = (aim: Part, name: MotionName): Part => {
  if (name === 'stomp') return 'legs';
  return aim === 'tail' ? 'body' : aim;
};
export const strikeOf = (event: Moved, name: MotionName, t: number): Strike => ({
  aim: event.result === 'dodged' ? missedAt(event.aim, name) : event.aim, curled: event.after[other(event.by)].stance === 'rolled',
  sink: sinkOf(event, name), past: pastOf(event, name), gathered: gathered(timingOf(event, name), name, t),
});

// Where a part of someone is in the world. The parts of a giant that are off the screen are hit at its edge.
export const spotOn = ({ x, reach: { spots }, growth }: Standing, d: number, part: Part): { readonly x: number; readonly y: number } => {
  const [along, up] = spots[part];
  return { x: Math.min(WORLD.middle + 175, Math.max(WORLD.middle - 165, x + along * growth * d)), y: WORLD.floor - Math.min(140, up * growth) };
};
export const FACING: Readonly<Record<Side, number>> = { you: 1, foe: -1 };
// A punch in the face shows there, though it is the body that pays.
const struck = (event: Moved, them: Standing, d: number): { readonly x: number; readonly y: number } => {
  if (motion(motionIn(event)).eyes === undefined || (event.aim !== 'body' && event.aim !== 'head')) return spotOn(them, -d, event.aim);
  const [along, up] = them.reach.spots.eye;
  return { x: them.x - along * them.growth * d, y: WORLD.floor - up * them.growth };
};
const slammed = (event: Moved, x: number): Effect[] => (event.result === 'hit' && motion(motionIn(event)).them !== undefined && motion(motionIn(event)).eyes === undefined ? [{ kind: 'dust', x, y: WORLD.floor, d: 1, life: DUST }] : []);
// Where the blow itself meets the enemy. Moves with a dance of their own land on the part instead.
const lungeOf = (event: Moved, stand: Stand): Lunge => {
  const { after, by } = event;
  return { stand, by, ...strikeOf(event, motionIn(event), 0), gene: geneOf(after[by].creature), target: geneOf(after[other(by)].creature) };
};
// Words and numbers about whoever is struck hang over its head, or over the back of one whose head has no room above it, and beside a taller attacker that stands in front of it.
const ROOM = 150; // pixels over the ground
const BACKROOM = 157;
const BIGGEST = 1.5; // a hogzilla that has grown more has its back out of the picture
const overBack = ({ reach, growth }: Standing): boolean => reach.top * growth + 8 > ROOM && growth < BIGGEST;
const overBackX = ({ x, reach, growth }: Standing, d: number): number => x - d * reach.back * growth * 0.35;
const hangsAt = (them: Standing, d: number): number => (overBack(them) ? overBackX(them, d) : spotOn(them, d, 'head').x);
// The middle of an animal, from its nose to the end of its tail. Words about all of it hang there, and only words about one part hang at that part.
export const middleOf = ({ x, reach, growth }: Standing, d: number): number => x + (d * (reach.front - reach.back) * growth) / 2;
const ASIDE = 32;
const ABOVE = 58; // from the middle of its body to clear of its back
const SITTING = 38; // and of whoever sits on it
const seatedAt = ({ reach, growth }: Standing): number => (reach.spots.body[1] + ABOVE) * growth + SITTING;
// Its own head is up there, or the picture ends: no room for words over whoever sits on its back.
const isCrowded = (them: Standing): boolean => them.reach.spots.head[1] * them.growth > seatedAt(them) || (overBack(them) && seatedAt(them) > BACKROOM);
// How much higher the words go for whoever sits there.
export const raised = (event: Moved): number => (isOnTop(motionIn(event)) ? SITTING : 0);
// How high whoever strikes flies on after the blow: a fox bursts out of the snow, past the number.
const leapt = (name: MotionName): number => Math.max(0, ...motion(name).keys.filter(([frame]) => frame >= motion(name).hit).map(([, { rise = 0 }]) => rise));
// How far whoever dodges has stepped out of the way.
export const backed = (event: Moved, stand: Stand): number => {
  const on = other(event.by);
  return event.result === 'dodged' ? steppedBack(event, motionIn(event), geneOf(event.after[on].creature), roomBehind(stand, on)) : 0;
};
export const overhead = (event: Moved, stand: Stand): number => {
  const [name, on, d] = [motionIn(event), other(event.by), FACING[event.by]];
  const [me, them] = [stand[event.by], stand[on]];
  const back = backed(event, stand);
  const rider = isOnTop(name) ? riderAt(lungeOf(event, stand), name) : null; // words keep off the face of whoever sits on its back
  if (rider !== null) return me.x + d * (isCrowded(them) ? rider.nose + ASIDE : rider.back);
  const head = (hangsAt(them, -d) - me.x) * d + back;
  const edge = me.reach.top * me.growth + leapt(name) > them.reach.top * them.growth * 0.8 ? edgeAt(lungeOf(event, stand), name) : null;
  return me.x + d * Math.max(head, Math.min((edge ?? 0) + ASIDE, (them.x - me.x) * d + them.reach.back * them.growth));
};
// Whoever is thrown up does not fly through its number, and whoever sits on its back does not hide behind it.
const thrown = (name: MotionName): number => Math.max(isOnTop(name) ? SITTING : 0, ...(motion(name).them ?? []).map(([, { rise = 0 }]) => rise));
const lostOf = (event: Moved, stand: Stand, was: Fighter): Effect => {
  const [on, name] = [other(event.by), motionIn(event)];
  const { reach, growth } = stand[on];
  return { kind: 'number', on, x: overhead(event, stand), y: WORLD.floor - (overBack(stand[on]) ? Math.min(BACKROOM, seatedAt(stand[on]) - (isOnTop(name) ? 0 : SITTING)) : Math.min(ROOM, reach.top * growth + 8 + thrown(name))), life: 13, words: String(pointsLost(was.hp, event.damage)) };
};
type Spot = { readonly x: number; readonly y: number; readonly d: number };
const markOf = (event: Moved, spot: Spot): Effect[] => {
  const { gesture } = motion(motionIn(event));
  const size = markSize(event);
  const spark: Effect = { ...spot, kind: 'spark', life: 9, size };
  if (gesture === 'bite') return event.result === 'guarded' ? [] : [spark];
  const deeper = gesture === 'claw' ? 10 : 0; // scratches are on the one who is hurt, not on the paw
  return [{ ...spot, x: spot.x + deeper * spot.d, kind: gesture, life: LIFE[gesture], size }, spark];
};
// A polar bear splits the ground.
const CRACKING: ReadonlySet<MotionName> = new Set(['icebreak', 'shatter']);
const cracksOf = (event: Moved, { x, d }: Spot): Effect[] =>
  (CRACKING.has(motionIn(event)) ? [{ kind: 'crack', x, y: WORLD.floor, d, life: LIFE.crack, size: event.full ? 2 : 1 }] : []);
// A lion's roar hurts, and any other call does not.
const calledOut = ({ damage, full }: Moved, spot: Spot, number: () => Effect): Effect[] =>
  (damage > 0 ? [{ ...spot, kind: 'howl', life: LIFE.howl, size: full ? 1.5 : 1 }, number()] : [{ ...spot, kind: 'howl', life: LIFE.howl }]);
export const blowEffects = (event: FightEvent, before: Fight): Effect[] => {
  if (event.kind !== 'move' || event.result === 'stunned' || event.result === 'broken') return [];
  const { gesture: kind } = motion(motionIn(event));
  const stand = standFor(event.after);
  const [me, them, d] = [stand[event.by], stand[other(event.by)], FACING[event.by]];
  const [chest, head] = [spotOn(me, d, 'body'), spotOn(me, d, 'head')];
  if (kind === 'guard') return [{ kind, x: chest.x + 26 * d, y: chest.y, d, life: LIFE[kind] }];
  if (kind === 'howl') return calledOut(event, { ...head, x: head.x + 12 * d, d }, () => lostOf(event, stand, before[other(event.by)]));
  const touch = aimed(lungeOf(event, stand), motionIn(event))?.touch;
  const spot = { ...(touch === undefined ? struck(event, them, d) : { x: me.x + touch[0] * d, y: WORLD.floor - touch[1] }), d };
  if (event.result === 'dodged') return [{ ...spot, kind: 'whiff', life: LIFE.whiff }];
  const front = spotOn(them, -d, 'body');
  const left = [...cracksOf(event, spot), ...slammed(event, front.x - 14 * d), ...markOf(event, spot)];
  if (event.result === 'guarded') return [{ kind: 'guard', x: front.x - 26 * d, y: front.y, d: -d, life: 7 }, ...left];
  return [...left, lostOf(event, stand, before[other(event.by)])];
};

export const partEffects = (event: Moved, now: Fight): Effect[] => {
  const spot = { ...spotOn(standFor(now)[other(event.by)], -FACING[event.by], event.move.splash ?? 'legs'), d: FACING[event.by] };
  return [{ ...spot, kind: 'slam', life: LIFE.slam }, { ...spot, kind: 'spark', life: 9 }];
};

