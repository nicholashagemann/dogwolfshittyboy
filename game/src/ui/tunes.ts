import type { PlaceId } from '../places/places.ts';
import { roundOf } from '../rules/game.ts';
import type { Scene } from '../rules/game.ts';
import { trackFor, tuneFor } from '../sound/tracks.ts';
import type { TrackId, Tune } from '../sound/tracks.ts';
import type { Ending } from './ending.ts';
import { isDark } from './death.ts';
import { isSettled } from './win.ts';

// Which tune each screen plays. Fights have their own; every other screen borrows one of those and plays it softly.
const softly = (id: TrackId): Tune => ({ ...tuneFor(id), loud: 0.5 });
const HOME: TrackId = 'wild delta'; // also while you say who is playing
const homeTune = (home: PlaceId): TrackId => {
  if (home === 'laboratory') return 'mutated delta'; // the same tune, gone wrong
  return home.startsWith('glacier') ? 'wild tundra' : HOME;
};
// The last blow falls in silence. A death gets its tune once it is dark, a win once everything is said.
const tuneAfter = (ending: Ending, home: PlaceId): Tune | null => {
  if ('death' in ending) return isDark(ending.death) ? softly('mutated tundra') : null;
  return isSettled(ending.win) ? softly(ending.win.track ?? homeTune(home)) : null;
};

export type Heard = { readonly scene: Scene; readonly home: PlaceId; readonly ending: Ending | null; readonly asking: boolean };
export const tuneOn = ({ scene, home, ending, asking }: Heard): Tune | null => {
  if (asking) return softly(HOME);
  const track = trackFor(scene);
  if (track !== null) return tuneFor(track);
  if (ending !== null) return tuneAfter(ending, home);
  if (scene.at === 'map') return softly(roundOf(scene.run) === 0 ? 'wild mountains' : 'mutated mountains');
  return softly(homeTune(home));
};
