import { perk } from './creature.ts';
import type { Hunt, Run } from './game.ts';

// Each fight feeds you once until the area's boss is beaten, or feasting and going home before every boss would be the best way to play.
type Kill = { readonly run: Run; readonly hunt: Hunt; readonly tricked: boolean };
export const canFeast = ({ run, hunt, tricked }: Kill): boolean => !tricked && !(run.eaten[hunt.area]?.includes(hunt.step) ?? false);
export const clear = (run: Run, { area, step }: Hunt): void => { run.eaten[area] = [...(run.eaten[area] ?? []), step]; };
export const isTrick = (kill: Kill): boolean => {
  const foe = kill.hunt.foes[kill.hunt.step];
  return canFeast(kill) && foe !== undefined && perk(foe.creature, 'possum') > 0;
};
