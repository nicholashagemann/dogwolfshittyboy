import { pointsOf, reachOf } from '../art/animal.ts';
import type { Gene } from '../art/animal.ts';
import type { Part } from '../rules/moves.ts';
import { pivot } from './camera.ts';
import type { Standing } from './camera.ts';
import type { Grip } from './grip.ts';
import { poseFor } from './motion.ts';
import type { Stage } from './motion.ts';
import { lengthOf, motion } from './motions.ts';
import type { MotionName } from './motions.ts';

// A blow has to touch. The motions say how an animal strikes; this carries it as far, as high and as low as whoever it strikes at.
export type Lunge = Grip & { readonly target: Gene; readonly aim: Part; readonly curled?: boolean; readonly sink?: number; readonly past?: number };
type Tool = 'jaws' | 'skull' | 'chest' | 'rump' | 'paw' | 'hind' | 'toes'; // what it strikes with
type Point = readonly [ahead: number, up: number];
const TOOLS: Readonly<Partial<Record<MotionName, Tool>>> = {
  bite: 'jaws', snap: 'jaws', hamstring: 'jaws', chomp: 'jaws', nip: 'jaws',
  swipe: 'paw', flurry: 'paw', maul: 'paw', rampage: 'paw', punch: 'paw', slap: 'paw', chop: 'paw', stomp: 'paw', vanish: 'paw', buck: 'hind',
  sweep: 'skull', swept: 'skull', jerk: 'skull', jerked: 'skull', ram: 'skull', rammed: 'skull', trample: 'skull', trampled: 'skull', drive: 'skull', driven: 'skull', leap: 'toes', plunge: 'toes',
  slam: 'chest', crash: 'chest', roll: 'chest', bowled: 'chest', dive: 'chest', deepdive: 'chest', worry: 'jaws', savage: 'jaws', surge: 'jaws', engulf: 'jaws', flail: 'skull', windmill: 'skull', icebreak: 'paw', shatter: 'paw', pounce: 'chest', rump: 'rump', butt: 'skull', hook: 'skull', charge: 'skull',
};
const TOP = 105; // the highest that is still in the picture, on a hogzilla
const NEARER = 7; // pixels: whoever runs along someone's side to its tail is on our side of it
const LIFT = 58; // how high a foot can be put, in steps of the drawing
const CROUCH = 12;
const LEAP = 150; // the highest jump, in pixels of the world
const clamp = (low: number, value: number, high: number): number => Math.min(high, Math.max(low, value));

// The near side of the part it aims at: how far in front of the middle of the enemy, and between which heights.
type Goal = { readonly ahead: number; readonly low: number; readonly high: number; readonly foot: number; readonly shin: number }; // foot, shin: how far ahead the front of its legs is on the ground, and up at the shoulder
const at = (ahead: number): Pick<Goal, 'ahead' | 'foot' | 'shin'> => ({ ahead, foot: ahead, shin: ahead });
export const isOnTop = (name: MotionName): boolean => TOOLS[name] === 'toes';
// A ball has no head or tail to go for: every blow lands on its front, or on top.
const goalOnBall = (target: Gene, name: MotionName): Goal => {
  const { chest: [front, middle], size } = pointsOf(target, { ball: true });
  const top = middle * 2 - 4 * size;
  return isOnTop(name) ? { ...at(0), low: top, high: top } : { ...at(front - 3 * size), low: middle * 0.6, high: middle * 1.4 };
};
const goalOn = (target: Gene, aim: Part, name: MotionName): Goal => {
  const { lip, skull, chest, rump, toes, shoulder, size } = pointsOf(target, {});
  const [foot, shin] = [toes[0], shoulder[0]];
  const [breast, back] = [chest[1], reachOf(target).spots.body[1] + 9 * size];
  if (isOnTop(name)) return { ...at(chest[0] * -0.35), low: Math.max(back - 6 * size, breast + 6 * size), high: Math.max(back - 6 * size, breast + 6 * size) }; // it lands on the back, whatever it aims at
  if (aim === 'head') return { ...at((lip[0] + skull[0]) / 2), low: Math.min(lip[1], skull[1]), high: skull[1] + 6 * size };
  if (aim === 'legs') return { ahead: shin, foot, shin, low: 4, high: breast * 0.5 };
  if (aim === 'tail') return { ...at(rump[0] + 14 * size), low: rump[1] * 0.7, high: rump[1] };
  if (name === 'stomp' && back < LIFT) return { ...at(chest[0] * 0.4), low: back, high: back }; // a foot comes down on top of the small ones
  return { ahead: chest[0] - 4 * size, foot, shin, low: breast * 0.55, high: breast * 1.15 };
};

const under = (goal: Goal, by: number): Goal => ({ ...goal, low: Math.max(3, goal.low - by), high: Math.max(3, goal.high - by) });

// What it changes in its pose to get there. lift and kick: how high its front and its hind foot go; out and tuck: how far ahead.
type Fix = Readonly<Record<'hx' | 'hy' | 'head' | 'dy' | 'tilt' | 'lift' | 'kick' | 'out' | 'tuck', number>>;
const NONE: Fix = { hx: 0, hy: 0, head: 0, dy: 0, tilt: 0, lift: 0, kick: 0, out: 0, tuck: 0 };
// Lowers or lifts the head on its neck, which keeps its length, until the mouth is where it should be.
const bend = (gene: Gene, pose: Stage, tool: Tool, up: number, growth: number): Fix => {
  const from = pointsOf(gene, pose);
  const drop = Math.max(0, from[tool][1] - up / growth);
  const head = tool === 'jaws' ? Math.min(0.7, drop / (90 * from.size)) - Math.max(0, pose.jaw - 0.45) * 0.45 : 0; // a mouth open wide looks up, so that both jaws point at it
  const points = pointsOf(gene, { ...pose, head: pose.head + head });
  const dy = clamp(0, drop / 3 / points.size, CROUCH);
  const long = Math.hypot(points.nape[0] - points.neck[0], points.nape[1] - points.neck[1]);
  const wanted = points.nape[1] - points.neck[1] + up / growth - points[tool][1] + dy * points.size;
  const rise = clamp(-long * 0.95, wanted, Math.max(points.nape[1] - points.neck[1], long * 0.7));
  const along = Math.sqrt(Math.max(0, long * long - rise * rise)) * Math.sign(points.nape[0] - points.neck[0]);
  return { ...NONE, hx: (along - (points.nape[0] - points.neck[0])) / points.size, hy: (points.nape[1] - points.neck[1] - rise) / points.size, head, dy };
};
// A great head that never sinks behind its own shoulders only gets lower when the whole front goes down.
const KNEEL = { dy: 16, tilt: 0.26 };
const NEAR = 6; // close enough
const kneeling = (gene: Gene, pose: Stage, tool: Tool, fix: Fix, up: number): Fix => {
  const down = (much: number): Fix => ({ ...fix, dy: fix.dy + KNEEL.dy * much, tilt: fix.tilt + KNEEL.tilt * much });
  const places = Array.from({ length: 11 }, (_, i) => ({ much: i / 10, points: pointsOf(gene, plus(pose, down(i / 10))) }));
  const clear = places.filter(({ points: { low, lip, size } }) => Math.min(low[1], lip[1]) > 6 * size); // no chin or beard in the ground
  const best = clear.find(({ points }) => points[tool][1] - up < NEAR) ?? clear.at(-1);
  return best === undefined ? fix : down(best.much);
};
const footed = (pose: Stage, { lift, kick, out, tuck }: Fix): Stage => ({ ...pose, paw: [pose.paw[0] + out, pose.paw[1] + lift, pose.paw[2]], rear: [pose.rear[0] + tuck, pose.rear[1] + kick, pose.rear[2]] });
// A front leg reaches a little further than it stands, and no more: the rest is a leap. The paw has to be past the nose, or the head hides the blow.
const PAST_NOSE = 4;
const PULLED = 14; // how far the head can be drawn back for that
const near = (middle: number, step: number): readonly number[] => Array.from({ length: 33 }, (_, i) => middle + (i % 2 === 0 ? i / 2 : -(i + 1) / 2) * step); // the smallest change first
const strike = (gene: Gene, pose: Stage, up: number): Fix => {
  const [standing, { size, step, arm, paw, lip }] = [pointsOf(gene, {}), pointsOf(gene, pose)];
  const long = Math.hypot(standing.arm[0] - standing.paw[0], standing.arm[1] - standing.paw[1]) * 1.3 + 6 * size;
  const high = clamp(-long, up - arm[1], long * 0.4); // out rather than up
  const furthest = arm[0] + Math.sqrt(long * long - high * high);
  const clear = lip[0] + PAST_NOSE * size;
  const ahead = Math.min(furthest, Math.max(paw[0], clear));
  const lift = clamp(-LIFT - pose.paw[1], (paw[1] - arm[1] - high) / (size * step), -pose.paw[1]);
  // The drawing never stretches a leg, so asking for more does not always bring the paw further: take the least that gets it closest.
  const missedBy = (out: number): number => {
    const { arm: [x, y], paw: [far, low] } = pointsOf(gene, footed(pose, { ...NONE, lift, out }));
    return Math.abs(far - ahead) + 4 * Math.max(0, Math.hypot(x - far, y - low) - long - size / 2);
  };
  const best = (outs: readonly number[]): number => outs.reduce((found, each) => { const missed = missedBy(each); return missed < found.missed ? { out: each, missed } : found; }, { out: 0, missed: Infinity }).out;
  const out = best(near(best(near(0, 4)), 0.25));
  return { ...NONE, lift, out, hx: -clamp(0, (clear - ahead) / size, PULLED) };
};
const raise = (gene: Gene, pose: Stage, tool: Tool, by: number, growth: number): Fix => {
  const { size, long, paw } = pointsOf(gene, pose);
  if (tool === 'paw') return strike(gene, pose, paw[1] + by / growth);
  if (tool !== 'hind') return NONE;
  // A leg is only so long: to kick lower it must kick less far.
  const wanted = pointsOf(gene, pose).hind[1] + by / growth;
  const kick = clamp(-LIFT - pose.rear[1], -(wanted / (size * long)) - pose.rear[1], -pose.rear[1]);
  const tucks = Array.from({ length: 9 }, (_, i): Fix => ({ ...NONE, kick, tuck: -pose.rear[0] * i * 0.1 }));
  const missedBy = (fix: Fix): number => Math.abs(pointsOf(gene, footed(pose, fix)).hind[1] - wanted);
  return tucks.find((fix) => missedBy(fix) < 4 * size) ?? tucks.toSorted((a, b) => missedBy(a) - missedBy(b))[0] ?? NONE;
};
const plus = (pose: Stage, fix: Fix, much = 1): Stage => ({
  ...pose, hx: pose.hx + fix.hx * much, hy: pose.hy + fix.hy * much, head: pose.head + fix.head * much, dy: pose.dy + fix.dy * much, tilt: pose.tilt + fix.tilt * much,
});

type Aimed = { readonly further: number; readonly rise: number; readonly fix: Fix; readonly touch: Point }; // touch: where the blow lands, from the point the attacker stands on
const HEADED: ReadonlySet<Tool> = new Set(['jaws', 'skull']);
const placeOf = ({ stand: { lunge } }: Lunge, me: Standing, pose: Stage, [ahead, up]: Point): Point =>
  [pose.off * (pose.off > 0 ? lunge : 1) + (pose.turned ? pivot(me.reach, me.growth) - ahead * me.growth : ahead * me.growth), up * me.growth + pose.rise];
// How far its nose, its lower jaw or the beard on it would be in the ground.
const sunk = (gene: Gene, pose: Stage, growth: number): number => {
  if (pose.sink > 0) return 0; // it means to go down there
  const { low, lip } = pointsOf(gene, pose);
  return Math.max(0, 4 - Math.min(low[1], lip[1]) * growth - pose.rise);
};
type Try = { readonly blow: Lunge; readonly me: Standing; readonly it: Standing; readonly pose: Stage; readonly tool: Tool; readonly goal: Goal };
const attempt = ({ blow, me, it, pose, tool, goal: { low, high, ahead, foot, shin } }: Try): Aimed => {
  const { gene } = blow;
  const { growth } = me;
  const [, now] = placeOf(blow, me, pose, pointsOf(gene, pose)[tool]);
  const [least, most] = [low, high].map((each) => Math.min(TOP, each * it.growth));
  const wanted = clamp(least ?? 0, now, most ?? TOP);
  const up = HEADED.has(tool) ? wanted + sunk(gene, plus(pose, bend(gene, pose, tool, wanted - pose.rise, growth)), growth) : wanted;
  const fix = HEADED.has(tool) ? kneeling(gene, pose, tool, bend(gene, pose, tool, up - pose.rise, growth), (up - pose.rise) / growth) : raise(gene, pose, tool, up - now, growth);
  const reached = footed(plus(pose, fix), fix);
  const [along, there] = placeOf(blow, me, reached, pointsOf(gene, reached)[tool]);
  const rise = clamp(0, up - there, LEAP);
  const chest = clamp(0, ((there + rise) / (high * it.growth) - 0.55) / 0.3, 1);
  const front = foot + (shin - foot) * clamp(0, (there + rise) / (high * it.growth), 1); // the legs slope
  const gap = Math.abs(it.x - me.x) - (front + (ahead - front) * chest) * it.growth;
  return { further: gap - along, rise, fix, touch: [gap, clamp(3, there + rise, high * it.growth)] };
};

// Whoever leaves the ground stretches out in the air.
const STRETCH = 45; // pixels up, for the whole of it
const inAir = (rise: number): number => clamp(0, rise / STRETCH, 1);
const REARED = 0.24;
export const aimed = (blow: Lunge, name: MotionName): Aimed | null => {
  const tool = TOOLS[name];
  const { stand, by, target, aim, curled = false, sink = 0, past = 0 } = blow;
  const [me, it] = by === 'you' ? [stand.you, stand.foe] : [stand.foe, stand.you];
  if (tool === undefined) return null;
  const pose = poseFor({ kind: 'acting', motion: name, t: motion(name).hit }, 1, 0, 0);
  const goal = under(curled ? goalOnBall(target, name) : goalOn(target, aim, name), sink * pointsOf(target, {}).size);
  const plain = attempt({ blow, me, it, pose, tool, goal });
  const tilt = pose.turned ? 0 : -REARED * inAir(plain.rise);
  const final = tilt === 0 ? plain : attempt({ blow, me, it, pose: { ...pose, tilt: pose.tilt + tilt }, tool, goal });
  return { ...final, further: final.further + past, touch: [final.touch[0] + past, final.touch[1]], fix: { ...final.fix, tilt: final.fix.tilt + tilt } };
};

// The furthest it sticks out at the moment of the blow.
export const edgeAt = (blow: Lunge, name: MotionName): number | null => {
  const to = aimed(blow, name);
  const [me, { off, turned }] = [blow.stand[blow.by], poseFor({ kind: 'acting', motion: name, t: motion(name).hit }, 1, 0, 0)];
  if (to === null) return null;
  return turned ? to.touch[0] : Math.max(to.touch[0], off * blow.stand.lunge + to.further + me.reach.front * me.growth);
};

// Where the nose and the middle of the back are of someone who lands on top.
export const riderAt = (blow: Lunge, name: MotionName): { readonly nose: number; readonly back: number } | null => {
  const to = aimed(blow, name);
  if (to === null) return null;
  const pose = plus(poseFor({ kind: 'acting', motion: name, t: motion(name).hit }, 1, 0, 0), to.fix);
  const { lip, rump } = pointsOf(blow.gene, pose);
  const { growth } = blow.stand[blow.by];
  const from = pose.off * blow.stand.lunge + to.further;
  return { nose: from + lip[0] * growth, back: from + (rump[0] + (lip[0] - rump[0]) * 0.3) * growth };
};

// Whoever strikes is in front, unless a much bigger one would then hide more than half of the other.
export const hides = (blow: Lunge, name: MotionName): boolean => {
  const to = aimed(blow, name);
  const [me, it] = blow.by === 'you' ? [blow.stand.you, blow.stand.foe] : [blow.stand.foe, blow.stand.you];
  if (to === null || me.reach.top * me.growth < it.reach.top * it.growth * 1.3) return false;
  const pose = poseFor({ kind: 'acting', motion: name, t: motion(name).hit }, 1, 0, 0);
  const { lip, rump } = pointsOf(blow.target, {});
  const [gap, chest] = [Math.abs(it.x - me.x), pose.off * blow.stand.lunge + to.further + pointsOf(blow.gene, pose).chest[0] * me.growth];
  return !pose.turned && chest - (gap - lip[0] * it.growth) > ((lip[0] - rump[0]) * it.growth) / 2;
};
const lifted = ({ gene, by, stand }: Lunge, stage: Stage): Stage => {
  const { growth } = stand[by];
  return { ...stage, hy: stage.hy - sunk(gene, stage, growth) / (pointsOf(gene, stage).size * growth) };
};

// Between the wind-up and the blow it covers the ground in one bound; on the way back it steps.
const LIMBS = ['paw', 'far', 'rear', 'rearFar'] as const;
type Legs = Readonly<Record<(typeof LIMBS)[number], readonly [number, number, number]>>;
const STRIDE = 46;
const FLIGHT: Legs = { paw: [13, -13, 0], far: [16, -9, 0], rear: [-13, -6, 0.6], rearFar: [-9, -3, 0.5] };
const times = (legs: Legs, much: number): Legs => {
  const some = ([x, y, spin]: readonly [number, number, number]): readonly [number, number, number] => [x * much, y * much, spin * much];
  return { paw: some(legs.paw), far: some(legs.far), rear: some(legs.rear), rearFar: some(legs.rearFar) };
};
const stepping = (gone: number, speed: number): Legs => {
  const much = clamp(0, speed / 8, 1);
  const foot = (late: number): readonly [number, number, number] => {
    const phase = (((gone / STRIDE + late) % 1) + 1) % 1;
    return [Math.cos(phase * Math.PI * 2) * 7 * much, -Math.max(0, Math.sin(phase * Math.PI * 2)) * 6 * much, 0];
  };
  return { paw: foot(0), rearFar: foot(0.1), far: foot(0.5), rear: foot(0.6) };
};

// How far along it is at this frame: of the way there, of the jump, and how fast it goes.
type Going = { readonly much: number; readonly high: number; readonly late: number; readonly gone: number; readonly speed: number };
const goingAt = (name: MotionName, t: number, further: number, lunge: number): Going => {
  const { hit } = motion(name);
  const off = (when: number): number => poseFor({ kind: 'acting', motion: name, t: when }, 1, 0, 0).off;
  const share = (when: number): number => (when >= lengthOf(name) ? 0 : clamp(0, off(when) / off(hit), 1));
  const gone = (when: number): number => share(when) * further + off(when) * lunge;
  const much = share(t);
  return {
    much, gone: gone(t), speed: t === 0 ? 0 : Math.abs(gone(t) - gone(t - 1)),
    high: t > hit ? clamp(0, much * 2.2 - 1.2, 1) : much, // it comes down faster than it goes back
    late: t >= hit ? much : clamp(0, (t - hit + 2) / 2, 1) * much, // a foot goes to its mark only at the last moment
  };
};
const legsAt = ({ speed, gone, high }: Going, rise: number, past: number): Legs & { readonly hop: number } => {
  const bound = past < 0 ? clamp(0, (speed - 12) / 24, 1) : 0;
  const air = Math.max(bound * 0.7, inAir(rise * high));
  return { ...(air === 0 && past > 2 ? stepping(gone, speed) : times(FLIGHT, air)), hop: bound * 5 };
};

const BUSY: Readonly<Partial<Record<Tool, ReadonlySet<(typeof LIMBS)[number]>>>> = { paw: new Set(['paw', 'far']), hind: new Set(['rear', 'rearFar']) }; // feet that are striking
const BOTH: ReadonlySet<MotionName> = new Set(['stomp', 'maul', 'icebreak', 'shatter']); // with both front feet
type Carried = { readonly ahead: number; readonly stage: Stage };
export const carry = (blow: Lunge, name: MotionName, t: number, stage: Stage): Carried => {
  const to = aimed(blow, name);
  const tool = TOOLS[name];
  if (to === null || tool === undefined) return { ahead: 0, stage: motion(name).gesture === 'howl' ? lifted(blow, stage) : stage };
  const going = goingAt(name, t, to.further, blow.stand.lunge);
  const { much, high, late } = going;
  const { hop, ...legs } = legsAt(going, to.rise, t - motion(name).hit);
  const { lift, kick, out, tuck } = to.fix;
  const both = BOTH.has(name) ? 1 : 0;
  const moved = { paw: [out, lift], far: [out * both, lift * both], rear: [tuck, kick], rearFar: [tuck, kick] } as const;
  const foot = (limb: (typeof LIMBS)[number]): readonly [number, number, number] => {
    const [x, y, spin] = stage[limb];
    const [right, down, turn] = BUSY[tool]?.has(limb) === true ? [moved[limb][0] * late, moved[limb][1] * late, 0] : legs[limb];
    return [x + right, y + down, spin + turn];
  };
  const feet = { paw: foot('paw'), far: foot('far'), rear: foot('rear'), rearFar: foot('rearFar') };
  const moving: Stage = { ...plus(stage, to.fix, much), ...feet, rise: stage.rise + to.rise * high + hop - (blow.aim === 'tail' && !hides(blow, name) ? NEARER * much : 0) };
  return { ahead: much * to.further, stage: lifted(blow, moving) }; // no head goes into the ground, on the way there or back
};
