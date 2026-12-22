import { glacierOf } from '../places/places.ts';
import type { PlaceId } from '../places/places.ts';
import { builds, purebred } from '../rules/creature.ts';
import type { Genome } from '../rules/creature.ts';
import type { Scene } from '../rules/game.ts';
import { PARTS } from '../rules/moves.ts';
import { area, AREA_IDS } from '../rules/species.ts';
import type { SpeciesId } from '../rules/species.ts';
import type { Choice } from './page.ts';
import type { Origin } from './widgets.ts';

export const sameGenome = (a: Genome, b: Genome): boolean => [...PARTS, 'senses' as const, 'special' as const].every((gene) => a[gene] === b[gene]);

// Tame animals come from the farm; everyone else from the area they live in, or were the last of.
export const originOf = (id: SpeciesId): Origin => {
  const home = AREA_IDS.find((each) => area(each).boss === id || area(each).prey.includes(id)) ?? 'farm';
  return { home, extinct: home !== 'farm' && area(home).boss === id };
};

// Home goes with your animal, whichever screen you are on: a farm, a den, a glacier for the extinct, or the laboratory for anything made of two (Nick's rule).
const homeFor = (genome: Genome): PlaceId => {
  if (!sameGenome(genome, purebred(genome.body))) return 'laboratory';
  return glacierOf(genome.body) ?? (originOf(genome.body).home === 'farm' ? 'farm' : 'den');
};
export const homeName = (home: PlaceId): string => (home === 'laboratory' ? 'lab' : home.replace(/ \d$/, '')); // all three glaciers go by one name (P)
// The animal the next life starts as.
export const wanted = ({ parents: [a, b], build }: Pick<Choice, 'parents' | 'build'>): Genome => builds(a, b)[a === b ? 0 : build] ?? purebred(a);
export const homeOf = (scene: Scene, choice: Pick<Choice, 'parents' | 'build'>): PlaceId => {
  if (scene.at === 'lab') return homeFor(wanted(choice));
  return homeFor((scene.at === 'fight' ? scene.fight.you : scene.self).creature.genome);
};
