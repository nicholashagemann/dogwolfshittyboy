import type { PlaceId } from '../places/places.ts';
import { roundOf } from '../rules/game.ts';
import type { Scene } from '../rules/game.ts';
import { pickedTunes } from '../sound/picks.ts';
import type { HomeTune } from '../sound/picks.ts';
import { trackFor, tuneFor } from '../sound/tracks.ts';
import type { TrackId, Tune } from '../sound/tracks.ts';
import type { Ending } from './ending.ts';
import { isDark } from './death.ts';
import { isSettled } from './win.ts';

// Which tune each screen plays. Fights have their own; every other screen borrows one of those and plays it softly.
const softly = (id: TrackId): Tune => ({ ...tuneFor(id), loud: 0.5 });
const HOME: TrackId = 'wild delta'; // also while you say who is playing
const BORROWED: Readonly<Record<HomeTune, TrackId>> = { farm: HOME, den: HOME, lab: 'mutated delta', glacier: 'wild tundra' }; // the laboratory: the same tune, gone wrong
const kindOf = (home: PlaceId): HomeTune => {
  if (home === 'laboratory' || home.startsWith('pods')) return 'lab';
  if (home.startsWith('glacier')) return 'glacier';
  return home === 'den' ? 'den' : 'farm';
};
const homeTune = (home: PlaceId): Tune => {
  const kind = kindOf(home);
  const own = pickedTunes.get(kind); // written for this home and chosen by ear
  return own === undefined ? softly(BORROWED[kind]) : { file: `music/home-${kind}.mp3`, seconds: own.seconds, loud: 0.5 };
};
// The last blow falls in silence. A death gets its tune once it is dark, a win once everything is said.
const tuneAfter = (ending: Ending, home: PlaceId): Tune | null => {
  if ('death' in ending) return isDark(ending.death) ? softly('mutated tundra') : null;
  const { win } = ending;
  if (!isSettled(win)) return null;
  return win.track === null ? homeTune(home) : softly(win.track);
};

// The game is at the next fight as soon as you choose to eat or lick, but the screen still shows the meal. The tune goes with the screen.
export type Heard = { readonly scene: Scene; readonly meal: { readonly scene: Scene } | null; readonly home: PlaceId; readonly ending: Ending | null; readonly asking: boolean };
export const tuneOn = ({ scene: next, meal, home, ending, asking }: Heard): Tune | null => {
  const scene = meal?.scene ?? next;
  if (asking) return homeTune('farm');
  const track = trackFor(scene);
  if (track !== null) return tuneFor(track);
  if (ending !== null) return tuneAfter(ending, home);
  if (scene.at === 'map') return softly(roundOf(scene.run) === 0 ? 'wild mountains' : 'mutated mountains');
  return homeTune(home);
};
