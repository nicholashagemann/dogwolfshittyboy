import type { AreaId } from '../rules/species.ts';
import { den, laboratory } from './home.ts';
import { ancientWoods, bloodSavanna, brokenPeaks, drownedDelta, feverJungle, howlingTundra } from './mutated.ts';
import { Plot } from './plot.ts';
import type { Random } from './plot.ts';
import { delta, farm, jungle, mountains, savanna, tundra, woods } from './wild.ts';

// Every place in the game, and what drifts through its air.
export type AreaPlace = `${'wild' | 'mutated'} ${AreaId}`;
export type PlaceId = 'farm' | 'den' | 'laboratory' | AreaPlace;
export type Air = { readonly colours: readonly string[]; readonly count: number; readonly fall: number; readonly drift: number; readonly size: number };
type Place = { readonly paint: (plot: Plot, random: Random) => void; readonly air: Air | null };

const air = (count: number, fall: number, drift: number, size: number, ...colours: readonly string[]): Air => ({ count, fall, drift, size, colours });
const PLACES: Readonly<Record<PlaceId, Place>> = {
  farm: { paint: farm, air: null },
  den: { paint: den, air: air(10, -0.1, 0.2, 1, '#f6d89a', '#c89a68') },
  laboratory: { paint: laboratory, air: null },
  'wild woods': { paint: woods, air: air(14, 0.5, -0.5, 2, '#d8a23c', '#b8bf4c') },
  'wild mountains': { paint: mountains, air: null },
  'wild jungle': { paint: jungle, air: air(16, -0.2, 0.3, 1, '#fbffc8', '#e2f59a') },
  'wild savanna': { paint: savanna, air: air(14, 0.1, 1.2, 1, '#fbd097', '#f3ad86') },
  'wild tundra': { paint: tundra, air: air(34, 1, -0.5, 1, '#ffffff') },
  'wild delta': { paint: delta, air: air(12, -0.1, 0.5, 1, '#fff6d2') },
  'mutated woods': { paint: ancientWoods, air: air(26, -0.5, 0.2, 2, '#8ff5e0', '#d6fff4') },
  'mutated mountains': { paint: brokenPeaks, air: air(36, -1.4, 0.6, 1, '#ffc24a', '#ff7a3a') },
  'mutated jungle': { paint: feverJungle, air: air(34, -0.4, 0.5, 2, '#f6e05a', '#ff94b4') },
  'mutated savanna': { paint: bloodSavanna, air: air(30, 0.7, 1.6, 1, '#f58a3c', '#5a1424') },
  'mutated tundra': { paint: howlingTundra, air: air(70, 2.2, -3.4, 1, '#dfeaf0', '#ffffff') },
  'mutated delta': { paint: drownedDelta, air: air(90, 9, -2, 1, '#93b0a4', '#6a8a84') },
};
export const PLACE_IDS: readonly PlaceId[] = [
  'farm', 'den', 'laboratory', 'wild woods', 'wild mountains', 'wild jungle', 'wild savanna', 'wild tundra', 'wild delta',
  'mutated woods', 'mutated mountains', 'mutated jungle', 'mutated savanna', 'mutated tundra', 'mutated delta',
];
export const airOf = (id: PlaceId): Air | null => PLACES[id].air;

export const paintPlace = (id: PlaceId): Plot => {
  const plot = new Plot();
  let seed = 7;
  PLACES[id].paint(plot, () => (seed = (seed * 16807) % 2147483647) / 2147483647);
  return plot;
};
