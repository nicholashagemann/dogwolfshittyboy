import { moveOf } from '../rules/creature.ts';
import type { Fighter } from '../rules/fight.ts';
import { RULES } from '../rules/balance.ts';
import { INK } from './brush.ts';
import { atFull, motionOf } from './motions.ts';
import { spoken } from './pen.ts';
import type { Pen } from './pen.ts';

// A boss's signature move, filling up under the far end of its plate, clear of its face: one mark for each charge, all gold once it is ready.
export type Brew = { readonly box: readonly [number, number, number, number]; readonly charge: number; readonly hint: string };
export const BREW = 14; // what hangs under its plate moves down this far
export const brewOf = ({ creature, rank, charge }: Fighter, x: number): Brew | null => {
  const name = motionOf(creature, 'special');
  const move = moveOf(creature, 'special');
  if (rank !== 'boss' || move === null || atFull(name) === name) return null;
  return { box: [x + 56, 50, 76, 12], charge: charge.special, hint: `${spoken(move.name)}: strongest at ${RULES.full} charge` };
};

const PIP = { w: 7, pitch: 9 };
export const paintBrew = (pen: Pen, { box: [x, y, w, h], charge }: Brew): void => {
  const ready = charge >= RULES.full;
  pen.slab([x, y, w, h], INK, 4);
  if (ready) pen.slab([x + 1, y + 1, w - 2, h - 2], '#8f5710', 3);
  pen.icon('special', x + 4, y + 1, ready ? '#fff1b8' : '#cbb8ea', 10);
  for (let i = 0; i < RULES.full; i++) {
    const left = x + 18 + i * PIP.pitch;
    pen.slab([left, y + 4, PIP.w, 4], i < charge ? '#ffd268' : '#4a3a68', 1);
  }
};
