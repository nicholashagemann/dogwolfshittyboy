import { glacierOf } from '../places/places.ts';
import type { PlaceId } from '../places/places.ts';
import { purebred } from '../rules/creature.ts';
import type { Genome } from '../rules/creature.ts';
import type { Game } from '../rules/game.ts';
import { PARTS } from '../rules/moves.ts';
import { area, AREA_IDS } from '../rules/species.ts';
import type { SpeciesId } from '../rules/species.ts';
import type { Choice } from './page.ts';
import type { Origin } from './widgets.ts';

const sameGenome = (a: Genome, b: Genome): boolean => [...PARTS, 'senses' as const, 'special' as const].every((gene) => a[gene] === b[gene]);

// Tame animals come from the farm; everyone else from the area they live in, or were the last of.
export const originOf = (id: SpeciesId): Origin => {
  const home = AREA_IDS.find((each) => area(each).boss === id || area(each).prey.includes(id)) ?? 'farm';
  return { home, extinct: home !== 'farm' && area(home).boss === id };
};

// Once a life has begun, home goes with your animal: a farm, a den, a glacier for the extinct, or the laboratory for anything made of two (Nick's rule).
const homeFor = (genome: Genome): PlaceId => {
  if (!sameGenome(genome, purebred(genome.body))) return 'laboratory';
  return glacierOf(genome.body) ?? (originOf(genome.body).home === 'farm' ? 'farm' : 'den');
};
export const homeName = (home: PlaceId): string => home.replace(/ \d$/, ''); // all three glaciers go by one name (P)
// Before a life begins it is the home of the animal you picked. The lab is a place of its own, whichever animal stands in it.
export const homeOf = ({ scene, mixing }: Pick<Game, 'scene' | 'mixing'>, { lab, parents }: Pick<Choice, 'lab' | 'parents'>): PlaceId => {
  if (scene.at === 'lab' && lab) return mixing ? 'pods' : 'pods without power';
  if (scene.at === 'lab') return homeFor(purebred(parents[0]));
  return homeFor((scene.at === 'fight' ? scene.fight.you : scene.self).creature.genome);
};
