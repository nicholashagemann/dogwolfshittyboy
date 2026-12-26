import { CREAM, GOLD, INK, STAGE } from './brush.ts';
import { sheets } from './howto.ts';
import type { About, Lesson } from './howto.ts';
import { paintLesson } from './lessons.ts';
import type { Pen } from './pen.ts';

// Lays out one sheet of how to play: a row for each thing to know, its picture on the left and its sentences beside it.
const PAGE = { x: 10, y: 22, w: 460, h: 223, gap: 3 } as const;
const STEP = 9.2; // from one line to the next
const TITLE = 11;
// Short rows have a small sign, tall ones a picture.
type Shape = { readonly h: number; readonly from: number; readonly room: number };
export const shapeOf = (rows: number): Shape => {
  const from = rows > 4 ? 96 : 160;
  return { h: (PAGE.h - PAGE.gap * (rows - 1)) / rows, from, room: PAGE.w - from - 8 };
};
export const linesFit = (rows: number): number => Math.floor((shapeOf(rows).h - (rows > 4 ? 4 : 4 + TITLE)) / STEP);

// Fills every line before it starts the next.
export const wrapped = (words: string, room: number, width: (words: string) => number): readonly string[] => {
  const lines: string[] = [];
  let line = '';
  for (const word of words.split(' ')) {
    const longer = line === '' ? word : `${line} ${word}`;
    if (line !== '' && width(longer) > room) {
      lines.push(line);
      line = word;
    } else line = longer;
  }
  return [...lines, line];
};

type Row = { readonly lesson: Lesson; readonly title: string; readonly words: string };
const paintRow = (pen: Pen, { lesson, title, words }: Row, y: number, { h, from, room }: Shape): void => {
  const small = from < 100;
  const lines = wrapped(words, room, (part) => pen.width(part, { raw: true }));
  const high = lines.length * STEP + (small ? 0 : TITLE);
  const top = y + (h - high) / 2 + 0.6;
  pen.slab([PAGE.x, y, PAGE.w, h], '#2a2046', 5);
  paintLesson(pen, lesson, PAGE.x + 3, y + h / 2 - (small ? 7.5 : 31.5));
  if (small) pen.text(title, PAGE.x + 28, y + h / 2 - 3.5, GOLD, { size: 1.05 });
  else pen.text(title, PAGE.x + from, top, GOLD, { size: 1.05 });
  for (const [i, line] of lines.entries()) pen.text(line, PAGE.x + from, top + (small ? 0 : TITLE) + i * STEP, CREAM, { raw: true });
};
export const paintSheet = (pen: Pen, at: number, about: About): void => {
  const all = sheets(about);
  const sheet = all[at];
  if (sheet === undefined) return;
  const shape = shapeOf(sheet.notes.length);
  pen.flood(INK);
  pen.text(sheet.title, PAGE.x, 6.5, GOLD, { size: 1.4 });
  for (const [i, note] of sheet.notes.entries()) paintRow(pen, note, PAGE.y + i * (shape.h + PAGE.gap), shape);
  if (all.length > 1) pen.text(`${at + 1} of ${all.length}`, STAGE.w / 2, 254, CREAM, { align: 'middle' });
};
