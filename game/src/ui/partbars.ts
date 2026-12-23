import { draw, geneOf, pointsOf, SHEET, woundsOf } from '../art/animal.ts';
import type { Anchors, Gene } from '../art/animal.ts';
import { WORLD } from '../places/plot.ts';
import type { Fight, Side } from '../rules/fight.ts';
import type { Part } from '../rules/moves.ts';
import { INK } from './brush.ts';
import { FIELD, toScreen } from './camera.ts';
import type { Stand } from './camera.ts';
import type { Stage } from './motion.ts';
import type { Choice, Showing } from './page.ts';
import type { Pen } from './pen.ts';
import type { Box } from './pill.ts';
import { placeOf } from './placing.ts';
import { tagsOf } from './tags.ts';
import type { Widget } from './widgets.ts';

// How much is left of your head, legs and tail, on small bars right beside them. Only your own animal has them, the enemy's are on the aim buttons, and only between turns (Nick's choices).
const SIZE = { w: 20, h: 3 };
const OVER = 4; // from the highest point of the head or the tail
const UNDER = 3; // from the ground or the chin
const APART = 1; // from a plate or a label
const MARKER = 9; // room above the head for the arrow of whoever aims at it

// ---------- where the parts are in one drawing ----------
type Point = readonly [ahead: number, up: number]; // from the spot it stands on
type Spots = { readonly head: Point; readonly chin: Point; readonly legs: Point; readonly tail: Point | null };
const ALPHA = 3;
type Picture = Uint8ClampedArray;
const isDrawn = (pixels: Picture, x: number, y: number): boolean => (pixels[(y * SHEET.w + x) * 4 + ALPHA] ?? 0) > 0;
const columns = (middle: number, half: number): number[] => {
  const from = Math.max(0, Math.round(middle - half));
  return Array.from({ length: Math.min(SHEET.w - 1, Math.round(middle + half)) - from + 1 }, (_, i) => from + i);
};
const firstRow = (pixels: Picture, across: readonly number[], until: number = SHEET.y): number => {
  for (let y = 0; y < until; y++) if (across.some((x) => isDrawn(pixels, x, y))) return y;
  return until;
};
// From this row on, up or down, for as long as there is animal: antlers that hang over a tail are not part of it.
const endOf = (pixels: Picture, x: number, from: number, way: 1 | -1, most: number): number => {
  let y = from;
  while (Math.abs(y - from) < most && isDrawn(pixels, x, y + way)) y += way;
  return y;
};

// Whatever is gone from the drawing when the tail is bitten off is the tail, a grown one too. A gorilla has none.
const LEAST = 12;
type Tail = { readonly middle: number; readonly spots: readonly (readonly [x: number, y: number])[] }; // middle: from where it is attached
const TAILS = new WeakMap<Gene, Tail | null>();
const tailOf = (gene: Gene, bitten: Gene): Tail | null => {
  const known = TAILS.get(gene);
  if (known !== undefined) return known;
  const out: Anchors = {};
  const [before, after] = [draw(gene, { tick: 0, out }), draw(bitten, { tick: 0 })];
  const root = out.tail?.[0] ?? SHEET.x;
  const spots: [number, number][] = [];
  for (let i = 0; i < SHEET.w * SHEET.h; i++) if (before[i * 4 + ALPHA] !== 0 && after[i * 4 + ALPHA] === 0) spots.push([i % SHEET.w, Math.floor(i / SHEET.w)]);
  const across = spots.map(([x]) => x);
  const tail = spots.length < LEAST ? null : { spots, middle: (Math.min(root, ...across) + Math.max(root, ...across)) / 2 - root };
  TAILS.set(gene, tail);
  return tail;
};

type Place = readonly [x: number, y: number]; // in the drawing
type Seen = { readonly pixels: Picture; readonly tail: Tail | null; readonly half: number }; // half: of what a bar covers
const BACK = 18; // spikes on its back are lower than this
// Antlers reach far to both sides of a head, so everything well above the back counts, except a tail.
const overHead = ({ pixels, tail, half }: Seen, [x, y]: Place, [middle, belly]: Place): Place => {
  const own = new Set((tail?.spots ?? []).map(([across, down]) => down * SHEET.w + across));
  const crown = pixels.map((value, i) => (own.has(i >> 2) ? 0 : value));
  const back = endOf(pixels, middle, belly, -1, SHEET.h) - BACK;
  const limit = Math.min(back, y);
  const antlers = firstRow(crown, columns(SHEET.x, SHEET.w), limit);
  return [x, Math.min(firstRow(pixels, columns(x, half)), antlers < limit ? antlers : Infinity)]; // a boar carries its head low and has nothing up there
};
const JAW = 12;
const underChin = ({ pixels, half }: Seen, [x, y]: Place): Place => [x, Math.max(y, ...columns(x + half / 2, half / 2).map((across) => endOf(pixels, across, y, 1, JAW)))];
const STUMP = 14;
const overTail = ({ pixels, tail, half }: Seen, [x, y]: Place, isOff: boolean): Place | null => {
  if (tail === null) return null;
  if (isOff) return [x, endOf(pixels, x, y, -1, STUMP)]; // where it was attached
  const middle = Math.round(x + tail.middle);
  const across = columns(middle, half);
  return [middle, Math.min(...tail.spots.filter(([each]) => across.includes(each)).map(([, row]) => row))];
};
const whole = ([x, y]: Place = [SHEET.x, SHEET.y]): Place => [Math.round(x), Math.round(y)];
const fromFeet = ([x, y]: Place): Point => [x - SHEET.x, SHEET.y - y];
type Animal = Fight[Side];
const measured = (fighter: Animal, stage: Stage, half: number): Spots => {
  const broken = woundsOf(fighter);
  const hurt = geneOf(fighter.creature, broken);
  const out: Anchors = {};
  const seen: Seen = { half, pixels: draw(hurt, { ...stage, out }), tail: tailOf(geneOf(fighter.creature), geneOf(fighter.creature, ['tail'])) };
  const { chin } = pointsOf(hurt, stage); // the chin itself: a beard may hang behind the bar
  const tail = overTail(seen, whole(out.tail), broken.includes('tail'));
  return {
    head: fromFeet(overHead(seen, whole(out.head), whole(out.body))), chin: fromFeet(underChin(seen, whole([SHEET.x + chin[0], SHEET.y - chin[1]]))),
    legs: fromFeet([whole(out.legs)[0], SHEET.y]), tail: tail === null ? null : fromFeet(tail),
  };
};
// An animal between two turns stands still for this: its breath does not count.
const HELD = new WeakMap<Gene, Map<string, Spots>>();
const heldSpots = (fighter: Animal, stage: Stage, half: number): Spots => {
  const gene = geneOf(fighter.creature, woundsOf(fighter));
  const known = HELD.get(gene) ?? new Map<string, Spots>();
  HELD.set(gene, known);
  const key = JSON.stringify([stage, half]);
  const spots = known.get(key) ?? measured(fighter, stage, half);
  known.set(key, spots);
  return spots;
};

// ---------- where the bars go ----------
export type Bar = Extract<Widget, { kind: 'bar' }>;
export const touches = ([x, y, w, h]: Box, [left, top, wide, high]: Box, apart = 0): boolean =>
  x < left + wide + apart && left < x + w + apart && y < top + high + apart && top < y + h + apart;
// The plates, the button between them, and the labels under them.
const signsIn = (widgets: readonly Widget[]): Box[] => widgets.flatMap((widget): Box[] => {
  if (widget.kind === 'plate') return [[widget.x, 24, 132, 24], ...tagsOf(widget.fighter, widget.x).map(({ box }) => box)];
  return widget.kind === 'chip' ? [widget.box] : [];
});
const isInPicture = ([x, y, w]: Box): boolean => x >= FIELD.x - 3 && x + w <= FIELD.x + FIELD.w && y >= 24;

const roomy = ([x, y, w, h]: Box): Box => [x, y - MARKER, w, h + MARKER];
// A tail as high as the labels: its bar comes down until it is under them.
const below = (box: Box, signs: readonly Box[]): Box => {
  const [x, y, w, h] = box;
  const lowest = signs.filter((sign) => touches(roomy(box), sign, APART)).map(([, top, , high]) => top + high + APART + MARKER);
  return lowest.length === 0 ? box : below([x, Math.max(y + 1, ...lowest), w, h], signs);
};
const WAITING = { you: { kind: 'waiting' }, foe: { kind: 'waiting' } } as const;
type View = { readonly fight: Fight; readonly stand: Stand; readonly zoom: number };
// Gone while a turn plays, so nothing lies over the attacks, and while the comparison lies over the animals.
export const barsFor = ({ fight, stand, zoom }: View, plates: readonly Widget[], { doing }: Showing, { compare }: Choice): Bar[] => {
  if (doing !== null || compare) return [];
  const signs = signsIn(plates);
  const { you } = fight;
  const { growth } = stand.you;
  const { x, stage } = placeOf({ fight, stand, doing: WAITING, tick: 0 }, 'you');
  const spots = heldSpots(you, stage, ((SIZE.w / 2) * zoom) / growth);
  const beside = ([ahead, up]: Point, by: number): Box => {
    const [middle, y] = toScreen([x + ahead * growth, WORLD.floor - up * growth], zoom);
    return [middle - SIZE.w / 2, y + by, SIZE.w, SIZE.h];
  };
  const above = beside(spots.head, -OVER - SIZE.h);
  const isFree = isInPicture(above) && signs.every((sign) => !touches(roomy(above), sign, APART));
  const boxes: readonly (readonly [Bar['part'], Box | null])[] = [
    ['head', isFree ? above : beside(spots.chin, UNDER)], ['legs', beside(spots.legs, UNDER)], ['tail', spots.tail === null ? null : below(beside(spots.tail, -OVER - SIZE.h), signs)],
  ];
  return boxes.flatMap(([part, box]) => (box !== null && isInPicture(box) ? [{ kind: 'bar', part, full: you.parts[part], under: part === 'legs' || (part === 'head' && !isFree), box }] : []));
};
// The arrow of whoever aims at that part stands on its bar: where that is in the world, middle and top. A bar under the chin leaves it where it was.
const ARROW = 9;
export const arrowOver = (bars: readonly Bar[], part: Part | null, zoom: number): readonly [number, number] | null => {
  const bar = bars.find((each) => each.part === part && part !== 'legs' && !each.under);
  return bar === undefined ? null : [WORLD.middle + (bar.box[0] + SIZE.w / 2 - FIELD.middle) * zoom, WORLD.floor + (bar.box[1] - FIELD.floor) * zoom - ARROW];
};

// ---------- what they look like ----------
const LOST = '#ff6b7d';
const EMPTY = '#5a4f73'; // lighter than the line around it, so the end of the bar shows on dark ground
export const tintOf = (full: number): string => { // the bright one of each pair on the big bar
  if (full > 0.5) return '#8fdc8a';
  return full > 0.25 ? '#ffd268' : '#f27a72';
};
export const paintBar = (pen: Pick<Pen, 'slab' | 'rect'>, { full, box: [x, y, w, h] }: Bar): void => {
  pen.slab([x, y, w, h], INK, h / 2);
  if (full > 0) {
    pen.slab([x + 0.5, y + 0.5, w - 1, h - 1], EMPTY, h / 2 - 0.5);
    pen.slab([x + 0.5, y + 0.5, (w - 1) * full, h - 1], tintOf(full), h / 2 - 0.5);
  } else for (let at = 2; at + 2 < w; at += 4) pen.rect(x + at, y + 1, 2, 1, LOST);
};
