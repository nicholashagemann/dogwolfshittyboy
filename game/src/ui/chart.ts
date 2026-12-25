import { statOf, titleOf } from '../rules/creature.ts';
import type { Fighter } from '../rules/fight.ts';
import { STATS } from '../rules/species.ts';
import type { Stat } from '../rules/species.ts';
import { CREAM, INK } from './brush.ts';
import type { Pen } from './pen.ts';
import type { Of, Widget } from './widgets.ts';

// An animal's six numbers as a shape, and two of them on top of each other to compare.
export type Rated = Pick<Fighter, 'creature'> & Partial<Pick<Fighter, 'mods'>>; // mods: what calls did to them in this fight
export const ring = (cx: number, cy: number, radius: (i: number) => number): (readonly [number, number])[] =>
  STATS.map((_, i) => [cx + Math.sin((i / 6) * Math.PI * 2) * radius(i), cy - Math.cos((i / 6) * Math.PI * 2) * radius(i)]);

export const trace = ({ context }: Pen, points: readonly (readonly [number, number])[], stroke: string, fill: string): void => {
  context.beginPath();
  for (const [x, y] of points) context.lineTo(x, y);
  context.closePath();
  context.fillStyle = fill;
  context.fill();
  context.strokeStyle = stroke;
  context.lineWidth = 1;
  context.lineJoin = 'round';
  context.stroke();
};

// The edge of the hexagon is a 5. Whatever is higher sticks out over it, up to where the names of the stats begin.
const STEP = 4.2; // for each point
export const EDGE = 5 * STEP;
export const FARTHEST = 7.3 * STEP;
export const cornersOf = ({ creature, mods }: Rated): number[] => STATS.map((name) => Math.min(FARTHEST, Math.max(0, statOf(creature, name) + (mods?.[name] ?? 0)) * STEP));

export const INKS = [['#1f7a3d', 'rgba(63,186,106,.55)'], ['#a81f3c', 'rgba(226,61,91,.4)']] as const;
// Whose shape is whose: each name on its own side, in the colour of its shape.
const paintRivals = (pen: Pen, [mine, theirs]: readonly Rated[], x: number, y: number): void => {
  if (mine === undefined || theirs === undefined) return;
  pen.slab([x - 89, y - 55, 178, 24], INK, 6);
  pen.slab([x - 88, y - 54, 176, 24], CREAM, 5);
  pen.text(titleOf(mine.creature), x - 82, y - 50, INKS[0][0], { room: 78 });
  pen.text(titleOf(theirs.creature), x + 82, y - 50, INKS[1][0], { room: 78, align: 'right' });
};
const shownOf = ({ creature }: Rated, name: Stat): number => Math.round(statOf(creature, name) * 10) / 10;
export const LABELS = [[0, -39.5], [54, -20], [54, 13], [0, 31.5], [-54, 13], [-54, -20]] as const;
export const paintChart = (pen: Pen, { x, y, animals }: Of<'chart'>): void => {
  pen.slab([x - 89, y - 42, 178, 84], INK, 6);
  pen.slab([x - 88, y - 41, 176, 82], CREAM, 5);
  paintRivals(pen, animals, x, y);
  trace(pen, ring(x, y, () => EDGE), '#a58fa0', '#e4d3b1');
  for (const [i, animal] of animals.entries()) {
    const [stroke, fill] = INKS[i % 2] ?? INKS[0];
    const far = cornersOf(animal);
    trace(pen, ring(x, y, (k) => far[k] ?? 0), stroke, fill);
  }
  const [only, rival] = animals;
  for (const [i, name] of STATS.entries()) {
    const [dx, dy] = LABELS[i] ?? [0, 0];
    const value = only === undefined || rival !== undefined ? '' : ` ${shownOf(only, name)}`;
    pen.text(name + value, x + dx, y + dy, '#2b1d3f', { align: 'middle' });
  }
};

// One animal's hexagon, and what each number is for when you point at its name.
export const MEANS: Readonly<Record<Stat, string>> = {
  health: 'how much it can take', attack: 'how hard it hits', defense: 'how well it takes a hit',
  speed: 'who goes first', dodge: 'how often blows miss it', senses: 'how often it hits, and critical hits',
};
export const chartAt = (x: number, y: number, { creature }: Rated): Widget[] => [
  { kind: 'chart', x, y, animals: [{ creature }] },
  ...STATS.map((name, i): Widget => {
    const [dx, dy] = LABELS[i] ?? [0, 0];
    return { kind: 'spot', box: [x + dx - 28, y + dy - 2, 56, 11], label: `${name} ${shownOf({ creature }, name)}`, hint: MEANS[name], press: null, on: false };
  }),
];
