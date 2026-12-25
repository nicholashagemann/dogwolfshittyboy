import type { Creature } from '../rules/creature.ts';
import { statOf } from '../rules/creature.ts';
import { STATS } from '../rules/species.ts';
import type { Stat } from '../rules/species.ts';
import { CREAM, INK } from './brush.ts';
import { INKS, MEANS, ring, trace } from './chart.ts';
import type { Pen } from './pen.ts';
import type { Of, Widget } from './widgets.ts';

// The hexagon of the lab: smaller than the one everywhere else, because three stand side by side.
const [WIDE, HIGH, STEP, SMALL] = [118, 67, 3.1, 0.85];
const NAMES = [[0, -31.5], [39, -17], [39, 11], [0, 25], [-39, 11], [-39, -17]] as const;
const RED = '#b3202c';
const saying = (creature: Creature, name: Stat, unseen: boolean): string => (unseen ? name : `${name} ${statOf(creature, name)}`);
// unseen: a special cross that was never made, so nobody knows its numbers. lost: what the most points a cross may have took off, in red.
export const paintHexagon = (pen: Pen, { x, y, creature, unseen, lost }: Of<'hexagon'>): void => {
  pen.slab([x - WIDE / 2, y - HIGH / 2, WIDE, HIGH], INK, 5);
  pen.slab([x - WIDE / 2 + 1, y - HIGH / 2 + 1, WIDE - 2, HIGH - 2], CREAM, 4);
  trace(pen, ring(x, y, () => 5 * STEP), '#a58fa0', '#e4d3b1');
  if (unseen) pen.text('?', x, y - 6, '#8f5710', { align: 'middle', size: 1.4 });
  else trace(pen, ring(x, y, (i) => Math.max(0, statOf(creature, STATS[i] ?? 'health')) * STEP), ...INKS[0]);
  for (const [i, name] of STATS.entries()) {
    const [dx, dy] = NAMES[i] ?? [0, 0];
    pen.text(saying(creature, name, unseen), x + dx, y + dy, (lost[name] ?? 0) > 0 ? RED : '#2b1d3f', { align: 'middle', size: SMALL });
  }
};
export const hexagonAt = (x: number, y: number, shown: Pick<Of<'hexagon'>, 'creature' | 'unseen' | 'lost'>): Widget[] => [
  { kind: 'hexagon', x, y, ...shown },
  ...STATS.map((name, i): Widget => {
    const [dx, dy] = NAMES[i] ?? [0, 0];
    return { kind: 'spot', box: [x + dx - 19, y + dy - 2, 38, 10], label: saying(shown.creature, name, shown.unseen), hint: MEANS[name], press: null, on: false };
  }),
];
