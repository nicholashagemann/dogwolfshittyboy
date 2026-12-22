import type { IconId } from '../art/buttons.ts';
import { growthOf } from '../rules/creature.ts';
import type { Creature } from '../rules/creature.ts';
import type { MoveId } from '../rules/moves.ts';
import { species } from '../rules/species.ts';
import type { Effect } from './facts.ts';
import type { Pips, Press, Widget } from './widgets.ts';

// Everything you can press sits in one menu along the bottom: two rows, the big choices on the left and the small ones on the right.
type Box = readonly [x: number, y: number, w: number, h: number];
type Span = { readonly x: number; readonly w: number };
export const LEFT: Span = { x: 9, w: 302 };
export const RIGHT: Span = { x: 321, w: 150 };
const WHOLE: Span = { x: 9, w: 462 };
export const TOP = 219.6;
export const LOW = 245.4;
const HIGH = 23;
const GAP = 5;
export const place = (count: number, { x, w }: Span, y: number, h = HIGH): Box[] => {
  const each = (w - GAP * (count - 1)) / count;
  return Array.from({ length: count }, (_, i) => [x + i * (each + GAP), y, each, h] as const);
};

export type CardText = { readonly icon: IconId; readonly title: string; readonly note?: string; readonly pips?: Pips; readonly marks?: readonly [number, number]; readonly hint?: string;
  readonly effect?: Effect; readonly level?: number; readonly on?: boolean; readonly press: Press | null; readonly dim?: boolean; readonly label?: string }; // label: read aloud, when the title alone does not say it
const PLAIN = { note: '', pips: [0, 0], marks: null, hint: '', effect: { word: '', status: null, needs: 0 }, level: 0, on: false } as const;
const card = (text: CardText, box: Box): Widget => {
  const { title, level = 0, note = '', effect: { word } = PLAIN.effect } = text;
  return { kind: 'card', box, dim: text.press === null, label: [title, level > 0 ? `level ${level}` : '', note, word].filter((words) => words !== '').join(', '), ...PLAIN, ...text };
};
const row = (list: readonly CardText[], span: Span, y: number, h = HIGH): Widget[] => place(list.length, span, y, h).flatMap((box, i) => (list[i] === undefined ? [] : [card(list[i], box)]));

// Two rows: so many above, the rest below.
export const block = (list: readonly CardText[], span: Span, above: number): Widget[] => [...row(list.slice(0, above), span, TOP), ...row(list.slice(above), span, LOW)];
// A few big ones when there is one thing to decide.
const TALL = 47;
const MOST = 4;
export const choices = (list: readonly CardText[]): Widget[] => {
  if (list.length > MOST) return block(list, WHOLE, Math.ceil(list.length / 2));
  const w = Math.min(WHOLE.w, list.length * 152);
  return row(list, { x: WHOLE.x + (WHOLE.w - w) / 2, w }, 220, TALL);
};

// A leg attack looks like the leg that does it.
const LEGS = { claw: 'leg', kick: 'kick', stomp: 'stomp', punch: 'punch' } as const;
export const legIcon = (creature: Creature): IconId => (growthOf(creature) > 1.3 ? 'stomp' : LEGS[species(creature.genome.legs).legs]);
export const moveIcon = (creature: Creature, id: MoveId): IconId => (id === 'leg' ? legIcon(creature) : id);
