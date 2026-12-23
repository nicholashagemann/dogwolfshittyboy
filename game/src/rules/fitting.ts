import { RULES } from './balance.ts';
import { drawMutations, inflicts, perk, statOf } from './creature.ts';
import type { Creature } from './creature.ts';
import { MOVES, mutation } from './moves.ts';
import type { MutationId, Status } from './moves.ts';
import { pick } from './rng.ts';
import type { Dice } from './rng.ts';
import type { AreaId, Stat } from './species.ts';

// A mutant boss grows what suits its build. Each theme is a chain: its first mutation is strong by itself, and the next ones make the most of it.
type Theme = { readonly suits: (boss: Creature) => boolean; readonly chain: readonly (readonly MutationId[])[] };
const sum = (boss: Creature, ...stats: Stat[]): number => stats.reduce((all, stat) => all + statOf(boss, stat), 0);
const THEMES: Readonly<Record<string, Theme>> = {
  // it makes you bleed, and what bleeds cannot dodge it
  tracker: { suits: (boss) => sum(boss, 'attack') >= 4, chain: [['hound'], ['saw'], ['tendons', 'plates'], ['skin', 'trigger', 'ragdoll']] },
  // it moves before you do
  sprinter: { suits: (boss) => sum(boss, 'speed') >= 3, chain: [['tendons', 'echo'], ['club', 'third'], ['trigger', 'skin'], ['spines']] },
  // it can wait, and you cannot
  wall: { suits: (boss) => sum(boss, 'health', 'defense') >= 8, chain: [['plates'], ['venom', 'dread', 'shock'], ['echo'], ['ragdoll', 'skin']] },
  // hitting it hurts, and hurting it makes it angry
  thorn: { suits: (boss) => sum(boss, 'health') >= 5, chain: [['spines'], ['adrenal', 'venom'], ['third'], ['skin', 'trigger']] },
  // hard to hit
  ghost: { suits: (boss) => sum(boss, 'dodge') >= 3, chain: [['whip', 'spines'], ['venom', 'adrenal'], ['echo', 'third'], ['tendons']] },
  // it sees everything and hits where it hurts
  marksman: { suits: (boss) => sum(boss, 'senses') >= 4, chain: [['third'], ['adrenal', 'shock'], ['plates', 'spines'], ['skin', 'trigger']] },
};

// ---------- what would be unfair ----------
const DENIALS: ReadonlySet<Status> = new Set(['stun', 'blind', 'fear']); // what takes away your turn, your aim or your charge
const statusesOf = (boss: Creature): Status[] => MOVES.flatMap((id) => inflicts(boss, id)); // its signature move's too
const brings = (id: MutationId): Status[] => Object.values(mutation(id).inflict ?? {});
const lifts = (id: MutationId, stat: Stat): boolean => (mutation(id).stats?.[stat] ?? 0) > 0;
const isSlip = (id: MutationId): boolean => mutation(id).part === 'reflexes';

// Nothing a boss grows lifts its speed or dodge past what you could still answer.
const isWithinReach = (grown: Creature, id: MutationId): boolean => {
  const { most, slips } = RULES.fitting;
  const dodge = statOf(grown, 'dodge');
  return !(lifts(id, 'dodge') && dodge > most) && !(lifts(id, 'speed') && statOf(grown, 'speed') > most) && !(isSlip(id) && dodge > slips);
};
// It never adds a second one of stun, blindness and fear, nor brings one together with being hard to hit.
const isBearable = (grown: Creature, id: MutationId): boolean => {
  const denying = statusesOf(grown).filter((status) => DENIALS.has(status)).length;
  const isNew = brings(id).some((status) => DENIALS.has(status));
  const isSlippery = denying > 0 && statOf(grown, 'dodge') > RULES.fitting.denies;
  return !(isNew && denying > 1) && !(isSlippery && (isNew || lifts(id, 'dodge')));
};
const isFair = (boss: Creature, id: MutationId): boolean => {
  const grown = { ...boss, mutations: [...boss.mutations, id] };
  const isTwice = boss.mutations.some((had) => brings(had).some((status) => brings(id).includes(status)));
  const isTooShort = brings(id).includes('poison') && sum(boss, 'health', 'defense') < RULES.fitting.long; // poison needs a long fight
  const isTaken = boss.mutations.some((had) => mutation(had).part === mutation(id).part);
  return !isTaken && isWithinReach(grown, id) && isBearable(grown, id) && !isTwice && !isTooShort;
};

// ---------- a whole build ----------
const grow = (dice: Dice, boss: Creature, { chain }: Theme, count: number): MutationId[] => {
  const have = [...boss.mutations];
  for (const options of chain) {
    const open = have.length < count ? options.filter((id) => isFair({ ...boss, mutations: have }, id)) : [];
    if (open.length > 0) have.push(pick(dice, open));
  }
  return have;
};
// As many as asked for, and no bloodhound with nothing to track.
const isSound = (boss: Creature, mutations: readonly MutationId[], count: number): boolean => {
  const grown = { ...boss, mutations: [...mutations] };
  return mutations.length === count && (perk(grown, 'trail') === 0 || statusesOf(grown).includes('bleed'));
};

// The very last bosses have abilities of their own, so theirs are written out.
const LAST: Readonly<Record<AreaId, readonly (readonly MutationId[])[]>> = {
  woods: [['plates', 'venom', 'echo', 'skin'], ['spines', 'adrenal', 'third', 'trigger'], ['tendons', 'third', 'skin', 'spines']],
  mountains: [['hound', 'plates', 'adrenal', 'club'], ['third', 'spines', 'adrenal', 'dread']],
  jungle: [['spines', 'venom', 'third', 'skin'], ['hound', 'saw', 'tendons', 'ragdoll'], ['plates', 'dread', 'echo', 'ragdoll']],
  savanna: [['tendons', 'club', 'third', 'skin'], ['hound', 'saw', 'plates', 'trigger']],
  tundra: [['spines', 'venom', 'echo', 'ragdoll'], ['hound', 'saw', 'plates', 'skin']],
  delta: [['plates', 'dread', 'echo', 'ragdoll'], ['hound', 'saw', 'tendons', 'skin'], ['third', 'adrenal', 'spines', 'trigger']],
};
export const lastFitting = (dice: Dice, id: AreaId): MutationId[] => [...pick(dice, LAST[id])];

// All its mutations: the ones it has already, and more that suit it until there are `count`.
export const fittingFor = (dice: Dice, boss: Creature, count: number): MutationId[] => {
  if (count <= boss.mutations.length) return [...boss.mutations];
  const fitting = Object.values(THEMES).filter(({ suits }) => suits(boss)).map((theme) => grow(dice, boss, theme, count)).filter((some) => isSound(boss, some, count));
  return fitting.length > 0 ? pick(dice, fitting) : [...boss.mutations, ...drawMutations(dice, boss, count - boss.mutations.length)];
};
