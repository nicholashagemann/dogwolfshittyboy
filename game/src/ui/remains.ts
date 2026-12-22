import { geneOf, remains, SHEET } from '../art/animal.ts';
import type { Gene } from '../art/animal.ts';
import { hash } from '../places/plot.ts';
import { makeCanvas } from './brush.ts';
import type { Brush } from './brush.ts';
import type { Stand } from './camera.ts';
import type { Game, Hunt } from '../rules/game.ts';

// Your last body, where you left it. Something has been eating. It lies behind the fight, a little smaller because it is further off.
const LIES = { foot: 334, size: 0.82 } as const;
const DUSK = { colour: [38, 24, 44], amount: 0.16 } as const; // so it stays behind the two who are still alive
type Body = { readonly canvas: HTMLCanvasElement; readonly middle: number; readonly half: number };
const BODIES = new WeakMap<Gene, Body>();
const spanOf = (pixels: Uint8ClampedArray): Pick<Body, 'middle' | 'half'> => {
  let [from, to] = [SHEET.w, 0];
  for (let i = 3; i < pixels.length; i += 4) {
    if (pixels[i] === 0) continue;
    from = Math.min(from, (i >> 2) % SHEET.w);
    to = Math.max(to, (i >> 2) % SHEET.w);
  }
  return { middle: Math.round((from + to) / 2), half: (to - from) / 2 };
};
const bodyOf = (gene: Gene): Body => {
  const known = BODIES.get(gene);
  if (known !== undefined) return known;
  const pixels = remains({ ...gene, size: (gene.size ?? 1) * LIES.size });
  for (let i = 0; i < pixels.length; i++) if (i % 4 < 3) pixels[i] = (pixels[i] ?? 0) * (1 - DUSK.amount) + (DUSK.colour[i % 4] ?? 0) * DUSK.amount;
  const canvas = makeCanvas(SHEET.w, SHEET.h);
  canvas.getContext('2d')?.putImageData(new ImageData(pixels, SHEET.w, SHEET.h), 0, 0);
  const body = { canvas, ...spanOf(pixels) };
  BODIES.set(gene, body);
  return body;
};

const BLOOD = ['#4a0a18', '#7a1220'] as const;
const pool = (brush: Brush, x: number, size: number): void => {
  for (const [half, deep, colour] of [[size * 1.04, 5, BLOOD[0]], [size * 0.84, 3, BLOOD[1]]] as const)
    for (let k = -deep; k <= deep; k++) {
      const wide = Math.round(half * Math.sqrt(1 - (k / (deep + 0.6)) ** 2) + (hash(k, half) - 0.5) * 9);
      brush.rect(x - wide, LIES.foot + k, wide * 2, 1, colour);
    }
};
// Between the two noses, where nobody stands in front of it.
const gapIn = ({ you, foe }: Stand): number => Math.round((you.x + you.reach.front * you.growth + foe.x - foe.reach.front) / 2);
export type Remains = { readonly gene: Gene; readonly x: number };
// It is there in the fight with whatever killed you, until you win that.
export const remainsIn = (grave: Game['grave'], { area, step }: Hunt, stand: Stand): Remains | null =>
  (grave?.area === area && grave.step === step ? { gene: geneOf(grave, grave.broken), x: gapIn(stand) } : null);
// Paint it after the place and before the animals. calm: nothing should move.
export const paintRemains = (brush: Brush, lying: Remains | null | undefined, tick: number, calm: boolean): void => {
  if (lying === null || lying === undefined) return;
  const { gene, x } = lying;
  const { canvas, middle, half } = bodyOf(gene);
  pool(brush, x, half);
  brush.context.drawImage(canvas, x - middle, LIES.foot - SHEET.y);
  if (calm) return;
  for (const i of [0, 1, 2]) { // flies
    const angle = tick * (0.21 + i * 0.05) + i * 2.1;
    brush.rect(x + (i - 1) * 22 + Math.cos(angle) * 11, LIES.foot - 38 - i * 4 + Math.sin(angle * 1.7) * 7, 1, 1, '#120c18');
  }
};
