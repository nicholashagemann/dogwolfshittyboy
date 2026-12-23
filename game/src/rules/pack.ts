import { RULES } from './balance.ts';
import { born, builds, drawMutations, purebred, retrained, statOf, titleOf, trained } from './creature.ts';
import type { Creature, Genome } from './creature.ts';
import { fighter } from './fight.ts';
import type { Fighter } from './fight.ts';
import { fittingFor, lastFitting } from './fitting.ts';
import { pick, sample } from './rng.ts';
import type { Dice } from './rng.ts';
import { secret, SECRET_IDS, secretBetween } from './secrets.ts';
import type { SecretId } from './secrets.ts';
import { area, STARTERS, STATS } from './species.ts';
import type { AreaId, SpeciesId } from './species.ts';

// Who waits in an area: three animals, then the boss.
type Wild = { readonly level: number; readonly crossed: boolean; readonly finale: boolean; readonly mutants: number; readonly rare?: boolean };
type Fallen = { readonly step: number; readonly killer: SpeciesId }; // where your last body lies, and what killed it

// Who does not change when you come back to an area: its boss, once you have been there, and every enemy you fled from. Each at its place in the pack.
export type Stays = Readonly<Partial<Record<number, Creature>>>;

const makeFoe = (dice: Dice, wild: Creature, mutants: number): Fighter =>
  fighter({ ...wild, mutations: [...wild.mutations, ...drawMutations(dice, wild, Math.max(0, mutants - wild.mutations.length))] }, 'prey');

const purebreds = (dice: Dice, prey: readonly SpeciesId[], fallen: Fallen | null): Genome[] => {
  const pack = sample(dice, prey, 3);
  if (fallen !== null) pack[fallen.step] = fallen.killer;
  return pack.map(purebred);
};

// In a mutated area the six animals pair off into three crosses, so a visit shows each of them once. Whatever killed you gives its cross its body.
const crosses = (dice: Dice, prey: readonly SpeciesId[], fallen: Fallen | null): Genome[] => {
  const herd = sample(dice, prey.filter((each) => each !== fallen?.killer), prey.length);
  if (fallen !== null) herd.splice(2 * fallen.step, 0, fallen.killer);
  const pairs = [0, 1, 2].map((step): readonly [SpeciesId, SpeciesId] => {
    const [a, b] = herd.slice(2 * step);
    if (a === undefined || b === undefined) throw new Error('too few animals to pair off');
    return [a, b];
  });
  if (pairs.some((pair) => secretBetween(...pair) !== null)) return crosses(dice, prey, fallen); // that would be a special cross: they pair off again
  return pairs.map(([a, b], step) => pick(dice, builds(a, b).filter(({ body }) => fallen?.step !== step || body === a)));
};
// The six born of a farm animal never show themselves: they are yours to find in the lab.
export const isShy = (id: SecretId): boolean => secret(id).pair.some((each) => STARTERS.includes(each));
const SEEN = SECRET_IDS.filter((id) => !isShy(id));
// Once or twice in a run one of them is a special cross instead: that of two animals of the area, or any that shows itself where the area has no such pair. It is as clever as a mutant boss, and its mutations suit it too.
const rareIn = (dice: Dice, { prey }: { readonly prey: readonly SpeciesId[] }): Genome => {
  const local = SEEN.filter((id) => secret(id).pair.every((each) => prey.includes(each)));
  return pick(dice, builds(...secret(pick(dice, local.length > 0 ? local : SEEN)).pair));
};
const makeRare = (dice: Dice, beast: Creature, mutants: number): Fighter => fighter({ ...beast, mutations: fittingFor(dice, beast, mutants) }, 'prey');

// A round-two boss is new every run: the area's extinct animal's body and signature move, crossed with one of the animals there. Never a special cross.
const points = (creature: Creature): number => STATS.reduce((sum, stat) => sum + statOf(creature, stat), 0);
// What makes a cross a good boss, as measured: speed counts twice, defense hardly at all.
const reach = (creature: Creature): number => points(creature) + statOf(creature, 'speed') - statOf(creature, 'defense');
type Candidate = { readonly genome: Genome; readonly worth: number };
const candidates = (boss: SpeciesId, partner: SpeciesId): Candidate[] => builds(boss, partner).filter(({ body, special }) => body === boss && special === boss)
  .map((genome) => born(genome)).filter((creature) => creature.secret === null && points(creature) >= RULES.crossed.points).map((creature) => ({ genome: creature.genome, worth: reach(creature) }));
// The best ones of an area, from the top down until there are enough partners. They come by partner, so that each is as likely as the next.
export const bossesOf = (id: AreaId): Genome[][] => {
  const { boss, prey } = area(id);
  const partners = prey.map((each) => candidates(boss, each)).filter((some) => some.length > 0);
  const best = partners.map((some) => Math.max(...some.map(({ worth }) => worth))).toSorted((a, b) => b - a);
  const all = partners.flat().map(({ worth }) => worth).toSorted((a, b) => b - a);
  const least = Math.min(best[RULES.crossed.partners - 1] ?? 0, all[RULES.crossed.least - 1] ?? 0);
  return partners.map((some) => some.filter(({ worth }) => worth >= least).map(({ genome }) => genome)).filter((some) => some.length > 0);
};

// The very last boss is the special cross of its kind instead, such as the mammoth's fortress, and keeps the extinct animal's move too. Each reads head, body, legs, tail.
type Four = readonly [SpeciesId, SpeciesId, SpeciesId, SpeciesId];
const LAST: Readonly<Record<AreaId, Four>> = {
  woods: ['irishelk', 'irishelk', 'moose', 'moose'],
  mountains: ['smilodon', 'smilodon', 'snowleopard', 'snowleopard'],
  jungle: ['bull', 'gigantopithecus', 'gigantopithecus', 'bull'],
  savanna: ['daeodon', 'daeodon', 'hyena', 'hyena'],
  tundra: ['mammoth', 'mammoth', 'armadillo', 'armadillo'],
  delta: ['anteater', 'megatherium', 'megatherium', 'anteater'],
};
export const lastBossOf = (id: AreaId): Genome => {
  const [head, body, legs, tail] = LAST[id];
  return { head, body, legs, tail, senses: head, special: area(id).boss };
};
// What it is called, for the map: its area waits, shut, until the other five are beaten.
export const lastNameOf = (id: AreaId): string => titleOf(born(lastBossOf(id)));
const bossIn = (dice: Dice, id: AreaId, { crossed, finale }: Wild): Genome => {
  if (finale) return lastBossOf(id);
  return crossed ? pick(dice, pick(dice, bossesOf(id))) : purebred(area(id).boss);
};

// A boss keeps its signature move, and its mutations suit it. The very last one has a build of its own.
const makeBoss = (dice: Dice, id: AreaId, wild: Wild, known: Creature | undefined): Fighter => {
  const beast = known === undefined ? trained(dice, bossIn(dice, id, wild), wild.level) : retrained(known, wild.level);
  return fighter({ ...beast, mutations: wild.finale ? lastFitting(dice, id) : fittingFor(dice, beast, wild.mutants), signature: true }, 'boss');
};
const again = (dice: Dice, known: Creature, { level, mutants }: Wild): Fighter => (known.secret === null ? makeFoe : makeRare)(dice, retrained(known, level), mutants);

export const packOf = (dice: Dice, id: AreaId, wild: Wild, fallen: Fallen | null, stays: Stays = {}): Fighter[] => {
  const { prey } = area(id);
  const { level, mutants } = wild;
  const waiting = fallen !== null && fallen.step < 3 ? fallen : null; // your body does not change who the boss is
  const others = prey.filter((each) => !Object.values(stays).some((known) => known?.genome.body === each)); // no second one of an animal that stayed
  const pack = wild.crossed ? crosses(dice, prey, waiting) : purebreds(dice, others, waiting);
  const foes = pack.map((genome, step) => { const known = stays[step]; return known === undefined ? makeFoe(dice, trained(dice, genome, level), mutants) : again(dice, known, wild); });
  const free = [0, 1, 2].filter((step) => step !== waiting?.step && stays[step] === undefined); // a special cross never takes the place of what killed you, or of what you fled from
  if (wild.rare === true && free.length > 0) foes[pick(dice, free)] = makeRare(dice, trained(dice, rareIn(dice, area(id)), level), mutants);
  return [...foes, makeBoss(dice, id, wild, stays[3])];
};
