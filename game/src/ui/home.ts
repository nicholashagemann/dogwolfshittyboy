import { glacierOf } from '../places/places.ts';
import type { PlaceId } from '../places/places.ts';
import { builds, purebred, ways } from '../rules/creature.ts';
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
// The twelve ways to cross two animals go in pairs: the same split of the parts, then either gives its senses and the other its ability. Not all are allowed, so what is picked moves on to one that is.
type Crossed = Pick<Choice, 'parents' | 'build'>;
const SPLITS = 6;
const allowedIn = ([a, b]: Choice['parents']): ReadonlySet<number> => {
  const allowed = builds(a, b);
  return new Set(ways(a, b).flatMap((way, i) => (allowed.some((each) => sameGenome(each, way)) ? [i] : [])));
};
const firstIn = (allowed: ReadonlySet<number>, from: readonly number[]): number => from.find((index) => allowed.has(index)) ?? 0;
const buildOf = ({ parents, build }: Crossed): number => firstIn(allowedIn(parents), ways(...parents).map((_, i) => (build + i) % (SPLITS * 2)));
// Where the two buttons of the laboratory lead. swapped: the same parts with senses and ability the other way round, or whose ability these parts cannot use.
export type Crossing = { readonly split: readonly [at: number, all: number]; readonly next: number; readonly swapped: number | { readonly lacks: SpeciesId } };
export const crossingOf = (choice: Crossed): Crossing => {
  const allowed = allowedIn(choice.parents);
  const build = buildOf(choice);
  const [split, side] = [build >> 1, build % 2];
  const splits = [...new Set([...allowed].map((index) => index >> 1))];
  const onwards = Array.from({ length: SPLITS }, (_, i) => ((split + i + 1) % SPLITS) * 2).flatMap((first) => [first + side, first + 1 - side]); // keeping whose senses it has, if it can
  const other = build + 1 - side * 2;
  return {
    split: [splits.indexOf(split) + 1, splits.length], next: firstIn(allowed, onwards),
    swapped: allowed.has(other) ? other : { lacks: ways(...choice.parents)[other]?.special ?? choice.parents[0] },
  };
};
// The animal the next life starts as.
export const wanted = (choice: Crossed): Genome => {
  const { parents: [a, b] } = choice;
  return (a === b ? undefined : ways(a, b)[buildOf(choice)]) ?? purebred(a);
};
export const homeOf = (scene: Scene, choice: Pick<Choice, 'parents' | 'build'>): PlaceId => {
  if (scene.at === 'lab') return homeFor(wanted(choice));
  return homeFor((scene.at === 'fight' ? scene.fight.you : scene.self).creature.genome);
};
