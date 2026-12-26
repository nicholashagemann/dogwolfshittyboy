import { oddsOf } from '../rules/aim.ts';
import { RULES } from '../rules/balance.ts';
import { goalsOf, inflicts, levelOf, moveOf, perk, ripeOf } from '../rules/creature.ts';
import type { Creature } from '../rules/creature.ts';
import type { Fight, Fighter, Plan } from '../rules/fight.ts';
import { injury, powerOf, rangeOf } from '../rules/force.ts';
import type { FullMove, MoveId, Part, Status } from '../rules/moves.ts';
import { species, STATS } from '../rules/species.ts';
import { shift } from '../rules/wounds.ts';
import { pointsLost } from './points.ts';
import { pushed, signed } from './tags.ts';

// What a move does besides damage: a word for its card and a few more for when you point at it. Both come from the move's own numbers, so they cannot drift from the rules.
type Fact = { readonly short: string; readonly words: string; readonly status?: Status; readonly needs?: number }; // needs: the charge it takes, if it is no status
const HARMS: Readonly<Record<Status, string>> = { bleed: 'bleeds', poison: 'poisons', stun: 'stuns', blind: 'blinds', fear: 'frightens', rage: 'enrages' };

// In the order they matter.
const KNOBS: readonly { readonly short: string; readonly when: (move: FullMove) => boolean; readonly words: (move: FullMove) => string }[] = [
  { short: 'goes first', when: ({ haste }) => haste === 1, words: () => 'goes first' },
  { short: 'goes last', when: ({ haste }) => haste < 0, words: () => 'goes last' },
  { short: "can't be hit", when: ({ stance }) => stance === 'hidden', words: () => 'nothing can hit you this turn' },
  { short: 'guards too', when: ({ stance }) => stance === 'covered' || stance === 'rolled', words: () => 'guards too' },
  { short: 'hits body', when: ({ wide }) => wide > 0, words: () => 'always hits the body' },
  { short: 'breaks guard', when: ({ breach }) => breach > 0, words: () => 'ignores guard' },
  { short: 'ignores dodge', when: ({ sure }) => sure > 0, words: () => 'ignores dodge' },
  { short: 'hurts legs', when: ({ splash }) => splash !== undefined, words: ({ splash = '' }) => `also hurts the ${splash}` },
  { short: 'pierces', when: ({ raw }) => raw > 0, words: ({ raw }) => (raw < 1 ? 'cuts through defense' : 'ignores defense') },
  { short: 'breaks parts', when: ({ maim }) => maim > 0, words: () => 'breaks parts' },
  { short: 'tears wounds', when: ({ opening }) => opening > 0, words: () => 'worse on a hurt part' },
  { short: 'finishes', when: ({ finish }) => finish > 0, words: () => 'harder on a weak enemy' },
  { short: 'finishes', when: ({ easy }) => easy > 0, words: () => 'harder on an enemy below half health' },
  { short: 'best healthy', when: ({ healthy }) => healthy > 0, words: () => 'stronger while healthy' },
  { short: 'heals you', when: ({ feeds }) => feeds > 0, words: () => 'heals you by a small part of the damage' },
  { short: 'drains', when: ({ drain }) => drain > 0, words: ({ drain }) => `its moves lose ${drain} charge` },
];

type Duel = Pick<Fight, 'you' | 'foe'>;
// How far it would move each number now: less near the limit, and nothing at it.
const shifts = ({ you, foe }: Duel, { sap, lift }: FullMove, times: number): Fact[] =>
  ([[foe, sap, 'its'], [you, lift, 'your']] as const).flatMap(([who, by, whose]) => {
    const after = structuredClone(who);
    shift(after, by, times);
    return STATS.filter((stat) => by[stat] !== undefined).map((stat) => {
      const moved = after.mods[stat] - who.mods[stat];
      return { short: pushed(moved, stat), words: `${whose} ${stat} ${moved === 0 ? `can't go ${(by[stat] ?? 0) < 0 ? 'lower' : 'higher'}` : signed(moved)}` };
    });
  });

// What a signature move does at full charge only.
const atItsPeak = (move: FullMove): Fact[] => {
  const full: FullMove = { ...move, ...move.peak };
  const harder = full.power > move.power ? [{ short: 'stronger', words: 'hits harder at full charge', needs: RULES.full }] : [];
  return [...harder, ...KNOBS.filter(({ when }) => when(full) && !when(move)).map(({ short, words }) => ({ short, words: `${words(full)} at full charge`, needs: RULES.full }))];
};
const factsOf = (duel: Duel, id: MoveId): Fact[] => {
  const { creature } = duel.you;
  const move = moveOf(creature, id);
  if (move === null || id === 'guard') return [];
  return [
    ...inflicts(creature, id).map((status) => ({ short: HARMS[status], status, words: `${HARMS[status]} at ${ripeOf(creature, id, status)} charge` })),
    ...(move.self === undefined ? [] : [{ short: `you ${move.self}`, words: `then you ${move.self}` }]),
    ...atItsPeak(move), ...KNOBS.filter(({ when }) => when(move)).map(({ short, words }) => ({ short, words: words(move) })),
    ...shifts(duel, move, id === 'call' ? 1 + perk(creature, 'loudmouth') : 1),
  ];
};

const CALLED: Readonly<Record<string, string>> = { howl: 'your blows get stronger', growl: 'its blows get weaker', glare: 'it gets slower and easier to hit', roar: 'it takes more damage' };
// What an animal's own ability does, with the charge it takes if its words do not say so.
export const abilityWords = (creature: Creature): string => {
  const { text } = species(creature.genome.special).special;
  const [first] = inflicts(creature, 'special');
  return text + (first === undefined || text.includes('full charge') ? '' : ` (needs ${ripeOf(creature, 'special', first)} charge)`);
};
const plainly = (creature: Creature, id: MoveId, facts: readonly Fact[]): string => {
  if (id === 'special') return abilityWords(creature);
  if (id === 'guard') return 'goes first. Stops an attack with no more charge than this and gives 1 focus. A stronger attack does half its damage';
  const call = id === 'call' ? CALLED[moveOf(creature, id)?.name ?? ''] : undefined;
  const said = [...facts.map(({ words }) => words).slice(0, 3), ...(call === undefined ? [] : [call])];
  return said.length === 0 ? 'your hardest basic hit' : said.join(', ');
};

// A level only makes a blow harder, so a move that never strikes has none.
export const levelShown = (creature: Creature, id: MoveId): number => ((moveOf(creature, id)?.power ?? 0) > 0 ? levelOf(creature, id) : 0);
// The real chances of this blow, from the same rules that roll the dice. A call always works, so it has none.
const percent = (chance: number): string => `${Math.round(chance * 100)}%`;
export const oddsIn = (fight: Fight, plan: Plan): string => {
  const odds = oddsOf(fight, 'you', plan);
  if (odds === null) return '';
  const { hit, critical } = odds;
  return `${hit === 1 ? "can't be dodged" : `${percent(hit)} to hit`}, ${critical < 0.005 ? '' : `${percent(critical)} critical, `}`;
};
// What it takes from this enemy, aimed there, if it lands: from the least to the most, counted like the number that comes up.
export const damageIn = (fight: Fight, plan: Plan): string => {
  const range = rangeOf(fight, plan);
  if (range === null) return '';
  const [least, most] = [pointsLost(fight.foe.hp, range.least), pointsLost(fight.foe.hp, range.most)];
  return `${least === most ? least : `${least}-${most}`} damage, `;
};
export const hintFor = (duel: Duel, id: MoveId): string => plainly(duel.you.creature, id, factsOf(duel, id));

// Kills with this move since its last level, and how many the next one takes. None at the top.
export const killsFor = (creature: Creature, id: MoveId): readonly [made: number, all: number] => {
  const level = levelShown(creature, id);
  const goals = goalsOf(creature);
  const goal = goals[level - 1];
  const from = goals[level - 2] ?? 0;
  return goal === undefined ? [0, 0] : [creature.xp[id] - from, goal - from];
};

const partOf = ({ creature }: Fighter, id: MoveId): Part => moveOf(creature, id)?.part ?? 'body';
// An attack with a broken part still works, but weaker: its card is cracked and shows what is left of its power.
export const strikesBroken = (you: Fighter, id: MoveId): boolean => (moveOf(you.creature, id)?.power ?? 0) > 0 && you.parts[partOf(you, id)] === 0;
// The power of an attack, as on its card: to the nearest five, so it is easy to compare. A move that strikes nobody has none.
export const powerShown = (you: Fighter, plan: Plan): string => {
  const power = powerOf(you, plan);
  return power === null ? '' : String(Math.round((power * (strikesBroken(you, plan.move) ? injury(you, partOf(you, plan.move)) : 1)) / 5) * 5);
};

// Everything it does besides damage, most important first. needs: the charge at which it takes hold.
export type Effect = { readonly word: string; readonly status: Status | null; readonly needs: number };
export const effectsFor = (duel: Duel, id: MoveId): Effect[] =>
  factsOf(duel, id).map(({ short, status, needs = 0 }) => ({ word: short, status: status ?? null, needs: status === undefined ? needs : ripeOf(duel.you.creature, id, status) }));
