import type { PodSide } from '../places/lab.ts';
import type { Part } from '../rules/moves.ts';
import { species } from '../rules/species.ts';
import type { SpeciesId, Stat } from '../rules/species.ts';
import { CREAM, INK } from './brush.ts';
import { DOT, pictureOf } from './dots.ts';
import { originOf } from './home.ts';
import { homeSkin, homeStrip } from './homes.ts';
import type { Pen } from './pen.ts';
import { edgeOf, paintPill, PICKED, skin } from './pill.ts';
import type { Box, Skin, Touch } from './pill.ts';

// The choices under the pods: each part from either parent with the numbers it carries, and one of two abilities. Gold is picked.
const [DARK, BROWN, RED] = ['#2b1d3f', '#8f5710', '#b3202c'];
const SMALL = 0.85;
const STONE: Skin = { face: '#3a414e', ledge: '#252a34', ink: '#b4bcc9', rim: 0.26 };
const GIFT = skin('#25845a', '#134a33');
const FREE = skin('#54418a', '#33265c');
export const OTHER = skin('#40567a', '#25344d'); // could be picked, and is not: the same for every animal and for abilities

// The name in the foot of a pod, over the scenery of its home: press it to choose another animal.
export type Sign = { readonly box: Box; readonly id: SpeciesId | null; readonly power: boolean; readonly on: boolean; readonly title: string };
const signSkin = ({ id, power, on }: Sign): Skin => {
  if (on) return PICKED;
  if (id !== null) return homeSkin(originOf(id));
  return power ? FREE : STONE;
};
export const paintSign = (pen: Pen, sign: Sign, touch: Touch): void => {
  const [look, { id, on }] = [signSkin(sign), sign];
  const [x, y, w, h] = paintPill(pen, sign.box, look, touch, ([left, top, , high]) => {
    if (id === null || on) return;
    const strip = homeStrip(originOf(id));
    for (const at of [left, left + strip.width * DOT - 1]) pen.dots(strip, at, top + high - strip.height * DOT);
  });
  pen.text(sign.title, x + w / 2, y + h / 2 - 3.6, look.ink, { align: 'middle', room: w - 12, edge: edgeOf(look) });
};

export type Share = { readonly box: Box; readonly part: Part; readonly side: PodSide; readonly id: SpeciesId; readonly stats: readonly (readonly [Stat, number])[] | null; readonly on: boolean; readonly lost?: Readonly<Partial<Record<Stat, number>>> }; // stats: null for a special cross, whose numbers are its own whatever it takes; lost: what a cross with too many points gives up of each
export const paintPart = (pen: Pen, { box, id, stats, on, lost = {} }: Share, touch: Touch): void => {
  const look = on ? PICKED : OTHER;
  const [x, y, w, h] = paintPill(pen, box, look, touch);
  const row = y + h / 2 - 3.6;
  if (stats === null) pen.text(species(id).name, x + w / 2, row, look.ink, { align: 'middle', room: w - 12, edge: edgeOf(look) });
  else {
    for (const [i, [stat, value]] of stats.entries()) {
      const [words, off, at] = [`${stat} ${value}`, lost[stat] ?? 0, x + 14 + i * 88];
      pen.text(words, at, row, look.ink, { edge: edgeOf(look) });
      if (on && off > 0) pen.text(`-${off}`, at + pen.width(words) + 4, row, RED);
    }
  }
};

const paintCream = (pen: Pen, [x, y, w, h]: Box): void => {
  pen.slab([x, y, w, h], INK, 5);
  pen.slab([x + 1, y + 1, w - 2, h - 2], CREAM, 4);
};
type Value = { readonly stat: Stat; readonly value: number; readonly lost: number }; // lost: what the most points a cross may have took off
export type Sum = { readonly box: Box; readonly part: Part; readonly now: readonly Value[] | null }; // now: what the cross itself has; null: nobody knows yet
export const paintSum = (pen: Pen, { box, part, now }: Sum): void => {
  const [x, y, w, h] = box;
  paintCream(pen, box);
  const row = y + h / 2 - 3.6;
  pen.dots(pictureOf(`aim ${part}`, undefined, (colour) => (colour === '#010101' ? DARK : CREAM), 'label'), x + 5, row);
  if (now === null) {
    pen.text(part, x + 18, row, DARK);
    pen.text('?', x + w - 8, row, BROWN, { align: 'right' });
    return;
  }
  const room = (w - 20) / Math.max(1, now.length);
  for (const [i, { stat, value, lost }] of now.entries()) pen.text(`${stat} ${value}`, x + 18 + i * room, row + 0.5, lost > 0 ? RED : DARK, { size: SMALL, room });
};

export type Gift = { readonly box: Box; readonly side: PodSide | null; readonly name: string; readonly text: string; readonly on: boolean; readonly lacks: boolean }; // side: null for a special cross, whose one ability is its own; lacks: it cannot be picked, and the text says why
const giftLook = ({ side, on, lacks }: Gift): { readonly look: Skin; readonly line: string } => {
  if (lacks) return { look: STONE, line: '#ffb0a0' };
  if (side === null) return { look: GIFT, line: '#ffe9a8' };
  return on ? { look: PICKED, line: DARK } : { look: OTHER, line: '#dbe6f5' };
};
export const paintGift = (pen: Pen, gift: Gift, touch: Touch): void => {
  const { look, line } = giftLook(gift);
  const [x, y, w] = paintPill(pen, gift.box, look, gift.lacks ? 'none' : touch);
  const [at, align] = gift.side === null ? [x + w / 2, 'middle' as const] : [x + 9, 'left' as const];
  pen.text(gift.name, at, y + 3.4, look.ink, { align, room: w - 20, edge: edgeOf(look) });
  pen.text(gift.text, at, y + 13.4, line, { align, size: SMALL, room: w - 14, edge: edgeOf(look) });
};
// Between the two.
export const paintGiftLabel = (pen: Pen, box: Box, choose: boolean): void => {
  const [x, y, w, h] = box;
  paintCream(pen, box);
  pen.text('ability', x + w / 2, y + h / 2 - (choose ? 7.6 : 3.6), DARK, { align: 'middle' });
  if (choose) pen.text('pick one', x + w / 2, y + h / 2 + 1.6, BROWN, { align: 'middle', size: SMALL });
};
