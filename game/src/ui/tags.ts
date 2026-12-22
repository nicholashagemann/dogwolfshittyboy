import type { Fight, FightEvent, Fighter, Side } from '../rules/fight.ts';
import { STATUSES } from '../rules/moves.ts';
import type { Status } from '../rules/moves.ts';
import { STATS } from '../rules/species.ts';
import type { Stat } from '../rules/species.ts';

// What is wrong with an animal, and how far its numbers have been pushed: little labels under its health, each explained when you point at it.
export type Mood = Status | 'up' | 'down';
type Tag = { readonly words: string; readonly mood: Mood; readonly hint: string; readonly box: readonly [number, number, number, number] };
const STATUS_HINTS: Readonly<Record<Status, string>> = {
  bleed: 'loses health with every hit it lands', poison: 'loses more health each turn', stun: 'misses its next turn',
  blind: 'misses half its blows and cannot aim', fear: 'loses charge every turn', rage: 'hits harder but cannot guard',
};
const signed = (value: number): string => (value > 0 ? `+${value}` : String(value));
const turns = (count: number): string => `${count} more turn${count === 1 ? '' : 's'}`;
const PER_ROW = 3;
const SIZE = { w: 42, h: 11, across: 45, down: 13 };

type Label = Omit<Tag, 'box'>;
const statusTag = (each: Status, left: number): Label => ({ words: each, mood: each, hint: `${each}: ${STATUS_HINTS[each]}${each === 'stun' ? '' : `, ${turns(left)}`}` });
const statTag = (stat: Stat, by: number): Label => ({ words: `${stat} ${signed(by)}`, mood: by > 0 ? 'up' : 'down', hint: `${stat} ${signed(by)} for the rest of this fight` });
export const tagsOf = (fighter: Fighter, x: number): Tag[] => {
  const { status, mods } = fighter;
  return [...STATUSES.filter((each) => status[each] > 0).map((each) => statusTag(each, status[each])), ...STATS.filter((each) => mods[each] !== 0).map((each) => statTag(each, mods[each]))]
    .map(({ words, mood, hint }, i) => ({ words, mood, hint, box: [x + (i % PER_ROW) * SIZE.across, 50 + Math.floor(i / PER_ROW) * SIZE.down, SIZE.w, SIZE.h] }));
};

// What a move did to anyone's numbers. The turn is recorded just before they change, so it is found by comparing with what came next.
export type Change = { readonly on: Side; readonly words: string; readonly up: boolean };
const other = (side: Side): Side => (side === 'you' ? 'foe' : 'you');
const changeOf = (on: Side, stat: Stat, by: number, meant: number): Change =>
  ({ on, up: meant > 0, words: by === 0 ? `${stat} can't go ${meant > 0 ? 'higher' : 'lower'}` : `${stat} ${signed(by)}` });
export const changesOf = (event: FightEvent, next: Fight): Change[] => {
  if (event.kind !== 'move' || (event.result !== 'hit' && event.result !== 'done')) return [];
  const { by, move, after } = event;
  return ([[other(by), move.sap], [by, move.lift]] as const).flatMap(([on, shift]) =>
    STATS.flatMap((stat) => {
      const meant = shift[stat];
      return meant === undefined ? [] : [changeOf(on, stat, next[on].mods[stat] - after[on].mods[stat], meant)];
    }));
};
