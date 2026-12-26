import { INK } from './brush.ts';
import { DOT, keep, mix } from './dots.ts';
import type { Pen } from './pen.ts';
import type { Box, Skin } from './pill.ts';

// An attack whose part is broken: one hard knock near the upper right corner of its button, and lines running away from it. They lie under the words.
type Point = readonly [number, number];
type Crack = { readonly wide: number; readonly path: readonly Point[] }; // in steps of the stage, on a button of this size; it gets thinner towards its end
const [WIDE, HIGH] = [93, 34];
const CRACKS: readonly Crack[] = [
  { wide: 1.5, path: [[70, 10], [73, 6], [72, 3], [75, 0]] },
  { wide: 1.5, path: [[70, 10], [77, 13], [82, 12], [87, 16], [93, 15]] },
  { wide: 1.5, path: [[70, 10], [66, 16], [68, 20], [63, 26], [65, 30], [62, 34]] },
  { wide: 1.5, path: [[70, 10], [62, 9], [57, 13], [49, 11], [43, 15], [35, 13], [29, 16.5], [24, 14.5], [15, 16.5], [8, 13], [0, 15.5]] },
  { wide: 1, path: [[77, 13], [79, 19], [76, 24], [80, 29], [79, 34]] },
  { wide: 1, path: [[57, 13], [54, 19], [56, 23], [51, 28]] },
  { wide: 1, path: [[63, 26], [57, 28], [54, 32]] },
  { wide: 1, path: [[43, 15], [40, 21], [35, 23], [30, 26], [22, 24.5], [14, 26.5], [9, 25], [4, 31], [5, 34]] },
];
type Dot = (x: number, y: number, thick: number) => void;
const along = ({ path, wide }: Crack, [sx, sy]: Point, put: Dot): void => {
  const steps = path.slice(1).flatMap(([x, y], i): Point[] => {
    const [a, b] = path[i] ?? [x, y];
    const many = Math.ceil(Math.max(Math.abs(x - a) * sx, Math.abs(y - b) * sy) / DOT);
    return Array.from({ length: many }, (_, k): Point => [a + ((x - a) * k) / many, b + ((y - b) * k) / many]);
  });
  for (const [i, [x, y]] of steps.entries()) put(Math.round((x * sx) / DOT), Math.round((y * sy) / DOT), Math.max(1, Math.round((wide / DOT) * (1 - i / steps.length))));
};
// A dark line, with light on its lower side, as on a chipped plate.
export const cracksOn = ({ face, ledge }: Skin, [, , w, h]: Box): HTMLCanvasElement => {
  const [across, down] = [Math.round(w / DOT), Math.round(h / DOT)];
  return keep(`cracks ${face} ${across} ${down}`, [across, down], (context) => {
    const dot = (x: number, y: number, long: number, colour: string): void => {
      context.fillStyle = colour;
      context.fillRect(x, y, long, 1);
    };
    const [dark, light, scale] = [mix(ledge, '#000000', 0.5), mix(face, '#ffffff', 0.38), [w / WIDE, h / HIGH] as const];
    for (const crack of CRACKS) along(crack, scale, (x, y, thick) => { dot(x + thick, y, 1, light); dot(x + thick - 1, y + 1, 1, light); });
    for (const crack of CRACKS) along(crack, scale, (x, y, thick) => { dot(x, y, thick, dark); });
  });
};
// A paper tag hangs from the lower edge: clear of the charge above it and of the next button below.
const TAG = { w: 26, h: 6.5, size: 0.7 };
export const paintTag = (pen: Pen, [x, y, w, h]: Box): void => {
  const [left, top] = [x + w - TAG.w - 6, y + h - 1];
  pen.slab([left - 1, top - 1, TAG.w + 2, TAG.h + 2], INK, 3);
  pen.slab([left, top, TAG.w, TAG.h], '#f3e6cb', 2);
  pen.text('broken', left + TAG.w / 2, top + TAG.h / 2 - 3.5 * TAG.size, '#9c1f33', { size: TAG.size, align: 'middle' });
};
