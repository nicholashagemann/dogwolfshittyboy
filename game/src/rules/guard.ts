import { RULES } from './balance.ts';
import { perk } from './creature.ts';
import type { Blow, Fighter } from './fight.ts';
import { addCharge, heal } from './wounds.ts';

// What a fighter gains from taking a blow on its guard.
export const held = (them: Fighter): void => {
  if (them.stance === 'rolled') return; // blocking earns it nothing
  them.focus = Math.min(RULES.focus, them.focus + 1);
  addCharge(them, RULES.counter);
  heal(them, RULES.zen * perk(them.creature, 'zen'));
  if (them.ringing !== 'not yet' || perk(them.creature, 'headbanger') === 0) return;
  them.ringing = 'now';
  them.sneak = RULES.ring;
};

// The share of a blow that gets past a guard: none if the guard is charged as high, half if not, all of it if there is no guard or the blow ignores one.
export const passing = (me: Fighter, them: Fighter, { plan: { move: id }, move }: Blow): number => {
  const smashes = move.breach > 0 || (perk(me.creature, 'reaper') > 0 && me.charge[id] === RULES.full);
  if ((them.stance !== 'covered' && them.stance !== 'rolled') || smashes) return 1;
  return me.charge[id] <= them.wall ? 0 : RULES.through;
};
