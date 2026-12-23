import { RULES } from './balance.ts';
import type { Fighter } from './fight.ts';
import type { Action } from './game.ts';
import { isSpent, rally } from './lives.ts';
import { PARTS } from './moves.ts';
import type { Run } from './run.ts';
import { hurtParts, recuperate } from './wounds.ts';

// What DNA buys at home, mutations aside.
type Home = { readonly run: Run; readonly self: Fighter };
export type Purchase = Extract<Action, { do: 'heal' | 'mend' | 'rally' }>;

// A last stand comes back once in a run, and only when the areas have mutated. The button shows then, whether or not there is enough DNA.
export const canRally = ({ run, self }: Home): boolean => !run.rallied && Object.values(run.beaten).every((times) => times > 0) && isSpent(self);

// Each heal costs more than the one before, until you beat a boss.
export const healCost = ({ heals }: Pick<Run, 'heals'>): number => RULES.heal.cost + RULES.heal.more * heals;

export const purchases = (home: Home): Purchase[] => {
  const { run: { dna }, self } = home;
  return [
    ...((self.hp < 1 || hurtParts(self).length > 0) && dna >= healCost(home.run) ? [{ do: 'heal' } as const] : []),
    ...(dna >= RULES.mend.cost ? PARTS.filter((part) => self.parts[part] === 0) : []).map((part): Purchase => ({ do: 'mend', part })),
    ...(canRally(home) && dna >= RULES.rally.cost ? [{ do: 'rally' } as const] : []),
  ];
};

export const buy = ({ run, self }: Home, action: Purchase): void => {
  run.dna -= action.do === 'heal' ? healCost(run) : RULES[action.do].cost;
  if (action.do === 'heal') {
    recuperate(self, RULES.heal.amount);
    run.heals += 1;
  }
  if (action.do === 'mend') self.parts[action.part] = 1;
  if (action.do !== 'rally') return;
  run.rallied = true;
  rally(self);
};
