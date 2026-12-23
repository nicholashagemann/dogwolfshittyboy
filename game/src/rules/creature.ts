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
export type Creature = { readonly genome: Genome; readonly xp: Record<MoveId, number>; readonly mutations: MutationId[]; readonly secret: SecretId | null; meals: number; readonly signature?: true }; // signature: a boss, which keeps its extinct parent's move even as a special cross

export const ATTACKS = ['bite', 'leg', 'body'] as const;
export const SOURCE: Readonly<Record<Stat, Part | 'senses'>> = { health: 'body', attack: 'head', defense: 'body', speed: 'legs', dodge: 'tail', senses: 'senses' };

export const purebred = (id: SpeciesId): Genome => ({ head: id, body: id, legs: id, tail: id, senses: id, special: id });

const SPLITS: readonly (readonly Part[])[] = PARTS.flatMap((a, i) => PARTS.slice(i + 1).map((b) => [a, b]));

// An ability that is a move needs the part it is made with: no giant claws on a zebra's legs. A trait can come from either parent.
export const canUse = (genome: Pick<Genome, Part>, id: SpeciesId): boolean => {
  const { special } = species(id);
  return special.kind === 'trait' || genome[special.move.part] === id;
};
// Two parts from each parent, then one gives its senses and the other its ability: twelve ways a pair. Nine lives are for a pure cat only, so a cat never gives its ability.
export const ways = (a: SpeciesId, b: SpeciesId): Genome[] =>
  SPLITS.flatMap((mine) => {
    const from = (part: Part): SpeciesId => (mine.includes(part) ? a : b);
    const body = { head: from('head'), body: from('body'), legs: from('legs'), tail: from('tail') };
    return [{ ...body, senses: a, special: b === 'cat' ? a : b }, { ...body, senses: b, special: a === 'cat' ? b : a }];
  });
// The ways that are allowed. A special cross can have them all, as it has an ability of its own.
export const builds = (a: SpeciesId, b: SpeciesId): Genome[] => ways(a, b).filter((genome) => secretBetween(a, b) !== null || canUse(genome, genome.special));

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
  return { genome, mutations, meals: 0, secret: secretOf(genome), xp: { bite: kills, leg: kills, body: kills, call: kills, special: kills, guard: kills } };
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
  const own = special.kind === 'trait' ? special.perks : {};
  const inborn = (hidden === null ? own : secret(hidden).perks)[name] ?? 0; // an animal has one ability: a special cross its own
  return mutations.reduce((sum, id) => sum + (mutation(id).perks?.[name] ?? 0), inborn);
};

const LEAST = 0.5;
export const isPure = (genome: Genome): boolean => new Set(PARTS.map((part) => genome[part])).size === 1;

// A body can only carry so many points, senses aside. All the rest give up what is over: a big body mostly speed and dodge, a small one mostly strength.
const tilt = (stat: Stat, size: number): number => {
  if (stat === 'senses') return 0;
  const big = (size - 3) / 4;
  return stat === 'speed' || stat === 'dodge' ? 1 + big : 1 - big;
};
// A special cross is always the same animal, whichever parts it got.
const lineOf = (hidden: SecretId): Readonly<Record<Stat, number>> => {
  const at = (i: number): number => Number(secret(hidden).line[i]);
  return { health: at(0), attack: at(1), defense: at(2), speed: at(3), dodge: at(4), senses: at(5) };
};
const carried = (genome: Genome, hidden: SecretId | null): Readonly<Record<Stat, number>> => {
  if (hidden !== null) return lineOf(hidden);
  const at = (stat: Stat): number => inherited(genome, stat);
  const stats = { health: at('health'), attack: at('attack'), defense: at('defense'), speed: at('speed'), dodge: at('dodge'), senses: at('senses') };
  const over = STATS.reduce((sum, stat) => sum + stats[stat], 0) - RULES.cap;
  if (isPure(genome) || over <= 0) return stats;
  const room = (stat: Stat): number => (stats[stat] - LEAST) * tilt(stat, sizeOf(genome));
  const share = over / STATS.reduce((sum, stat) => sum + room(stat), 0);
  const lost = STATS.map((stat) => [stat, room(stat) * share] as const);
  for (const [stat, points] of lost) stats[stat] -= points;
  return stats;
};
export const statOf = (creature: Creature, stat: Stat): number => {
  const { genome, mutations, meals, secret: hidden } = creature;
  const feasts = { health: Math.ceil(meals / 2), attack: Math.floor(meals / 2), defense: 0, speed: 0, dodge: 0, senses: 0 }; // they feed one, then the other
  const fed = RULES.hog * feasts[stat] * perk(creature, 'hogzilla');
  const grown = mutations.reduce((sum, id) => sum + (mutation(id).stats?.[stat] ?? 0), 0);
  const inborn = carried(genome, hidden)[stat];
  return inborn + grown + fed;
};

// The kills it takes to reach each level from the second on.
export const goalsOf = (creature: Creature): readonly number[] => (perk(creature, 'quick study') > 0 ? [...RULES.kills, RULES.seventh] : RULES.kills);
export const levelOf = (creature: Creature, id: MoveId): number => 1 + goalsOf(creature).filter((kills) => kills <= creature.xp[id]).length;

const basic = (creature: Creature, id: MoveId, kind: keyof typeof BASICS): FullMove =>
  complete({ ...BASICS[kind], name: LADDERS[kind][levelOf(creature, id) - 1] ?? kind });

const slam = (creature: Creature): FullMove => {
  const plain = basic(creature, 'body', 'body');
  return perk(creature, 'batter') > 0 ? { ...plain, name: 'body slam', breach: 1 } : plain;
};

export const moveOf = (creature: Creature, id: MoveId): FullMove | null => {
  const { genome } = creature;
  const { special } = species(genome.special);
  switch (id) {
    case 'bite': return basic(creature, id, 'bite');
    case 'leg': return basic(creature, id, species(genome.legs).legs);
    case 'body': return slam(creature);
    case 'call': return complete(CALLS[species(genome.head).call]);
    case 'special': return special.kind === 'move' && (creature.secret === null || creature.signature === true) ? complete(special.move) : null;
    case 'guard': return complete(GUARD);
  }
};

// The move as it is at this charge: a signature move has something extra when it is full.
export const moveAt = ({ creature, charge }: { readonly creature: Creature; readonly charge: Readonly<Record<MoveId, number>> }, id: MoveId): FullMove | null => {
  const move = moveOf(creature, id);
  return move?.peak === undefined || charge[id] < RULES.full ? move : { ...move, ...move.peak };
};

export const movesOf = (creature: Creature): MoveId[] => MOVES.filter((id) => moveOf(creature, id) !== null);

export const inflicts = (creature: Creature, id: MoveId): Status[] =>
  [moveOf(creature, id)?.inflict, ...creature.mutations.map((each) => mutation(each).inflict?.[id])].filter((status) => status !== undefined);

// The charge a status needs on this move: some mutations are quicker about it.
export const ripeOf = (creature: Creature, id: MoveId, status: Status): number => {
  const early = creature.mutations.map((each) => mutation(each)).filter(({ inflict }) => inflict?.[id] === status).map(({ ripe }) => ripe ?? RULES.ripe[status]);
  const move = moveOf(creature, id);
  return Math.min(...(move?.inflict === status ? [move.ripe ?? RULES.ripe[status], ...early] : early));
};

// One mutation each for some of the parts that have not mutated yet.
export const drawMutations = (dice: Dice, { mutations }: Creature, count: number): MutationId[] => {
  const free = SLOTS.filter((part) => !mutations.some((id) => mutation(id).part === part));
  return sample(dice, free, count).flatMap((part) => sample(dice, MUTATION_IDS.filter((id) => mutation(id).part === part), 1));
};
// How big hogzilla has grown, on the screen as well as in its stats.
export const growthOf = (creature: Creature): number => (perk(creature, 'hogzilla') === 0 ? 1 : Math.min(9, 1 + creature.meals * 0.16));
