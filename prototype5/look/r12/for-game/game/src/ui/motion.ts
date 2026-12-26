import type { Part } from '../rules/moves.ts';
import { lengthOf, motion } from './motions.ts';
import type { Amount, Change, Keys, Limb, MotionName } from './motions.ts';

// Where an animal is and how it stands in one frame of whatever it is doing.
type Reach = readonly [x: number, y: number, spin: number];
export type Stage = Readonly<Record<'tick' | 'dy' | 'tilt' | 'head' | 'hx' | 'hy' | 'jaw' | 'tail', number>> & Readonly<Record<Limb, Reach>> & {
  readonly blink: boolean; readonly wince: boolean; // wince: its eyes pressed shut in pain
  readonly off: number; readonly rise: number; // how far it has lunged, and how high it is off the ground
  readonly turned: boolean; readonly glare: boolean; readonly quake: number;
  readonly fade: number; // 0 solid to 1 gone
  readonly over: boolean; // upside down
  readonly ball: boolean; // rolled up
  readonly trunk: number; readonly swell: number; // where an elephant points its trunk, and how far a lion's mane stands out
  readonly sink: number; readonly wet: boolean; // how deep it is in the ground: at 1 only its eyes look out, at 2 it is gone; in water or in snow
  readonly hold: number; // 0 on its own feet to 1 between the attacker's front paws
  readonly shed?: number; // its antlers on their way down: 0 on its head, 1 on the ground
};
// aim: the part it goes for; sink: how far that goes down under the blow; past: how far a miss carries it on, or a guard keeps it off; gathered: 0 to 1, for a full charge
// curled: it goes for someone who is rolled up
export type Strike = { readonly aim: Part; readonly curled?: boolean; readonly sink: number; readonly past: number; readonly gathered: number };
export type Doing =
  | { readonly kind: 'waiting' }
  | { readonly kind: 'threatening'; readonly motion: MotionName }
  | { readonly kind: 'acting'; readonly motion: MotionName; readonly t: number; readonly blow?: Strike }
  | { readonly kind: 'taking'; readonly motion: MotionName; readonly t: number } // what a signature move does with the enemy
  | { readonly kind: 'leaving'; readonly t: number; readonly turned?: boolean } // turned: it runs with its back to the fight
  | { readonly kind: 'hurt' | 'bracing' | 'dodging'; readonly keys: Keys; readonly t: number } // keys: how it takes this one blow
  | { readonly kind: 'fallen' };

const WEARY: Change = { dy: 3, head: 0.16, hy: 3 };
const AMOUNTS: readonly Amount[] = ['off', 'rise', 'dy', 'tilt', 'head', 'hx', 'hy', 'jaw', 'tail', 'turn', 'glare', 'quake', 'fade', 'over', 'hold', 'shut', 'ball', 'trunk', 'swell', 'sink', 'wet'];
const LIMBS: readonly Limb[] = ['paw', 'far', 'rear', 'rearFar'];
const ease = (t: number): number => t * t * (3 - 2 * t);

const blend = (from: Change, to: Change, t: number): Change => {
  const mix = (a = 0, b = 0): number => a + (b - a) * t;
  return {
    ...Object.fromEntries(AMOUNTS.map((name) => [name, mix(from[name], to[name])])),
    ...Object.fromEntries(LIMBS.map((name) => [name, [0, 1, 2].map((i) => mix(from[name]?.[i], to[name]?.[i]))])),
  };
};

const keyPose = (keys: Keys, t: number): Change => {
  const next = keys.findIndex(([frame]) => frame > t);
  const [[start, from], [end, to]] = [keys[next - 1] ?? [0, {}], keys[next] ?? [1, {}]];
  if (next === 0) return {};
  return next < 0 ? {} : blend(from, to, ease((t - start) / (end - start)));
};

// At full charge it draws back further, low and staring.
const further = ({ off = 0, dy = 0, tilt = 0, ...rest }: Change): Change => ({ ...rest, off: off - 12, dy: dy + 4, tilt: tilt * 1.3 });
const gather = (pose: Change, much: number): Change =>
  (much === 0 ? pose : { ...blend(pose, further(pose), much), glare: 1 });

const actingPose = ({ motion: name, t, blow }: Extract<Doing, { kind: 'acting' }>): Change => (t < lengthOf(name) ? gather(keyPose(motion(name).keys, t), blow?.gathered ?? 0) : {});
const changeFor = (doing: Doing): Change => {
  if ('keys' in doing) return keyPose(doing.keys, doing.t);
  switch (doing.kind) {
    case 'waiting': case 'fallen': return {};
    case 'threatening': return keyPose(motion(doing.motion).keys, 0);
    case 'acting': return actingPose(doing);
    case 'taking': return keyPose(motion(doing.motion).them ?? [], doing.t);
    case 'leaving': return { off: -14 * doing.t, dy: -2 * (doing.t % 2), turn: Number(doing.turned === true) };
  }
};

export const poseFor = (doing: Doing, hp: number, tick: number, phase: number): Stage => {
  const breath = Math.sin(tick * 0.42 + phase);
  const main = changeFor(doing);
  const changes = [main, hp < 0.3 ? WEARY : {}, { dy: Number(breath > 0.3), hy: Number(breath <= -0.2), tail: Math.sin(tick * 0.3 + phase) * 0.12 }];
  const sum = (key: Amount): number => changes.reduce((total, change) => total + (change[key] ?? 0), 0);
  const reach = (limb: Limb): Reach => [main[limb]?.[0] ?? 0, main[limb]?.[1] ?? 0, main[limb]?.[2] ?? 0];
  return {
    tick, off: sum('off'), rise: sum('rise'), dy: sum('dy'), tilt: sum('tilt'), head: sum('head'), hx: sum('hx'), hy: sum('hy'), jaw: sum('jaw'), tail: sum('tail'),
    paw: reach('paw'), far: reach('far'), rear: reach('rear'), rearFar: reach('rearFar'),
    turned: sum('turn') >= 0.5, glare: sum('glare') >= 0.5, quake: sum('quake'), fade: sum('fade'), over: sum('over') >= 0.5, ball: sum('ball') >= 0.5, trunk: sum('trunk'), swell: sum('swell'), sink: sum('sink'), wet: sum('wet') >= 0.5, hold: sum('hold'), wince: doing.kind === 'hurt', blink: doing.kind === 'hurt' || sum('shut') >= 0.5 || (tick + phase) % 47 < 2,
  };
};
