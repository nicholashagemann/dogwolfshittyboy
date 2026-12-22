import { moveOf } from '../rules/creature.ts';
import type { Fight, FightEvent, Fighter, Side } from '../rules/fight.ts';
import { STATUSES } from '../rules/moves.ts';
import type { MoveId, Status } from '../rules/moves.ts';
import { STATS } from '../rules/species.ts';
import type { Stat } from '../rules/species.ts';

// What is wrong with an animal, and how far its numbers have been pushed: little labels under its health, each explained when you point at it.
type Mood = Status | 'up' | 'down' | 'threat';
type Tag = { readonly words: string; readonly mood: Mood; readonly hint: string; readonly box: readonly [number, number, number, number] };
const STATUS_HINTS: Readonly<Record<Status, string>> = {
  bleed: 'loses health with every hit it lands', poison: 'loses more health each turn', stun: 'misses its next turn',
  blind: 'misses half its blows and cannot aim', fear: 'loses charge every turn', rage: 'hits harder but cannot guard',
};
const signed = (value: number): string => (value > 0 ? `+${value}` : String(value));
const turns = (count: number): string => `${count} more turn${count === 1 ? '' : 's'}`;
const PER_ROW = 3;
const SIZE = { w: 40, h: 11.5, across: 44, down: 14 };

type Label = Omit<Tag, 'box'>;
const statusTag = (each: Status, left: number): Label => ({ words: each, mood: each, hint: `${each}: ${STATUS_HINTS[each]}${each === 'stun' ? '' : `, ${turns(left)}`}` });
const statTag = (stat: Stat, by: number): Label => ({ words: `${stat} ${signed(by)}`, mood: by > 0 ? 'up' : 'down', hint: `${stat} ${signed(by)} for the rest of this fight` });
// The blow it is threatening with, and how charged that is: what a guard has to match.
const threatTag = ({ creature, charge }: Fighter, id: MoveId): Label => {
  const move = moveOf(creature, id);
  const strikes = (move?.power ?? 0) > 0;
  return { words: strikes ? `${move?.name ?? id} ${charge[id]}` : (move?.name ?? id), mood: 'threat', hint: strikes ? `coming next, with ${charge[id]} charge` : 'coming next' };
};
// The enemy's labels leave room for the coming attack above them, so nothing jumps when it shows.
const spot = (x: number, i: number): Tag['box'] => [x + 2 + (i % PER_ROW) * SIZE.across, (x > 240 ? 63 : 49) + Math.floor(i / PER_ROW) * SIZE.down, SIZE.w, SIZE.h];
export const tagsOf = (fighter: Fighter, x: number, threat: MoveId | null = null): Tag[] => {
  const { status, mods } = fighter;
  return [...(threat === null ? [] : [threatTag(fighter, threat)]), ...STATUSES.filter((each) => status[each] > 0).map((each) => statusTag(each, status[each])), ...STATS.filter((each) => mods[each] !== 0).map((each) => statTag(each, mods[each]))]
    .map(({ words, mood, hint }, i) => ({ words, mood, hint, box: mood === 'threat' ? [x + 75, 48, 56, 12] : spot(x, i - Number(threat !== null)) }));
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
