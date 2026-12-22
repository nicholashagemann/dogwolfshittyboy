import { titleOf, statOf } from '../rules/creature.ts';
import type { Creature } from '../rules/creature.ts';
import { standsOf } from '../rules/fight.ts';
import type { Fighter } from '../rules/fight.ts';
import type { Action } from '../rules/game.ts';
import type { Part } from '../rules/moves.ts';
import { STATS } from '../rules/species.ts';
import type { SpeciesId } from '../rules/species.ts';
import { CREAM, GOLD, INK, TINTS } from './brush.ts';
import type { Tint } from './brush.ts';
import type { Effect } from './facts.ts';
import type { Icon } from './icons.ts';
import type { Desk } from './page.ts';
import type { Pen } from './pen.ts';
import { tagsOf } from './tags.ts';
import type { Mood } from './tags.ts';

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
export type Kin = 'plain' | 'heal' | 'gene'; // what a chip is for, told by its colour
export type Widget =
  | (Pressable & { readonly kind: 'card'; readonly icon: Icon; readonly title: string; readonly note: string; readonly level: number; readonly effect: Effect; readonly pips: Pips })
  | (Pressable & { readonly kind: 'chip'; readonly kin: Kin; readonly icon: Icon | null; readonly title: string; readonly note: string; readonly price: string; readonly meter: number; readonly left: Pips | null })
  | (Pressable & { readonly kind: 'spot' })
  | { readonly kind: 'plate'; readonly x: number; readonly fighter: Fighter; readonly level: number }
  | { readonly kind: 'chart'; readonly x: number; readonly y: number; readonly creatures: readonly Creature[] }
  | { readonly kind: 'words'; readonly x: number; readonly y: number; readonly words: string }
  | { readonly kind: 'icon'; readonly x: number; readonly y: number; readonly icon: Icon }
  | { readonly kind: 'field'; readonly box: Box; readonly words: string; readonly blink: boolean };
type Of<Kind extends Widget['kind']> = Extract<Widget, { kind: Kind }>;

type Paper = { readonly tint: Tint; readonly page: string; readonly ink: string; readonly note: string; readonly icon: string };
const paperFor = ({ icon, press, on }: Of<'card'>): Paper => {
  if (press === null) return { tint: ['#3a2b56', '#4a3a63', '#5a4875'], page: '#3a2b56', ink: '#7a6892', note: '#7a6892', icon: '#7a6892' };
  const tint = TINTS[icon];
  return on ? { tint, page: CREAM, ink: '#2b1d3f', note: tint[0], icon: '#fff8e4' } : { tint, page: '#3a2b56', ink: CREAM, note: tint[2], icon: '#fff8e4' };
};

// A move shows its level, its name and damage, how charged it is and what else it does. Other cards have a name and perhaps a number.
type Row = { readonly x: number; readonly y: number; readonly room: number };
const paintName = (pen: Pen, { title, note }: Of<'card'>, { ink, note: noteInk }: Paper, { x, y, room }: Row): void => {
  const space = room - (note === '' ? 0 : pen.width(note) + 4);
  const lines = pen.width(title) * 0.85 <= space ? [title] : title.split(' ');
  for (const [i, line] of lines.entries()) pen.text(line, x, y + (i * 2 - lines.length + 1) * 5, ink, { room: space });
  pen.text(note, x + room, y, noteInk, { align: 'right' });
};
// Every status has a colour of its own, on its label and on the card that causes it.
const MOODS: Readonly<Record<Mood, string>> = { bleed: '#ff9db0', poison: '#a6e05a', stun: '#ffd84f', blind: '#c9bce8', fear: '#86cdf5', rage: '#ff4a3d', up: '#a5ecb4', down: '#ff9a8c' };

// Charge it has, charge that focus would add, and room for more. Full is gold: that blow cannot be dodged. A ring marks where its status takes hold.
const EMPTY = 'rgba(16,10,32,.45)';
const pipTint = (k: number, [full, all, extra = 0]: Pips, [, main, bright]: Tint): string => {
  if (k >= full + extra) return EMPTY;
  if (full + extra === all) return GOLD;
  return k < full ? main : bright;
};
const paintPips = (pen: Pen, { pips, effect: { needs } }: Of<'card'>, { tint, ink }: Paper, x: number, y: number): void => {
  for (let k = 0; k < pips[1]; k++) {
    if (k === needs - 1) pen.slab([x + k * 9 - 1.25, y - 1.25, 9.5, 6.5], ink, 3);
    const colour = pipTint(k, pips, tint);
    pen.slab([x + k * 9, y, 7, 4], k === needs - 1 && colour === EMPTY ? '#2b1d3f' : colour, 2);
  }
};
const paintMove = (pen: Pen, { title, note, effect: { word, status, needs }, pips: [full, , extra = 0], press }: Of<'card'>, { ink, note: noteInk }: Paper, { x, y, room }: Row): void => {
  pen.text(title, x, y - 5, ink, { room });
  pen.text(note, x, y + 4.5, noteInk);
  const from = note === '' ? 0 : pen.width(note) + 4;
  const ripe = status !== null && full + extra >= needs;
  pen.text(word, x + from, y + 4.5, press !== null && ripe ? MOODS[status] : noteInk, { size: 0.9, room: room - from });
};
const paintLevel = (pen: Pen, level: number, x: number, y: number): void => {
  pen.slab([x - 6, y - 6, 12, 12], INK, 6);
  pen.text(String(level), x, y - 3, GOLD, { size: 0.85, align: 'middle' });
};
const paintCard = (pen: Pen, card: Of<'card'>): void => {
  const { box: [x, y, w, h], level, effect, pips: [, all] } = card;
  const paper = paperFor(card);
  const { tint: [, main], page } = paper;
  pen.slab([x, y, w, h], INK, 5);
  pen.slab([x + 1, y + 1, w - 2, h - 2], page, 4);
  pen.slab([x + 3, y + 3, 24, h - 6], main, 3);
  pen.icon(card.icon, x + 7, y + h / 2 - 8, paper.icon, 16);
  if (level > 0) paintLevel(pen, level, x + 25, y + h - 7);
  const row = { x: x + 34, y: y + h / 2 - 3.5 - (all > 0 ? 4 : 0), room: w - 38 };
  if (effect.word === '' && level === 0) paintName(pen, card, paper, row);
  else paintMove(pen, card, paper, row);
  paintPips(pen, card, paper, x + 34, y + h - 8);
};

const paintMeter = (pen: Pen, full: number, [x, y, w, h]: Box): void => {
  pen.slab([x, y, w, h], EMPTY, 1);
  pen.slab([x, y, w * full, h], full < 0.35 ? '#e04a60' : '#3fa66a', 1);
};
// Healing is green and a mutation violet; out of reach, each keeps a dark shade of its own.
export const KINS: Readonly<Record<Kin, readonly [ready: string, dark: string]>> = { plain: ['#3a2b56', '#3a2b56'], heal: ['#23804a', '#1f4a3a'], gene: ['#7a2f86', '#472558'] };
// Name, what goes with it, and a price: each on its own line, in ink that suits the chip.
// A name, and a dot for each one left.
const paintLeft = (pen: Pen, { box: [x, y, w, h], title, press, on }: Of<'chip'>, [full, all]: Pips): void => {
  const ink = press === null ? '#a998c4' : CREAM;
  const [words, dot, spent] = on ? ['#2b1d3f', '#2b1d3f', '#c9983a'] : [ink, GOLD, '#1c1230'];
  pen.text(title, x + 6, y + h / 2 - 3.5, words, { room: w - 12 - all * 7 });
  for (let k = 0; k < all; k++) pen.slab([x + w - 4 - (all - k) * 7, y + h / 2 - 2.5, 5, 5], k < full ? dot : spent, 2.5);
};
const paintChipWords = (pen: Pen, { box: [x, y, w, h], title, note, price, meter, press, on }: Of<'chip'>): void => {
  const middle = x + w / 2;
  const [ink, small] = on ? ['#2b1d3f', '#8a3a2a'] : [press === null ? '#a998c4' : CREAM, press === null ? '#b9a6c9' : '#e2d3ea'];
  pen.text(title, middle, y + (note === '' && meter < 0 ? h / 2 - 3.5 : 3), ink, { align: 'middle', room: w - 6 });
  pen.text(note, middle, y + (price === '' ? 12 : 15), small, { align: 'middle', room: w - 6, size: 0.9 });
  pen.text(price, middle, y + 28, press === null ? small : GOLD, { align: 'middle', room: w - 6 });
};
const paintChip = (pen: Pen, chip: Of<'chip'>): void => {
  const { box: [x, y, w, h], icon, meter, press, on, kin } = chip;
  pen.slab([x, y, w, h], INK, 4);
  pen.slab([x + 1, y + 1, w - 2, h - 2], on ? GOLD : KINS[kin][press === null ? 1 : 0], 3);
  if (icon !== null) pen.icon(icon, x + w / 2 - 6.5, y + h / 2 - 6.5, on ? '#2b1d3f' : CREAM);
  if (chip.left === null) paintChipWords(pen, chip);
  else paintLeft(pen, chip, chip.left);
  if (meter >= 0) paintMeter(pen, meter, [x + 4, y + h - 4, w - 8, 2]);
};

const healthTint = (hp: number): readonly [string, string] => {
  if (hp > 0.5) return ['#3fa66a', '#8fdc8a'];
  return hp > 0.25 ? ['#d8932f', '#ffd268'] : ['#b52f45', '#f27a72'];
};

const paintTag = (pen: Pen, words: string, mood: Mood, [x, y, w, h]: Box): void => {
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
  const room = 106 - paintHearts(pen, x + 117, last, standsOf(creature, rank)) * 9;
  const name = titleOf(creature);
  pen.text(name, x + 6, 28, '#2b1d3f', { room });
  pen.text(String(level), x + 10 + Math.min(room, pen.width(name)), 28, '#b0701c');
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

export const paint = (pen: Pen, widget: Widget): void => {
  switch (widget.kind) {
    case 'card': { paintCard(pen, widget); break; }
    case 'chip': { paintChip(pen, widget); break; }
    case 'spot': break;
    case 'field': { paintField(pen, widget); break; }
    case 'plate': { paintPlate(pen, widget); break; }
    case 'chart': { paintChart(pen, widget); break; }
    case 'icon': {
      pen.slab([widget.x - 3, widget.y - 2, 17, 15], INK, 4);
      pen.icon(widget.icon, widget.x, widget.y, CREAM, 11);
      break;
    }
    case 'words': {
      if (widget.words === '') break;
      const width = Math.min(360, pen.width(widget.words) + 16);
      pen.slab([widget.x - width / 2, widget.y, width, 15], INK, 5);
      pen.text(widget.words, widget.x, widget.y + 4, CREAM, { align: 'middle', room: 348 });
    }
  }
};
