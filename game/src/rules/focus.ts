import { RULES } from './balance.ts';
import { perk } from './creature.ts';
import type { Fighter } from './fight.ts';
import type { MoveId } from './moves.ts';

// A minotaur pays in blood instead of focus, as often as it dares.
const bleeds = (me: Fighter): boolean => perk(me.creature, 'blood focus') > 0;
export const canFocus = (me: Fighter): boolean => (bleeds(me) ? me.hp > RULES.blood : me.focus > 0);

export const concentrate = (me: Fighter, move: MoveId): void => {
  if (bleeds(me)) {
    me.hp -= RULES.blood;
    if (move !== 'guard') me.sneak = Math.max(me.sneak, RULES.fury);
  } else me.focus -= 1;
  const added = move === 'guard' ? RULES.focusGuard : RULES.focusCharge + perk(me.creature, 'good boy');
  me.charge[move] = bleeds(me) ? RULES.full : Math.min(RULES.full, me.charge[move] + added);
};
