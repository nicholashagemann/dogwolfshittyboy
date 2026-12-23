import { FEAST } from '../art/animal.ts';
import { INK } from './brush.ts';

// The end of a feast. feast.js lifts the head, burps a small green puff and lets the DNA rise over it; here is the number that rises beside the DNA.
export const BURP = 81; // the first frame of that puff
export const RISES = 78; // the first frame of the DNA
export const HIGHEST = FEAST.frames - 1; // it rises until the end

// Digits of the same square dots as the DNA, in its two colours.
const PLUS = '#5fe0e0';
const NUMBER = '#ffc94d';
const DOT = 2;
const SHAPES: Readonly<Record<string, readonly string[]>> = {
  '+': ['...', '.#.', '###', '.#.', '...'],
  0: ['###', '#.#', '#.#', '#.#', '###'], 1: ['.#.', '##.', '.#.', '.#.', '###'], 2: ['###', '..#', '###', '#..', '###'], 3: ['###', '..#', '.##', '..#', '###'], 4: ['#.#', '#.#', '###', '..#', '..#'],
  5: ['###', '#..', '###', '..#', '###'], 6: ['###', '#..', '###', '#.#', '###'], 7: ['###', '..#', '..#', '.#.', '.#.'], 8: ['###', '#.#', '###', '#.#', '###'], 9: ['###', '#.#', '###', '..#', '###'],
};
const STEP = 4 * DOT; // from one digit to the next
const BESIDE = 8; // from the middle of the DNA to the end of the number
const DOWN = 4; // from the top of the DNA to the top of the number, so their middles are level

export type Spot = readonly [middle: number, top: number]; // of the DNA, on the table
export const writeGain = (context: CanvasRenderingContext2D, [middle, top]: Spot, gained: number): void => {
  const words = `+${gained}`;
  const left = middle - BESIDE - words.length * STEP + DOT;
  const dots = words.split('').flatMap((sign, at) => (SHAPES[sign] ?? []).flatMap((row, down) => row.split('').flatMap((dot, across) =>
    (dot === '#' ? [{ x: left + at * STEP + across * DOT, y: top + DOWN + down * DOT, colour: sign === '+' ? PLUS : NUMBER }] : []))));
  context.fillStyle = INK;
  for (const { x, y } of dots) context.fillRect(x - 1, y - 1, DOT + 2, DOT + 2);
  for (const { x, y, colour } of dots) {
    context.fillStyle = colour;
    context.fillRect(x, y, DOT, DOT);
  }
};
