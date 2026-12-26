import { species } from '../rules/species.ts';
import type { Species, SpeciesId } from '../rules/species.ts';
import type { Creature } from '../rules/creature.ts';
import type { MoveId, Part } from '../rules/moves.ts';
import { RULES } from '../rules/balance.ts';
import { growthOf, legsOf, ripeOf } from '../rules/creature.ts';
import { SPECIAL_MOTIONS } from './specials.ts';

// Every way an animal can move, as key poses at twelve frames a second. The first pose is the tell: what it holds while it threatens, and where the attack starts.
export type Amount = 'over' | 'hold' | 'shut' | 'off' | 'rise' | 'dy' | 'tilt' | 'head' | 'hx' | 'hy' | 'jaw' | 'tail' | 'turn' | 'glare' | 'quake' | 'fade' | 'ball' | 'trunk' | 'swell' | 'sink' | 'wet' | 'roll';
export type Limb = 'paw' | 'far' | 'rear' | 'rearFar'; // near and far front foot, near and far hind foot
export type Change = Partial<Record<Amount, number>> & Partial<Record<Limb, readonly number[]>>; // a foot moves x, y and turns
type Key = readonly [frame: number, pose: Change];
export type Gesture = 'bite' | 'claw' | 'slam' | 'howl' | 'guard'; // what the hit looks like
export type Keys = readonly Key[];
export type Motion = { readonly gesture: Gesture; readonly hit: number; readonly first?: number; readonly by?: 'trunk' | 'antlers'; readonly lands?: number; readonly eyes?: readonly [on: number, off: number]; readonly keys: readonly Key[]; readonly them?: readonly Key[] }; // lands: when whoever it threw comes down; first: when it hits the other part, if it hurts two; by: what it holds them with, if not its paws; eyes: the frames its hands lie over the enemy's eyes; them: what it does to the enemy meanwhile, if it lands

const BITING = { off: 72, dy: 1, tilt: 0.08, head: 0.05, hx: 6 };
const BUTTING = { off: 78, dy: 3, tilt: 0.14, head: 0.95, hx: 12, hy: 13 };
const KICKING = { turn: 1, off: 56, tilt: 0.28, head: 0.05, hy: 6, tail: 0.75, rear: [-42, -40, 1.45], rearFar: [-37, -34, 1.35] };
const STAMPED = { off: 46, dy: 2, tilt: -0.04, head: -0.12, hx: -8, hy: -7, paw: [26, 0], far: [22, 0] }; // head up, both front feet out ahead
const TOSSED = { off: 72, tilt: -0.24, head: -0.6, hx: 4, hy: -13, paw: [6, -16], far: [6, -10], jaw: 0.2 };
const FLYING = { tilt: -0.2, paw: [16, -14], far: [18, -11], rear: [-13, -7, 0.7], rearFar: [-11, -5, 0.7] };
const SHOUTING = { off: 6, tilt: 0.04, head: 0.02, hx: 10, hy: 2 };
const SNARLING = { off: 4, tilt: 0.27, dy: 1, head: -0.32, hy: -3, hx: 6, jaw: 0.24, tail: 0.5, paw: [13, 0], far: [10, 0] }; // chest down, rump up
const STARING = { off: 5, tilt: -0.03, head: 0.32, hx: 3, hy: -8, glare: 1 }; // at its full height, looking down its nose
const BEATING = { tilt: -0.34, head: -0.1, jaw: 0.4 };
const RAISED = { off: -6, paw: [-2, -52], tilt: -0.34, head: -0.1, hx: -8, jaw: 0.2 };
const PUNCHED = { paw: [48, -42], tilt: -0.02, head: 0.08, hx: -14, jaw: 0.35 };
const OPEN = { tilt: -0.4, head: 0.12, paw: [34, -58], far: [40, -70], jaw: 0.35 };
const GRIPPED = { off: 84, dy: 5, tilt: 0.06, head: 0.14, hy: 3, paw: [36, -16], far: [44, -20], jaw: 0.3 };
const HOISTED = { off: 70, tilt: -0.42, head: -0.1, paw: [30, -84], far: [38, -90], jaw: 0.6 };
const SLAMMED = { off: 84, dy: 8, tilt: 0.12, head: 0.2, hy: 4, paw: [30, -8], far: [36, -10], jaw: 0.7 };
const SPRAYING = { turn: 1, off: 34, tilt: 0.16, head: 0.1, tail: 1.1 };

const LOW = { off: 70, dy: 11, tilt: 0.16, head: 0.28, hx: 8, hy: 24, tail: 0.3 };
const AIMING = { head: 0.6, hy: 15, hx: 4, dy: 4, tilt: 0.06 };
const SHOVING = { head: 0.5, hy: 11, hx: 8, dy: 2, tilt: 0.09 };
const MOON = { head: -1.12, hy: -9, hx: -7, dy: 2, tilt: -0.1, tail: -0.25 };
const TOWERING = { tilt: -0.52, head: 0.24, hx: 0, paw: [16, -62], far: [14, -54], glare: 1 };
const TEARING = { off: 62, tilt: -0.06, dy: 4, head: 0.1, jaw: 0.75, glare: 1 };
const POUNCED = { off: 82, rise: 12, tilt: 0.12, paw: [22, -22], far: [18, -12], rear: [-8, -5, 0.4], rearFar: [-6, -4, 0.4], jaw: 0.5 };

// The wind-ups of the signature moves, and what they hold on to.
const FANGED = { tilt: -0.4, head: -0.16, hy: -2, paw: [16, -50], far: [12, -40], jaw: 1, glare: 1 };
const PINNING = { off: 112, dy: 5, tilt: 0.14, head: 0.42, hy: 12, hx: 6, jaw: 0.35, paw: [24, -6], far: [18, -2] };
const RAKING = { head: 0.86, hy: 20, hx: 4, dy: 8, tilt: 0.12, paw: [10, -2], glare: 1 };
const TRUMPETING = { tilt: -0.3, head: -0.42, hy: -6, paw: [12, -32], far: [18, -26], jaw: 0.5, glare: 1 };
const GORING = { head: 0.72, hy: 18, hx: 6, dy: 7, tilt: 0.1 };
const CLOSED = { dy: 7, tilt: 0.14, head: 0.34, hy: 20, hx: 6, jaw: 0 };
const GAPING = { tilt: -0.14, head: -0.5, hy: -6, hx: -4, dy: 2, jaw: 1, glare: 1 };
const LOOMING = { tilt: -0.54, head: 0.3, paw: [8, -72], far: [22, -80], jaw: 0.6, glare: 1 };

// Great antlers: forehead on the ground, and up with whoever lies on them.
const SCOOPING = { head: 1.15, hy: 20, hx: 6, dy: 9, tilt: 0.14, paw: [10, 0] };
const STRIDING = { paw: [18, -14], far: [14, -18], rear: [-14, -8, 0.5], rearFar: [-10, -5, 0.4] };
const HEAVING = { tilt: -0.2, head: 0, hy: 14, hx: 2, paw: [6, -14], far: [4, -6], jaw: 0.3 };
const DANGLED = { tilt: -0.12, head: 0.02, hy: 3, paw: [6, -10], far: [9, -7], rear: [-6, -5, 0.3], rearFar: [-4, -3, 0.3], jaw: 0.7 };
const SCOOPED = { ...DANGLED, tilt: -0.3, head: -0.35, hy: 0, jaw: 0.9, shut: 1 };
const CRASHED = { head: 0.75, hy: 26, hx: 4, jaw: 1, shut: 1, paw: [8, -10], far: [12, -6], rear: [-8, -8, 0.4], rearFar: [-4, -4, 0.3] };
const THROWN = 60; // how high the throw goes, on top of the antlers, in pixels: the light ones come up behind the name plates for a few frames (Nick: keep it)
const TIPPED = 14; // and how high it goes below full charge
// Off the antlers, up and over, a quarter turn at a time, and back to where it stood.
const flight = ([start, end]: readonly [number, number], high: number, turns: number): readonly Key[] =>
  Array.from({ length: end - start }, (_, i) => { const t = (i + 1) / (end - start + 1); return [start + i, { ...SCOOPED, tilt: 0, hold: 1 - t, rise: high * 4 * t * (1 - t), roll: Math.ceil(turns * t) }]; });

// Peekaboo: both hands up with the fingers spread, then over its eyes.
const SPREAD = { tilt: -0.5, head: 0.3, paw: [16, -76], far: [28, -92], jaw: 0.4 };
const COVERING = { off: 92, tilt: -0.3, head: 0.12, paw: [36, -66], far: [41, -69], rear: [6, -4, -0.2], jaw: 0.2 };

// How each signature move starts, at any charge. Nick: the same start and the same tell, charged or not. What follows may differ, this may not.
const OPENINGS = {
  grab: [[0, OPEN], [3, { ...OPEN, off: -10, dy: 6, jaw: 0.5 }]],
  stab: [[0, FANGED], [3, { ...FANGED, off: -10, tilt: -0.46, dy: 4 }]],
  rake: [[0, RAKING], [2, { ...RAKING, off: -8, head: 0.66 }], [4, { ...RAKING, off: -14, head: 0.98 }]],
  tusks: [[0, TRUMPETING], [3, { ...TRUMPETING, off: -8, tilt: -0.34, paw: [14, -44], jaw: 0.8 }], [5, { ...AIMING, off: -14, dy: 7, quake: 1 }], [7, { ...AIMING, off: -16 }]],
  crush: [[0, GAPING], [3, { ...GAPING, off: -10, dy: 5, tilt: -0.18 }], [6, { ...GAPING, off: -12, dy: 6, tilt: -0.2, quake: 0.4 }]],
  cleave: [[0, LOOMING], [4, { ...LOOMING, off: -4, tilt: -0.6, jaw: 0.9 }], [7, { ...LOOMING, off: 22, dy: 3, jaw: 0.8 }]],
} as const satisfies Readonly<Record<string, readonly Key[]>>;

const MOTIONS = {
  ...SPECIAL_MOTIONS,
  // mouths
  bite: { gesture: 'bite', hit: 7, keys: [[0, { head: 0.24, hy: 15, hx: 8, jaw: 0.24, tilt: 0.05, dy: 2 }], [3, { off: -9, dy: 5, tilt: 0.04, head: 0.28, hy: 17, hx: 4, jaw: 0.6 }], [6, { ...BITING, off: 66, jaw: 0.75 }], [7, { ...BITING, jaw: 0.75 }], [8, { ...BITING, jaw: 0 }], [9, BITING], [13, {}]] },
  snap: { gesture: 'bite', hit: 7, keys: [[0, { head: 0.2, hy: 13, hx: 9, jaw: 0.26, tilt: 0.06, dy: 3 }], [3, { off: -10, dy: 7, tilt: 0.05, head: 0.24, hy: 15, hx: 5, jaw: 0.55 }], [6, { ...BITING, off: 66, jaw: 0.7 }], [7, { ...BITING, jaw: 0.7 }], [8, { ...BITING, jaw: 0.08 }], [9, { ...BITING, head: 0.4, hy: 7, jaw: 0.08 }], [11, { ...BITING, off: 66, head: -0.2, hy: 1, jaw: 0.08 }], [13, { ...BITING, off: 58, head: 0.3, hy: 5, jaw: 0.08 }], [17, {}]] },
  // goes in low, for the ankles, and hangs on
  hamstring: { gesture: 'bite', hit: 7, keys: [[0, { head: 0.3, hy: 22, hx: 6, jaw: 0.3, tilt: 0.12, dy: 8, tail: -0.2, paw: [9, -17] }], [3, { off: -10, dy: 8, tilt: 0.1, head: 0.06, hy: 17, jaw: 0.8, paw: [12, -20] }], [6, { ...LOW, off: 62, jaw: 0.75 }], [7, { ...LOW, jaw: 0.75 }], [8, { ...LOW, jaw: 0 }], [9, { ...LOW, off: 60, head: 0.1, hx: 4, jaw: 0.05 }], [11, { ...LOW, off: 66, head: 0.5, jaw: 0.05 }], [13, { ...LOW, off: 52, head: 0.1, hx: 2, jaw: 0.05 }], [17, {}]] },
  chomp: { gesture: 'bite', hit: 8, keys: [[0, { head: -0.06, hy: 6, hx: 6, jaw: 0.5, dy: 3 }], [4, { off: -8, dy: 5, tilt: -0.02, head: -0.14, hy: 5, jaw: 0.95 }], [7, { ...BITING, head: -0.16, jaw: 0.95 }], [8, { ...BITING, off: 76, head: -0.1, jaw: 0.95 }], [9, { ...BITING, off: 76, head: 0.2, hy: 7, jaw: 0 }], [11, { ...BITING, off: 74, head: 0.2, hy: 7 }], [16, {}]] },
  nip: { gesture: 'bite', hit: 6, keys: [[0, { head: 0.2, hy: 13, hx: 9, jaw: 0.3, tilt: 0.04 }], [3, { off: -6, tilt: 0.03, head: 0.2, hx: 3, hy: 13, jaw: 0.46 }], [5, { off: 66, tilt: 0.06, head: 0.16, hx: 12, hy: 8, jaw: 0.42 }], [6, { off: 70, tilt: 0.07, head: 0.16, hx: 12, hy: 8, jaw: 0.42 }], [7, { off: 70, tilt: 0.07, head: 0.22, hx: 12, hy: 9, jaw: 0 }], [8, { off: 64, head: -0.05, hx: 4, hy: 2 }], [12, {}]] },
  // legs
  swipe: { gesture: 'claw', hit: 7, keys: [[0, { paw: [6, -26], tilt: -0.1, hx: -4, dy: 2 }], [4, RAISED], [6, { off: 50, paw: [34, -58], tilt: -0.24, head: 0.02, hx: -12, jaw: 0.35 }], [7, { off: 58, paw: [46, -34], tilt: -0.1, head: 0.12, hx: -14, hy: 4, dy: 2, jaw: 0.4 }], [9, { off: 58, paw: [34, -6], tilt: 0.06, head: 0.26, hx: -8, hy: 8, dy: 5, jaw: 0.3 }], [13, {}]] },
  flurry: { gesture: 'claw', hit: 6, keys: [[0, { paw: [6, -26], tilt: -0.1, hx: -4, dy: 2 }], [3, RAISED], [5, { off: 54, paw: [34, -54], far: [8, -20], tilt: -0.22, hx: -12, jaw: 0.3 }], [6, { off: 58, paw: [40, -40], far: [20, -10], tilt: -0.12, head: 0.1, hx: -14, jaw: 0.35 }], [8, { off: 62, paw: [14, -8], far: [34, -38], tilt: -0.12, head: 0.1, hx: -14, jaw: 0.4 }], [10, { off: 62, paw: [40, -30], far: [12, -6], tilt: -0.08, head: 0.14, hx: -14, jaw: 0.35 }], [15, {}]] },
  maul: { gesture: 'claw', hit: 8, keys: [[0, { paw: [20, -36], tilt: -0.17, off: -3 }], [5, { off: -4, tilt: -0.3, head: 0.15, paw: [10, -56], far: [6, -10], jaw: 0.3 }], [7, { off: 48, tilt: -0.26, head: 0.15, paw: [30, -48], far: [20, -26], jaw: 0.5 }], [8, { off: 58, tilt: -0.04, dy: 4, paw: [30, -14], far: [26, -10], jaw: 0.5 }], [11, { off: 58, dy: 5, paw: [22, 0], far: [18, 0], jaw: 0.3 }], [16, {}]] },
  // stands to its full height, roars, then tears down with one paw after the other
  rampage: { gesture: 'claw', hit: 11, keys: [[0, { paw: [12, -38], far: [16, -32], tilt: -0.32, head: 0.12, jaw: 0.5, glare: 1, off: -3 }], [4, { ...TOWERING, off: -4, jaw: 0.8 }], [6, { ...TOWERING, off: 2, hx: 3, jaw: 0.95, quake: 0.4 }], [8, { ...TOWERING, off: 14, jaw: 0.9, quake: 0.4 }], [10, { ...TOWERING, off: 54, tilt: -0.34, paw: [32, -48], jaw: 0.9 }], [11, { ...TEARING, paw: [30, -10], far: [18, -52], quake: 1 }], [13, { ...TEARING, off: 66, paw: [12, 0], far: [30, -42] }], [14, { ...TEARING, off: 72, paw: [6, 0], far: [28, -6], quake: 1 }], [17, { ...TEARING, off: 70, jaw: 0.5 }], [22, {}]] },
  punch: { gesture: 'slam', hit: 7, keys: [[0, { paw: [32, -26], tilt: -0.05, dy: 4, off: -5 }], [4, { off: -10, tilt: -0.32, paw: [-2, -62], head: 0.08 }], [6, { off: 48, tilt: -0.1, head: 0.05, hx: -12, paw: [34, -44] }], [7, { off: 60, ...PUNCHED }], [9, { off: 60, ...PUNCHED }], [14, {}]] },
  buck: { gesture: 'slam', hit: 7, keys: [[0, { turn: 1, head: 0.12, hy: 3, rear: [3, -12, 0.25] }], [3, { turn: 1, off: 20, dy: 4, tilt: 0.04, head: 0.25, hy: 6, rear: [9, -16, 0.3], rearFar: [7, -9, 0.2] }], [6, { ...KICKING, off: 50, tilt: 0.24, rear: [-18, -34, 0.95], rearFar: [-15, -28, 0.85] }], [7, KICKING], [9, KICKING], [12, { turn: 1, off: 34, dy: 3 }], [13, { off: 28, dy: 2 }], [17, {}]] },
  chop: { gesture: 'slam', hit: 7, keys: [[0, { paw: [19, -38], tilt: -0.19, head: 0.12, hy: 5, off: -3 }], [4, { off: -5, tilt: -0.22, head: 0.12, paw: [16, -50], far: [3, -6] }], [6, { off: 48, tilt: -0.24, head: 0.15, paw: [30, -44], far: [16, -30] }], [7, { off: 58, tilt: -0.14, head: 0.12, paw: [31, -20], far: [26, -44] }], [9, { off: 60, tilt: -0.06, paw: [20, 0], far: [28, -18] }], [14, {}]] },
  // the same kick from down low: legs this short show nothing when it stands up for it
  scuff: { gesture: 'slam', hit: 7, keys: [[0, { paw: [46, -44], tilt: -0.02, dy: 6, head: 0.34, hy: 9, hx: -4, off: -3 }], [4, { off: -8, dy: 8, tilt: -0.05, head: 0.34, hy: 8, hx: -6, paw: [38, -56] }], [6, { off: 48, tilt: -0.24, head: 0.15, paw: [30, -44], far: [16, -30] }], [7, { off: 58, tilt: -0.14, head: 0.12, paw: [31, -20], far: [26, -44] }], [9, { off: 60, tilt: -0.06, paw: [20, 0], far: [28, -18] }], [14, {}]] },
  stomp: { gesture: 'slam', hit: 8, keys: [[0, { paw: [16, -42], tilt: -0.2, head: 0.28, hy: 2, off: -3 }], [4, { off: 12, tilt: -0.36, head: 0.26, dy: -2, paw: [12, -62], far: [8, -44] }], [6, { off: 40, tilt: -0.42, head: 0.32, dy: -3, paw: [18, -68], far: [12, -50] }], [8, { ...STAMPED, quake: 1 }], [9, { ...STAMPED, dy: 4, quake: 1 }], [11, { ...STAMPED, quake: 0.5 }], [13, STAMPED], [17, {}]] },
  // bodies
  slam: { gesture: 'slam', hit: 8, keys: [[0, { dy: 9, head: 0.55, hy: 10, hx: -4, tilt: 0.06 }], [4, { off: -14, dy: 12, tilt: 0.05, head: 0.55, hy: 11, hx: -4 }], [7, { off: 68, dy: 3, tilt: 0.1, head: 0.42, hy: 7, hx: -5, tail: -0.3 }], [8, { off: 78, dy: 3, tilt: 0.1, head: 0.42, hy: 7, hx: -5, tail: -0.3 }], [10, { off: 74, dy: 3, tilt: 0.06, head: 0.35, hy: 6, hx: -4 }], [14, {}]] },
  butt: { gesture: 'slam', hit: 8, keys: [[0, { dy: 11, head: 0.72, hy: 13, hx: 2, tilt: 0.09, off: -3 }], [4, { off: -15, dy: 11, tilt: 0.06, head: 0.86, hx: -4, hy: 13, paw: [-7, -8] }], [7, { ...BUTTING, off: 64, head: 0.8 }], [8, BUTTING], [9, { ...BUTTING, off: 80 }], [11, { off: 62, dy: 3, head: 0.35, hx: 2, hy: 4 }], [15, {}]] },
  crash: { gesture: 'slam', hit: 8, keys: [[0, { dy: 12, tilt: 0.05, head: 0.06, hx: -7, hy: 1, off: -5, tail: 0.3 }], [4, { off: -12, dy: 14, tilt: 0.02, head: 0.08, hx: -10, hy: 2, tail: 0.3 }], [7, { off: 64, tilt: -0.28, head: 0.05, hx: -13, paw: [2, -32], far: [9, -25] }], [8, { off: 80, tilt: -0.1, dy: 3, head: -0.2, hx: -16, hy: -3, paw: [-2, -18], far: [4, -14] }], [10, { off: 76, dy: 5, head: -0.1, hx: -10 }], [15, {}]] },
  pounce: { gesture: 'slam', hit: 8, keys: [[0, { dy: 11, head: 0.08, hy: 8, tail: 0.4, off: -4 }], [3, { off: -10, dy: 13, head: 0.05, hy: 9, tail: 0.5 }], [5, { ...FLYING, off: 30, rise: 24 }], [7, { ...FLYING, off: 66, rise: 17, tilt: 0.04, jaw: 0.35 }], [8, { off: 80, rise: 5, tilt: 0.14, paw: [14, -8], far: [16, -6], rear: [-8, -5, 0.4], rearFar: [-6, -4, 0.4], jaw: 0.4 }], [10, { off: 74, dy: 7, hy: 4 }], [15, {}]] },
  // melts into the air, strikes out of nowhere and is gone again
  vanish: { gesture: 'claw', hit: 10, keys: [[0, { dy: 10, head: 0.08, hy: 8, glare: 1, fade: 0.3 }], [5, { dy: 12, head: 0.08, hy: 9, glare: 1, fade: 1 }], [7, { ...POUNCED, off: 66, rise: 26, fade: 1 }], [9, { ...POUNCED, rise: 18, fade: 0.2 }], [10, POUNCED], [11, { ...POUNCED, rise: 6, paw: [26, -6] }], [14, { off: 78, dy: 8, hy: 5, fade: 1 }], [16, { dy: 8, hy: 5, fade: 1 }], [21, {}]] },
  rump: { gesture: 'slam', hit: 8, keys: [[0, { turn: 1, dy: 6, head: 0.18, hy: 4, tail: 0.3 }], [4, { turn: 1, off: -8, dy: 9, head: 0.25, hy: 5 }], [7, { turn: 1, off: 66, dy: 2, tilt: 0.1, tail: 0.5 }], [8, { turn: 1, off: 78, dy: 2, tilt: 0.12, tail: 0.5 }], [11, { turn: 1, off: 50, dy: 3 }], [12, { off: 44, dy: 3 }], [16, {}]] },
  // horns, tusks and tricks
  hook: { gesture: 'slam', hit: 8, keys: [[0, { head: 0.68, hy: 14, hx: 2, dy: 4, tilt: 0.07, paw: [-7, -7], tail: 0.6 }], [2, { head: 0.74, hy: 15, dy: 5, tilt: 0.08, off: -7, paw: [-15, -2], tail: 0.7 }], [4, { head: 0.78, hy: 16, dy: 5, tilt: 0.08, off: -13, paw: [-4, -8], tail: 0.7 }], [7, { off: 62, head: 0.8, hx: 7, hy: 15, dy: 3, tilt: 0.12 }], [8, { ...TOSSED, off: 70, head: -0.2, hy: 0, tilt: -0.06 }], [9, TOSSED], [12, TOSSED], [17, {}]] },
  // paws the ground, then gallops the whole way with its head down and keeps shoving
  charge: { gesture: 'slam', hit: 12, keys: [[0, { head: 0.42, hy: 12, hx: 4, dy: 3, tilt: 0.05, paw: [8, -14] }], [2, { ...AIMING, off: -6, paw: [-10, -1] }], [4, { ...AIMING, off: -10, paw: [8, -14] }], [6, { ...AIMING, off: -16, paw: [-10, -1] }], [8, { ...AIMING, off: 6, rise: 5, paw: [18, -14], far: [14, -18], rear: [-14, -8, 0.5], rearFar: [-10, -5, 0.4] }], [10, { ...AIMING, off: 38, rise: 1, paw: [-12, -7], far: [-16, -10], rear: [14, -5], rearFar: [18, -8] }], [12, { ...SHOVING, off: 78, rise: 3, paw: [16, -9], far: [12, -14], rear: [-14, -6, 0.5], rearFar: [-10, -4, 0.4], quake: 1 }], [14, { ...SHOVING, off: 90, tilt: -0.02, paw: [-6, 0], rear: [8, 0] }], [16, { ...SHOVING, off: 84, head: 0.3, hy: 4 }], [22, {}]] },
  // Grab at full charge: arms wide, down around it, a squeeze, up overhead, upside down, and into the ground.
  grabbed: { gesture: 'slam', hit: 18,
    keys: [...OPENINGS.grab, [6, { ...GRIPPED, off: 74, tilt: -0.2, paw: [44, -42], far: [50, -50], jaw: 0.9 }], [8, GRIPPED], [10, { ...GRIPPED, dy: 9, jaw: 0.5 }], [13, { ...HOISTED, off: 74 }], [16, { ...HOISTED, jaw: 0.95, quake: 0.4 }], [18, { ...SLAMMED, quake: 1 }], [21, { ...SLAMMED, quake: 1 }], [26, {}]],
    them: [[0, {}], [7, {}], [8, { hold: 1, jaw: 0.4 }], [10, { hold: 1, jaw: 0.6 }], [13, { hold: 1, jaw: 0.6 }], [14, { hold: 1, over: 1, jaw: 0.6 }], [16, { hold: 1, over: 1, jaw: 0.7 }], [18, { hold: 1, over: 1, jaw: 0.8 }], [21, { hold: 0.9, over: 1, jaw: 0.5 }], [22, { hold: 0.6, rise: 12, dy: 6 }], [26, {}]] },
  // Below full charge: a small lift, and it drops it.
  grab: { gesture: 'slam', hit: 12,
    keys: [...OPENINGS.grab, [6, GRIPPED], [8, { ...GRIPPED, dy: 7 }], [10, { ...GRIPPED, tilt: -0.14, dy: 0, paw: [40, -40], far: [46, -46], jaw: 0.5 }], [12, { ...SLAMMED, off: 80 }], [14, { ...SLAMMED, off: 80 }], [19, {}]],
    them: [[0, {}], [5, {}], [6, { hold: 1, jaw: 0.4 }], [8, { hold: 1, jaw: 0.5 }], [10, { hold: 1, jaw: 0.6 }], [12, { hold: 1, dy: 8, jaw: 0.7 }], [14, { hold: 0.6, dy: 6 }], [19, {}]] },
  // Saber stab: rears with its mouth wide open, comes down with both sabers, leans on them and rips them out.
  stabbed: { gesture: 'bite', hit: 9,
    keys: [...OPENINGS.stab, [6, { ...FANGED, off: 66, rise: 12, tilt: -0.2, head: -0.3, paw: [26, -34], far: [22, -26] }], [9, { ...PINNING, quake: 1 }], [11, { ...PINNING, head: 0.54, hy: 15 }], [13, PINNING], [15, { ...PINNING, head: 0.56, hy: 15, quake: 0.4 }], [17, { off: 84, tilt: -0.16, head: -0.5, hy: -5, jaw: 0.9, paw: [8, -14] }], [19, { off: 50, tilt: -0.08, head: -0.3, jaw: 0.6 }], [24, {}]],
    them: [[0, {}], [8, {}], [9, { dy: 10, tilt: 0.1, head: 0.2, jaw: 0.6 }], [15, { dy: 12, tilt: 0.12, head: 0.3, jaw: 0.7 }], [17, { off: -10, tilt: -0.1, head: -0.3, jaw: 0.7 }], [24, {}]] },
  stab: { gesture: 'bite', hit: 7,
    keys: [...OPENINGS.stab, [6, { ...BITING, off: 66, head: -0.14, jaw: 0.95 }], [7, { ...BITING, off: 94, head: 0.34, hy: 8, jaw: 0.35 }], [9, { ...BITING, off: 92, head: 0.34, hy: 8, jaw: 0.35 }], [14, {}]],
    them: [[0, {}], [6, {}], [7, { dy: 4, tilt: 0.05, jaw: 0.4 }], [9, { dy: 4, tilt: 0.05, jaw: 0.4 }], [14, {}]] },
  // Great antlers: forehead to the ground, the antlers go in under them, and up and over they go. (Nick: "have it toss the opponent in the air".)
  raked: { gesture: 'slam', hit: 9, by: 'antlers', lands: 22,
    keys: [...OPENINGS.rake, [6, { ...SCOOPING, off: 20, ...STRIDING }], [8, { ...SCOOPING, off: 84 }], [9, { ...SCOOPING, off: 100, quake: 0.6 }], [10, { ...SCOOPING, off: 104, dy: 12 }], [12, { ...HEAVING, off: 98 }], [13, { ...HEAVING, off: 94 }], [15, { ...HEAVING, off: 70, tilt: -0.08, head: -0.1, paw: [0, 0] }], [18, { off: 26, head: -0.12, hy: 8, tilt: -0.03 }], [21, { off: 0, head: -0.06, hy: 4 }], [22, { off: -4, dy: 5, head: 0.12, hy: 3, quake: 1 }], [23, { off: -4, dy: 5, head: 0.12, hy: 3, quake: 1 }], [25, { head: 0.14, hy: 10, jaw: 0.2 }], [27, { head: -0.05, hy: 3, jaw: 0.3 }], [32, {}]],
    them: [[0, {}], [8, {}], [9, { hold: 1, dy: 3, head: 0.2, jaw: 0.5, shut: 1 }], [10, { hold: 1, head: 0.1, jaw: 0.6, shut: 1 }], [12, { hold: 1, ...SCOOPED }], [13, { hold: 1, ...SCOOPED }], ...flight([14, 22], THROWN, 6), [22, { ...CRASHED, roll: 6 }], [23, { ...CRASHED, roll: 6 }], [24, { ...CRASHED, rise: 14, roll: 6 }], [25, { ...CRASHED, rise: 16, roll: 7 }], [26, { rise: 6, dy: 10, roll: 8, jaw: 0.6, shut: 1 }], [27, { dy: 13, tilt: 0.05, head: 0.3, jaw: 0.6, roll: 8, shut: 1, paw: [12, 0], rear: [-8, 0] }], [28, { dy: 13, head: 0.28, jaw: 0.5, roll: 8, shut: 1 }], [32, { roll: 8, shut: 1 }]] },
  // Below full charge it tips them off the antlers: once over, onto the back, and up again. (Nick: "still falling, just not as dramatic".)
  rake: { gesture: 'slam', hit: 8, by: 'antlers', lands: 15,
    keys: [...OPENINGS.rake, [7, { ...SCOOPING, off: 78 }], [8, { ...SCOOPING, off: 94 }], [10, { ...HEAVING, off: 90, tilt: -0.15, hy: 10, paw: [3, -6] }], [11, { ...HEAVING, off: 90, tilt: -0.15, hy: 10, paw: [3, -6] }], [13, { off: 62, head: 0.05 }], [15, { off: 30, dy: 2, head: 0.1 }], [18, {}], [23, {}]],
    them: [[0, {}], [7, {}], [8, { hold: 1, dy: 2, head: 0.15, jaw: 0.4 }], [10, { hold: 1, ...DANGLED }], [11, { hold: 1, ...DANGLED }], ...flight([12, 15], TIPPED, 2), [15, { ...CRASHED, roll: 2 }], [17, { ...CRASHED, roll: 2 }], [18, { rise: 5, dy: 8, roll: 3, jaw: 0.6, shut: 1 }], [19, { dy: 11, tilt: 0.05, head: 0.3, jaw: 0.5, roll: 4, paw: [10, 0], rear: [-6, 0] }], [20, { dy: 9, head: 0.2, jaw: 0.3, roll: 4 }], [23, { roll: 4 }]] },
  // Tusk charge: trumpets and stamps, gallops in low and takes its legs, shoves it back, then rips up into its body. (Nick: legs first, body last.)
  tusked: { gesture: 'slam', hit: 20, first: 13,
    keys: [...OPENINGS.tusks, [9, { ...AIMING, off: 12, rise: 5, paw: [18, -14], far: [14, -18], rear: [-14, -8, 0.5], rearFar: [-10, -5, 0.4] }], [11, { ...AIMING, off: 60, rise: 1, paw: [-12, -7], far: [-16, -10], rear: [14, -5], rearFar: [18, -8] }], [13, { ...GORING, off: 112, paw: [14, -6], quake: 0.6 }], [15, { ...GORING, off: 132, paw: [-8, 0], rear: [8, 0] }], [18, { ...GORING, off: 152, paw: [8, 0], rear: [-6, 0] }], [20, { off: 154, tilt: -0.24, head: -0.42, hy: -6, paw: [6, -14], jaw: 0.6, quake: 1 }], [23, { off: 146, tilt: -0.22, head: -0.46, hy: -6, paw: [6, -12], jaw: 0.6 }], [30, {}]],
    them: [[0, {}], [12, {}], [13, { off: -4, dy: 12, tilt: 0.1, head: 0.2, paw: [-16, 0], far: [-12, 0], jaw: 0.7 }], [15, { off: -14, dy: 14, tilt: 0.1, head: 0.1, paw: [12, 0], far: [8, 0], jaw: 0.5 }], [18, { off: -28, dy: 14, tilt: 0.06, paw: [14, 0], far: [10, 0], jaw: 0.5 }], [20, { off: -26, rise: 10, tilt: -0.34, head: -0.4, paw: [8, -20], far: [12, -14], jaw: 0.9 }], [22, { off: -28, rise: 8, tilt: -0.34, head: -0.4, paw: [8, -20], far: [12, -14], jaw: 0.9 }], [24, { off: -28, dy: 14, tilt: 0.08, head: 0.3, jaw: 0.6 }], [30, {}]] },
  tusks: { gesture: 'slam', hit: 15,
    keys: [...OPENINGS.tusks, [9, { ...AIMING, off: 24, rise: 4, paw: [18, -14], far: [14, -18], rear: [-14, -8, 0.5], rearFar: [-10, -5, 0.4] }], [11, { ...SHOVING, off: 98, paw: [-6, 0], rear: [8, 0] }], [13, { ...SHOVING, off: 110 }], [15, { off: 112, tilt: -0.08, head: -0.12, hy: -1 }], [17, { off: 108, tilt: -0.08, head: -0.16, hy: -2 }], [22, {}]],
    them: [[0, {}], [10, {}], [11, { off: -5, tilt: -0.04, jaw: 0.4 }], [13, { off: -14, tilt: -0.05, jaw: 0.4 }], [15, { off: -14, tilt: -0.16, head: -0.25, jaw: 0.6 }], [17, { off: -14, tilt: -0.14, head: -0.2, jaw: 0.5 }], [22, {}]] },
  // Bone crusher: the mouth opens as far as it goes, and one enormous bite. (Nick: "just one big bite".)
  crushed: { gesture: 'bite', hit: 10,
    keys: [...OPENINGS.crush, [9, { ...BITING, off: 104, head: 0, hy: 14, jaw: 1 }], [10, { ...CLOSED, off: 116, quake: 1 }], [15, { ...CLOSED, off: 114 }], [22, {}]],
    them: [[0, {}], [9, {}], [10, { dy: 13, tilt: 0.1, head: 0.3, jaw: 0.9 }], [15, { dy: 11, tilt: 0.08, head: 0.25, jaw: 0.7 }], [22, {}]] },
  crush: { gesture: 'bite', hit: 10,
    keys: [...OPENINGS.crush, [9, { ...BITING, off: 88, head: 0.02, hy: 12, jaw: 0.9 }], [10, { ...CLOSED, off: 98 }], [13, { ...CLOSED, off: 96 }], [18, {}]],
    them: [[0, {}], [9, {}], [10, { dy: 5, tilt: 0.04, jaw: 0.5 }], [13, { dy: 4, jaw: 0.4 }], [18, {}]] },
  // Giant claws: up to its full height and slowly forward; the first arm sweeps the guard aside, the second comes down.
  cleaved: { gesture: 'claw', hit: 15,
    keys: [...OPENINGS.cleave, [10, { ...LOOMING, off: 66, tilt: -0.44, paw: [34, -60], far: [18, -82] }], [11, { off: 84, tilt: -0.3, head: 0.24, paw: [38, -26], far: [18, -80], jaw: 0.8, quake: 0.4 }], [13, { off: 88, tilt: -0.32, head: 0.24, paw: [10, -12], far: [26, -82], jaw: 0.9 }], [15, { off: 96, dy: 7, tilt: 0.02, head: 0.2, paw: [14, 0], far: [40, -8], jaw: 0.8, quake: 1 }], [18, { off: 94, dy: 7, tilt: 0.02, head: 0.2, paw: [14, 0], far: [32, -2], jaw: 0.5 }], [24, {}]],
    them: [[0, {}], [10, {}], [11, { off: -10, tilt: -0.14, head: -0.3, paw: [-4, -12], jaw: 0.4 }], [14, { off: -8, tilt: -0.1, head: -0.2, jaw: 0.4 }], [15, { off: -10, dy: 16, tilt: 0.12, head: 0.35, jaw: 0.8 }], [18, { off: -10, dy: 16, tilt: 0.1, head: 0.3, jaw: 0.5 }], [24, {}]] },
  cleave: { gesture: 'claw', hit: 11,
    keys: [...OPENINGS.cleave, [9, { off: 56, tilt: -0.36, head: 0.2, paw: [34, -60], far: [16, -34], jaw: 0.6 }], [11, { off: 78, tilt: -0.02, dy: 4, paw: [32, -10], jaw: 0.5 }], [13, { off: 76, dy: 4, paw: [24, 0], jaw: 0.3 }], [18, {}]],
    them: [[0, {}], [10, {}], [11, { off: -4, dy: 6, tilt: 0.05, head: 0.2, jaw: 0.5 }], [13, { off: -4, dy: 5, jaw: 0.3 }], [18, {}]] },
  // Peekaboo: hops up to its face, claps both hands over its eyes, takes one away, peeks, and punches with that one.
  peekaboo: { gesture: 'slam', hit: 19, eyes: [7, 19],
    keys: [[0, SPREAD], [3, { ...SPREAD, off: -8, dy: 9, tilt: -0.2 }], [5, { ...COVERING, off: 60, paw: [30, -78], far: [42, -84] }], [7, COVERING], [9, { ...COVERING, head: 0.26, jaw: 0.4 }], [11, { ...COVERING, head: 0 }], [13, { ...COVERING, head: 0.26, jaw: 0.5 }], [16, { ...COVERING, off: 88, tilt: -0.34, paw: [-4, -58], glare: 1, jaw: 0.6 }], [17, { ...COVERING, off: 86, tilt: -0.36, paw: [-8, -58], glare: 1, jaw: 0.6 }], [19, { ...COVERING, off: 96, tilt: -0.08, paw: [46, -64], far: [30, -60], jaw: 0.7 }], [21, { ...COVERING, off: 94, tilt: -0.06, paw: [46, -62], far: [16, -40], jaw: 0.5 }], [28, {}]],
    them: [[0, {}], [6, {}], [7, { shut: 1, head: -0.06, jaw: 0.25 }], [17, { shut: 1, head: -0.06, jaw: 0.35 }], [18, { shut: 1, head: -0.06, jaw: 0.35 }], [19, { shut: 1, off: -8, tilt: -0.14, head: -0.35, jaw: 0.7 }], [23, { shut: 1, off: -8, tilt: -0.04, head: 0.16, jaw: 0.4 }], [28, { shut: 1 }]] },
  // Below the charge that blinds: one quick slap.
  slap: { gesture: 'slam', hit: 7,
    keys: [[0, { ...SPREAD, tilt: -0.2, paw: [8, -34], far: [20, -34], jaw: 0.15 }], [3, { ...SPREAD, off: -6, tilt: -0.3, paw: [-6, -46], far: [22, -30] }], [6, { off: 62, tilt: -0.14, paw: [30, -56], far: [10, -20], jaw: 0.3 }], [7, { off: 74, tilt: -0.02, paw: [46, -48], far: [8, -14], jaw: 0.5 }], [9, { off: 74, tilt: 0.03, paw: [40, -34], far: [6, -8], jaw: 0.4 }], [15, {}]] },
  beat: { gesture: 'howl', hit: 6, keys: [[0, { tilt: -0.3, paw: [0, -38], far: [10, -30], jaw: 0.2 }], [3, { ...BEATING, paw: [-2, -42], far: [12, -30] }], [5, { ...BEATING, paw: [10, -30], far: [2, -44] }], [7, { ...BEATING, paw: [-2, -42], far: [12, -30] }], [9, { ...BEATING, paw: [10, -30], far: [2, -44] }], [11, { ...BEATING, paw: [-2, -42], far: [12, -30] }], [16, {}]] },
  spray: { gesture: 'howl', hit: 6, keys: [[0, { turn: 1, tail: 0.95, tilt: 0.2, rear: [6, -14, 0.3], rearFar: [4, -8, 0.2] }], [3, { turn: 1, off: 8, tail: 0.5, dy: 5 }], [6, SPRAYING], [10, { ...SPRAYING, tail: 1 }], [12, { turn: 1, off: 20 }], [13, { off: 16 }], [16, {}]] },
  // voices and stares
  howl: { gesture: 'howl', hit: 6, keys: [[0, { head: -0.42, hy: -5, jaw: 0.12 }], [4, { head: -0.68, hy: -6, jaw: 0.5, tilt: -0.07 }], [8, { head: -0.62, hy: -5, jaw: 0.44, tilt: -0.07 }], [13, { head: -0.7, hy: -6, jaw: 0.5, tilt: -0.07 }], [17, {}]] },
  // nose to the moon, held long, with a waver at the end
  moonsong: { gesture: 'howl', hit: 8, keys: [[0, { head: -0.55, hy: -5, hx: -3, jaw: 0.06, tilt: -0.05 }], [4, { head: -0.8, hy: -7, hx: -5, dy: 1, jaw: 0.1, tilt: -0.08, tail: -0.15 }], [7, { ...MOON, jaw: 0.2 }], [11, { ...MOON, head: -1.2, jaw: 0.23 }], [14, { ...MOON, head: -1.1, jaw: 0.18 }], [17, { ...MOON, head: -1.2, jaw: 0.23 }], [20, { ...MOON, head: -1.05, jaw: 0.12 }], [25, {}]] },
  roar: { gesture: 'howl', hit: 6, keys: [[0, { head: -0.3, hy: -5, hx: -6, jaw: 0.14, tilt: -0.08 }], [4, { off: -5, head: -0.4, hy: -6, hx: -9, jaw: 0.2, tilt: -0.1 }], [6, { ...SHOUTING, jaw: 0.85 }], [8, { ...SHOUTING, hx: 8, jaw: 0.72 }], [10, { ...SHOUTING, hx: 11, jaw: 0.88 }], [12, { ...SHOUTING, hx: 8, jaw: 0.72 }], [17, {}]] },
  growl: { gesture: 'howl', hit: 6, keys: [[0, { tilt: 0.3, dy: 0, head: -0.34, hy: -4, hx: 2, jaw: 0.2, tail: 0.5, paw: [13, 0], far: [10, 0] }], [4, SNARLING], [6, { ...SNARLING, hx: 8, jaw: 0.26 }], [7, SNARLING], [8, { ...SNARLING, hx: 8, jaw: 0.26 }], [9, SNARLING], [10, { ...SNARLING, hx: 8, jaw: 0.26 }], [12, SNARLING], [16, {}]] },
  glare: { gesture: 'howl', hit: 6, keys: [[0, { head: 0.26, hx: -2, hy: -9, tilt: -0.02, glare: 1 }], [5, STARING], [14, STARING], [18, {}]] },
  guard: { gesture: 'guard', hit: 3, keys: [[0, { off: -13, dy: 7, tilt: -0.2, head: 0.4, hx: -11, hy: 2, tail: -0.35, paw: [13, 0], far: [11, 0] }], [3, { off: -6, dy: 9, tilt: -0.14, head: 0.45, hx: -9, hy: 5, paw: [13, 0], far: [11, 0] }], [11, { off: -6, dy: 9, tilt: -0.14, head: 0.45, hx: -9, hy: 5, paw: [13, 0], far: [11, 0] }], [15, {}]] },
} as const satisfies Record<string, Motion>;
export type MotionName = keyof typeof MOTIONS;
export const motion = (name: MotionName): Motion => MOTIONS[name];
export const lengthOf = (name: MotionName): number => motion(name).keys.at(-1)?.[0] ?? 0;

type Choices = Readonly<Partial<Record<SpeciesId, MotionName>>>;
const all = (name: MotionName, ...ids: readonly SpeciesId[]): Choices => Object.fromEntries(ids.map((id) => [id, name]));
const BITES: Choices = {
  ...all('snap', 'dog', 'wolf', 'hyena', 'arcticfox', 'wolverine', 'honeybadger', 'opossum'),
  ...all('chomp', 'hippo', 'daeodon', 'smilodon', 'gigantopithecus', 'gorilla', 'mammoth', 'elephant', 'boar'),
  ...all('nip', 'horse', 'zebra', 'goat', 'bull', 'bighorn', 'moose', 'irishelk', 'giraffe', 'camel', 'sable', 'bison', 'buffalo', 'muskox', 'hare', 'capybara', 'rhino', 'porcupine', 'megatherium', 'anteater', 'armadillo'),
};
const LEGS: Choices = {
  ...all('chop', 'goat', 'bighorn', 'moose', 'irishelk', 'sable', 'boar', 'pig', 'bull', 'bison', 'muskox', 'buffalo', 'daeodon'),
  capybara: 'scuff',
  ...all('flurry', 'cat', 'lynx', 'wolverine', 'honeybadger', 'opossum', 'spidermonkey', 'skunk'),
  ...all('maul', 'grizzly', 'polarbear', 'megatherium', 'anteater'),
  ...all('stomp', 'elephant', 'mammoth', 'hippo', 'rhino'), // a heavy kick: they rear up and come down on it
};
const LEG_MOVES: Readonly<Record<Species['legs'], MotionName>> = { claw: 'swipe', kick: 'buck', punch: 'punch' };
const BODIES: Choices = {
  ...all('butt', 'cat', 'goat', 'bighorn', 'muskox', 'boar', 'bison', 'buffalo', 'rhino', 'sable', 'armadillo', 'irishelk'),
  ...all('crash', 'bull', 'horse', 'zebra', 'giraffe', 'camel', 'moose', 'grizzly', 'polarbear', 'gorilla', 'gigantopithecus', 'elephant', 'mammoth', 'hippo', 'megatherium'),
  ...all('pounce', 'lynx', 'cougar', 'cheetah', 'snowleopard', 'tiger', 'arcticfox', 'hare', 'spidermonkey', 'opossum'),
  ...all('rump', 'porcupine', 'wombat'),
};
const SPECIALS: Choices = {
  ...all('charge', 'moose'), giraffe: 'flail', elephant: 'toss', lion: 'bellow', hyena: 'worry', hippo: 'surge', polarbear: 'icebreak', arcticfox: 'dive',
  bull: 'sweep', boar: 'jerk', bighorn: 'ram', bison: 'trample', snowleopard: 'leap', rhino: 'drive',
  ...all('hamstring', 'wolf'), ...all('spray', 'skunk'), ...all('beat', 'gorilla'),
  armadillo: 'roll', ...all('rampage', 'grizzly'), ...all('vanish', 'lynx'),
  gigantopithecus: 'grab', smilodon: 'stab', irishelk: 'rake', mammoth: 'tusks', daeodon: 'crush', megatherium: 'cleave', // the extinct animals' signature moves
  ...all('pounce', 'cougar', 'cheetah'), spidermonkey: 'slap',
};
const BY_PART: Readonly<Record<Part, MotionName>> = { head: 'bite', legs: 'swipe', body: 'slam', tail: 'rump' };

const trick = (id: SpeciesId): MotionName => {
  const { special } = species(id);
  return SPECIALS[id] ?? (special.kind === 'move' ? BY_PART[special.move.part] : 'slam');
};

// A signature move, and a special with a motion of its own, shows more at full charge.
const AT_FULL: Readonly<Partial<Record<MotionName, MotionName>>> = { grab: 'grabbed', stab: 'stabbed', rake: 'raked', tusks: 'tusked', crush: 'crushed', cleave: 'cleaved', sweep: 'swept', jerk: 'jerked', leap: 'plunge', ram: 'rammed', trample: 'trampled', drive: 'driven', roll: 'bowled', flail: 'windmill', toss: 'hurl', bellow: 'thunder', worry: 'savage', surge: 'engulf', icebreak: 'shatter', dive: 'deepdive', slap: 'peekaboo' };
// A bison runs out of the picture on one side and comes back in on the other. Nobody else may step back out of it.
export const fromBehind = (name: MotionName): boolean => name === 'trample' || name === 'trampled';
export const runsOn = (name: MotionName): boolean => name === 'trample' || name === 'drive';
export const atFull = (name: MotionName): MotionName => AT_FULL[name] ?? name;
// Peekaboo is itself from the charge that blinds.
export const motionAt = (creature: Creature, id: MoveId, charge: number): MotionName => {
  const name = motionOf(creature, id);
  return charge >= (name === 'slap' ? ripeOf(creature, id, 'blind') : RULES.full) ? atFull(name) : name;
};

// Each part moves the way its own parent moves it.
export const motionOf = (creature: Creature, id: MoveId): MotionName => {
  const { genome: { head, body, special } } = creature;
  const { front } = legsOf(creature);
  if (id === 'leg' && growthOf(creature) > 1.3 && species(front).legs === 'kick') return 'stomp'; // a hogzilla too big to turn round
  const names: Readonly<Record<MoveId, MotionName>> = {
    bite: BITES[head] ?? 'bite', leg: LEGS[front] ?? LEG_MOVES[species(front).legs], body: BODIES[body] ?? 'slam', call: head === 'wolf' ? 'moonsong' : species(head).call, special: trick(special), guard: 'guard',
  };
  return names[id];
};
