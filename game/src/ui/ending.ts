import type { PlaceId } from '../places/places.ts';
import type { Game } from '../rules/game.ts';
import { tuneFor } from '../sound/tracks.ts';
import type { Tune } from '../sound/tracks.ts';
import type { Cue } from '../sound/voices.ts';
import type { Brush } from './brush.ts';
import { deathOf, moodAt, paintDeath, paintDusk } from './death.ts';
import type { Death } from './death.ts';
import { deathPage } from './duel.ts';
import type { Page, Showing } from './page.ts';
import type { Pen } from './pen.ts';
import { isSettled, momentOf, noiseAt, paintNight, paintWin, settled, winOf, winPage, wonAt } from './win.ts';
import type { Win } from './win.ts';

// How a run ends, one way or the other. A death is over at a press; a win stays on its last picture.
export type Ending = { readonly death: Death } | { readonly win: Win };
export const endingOf = (before: Game, after: Game, calm: boolean): Ending | null => {
  const [death, win] = [deathOf(before, after), winOf(before, after)];
  if (death !== null) return { death };
  return win === null ? null : { win: calm ? settled(win) : win };
};
export const resumed = ({ scene }: Game, home: PlaceId): Ending | null => (scene.at === 'won' ? { win: wonAt(scene, home) } : null);
export const isShowing = (ending: Ending | null): boolean => ending !== null && ('death' in ending || !isSettled(ending.win)); // any press skips it
export const skipped = (ending: Ending | null): Ending | null => (ending === null || 'death' in ending ? null : { win: settled(ending.win) });
export const older = (ending: Ending | null): Ending | null => {
  if (ending === null) return null;
  return 'death' in ending ? { death: { ...ending.death, frame: ending.death.frame + 1 } } : { win: { ...ending.win, frame: ending.win.frame + 1 } };
};

export const noiseOfEnding = (ending: Ending | null): Cue[] => {
  if (ending === null) return [];
  if ('win' in ending) return noiseAt(ending.win);
  return ending.death.frame === 0 ? [{ voice: 'toll', pitch: 1 }] : [];
};
export const slams = (ending: Ending | null): boolean => ending !== null && 'win' in ending && momentOf(ending.win.frame).word === 0;
// Once it is over, the place you won in plays its tune softly.
export const tuneAfter = (ending: Ending | null): Tune | null => {
  if (ending === null || 'death' in ending || ending.win.track === null) return null;
  return isSettled(ending.win) ? { ...tuneFor(ending.win.track), loud: 0.5 } : null;
};

export const endingPage = (ending: Ending, showing: Showing): Page => ('death' in ending ? deathPage(ending.death, showing) : winPage(ending.win, showing));
export const paintBehind = (brush: Brush, ending: Ending, calm: boolean): void => {
  if ('death' in ending) paintDusk(brush, moodAt(ending.death.frame, calm).dark);
  else paintNight(brush, ending.win.frame);
};
export const paintEnding = (pen: Pen, ending: Ending, calm: boolean): void => {
  if ('death' in ending) paintDeath(pen, ending.death.scene, moodAt(ending.death.frame, calm));
  else paintWin(pen, ending.win);
};
