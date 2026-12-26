import type { Change, Motion } from './motions.ts';

// A motion of its own for every special move. The first of each pair is the small one, the second plays at full charge. Nobody else moves like that.
const LOWERED: Change = { head: 0.72, hy: 15, hx: 3, dy: 5, tilt: 0.08 }; // horns or snout near the ground
const NOSING: Change = { head: 0.6, hy: 9, hx: 4, dy: 1, tilt: 0.27, tail: 0.5, paw: [-17, -3] }; // snout on the ground, rump up, one hoof scraping back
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
const CROUCHED: Change = { dy: 13, head: -0.44, hy: 3, hx: -4, tail: 0.65, off: -4 }; // looks up to where it will jump
const FALLING: Change = { off: 92, tilt: 0.75, head: 0.2, paw: [12, 8], far: [16, 6], rear: [-14, -8, 0.7], rearFar: [-10, -5, 0.7], tail: -0.9 };
const AIMED: Change = { head: 0.42, hy: 9, hx: 3, dy: 3, tilt: 0.04 }; // the horn points at them
const TOSSED: Change = { head: -0.3, hy: -5, hx: 3, tilt: -0.09, paw: [4, -8], jaw: 0.2 }; // so heavy a head does not go as high
const INHALING: Change = { off: -9, tilt: -0.16, head: -0.4, hx: -9, hy: -6, jaw: 0.22, swell: 1 };
const ROARING: Change = { off: 10, dy: 5, tilt: 0.07, head: 0.04, hx: 13, hy: 3, jaw: 1, swell: 0.7, quake: 0.6 };
const BLOWN: Change = { tilt: -0.1, dy: 5, head: -0.36, hx: -6, tail: 0.9, shut: 1, jaw: 0.2, paw: [10, 0], far: [7, 0], rear: [-3, 0] }; // leans into it and slides
const CLAMPED: Change = { off: 82, dy: 5, tilt: 0.09, head: 0.16, hx: 7, hy: 6, paw: [12, 0], far: [9, 0], tail: 0.5 };
const GRIPPING: Change = { ...CLAMPED, jaw: 0.5 }; // teeth in, not yet through
const THROAT: Change = { head: -0.5, hy: -5, hx: 2, jaw: 0.5 }; // whoever is held by the neck looks up
const HEAVED: Change = { tilt: -0.56, head: 0.22, hx: -5, hy: -4, paw: [25, -46], far: [22, -42], jaw: 0.3 };
const DROPPED: Change = { off: 74, dy: 7, tilt: 0.1, head: 0.26, hx: -7, hy: 5, paw: [26, -2], far: [23, 0], rear: [-5, 0] };
const DIVING: Change = { tilt: 1.1, head: 0.2, paw: [10, -6], far: [12, -4], rear: [-16, -8, 0.8], rearFar: [-13, -6, 0.8], tail: -0.8 };
const UNDER: Change = { off: 30, sink: 2.2 };
const BURSTING: Change = { off: 84, tilt: -0.75, head: 0.1, paw: [16, -26], far: [18, -20], rear: [-8, -2, 0.6], rearFar: [-6, 0, 0.6], tail: 0.6, jaw: 0.6 };
const LURKING: Change = { sink: 1, wet: 1, head: -0.06 };
const AGAPE: Change = { off: 84, tilt: -0.16, head: -0.24, hx: 5, jaw: 1, wet: 1 };
const SHUTTING: Change = { off: 88, dy: 5, tilt: 0.07, head: 0.2, hx: 7, hy: 8, wet: 1 };
const WRAPPED: Change = { off: 70, dy: 4, tilt: 0.07, head: 0.12, hx: 4, hy: 12, trunk: 0.75 };
const HELD_UP: Change = { tilt: -0.12, head: -0.25, trunk: 2, jaw: 0.4 };
const WATCHING: Change = { off: 40, tilt: -0.08, head: -0.5, trunk: 2.6, jaw: 0.3 }; // where did they go?
const DANGLING: Change = { jaw: 0.8, head: -0.2, paw: [6, -10], far: [9, -7], rear: [-6, -5, 0.3], rearFar: [-4, -3, 0.3] };
// Back and forth, a frame each way.
const shaking = ([start, end]: readonly [number, number], one: Change, two: Change): Motion['keys'] => Array.from({ length: end - start }, (_, i) => [start + i, i % 4 < 2 ? one : two]);
// A long neck that points somewhere else but stays as long as it is: degrees from straight up, forward.
const LONG = 76;
const LEANS = 26;
const neck = (degrees: number): Change => {
  const turn = (degrees * Math.PI) / 180;
  const head = ((((degrees - LEANS + 180) % 360) + 360) % 360) - 180;
  return { hx: Math.sin(turn) * LONG - 33, hy: 68 - Math.cos(turn) * LONG, head: (head * Math.PI) / 180 };
};
const round = ([start, end]: readonly [number, number], [from, to]: readonly [number, number]): Motion['keys'] =>
  Array.from({ length: end - start }, (_, i) => { const t = (i / (end - start)) ** 1.5; return [start + i, { ...neck(from + (to - from) * t), dy: 7, off: -8 - 6 * t, paw: [8, 0], rear: [-6, 0] }]; });
const TUCKED: Change = { dy: 0, tilt: 0.2, head: 0.6, hy: -6, hx: -11, tail: -0.5, off: -3 }; // nose down to its front feet, rump up
const BALL: Change = { ball: 1 };
// A ball does not slow down where it touches the ground, so every frame of a hop is a pose of its own.
const hop = ([start, from]: readonly [number, number], [end, to]: readonly [number, number], high: number): Motion['keys'] =>
  Array.from({ length: end - start }, (_, i) => { const t = i / (end - start); return [start + i, { ...BALL, off: from + (to - from) * t, rise: high * 4 * t * (1 - t) }]; });
const spin = (start: number, end: number, turns: number, [from, to]: readonly [number, number]): Motion['keys'] =>
  Array.from({ length: end - start }, (_, i) => { const t = i / (end - start); return [start + i, { ...BALL, off: from + (to - from) * t, tilt: turns * Math.PI * 2 * t * t }]; });
const [EDGE, BACK] = [580, -375]; // half out of the picture: the last that is seen of it, and the first
const [OUT, IN, UP] = [1700, -720, 700]; // past the edge of the widest and the tallest window, in front, behind and above

export const SPECIAL_MOTIONS = {
  // Hook 'em: scrapes a hoof, one sweep of the horns from the ground up, and then it is in a rage.
  sweep: { gesture: 'slam', hit: 9,
    keys: [[0, { ...LIFTED, dy: 0, paw: [10, -22], tail: 0.8 }], [2, { ...LIFTED, off: -5 }], [3, { ...SCRAPED, off: -7 }], [5, { ...LIFTED, off: -11 }], [6, { ...SCRAPED, off: -14 }], [8, { ...LOWERED, off: 62, head: 0.85, hx: 7 }], [9, { ...THROWN, head: 0.1, hy: 2, tilt: -0.04 }], [10, THROWN], [12, THROWN],
      [14, { ...RAGING, off: 44, tilt: -0.12, paw: [4, -24] }], [15, { ...RAGING, off: 42, dy: 4, quake: 0.6 }], [17, { ...RAGING, off: 20 }], [20, {}]] },
  swept: { gesture: 'slam', hit: 14,
    keys: [[0, { ...LIFTED, dy: 0, paw: [10, -22], tail: 0.8 }], [2, { ...LIFTED, off: -6 }], [3, { ...SCRAPED, off: -9 }], [5, { ...LIFTED, off: -13 }], [6, { ...SCRAPED, off: -17 }], [8, { ...LOWERED, off: 62, head: 0.85, hx: 7 }], [9, { ...THROWN, head: 0.1, hy: 2, tilt: -0.04 }], [10, THROWN], [11, THROWN],
      [12, { ...LOWERED, off: 80, head: 0.9, hx: 8 }], [13, { ...LOWERED, off: 86, head: 0.9, hx: 8 }], [14, { ...THROWN, off: 92 }], [16, { ...THROWN, off: 92, tilt: -0.26, head: -0.7 }],
      [19, { ...RAGING, off: 56, tilt: -0.16, paw: [4, -30] }], [20, { ...RAGING, off: 54, dy: 5, quake: 1 }], [22, { ...RAGING, off: 40, tilt: -0.12, far: [4, -26] }], [23, { ...RAGING, off: 36, dy: 5, quake: 1, jaw: 0.7 }], [28, {}]],
    them: [[0, {}], [8, {}], [9, { tilt: -0.1, head: -0.35, jaw: 0.5 }], [12, { off: -5, tilt: 0.03, jaw: 0.4 }], [13, { off: -5, tilt: 0.03, jaw: 0.4 }], [14, { off: -8, rise: 12, tilt: -0.24, head: -0.45, paw: [6, -16], far: [10, -12], jaw: 0.8 }], [17, { off: -26, dy: 6, tilt: 0.05, head: 0.1, jaw: 0.6 }], [22, { off: -20, jaw: 0.3 }], [28, {}]] },
  // Tusk rip: scuttles in low, gets its snout underneath and jerks upward, twice.
  jerk: { gesture: 'slam', hit: 8,
    keys: [[0, NOSING], [2, { ...NOSING, off: -8, dy: 4 }], [4, { ...LOWERED, ...REACH, off: 20, rise: 2, dy: 6 }], [6, { ...LOWERED, ...FOLD, off: 56, dy: 6 }], [7, { ...LOWERED, off: 74, dy: 7, hx: 7 }], [8, { ...THROWN, tilt: -0.1, head: -0.3, hy: -5 }], [9, THROWN],
      [11, { ...LOWERED, off: 80, dy: 4, hx: 7 }], [12, { ...THROWN, off: 82 }], [14, { ...THROWN, off: 80 }], [19, {}]] },
  jerked: { gesture: 'slam', hit: 14,
    keys: [[0, { ...NOSING, glare: 1 }], [2, { ...NOSING, off: -10, dy: 5, glare: 1 }], [4, { ...LOWERED, ...REACH, off: 20, rise: 2, dy: 6 }], [6, { ...LOWERED, ...FOLD, off: 56, dy: 6 }], [7, { ...LOWERED, off: 74, dy: 7, hx: 7 }], [8, { ...THROWN, tilt: -0.1, head: -0.3, hy: -5 }],
      [10, { ...LOWERED, off: 80, hx: 7 }], [11, { ...THROWN, off: 82, tilt: -0.12, head: -0.35, hy: -6 }], [13, { ...LOWERED, off: 84, dy: 9, hx: 9 }], [14, { ...THROWN, off: 88, tilt: -0.24, head: -0.7, jaw: 0.4 }], [18, { ...THROWN, off: 86, tilt: -0.24, head: -0.7, jaw: 0.4 }], [24, {}]],
    them: [[0, {}], [7, {}], [8, { rise: 4, tilt: -0.07, head: -0.2, jaw: 0.5 }], [10, { off: -2, jaw: 0.4 }], [11, { rise: 7, tilt: -0.1, head: -0.25, jaw: 0.5 }], [13, { off: -3, jaw: 0.4 }], [14, { off: -5, rise: 18, tilt: -0.24, head: -0.35, jaw: 0.8 }], [16, { off: -12, rise: 38, tilt: -0.34, head: -0.4, paw: [8, -12], far: [12, -8], rear: [-6, -6, 0.3], jaw: 0.8 }], [18, { off: -20, rise: 14, tilt: -0.1, jaw: 0.8 }], [19, { off: -22, dy: 13, tilt: 0.1, head: 0.35, jaw: 0.7 }], [24, {}]] },
  // Cliff pounce: gone in one frame, down on the enemy's back, and home again off it.
  leap: { gesture: 'claw', hit: 6,
    keys: [[0, CROUCHED], [2, { ...CROUCHED, dy: 15, off: -8 }], [3, { ...FLUNG, off: 30, rise: 38 }], [5, { ...FLUNG, off: 80, rise: 34, tilt: 0.06 }], [6, { ...PERCHED, quake: 0.5 }], [9, PERCHED], [10, { ...PERCHED, dy: 11 }], [12, { ...FLUNG, off: 48, rise: 34, tilt: 0.1 }], [14, { off: 6, dy: 9, hy: 6 }], [17, {}]] },
  // At full charge it climbs out of the top of the picture and falls on them from there.
  plunge: { gesture: 'claw', hit: 12,
    keys: [[0, { ...CROUCHED, glare: 1 }], [3, { ...CROUCHED, dy: 17, off: -8, tail: 0.7, glare: 1 }], [4, { ...FLUNG, off: 10, rise: 90, tilt: -0.8 }], [5, { ...FLUNG, off: 18, rise: UP, tilt: -0.8 }], [9, { ...FALLING, rise: UP }], [10, { ...FALLING, rise: 210 }], [11, { ...FALLING, rise: 90 }], [12, { ...PERCHED, quake: 1, jaw: 0.6 }], [13, { ...PERCHED, quake: 1, jaw: 0.6 }], [16, { ...PERCHED, dy: 10 }], [17, { ...FLUNG, off: 48, rise: 34, tilt: 0.1 }], [19, { off: 6, dy: 10, hy: 6 }], [24, {}]],
    them: [[0, {}], [7, {}], [9, { head: -0.4, hy: -4 }], [11, { head: -0.55, hy: -5, jaw: 0.3 }], [12, { dy: 24, head: 0.4, jaw: 0.8, paw: [12, 0], rear: [-8, 0] }], [16, { dy: 24, head: 0.35, jaw: 0.7, shut: 1, paw: [12, 0], rear: [-8, 0] }], [19, { dy: 15, head: 0.2, jaw: 0.5, shut: 1 }], [24, {}]] },
  // Skull ram: walks back, rears on two legs and drops its whole weight on the enemy's skull. Both heads ring.
  ram: { gesture: 'slam', hit: 10,
    keys: [[0, { head: 0.35, hy: 7, dy: 2, tilt: -0.03 }], [2, { head: 0.3, hy: 5, off: -14, paw: [-6, -8], rear: [-6, -6] }], [4, { head: 0.3, hy: 5, off: -26, far: [-6, -8], rearFar: [-6, -6] }], [7, { ...REARING, off: -14 }], [9, { ...REARING, off: 50, rise: 8, tilt: -0.4, head: 0.9 }], [10, { ...RAMMED, quake: 0.6 }], [12, { off: 70, head: -0.15, tilt: -0.07, hx: -4, shut: 1 }], [13, { off: 68, head: 0.25, shut: 1 }], [14, { off: 66, head: -0.1, shut: 1 }], [15, { off: 60, head: 0.15 }], [20, {}]] },
  rammed: { gesture: 'slam', hit: 13,
    keys: [[0, { head: 0.35, hy: 7, dy: 2, tilt: -0.03, glare: 1 }], [2, { head: 0.3, hy: 5, off: -16, paw: [-6, -8], rear: [-6, -6] }], [4, { head: 0.3, hy: 5, off: -32, far: [-6, -8], rearFar: [-6, -6] }], [7, { ...REARING, off: -34, glare: 1 }], [10, { ...REARING, off: 14, tilt: -0.7, glare: 1, paw: [6, -36], far: [2, -46] }], [12, { ...REARING, off: 56, rise: 14, tilt: -0.36, head: 0.95 }], [13, { ...RAMMED, quake: 1 }], [14, { ...RAMMED, quake: 1 }], [16, { off: 68, head: -0.2, tilt: -0.1, hx: -4, shut: 1 }], [17, { off: 66, head: 0.3, shut: 1 }], [18, { off: 64, head: -0.12, shut: 1 }], [19, { off: 60, head: 0.18 }], [26, {}]],
    them: [[0, {}], [12, {}], [13, { dy: 14, tilt: 0.12, head: 0.7, hy: 12, shut: 1, jaw: 0.5 }], [14, { dy: 14, tilt: 0.12, head: 0.7, hy: 12, shut: 1, jaw: 0.5 }], [16, { off: -10, dy: 5, head: -0.35, paw: [-8, -4], rear: [6, 0], shut: 1, jaw: 0.5 }], [18, { off: -8, dy: 8, head: 0.3, far: [9, -5], rearFar: [-6, 0], shut: 1, jaw: 0.4 }], [20, { off: -12, dy: 5, head: -0.2, paw: [8, -4], shut: 1, jaw: 0.4 }], [22, { off: -8, dy: 7, head: 0.2, far: [-7, -4], shut: 1, jaw: 0.3 }], [26, {}]] },
  // In its prime: runs straight through the enemy and out of the picture, and comes back in from its own side.
  trample: { gesture: 'slam', hit: 9,
    keys: [[0, { ...LOWERED, head: 0.5, hy: 10, rear: [-14, -13, 0.4], tail: 0.8 }], [2, { ...SCRAPED, head: 0.55, off: -8 }], [4, { ...LIFTED, head: 0.55, off: -14 }], [5, { ...LOWERED, ...REACH, off: 4 }], [7, { ...LOWERED, ...FOLD, off: 40 }], [9, { ...LOWERED, ...REACH, off: 80, quake: 0.6 }], [10, { ...LOWERED, ...FOLD, off: 130, quake: 0.6 }], [11, { ...LOWERED, ...REACH, off: 190 }], [12, { ...LOWERED, ...FOLD, off: 260 }], [13, { ...LOWERED, ...REACH, off: EDGE }], [14, { ...LOWERED, ...REACH, off: OUT }], [15, { ...REACH, off: IN }], [17, { ...FOLD, off: -200, head: 0.2, hy: 4 }], [19, { ...REACH, off: -110, head: 0.15, hy: 3 }], [21, { ...FOLD, off: -40, rise: 0 }], [24, {}]] },
  trampled: { gesture: 'slam', hit: 22,
    keys: [[0, { ...LOWERED, head: 0.5, hy: 10, rear: [-14, -13, 0.4], tail: 0.8, glare: 1 }], [2, { ...SCRAPED, head: 0.55, off: -10, glare: 1 }], [4, { ...LIFTED, head: 0.55, off: -18, glare: 1 }], [5, { ...LOWERED, ...REACH, off: 4 }], [7, { ...LOWERED, ...FOLD, off: 40 }], [8, { ...LOWERED, ...REACH, off: 80, quake: 1 }], [9, { ...LOWERED, ...FOLD, off: 130, quake: 1 }], [10, { ...LOWERED, ...REACH, off: 190, quake: 1 }], [11, { ...LOWERED, ...FOLD, off: 260 }], [12, { ...LOWERED, ...REACH, off: EDGE }], [13, { ...LOWERED, ...REACH, off: OUT }],
      [14, { ...LOWERED, ...REACH, off: IN }], [15, { ...LOWERED, ...REACH, off: BACK }], [17, { ...LOWERED, ...FOLD, off: -130, quake: 0.6 }], [19, { ...LOWERED, ...REACH, off: -70, quake: 0.6 }], [21, { ...LOWERED, ...FOLD, off: 34, quake: 1 }], [22, { ...LOWERED, off: 84, head: 0.95, hx: 8, quake: 1 }], [23, { ...LOWERED, off: 88, head: 0.95, hx: 8, quake: 1 }], [25, { ...THROWN, off: 84 }], [31, {}]],
    them: [[0, {}], [7, {}], [8, { off: -8, dy: 9, tilt: 0.05, head: 0.2, jaw: 0.6 }], [10, { off: -10, dy: 13, tilt: 0.06, head: 0.3, jaw: 0.6 }], [14, { off: -8, dy: 8, head: 0.1, jaw: 0.4 }], [21, { off: -6, dy: 3, head: -0.1, jaw: 0.4 }], [22, { off: -14, tilt: -0.2, head: -0.5, jaw: 0.9 }], [25, { off: -40, rise: 16, tilt: -0.24, head: -0.3, paw: [8, -12], far: [10, -8], jaw: 0.9 }], [27, { off: -46, dy: 10, tilt: 0.05, head: 0.2, jaw: 0.6 }], [31, {}]] },
  // Horn charge: slow heavy steps that grow faster, and it does not stop when it hits: it drives them along on its horn.
  drive: { gesture: 'slam', hit: 11,
    keys: [[0, { ...AIMED, tilt: 0.12, tail: 0.8, paw: [16, -20] }], [3, { ...AIMED, off: 6, far: [5, -10] }], [5, { ...AIMED, ...REACH, off: 18, rise: 2 }], [7, { ...AIMED, ...FOLD, off: 34 }], [9, { ...AIMED, ...REACH, off: 58, rise: 3 }], [11, { ...AIMED, off: 84, quake: 0.6 }], [13, { ...AIMED, ...FOLD, off: 96, rise: 0 }], [15, { ...AIMED, off: 102 }], [17, { off: 92, head: -0.1, jaw: 0.3 }], [23, {}]],
    them: [[0, {}], [10, {}], [11, { off: -4, tilt: -0.05, head: 0.2, jaw: 0.5 }], [13, { off: -16, tilt: -0.08, head: 0.3, jaw: 0.6, paw: [10, 0], rear: [8, 0] }], [15, { off: -22, tilt: -0.08, head: 0.3, jaw: 0.6 }], [18, { off: -20, dy: 5, head: 0.2, jaw: 0.4 }], [23, {}]] },
  driven: { gesture: 'slam', hit: 13,
    keys: [[0, { ...AIMED, tilt: 0.12, tail: 0.8, paw: [16, -20], glare: 1 }], [3, { ...AIMED, off: 4, quake: 0.5, far: [5, -12], glare: 1 }], [6, { ...AIMED, off: 14, tilt: 0.12, tail: 0.8, quake: 0.5, paw: [14, -16], glare: 1 }], [8, { ...AIMED, ...REACH, off: 28, rise: 2 }], [9, { ...AIMED, ...FOLD, off: 40 }], [11, { ...AIMED, ...REACH, off: 62, rise: 3 }], [13, { ...AIMED, off: 84, quake: 1 }], [15, { ...AIMED, ...FOLD, off: 98, rise: 0 }], [17, { ...AIMED, ...REACH, off: 106, rise: 0, quake: 0.5 }], [18, { ...AIMED, off: 108, head: 0.6, hy: 13 }], [19, { ...TOSSED, off: 108 }], [22, { ...TOSSED, off: 106 }], [30, {}]],
    them: [[0, {}], [12, {}], [13, { off: -4, tilt: -0.05, head: 0.2, jaw: 0.6 }], [15, { off: -18, tilt: -0.08, head: 0.35, jaw: 0.6, paw: [10, 0], rear: [8, 0] }], [17, { off: -26, tilt: -0.08, head: 0.35, jaw: 0.6 }], [18, { off: -28, tilt: -0.05, head: 0.3, jaw: 0.6 }], [20, { off: -32, rise: 50, tilt: -0.36, head: -0.4, paw: [8, -12], far: [12, -8], rear: [-6, -6, 0.3], jaw: 0.9 }], [23, { off: -30, dy: 13, tilt: 0.1, head: 0.35, jaw: 0.7 }], [30, {}]] },
  // Roll up: a ball that bounces into them once, rolls home and stays rolled up.
  roll: { gesture: 'slam', hit: 9,
    keys: [[0, TUCKED], [2, { ...TUCKED, off: -8 }], ...hop([3, -10], [5, 14], 0), ...hop([5, 14], [9, 80], 26), ...hop([9, 80], [13, 34], 24), ...hop([13, 34], [16, 8], 9), ...hop([16, 8], [18, 0], 0), [18, BALL], [19, {}]] },
  // At full charge it spins on the spot first, and every bounce is higher than the last.
  bowled: { gesture: 'slam', hit: 20,
    keys: [[0, { ...TUCKED, glare: 1 }], [3, { ...TUCKED, off: -8 }], ...spin(4, 11, 3, [-10, -26]), ...hop([11, -26], [13, 2], 14), ...hop([13, 2], [16, 36], 30), ...hop([16, 36], [20, 82], 54), [20, { ...BALL, off: 82, quake: 1 }], ...hop([21, 80], [25, 36], 34), ...hop([25, 36], [28, 10], 14), ...hop([28, 10], [30, 0], 0), [30, BALL], [31, {}]],
    them: [[0, {}], [19, {}], [20, { off: -6, dy: 12, tilt: 0.08, head: 0.35, jaw: 0.8, shut: 1 }], [21, { off: -8, dy: 12, tilt: 0.08, head: 0.35, jaw: 0.8, shut: 1 }], [23, { off: -26, rise: 9, tilt: -0.2, head: -0.35, paw: [6, -10], far: [9, -7], jaw: 0.8 }], [25, { off: -34, dy: 8, tilt: 0.05, head: 0.2, jaw: 0.5 }], [31, {}]] },
  // Mighty roar: a deep breath that swells its mane, and then everything is blown back.
  bellow: { gesture: 'howl', hit: 8,
    keys: [[0, { swell: 0.9, dy: 7, head: 0, hx: -9, hy: 1 }], [6, INHALING], [8, ROARING], [10, { ...ROARING, hx: 11, jaw: 0.85 }], [12, ROARING], [14, { ...ROARING, hx: 11, jaw: 0.85 }], [16, { ...ROARING, jaw: 0.9 }], [21, {}]],
    them: [[0, {}], [8, {}], [10, { ...BLOWN, off: -12 }], [12, { ...BLOWN, off: -15, head: -0.42 }], [14, { ...BLOWN, off: -18 }], [16, { ...BLOWN, off: -18, head: -0.42 }], [21, {}]] },
  thunder: { gesture: 'howl', hit: 12,
    keys: [[0, { swell: 0.9, dy: 7, head: 0, hx: -9, hy: 1, glare: 1 }], [5, INHALING], [9, { ...INHALING, off: -13, tilt: -0.24, head: -0.55, swell: 1.5 }], [10, { ...INHALING, off: -13, tilt: -0.24, head: -0.55, swell: 1.5 }], [12, { ...ROARING, off: 20, swell: 1.3, quake: 1 }], ...shaking([13, 25], { ...ROARING, off: 22, swell: 1.3, quake: 1 }, { ...ROARING, off: 22, hx: 9, hy: 5, swell: 1, jaw: 0.86, quake: 1 }), [25, { ...ROARING, off: 18, jaw: 0.7 }], [31, {}]],
    them: [[0, {}], [12, {}], [14, { ...BLOWN, off: -14 }], ...shaking([15, 25], { ...BLOWN, off: -23, dy: 7 }, { ...BLOWN, off: -25, dy: 8, head: -0.46, tail: 0.7 }), [25, { ...BLOWN, off: -25 }], [31, {}]] },
  // Easy pickings: gets its teeth into the neck, holds on without moving, and bites down once.
  worry: { gesture: 'bite', hit: 11,
    keys: [[0, { head: 0.3, hy: 13, hx: 1, jaw: 0.6, dy: 3, tilt: 0.2, tail: 0.65 }], [3, { off: -10, dy: 4, tilt: 0.17, head: 0.06, hy: 10, jaw: 0.9, tail: 0.65 }], [6, { ...CLAMPED, off: 70, dy: 1, jaw: 0.9 }], [7, GRIPPING], [10, GRIPPING], [11, { ...CLAMPED, quake: 0.5 }], [13, { ...CLAMPED, dy: 10 }], [15, { ...CLAMPED, dy: 10 }], [20, {}]],
    them: [[0, {}], [6, {}], [7, THROAT], [10, THROAT], [11, { ...THROAT, jaw: 0.9 }], [13, { ...THROAT, dy: 6, tilt: 0.05, jaw: 0.8 }], [15, { ...THROAT, dy: 6, tilt: 0.05 }], [20, {}]] },
  savage: { gesture: 'bite', hit: 16,
    keys: [[0, { head: 0.3, hy: 13, hx: 1, jaw: 0.6, dy: 3, tilt: 0.2, tail: 0.65, glare: 1 }], [3, { off: -14, dy: 4, tilt: 0.17, head: 0.06, hy: 10, jaw: 0.95, tail: 0.6, glare: 1 }], [6, { ...CLAMPED, off: 70, dy: 1, jaw: 0.95 }], [7, GRIPPING], [12, { ...GRIPPING, glare: 1 }], [15, { ...GRIPPING, jaw: 0.8, glare: 1 }], [16, { ...CLAMPED, quake: 1 }], [19, { ...CLAMPED, dy: 15 }], [23, { ...CLAMPED, dy: 15 }], [30, {}]],
    them: [[0, {}], [6, {}], [7, { ...THROAT, shut: 1 }], [9, THROAT], [15, THROAT], [16, { ...THROAT, jaw: 1, shut: 1 }], [19, { ...THROAT, dy: 11, tilt: 0.08, jaw: 1, shut: 1 }], [23, { ...THROAT, dy: 11, tilt: 0.08, jaw: 0.7, shut: 1 }], [30, {}]] },
  // Neck swing: plants its feet, and the whole neck comes over like a hammer. At full charge it goes round once first.
  flail: { gesture: 'slam', hit: 9,
    keys: [[0, { ...neck(-8), dy: 3 }], [4, { ...neck(-62), dy: 6, off: -6, paw: [8, 0], rear: [-6, 0] }], [5, { ...neck(-66), dy: 6, off: -8, paw: [8, 0], rear: [-6, 0] }], [7, { ...neck(5), off: 40 }], [8, { ...neck(52), off: 66 }], [9, { ...neck(82), off: 80, dy: 5, tilt: 0.06 }], [11, { ...neck(98), off: 80, dy: 7, tilt: 0.07 }], [18, {}]] },
  windmill: { gesture: 'slam', hit: 18,
    keys: [[0, { ...neck(-8), dy: 3, glare: 1 }], [3, { ...neck(-40), dy: 5, off: -6, paw: [8, 0], rear: [-6, 0], glare: 1 }], ...round([4, 14], [-40, 320]), [14, { ...neck(-40), dy: 7, off: -14, paw: [8, 0], rear: [-6, 0] }], [15, { ...neck(-15), off: 14 }], [16, { ...neck(18), off: 44 }], [17, { ...neck(55), off: 70 }], [18, { ...neck(84), off: 82, dy: 6, tilt: 0.07, quake: 1 }], [21, { ...neck(104), off: 82, dy: 9, tilt: 0.08 }], [29, {}]],
    them: [[0, {}], [17, {}], [18, { off: -5, dy: 12, tilt: 0.1, head: 0.5, jaw: 0.8, shut: 1 }], [20, { off: -18, dy: 8, tilt: -0.12, head: -0.4, jaw: 0.8, paw: [6, -8], shut: 1 }], [23, { off: -24, dy: 9, tilt: 0.05, head: 0.25, jaw: 0.5, shut: 1 }], [29, {}]] },
  // Ice breaker: up slowly on its hind legs, both front feet together, and its whole weight down on them. The ground cracks.
  icebreak: { gesture: 'slam', hit: 10,
    keys: [[0, { ...HEAVED, tilt: -0.3, paw: [16, -34], far: [14, -31], jaw: 0 }], [5, { ...HEAVED, off: 4 }], [7, { ...HEAVED, off: 22, tilt: -0.5 }], [8, { ...HEAVED, off: 44, tilt: -0.36, paw: [28, -48], far: [26, -44] }], [10, { ...DROPPED, quake: 0.6 }], [13, DROPPED], [18, {}]] },
  shatter: { gesture: 'slam', hit: 15,
    keys: [[0, { ...HEAVED, tilt: -0.3, paw: [16, -34], far: [14, -31], jaw: 0, glare: 1 }], [7, { ...HEAVED, off: -4, tilt: -0.64, glare: 1 }], [10, { ...HEAVED, off: 6, tilt: -0.72, jaw: 0.9, glare: 1 }], [11, { ...HEAVED, off: 14, tilt: -0.72, jaw: 0.9, glare: 1 }], [13, { ...HEAVED, off: 48, rise: 16, tilt: -0.4, paw: [28, -50], far: [26, -46] }], [15, { ...DROPPED, dy: 9, quake: 1 }], [16, { ...DROPPED, dy: 11, quake: 1 }], [20, { ...DROPPED, quake: 0.6 }], [27, {}]],
    them: [[0, {}], [14, {}], [15, { dy: 16, tilt: 0.08, head: 0.45, jaw: 0.9, paw: [14, 0], far: [10, 0], rear: [-10, 0], rearFar: [-7, 0], shut: 1 }], [20, { dy: 15, tilt: 0.08, head: 0.4, jaw: 0.7, paw: [14, 0], far: [10, 0], rear: [-10, 0], rearFar: [-7, 0], shut: 1 }], [27, {}]] },
  // Snow dive: listens, jumps, goes in nose first, and comes up right under them.
  dive: { gesture: 'claw', hit: 14,
    keys: [[0, { head: 0.55, hy: 3, hx: -2, tilt: -0.03, paw: [6, -17] }], [2, { dy: 10, head: 0.6, hy: 12, off: -4 }], [4, { ...FLUNG, off: 8, rise: 52, tilt: -0.3 }], [6, { ...DIVING, off: 18, rise: 40 }], [7, { ...DIVING, off: 21, rise: 14 }], [8, { ...DIVING, off: 24, sink: 0.6 }], [9, { ...DIVING, off: 27, sink: 1.4 }], [10, UNDER], [12, { ...UNDER, off: 76 }], [13, { ...BURSTING, sink: 0.7 }], [14, BURSTING], [15, { ...BURSTING, rise: 34 }], [17, { ...FLUNG, off: 50, rise: 34, tilt: 0.1 }], [19, { off: 8, dy: 9, hy: 6 }], [22, {}]] },
  deepdive: { gesture: 'claw', hit: 20,
    keys: [[0, { head: 0.55, hy: 3, hx: -2, tilt: -0.03, paw: [6, -17], glare: 1 }], [3, { dy: 12, head: 0.6, hy: 12, off: -6, glare: 1 }], [5, { ...FLUNG, off: 6, rise: 96, tilt: -0.5 }], [7, { ...DIVING, off: 14, rise: 104, tilt: 0.7 }], [8, { ...DIVING, off: 19, rise: 60 }], [9, { ...DIVING, off: 22, rise: 14 }], [10, { ...DIVING, off: 25, sink: 0.6 }], [11, { ...DIVING, off: 28, sink: 1.4 }], [12, UNDER], [17, { ...UNDER, off: 76 }], [18, { ...UNDER, off: 80, quake: 0.6 }], [19, { ...BURSTING, sink: 0.7, quake: 1 }], [20, { ...BURSTING, rise: 10, quake: 1 }], [22, { ...BURSTING, rise: 74 }], [24, { ...FLUNG, off: 44, rise: 50, tilt: 0.1 }], [26, { off: 8, dy: 10, hy: 6 }], [30, {}]],
    them: [[0, {}], [15, {}], [17, { head: 0.5, hy: 8, dy: 3 }], [19, { head: 0.55, hy: 9, dy: 3 }], [20, { rise: 18, tilt: -0.14, head: -0.35, jaw: 0.8, paw: [8, -10], far: [10, -7] }], [22, { off: -10, rise: 40, tilt: -0.34, head: -0.4, paw: [8, -14], far: [12, -10], rear: [-6, -6, 0.3], jaw: 0.9 }], [25, { off: -16, dy: 12, tilt: 0.08, head: 0.3, jaw: 0.6 }], [30, {}]] },
  // River jaws: sinks until only its eyes and ears look out of the water, drifts closer, and bursts out with its mouth wide open.
  surge: { gesture: 'bite', hit: 12,
    keys: [[0, { ...LURKING, sink: 0.3 }], [3, LURKING], [8, { ...LURKING, off: 44 }], [9, { ...LURKING, off: 48 }], [11, { ...AGAPE, off: 70, sink: 0.25 }], [12, AGAPE], [13, SHUTTING], [16, SHUTTING], [22, {}]] },
  engulf: { gesture: 'bite', hit: 16,
    keys: [[0, { ...LURKING, sink: 0.3, glare: 1 }], [3, LURKING], [6, { ...LURKING, off: 20 }], [11, { ...LURKING, off: 54 }], [12, { ...LURKING, off: 56, sink: 1.15 }], [14, { ...AGAPE, off: 78, rise: 10, sink: 0.01, tilt: -0.3 }], [15, { ...AGAPE, off: 88, rise: 6 }], [16, { ...SHUTTING, off: 98, quake: 1 }], [18, { ...SHUTTING, off: 98 }], ...shaking([19, 25], { ...SHUTTING, off: 96, head: 0.05, hy: 2 }, { ...SHUTTING, off: 98, head: 0.4, hy: 14 }), [25, { ...SHUTTING, off: 92 }], [32, {}]],
    them: [[0, {}], [12, {}], [14, { off: -4, head: -0.4, jaw: 0.6 }], [16, { dy: 12, tilt: 0.1, head: 0.3, jaw: 0.2, shut: 1 }], ...shaking([19, 25], { rise: 7, tilt: -0.06, head: 0.1, shut: 1, paw: [5, -7], rear: [-4, -4] }, { dy: 11, tilt: 0.09, head: 0.35, shut: 1 }), [25, { off: -8, dy: 9, head: 0.2, jaw: 0.5, shut: 1 }], [32, {}]] },
  // Trunk throw: the trunk goes round them, up, and down they come. At full charge it lets go at the top, and waits.
  toss: { gesture: 'slam', hit: 14, by: 'trunk',
    keys: [[0, { trunk: 2.8, head: 0, tilt: 0, dy: 8 }], [3, { trunk: 2.9, head: 0, tilt: 0.1, dy: 3, off: -6 }], [6, WRAPPED], [8, WRAPPED], [11, { ...HELD_UP, off: 62, trunk: 1.5, head: -0.15 }], [12, { ...HELD_UP, off: 62, trunk: 1.5, head: -0.15 }], [14, { ...WRAPPED, off: 74, dy: 6, quake: 0.6 }], [16, { ...WRAPPED, off: 74, dy: 6 }], [22, {}]],
    them: [[0, {}], [5, {}], [6, { hold: 1, jaw: 0.4 }], [8, { hold: 1, jaw: 0.5 }], [11, { hold: 1, tilt: -0.12, ...DANGLING }], [12, { hold: 1, tilt: -0.12, ...DANGLING }], [14, { hold: 1, dy: 10, jaw: 0.8 }], [16, { hold: 0.7, dy: 9, jaw: 0.6 }], [22, {}]] },
  hurl: { gesture: 'slam', hit: 22, by: 'trunk',
    keys: [[0, { trunk: 2.8, head: 0, tilt: 0, dy: 8, glare: 1 }], [3, { trunk: 2.8, head: -0.08, tilt: -0.08, off: -8, jaw: 0.5, glare: 1 }], [6, WRAPPED], [8, { ...WRAPPED, dy: 8, trunk: 0.6 }], [10, { ...HELD_UP, off: 60 }], [11, { ...HELD_UP, off: 58, trunk: 2.7, tilt: -0.24, head: -0.5 }], [13, WATCHING], [16, { ...WATCHING, off: 26 }], [19, { ...WATCHING, off: 10, dy: 2 }], [21, { off: 4, head: -0.3 }], [22, { off: 4, dy: 4, head: 0.1, hy: 4, quake: 1 }], [23, { off: 4, dy: 4, head: 0.1, hy: 4, quake: 1 }], [26, { off: 2, head: 0.05 }], [33, {}]],
    them: [[0, {}], [5, {}], [6, { hold: 1, jaw: 0.4 }], [8, { hold: 1, dy: 6, jaw: 0.5 }], [10, { hold: 1, tilt: -0.12, ...DANGLING }], [11, { hold: 1, rise: 40, tilt: -0.2, ...DANGLING }], [12, { hold: 0.4, rise: 200, tilt: -0.3, ...DANGLING }], [13, { rise: UP, ...DANGLING }], [19, { rise: UP, over: 1, ...DANGLING }], [21, { rise: 110, over: 1, ...DANGLING }], [22, { over: 1, jaw: 1, shut: 1 }], [23, { over: 1, jaw: 1, shut: 1 }], [24, { rise: 13, over: 1, jaw: 0.8, shut: 1 }], [26, { over: 1, jaw: 0.6, shut: 1 }], [28, { over: 1, jaw: 0.6, shut: 1 }], [29, { rise: 8, dy: 8, jaw: 0.4 }], [33, {}]] },
} as const satisfies Record<string, Motion>;
