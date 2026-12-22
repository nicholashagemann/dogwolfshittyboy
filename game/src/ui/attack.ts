import { CREAM, GOLD, INK } from './brush.ts';
import type { Effect } from './facts.ts';
import type { Pen } from './pen.ts';
import { spoken } from './pen.ts';
import { EMPTY, MOODS } from './pill.ts';
import type { Box } from './pill.ts';
import type { Of } from './widgets.ts';

// An attack: what it is, how hard it hits and what else it does. A flag stands on the charge where its status takes hold, and lights up once the charge is there (Nick's choice, B).
type Card = Of<'card'>;
const PIP = { x: 8, y: 28, w: 11.5, h: 4, pitch: 13 };
const FACE = { right: 86, text: 26.5 };
const pipX = (k: number): number => PIP.x + k * PIP.pitch;

// Charge it has, charge that focus would add, and room for more. Full is gold: that blow cannot be dodged.
const pipTint = (k: number, [full, all, extra = 0]: Card['pips'], ink: string): string => {
  if (k >= full + extra) return EMPTY;
  if (full + extra === all) return GOLD;
  return k < full ? ink : 'rgba(255,255,255,.62)';
};
const paintPips = (pen: Pen, { pips }: Card, ink: string, [x, y]: Box): void => {
  for (let k = 0; k < pips[1]; k++) pen.slab([x + pipX(k), y + PIP.y, PIP.w, PIP.h], pipTint(k, pips, ink), 2);
};

// A skull for each kill the next level takes, filled in as you make them.
const paintKills = (pen: Pen, { kills: [made, all], press }: Card, ink: string, [x, y]: Box): void => {
  const full = press === null ? ink : CREAM;
  for (let k = 0; k < all; k++) pen.icon('skull', x + FACE.text + k * 7.6, y + 12.4, k < made ? full : EMPTY, 6.8);
};

// Its picture, with its level hanging on it.
const paintSign = (pen: Pen, { icon, level }: Card, ink: string, [x, y]: Box): void => {
  pen.slab([x + 6, y + 2.8, 16.5, 16.5], 'rgba(26,20,48,.4)', 8.25);
  pen.icon(icon, x + (level > 0 ? 9.6 : 8.2), y + (level > 0 ? 3.3 : 5), ink, level > 0 ? 9.2 : 12);
  if (level === 0) return;
  const top = level === 6;
  pen.slab([x + 5.2, y + 12.6, 18.1, 7.2], top ? GOLD : INK, 3.6);
  pen.text(`Lv. ${level}`, x + 14.25, y + 12.7, top ? INK : GOLD, { size: 0.68, align: 'middle', face: top ? 'bold' : 'plain' });
};

// One flag for everything that takes hold at the same charge. Two words stand on top of each other: only a call can do that, and it has no kills to show.
type Flag = { readonly needs: number; readonly words: readonly string[]; readonly tint: string };
export const flagsOf = (effects: readonly Effect[]): Flag[] => {
  const marked = effects.flatMap(({ word, status, needs }) => (status === null ? [] : [{ word, status, needs }]));
  return [...new Set(marked.map(({ needs }) => needs))].map((needs) => {
    const here = marked.filter((each) => each.needs === needs);
    return { needs, words: here.map(({ word }) => word), tint: MOODS[here[0]?.status ?? 'up'] };
  });
};
const LINE = 6.2;
const SMALL = { size: 0.71, align: 'middle' } as const;
const boxOf = (pen: Pen, { needs, words }: Flag): Box => {
  const w = Math.max(...words.map((word) => pen.width(word, { ...SMALL, face: 'bold' }))) + 5;
  const middle = pipX(needs - 1) + PIP.w / 2;
  const h = 7 + (words.length - 1) * LINE;
  return [Math.min(FACE.right + 1 - w, middle - w / 2), 25.8 - h, w, h];
};
const paintFlag = (pen: Pen, flag: Flag, lit: boolean, [x, y]: Box): void => {
  const [left, top, w, h] = boxOf(pen, flag);
  const [back, ink] = lit ? [flag.tint, INK] : ['rgba(26,20,48,.85)', flag.tint];
  pen.slab([x + left, y + top, w, h], back, 3.2);
  pen.tip(x + pipX(flag.needs - 1) + PIP.w / 2, y + top + h, 1.8, back);
  for (const [i, word] of flag.words.entries()) pen.text(word, x + left + w / 2, y + top - 0.1 + i * LINE, ink, { ...SMALL, face: lit ? 'bold' : 'plain' });
};

export const paintAttack = (pen: Pen, card: Card, face: Box, ink: string): void => {
  const [x, y] = face;
  const { title, note, effects, pips: [full, , extra = 0] } = card;
  const flags = flagsOf(effects);
  paintSign(pen, card, ink, face);
  pen.text(title, x + FACE.text, y + 3.4, ink, { room: FACE.right - FACE.text - (note === '' ? 0 : pen.width(note) + 3) });
  pen.text(note, x + FACE.right, y + 3.4, ink, { align: 'right' });
  paintKills(pen, card, ink, face);
  const rest = effects.filter(({ status }) => status === null).map(({ word }, i) => (i === 0 ? spoken(word) : word)).join(', ');
  const room = Math.min(FACE.right + 1, ...flags.map((flag) => boxOf(pen, flag)[0] - 2)) - PIP.x;
  pen.text(rest, x + PIP.x, y + 20, ink, { size: 0.77, room });
  paintPips(pen, card, ink, face);
  for (const flag of flags) paintFlag(pen, flag, card.press !== null && full + extra >= flag.needs, face);
};
