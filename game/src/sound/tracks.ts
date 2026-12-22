import type { Scene } from '../rules/game.ts';
import { AREA_IDS } from '../rules/species.ts';
import type { AreaId } from '../rules/species.ts';
import { whereabouts } from '../ui/page.ts';
import { LOOPS } from './loops.ts';

// Battle music: a tune for each area, one for its boss, and both again once the place has mutated.
export type TrackId = `${'wild' | 'mutated'} ${AreaId}${'' | ' boss'}`;
export const TRACK_IDS: readonly TrackId[] = (['wild', 'mutated'] as const).flatMap((when) => AREA_IDS.flatMap((id): TrackId[] => [`${when} ${id}`, `${when} ${id} boss`]));

// The files are made by music/render.ts.
export type Tune = { readonly file: string; readonly seconds: number; readonly loud?: number }; // loud: against the usual, 1 if it is not said
export const tuneFor = (id: TrackId): Tune => ({ file: `music/${id.replaceAll(' ', '-')}.mp3`, seconds: LOOPS[id] });

// The music goes on through the choice after a fight, and stops when you leave the area.
export const trackFor = (scene: Scene): TrackId | null => {
  if (scene.at !== 'fight' && scene.at !== 'spoils') return null;
  const { scene: place } = whereabouts(scene);
  if (place === 'farm' || place === 'den' || place === 'laboratory') return null;
  return scene.hunt.step === scene.hunt.foes.length - 1 ? `${place} boss` : place;
};
