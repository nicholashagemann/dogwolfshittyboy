import { RULES } from './balance.ts';
import { born, builds, canUse, drawMutations, purebred, statOf, trained, ways } from './creature.ts';
import type { Creature, Genome } from './creature.ts';
import { fighter } from './fight.ts';
import type { Fighter } from './fight.ts';
import { pick, sample } from './rng.ts';
import type { Dice } from './rng.ts';
import { area, species, STATS } from './species.ts';
import type { AreaId, SpeciesId } from './species.ts';

// Who waits in an area: three animals, then the boss.
type Wild = { readonly level: number; readonly crossed: boolean; readonly finale: boolean; readonly mutants: number };
type Fallen = { readonly step: number; readonly killer: SpeciesId }; // where your last body lies, and what killed it

const makeFoe = (dice: Dice, genome: Genome, { level, mutants, finale }: Wild, rank: 'prey' | 'boss'): Fighter => {
  const wild = trained(dice, genome, level);
  const mutations = drawMutations(dice, wild, mutants + Number(finale && rank === 'boss'));
  return fighter({ ...wild, mutations, ...(rank === 'boss' ? { signature: true } : {}) }, rank);
};

const purebreds = (dice: Dice, prey: readonly SpeciesId[], fallen: Fallen | null): Genome[] => {
  const pack = sample(dice, prey, 3);
  if (fallen !== null) pack[fallen.step] = fallen.killer;
  return pack.map(purebred);
};

// In a mutated area the six animals pair off into three crosses, so a visit shows each of them once. Whatever killed you gives its cross its body.
const crosses = (dice: Dice, prey: readonly SpeciesId[], fallen: Fallen | null): Genome[] => {
  const herd = sample(dice, prey.filter((each) => each !== fallen?.killer), prey.length);
  if (fallen !== null) herd.splice(2 * fallen.step, 0, fallen.killer);
  return [0, 1, 2].map((step) => {
    const [a, b] = herd.slice(2 * step);
    if (a === undefined || b === undefined) throw new Error('too few animals to pair off');
    return pick(dice, builds(a, b).filter(({ body }) => fallen?.step !== step || body === a));
  });
};

// A round-two boss is new every run: the area's extinct animal's body, crossed with one of the animals there. Good, not slow, and never a special cross.
const points = (creature: Creature): number => STATS.reduce((sum, stat) => sum + statOf(creature, stat), 0);
const isGood = (creature: Creature, boss: SpeciesId): boolean =>
  creature.secret === null && points(creature) >= RULES.crossed.points && statOf(creature, 'speed') >= Math.min(RULES.crossed.speed, species(boss).stats.speed);
// It keeps the extinct animal's signature move. Every boss an area can have, by the animal it is crossed with, so that each partner is as likely as the next.
export const bossesOf = (id: AreaId): Genome[][] => {
  const { boss, prey } = area(id);
  return prey.map((each) => ways(boss, each).map((genome) => Object.assign(genome, { special: boss })).filter((genome) => genome.body === boss && canUse(genome, boss) && isGood(born(genome), boss))).filter((some) => some.length > 0);
};

// The very last boss is the special cross of its kind instead, such as the mammoth's fortress. Each reads head, body, legs, tail, senses, special.
type Six = readonly [SpeciesId, SpeciesId, SpeciesId, SpeciesId, SpeciesId, SpeciesId];
const LAST: Readonly<Record<AreaId, Six>> = {
  woods: ['irishelk', 'irishelk', 'moose', 'moose', 'moose', 'irishelk'],
  mountains: ['smilodon', 'smilodon', 'snowleopard', 'snowleopard', 'snowleopard', 'smilodon'],
  jungle: ['bull', 'gigantopithecus', 'gigantopithecus', 'bull', 'bull', 'gigantopithecus'],
  savanna: ['daeodon', 'daeodon', 'hyena', 'hyena', 'hyena', 'daeodon'],
  tundra: ['mammoth', 'mammoth', 'armadillo', 'armadillo', 'armadillo', 'mammoth'],
  delta: ['anteater', 'megatherium', 'megatherium', 'anteater', 'anteater', 'megatherium'],
};
export const lastBossOf = (id: AreaId): Genome => {
  const [head, body, legs, tail, senses, special] = LAST[id];
  return { head, body, legs, tail, senses, special };
};
const bossIn = (dice: Dice, id: AreaId, { crossed, finale }: Wild): Genome => {
  if (finale) return lastBossOf(id);
  return crossed ? pick(dice, pick(dice, bossesOf(id))) : purebred(area(id).boss);
};

export const packOf = (dice: Dice, id: AreaId, wild: Wild, fallen: Fallen | null): Fighter[] => {
  const { prey } = area(id);
  const waiting = fallen !== null && fallen.step < 3 ? fallen : null; // your body does not change who the boss is
  const pack = (wild.crossed ? crosses : purebreds)(dice, prey, waiting);
  return [...pack.map((genome) => makeFoe(dice, genome, wild, 'prey')), makeFoe(dice, bossIn(dice, id, wild), wild, 'boss')];
};
