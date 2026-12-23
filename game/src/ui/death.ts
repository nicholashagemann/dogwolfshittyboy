import type { Game } from '../rules/game.ts';
import { STAGE } from './brush.ts';
import type { Brush } from './brush.ts';
import { DRIPPED, letterWidths, paintWord } from './extinct.ts';
import type { Pen } from './pen.ts';
import type { At } from './page.ts';

// Your animal is dead. The light goes while what killed it stands over it, then the dark takes them both and one word comes up, bleeding.
const DRAIN = 24; // frames until it is dark
const RISE = { from: 16, length: 22 }; // when the word starts to show, and how long it takes

export type Death = { readonly scene: At<'fight'>; readonly grave: Game['grave']; readonly frame: number }; // grave: the body from the life before, if this was its killer again
export const deathOf = (before: Game, after: Game): Death | null => {
  const last = after.events.at(-1);
  if (before.scene.at !== 'fight' || after.scene.at !== 'lab' || last === undefined) return null;
  return { frame: 0, grave: before.grave, scene: { ...before.scene, fight: last.after } }; // as it was at the very end, killer and all
};

// run: how long the word has been bleeding.
type Mood = { readonly dark: number; readonly word: number; readonly run: number };
const upTo = (value: number): number => Math.min(1, Math.max(0, value));
export const moodAt = (frame: number, calm: boolean): Mood =>
  (calm ? { dark: 1, word: 1, run: DRIPPED } : { dark: upTo(frame / DRAIN), word: upTo((frame - RISE.from) / RISE.length), run: Math.max(0, frame - RISE.from) });

// Over the place, before the animals: the colour drains out, then only a dark red is left.
export const isDark = ({ frame }: Death): boolean => frame >= DRAIN;
export const paintDusk = ({ context }: Brush, dark: number): void => {
  const { canvas } = context;
  context.save();
  context.setTransform(1, 0, 0, 1, 0, 0);
  context.globalAlpha = dark;
  context.globalCompositeOperation = 'saturation';
  context.fillStyle = '#808080';
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.globalCompositeOperation = 'multiply';
  context.fillStyle = '#6b1a22';
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.restore();
};

const NIGHT = '#140509';
// Where each letter starts, with the whole word in the middle of the stage.
export const letterSpots = (widths: readonly number[], gap: number): number[] => {
  const total = widths.reduce((sum, w) => sum + w + gap, -gap);
  return widths.map((_, i) => 292 - total / 2 + widths.slice(0, i).reduce((sum, w) => sum + w + gap, 0));
};
// In the end there is only the word (Nick's choice).
const SPOTS = letterSpots(letterWidths, 12).map(Math.round);
type Night = Pick<Pen, 'rect'> & { readonly context: Pick<CanvasRenderingContext2D, 'save' | 'restore' | 'globalAlpha'> };
export const paintDeath = (pen: Night, { dark, word, run }: Mood): void => {
  const { context } = pen;
  context.save();
  context.globalAlpha = dark * 0.94;
  pen.rect(0, 0, STAGE.panel, STAGE.h, NIGHT);
  pen.rect(STAGE.panel, 0, STAGE.w - STAGE.panel, 14, NIGHT);
  context.globalAlpha = word;
  pen.rect(0, 0, STAGE.w, STAGE.h, NIGHT);
  paintWord(pen, SPOTS, 92, run);
  context.restore();
};
