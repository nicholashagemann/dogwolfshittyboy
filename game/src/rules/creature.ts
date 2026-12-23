import { RULES } from './balance.ts';
import { lineOf, secretOf } from './crossing.ts';
import type { Genome, Line } from './crossing.ts';
import { BASICS, CALLS, complete, GUARD, LADDERS, MOVES, mutation, MUTATION_IDS, SLOTS } from './moves.ts';
import type { FullMove, MoveId, MutationId, Perks, Status } from './moves.ts';
import type { Dice } from './rng.ts';
import { pick, sample } from './rng.ts';
import { secret } from './secrets.ts';
import type { SecretId } from './secrets.ts';
import { species } from './species.ts';
import type { SpeciesId, Stat } from './species.ts';

export { builds, canUse, isPure, purebred, SOURCE } from './crossing.ts';
export type { Genome } from './crossing.ts';
export type Creature = { readonly genome: Genome; readonly xp: Record<MoveId, number>; readonly mutations: MutationId[]; readonly secret: SecretId | null; meals: number; readonly signature?: true }; // signature: a boss, which keeps its extinct parent's move even as a special cross

export const ATTACKS = ['bite', 'leg', 'body'] as const;

const nameOf = (genome: Genome): string => {
  const [head, body] = [species(genome.head).name, species(genome.body).name];
  return head === body ? head : `${head} ${body}`;
};

// What to call it: a secret has a name of its own.
export const titleOf = ({ genome, secret: hidden }: Creature): string => (hidden === null ? nameOf(genome) : secret(hidden).name);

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

// The same animal met again later: as far along as an enemy is by then, with the same favorite attack.
export const retrained = (beast: Creature, level: number): Creature => {
  const known = ATTACKS.map((id) => beast.xp[id]);
  const favorite = ATTACKS[known.indexOf(Math.max(...known))] ?? 'bite';
  const older = born(beast.genome, killsFor(Math.ceil(level / 2)));
  older.xp[favorite] = killsFor(level);
  return { ...older, mutations: [...beast.mutations] };
};

export const perk = ({ genome, mutations, secret: hidden }: Creature, name: keyof Perks): number => {
  const { special } = species(genome.special);
  const own = special.kind === 'trait' ? special.perks : {};
  const inborn = (hidden === null ? own : secret(hidden).perks)[name] ?? 0; // an animal has one ability: a special cross its own
  return mutations.reduce((sum, id) => sum + (mutation(id).perks?.[name] ?? 0), inborn);
};

// Worked out once for each animal: an enemy that thinks ahead asks for its stats thousands of times.
const KNOWN = new WeakMap<Genome, Line>();
const SPECIAL = new Map<SecretId, Line>();
const bornWith = (genome: Genome, hidden: SecretId | null): Line => {
  const line = (hidden === null ? KNOWN.get(genome) : SPECIAL.get(hidden)) ?? lineOf(genome, hidden).line;
  if (hidden === null) KNOWN.set(genome, line);
  else SPECIAL.set(hidden, line);
  return line;
};
export const statOf = (creature: Creature, stat: Stat): number => {
  const { genome, mutations, meals, secret: hidden } = creature;
  const feasts = { health: Math.ceil(meals / 2), attack: Math.floor(meals / 2), defense: 0, speed: 0, dodge: 0, senses: 0 }; // they feed one, then the other
  const fed = RULES.hog * feasts[stat] * perk(creature, 'hogzilla');
  const grown = mutations.reduce((sum, id) => sum + (mutation(id).stats?.[stat] ?? 0), 0);
  return bornWith(genome, hidden)[stat] + grown + fed;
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

// Whose legs it stands on.
export const legsOf = ({ genome, secret: hidden }: Pick<Creature, 'genome' | 'secret'>): { readonly front: SpeciesId; readonly hind: SpeciesId } =>
  (hidden === null ? undefined : secret(hidden).legs) ?? { front: genome.legs, hind: genome.legs };
export const moveOf = (creature: Creature, id: MoveId): FullMove | null => {
  const { genome } = creature;
  const { special } = species(genome.special);
  switch (id) {
    case 'bite': return basic(creature, id, 'bite');
    case 'leg': return basic(creature, id, species(legsOf(creature).front).legs);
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
