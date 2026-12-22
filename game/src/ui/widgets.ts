import { titleOf, statOf } from '../rules/creature.ts';
import type { AreaPlace } from '../places/places.ts';
import type { Creature } from '../rules/creature.ts';
import { standsOf } from '../rules/fight.ts';
import type { Fighter } from '../rules/fight.ts';
import type { Action } from '../rules/game.ts';
import type { MoveId, MutationId, Part } from '../rules/moves.ts';
import { STATS } from '../rules/species.ts';
import type { SpeciesId } from '../rules/species.ts';
import { CREAM, GOLD, INK } from './brush.ts';
import type { Effect } from './facts.ts';
import type { Icon } from './icons.ts';
import type { Desk } from './page.ts';
import type { Pen } from './pen.ts';
import { paintCard, paintChip } from './controls.ts';
import { MOODS } from './pill.ts';
import type { Touch } from './pill.ts';
import { tagsOf } from './tags.ts';

// What pressing something means: only a change to what you are about to choose, or something that really happens.
export type Lean =
  | { readonly kind: 'aim'; readonly part: Part }
  | { readonly kind: 'focus' }
  | { readonly kind: 'compare' }
  | { readonly kind: 'brag'; readonly page: number }
  | { readonly kind: 'parent'; readonly id: SpeciesId }
  | { readonly kind: 'build'; readonly index: number }
  | { readonly kind: 'leaf'; readonly page: number }
  | { readonly kind: 'desk'; readonly to: Desk };
export type Deed =
  | { readonly kind: 'act'; readonly action: Action }
  | { readonly kind: 'skip' }
  | { readonly kind: 'who' }
  | { readonly kind: 'sound' }
  | { readonly kind: 'enter' }
  | { readonly kind: 'restart' }
  | { readonly kind: 'rename' }
  | { readonly kind: 'forget' }
  | { readonly kind: 'player'; readonly name: string };
export type Press = Lean | Deed;
const SEATS = ['who', 'enter', 'restart', 'rename', 'forget', 'player'] as const; // about who plays, not about the fight
export type SeatDeed = Extract<Deed, { kind: (typeof SEATS)[number] }>;
export const isSeat = (what: Deed): what is SeatDeed => SEATS.some((kind) => kind === what.kind);
const DEEDS: readonly Press['kind'][] = ['act', 'skip', 'who', 'sound', 'enter', 'restart', 'rename', 'forget', 'player'] satisfies readonly Deed['kind'][];
export const isLean = (what: Press): what is Lean => !DEEDS.includes(what.kind);

export type Pips = readonly [full: number, all: number, extra?: number]; // extra: what focus would add
type Box = readonly [number, number, number, number];
type Pressable = { readonly box: Box; readonly label: string; readonly hint: string; readonly press: Press | null; readonly on: boolean };
export type Gene = { readonly creature: Creature; readonly id: MutationId }; // a mutation, and the animal that would grow it
export type Kin = 'plain' | 'heal'; // what a chip is for, told by its colour
export type Widget =
  | (Pressable & { readonly kind: 'card'; readonly icon: Icon; readonly title: string; readonly note: string; readonly level: number; readonly move: MoveId | null; readonly place: AreaPlace | null; readonly effects: readonly Effect[]; readonly kills: Pips; readonly pips: Pips }) // move: which attack it is; kills: how many it still needs for its next level
  | (Pressable & { readonly kind: 'chip'; readonly kin: Kin; readonly icon: Icon | null; readonly title: string; readonly note: string; readonly price: string; readonly meter: number; readonly left: Pips | null; readonly gene: Gene | null })
  | (Pressable & { readonly kind: 'spot' })
  | { readonly kind: 'plate'; readonly x: number; readonly fighter: Fighter; readonly level: number }
  | { readonly kind: 'chart'; readonly x: number; readonly y: number; readonly creatures: readonly Creature[] }
  | { readonly kind: 'words'; readonly x: number; readonly y: number; readonly words: string }
  | { readonly kind: 'icon'; readonly x: number; readonly y: number; readonly icon: Icon }
  | { readonly kind: 'field'; readonly box: Box; readonly words: string; readonly blink: boolean };
export type Of<Kind extends Widget['kind']> = Extract<Widget, { kind: Kind }>;

const healthTint = (hp: number): readonly [string, string] => {
  if (hp > 0.5) return ['#3fa66a', '#8fdc8a'];
  return hp > 0.25 ? ['#d8932f', '#ffd268'] : ['#b52f45', '#f27a72'];
};

const paintTag = (pen: Pen, words: string, mood: keyof typeof MOODS, [x, y, w, h]: Box): void => {
  pen.slab([x, y, w, h], INK, 3.5);
  pen.text(words, x + w / 2, y + (mood === 'rage' ? 1.25 : 2), MOODS[mood], { align: 'middle', room: w - 5, ...(mood === 'rage' ? { size: 1.15, face: 'angry' } : { size: 0.9 }) });
};
const HEART = { full: '#c22f4a', spent: '#d9c4a4' };
// Lives left, and lives used up.
const paintHearts = (pen: Pen, x: number, last: number, most: number): number => {
  const hearts = Math.max(last, most);
  for (let k = 0; k < hearts; k++) pen.icon('heart', x - k * 9, 27.5, k < last ? HEART.full : HEART.spent, 9);
  return hearts;
};
const paintPlate = (pen: Pen, { x, fighter, level }: Of<'plate'>): void => {
  const { creature, hp, last, rank } = fighter;
  const [main, bright] = healthTint(hp);
  pen.slab([x, 24, 132, 24], INK, 5);
  pen.slab([x + 1, 25, 130, 22], CREAM, 4);
  const grade = `Lv. ${level}`;
  const room = 112 - paintHearts(pen, x + 117, last, standsOf(creature, rank)) * 9 - pen.width(grade);
  const name = titleOf(creature);
  pen.text(name, x + 6, 28, '#2b1d3f', { room });
  pen.text(grade, x + 10 + Math.min(room, pen.width(name)), 28, '#8f5710');
  pen.slab([x + 6, 38, 120, 5.5], INK, 2.75);
  if (hp > 0) {
    pen.slab([x + 6.75, 38.75, hp * 118.5, 4], main, 2);
    pen.slab([x + 8, 39.25, hp * 118.5 - 2.5, 1], bright, 0.5);
  }
  for (const { words, mood, box } of tagsOf(fighter, x)) paintTag(pen, words, mood, box);
};

const ring = (cx: number, cy: number, radius: (i: number) => number): (readonly [number, number])[] =>
  STATS.map((_, i) => [cx + Math.sin((i / 6) * Math.PI * 2) * radius(i), cy - Math.cos((i / 6) * Math.PI * 2) * radius(i)]);

const trace = ({ context }: Pen, points: readonly (readonly [number, number])[], stroke: string, fill: string): void => {
  context.beginPath();
  for (const [x, y] of points) context.lineTo(x, y);
  context.closePath();
  context.fillStyle = fill;
  context.fill();
  context.strokeStyle = stroke;
  context.lineWidth = 1;
  context.lineJoin = 'round';
  context.stroke();
};

const INKS = [['#1f7a3d', 'rgba(63,186,106,.55)'], ['#a81f3c', 'rgba(226,61,91,.4)']] as const;
// Whose shape is whose: each name on its own side, in the colour of its shape.
const paintRivals = (pen: Pen, [mine, theirs]: readonly Creature[], x: number, y: number): void => {
  if (mine === undefined || theirs === undefined) return;
  pen.slab([x - 89, y - 55, 178, 24], INK, 6);
  pen.slab([x - 88, y - 54, 176, 24], CREAM, 5);
  pen.text(titleOf(mine), x - 82, y - 50, INKS[0][0], { room: 78, face: 'bold' });
  pen.text(titleOf(theirs), x + 82, y - 50, INKS[1][0], { room: 78, face: 'bold', align: 'right' });
};
const LABELS = [[0, -36], [54, -20], [54, 13], [0, 28], [-54, 13], [-54, -20]] as const;
const paintChart = (pen: Pen, { x, y, creatures }: Of<'chart'>): void => {
  pen.slab([x - 89, y - 42, 178, 84], INK, 6);
  pen.slab([x - 88, y - 41, 176, 82], CREAM, 5);
  paintRivals(pen, creatures, x, y);
  trace(pen, ring(x, y, () => 26), '#a58fa0', '#e4d3b1');
  for (const [i, creature] of creatures.entries()) {
    const [stroke, fill] = INKS[i % 2] ?? INKS[0];
    trace(pen, ring(x, y, (k) => (Math.min(6, statOf(creature, STATS[k] ?? 'health')) / 6) * 26), stroke, fill);
  }
  const [only, rival] = creatures;
  for (const [i, name] of STATS.entries()) {
    const [dx, dy] = LABELS[i] ?? [0, 0];
    const value = only === undefined || rival !== undefined ? '' : ` ${Math.round(statOf(only, name) * 10) / 10}`;
    pen.text(name + value, x + dx, y + dy, '#2b1d3f', { align: 'middle' });
  }
};

// What you are typing. The real text box lies over it, unseen.
const paintField = (pen: Pen, { box: [x, y, w, h], words, blink }: Of<'field'>): void => {
  pen.slab([x, y, w, h], GOLD, 6);
  pen.slab([x + 2, y + 2, w - 4, h - 4], INK, 4.5);
  const middle = x + (w >> 1);
  pen.text(words, middle, y + h / 2 - 6, CREAM, { size: 1.8, align: 'middle', room: w - 24 });
  if (blink) pen.slab([middle + (words === '' ? 0 : Math.min(w - 24, pen.width(words, { size: 1.8 })) / 2 + 2), y + h / 2 - 7, 1.5, 14], GOLD, 0.75);
};

const paintWords = (pen: Pen, { x, y, words }: Of<'words'>): void => {
  if (words === '') return;
  const width = Math.min(360, pen.width(words) + 16);
  pen.slab([x - width / 2, y, width, 15], INK, 5);
  pen.text(words, x, y + 4, CREAM, { align: 'middle', room: 348 });
};

export const paint = (pen: Pen, widget: Widget, touch: Touch = 'none'): void => {
  switch (widget.kind) {
    case 'card': { paintCard(pen, widget, touch); break; }
    case 'chip': { paintChip(pen, widget, touch); break; }
    case 'spot': break;
    case 'field': { paintField(pen, widget); break; }
    case 'plate': { paintPlate(pen, widget); break; }
    case 'chart': { paintChart(pen, widget); break; }
    case 'icon': {
      pen.slab([widget.x - 3, widget.y - 2, 17, 15], INK, 4);
      pen.icon(widget.icon, widget.x, widget.y, CREAM, 11);
      break;
    }
    case 'words': { paintWords(pen, widget); }
  }
};
