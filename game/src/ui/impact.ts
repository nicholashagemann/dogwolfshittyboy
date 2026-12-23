import type { FightEvent } from '../rules/fight.ts';
import { motion } from './motions.ts';
import type { MotionName } from './motions.ts';

// What a blow does to the picture: how heavy it feels, how long everything stands still when it lands, how hard the screen shakes.
export type Moved = Extract<FightEvent, { kind: 'move' }>;
type Force = Pick<Moved, 'damage' | 'result' | 'critical' | 'full'>;
export type Weight = 0 | 1 | 2 | 3;
const [MIDDLING, HEAVY] = [0.15, 0.35]; // shares of full health
export const weightOf = ({ damage, result }: Pick<Force, 'damage' | 'result'>): Weight => {
  if (result !== 'hit' || damage <= 0) return 0;
  if (damage < MIDDLING) return 1;
  return damage < HEAVY ? 2 : 3;
};
// Moves made for two have pauses of their own, and a call or a guard hits nobody.
// The music makes room for these.
export const hushes = (event: FightEvent): boolean => event.kind === 'move' && event.result === 'hit' && (event.critical || event.after[event.by === 'you' ? 'foe' : 'you'].hp <= 0);
export const isBlow = (name: MotionName): boolean => motion(name).them === undefined && motion(name).gesture !== 'howl' && motion(name).gesture !== 'guard';

const HOLDS = [0, 1, 1, 2] as const; // frames, a twelfth of a second each
const LONGER = 2; // for a critical hit
const WIND = 3; // at full charge it gathers itself first
export type Timing = { readonly wind: number; readonly hold: number };
export const timingOf = (event: Force, name: MotionName): Timing => {
  if (!isBlow(name)) return { wind: 0, hold: 0 };
  const weight = weightOf(event);
  return { wind: event.full ? WIND : 0, hold: HOLDS[weight] + (event.critical && weight > 0 ? LONGER : 0) };
};

// Which frame of its motion the attacker is in. It waits at the end of its wind-up; a bite then stands still with its teeth in, everything else at the moment it lands.
const windUp = (name: MotionName): number => motion(name).keys[1]?.[0] ?? 0;
export const frameAt = ({ wind, hold }: Timing, name: MotionName, t: number): number => {
  const { hit, gesture } = motion(name);
  const [back, still] = [windUp(name), gesture === 'bite' ? hit + 1 : hit];
  const now = t <= back ? t : Math.max(back, t - wind);
  return now <= still ? now : Math.max(still, now - hold);
};
// How far it has gathered itself, from 0 to 1.
export const gathered = ({ wind }: Timing, name: MotionName, t: number): number => {
  const back = windUp(name);
  if (wind === 0 || t >= back + wind + 2) return 0;
  return t <= back + wind ? t / (back + wind) : 0.5; // it goes on creeping back: a still would look like a hang
};

const SHAKES = [2, 3, 4, 5] as const; // the first for what gets past a guard
export const shakeOf = (event: Force): number => (event.damage <= 0 ? 0 : SHAKES[weightOf(event)] + (event.critical ? 3 : 0) + Number(event.full));
export const markSize = (event: Force): number => 1 + (weightOf(event) === 3 ? 0.2 : 0) + (event.critical ? 0.45 : 0) + (event.full && event.result === 'hit' ? 0.25 : 0);
