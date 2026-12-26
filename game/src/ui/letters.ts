import { movesOf, perk } from '../rules/creature.ts';
import type { Fight, FightEvent, Fighter, Side } from '../rules/fight.ts';
import type { Game } from '../rules/game.ts';
import { PARTS, STATUSES } from '../rules/moves.ts';
import type { Part, Status } from '../rules/moves.ts';
import { RULES } from '../rules/balance.ts';
import { livesOf } from '../rules/lives.ts';
import { addCharge } from '../rules/wounds.ts';
import { livesLeft } from './lives.ts';
import { partsOf } from './moods.ts';
import { points } from './points.ts';
import { changesOf } from './tags.ts';

// What is said over an animal's head, at the moment it happens. All of it is read from what the turn recorded, so it cannot drift from the rules.
export type Tone = 'up' | 'down' | 'status' | 'guard' | 'dodge' | 'part' | 'focus' | 'charge' | 'over' | 'stand' | 'bleed';
export type Letter = { readonly on: Side; readonly words: string; readonly tone: Tone; readonly part?: Part; readonly wide?: boolean }; // part: if it is about one part, and not about all of the animal. wide: too long for one side, so it has its row to itself
type Of<Kind extends FightEvent['kind']> = Extract<FightEvent, { kind: Kind }>;

const TAKES_HOLD: Readonly<Record<Status, string>> = { bleed: 'bleeding', poison: 'poisoned', stun: 'stunned', blind: 'blinded', fear: 'afraid', rage: 'enraged' };
const NAMES: Readonly<Record<Status | 'thorns', string>> = { bleed: 'bleeding', poison: 'poison', stun: 'stun', blind: 'blindness', fear: 'fear', rage: 'rage', thorns: 'thorns' };
const toneOf = (from: keyof typeof NAMES): Tone => (from === 'bleed' ? 'bleed' : 'status'); // blood is red
const other = (side: Side): Side => (side === 'you' ? 'foe' : 'you');

// The most that any of its moves lost: a body attack takes from all of them at once.
const chargeLost = (was: Fight, is: Fight, on: Side): number =>
  Math.max(0, ...movesOf(is[on].creature).map((id) => was[on].charge[id] - is[on].charge[id]));

const focusGained = (was: Fight, is: Fight, on: Side): Letter[] => {
  const gained = is[on].focus - was[on].focus;
  return gained > 0 ? [{ on, tone: 'focus', words: `+${gained} Focus` }] : [];
};
// Only a guard that stops the whole blow gives focus back. With all of it left there was nothing to gain, and a minotaur has none.
const guardLetters = ({ result, after }: Of<'move'>, was: Fight, on: Side): Letter[] => {
  const { focus, creature, stance } = after[on];
  if (result === 'guarded') return [{ on, tone: 'guard', words: 'blocked' }, ...focusGained(was, after, on)];
  if (stance !== 'covered' && stance !== 'rolled') return [];
  const missed = stance === 'covered' && on === 'you' && focus < RULES.focus && perk(creature, 'blood focus') === 0;
  return [{ on, tone: 'guard', words: missed ? 'broke through: no focus' : 'broke through' }];
};
export const partLetters = (was: Fighter, is: Fighter, on: Side): Letter[] => [
  ...PARTS.filter((part) => was.parts[part] > 0 && is.parts[part] === 0).map((part): Letter => ({ on, tone: 'part', words: `${part} broken`, part })),
  ...(is.shed && !was.shed ? [{ on, tone: 'part', words: 'shed' } as const] : []),
];
const moveLetters = (event: Of<'move'>, was: Fight): Letter[] => {
  const { by, result, after } = event;
  const them = other(by);
  switch (result) {
    case 'stunned': return [{ on: by, tone: 'status', words: "can't move" }];
    case 'broken': return [{ on: by, tone: 'part', words: 'too hurt to strike' }];
    case 'dodged': return [was[by].status.blind > 0 ? { on: by, tone: 'dodge', words: 'missed' } : { on: them, tone: 'dodge', words: 'dodged' }, ...focusGained(was, after, them)];
    case 'done': return [];
    case 'hit': case 'guarded': {
      const lost = result === 'hit' ? chargeLost(was, after, them) : 0;
      return [
        ...guardLetters(event, was, them),
        ...partLetters(was[them], after[them], them),
        ...(lost > 0 ? [{ on: them, tone: 'charge', words: `-${lost} Charge` } as const] : []),
      ];
    }
  }
};
const luckLetters = ({ by, critical }: Of<'move'>): Letter[] => (critical ? [{ on: other(by), tone: 'focus', words: 'critical!' }] : []);
const SIDES = ['you', 'foe'] as const;
const healed = (was: number, is: number, on: Side): Letter[] => {
  const gained = points(is) - points(was);
  return gained > 0 ? [{ on, tone: 'up', words: `+${gained} Health` }] : [];
};
// Nine tails take charge just after the blow is recorded, so what they get is worked out the way the rules do it.
const stolenLetters = ({ by, result, move, after }: Of<'move'>): Letter[] => {
  const [thief, robbed] = [structuredClone(after[by]), structuredClone(after[other(by)])];
  const stolen = perk(thief.creature, 'nine tails');
  if (stolen === 0 || result !== 'hit' || move.power === 0 || robbed.hp <= 0) return [];
  addCharge(robbed, -stolen);
  addCharge(thief, stolen);
  const then = { ...after, [by]: thief, [other(by)]: robbed };
  const [lost, gained] = [chargeLost(after, then, other(by)), chargeLost(then, after, by)];
  return [
    ...(lost > 0 ? [{ on: other(by), tone: 'charge', words: `stolen: -${lost} Charge` } as const] : []),
    ...(gained > 0 ? [{ on: by, tone: 'charge', words: `+${gained} Charge` } as const] : []),
  ];
};
// A last stand is recorded right after what caused it, but the health it leaves is there at once.
const saved = ({ after }: FightEvent, next: Fight | null, on: Side): boolean => next !== null && next[on].last < after[on].last;
const harmed = (event: Of<'harm'>, was: Fight, next: Fight | null): number =>
  points(was[event.on].hp) - (saved(event, next, event.on) ? 0 : points(event.after[event.on].hp));
// `was` is the fight just before this event, `next` is whatever was recorded after it: numbers that were pushed only show there.
export const lettersFor = (event: FightEvent, was: Fight, next: Fight | null): Letter[] => {
  switch (event.kind) {
    case 'move': return [...luckLetters(event), ...moveLetters(event, was), ...SIDES.flatMap((on) => (saved(event, next, on) ? [] : healed(was[on].hp, event.after[on].hp, on))), ...stolenLetters(event), ...(next === null ? [] : changesOf(event, next))];
    case 'status': return [{ on: event.on, tone: toneOf(event.status), words: TAKES_HOLD[event.status] }];
    case 'harm': return [{ on: event.on, tone: toneOf(event.from), words: `${NAMES[event.from]}: -${harmed(event, was, next)}` }];
    case 'last': return [{ on: event.on, tone: 'stand', words: 'Last Stand' }];
    case 'ruse': return [{ on: event.on, tone: 'stand', words: 'played dead' }];
    case 'life': return [{ on: event.on, tone: 'stand', words: livesLeft(livesOf(event.after.you)) }];
    case 'left': return [];
  }
};
// Focus is spent before anyone moves.
export const focusLetters = ({ you }: Fight): Letter[] => [{ on: 'you', tone: 'focus', words: perk(you.creature, 'blood focus') > 0 ? 'blood focus' : '-1 Focus' }];

// Tried on a guard, focus does nothing (Nick's words).
export const REFUSED: Letter = { on: 'you', tone: 'down', words: "Focus doesn't work on guard!", wide: true };

const strikesOf = (events: readonly FightEvent[]): Of<'move'>[] => events.filter((event) => event.kind === 'move');
const FRIGHT = { tone: 'charge', words: 'fear: -1 Charge' } as const;
// The end of a turn has no event of its own: fear takes charge, statuses run out and an evergreen grows. Bleeding and poison are part of that end, so look at the last thing before them.
export const endLetters = ({ events, scene }: Pick<Game, 'events' | 'scene'>): Letter[] => {
  const { blows, end } = partsOf(events);
  const last = blows.at(-1)?.after;
  if (last === undefined || scene.at !== 'fight') return [];
  const { fight } = scene;
  return SIDES.flatMap((on) => {
    const used = strikesOf(events).findLast(({ by }) => by === on)?.id; // it starts over at 1 anyway
    const scared = last[on].status.fear > 0 && movesOf(fight[on].creature).some((id) => id !== used && fight[on].charge[id] < last[on].charge[id]);
    const over = STATUSES.filter((status) => last[on].status[status] > 0 && fight[on].status[status] === 0);
    const hp = (end.findLast((event) => 'on' in event && event.on === on)?.after ?? last)[on].hp;
    return [...healed(hp, fight[on].hp, on), ...(scared ? [FRIGHT] : []), ...over.map((status) => ({ tone: 'over', words: `${NAMES[status]} over` } as const))].map(({ tone, words }): Letter => ({ on, tone, words }));
  });
};
