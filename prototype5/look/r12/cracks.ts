// An attack button whose body part is broken: it still works, at half strength. Three looks. Drawn with the game's own button code, so only the cracks and the tag are new.
import { INK, makeCanvas } from '../../../game/src/ui/brush.ts';
import { mix } from '../../../game/src/ui/dots.ts';
import { markFor, markOn } from '../../../game/src/ui/marks.ts';
import { paintAttack } from '../../../game/src/ui/attack.ts';
import { LINE, MOVES, PICKED, paintPill } from '../../../game/src/ui/pill.ts';
import type { Box, Skin, Touch } from '../../../game/src/ui/pill.ts';
import type { Pen } from '../../../game/src/ui/pen.ts';
import type { Of } from '../../../game/src/ui/widgets.ts';

export type Broken = 'thin' | 'chips' | 'split';
type Point = readonly [number, number];
const DOT = 0.5; // two dots to a unit, like every drawing on a button
type Crack = { readonly path: readonly Point[]; readonly wide: number }; // in units, from the upper left corner of a button of 93 by 34; it gets thinner towards its end
type Look = { readonly cracks: readonly Crack[]; readonly chips: readonly (readonly Point[])[] };
const LOOKS: Readonly<Record<Broken, Look>> = {
  // one hard knock near the upper right corner, and lines running away from it
  thin: { chips: [], cracks: [
    { wide: 1.5, path: [[70, 10], [73, 6], [72, 3], [75, 0]] }, { wide: 1.5, path: [[70, 10], [77, 13], [82, 12], [87, 16], [93, 15]] },
    { wide: 1.5, path: [[70, 10], [66, 16], [68, 20], [63, 26], [65, 30], [62, 34]] }, { wide: 1.5, path: [[70, 10], [62, 9], [57, 13], [49, 11], [43, 15], [35, 13], [29, 16.5], [24, 14.5], [15, 16.5], [8, 13], [0, 15.5]] },
    { wide: 1, path: [[77, 13], [79, 19], [76, 24], [80, 29], [79, 34]] }, { wide: 1, path: [[57, 13], [54, 19], [56, 23], [51, 28]] }, { wide: 1, path: [[63, 26], [57, 28], [54, 32]] }, { wide: 1, path: [[43, 15], [40, 21], [35, 23], [30, 26], [22, 24.5], [14, 26.5], [9, 25], [4, 31], [5, 34]] },
  ] },
  // pieces gone from the edge, each with a crack or two behind it
  chips: { chips: [[[62, 0], [64, 3.5], [68, 2.5], [71, 5.5], [75, 3], [78, 0]], [[93, 19], [89.5, 21], [90.5, 24], [87, 27], [89, 34], [93, 34]], [[26, 34], [28, 31], [32, 32], [35, 29.5], [39, 34]], [[0, 9], [3, 11], [2.5, 15], [0, 17]]], cracks: [
    { wide: 1.5, path: [[71, 5], [69, 10], [72, 15], [68, 20], [70, 24]] }, { wide: 1, path: [[64, 3], [58, 7], [55, 6], [50, 11]] }, { wide: 1.5, path: [[88, 26], [82, 24], [78, 27], [71, 25]] },
    { wide: 1.5, path: [[35, 30], [38, 25], [35, 20], [40, 15]] }, { wide: 1, path: [[3, 13], [8, 15], [12, 13], [17, 17]] },
  ] },
  // one break right through
  split: { chips: [], cracks: [
    { wide: 3, path: [[64, -1], [60, 6], [65, 11], [59, 17], [63, 23], [57, 29], [60, 37]] }, { wide: 1.5, path: [[65, 11], [72, 13], [76, 10], [83, 13]] }, { wide: 1, path: [[59, 17], [51, 16], [47, 20], [40, 18]] },
    { wide: 1.5, path: [[63, 23], [70, 25], [74, 22], [80, 26], [84, 34]] }, { wide: 1, path: [[57, 29], [50, 27], [46, 31]] },
  ] },
};
const along = ({ path, wide }: Crack, put: (x: number, y: number, thick: number) => void): void => {
  const steps = path.slice(1).flatMap(([x, y], i) => { const [a, b] = path[i] ?? [x, y]; const n = Math.ceil(Math.max(Math.abs(x - a), Math.abs(y - b)) / DOT); return Array.from({ length: n }, (_, k): Point => [a + (x - a) * k / n, b + (y - b) * k / n]); });
  for (const [i, [x, y]] of steps.entries()) put(Math.round(x / DOT), Math.round(y / DOT), wide >= 3 ? wide / DOT : Math.max(1, Math.round(wide / DOT * (1 - i / steps.length))));
};
const inside = (shape: readonly Point[], x: number, y: number): boolean => shape.reduce((is, [ax, ay], i) => { const [bx, by] = shape[(i + 1) % shape.length] ?? [ax, ay]; return (ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax ? !is : is; }, false);

// What lies on the face, under the words: a dark line with light on its lower side, as on a chipped plate.
const drawing = (look: Look, { face, ledge }: Skin, [, , w, h]: Box): HTMLCanvasElement => {
  const canvas = makeCanvas(Math.round(w / DOT), Math.round(h / DOT)), context = canvas.getContext('2d');
  if (context === null) return canvas;
  const [sx, sy] = [w / 93, h / 34], dark = mix(ledge, '#000000', 0.5), light = mix(face, '#ffffff', 0.38), dot = (x: number, y: number, colour: string): void => { context.fillStyle = colour; context.fillRect(x, y, 1, 1); };
  const scaled = look.cracks.map(({ path, wide }): Crack => ({ wide, path: path.map(([x, y]) => [x * sx, y * sy]) }));
  for (const crack of scaled) along(crack, (x, y, thick) => { dot(x + thick, y, light); dot(x + thick - 1, y + 1, light); });
  for (const crack of scaled) along(crack, (x, y, thick) => { for (let k = 0; k < thick; k++) dot(x + k, y, dark); });
  return canvas;
};
// Pieces that are gone: over the rim, so the edge itself is broken.
const holes = (look: Look, { face, ledge }: Skin, [, , w, h]: Box): HTMLCanvasElement => {
  const canvas = makeCanvas(Math.round(w / DOT), Math.round(h / DOT)), context = canvas.getContext('2d');
  if (context === null) return canvas;
  const lost = (x: number, y: number): boolean => look.chips.some((shape) => inside(shape, (x + 0.5) * DOT * 93 / w, (y + 0.5) * DOT * 34 / h));
  for (let y = 0; y < canvas.height; y++) for (let x = 0; x < canvas.width; x++) {
    if (lost(x, y)) { context.fillStyle = lost(x, y - 1) && lost(x - 1, y) || y === 0 ? mix(ledge, '#000000', 0.55) : INK; context.fillRect(x, y, 1, 1); }
    else if (lost(x, y - 1) || lost(x - 1, y) || lost(x + 1, y) || lost(x, y + 1)) { context.fillStyle = mix(face, '#ffffff', 0.5); context.fillRect(x, y, 1, 1); }
  }
  return canvas;
};
// A paper tag hanging from the lower edge: clear of the charge above it and of the next button below.
const TAG = { w: 26, h: 6.5, size: 0.7 };
const paintTag = (pen: Pen, [x, y, w, h]: Box): void => {
  const [left, top] = [x + w - TAG.w - 6, y + h - 1];
  pen.slab([left - 1, top - 1, TAG.w + 2, TAG.h + 2], INK, 3);
  pen.slab([left, top, TAG.w, TAG.h], '#f3e6cb', 2);
  pen.text('Broken', left + TAG.w / 2, top + TAG.h / 2 - 3.5 * TAG.size, '#9c1f33', { size: TAG.size, align: 'middle' });
};

export const paintBroken = (pen: Pen, card: Of<'card'>, how: Broken, touch: Touch = 'none', tag = true): void => {
  if (card.move === null) return;
  const { move, title } = card, skin = card.on ? PICKED : MOVES[move], look = LOOKS[how];
  const face = paintPill(pen, card.box, skin, touch, (box) => { pen.dots(markOn(markFor(move, title), skin, Math.round(box[3] / DOT)), box[0], box[1]); pen.dots(drawing(look, skin, box), box[0], box[1]); });
  const [x, y, w, h] = face;
  if (look.chips.length > 0) pen.inside([x + LINE, y + LINE, w - LINE * 2, h - LINE * 2], 8, () => { pen.dots(holes(look, skin, face), x, y); });
  if (how === 'split') { const [first] = look.cracks; if (first) along(first, (a, b, thick) => { if (b * DOT < 2.5 || b * DOT > h - 3) pen.rect(x + a * DOT * w / 93, y + b * DOT * h / 34, thick * DOT, DOT, INK); }); }
  // Half its power, rounded, in red on ink: red on a red card would be lost.
  const half = card.note === '' ? '' : String(Math.round(Number(card.note) / 2));
  paintAttack(pen, { ...card, note: half }, face, skin);
  if (half !== '') { const wide = pen.width(half); pen.slab([x + 87 - wide - 2, y + 2.5, wide + 4, 9.5], INK, 2); pen.text(half, x + 87, y + 7.3 - 3.5, '#ff6b78', { align: 'right' }); }
  if (tag) paintTag(pen, face);
};
