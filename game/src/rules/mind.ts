import { canAim, chanceOf } from './aim.ts';
import { RULES } from './balance.ts';
import { ATTACKS, moveAt, moveOf, movesOf, perk } from './creature.ts';
import type { Fighter, Intent } from './fight.ts';
import { stat, strength } from './force.ts';
import { PARTS } from './moves.ts';
import type { MoveId, Part } from './moves.ts';
import { pick, roll } from './rng.ts';
import type { Dice } from './rng.ts';
import { CALM } from './species.ts';
import { breakable } from './wounds.ts';

// How the computer's animals choose.
export const usable = (me: Fighter): MoveId[] => movesOf(me.creature).filter((id) => {
  if (id === 'special') return me.charge.special >= RULES.specialCharge && !(me.spent && moveOf(me.creature, id)?.once === 1);
  return id !== 'guard' || me.status.rage === 0;
});

// A guard is worth as much as the share of their attacks it would stop.
const guarding = (me: Fighter, them: Fighter): number => {
  const stops = ATTACKS.filter((id) => them.charge[id] <= me.charge.guard).length / ATTACKS.length;
  return 0.017 * me.charge.guard * (me.rank === 'boss' ? RULES.wary : 1) * stops;
};
const weigh = (me: Fighter, them: Fighter, id: MoveId): number => {
  const move = moveAt(me, id);
  if (move === null) return 0;
  if (id === 'guard') return guarding(me, them);
  return move.power > 0 ? strength(me, them, id, move) * chanceOf(me, them, id, move) : 0.02 * me.charge[id];
};

const cunningAim = (me: Fighter, them: Fighter): Part => {
  const reasons: readonly (readonly [boolean, Part])[] = [
    [Math.max(them.charge.bite, them.charge.special) === RULES.full, 'head'],
    [stat(them, 'speed') > stat(me, 'speed'), 'legs'],
    [stat(them, 'dodge') >= 4, 'tail'],
  ];
  if (them.hp < 0.35) return 'body';
  return reasons.find(([applies, part]) => applies && breakable(them, part) && them.parts[part] > 0)?.[1] ?? 'body';
};

const chooseAim = (dice: Dice, me: Fighter, them: Fighter, id: MoveId): Part => {
  if (!canAim(me, them, id)) return 'body';
  if (me.rank === 'boss' || me.creature.mutations.length > 0) return cunningAim(me, them);
  return roll(dice) < 0.75 ? 'body' : pick(dice, PARTS);
};

export const isCalm = ({ creature }: Fighter): boolean => creature.genome.body === CALM;

type Ideas = { readonly move: MoveId; readonly next: MoveId }; // what it would like to do, and what comes second
const plainly = (dice: Dice, me: Fighter, them: Fighter, move: MoveId, shown = move): Intent => ({ move, focus: false, aim: chooseAim(dice, me, them, move), shown });

// Whether a full blow would only meet a guard as full. Then it is better to draw that guard out first.
const wasted = (me: Fighter, them: Fighter, id: MoveId): boolean =>
  me.charge[id] === RULES.full && them.charge.guard === RULES.full && usable(them).includes('guard') && moveAt(me, id)?.breach === 0;

// A boss draws a guard out by showing its signature move: a weak one if the full blow is another, or another blow behind that stance if it is the signature move itself. Now and then it shows any other stance than its own.
const trick = (dice: Dice, me: Fighter, them: Fighter, { move, next }: Ideas): Intent => {
  const fooled = perk(them.creature, 'sees through') === 0;
  if (usable(me).includes('special') && wasted(me, them, move) && roll(dice) < RULES.bait) {
    if (move !== 'special') return plainly(dice, me, them, 'special');
    if (fooled) return plainly(dice, me, them, next, 'special');
  }
  return plainly(dice, me, them, move, fooled && roll(dice) < RULES.feint ? next : move);
};

export const scheme = (dice: Dice, me: Fighter, them: Fighter): Intent => {
  if (isCalm(me)) return { move: 'guard', shown: 'guard', aim: 'body', focus: false };
  const [move = 'bite', next = move] = usable(me)
    .map((id) => ({ id, score: weigh(me, them, id) ** 2 * roll(dice) }))
    .toSorted((a, b) => b.score - a.score)
    .map(({ id }) => id);
  return me.rank === 'boss' ? trick(dice, me, them, { move, next }) : plainly(dice, me, them, move);
};
