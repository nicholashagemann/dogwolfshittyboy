import { geneOf, reachOf } from '../art/animal.ts';
import type { Reach } from '../art/animal.ts';
import { STAGE } from './brush.ts';
import { WORLD } from '../places/plot.ts';
import { growthOf } from '../rules/creature.ts';
import type { Creature } from '../rules/creature.ts';
import type { Fight, Side } from '../rules/fight.ts';

// Where everyone stands, and how far back the camera must pull to fit them. Distances are in the world's own pixels.
export const FIELD = { x: 104, w: 376, h: 270, middle: 292, floor: 214 } as const; // the window onto the world, on the 480x270 screen
const FARTHEST = 1.66; // the backdrops are painted this much bigger than the window
const GAP = { near: 44, far: 76 };
const EDGE = 12;
const TALLEST = 160; // room for a head under the name plates

// Screen pixels for each step of the stage. Whole numbers keep the art even, but not if that wastes much of the window.
export const dotsFor = (w: number, h: number): number => {
  const most = Math.min(w / STAGE.w, h / STAGE.h);
  const whole = Math.floor(most);
  return whole >= most * 0.88 ? whole : most;
};

// Whole screen pixels for every art pixel keep the picture crisp; if that would shrink things too much, just fit.
export const pullBack = (need: number, dots: number): number => {
  if (need <= 1) return 1;
  const crisp = dots / Math.max(1, Math.floor(dots / need));
  return Math.min(FARTHEST, crisp >= need && crisp <= need * 1.25 ? crisp : need);
};
// The screen shakes for a few frames after a blow, or for as long as something heavy lands.
export const jolt = (shake: number, quakes: boolean, tick: number): [number, number] => {
  const left = Math.max(shake, quakes ? 1 + (tick % 6) : 0);
  const hard = shake > 5 ? 2 : 1; // a critical hit, or a heavy one at full charge
  return left === 0 ? [0, 0] : [(left % 2 === 1 ? 2 : -2) * hard, (left % 3 === 0 ? -1 : 1) * hard];
};
export const toScreen = ([x, y]: readonly [number, number], zoom: number): readonly [number, number] =>
  [FIELD.middle + (x - WORLD.middle) / zoom, FIELD.floor + (y - WORLD.floor) / zoom];
export const leftEdge = (zoom: number): number => WORLD.middle - (FIELD.w / 2) * zoom;

// Hogzilla outgrows the screen. It keeps its place on the left while the rest of it goes up and off, until only legs are left.
const HEAD_LEAVES = 120; // its head is this high when the camera starts to follow the legs instead
const pinned = (nose: number, { front, spots }: Reach, growth: number): number => {
  const legs = Math.min(1, Math.max(0, (spots.head[1] * growth - HEAD_LEAVES) / 110));
  return Math.round(nose - (front + (spots.legs[0] - front) * legs) * growth - 34 * legs);
};

// An animal that turns around to kick stays on the same patch of ground: its tail goes where its nose was.
export const pivot = ({ front, back }: Reach, growth: number): number => (front - back) * growth;

export type Standing = { readonly x: number; readonly reach: Reach; readonly growth: number };
export type Stand = { readonly need: number; readonly lunge: number } & Readonly<Record<Side, Standing>>;
// Measured without wounds, so nobody shuffles about when a tail comes off.
export const standFor = ({ you, foe }: Pick<Fight, 'you' | 'foe'>): Stand => {
  const [mine, theirs] = [reachOf(geneOf(you.creature)), reachOf(geneOf(foe.creature))];
  const bodies = mine.back + mine.front + theirs.front + theirs.back + EDGE * 2;
  const gap = Math.min(GAP.far, Math.max(GAP.near, FIELD.w - bodies));
  const left = WORLD.middle - (bodies + gap) / 2 + EDGE;
  const nose = left + mine.back + mine.front;
  const growth = growthOf(you.creature);
  return {
    need: Math.max((bodies + gap) / FIELD.w, mine.top / TALLEST, theirs.top / TALLEST), lunge: (gap + 14) / (GAP.far + 14),
    you: { reach: mine, growth, x: growth === 1 ? Math.round(nose - mine.front) : pinned(nose, mine, growth) },
    foe: { reach: theirs, growth: 1, x: Math.round(nose + gap + theirs.front) },
  };
};

// How far someone can step back before its tail leaves the picture.
export const roomBehind = ({ need, ...both }: Stand, side: Side): number => {
  const { x, reach, growth } = both[side];
  const half = (FIELD.w * Math.max(1, need)) / 2;
  return Math.max(0, half - Math.abs(x - WORLD.middle) - reach.back * growth - 2);
};

export const zoomFor = ({ need }: Pick<Stand, 'need'>, dots: number): number => pullBack(need, dots);

// One animal alone, centred in a stretch of the screen. The camera makes room for its ordinary size only: growing out of the picture is the joke.
export type Alone = { readonly x: number; readonly zoom: number; readonly growth: number };
export const standAlone = (creature: Creature, [from, to]: readonly [number, number], dots: number): Alone => {
  const reach = reachOf(geneOf(creature));
  const { front, back, top } = reach;
  const growth = growthOf(creature);
  const zoom = pullBack(Math.max((front + back + EDGE) / (to - from), top / TALLEST), dots);
  const middle = WORLD.middle + ((from + to) / 2 - FIELD.middle) * zoom;
  return { zoom, growth, x: growth === 1 ? Math.round(middle + (back - front) / 2) : pinned(middle + (front + back) / 2, reach, growth) };
};
