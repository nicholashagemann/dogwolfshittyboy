import { GOLD, INK } from './brush.ts';
import { paintAttack } from './attack.ts';
import type { Icon } from './icons.ts';
import { linesIn } from './pen.ts';
import type { Pen } from './pen.ts';
import { AREAS, EMPTY, growthOf, KINS, MOVES, paintPill, PICKED, SHUT } from './pill.ts';
import type { Box, Skin, Touch } from './pill.ts';
import { portraitOf } from './portrait.ts';
import { sceneryOf } from './scenery.ts';
import type { Gene, Of } from './widgets.ts';

// What is on each button.

// Buttons have no pictures, except for two that tell you something: what is still locked, and the area where your last body lies.
export const signOn = ({ icon, place }: Pick<Of<'card'>, 'icon' | 'place'>): Icon | null => (icon === 'lock' || (icon === 'bone' && place !== null) ? icon : null);
const PITCH = 9;
const paintName = (pen: Pen, card: Of<'card'>, [x, y, w, h]: Box, { ink, ledge }: Skin): void => {
  const sign = signOn(card);
  if (sign !== null) pen.icon(sign, x + w / 2 - 5, y + 3.5, sign === 'bone' ? GOLD : ink, 10);
  const { title, note, place, pips: [full, all] } = card;
  const row = y + h / 2 - 3.5 - (all > 0 ? 4 : 0) + (sign === null ? 0 : 5);
  const edge = place === null ? {} : { edge: ledge }; // so it can be read on the scenery
  if (note === '') pen.text(title, x + w / 2, row, ink, { align: 'middle', room: w - 16, ...edge });
  else {
    pen.text(title, x + 10, row, ink, { room: w - 26 - pen.width(note) });
    pen.text(note, x + w - 10, row, ink, { align: 'right' });
  }
  const from = x + w / 2 - (all * PITCH - 2) / 2;
  for (let k = 0; k < all; k++) pen.slab([from + k * PITCH, y + h - (sign === null ? 11 : 9), 7, 4], k < full ? GOLD : EMPTY, 2);
};
const skinOf = ({ move, place, press, on }: Of<'card'>): Skin => {
  if (press === null) return SHUT.plain;
  if (on) return PICKED;
  if (move !== null) return MOVES[move];
  return place === null ? KINS.plain : AREAS[place];
};
export const paintCard = (pen: Pen, card: Of<'card'>, touch: Touch): void => {
  const look = skinOf(card);
  const { place, press } = card;
  const cover = place === null ? null : sceneryOf(place, press === null);
  const face = paintPill(pen, card.box, look, press === null ? 'none' : touch, cover === null ? undefined : (box) => { pen.picture(cover, box); });
  if (card.move === null) paintName(pen, card, face, look);
  else paintAttack(pen, card, face, look.ink);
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
// Name, and what goes with it on a line of its own.
const paintLines = (pen: Pen, { title, note, meter }: Of<'chip'>, [x, y, w, h]: Box, ink: string): void => {
  const middle = x + w / 2;
  pen.text(title, middle, y + (note === '' ? h / 2 - 3.5 - (meter < 0 ? 0 : 1.6) : 3.4), ink, { align: 'middle', room: w - 10 });
  pen.text(note, middle, y + 11.6, ink, { align: 'middle', room: w - 10, size: 0.88 });
};
const PRICEY = '#ff9aa5';
const EFFECT = { size: 0.79, room: 73, step: 7 };
// A mutation: your animal wearing it, then where it grows, what it does and what it costs (Nick's choice, K).
const paintGene = (pen: Pen, { title, note, price, press, box }: Of<'chip'>, gene: Gene, touch: Touch): void => {
  const shut = press === null;
  const look = shut ? SHUT.plain : growthOf(gene.id);
  const [x, y] = paintPill(pen, box, look, shut ? 'none' : touch, ([left, top, w, h]) => { pen.picture(portraitOf(gene, shut), [left + w - 56, top, 56, h]); });
  const soft = { edge: `${look.face}b0` };
  const lines = linesIn(note, EFFECT.room, (words) => pen.width(words, { size: EFFECT.size }));
  const top = y + (lines.length > 1 ? 4.4 : 7.6);
  pen.text(title, x + 8, top, look.ink, { size: 0.95, room: 78, ...soft });
  for (const [i, line] of lines.entries()) pen.text(line, x + 8, top + 8.6 + i * EFFECT.step, look.ink, { size: EFFECT.size, room: EFFECT.room, raw: i > 0, ...soft });
  const low = top + 10.4 + lines.length * EFFECT.step;
  const wide = pen.width(price, { size: 0.85 }) + 10;
  pen.slab([x + 8, low, wide, 10], INK, 5);
  pen.text(price, x + 8 + wide / 2, low + 1.5, shut ? PRICEY : GOLD, { size: 0.85, align: 'middle' });
};
export const paintChip = (pen: Pen, chip: Of<'chip'>, touch: Touch): void => {
  const { box, icon, meter, press, on, kin, left, gene } = chip;
  if (gene !== null) {
    paintGene(pen, chip, gene, touch);
    return;
  }
  const wakes = press === null ? SHUT[kin] : KINS[kin];
  const look = on ? PICKED : wakes;
  const face = paintPill(pen, box, look, press === null ? 'none' : touch);
  const [x, y, w, h] = face;
  if (icon !== null) pen.icon(icon, x + w / 2 - 6.5, y + h / 2 - 6.5, look.ink);
  if (left === null) paintLines(pen, chip, face, look.ink);
  else paintLeft(pen, chip, left, face, look.ink);
  if (meter >= 0) paintMeter(pen, meter, [x + 9, y + h - 3.6, w - 18, 1.8], on);
};
