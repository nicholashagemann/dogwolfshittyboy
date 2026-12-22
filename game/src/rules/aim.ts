import { RULES } from './balance.ts';
import { moveOf, perk } from './creature.ts';
import type { Fight, Fighter, Plan, Side } from './fight.ts';
import { concentrate } from './focus.ts';
import { stat } from './force.ts';
import type { FullMove, MoveId } from './moves.ts';
import { roll } from './rng.ts';
import type { Dice } from './rng.ts';
import { clamp, other } from './wounds.ts';

// Whether a blow lands, and whether it lands well.
// Hiding again straight away works half as well each time.
const fresh = (me: Fighter): number => RULES.tired ** Math.max(0, me.stale - 1);

// A high horse holds its head out of reach for as long as its legs hold it up.
const tooTall = (them: Fighter, { part }: FullMove): number => (part === 'head' && them.parts.legs > 0 ? RULES.tall * perk(them.creature, 'high horse') : 0);
// Stripes and hiding places are no use against echolocation.
const finds = (me: Fighter): boolean => perk(me.creature, 'finds') > 0;
const stripes = ({ creature }: Fighter): number => RULES.dazzle * perk(creature, 'dazzle') + RULES.stripes * perk(creature, 'phantom');
const slips = (me: Fighter, them: Fighter, id: MoveId, move: FullMove): number => (finds(me) ? 0 : stripes(them)) + RULES.slip * perk(them.creature, `slip ${id}`) + tooTall(them, move);

// Senses against dodge, before any limit: what is over the limit is not wasted, it is luck.
const aimOf = (me: Fighter, them: Fighter, id: MoveId, move: FullMove): number => RULES.aim[id] + RULES.aimStep * (stat(me, 'senses') - stat(them, 'dodge')) - slips(me, them, id, move);
const luckOf = (me: Fighter, them: Fighter, id: MoveId, move: FullMove): number =>
  (me.status.blind > 0 ? 0 : Math.min(RULES.luckMost, RULES.luck + RULES.insight * perk(me.creature, 'lucky') + Math.max(0, aimOf(me, them, id, move) - RULES.aimHigh)));

// The chance a blow lands on an animal in the open.
export const chanceOf = (me: Fighter, them: Fighter, id: MoveId, move: FullMove): number => {
  if (me.sneak > 1) return 1;
  const [extra, most] = me.charge[id] === RULES.full ? [RULES.fullAim, 1] : [0, RULES.aimHigh];
  const sure = Math.min(most, RULES.aimHigh + extra);
  if (move.sure > 0) return sure; // it ignores dodge
  const trailed = perk(me.creature, 'trail') > 0 && them.status.bleed > 0;
  return (trailed ? sure : clamp(aimOf(me, them, id, move) + extra, RULES.aimLow, most)) * (me.status.blind > 0 ? 0.5 : 1);
};
export const hits = (dice: Dice, me: Fighter, them: Fighter, id: MoveId, move: FullMove): boolean => {
  if (them.stance === 'hidden' && !finds(me) && roll(dice) < fresh(them)) return false;
  return roll(dice) < chanceOf(me, them, id, move);
};
export const isCritical = (dice: Dice, me: Fighter, them: Fighter, id: MoveId, move: FullMove): boolean => roll(dice) < luckOf(me, them, id, move);

// What a card may promise, focus and all: the chance to hit, and the chance that a hit is critical. A move that strikes nobody promises nothing.
export const oddsOf = (fight: Fight, by: Side, { move: id, focus }: Plan): { readonly hit: number; readonly critical: number } | null => {
  const [me, them] = [structuredClone(fight[by]), fight[other(by)]];
  const move = moveOf(me.creature, id);
  if (move === null || move.power === 0) return null;
  if (focus) concentrate(me, id);
  return { hit: chanceOf(me, them, id, move), critical: luckOf(me, them, id, move) };
};
