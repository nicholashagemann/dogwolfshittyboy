import { builds, drawMutations, purebred, trained } from './creature.ts';
import type { Genome } from './creature.ts';
import { fighter } from './fight.ts';
import type { Fighter } from './fight.ts';
import { pick, sample } from './rng.ts';
import type { Dice } from './rng.ts';
import { area } from './species.ts';
import type { AreaId, SpeciesId } from './species.ts';

// Who waits in an area: three animals, then the boss.
type Wild = { readonly level: number; readonly crossed: boolean; readonly finale: boolean; readonly mutants: Readonly<Record<'prey' | 'boss', number>> };
type Fallen = { readonly step: number; readonly killer: SpeciesId }; // where your last body lies, and what killed it

const makeFoe = (dice: Dice, genome: Genome, { level, mutants }: Wild, rank: 'prey' | 'boss'): Fighter => {
  const wild = trained(dice, genome, level);
  return fighter({ ...wild, mutations: drawMutations(dice, wild, mutants[rank]) }, rank);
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

// Round-two bosses are made on purpose: still the extinct animal in front, on faster legs. Good, not the best there is.
// Each reads head, body, legs, tail, senses, special. The very last boss is the special cross of its kind instead, such as the mammoth's fortress.
type Six = readonly [SpeciesId, SpeciesId, SpeciesId, SpeciesId, SpeciesId, SpeciesId];
const CROSSED: Readonly<Record<AreaId, { readonly usual: Six; readonly last: Six }>> = {
  woods: { usual: ['irishelk', 'irishelk', 'wolf', 'wolf', 'wolf', 'irishelk'], last: ['irishelk', 'irishelk', 'moose', 'moose', 'moose', 'irishelk'] },
  mountains: { usual: ['smilodon', 'smilodon', 'cougar', 'cougar', 'cougar', 'smilodon'], last: ['smilodon', 'smilodon', 'snowleopard', 'snowleopard', 'snowleopard', 'smilodon'] },
  jungle: { usual: ['gigantopithecus', 'gigantopithecus', 'tiger', 'tiger', 'tiger', 'gigantopithecus'], last: ['bull', 'gigantopithecus', 'gigantopithecus', 'bull', 'bull', 'gigantopithecus'] },
  savanna: { usual: ['daeodon', 'daeodon', 'cheetah', 'cheetah', 'cheetah', 'daeodon'], last: ['daeodon', 'daeodon', 'hyena', 'hyena', 'hyena', 'daeodon'] },
  tundra: { usual: ['mammoth', 'mammoth', 'snowleopard', 'snowleopard', 'snowleopard', 'mammoth'], last: ['mammoth', 'mammoth', 'armadillo', 'armadillo', 'armadillo', 'mammoth'] },
  delta: { usual: ['megatherium', 'megatherium', 'zebra', 'zebra', 'zebra', 'megatherium'], last: ['anteater', 'megatherium', 'megatherium', 'anteater', 'anteater', 'megatherium'] },
};
export const bossOf = (id: AreaId, round: 1 | 2, last = false): Genome => {
  if (round === 1) return purebred(area(id).boss);
  const [head, body, legs, tail, senses, special] = CROSSED[id][last ? 'last' : 'usual'];
  return { head, body, legs, tail, senses, special };
};

export const packOf = (dice: Dice, id: AreaId, wild: Wild, fallen: Fallen | null): Fighter[] => {
  const { prey } = area(id);
  const waiting = fallen !== null && fallen.step < 3 ? fallen : null; // the boss is always the same animal
  const pack = (wild.crossed ? crosses : purebreds)(dice, prey, waiting);
  return [...pack.map((genome) => makeFoe(dice, genome, wild, 'prey')), makeFoe(dice, bossOf(id, wild.crossed ? 2 : 1, wild.finale), wild, 'boss')];
};
