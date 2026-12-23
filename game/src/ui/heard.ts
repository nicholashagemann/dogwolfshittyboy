import type { Fight, FightEvent } from '../rules/fight.ts';
import type { Speaker } from '../sound/speaker.ts';
import { cuesFor } from '../sound/voices.ts';
import { hushes } from './impact.ts';

// What a blow sounds like, over music that makes room for the great ones.
export const hear = (speaker: Speaker, event: FightEvent, before: Fight): void => {
  speaker.play(cuesFor(event, before));
  if (hushes(event)) speaker.dip();
};
