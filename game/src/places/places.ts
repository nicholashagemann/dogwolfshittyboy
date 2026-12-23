import type { AreaId, SpeciesId } from '../rules/species.ts';
import { den, laboratory } from './home.ts';
import { glacier } from './ice.ts';
import { ancientWoods, bloodSavanna, brokenPeaks, drownedDelta, feverJungle, howlingTundra } from './mutated.ts';
import { podRoom } from './lab.ts';
import { Plot } from './plot.ts';
import type { Bounds, Random } from './plot.ts';
import { delta, farm, jungle, mountains, savanna, tundra, woods } from './wild.ts';

// Every place in the game, and what drifts through its air.
export type AreaPlace = `${'wild' | 'mutated'} ${AreaId}`;
type Glacier = `glacier ${1 | 2 | 3}`;
export type PlaceId = 'farm' | 'den' | 'laboratory' | 'pods' | 'pods without power' | Glacier | AreaPlace;
export type Air = { readonly colours: readonly string[]; readonly count: number; readonly fall: number; readonly drift: number; readonly size: number };
type Place = { readonly paint: (plot: Plot, random: Random) => void; readonly air: Air | null };

const air = (count: number, fall: number, drift: number, size: number, ...colours: readonly string[]): Air => ({ count, fall, drift, size, colours });
const THAW = air(16, 2.4, 0, 1, '#e8fbff', '#a4d8e4'); // it drips
const PLACES: Readonly<Record<PlaceId, Place>> = {
  farm: { paint: farm, air: null },
  den: { paint: den, air: air(10, -0.1, 0.2, 1, '#f6d89a', '#c89a68') },
  laboratory: { paint: laboratory, air: null },
  pods: { paint: podRoom(true), air: null }, 'pods without power': { paint: podRoom(false), air: null }, // where a cross is made
  'glacier 1': { paint: glacier(['megatherium', 'gigantopithecus', 'daeodon']), air: THAW },
  'glacier 2': { paint: glacier(['mammoth', 'gigantopithecus', 'smilodon']), air: THAW },
  'glacier 3': { paint: glacier(['irishelk', 'megatherium', 'smilodon']), air: THAW },
  'wild woods': { paint: woods, air: air(14, 0.5, -0.5, 2, '#d8a23c', '#b8bf4c') },
  'wild mountains': { paint: mountains, air: null },
  'wild jungle': { paint: jungle, air: air(16, -0.2, 0.3, 1, '#fbffc8', '#e2f59a') },
  'wild savanna': { paint: savanna, air: air(14, 0.1, 1.2, 1, '#fbd097', '#f3ad86') },
  'wild tundra': { paint: tundra, air: air(34, 1, -0.5, 1, '#ffffff') },
  'wild delta': { paint: delta, air: air(12, -0.1, 0.5, 1, '#fff6d2') },
  'mutated woods': { paint: ancientWoods, air: air(26, -0.5, 0.2, 2, '#8ff5e0', '#d6fff4') },
  'mutated mountains': { paint: brokenPeaks, air: air(22, 0.35, 0.5, 1, '#8a6a70', '#b89088') },
  'mutated jungle': { paint: feverJungle, air: air(34, -0.4, 0.5, 2, '#f6e05a', '#ff94b4') },
  'mutated savanna': { paint: bloodSavanna, air: air(30, 0.7, 1.6, 1, '#f58a3c', '#5a1424') },
  'mutated tundra': { paint: howlingTundra, air: air(70, 2.2, -3.4, 1, '#dfeaf0', '#ffffff') },
  'mutated delta': { paint: drownedDelta, air: air(90, 9, -2, 1, '#93b0a4', '#6a8a84') },
};
export const PLACE_IDS: readonly PlaceId[] = [
  'farm', 'den', 'laboratory', 'pods', 'pods without power', 'glacier 1', 'glacier 2', 'glacier 3', 'wild woods', 'wild mountains', 'wild jungle', 'wild savanna', 'wild tundra', 'wild delta',
  'mutated woods', 'mutated mountains', 'mutated jungle', 'mutated savanna', 'mutated tundra', 'mutated delta',
];
// Where an extinct animal wakes up. The others are still in the ice, and it is never one of them.
const GLACIERS: Readonly<Partial<Record<SpeciesId, Glacier>>> = {
  mammoth: 'glacier 1', smilodon: 'glacier 1', megatherium: 'glacier 2', irishelk: 'glacier 2', gigantopithecus: 'glacier 3', daeodon: 'glacier 3',
};
export const glacierOf = (id: SpeciesId): Glacier | null => GLACIERS[id] ?? null;
export const airOf = (id: PlaceId): Air | null => PLACES[id].air;

export const paintPlace = (id: PlaceId, bounds?: Bounds): Plot => {
  const plot = new Plot(bounds);
  let seed = 7;
  PLACES[id].paint(plot, () => (seed = (seed * 16807) % 2147483647) / 2147483647);
  return plot;
};
