import type { Pen } from './pen.ts';

// The word at the end, in dots as big as they come, and it bleeds (Nick's choice).
type Ink = Pick<Pen, 'rect'>;
const BIG = 5; // steps of the stage for each dot
const TALL = 9;
const COLOURS: Readonly<Record<string, string>> = { '#': '#d13a3f', l: '#ee6058', o: '#8a1f2c' };
const E = ['llllll', '######', '##....', '#####.', '#####.', '##....', '##....', '######', 'oooooo'];
const X = ['......', '......', '......', 'll..ll', '.####.', '..##..', '.####.', '##..##', 'oo..oo'];
const T = ['....', '.ll.', '.##.', 'l##l', '####', '.##.', '.##.', '.###', '.ooo'];
const I = ['ll', '##', '..', 'll', '##', '##', '##', '##', 'oo'];
const N = ['......', '......', '......', '#llll.', '######', '##..##', '##..##', '##..##', 'oo..oo'];
const C = ['.....', '.....', '.....', '.llll', '#####', '##...', '#####', '.####', '.oooo'];
const WORD = [E, X, T, I, N, C, T] as const;
export const letterWidths: readonly number[] = WORD.map(([top = '']) => top.length * BIG);

// Where the blood runs: which letter, which of its columns, from which row, how far, and when it starts.
type Drip = { readonly letter: number; readonly column: number; readonly row: number; readonly long: number; readonly from: number };
const drip = (letter: number, column: number, row: number, long: number, from: number): Drip => ({ letter, column, row, long, from });
const DRIPS: readonly Drip[] = [
  drip(0, 1, TALL, 5, 6), drip(0, 4, TALL, 2, 30), drip(0, 3, 5, 1, 18), drip(1, 0, TALL, 3, 22), drip(1, 5, TALL, 1, 44), drip(2, 2, TALL, 6, 0),
  drip(3, 0, TALL, 2, 36), drip(4, 1, TALL, 4, 12), drip(4, 5, TALL, 7, 26), drip(5, 2, TALL, 2, 8), drip(5, 4, TALL, 4, 40), drip(6, 1, TALL, 3, 16), drip(6, 3, TALL, 1, 50),
];
const RUNS = 9; // frames for each dot it runs down
const paintDrip = (pen: Ink, { row, long, from }: Drip, [x, top]: readonly [number, number], frame: number): void => {
  const gone = Math.max(0, frame - from) / RUNS;
  const now = Math.min(long, Math.floor(gone));
  const y = top + row * BIG;
  for (let k = 0; k < now; k++) pen.rect(x, y + k * BIG, BIG, BIG, k === now - 1 ? '#d13a3f' : '#a82a34');
  if (now === long && row === TALL) { // it is full: every so often a drop lets go
    const fall = (gone - long) % 22;
    if (fall > 14) pen.rect(x, y + (long + Math.floor((fall - 14) ** 2 / 3)) * BIG, BIG, BIG, '#d13a3f');
  }
};
// Everything has run as far as it goes: the frame to give when nothing should move.
export const DRIPPED = 130;
const paintLetter = (pen: Ink, rows: readonly string[], x: number, top: number): void => {
  for (const [j, row] of rows.entries())
    for (let k = 0; k < row.length; k++) {
      const colour = COLOURS[row.charAt(k)];
      if (colour !== undefined) pen.rect(x + k * BIG, top + j * BIG, BIG, BIG, colour);
    }
};
// spots: where each letter starts.
export const paintWord = (pen: Ink, spots: readonly number[], top: number, frame: number): void => {
  for (const [i, rows] of WORD.entries()) paintLetter(pen, rows, spots[i] ?? 0, top);
  for (const each of DRIPS) paintDrip(pen, each, [(spots[each.letter] ?? 0) + each.column * BIG, top], frame);
};
