import { titleOf, statOf } from '../rules/creature.ts';
import type { Creature } from '../rules/creature.ts';
import { standsOf } from '../rules/fight.ts';
import type { Fighter } from '../rules/fight.ts';
import type { Action } from '../rules/game.ts';
import type { MoveId, Part } from '../rules/moves.ts';
import { STATS } from '../rules/species.ts';
import type { SpeciesId, Stat } from '../rules/species.ts';
import { paintButton, paintHint, paintPicture, paintPlate, paintStrip, paintTag, paintThreat } from '../art/buttons.ts';
import type { IconId } from '../art/buttons.ts';
import { RULES } from '../rules/balance.ts';
import { CREAM, GOLD, INK } from './brush.ts';
import { levelShown } from './facts.ts';
import type { Effect } from './facts.ts';
import { moveIcon } from './menu.ts';
import type { Desk } from './page.ts';
import { spoken, titled } from './pen.ts';
import type { Pen } from './pen.ts';
import { tagsOf } from './tags.ts';

// What pressing something means: only a change to what you are about to choose, or something that really happens.
export type Lean =
  | { readonly kind: 'aim'; readonly part: Part }
  | { readonly kind: 'focus' }
  | { readonly kind: 'compare' }
  | { readonly kind: 'brag'; readonly page: number }
  | { readonly kind: 'parent'; readonly id: SpeciesId }
  | { readonly kind: 'build'; readonly index: number }
  | { readonly kind: 'desk'; readonly to: Desk }
  | { readonly kind: 'leaf'; readonly page: number };
export type Deed =
  | { readonly kind: 'act'; readonly action: Action }
  | { readonly kind: 'skip' }
  | { readonly kind: 'who' }
  | { readonly kind: 'sound' }
  | { readonly kind: 'enter' }
  | { readonly kind: 'restart' }
  | { readonly kind: 'player'; readonly name: string };
export type Press = Lean | Deed;
const DEEDS: readonly Press['kind'][] = ['act', 'skip', 'who', 'sound', 'restart', 'enter', 'player'] satisfies readonly Deed['kind'][];
export const isLean = (what: Press): what is Lean => !DEEDS.includes(what.kind);

export type Pips = readonly [full: number, all: number, extra?: number]; // extra: what focus would add
type Box = readonly [number, number, number, number];
type Pressable = { readonly box: Box; readonly label: string; readonly hint: string; readonly press: Press | null; readonly on: boolean };
type Lit = { readonly dim: boolean }; // looks as if it cannot be used; while a turn plays nothing can be pressed, but nothing changes its looks either
export type Widget =
  | (Pressable & Lit & { readonly kind: 'card'; readonly icon: IconId; readonly title: string; readonly note: string; readonly level: number; readonly effect: Effect; readonly pips: Pips; readonly marks: readonly [number, number] | null })
  | (Pressable & Lit & { readonly kind: 'chip'; readonly icon: IconId | null; readonly title: string; readonly note: string; readonly meter: number })
  | (Pressable & { readonly kind: 'spot' })
  | { readonly kind: 'plate'; readonly x: number; readonly fighter: Fighter; readonly level: number; readonly threat: MoveId | null }
  | { readonly kind: 'chart'; readonly x: number; readonly y: number; readonly creatures: readonly Creature[] }
  | { readonly kind: 'words'; readonly x: number; readonly y: number; readonly words: string }
  | { readonly kind: 'icon'; readonly x: number; readonly y: number; readonly icon: IconId }
  | { readonly kind: 'field'; readonly box: Box; readonly words: string; readonly blink: boolean };
type Of<Kind extends Widget['kind']> = Extract<Widget, { kind: Kind }>;

// A move that is ready to do its worst says so in a brighter colour.
export type Hand = { readonly over: boolean; readonly down: boolean }; // what the pointer or the keyboard is doing to it
const paintCard = ({ context }: Pen, { box, icon, title, note, level, effect: { word, status, needs }, pips, marks, dim, on }: Of<'card'>, hand: Hand): void => {
  const [full, all, extra = 0] = pips;
  paintButton(context, {
    box, icon, title: titled(title), note, level, needs, on, off: dim, ...hand, word: spoken(word).replace('- ', '\u2212 '),
    ready: word === 'blocks it' || (status !== null && full + extra >= needs), ...(all > 0 ? { pips } : {}), ...(marks === null ? {} : { marks }),
  });
};
const PLUM = '#5b4585';
const paintChip = ({ context }: Pen, { box, icon, title, note, meter, dim, on }: Of<'chip'>, hand: Hand): void => {
  if (icon === null) paintStrip(context, [spoken(title), note].filter((words) => words !== '').join('  '), box, on);
  else paintButton(context, { box, icon, title: titled(title), word: note, colour: PLUM, on, off: dim && !on, ...hand, ...(meter < 0 ? {} : { meter }) });
};

const paintSigns = ({ context }: Pen, { x, fighter, threat }: Of<'plate'>): void => {
  for (const { words, mood, box } of tagsOf(fighter, x, threat)) {
    if (mood !== 'threat') paintTag(context, spoken(words), mood, box);
    else if (threat !== null) paintThreat(context, { x: box[0], y: box[1], icon: moveIcon(fighter.creature, threat), charge: fighter.charge[threat], most: levelShown(fighter.creature, threat) > 0 ? RULES.full : 0 });
  }
};
const paintHealth = (pen: Pen, plate: Of<'plate'>): void => {
  const { x, fighter: { creature, hp, last, rank }, level } = plate;
  paintPlate(pen.context, { x, name: titled(titleOf(creature)), level, hp, hearts: [last, Math.max(last, standsOf(creature, rank))] });
  paintSigns(pen, plate);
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

const INKS = [['#9a5208', 'rgba(255,178,46,.55)'], ['#a81f3c', 'rgba(226,61,91,.4)']] as const;
// Whose shape is whose: each name on its own side, in the colour of its shape.
const paintRivals = (pen: Pen, [mine, theirs]: readonly Creature[], x: number, y: number): void => {
  if (mine === undefined || theirs === undefined) return;
  pen.text(titleOf(mine), x - 82, y - 50, INKS[0][0], { room: 78, face: 'bold' });
  pen.text(titleOf(theirs), x + 82, y - 50, INKS[1][0], { room: 78, face: 'bold', align: 'right' });
};
const LABELS = [[0, -36], [54, -20], [54, 13], [0, 28], [-54, 13], [-54, -20]] as const;
// A number for one animal; for two, the shapes say enough.
const valueOf = ([only, rival]: readonly Creature[], stat: Stat): string => (only === undefined || rival !== undefined ? '' : ` ${Math.round(statOf(only, stat) * 10) / 10}`);
const paintChart = (pen: Pen, { x, y, creatures }: Of<'chart'>): void => {
  const above = creatures.length > 1 ? 13 : 0; // room for the two names
  pen.slab([x - 89, y - 42 - above, 178, 84 + above], INK, 6);
  pen.slab([x - 88, y - 41 - above, 176, 82 + above], CREAM, 5);
  paintRivals(pen, creatures, x, y);
  trace(pen, ring(x, y, () => 26), '#a58fa0', '#e4d3b1');
  for (const [i, creature] of creatures.entries()) {
    const [stroke, fill] = INKS[i % 2] ?? INKS[0];
    trace(pen, ring(x, y, (k) => (Math.min(6, statOf(creature, STATS[k] ?? 'health')) / 6) * 26), stroke, fill);
  }
  for (const [i, name] of STATS.entries()) {
    const [dx, dy] = LABELS[i] ?? [0, 0];
    pen.text(name + valueOf(creatures, name), x + dx, y + dy, '#2b1d3f', { align: 'middle' });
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

const paintWords = ({ context }: Pen, { words, x, y }: Of<'words'>): void => {
  if (words !== '') paintHint(context, spoken(words), x, y, 'center');
};

const REST: Hand = { over: false, down: false };
export const paint = (pen: Pen, widget: Widget, hand = REST): void => {
  switch (widget.kind) {
    case 'card': { paintCard(pen, widget, hand); break; }
    case 'chip': { paintChip(pen, widget, hand); break; }
    case 'spot': break;
    case 'field': { paintField(pen, widget); break; }
    case 'plate': { paintHealth(pen, widget); break; }
    case 'chart': { paintChart(pen, widget); break; }
    case 'icon': { paintPicture(pen.context, widget.icon, widget.x, widget.y, 15); break; }
    case 'words': paintWords(pen, widget);
  }
};
