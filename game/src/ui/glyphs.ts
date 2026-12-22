import { keep } from './dots.ts';
import data from './dots.json' with { type: 'json' };

// The letters: Fredoka cut into dots, the small sizes drawn by hand (prototype5/look/font). A size is never stretched, so words that are too long get the next size down.
type Font = { readonly cap: number; readonly glyphs: Readonly<Record<string, string>> };
const FONTS = data.letters satisfies Record<string, Font>;
export type Role = keyof typeof FONTS;
const ROLES = ['tiny', 'small', 'name', 'head', 'title', 'big', 'huge'] as const satisfies readonly Role[];
const LARGEST: Readonly<Record<Role, number>> = { tiny: 0.74, small: 0.95, name: 1.2, head: 1.6, title: 2, big: 4, huge: Infinity }; // the old sizes each one stands for
export const roleFor = (size: number): Role => ROLES.find((role) => size <= LARGEST[role]) ?? 'huge';
const fontOf = (role: Role): Font => FONTS[role];
export const capOf = (role: Role): number => FONTS[role].cap;

type Glyph = { readonly top: number; readonly rows: readonly string[] };
const CUT = new Map<string, Glyph | null>();
const glyphOf = (role: Role, letter: string): Glyph | null => {
  const key = role + letter;
  const known = CUT.get(key);
  if (known !== undefined) return known;
  const [top, art] = fontOf(role).glyphs[letter]?.split(' ') ?? [];
  const glyph = top === undefined || art === undefined ? null : { top: Number(top), rows: art.split('/') };
  CUT.set(key, glyph);
  return glyph;
};
export const hasLetter = (role: Role, letter: string): boolean => letter === ' ' || glyphOf(role, letter) !== null;

// One gap between all letters, a little less where their shapes leave a hole.
const between = (a: Glyph, b: Glyph, gap: number): number => {
  let near = Infinity;
  for (const [j, row] of a.rows.entries()) {
    for (const k of [-1, 0, 1]) {
      const next = b.rows[b.top - a.top + j + k]?.indexOf('#') ?? -1;
      if (next >= 0 && row.includes('#')) near = Math.min(near, row.length - 1 - row.lastIndexOf('#') + next);
    }
  }
  return gap - (near === Infinity ? 0 : Math.min(near, Math.ceil(gap * 0.7)));
};
type Laid = { readonly wide: number; readonly spots: readonly (readonly [x: number, glyph: Glyph])[] };
const layOut = (role: Role, words: string): Laid => {
  const cap = capOf(role);
  const gap = Math.max(1, Math.round(cap / 8));
  const spots: [number, Glyph][] = [];
  let [x, last]: [number, Glyph | null] = [0, null];
  for (const letter of words) {
    const glyph = letter === ' ' ? null : glyphOf(role, letter) ?? glyphOf(role, '?');
    if (glyph === null) x += letter === ' ' ? Math.max(2, Math.round(cap * 0.38)) : 0;
    else {
      if (x > 0) x += last === null ? gap : between(last, glyph, gap);
      spots.push([x, glyph]);
      x += glyph.rows[0]?.length ?? 0;
    }
    last = glyph;
  }
  return { wide: x, spots };
};
const WIDTHS = new Map<string, number>();
export const wideIn = (role: Role, words: string): number => {
  const key = `${role} ${words}`;
  const wide = WIDTHS.get(key) ?? layOut(role, words).wide;
  WIDTHS.set(key, wide);
  return wide;
};
// The largest size that fits, never above the one that was asked for.
export const fitting = (role: Role, words: string, room: number): Role =>
  ROLES.slice(0, ROLES.indexOf(role) + 1).findLast((each) => wideIn(each, words) <= room) ?? 'tiny';

const RIM = 2; // the dark line around letters that lie on a picture
const ROUND = Array.from({ length: (RIM * 2 + 1) ** 2 }, (_, i) => [(i % (RIM * 2 + 1)) - RIM, Math.floor(i / (RIM * 2 + 1)) - RIM] as const).filter(([a, b]) => a * a + b * b <= RIM * RIM + 0.5);
const DEEP = 0.4; // how far a letter may hang below its line, for the size of its capitals
export type Written = { readonly image: HTMLCanvasElement; readonly left: number; readonly base: number }; // where the words start in the picture, and the line they stand on
export const write = (role: Role, words: string, colour: string, edge = ''): Written => {
  const cap = capOf(role);
  const base = Math.ceil(cap * 1.25) + RIM;
  const { wide, spots } = layOut(role, words);
  const image = keep(`${role} ${colour} ${edge} ${words}`, [wide + RIM * 2, base + Math.ceil(cap * DEEP) + RIM], (context) => {
    const lay = (dx: number, dy: number): void => {
      for (const [x, { top, rows }] of spots) {
        for (const [j, row] of rows.entries()) for (const { 0: { length }, index } of row.matchAll(/#+/g)) context.fillRect(RIM + x + index + dx, base - top + j + dy, length, 1);
      }
    };
    context.fillStyle = edge;
    if (edge !== '') for (const [dx, dy] of ROUND) lay(dx, dy);
    context.fillStyle = colour;
    lay(0, 0);
  });
  return { image, left: RIM, base };
};
