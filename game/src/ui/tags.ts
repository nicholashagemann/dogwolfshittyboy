import { RULES } from '../rules/balance.ts';
import { perk } from '../rules/creature.ts';
import type { Fight, FightEvent, Fighter, Side } from '../rules/fight.ts';
import { STATUSES } from '../rules/moves.ts';
import type { Status } from '../rules/moves.ts';
import { STATS } from '../rules/species.ts';
import type { Stat } from '../rules/species.ts';
import { BREW, brewOf } from './brew.ts';
import type { Letter } from './letters.ts';

// What is wrong with an animal, and how far its numbers have been pushed: little labels under its health, each explained when you point at it.
export type Mood = Status | 'up' | 'down' | 'used';
type Tag = { readonly words: string; readonly mood: Mood; readonly hint: string; readonly box: readonly [number, number, number, number] };
const STATUS_HINTS: Readonly<Record<Status, string>> = {
  bleed: 'loses more health', poison: 'loses a little health every turn', stun: 'loses its next turn',
  blind: 'hits half as often, cannot aim', fear: 'loses charge every turn', rage: 'hits harder but cannot guard',
};
export const signed = (value: number): string => (value > 0 ? `+${value}` : String(value));
const turns = (count: number): string => `${count} more turn${count === 1 ? '' : 's'}`;
const PER_ROW = 3;
const SIZE = { w: 42, h: 11, across: 45, down: 13 };

type Label = Omit<Tag, 'box'>;
// Poison stays for the whole fight and a stun is over after one turn, so neither counts down.
const lasting = (status: Status, left: number): string => {
  if (status === 'poison' || status === 'stun') return '';
  return status === 'bleed' ? `, for ${left} turn${left === 1 ? '' : 's'}` : `, ${turns(left)}`;
};
const statusTag = (each: Status, left: number): Label => ({ words: each, mood: each, hint: `${each}: ${STATUS_HINTS[each]}${lasting(each, left)}` });
const statTag = (stat: Stat, by: number): Label => ({ words: `${stat} ${signed(by)}`, mood: by > 0 ? 'up' : 'down', hint: `${stat} ${signed(by)} for the rest of this fight` });
// What an ability is doing right now, and what it can do only once a fight and has done.
const abilityTags = ({ creature, waited, edge, quick, shed, drank, raged, awake, ringing }: Fighter): Label[] => {
  const eager = Math.round(RULES.patience * perk(creature, 'patient') * waited * 100);
  const tags: readonly (readonly [boolean, Label])[] = [
    [eager > 0, { words: `waited +${eager}%`, mood: 'up', hint: `the next attack hits ${eager}% harder` }],
    [edge, { words: 'on edge', mood: 'up', hint: 'the next attack cannot miss and is critical' }],
    [quick, { words: 'twice next', mood: 'up', hint: 'it dodged: it moves twice next turn' }],
    [ringing === 'now', { words: 'stuns next', mood: 'up', hint: 'the next hit stuns' }],
    [ringing === 'spent', { words: 'stun used', mood: 'used', hint: 'the stunning blow is used, once per fight' }],
    [awake, { words: 'woken up', mood: 'used', hint: 'it has woken up, once per fight' }],
    [raged, { words: 'rage used', mood: 'used', hint: 'its glands have had their rage, once per fight' }],
    [shed, { words: 'shed', mood: 'used', hint: 'the antlers broke in place of a part, once per fight' }],
    [drank, { words: 'hump used', mood: 'used', hint: 'it has had its drink, once per fight' }],
  ];
  return tags.flatMap(([shown, tag]) => (shown ? [tag] : []));
};
export const tagsOf = (fighter: Fighter, x: number): Tag[] => {
  const { status, mods } = fighter;
  return [...abilityTags(fighter), ...STATUSES.filter((each) => status[each] > 0).map((each) => statusTag(each, status[each])), ...STATS.filter((each) => mods[each] !== 0).map((each) => statTag(each, mods[each]))]
    .map(({ words, mood, hint }, i) => ({ words, mood, hint, box: [x + (i % PER_ROW) * SIZE.across, 50 + (brewOf(fighter, x) === null ? 0 : BREW) + Math.floor(i / PER_ROW) * SIZE.down, SIZE.w, SIZE.h] }));
};

// What a move did to anyone's numbers. The turn is recorded just before they change, so it is found by comparing with what came next.
const other = (side: Side): Side => (side === 'you' ? 'foe' : 'you');
// How far a number was pushed, said the same way on a card and over a head.
export const pushed = (by: number, stat: Stat): string => `${signed(by)} ${stat.charAt(0).toUpperCase()}${stat.slice(1)}`;
const changeOf = (on: Side, stat: Stat, by: number, meant: number): Letter =>
  ({ on, tone: meant > 0 ? 'up' : 'down', words: by === 0 ? `${stat} can't go ${meant > 0 ? 'higher' : 'lower'}` : pushed(by, stat) });
export const changesOf = (event: FightEvent, next: Fight): Letter[] => {
  if (event.kind !== 'move' || (event.result !== 'hit' && event.result !== 'done')) return [];
  const { by, move, after } = event;
  return ([[other(by), move.sap], [by, move.lift]] as const).flatMap(([on, shift]) =>
    STATS.flatMap((stat) => {
      const meant = shift[stat];
      return meant === undefined ? [] : [changeOf(on, stat, next[on].mods[stat] - after[on].mods[stat], meant)];
    }));
};
