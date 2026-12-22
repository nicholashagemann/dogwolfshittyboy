import { RULES } from './balance.ts';
import { BASICS, CALLS, complete, GUARD, LADDERS, MOVES, mutation, MUTATION_IDS, PARTS, SLOTS } from './moves.ts';
import type { FullMove, MoveId, MutationId, Part, Perks, Status } from './moves.ts';
import type { Dice } from './rng.ts';
import { pick, sample } from './rng.ts';
import { secret, secretBetween } from './secrets.ts';
import type { SecretId } from './secrets.ts';
import { species, STATS } from './species.ts';
import type { SpeciesId, Stat } from './species.ts';

// An animal is which species each piece came from. A purebred is one species six times.
export type Genome = Readonly<Record<Part | 'senses' | 'special', SpeciesId>>;
export type Creature = { readonly genome: Genome; readonly xp: Record<MoveId, number>; readonly mutations: MutationId[]; readonly secret: SecretId | null; meals: number };

const ATTACKS = ['bite', 'leg', 'body'] as const;
export const SOURCE: Readonly<Record<Stat, Part | 'senses'>> = { health: 'body', attack: 'head', defense: 'body', speed: 'legs', dodge: 'tail', senses: 'senses' };

export const purebred = (id: SpeciesId): Genome => ({ head: id, body: id, legs: id, tail: id, senses: id, special: id });

const SPLITS: readonly (readonly Part[])[] = PARTS.flatMap((a, i) => PARTS.slice(i + 1).map((b) => [a, b]));

// Two parts from each parent, then one gives its senses and the other its special: twelve builds a pair. Nine lives are for a pure cat only, so a cat never gives its special.
export const builds = (a: SpeciesId, b: SpeciesId): Genome[] =>
  SPLITS.flatMap((mine) => {
    const from = (part: Part): SpeciesId => (mine.includes(part) ? a : b);
    const body = { head: from('head'), body: from('body'), legs: from('legs'), tail: from('tail') };
    return [{ ...body, senses: a, special: b === 'cat' ? a : b }, { ...body, senses: b, special: a === 'cat' ? b : a }];
  });

export const nameOf = (genome: Genome): string => {
  const [head, body] = [species(genome.head).name, species(genome.body).name];
  return head === body ? head : `${head} ${body}`;
};

// What to call it: a secret has a name of its own.
export const titleOf = ({ genome, secret: hidden }: Creature): string => (hidden === null ? nameOf(genome) : secret(hidden).name);

const secretOf = (genome: Genome): SecretId | null => {
  const [a, b] = new Set(PARTS.map((part) => genome[part]));
  return a === undefined || b === undefined ? null : secretBetween(a, b);
};

export const born = (genome: Genome, kills = 0, mutations: MutationId[] = []): Creature => {
  const hidden = secretOf(genome);
  const xp = hidden !== null && 'quick study' in secret(hidden).perks ? Math.max(kills, RULES.prodigy) : kills;
  return { genome, mutations, meals: 0, secret: hidden, xp: { bite: xp, leg: xp, body: xp, call: xp, special: xp, guard: xp } };
};

// An enemy is trained like a player: one favorite attack at the area's level, everything else about half as far along.
const killsFor = (level: number): number => RULES.kills[level - 2] ?? 0;
export const trained = (dice: Dice, genome: Genome, level: number): Creature => {
  const beast = born(genome, killsFor(Math.ceil(level / 2)));
  beast.xp[pick(dice, ATTACKS)] = killsFor(level);
  return beast;
};

// The finished animal is as big as its body and legs, with the body counting twice.
const sizeOf = ({ body, legs }: Genome): number => (2 * species(body).size + species(legs).size) / 3;

// Resizing a part to fit costs it something. Shrinking takes strength, stretching takes finesse, and a head minds either.
const costOf = (genome: Genome, stat: Stat): number => {
  const shrunk = species(genome[SOURCE[stat]]).size - sizeOf(genome);
  const costs: Readonly<Record<Stat, number>> = {
    health: Math.max(0, shrunk), defense: Math.max(0, shrunk), attack: Math.abs(shrunk), speed: Math.max(0, -shrunk), dodge: Math.max(0, -shrunk), senses: 0,
  };
  return costs[stat] * RULES.resize;
};

const inherited = (genome: Genome, stat: Stat): number => Math.max(0.5, species(genome[SOURCE[stat]]).stats[stat] - costOf(genome, stat));

export const perk = ({ genome, mutations, secret: hidden }: Creature, name: keyof Perks): number => {
  const { special } = species(genome.special);
  const inborn = special.kind === 'trait' ? (special.perks[name] ?? 0) : 0;
  const paired = hidden === null ? 0 : (secret(hidden).perks[name] ?? 0);
  return mutations.reduce((sum, id) => sum + (mutation(id).perks?.[name] ?? 0), inborn + paired);
};

const BEST = 6;
const LEAST = 0.5;
const bestOf = (hidden: SecretId | null): readonly Stat[] => (hidden === null ? [] : secret(hidden).six ?? []);
const isPure = (genome: Genome): boolean => new Set(PARTS.map((part) => genome[part])).size === 1;

// A body can only carry so many points, senses aside. All the rest give up what is over: a big body mostly speed and dodge, a small one mostly strength.
const tilt = (stat: Stat, size: number): number => {
  if (stat === 'senses') return 0;
  const big = (size - 3) / 4;
  return stat === 'speed' || stat === 'dodge' ? 1 + big : 1 - big;
};
// Adds points where there is most room below a 5.
const fill = (stats: Record<Stat, number>, points: number): Readonly<Record<Stat, number>> => {
  const room = (stat: Stat): number => Math.max(0, RULES.fed - stats[stat]);
  const share = points / STATS.reduce((sum, stat) => sum + room(stat), 0);
  for (const stat of STATS) stats[stat] += share * room(stat);
  return stats;
};
const carried = (genome: Genome, hidden: SecretId | null): Readonly<Record<Stat, number>> => {
  const best = bestOf(hidden);
  const at = (stat: Stat): number => (best.includes(stat) ? BEST : inherited(genome, stat));
  const stats = { health: at('health'), attack: at('attack'), defense: at('defense'), speed: at('speed'), dodge: at('dodge'), senses: at('senses') };
  const total = STATS.reduce((sum, stat) => sum + stats[stat], 0);
  if (isPure(genome)) return stats;
  if (hidden !== null && total < RULES.floor) return fill(stats, RULES.floor - total);
  const over = total - RULES.cap[hidden === null ? 'cross' : 'special'];
  if (over <= 0) return stats;
  const room = (stat: Stat): number => (best.includes(stat) ? 0 : (stats[stat] - LEAST) * tilt(stat, sizeOf(genome)));
  const share = over / STATS.reduce((sum, stat) => sum + room(stat), 0);
  const lost = STATS.map((stat) => [stat, room(stat) * share] as const);
  for (const [stat, points] of lost) stats[stat] -= points;
  return stats;
};
export const statOf = (creature: Creature, stat: Stat): number => {
  const { genome, mutations, meals, secret: hidden } = creature;
  const fed = stat === 'health' || stat === 'attack' ? RULES.hog * meals * perk(creature, 'hogzilla') : 0;
  const grown = mutations.reduce((sum, id) => sum + (mutation(id).stats?.[stat] ?? 0), 0);
  const inborn = carried(genome, hidden)[stat];
  return inborn + grown + fed;
};

export const levelOf = ({ xp }: Creature, id: MoveId): number => 1 + RULES.kills.filter((kills) => kills <= xp[id]).length;

const basic = (creature: Creature, id: MoveId, kind: keyof typeof BASICS): FullMove =>
  complete({ ...BASICS[kind], name: LADDERS[kind][levelOf(creature, id) - 1] ?? kind });

export const moveOf = (creature: Creature, id: MoveId): FullMove | null => {
  const { genome } = creature;
  const { special } = species(genome.special);
  switch (id) {
    case 'bite': return basic(creature, id, 'bite');
    case 'leg': return basic(creature, id, species(genome.legs).legs);
    case 'body': return { ...basic(creature, id, 'body'), breach: perk(creature, 'batter') };
    case 'call': return complete(CALLS[species(genome.head).call]);
    case 'special': return special.kind === 'move' ? complete(special.move) : null;
    case 'guard': return complete(GUARD);
  }
};

export const movesOf = (creature: Creature): MoveId[] => MOVES.filter((id) => moveOf(creature, id) !== null);

export const inflicts = (creature: Creature, id: MoveId): Status[] =>
  [moveOf(creature, id)?.inflict, ...creature.mutations.map((each) => mutation(each).inflict?.[id])].filter((status) => status !== undefined);

// The charge a status needs on this move: some mutations are quicker about it.
export const ripeOf = (creature: Creature, id: MoveId, status: Status): number => {
  const early = creature.mutations.map((each) => mutation(each)).filter(({ inflict }) => inflict?.[id] === status).map(({ ripe }) => ripe ?? RULES.ripe[status]);
  return Math.min(...(moveOf(creature, id)?.inflict === status ? [RULES.ripe[status], ...early] : early));
};

// One mutation each for some of the parts that have not mutated yet.
export const drawMutations = (dice: Dice, { mutations }: Creature, count: number): MutationId[] => {
  const free = SLOTS.filter((part) => !mutations.some((id) => mutation(id).part === part));
  return sample(dice, free, count).flatMap((part) => sample(dice, MUTATION_IDS.filter((id) => mutation(id).part === part), 1));
};
// How big hogzilla has grown, on the screen as well as in its stats.
export const growthOf = (creature: Creature): number => (perk(creature, 'hogzilla') === 0 ? 1 : Math.min(9, 1 + creature.meals * 0.16));
