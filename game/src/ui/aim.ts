import { INK } from './brush.ts';
import { pictureOf } from './dots.ts';
import type { Pen } from './pen.ts';
import { edgeOf } from './pill.ts';
import type { Box, Skin } from './pill.ts';
import type { Part } from '../rules/moves.ts';
import type { Of } from './widgets.ts';

// The four parts you can aim at: a mark of its own, the name, and how much of it is left (Nick's choice, 20b).
const DEAD = '#a897c4';
const LOST = '#ff6b7d';
const WORDS = 13.6; // where the name's half of the button begins
const paintLife = (pen: Pen, life: number, [x, y, w]: readonly [number, number, number]): void => {
  pen.slab([x, y, w, 3], INK, 1.5);
  if (life > 0) pen.slab([x + 0.5, y + 0.5, (w - 1) * life, 2], life < 0.6 ? '#ffd268' : '#6fdc92', 1);
  else for (let at = 1.5; at + 2 < w; at += 4) pen.rect(x + at, y + 1, 2, 1, LOST);
};
export const paintAim = (pen: Pen, { title, meter, on }: Of<'chip'>, part: Part, [x, y, w, h]: Box, look: Skin): void => {
  const ink = meter > 0 || on ? look.ink : DEAD;
  const tones: Readonly<Record<string, string>> = { '#010101': ink, '#020202': look.face };
  pen.dots(pictureOf(`aim ${part}`, undefined, (colour) => tones[colour] ?? colour, ink + look.face), x + 4, y + 3);
  pen.text(title, x + (WORDS + w) / 2, y + 3.2, ink, { size: 0.9, align: 'middle', room: w - WORDS - 3, edge: edgeOf(look) });
  paintLife(pen, meter, [x + 5, y + h - 5, w - 10]);
};
