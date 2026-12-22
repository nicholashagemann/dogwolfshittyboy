import { CREAM, GOLD } from './brush.ts';
import type { MoveId } from '../rules/moves.ts';
import { AREA_IDS } from '../rules/species.ts';
import type { AreaId } from '../rules/species.ts';
import type { Effect } from './facts.ts';
import type { Icon } from './icons.ts';
import { spoken } from './pen.ts';
import type { Pen } from './pen.ts';
import type { Kin, Of } from './widgets.ts';

// Every button in the game: one solid colour, very round, on a small ledge that it sinks onto when pressed (Nick's choice, style B).
export type Touch = 'none' | 'over' | 'down';
type Box = readonly [number, number, number, number];
type Skin = { readonly face: string; readonly ledge: string; readonly ink: string; readonly rim: string };
const LEDGE = 1.6;
const RIM = 1.2;
const LIT = 'rgba(255,255,255,.3)';
const WHITE = '#ffffff';
const skin = (face: string, ledge: string): Skin => ({ face, ledge, ink: WHITE, rim: LIT });

export const MOVES: Readonly<Record<MoveId, Skin>> = {
  bite: skin('#c04e1e', '#6e2712'), leg: skin('#c22f4a', '#6d1730'), body: skin('#96690f', '#573b08'),
  call: skin('#8052c4', '#472a7a'), special: skin('#25845a', '#134a33'), guard: skin('#2f78a8', '#184362'),
};
// Each area has a colour of its own (Nick).
export const AREAS: Readonly<Record<AreaId, Skin>> = {
  woods: skin('#2b6e4b', '#163f2a'), mountains: skin('#566a8a', '#333f55'), jungle: skin('#4a7a26', '#2a4715'),
  savanna: skin('#a8600f', '#613607'), tundra: skin('#3579ab', '#1c4463'), delta: skin('#1c7583', '#0f434b'),
};
// Healing is green and a mutation violet.
export const KINS: Readonly<Record<Kin, Skin>> = { plain: skin('#54418a', '#33265c'), heal: skin('#23804a', '#14502d'), gene: skin('#7a2f86', '#4c1b55') };
// Out of reach, each keeps a dark shade of its own.
const PICKED: Skin = { face: GOLD, ledge: '#a87a1c', ink: '#2b1d3f', rim: 'rgba(255,255,255,.55)' };
const shut = (face: string, ledge: string): Skin => ({ face, ledge, ink: '#b3a6c9', rim: 'rgba(255,255,255,.08)' });
export const SHUT: Readonly<Record<Kin, Skin>> = { plain: shut('#3d3355', '#2a2240'), heal: shut('#1b4233', '#102b20'), gene: shut('#472558', '#2e1739') };

const veil = (touch: Touch): string => ({ none: 'rgba(0,0,0,0)', over: 'rgba(255,255,255,.07)', down: 'rgba(16,8,34,.22)' })[touch];
// Draws the button and says where its face is now: pressed, it is lower.
const paintPill = (pen: Pen, [x, y, w, h]: Box, { face, ledge, rim }: Skin, touch: Touch): Box => {
  const round = Math.min(12, (h - LEDGE) / 2);
  const top = touch === 'down' ? y + LEDGE : y;
  const tall = h - LEDGE;
  if (touch !== 'none') pen.slab([x - 1.3, top - 1.3, w + 2.6, tall + 2.6 + (touch === 'over' ? LEDGE : 0)], WHITE, round + 1.3);
  if (touch !== 'down') pen.slab([x, y + LEDGE, w, tall], ledge, round);
  pen.slab([x, top, w, tall], face, round);
  pen.ring([x + RIM / 2, top + RIM / 2, w - RIM, tall - RIM], rim, round - RIM / 2, RIM);
  pen.slab([x, top, w, tall], veil(touch), round);
  return [x, top, w, tall];
};

// Charge it has, charge that focus would add, and room for more. Full is gold: that blow cannot be dodged. A ring marks where its status takes hold.
const PITCH = 9;
const EMPTY = 'rgba(16,10,32,.42)';
const pipTint = (k: number, [full, all, extra = 0]: Of<'card'>['pips'], ink: string): string => {
  if (k >= full + extra) return EMPTY;
  if (full + extra === all) return GOLD;
  return k < full ? ink : 'rgba(255,255,255,.62)';
};
const paintPips = (pen: Pen, { pips, effects }: Of<'card'>, ink: string, x: number, y: number): void => {
  const marks = new Set(effects.filter(({ status }) => status !== null).map(({ needs }) => needs - 1));
  for (let k = 0; k < pips[1]; k++) {
    pen.slab([x + k * PITCH, y, 7, 4], pipTint(k, pips, ink), 2);
    if (marks.has(k)) pen.ring([x + k * PITCH - 1, y - 1, 9, 6], ink, 3, 0.8);
  }
};
// A red cross for each kill still needed before the move is a level better.
const paintKills = (pen: Pen, { kills, press }: Of<'card'>, x: number, y: number): void => {
  const [red, edge] = press === null ? ['#a34a63', '#2a2240'] : ['#ff3148', CREAM];
  for (let k = 0; k < kills; k++) pen.cross(x + k * PITCH + 3.5, y, 3.4, red, edge);
};

// Everything it does, one after the other; a status that has the charge it needs stands out.
const paintEffects = (pen: Pen, effects: readonly Effect[], charge: number, ink: string, [x, y, room]: readonly [number, number, number]): void => {
  const words = effects.map(({ word }, i) => ({ word: i === 0 ? spoken(word) : `, ${word}`, face: effects[i]?.status !== null && charge >= (effects[i]?.needs ?? 0) ? 'bold' : 'plain' } as const));
  const width = (size: number): number => words.reduce((sum, { word, face }) => sum + pen.width(word, { size, face, raw: true }), 0);
  const size = 0.8 * Math.min(1, room / Math.max(1, width(0.8)));
  let from = x;
  for (const { word, face } of words) {
    pen.text(word, from, y, ink, { size, face, raw: true });
    from += pen.width(word, { size, face, raw: true });
  }
};
// More than three only ever happens to a call, which has no kills to show, so there is room for a second line.
const linesOf = (effects: readonly Effect[]): (readonly Effect[])[] => (effects.length > 3 ? [effects.slice(0, 2), effects.slice(2)] : [effects]);
// Name, level and power above; what else it does; then the kills it still needs over its charge.
const paintMove = (pen: Pen, card: Of<'card'>, [x, y, w, h]: Box, ink: string): void => {
  const { title, note, level, effects, pips: [full, , extra = 0] } = card;
  const [left, right] = [x + 8, x + w - 9];
  const power = note === '' ? 0 : pen.width(note) + 4;
  const room = right - left - power - (level > 0 ? 8 : 0);
  pen.text(title, left, y + 3.2, ink, { room });
  if (level > 0) pen.text(String(level), left + Math.min(room, pen.width(title)) + 3, y + 3.8, ink, { size: 0.78 });
  pen.text(note, right, y + 3.2, ink, { align: 'right' });
  for (const [i, line] of linesOf(effects).entries()) paintEffects(pen, line, full + extra, ink, [left, y + 11.6 + i * 7.2, right - left]);
  paintKills(pen, card, left, y + h - 10.8);
  paintPips(pen, card, ink, left, y + h - 7);
};
// Buttons have no pictures, except for two that tell you something: what is still locked, and the area where your last body lies.
export const signOn = ({ icon, pips: [, all] }: Pick<Of<'card'>, 'icon' | 'pips'>): Icon | null => (icon === 'lock' || (icon === 'bone' && all > 0) ? icon : null);
const paintName = (pen: Pen, card: Of<'card'>, [x, y, w, h]: Box, ink: string): void => {
  const sign = signOn(card);
  if (sign !== null) pen.icon(sign, x + w / 2 - 5, y + 3.5, sign === 'bone' ? GOLD : ink, 10);
  const { title, note, pips: [full, all] } = card;
  const row = y + h / 2 - 3.5 - (all > 0 ? 4 : 0) + (sign === null ? 0 : 5);
  if (note === '') pen.text(title, x + w / 2, row, ink, { align: 'middle', room: w - 16 });
  else {
    pen.text(title, x + 10, row, ink, { room: w - 26 - pen.width(note) });
    pen.text(note, x + w - 10, row, ink, { align: 'right' });
  }
  const from = x + w / 2 - (all * PITCH - 2) / 2;
  for (let k = 0; k < all; k++) pen.slab([from + k * PITCH, y + h - (sign === null ? 11 : 9), 7, 4], k < full ? GOLD : EMPTY, 2);
};
const skinOf = ({ icon, move, press, on }: Of<'card'>): Skin => {
  const place = AREA_IDS.find((id) => id === icon);
  if (press === null) return SHUT.plain;
  if (on) return PICKED;
  if (move !== null) return MOVES[move];
  return place === undefined ? KINS.plain : AREAS[place];
};
export const paintCard = (pen: Pen, card: Of<'card'>, touch: Touch): void => {
  const look = skinOf(card);
  const face = paintPill(pen, card.box, look, card.press === null ? 'none' : touch);
  if (card.move === null) paintName(pen, card, face, look.ink);
  else paintMove(pen, card, face, look.ink);
};

const paintMeter = (pen: Pen, full: number, [x, y, w, h]: Box, on: boolean): void => {
  const [low, fine] = on ? ['#b3203a', '#1f7a3d'] : ['#ff6b7d', '#6fdc92'];
  pen.slab([x, y, w, h], EMPTY, h / 2);
  pen.slab([x, y, w * full, h], full < 0.35 ? low : fine, h / 2);
};
// A name, and a dot for each one left.
const paintLeft = (pen: Pen, { title, on }: Of<'chip'>, [full, all]: Of<'card'>['pips'], [x, y, w, h]: Box, ink: string): void => {
  const dot = on ? ink : GOLD;
  pen.text(title, x + 8, y + h / 2 - 3.5, ink, { room: w - 16 - all * 7 });
  for (let k = 0; k < all; k++) pen.slab([x + w - 7 - (all - k) * 7, y + h / 2 - 2.5, 5, 5], k < full ? dot : EMPTY, 2.5);
};
// Name, what goes with it, and a price: each on its own line.
const paintLines = (pen: Pen, { title, note, price, meter }: Of<'chip'>, [x, y, w, h]: Box, ink: string): void => {
  const middle = x + w / 2;
  const alone = note === '' && price === '';
  pen.text(title, middle, y + (alone ? h / 2 - 3.5 - (meter < 0 ? 0 : 1.6) : 3.4 + (price === '' ? 0 : 1)), ink, { align: 'middle', room: w - 10 });
  pen.text(note, middle, y + (price === '' ? 11.6 : 14.8), ink, { align: 'middle', room: w - 10, size: 0.88 });
  pen.text(price, middle, y + h - 11, ink === WHITE ? GOLD : ink, { align: 'middle', room: w - 10 });
};
export const paintChip = (pen: Pen, chip: Of<'chip'>, touch: Touch): void => {
  const { box, icon, meter, press, on, kin, left } = chip;
  const wakes = press === null ? SHUT[kin] : KINS[kin];
  const look = on ? PICKED : wakes;
  const face = paintPill(pen, box, look, press === null ? 'none' : touch);
  const [x, y, w, h] = face;
  if (icon !== null) pen.icon(icon, x + w / 2 - 6.5, y + h / 2 - 6.5, look.ink);
  if (left === null) paintLines(pen, chip, face, look.ink);
  else paintLeft(pen, chip, left, face, look.ink);
  if (meter >= 0) paintMeter(pen, meter, [x + 9, y + h - 3.6, w - 18, 1.8], on);
};
