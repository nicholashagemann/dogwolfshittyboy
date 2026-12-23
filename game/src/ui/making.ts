import { geneOf, reachOf, SHEET } from '../art/animal.ts';
import { hoseAt, PLATE } from '../places/lab.ts';
import type { Creature } from '../rules/creature.ts';
import { CREAM, GOLD, INK } from './brush.ts';
import type { Pen } from './pen.ts';
import { crisp, fitIn, glowOf, stillOf } from './pods.ts';

// The making of a cross: both pods run dry, light goes along the hoses, a flash, and there it stands.
const MADE = 16; // frames until it is done
const [DRY, FLASH, STANDS] = [10, 9, 12]; // when the pods are empty, when it flashes, and from when the animal is there
const BRIGHT = [0.35, 0.8, 1, 0.9, 0.55, 0.25];
export const drainedAt = (brew: number | null): number => (brew === null ? 0 : Math.min(1, brew / DRY));

const paintLight = (pen: Pen, frame: number): void => {
  for (const side of [0, 1] as const) {
    for (let i = 0; i < 7; i++) {
      const t = frame / DRY - i * 0.09;
      if (t <= 0 || t >= 1) continue;
      const [x, y] = hoseAt(side, t);
      pen.slab([x - 1, y, 5, 5], glowOf(side), 2.5);
    }
  }
};
const paintFlash = (pen: Pen, frame: number): void => {
  const bright = BRIGHT[frame - FLASH];
  if (bright === undefined) return;
  const { x, lamp, floor, half } = PLATE;
  pen.context.save();
  pen.context.globalAlpha = bright;
  pen.slab([x - half, lamp + 6, half * 2, floor - lamp], '#fffbe0', 40);
  pen.context.restore();
};
const SHADOWS = new Map<HTMLCanvasElement, HTMLCanvasElement>();
// Only its shape: what it is stays a secret until it has been made once.
const shadowOf = (still: HTMLCanvasElement): HTMLCanvasElement => {
  const known = SHADOWS.get(still);
  if (known !== undefined) return known;
  if (SHADOWS.size > 20) SHADOWS.clear();
  const canvas = document.createElement('canvas');
  [canvas.width, canvas.height] = [still.width, still.height];
  const context = canvas.getContext('2d');
  if (context !== null) {
    context.drawImage(still, 0, 0);
    Object.assign(context, { globalCompositeOperation: 'source-in', fillStyle: '#0c0816' });
    context.fillRect(0, 0, canvas.width, canvas.height);
  }
  SHADOWS.set(still, canvas);
  return canvas;
};

// What the cross is called and how many points it has, or in red why it cannot be made.
const paintWords = (pen: Pen, words: string, trouble: boolean): void => {
  const w = pen.width(words) + 16;
  pen.slab([PLATE.x - w / 2, PLATE.lamp - 16, w, 13], INK, 5);
  pen.text(words, PLATE.x, PLATE.lamp - 13.4, trouble ? '#ff9a8c' : CREAM, { align: 'middle' });
};
const paintStanding = (pen: Pen, creature: Creature, hidden: boolean, tick: number): void => {
  const { x, lamp, floor, half } = PLATE;
  const reach = reachOf(geneOf(creature));
  const size = crisp(pen, fitIn(reach, [half * 2 + 40, floor - lamp - 22]));
  const left = x + Math.round(((reach.back - reach.front) / 2) * size) - SHEET.x * size;
  const still = stillOf(creature, tick);
  pen.picture(hidden ? shadowOf(still) : still, [left, floor - 1 - SHEET.y * size, SHEET.w * size, SHEET.h * size]);
  if (hidden) pen.text('?', x, floor - reach.top * size - 12, GOLD, { align: 'middle', size: 1.4 });
};
// creature: null while nothing can stand there. unseen: a special cross that was never made. brew: how far the making is, or null before it.
export type PodCross = { readonly creature: Creature | null; readonly unseen: boolean; readonly brew: number | null; readonly words: string; readonly trouble: boolean; readonly tick: number };
export const paintPodCross = (pen: Pen, { creature, unseen, brew, words, trouble, tick }: PodCross): void => {
  if (creature !== null && (brew === null || brew >= STANDS)) paintStanding(pen, creature, unseen && (brew ?? 0) < MADE, tick);
  if (brew !== null) {
    paintLight(pen, brew);
    paintFlash(pen, brew);
  }
  if (words !== '') paintWords(pen, words, trouble);
};
