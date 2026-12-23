import type { Change, Motion } from './motions.ts';

// A motion of its own for every special move. The first of each pair is the small one, the second plays at full charge. Nobody else moves like that.
const LOWERED: Change = { head: 0.72, hy: 15, hx: 3, dy: 5, tilt: 0.08 }; // horns or snout near the ground
const SCRAPED: Change = { ...LOWERED, paw: [-14, -1], tail: 0.6 };
const LIFTED: Change = { ...LOWERED, paw: [9, -15], tail: 0.3 };
const THROWN: Change = { off: 78, head: -0.55, hy: -11, hx: 3, tilt: -0.17, paw: [6, -12], far: [4, -6], jaw: 0.2 };
const RAGING: Change = { glare: 1, head: 0.28, hy: 7, hx: 5, jaw: 0.45 };
const RUNNING: readonly Change[] = [{ rise: 5, paw: [18, -14], far: [14, -18], rear: [-14, -8, 0.5], rearFar: [-10, -5, 0.4] }, { rise: 1, paw: [-12, -7], far: [-16, -10], rear: [14, -5], rearFar: [18, -8] }];
const [REACH, FOLD] = [RUNNING[0] ?? {}, RUNNING[1] ?? {}];
const FLUNG: Change = { tilt: -0.24, paw: [20, -16], far: [23, -12], rear: [-16, -8, 0.7], rearFar: [-13, -5, 0.7], tail: 0.3 };
const PERCHED: Change = { off: 92, dy: 6, tilt: 0.04, head: 0.4, hy: 9, hx: 4, tail: -0.5, paw: [5, 0], rear: [7, 0], rearFar: [8, 0] };
const REARING: Change = { tilt: -0.62, head: 0.62, hy: 2, hx: -2, paw: [2, -44], far: [8, -36] };
const RAMMED: Change = { off: 80, dy: 4, tilt: 0.16, head: 1.05, hx: 12, hy: 15 };
const CROUCHED: Change = { dy: 13, head: 0.08, hy: 9, tail: 0.5, off: -4 };
const FALLING: Change = { off: 92, tilt: 0.75, head: 0.2, paw: [12, 8], far: [16, 6], rear: [-14, -8, 0.7], rearFar: [-10, -5, 0.7], tail: -0.9 };
const AIMED: Change = { head: 0.42, hy: 9, hx: 3, dy: 3, tilt: 0.04 }; // the horn points at them
const TOSSED: Change = { head: -0.3, hy: -5, hx: 3, tilt: -0.09, paw: [4, -8], jaw: 0.2 }; // so heavy a head does not go as high
const [OUT, IN, UP] = [420, -300, 330]; // past the edge of the picture in front, behind and above

export const SPECIAL_MOTIONS = {
  // Hook 'em: scrapes a hoof, one sweep of the horns from the ground up, and then it is in a rage.
  sweep: { gesture: 'slam', hit: 9,
    keys: [[0, SCRAPED], [2, { ...LIFTED, off: -5 }], [3, { ...SCRAPED, off: -7 }], [5, { ...LIFTED, off: -11 }], [6, { ...SCRAPED, off: -14 }], [8, { ...LOWERED, off: 62, head: 0.85, hx: 7 }], [9, { ...THROWN, head: 0.1, hy: 2, tilt: -0.04 }], [10, THROWN], [12, THROWN],
      [14, { ...RAGING, off: 44, tilt: -0.12, paw: [4, -24] }], [15, { ...RAGING, off: 42, dy: 4, quake: 0.6 }], [17, { ...RAGING, off: 20 }], [20, {}]] },
  swept: { gesture: 'slam', hit: 14,
    keys: [[0, SCRAPED], [2, { ...LIFTED, off: -6 }], [3, { ...SCRAPED, off: -9 }], [5, { ...LIFTED, off: -13 }], [6, { ...SCRAPED, off: -17 }], [8, { ...LOWERED, off: 62, head: 0.85, hx: 7 }], [9, { ...THROWN, head: 0.1, hy: 2, tilt: -0.04 }], [10, THROWN], [11, THROWN],
      [12, { ...LOWERED, off: 80, head: 0.9, hx: 8 }], [13, { ...LOWERED, off: 86, head: 0.9, hx: 8 }], [14, { ...THROWN, off: 92 }], [16, { ...THROWN, off: 92, tilt: -0.26, head: -0.7 }],
      [19, { ...RAGING, off: 56, tilt: -0.16, paw: [4, -30] }], [20, { ...RAGING, off: 54, dy: 5, quake: 1 }], [22, { ...RAGING, off: 40, tilt: -0.12, far: [4, -26] }], [23, { ...RAGING, off: 36, dy: 5, quake: 1, jaw: 0.7 }], [28, {}]],
    them: [[0, {}], [8, {}], [9, { tilt: -0.1, head: -0.35, jaw: 0.5 }], [12, { off: -5, tilt: 0.03, jaw: 0.4 }], [13, { off: -5, tilt: 0.03, jaw: 0.4 }], [14, { off: -8, rise: 12, tilt: -0.24, head: -0.45, paw: [6, -16], far: [10, -12], jaw: 0.8 }], [17, { off: -26, dy: 6, tilt: 0.05, head: 0.1, jaw: 0.6 }], [22, { off: -20, jaw: 0.3 }], [28, {}]] },
  // Tusk rip: scuttles in low, gets its snout underneath and jerks upward, twice.
  jerk: { gesture: 'slam', hit: 8,
    keys: [[0, { ...LOWERED, tail: 0.5 }], [2, { ...LOWERED, off: -8, dy: 8 }], [4, { ...LOWERED, ...REACH, off: 20, rise: 2, dy: 6 }], [6, { ...LOWERED, ...FOLD, off: 56, dy: 6 }], [7, { ...LOWERED, off: 74, dy: 7, hx: 7 }], [8, { ...THROWN, tilt: -0.1, head: -0.3, hy: -5 }], [9, THROWN],
      [11, { ...LOWERED, off: 80, dy: 4, hx: 7 }], [12, { ...THROWN, off: 82 }], [14, { ...THROWN, off: 80 }], [19, {}]] },
  jerked: { gesture: 'slam', hit: 14,
    keys: [[0, { ...LOWERED, tail: 0.5, glare: 1 }], [2, { ...LOWERED, off: -10, dy: 9, glare: 1 }], [4, { ...LOWERED, ...REACH, off: 20, rise: 2, dy: 6 }], [6, { ...LOWERED, ...FOLD, off: 56, dy: 6 }], [7, { ...LOWERED, off: 74, dy: 7, hx: 7 }], [8, { ...THROWN, tilt: -0.1, head: -0.3, hy: -5 }],
      [10, { ...LOWERED, off: 80, hx: 7 }], [11, { ...THROWN, off: 82, tilt: -0.12, head: -0.35, hy: -6 }], [13, { ...LOWERED, off: 84, dy: 9, hx: 9 }], [14, { ...THROWN, off: 88, tilt: -0.24, head: -0.7, jaw: 0.4 }], [18, { ...THROWN, off: 86, tilt: -0.24, head: -0.7, jaw: 0.4 }], [24, {}]],
    them: [[0, {}], [7, {}], [8, { rise: 4, tilt: -0.07, head: -0.2, jaw: 0.5 }], [10, { off: -2, jaw: 0.4 }], [11, { rise: 7, tilt: -0.1, head: -0.25, jaw: 0.5 }], [13, { off: -3, jaw: 0.4 }], [14, { off: -5, rise: 18, tilt: -0.24, head: -0.35, jaw: 0.8 }], [16, { off: -12, rise: 38, tilt: -0.34, head: -0.4, paw: [8, -12], far: [12, -8], rear: [-6, -6, 0.3], jaw: 0.8 }], [18, { off: -20, rise: 14, tilt: -0.1, jaw: 0.8 }], [19, { off: -22, dy: 13, tilt: 0.1, head: 0.35, jaw: 0.7 }], [24, {}]] },
  // Cliff pounce: gone in one frame, down on the enemy's back, and home again off it.
  leap: { gesture: 'claw', hit: 6,
    keys: [[0, CROUCHED], [2, { dy: 15, off: -8, head: 0.05, hy: 10, tail: 0.6 }], [3, { ...FLUNG, off: 30, rise: 38 }], [5, { ...FLUNG, off: 80, rise: 34, tilt: 0.06 }], [6, { ...PERCHED, quake: 0.5 }], [9, PERCHED], [10, { ...PERCHED, dy: 11 }], [12, { ...FLUNG, off: 48, rise: 34, tilt: 0.1 }], [14, { off: 6, dy: 9, hy: 6 }], [17, {}]] },
  // At full charge it climbs out of the top of the picture and falls on them from there.
  plunge: { gesture: 'claw', hit: 12,
    keys: [[0, { ...CROUCHED, glare: 1 }], [3, { ...CROUCHED, dy: 17, off: -8, tail: 0.7, glare: 1 }], [4, { ...FLUNG, off: 10, rise: 90, tilt: -0.8 }], [5, { ...FLUNG, off: 18, rise: UP, tilt: -0.8 }], [9, { ...FALLING, rise: UP }], [11, { ...FALLING, rise: 90 }], [12, { ...PERCHED, quake: 1, jaw: 0.6 }], [13, { ...PERCHED, quake: 1, jaw: 0.6 }], [16, { ...PERCHED, dy: 10 }], [17, { ...FLUNG, off: 48, rise: 34, tilt: 0.1 }], [19, { off: 6, dy: 10, hy: 6 }], [24, {}]],
    them: [[0, {}], [7, {}], [9, { head: -0.4, hy: -4 }], [11, { head: -0.55, hy: -5, jaw: 0.3 }], [12, { dy: 24, head: 0.4, jaw: 0.8, paw: [12, 0], rear: [-8, 0] }], [16, { dy: 24, head: 0.35, jaw: 0.7, shut: 1, paw: [12, 0], rear: [-8, 0] }], [19, { dy: 15, head: 0.2, jaw: 0.5, shut: 1 }], [24, {}]] },
  // Skull ram: walks back, rears on two legs and drops its whole weight on the enemy's skull. Both heads ring.
  ram: { gesture: 'slam', hit: 10,
    keys: [[0, { head: 0.35, hy: 7, dy: 2, tilt: -0.03 }], [2, { head: 0.3, hy: 5, off: -14, paw: [-6, -8], rear: [-6, -6] }], [4, { head: 0.3, hy: 5, off: -26, far: [-6, -8], rearFar: [-6, -6] }], [7, { ...REARING, off: -14 }], [9, { ...REARING, off: 50, rise: 8, tilt: -0.4, head: 0.9 }], [10, { ...RAMMED, quake: 0.6 }], [12, { off: 70, head: -0.15, tilt: -0.07, hx: -4, shut: 1 }], [13, { off: 68, head: 0.25, shut: 1 }], [14, { off: 66, head: -0.1, shut: 1 }], [15, { off: 60, head: 0.15 }], [20, {}]] },
  rammed: { gesture: 'slam', hit: 13,
    keys: [[0, { head: 0.35, hy: 7, dy: 2, tilt: -0.03, glare: 1 }], [2, { head: 0.3, hy: 5, off: -16, paw: [-6, -8], rear: [-6, -6] }], [4, { head: 0.3, hy: 5, off: -32, far: [-6, -8], rearFar: [-6, -6] }], [7, { ...REARING, off: -34, glare: 1 }], [10, { ...REARING, off: 14, tilt: -0.7, glare: 1, paw: [6, -36], far: [2, -46] }], [12, { ...REARING, off: 56, rise: 14, tilt: -0.36, head: 0.95 }], [13, { ...RAMMED, quake: 1 }], [14, { ...RAMMED, quake: 1 }], [16, { off: 68, head: -0.2, tilt: -0.1, hx: -4, shut: 1 }], [17, { off: 66, head: 0.3, shut: 1 }], [18, { off: 64, head: -0.12, shut: 1 }], [19, { off: 60, head: 0.18 }], [26, {}]],
    them: [[0, {}], [12, {}], [13, { dy: 14, tilt: 0.12, head: 0.7, hy: 12, shut: 1, jaw: 0.5 }], [14, { dy: 14, tilt: 0.12, head: 0.7, hy: 12, shut: 1, jaw: 0.5 }], [16, { off: -10, dy: 5, head: -0.35, paw: [-8, -4], rear: [6, 0], shut: 1, jaw: 0.5 }], [18, { off: -8, dy: 8, head: 0.3, far: [9, -5], rearFar: [-6, 0], shut: 1, jaw: 0.4 }], [20, { off: -12, dy: 5, head: -0.2, paw: [8, -4], shut: 1, jaw: 0.4 }], [22, { off: -8, dy: 7, head: 0.2, far: [-7, -4], shut: 1, jaw: 0.3 }], [26, {}]] },
  // In its prime: runs straight through the enemy and out of the picture, and comes back in from its own side.
  trample: { gesture: 'slam', hit: 9,
    keys: [[0, { ...LOWERED, head: 0.5, hy: 10 }], [2, { ...SCRAPED, head: 0.55, off: -8 }], [4, { ...LIFTED, head: 0.55, off: -14 }], [5, { ...LOWERED, ...REACH, off: 4 }], [7, { ...LOWERED, ...FOLD, off: 40 }], [9, { ...LOWERED, ...REACH, off: 80, quake: 0.6 }], [10, { ...LOWERED, ...FOLD, off: 130, quake: 0.6 }], [11, { ...LOWERED, ...REACH, off: 190 }], [12, { ...LOWERED, ...FOLD, off: 260 }], [14, { ...LOWERED, ...REACH, off: OUT }], [15, { ...REACH, off: IN }], [17, { ...FOLD, off: -200, head: 0.2, hy: 4 }], [19, { ...REACH, off: -110, head: 0.15, hy: 3 }], [21, { ...FOLD, off: -40, rise: 0 }], [24, {}]] },
  trampled: { gesture: 'slam', hit: 22,
    keys: [[0, { ...LOWERED, head: 0.5, hy: 10, glare: 1 }], [2, { ...SCRAPED, head: 0.55, off: -10, glare: 1 }], [4, { ...LIFTED, head: 0.55, off: -18, glare: 1 }], [5, { ...LOWERED, ...REACH, off: 4 }], [7, { ...LOWERED, ...FOLD, off: 40 }], [8, { ...LOWERED, ...REACH, off: 80, quake: 1 }], [9, { ...LOWERED, ...FOLD, off: 130, quake: 1 }], [10, { ...LOWERED, ...REACH, off: 190, quake: 1 }], [11, { ...LOWERED, ...FOLD, off: 260 }], [13, { ...LOWERED, ...REACH, off: OUT }],
      [14, { ...LOWERED, ...REACH, off: IN }], [15, { ...LOWERED, ...REACH, off: -200 }], [17, { ...LOWERED, ...FOLD, off: -130, quake: 0.6 }], [19, { ...LOWERED, ...REACH, off: -70, quake: 0.6 }], [21, { ...LOWERED, ...FOLD, off: 34, quake: 1 }], [22, { ...LOWERED, off: 84, head: 0.95, hx: 8, quake: 1 }], [23, { ...LOWERED, off: 88, head: 0.95, hx: 8, quake: 1 }], [25, { ...THROWN, off: 84 }], [31, {}]],
    them: [[0, {}], [7, {}], [8, { off: -8, dy: 9, tilt: 0.05, head: 0.2, jaw: 0.6 }], [10, { off: -10, dy: 13, tilt: 0.06, head: 0.3, jaw: 0.6 }], [14, { off: -8, dy: 8, head: 0.1, jaw: 0.4 }], [21, { off: -6, dy: 3, head: -0.1, jaw: 0.4 }], [22, { off: -14, tilt: -0.2, head: -0.5, jaw: 0.9 }], [25, { off: -40, rise: 16, tilt: -0.24, head: -0.3, paw: [8, -12], far: [10, -8], jaw: 0.9 }], [27, { off: -46, dy: 10, tilt: 0.05, head: 0.2, jaw: 0.6 }], [31, {}]] },
  // Horn charge: slow heavy steps that grow faster, and it does not stop when it hits: it drives them along on its horn.
  drive: { gesture: 'slam', hit: 11,
    keys: [[0, { ...AIMED, paw: [5, -10] }], [3, { ...AIMED, off: 6, far: [5, -10] }], [5, { ...AIMED, ...REACH, off: 18, rise: 2 }], [7, { ...AIMED, ...FOLD, off: 34 }], [9, { ...AIMED, ...REACH, off: 58, rise: 3 }], [11, { ...AIMED, off: 84, quake: 0.6 }], [13, { ...AIMED, ...FOLD, off: 96, rise: 0 }], [15, { ...AIMED, off: 102 }], [17, { off: 92, head: -0.1, jaw: 0.3 }], [23, {}]],
    them: [[0, {}], [10, {}], [11, { off: -4, tilt: -0.05, head: 0.2, jaw: 0.5 }], [13, { off: -16, tilt: -0.08, head: 0.3, jaw: 0.6, paw: [10, 0], rear: [8, 0] }], [15, { off: -22, tilt: -0.08, head: 0.3, jaw: 0.6 }], [18, { off: -20, dy: 5, head: 0.2, jaw: 0.4 }], [23, {}]] },
  driven: { gesture: 'slam', hit: 13,
    keys: [[0, { ...AIMED, paw: [5, -12], glare: 1 }], [3, { ...AIMED, off: 4, quake: 0.5, far: [5, -12], glare: 1 }], [6, { ...AIMED, off: 14, quake: 0.5, paw: [10, -10], glare: 1 }], [8, { ...AIMED, ...REACH, off: 28, rise: 2 }], [9, { ...AIMED, ...FOLD, off: 40 }], [11, { ...AIMED, ...REACH, off: 62, rise: 3 }], [13, { ...AIMED, off: 84, quake: 1 }], [15, { ...AIMED, ...FOLD, off: 98, rise: 0 }], [17, { ...AIMED, ...REACH, off: 106, rise: 0, quake: 0.5 }], [18, { ...AIMED, off: 108, head: 0.6, hy: 13 }], [19, { ...TOSSED, off: 108 }], [22, { ...TOSSED, off: 106 }], [30, {}]],
    them: [[0, {}], [12, {}], [13, { off: -4, tilt: -0.05, head: 0.2, jaw: 0.6 }], [15, { off: -18, tilt: -0.08, head: 0.35, jaw: 0.6, paw: [10, 0], rear: [8, 0] }], [17, { off: -26, tilt: -0.08, head: 0.35, jaw: 0.6 }], [18, { off: -28, tilt: -0.05, head: 0.3, jaw: 0.6 }], [20, { off: -32, rise: 50, tilt: -0.36, head: -0.4, paw: [8, -12], far: [12, -8], rear: [-6, -6, 0.3], jaw: 0.9 }], [23, { off: -30, dy: 13, tilt: 0.1, head: 0.35, jaw: 0.7 }], [30, {}]] },
} as const satisfies Record<string, Motion>;
