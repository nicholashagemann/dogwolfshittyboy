import { RULES } from '../rules/balance.ts';
import { inflicts, levelOf, moveOf, perk } from '../rules/creature.ts';
import type { Creature } from '../rules/creature.ts';
import type { FullMove, MoveId, Status } from '../rules/moves.ts';
import { species, STATS } from '../rules/species.ts';

// What a move does besides damage: a word for its card and a few more for when you point at it. Both come from the move's own numbers, so they cannot drift from the rules.
type Fact = { readonly short: string; readonly words: string; readonly status?: Status };
const HARMS: Readonly<Record<Status, string>> = { bleed: 'bleeds', poison: 'poisons', stun: 'stuns', blind: 'blinds', fear: 'frightens', rage: 'enrages' };

// In the order they matter: only the first fits on a card.
const KNOBS: readonly { readonly short: string; readonly when: (move: FullMove) => boolean; readonly words: (move: FullMove) => string }[] = [
  { short: 'goes first', when: ({ haste }) => haste === 1, words: () => 'goes first' },
  { short: 'goes last', when: ({ haste }) => haste < 0, words: () => 'goes last' },
  { short: "can't be hit", when: ({ stance }) => stance === 'hidden', words: () => 'nothing can hit you this turn' },
  { short: 'guards too', when: ({ stance }) => stance === 'covered', words: () => 'guards too' },
  { short: 'breaks guard', when: ({ breach }) => breach > 0, words: () => 'ignores guard' },
  { short: 'never misses', when: ({ sure }) => sure > 0, words: () => 'never misses' },
  { short: 'hurts legs', when: ({ splash }) => splash !== undefined, words: ({ splash = '' }) => `also hurts the ${splash}` },
  { short: 'pierces', when: ({ raw }) => raw > 0, words: ({ raw }) => (raw < 1 ? 'cuts through defense' : 'ignores defense') },
  { short: 'breaks parts', when: ({ maim }) => maim > 0, words: () => 'breaks parts' },
  { short: 'tears wounds', when: ({ opening }) => opening > 0, words: () => 'worse on a hurt part' },
  { short: 'finishes', when: ({ finish }) => finish > 0, words: () => 'harder on a weak enemy' },
  { short: 'best healthy', when: ({ healthy }) => healthy > 0, words: () => 'stronger while healthy' },
  { short: 'best full', when: ({ surge }) => surge > 0, words: () => 'monstrous at full charge' },
  { short: 'drains', when: ({ drain }) => drain > 0, words: ({ drain }) => `its moves lose ${drain} charge` },
];

const signed = (value: number): string => (value > 0 ? `+${value}` : String(value));
const shifts = ({ sap, lift }: FullMove, times: number): Fact[] =>
  ([[sap, 'its'], [lift, 'your']] as const).flatMap(([by, whose]) =>
    STATS.flatMap((stat) => (by[stat] === undefined ? [] : [{ short: `${by[stat] < 0 ? '-' : '+'} ${stat}`, words: `${whose} ${stat} ${signed(by[stat] * times)}` }])));

const factsOf = (creature: Creature, id: MoveId): Fact[] => {
  const move = moveOf(creature, id);
  if (move === null || id === 'guard') return [];
  return [
    ...inflicts(creature, id).map((status) => ({ short: HARMS[status], status, words: `${HARMS[status]} at ${RULES.ripe[status]} charge` })),
    ...(move.self === undefined ? [] : [{ short: HARMS[move.self], words: `then you ${move.self}` }]),
    ...KNOBS.filter(({ when }) => when(move)).map(({ short, words }) => ({ short, words: words(move) })),
    ...shifts(move, id === 'call' ? 1 + perk(creature, 'loudmouth') : 1),
  ];
};

const CALLED: Readonly<Record<string, string>> = { howl: 'your blows get stronger', growl: 'its blows get weaker', glare: 'it gets slower and easier to hit', roar: 'it takes more damage' };
const plainly = (creature: Creature, id: MoveId, facts: readonly Fact[]): string => {
  const { special } = species(creature.genome.special);
  const [first] = inflicts(creature, id);
  if (id === 'special') return special.text + (first === undefined ? '' : ` (needs ${RULES.ripe[first]} charge)`);
  if (id === 'guard') return 'goes first, stops attacks of its charge or less, halves the rest';
  const call = id === 'call' ? CALLED[moveOf(creature, id)?.name ?? ''] : undefined;
  const said = [...facts.map(({ words }) => words).slice(0, 3), ...(call === undefined ? [] : [call])];
  return said.length === 0 ? 'your hardest basic hit' : said.join(', ');
};

// A level only makes a blow harder, so a move that never strikes has none.
export const levelShown = (creature: Creature, id: MoveId): number => ((moveOf(creature, id)?.power ?? 0) > 0 ? levelOf(creature, id) : 0);
const ROOM = 84; // letters on one line
const nextLevel = (creature: Creature, id: MoveId): string => {
  const level = levelShown(creature, id);
  const goal = RULES.kills[level - 1];
  return level === 0 || goal === undefined ? '' : `, ${goal - creature.xp[id]} more kill${goal - creature.xp[id] === 1 ? '' : 's'} to level ${level + 1}`;
};
export const hintFor = (creature: Creature, id: MoveId): string => {
  const words = plainly(creature, id, factsOf(creature, id));
  const next = nextLevel(creature, id);
  return words.length + next.length > ROOM ? words : words + next;
};

// The card has room for damage and one effect. A call has no damage, so the number it changes stands there instead.
export type Effect = { readonly word: string; readonly status: Status | null; readonly needs: number }; // needs: the charge at which it takes hold
export const say = (word: string): Effect => ({ word, status: null, needs: 0 });
export const effectOf = (creature: Creature, id: MoveId): Effect => {
  const facts = factsOf(creature, id);
  const [first] = facts;
  if (first === undefined) return { word: '', status: null, needs: 0 };
  const pushed = id === 'call' && first.status !== undefined ? `, ${facts[1]?.short ?? ''}` : '';
  return { word: first.short + pushed, status: first.status ?? null, needs: first.status === undefined ? 0 : RULES.ripe[first.status] };
};
