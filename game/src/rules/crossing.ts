import { RULES } from './balance.ts';
import { PARTS } from './moves.ts';
import type { Part } from './moves.ts';
import { secret, secretBetween } from './secrets.ts';
import type { SecretId } from './secrets.ts';
import { species, STATS } from './species.ts';
import type { SpeciesId, Stat } from './species.ts';

// An animal is which species each piece came from. A purebred is one species six times. A cross has the senses of its head: they are only written down.
export type Genome = Readonly<Record<Part | 'senses' | 'special', SpeciesId>>;
export type Parents = readonly [SpeciesId, SpeciesId];
export type Mix = Readonly<Record<Part, SpeciesId>>; // who gives each part
export type Line = Readonly<Record<Stat, number>>;

export const purebred = (id: SpeciesId): Genome => ({ head: id, body: id, legs: id, tail: id, senses: id, special: id });
export const isPure = (mix: Mix): boolean => PARTS.every((part) => mix[part] === mix.head);

// ---------- the parts ----------
// The parts the first parent gives: two of them, then one, then three. Fourteen ways, as each parent gives at least one.
const PAIRS: readonly (readonly Part[])[] = PARTS.flatMap((a, i) => PARTS.slice(i + 1).map((b) => [a, b]));
const GIVEN: readonly (readonly Part[])[] = [...PAIRS, ...PARTS.map((part) => [part]), ...PARTS.map((part) => PARTS.filter((each) => each !== part))];
export const mixesOf = ([a, b]: Parents): Mix[] => GIVEN.map((given) => {
  const from = (part: Part): SpeciesId => (given.includes(part) ? a : b);
  return { head: from('head'), body: from('body'), legs: from('legs'), tail: from('tail') };
});

// ---------- the ability ----------
// An ability that is a move needs the part it is made with: no giant claws on a zebra's legs. A trait can come from either parent.
const needOf = (id: SpeciesId): Part | null => {
  const { special } = species(id);
  return special.kind === 'move' ? special.move.part : null;
};
export const canUse = (mix: Mix, id: SpeciesId): boolean => {
  const part = needOf(id);
  return part === null || mix[part] === id;
};
const isPassedOn = (id: SpeciesId): boolean => id !== 'cat'; // nine lives are for a pure cat only

// What each parent has to offer. needs: the part it would have to give, or null if it never passes its ability on. A special cross has an ability of its own, so nothing is missing there.
export type Offer = { readonly from: SpeciesId; readonly usable: true } | { readonly from: SpeciesId; readonly usable: false; readonly needs: Part | null };
const offerOf = (parents: Parents, mix: Mix, from: SpeciesId): Offer => {
  if (!isPassedOn(from)) return { from, usable: false, needs: null };
  return secretBetween(...parents) !== null || canUse(mix, from) ? { from, usable: true } : { from, usable: false, needs: needOf(from) };
};
export const abilitiesOf = (parents: Parents, mix: Mix): readonly [Offer, Offer] => [offerOf(parents, mix, parents[0]), offerOf(parents, mix, parents[1])];

// The cross with these parts and this ability, or null when one parent gives everything. A special cross is the same whichever ability is asked for.
// Every cross is made here, with its pieces in the order `purebred` has them: a save finds a pick again by its text.
export const crossOf = (parents: Parents, mix: Mix, ability: SpeciesId): Genome | null => {
  if (isPure(mix)) return null;
  const hidden = secretBetween(...parents);
  const special = hidden === null ? ability : secret(hidden).pair.find(isPassedOn) ?? ability;
  return { head: mix.head, body: mix.body, legs: mix.legs, tail: mix.tail, senses: mix.head, special };
};
// Every cross that is allowed: each mix with each ability it can use, and a special cross once for each mix.
export const builds = (a: SpeciesId, b: SpeciesId): Genome[] => mixesOf([a, b]).flatMap((mix) => {
  const usable = abilitiesOf([a, b], mix).filter((offer) => offer.usable);
  return (secretBetween(a, b) === null ? usable : usable.slice(0, 1)).flatMap(({ from }) => crossOf([a, b], mix, from) ?? []);
});

// ---------- the stats ----------
export const SOURCE: Readonly<Record<Stat, Part>> = { health: 'body', attack: 'head', defense: 'body', speed: 'legs', dodge: 'tail', senses: 'head' };
const carriedBy = (part: Part): readonly Stat[] => STATS.filter((stat) => SOURCE[stat] === part);
export const CARRIES: Readonly<Record<Part, readonly Stat[]>> = { head: carriedBy('head'), body: carriedBy('body'), legs: carriedBy('legs'), tail: carriedBy('tail') };

const lineFrom = (of: (stat: Stat) => number): Line => ({ health: of('health'), attack: of('attack'), defense: of('defense'), speed: of('speed'), dodge: of('dodge'), senses: of('senses') });
const totalOf = (line: Line): number => STATS.reduce((sum, stat) => sum + line[stat], 0);

// A cross can only hold so many points. What is over comes off its highest stat, one point at a time. When some are equally high, the one that comes first on the card loses it.
const capped = (before: Line): Line => {
  const line = { ...before };
  for (let over = totalOf(before) - RULES.cap; over > 0; over--) line[STATS.reduce((most, stat) => (line[stat] > line[most] ? stat : most))] -= 1;
  return line;
};

export const secretOf = (mix: Mix): SecretId | null => {
  const [a, b] = new Set(PARTS.map((part) => mix[part]));
  return a === undefined || b === undefined ? null : secretBetween(a, b);
};
// The stats an animal is born with, what they were before the cap, and what it lost to it. A special cross is always the same animal, whichever parts it got.
export const lineOf = (genome: Genome, hidden: SecretId | null = secretOf(genome)): { readonly line: Line; readonly before: Line; readonly lost: Partial<Record<Stat, number>> } => {
  const before = lineFrom((stat) => (hidden === null ? species(genome[SOURCE[stat]]).stats[stat] : Number(secret(hidden).line[STATS.indexOf(stat)])));
  const line = hidden === null && !isPure(genome) ? capped(before) : before;
  const lost: Partial<Record<Stat, number>> = {};
  for (const stat of STATS) if (line[stat] < before[stat]) lost[stat] = before[stat] - line[stat];
  return { line, before, lost };
};
