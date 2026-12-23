import { geneOf, pointsOf, reachOf } from '../art/animal.ts';
import type { Gene } from '../art/animal.ts';
import type { Part } from '../rules/moves.ts';
import { timingOf, weightOf } from './impact.ts';
import type { Moved } from './impact.ts';
import { motion } from './motions.ts';
import type { Change, Keys, MotionName } from './motions.ts';

// What the one who is struck at does: it is hurt, it braces, or it gets out of the way. Key poses, counted from the start of the attack.
type Reaction = { readonly kind: 'hurt' | 'bracing' | 'dodging'; readonly keys: Keys };

// What poison, a wound or thorns do to it.
const WINCE: Change = { off: -8, tilt: -0.07, head: -0.2, jaw: 0.35 };
export const FLINCH: Keys = [[0, WINCE], [1, WINCE]];

// Where it is hit...
const PARTS: Readonly<Record<Part, Change>> = {
  head: { head: -0.42, hx: -7, hy: -4, tilt: -0.05, jaw: 0.5 }, // the head snaps back
  body: { tilt: -0.07, head: -0.2, dy: 1, jaw: 0.4 },
  legs: { dy: 7, tilt: 0.1, head: -0.1, paw: [-9, 0], far: [-5, 0], jaw: 0.4 }, // the legs give way
  tail: { tilt: 0.12, head: -0.15, tail: 0.9, rear: [9, -9, 0.3], rearFar: [6, -4, 0.2], jaw: 0.4 }, // the back end is thrown up
};
// ...and which way the blow goes.
type Way = 'shove' | 'press' | 'lift';
const WAYS: Readonly<Record<Way, { readonly at: Change; readonly after: Change }>> = { // at: while the blow is on it; after: where that sends it
  shove: { at: {}, after: { off: -14 } },
  press: { at: { dy: 9, tilt: 0.04, head: 0.3, paw: [7, 0], rear: [-6, 0] }, after: { off: -3 } },
  lift: { at: { tilt: -0.1, head: -0.15 }, after: { off: -9, rise: 12, tilt: -0.08 } },
};
const GOES: Readonly<Partial<Record<MotionName, Way>>> = { stomp: 'press', chop: 'press', maul: 'press', rampage: 'press', hook: 'lift', sweep: 'lift', jerk: 'lift', leap: 'press', ram: 'press', icebreak: 'press', surge: 'press', dive: 'lift' };
const SCALE = [0, 0.6, 1, 1.5] as const;
const LASTS = [0, 5, 7, 10] as const; // frames, after everything stood still
const FLATTEST = 16; // it cannot be pressed lower

const NUMBERS = ['off', 'rise', 'dy', 'tilt', 'head', 'hx', 'hy', 'jaw', 'tail'] as const;
const FEET = ['paw', 'far', 'rear', 'rearFar'] as const;
const together = (changes: readonly Change[], much: number): Change => {
  const sum = (values: readonly (number | undefined)[]): number => values.reduce<number>((total, value) => total + (value ?? 0), 0) * much;
  const all: Change = {
    ...Object.fromEntries(NUMBERS.map((name) => [name, sum(changes.map((change) => change[name]))])),
    ...Object.fromEntries(FEET.map((name) => [name, [0, 1, 2].map((i) => sum(changes.map((change) => change[name]?.[i])))])),
  };
  return { ...all, dy: Math.min(FLATTEST, all.dy ?? 0), jaw: Math.min(1, all.jaw ?? 0) };
};
const struckPose = (event: Moved, name: MotionName): { readonly at: Change; readonly after: Change } => {
  const [part, way, much] = [PARTS[event.aim], WAYS[GOES[name] ?? 'shove'], SCALE[weightOf(event)]];
  return { at: together([part, way.at], much), after: together([part, way.at, way.after], much) };
};
// How far a blow presses it down, so that the foot on top goes down with it.
export const sinkOf = (event: Moved, name: MotionName): number => (GOES[name] === 'press' && event.result === 'hit' ? struckPose(event, name).at.dy ?? 0 : 0);

const BRACED: Change = { off: -6, dy: 14, tilt: 0.1, head: 0.42, hx: -11, hy: 9, tail: -0.5, paw: [9, 0], rear: [-7, 0] }; // low, chin in, feet apart
const TALL = 105; // pixels: whoever is taller only leans or steps back
const isTall = (target: Gene): boolean => reachOf(target).top > TALL;
const plainAway = (asked: Part, target: Gene, name: MotionName): Change => {
  const big = isTall(target);
  const aim = GOES[name] === 'press' ? 'body' : asked; // nobody ducks under a foot or jumps up into it
  if (aim === 'head') return big ? { off: -20, tilt: -0.14, head: -0.35, hx: -12, hy: -4 } : { off: -26, dy: 14, head: 0.3, hy: 12, hx: -6 }; // under it
  if (aim === 'legs' && !big) return { off: -34, rise: 30, tilt: -0.08, paw: [6, -12], far: [8, -9], rear: [-5, -8, 0.3], rearFar: [-3, -6, 0.3] }; // over it
  return big ? { off: -30, tilt: -0.08, head: -0.12, paw: [6, -8] } : { off: -42, rise: 13, tilt: -0.12, paw: [12, -9], far: [10, -6], rear: [-4, -3, 0.2] };
};
const FURTHER = 14; // out from under something big
const away = (event: Moved, target: Gene, name: MotionName): Change => {
  const pose = plainAway(event.aim, target, name);
  return isTall(geneOf(event.after[event.by].creature)) && !isTall(target) ? { ...pose, off: (pose.off ?? 0) - FURTHER } : pose;
};
// How far back it gets with this much room, and how far past the old spot the blow can then go without touching it.
const PAST = 16;
export const steppedBack = (event: Moved, name: MotionName, target: Gene, room: number): number => Math.min(room, -(away(event, target, name).off ?? 0));
export const pastFor = (event: Moved, name: MotionName, target: Gene, room: number): number => {
  const { off = 0, rise = 0, dy = 0 } = away(event, target, name);
  if (rise > 20 || dy > 10) return PAST; // it goes over or under
  const nose = isTall(target) ? 0 : reachOf(target).front - pointsOf(target, {}).chest[0];
  return Math.min(PAST, Math.min(room, -off) - nose - 6);
};
// A move made for two takes hold before it hurts.
const contact = (name: MotionName): number => motion(name).them?.[1]?.[0] ?? motion(name).hit;

const hurt = (event: Moved, name: MotionName, hit: number): Reaction => {
  const { hold } = timingOf(event, name);
  const { at, after } = struckPose(event, name);
  return { kind: 'hurt', keys: [[hit - 1, {}], [hit, at], [hit + hold + 1, at], [hit + hold + 3, after], [hit + hold + LASTS[weightOf(event)], {}]] };
};
export const reactionTo = (event: Moved, name: MotionName, target: Gene): Reaction | null => {
  const { gesture } = motion(name);
  if ((gesture === 'howl' && event.move.power === 0) || gesture === 'guard') return null;
  const { wind } = timingOf(event, name);
  const [meets, hit] = [contact(name) + wind, motion(name).hit + wind];
  if (event.result === 'dodged') {
    const pose = away(event, target, name);
    return { kind: 'dodging', keys: [[meets - 3, {}], [meets - 2, { dy: 5 }], [meets, pose], [hit + 2, { ...pose, rise: 0 }], [hit + 7, {}]] };
  }
  if (event.result === 'guarded') return { kind: 'bracing', keys: [[meets - 3, {}], [meets - 1, BRACED], [hit, { ...BRACED, off: -9 }], [hit + 2, { ...BRACED, off: -19 }], [hit + 4, { ...BRACED, off: -17 }], [hit + 9, {}]] };
  return weightOf(event) > 0 ? hurt(event, name, hit) : null;
};
// What it does in this frame of the event, if anything.
export const answerAt = (event: Moved, name: MotionName, target: Gene, t: number): (Reaction & { readonly t: number }) | null => {
  const answer = reactionTo(event, name, target);
  const [first, last] = [answer?.keys[0], answer?.keys.at(-1)];
  return answer !== null && first !== undefined && last !== undefined && t > first[0] && t < last[0] ? { ...answer, t } : null;
};
