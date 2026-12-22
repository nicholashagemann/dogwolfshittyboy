import { titleOf } from '../rules/creature.ts';
import type { Game } from '../rules/game.ts';
import { AREA_IDS } from '../rules/species.ts';
import { STAGE } from './brush.ts';
import type { Brush } from './brush.ts';
import type { Pen } from './pen.ts';
import { anOf, whereabouts } from './page.ts';
import type { At } from './page.ts';

// Your animal is dead. The light goes, what killed it stands over it, and one word comes up out of the dark.
const EPITAPH = 'Extinct';
const DRAIN = 24; // frames until it is dark
const RISE = { from: 16, length: 22 }; // when the word starts to show, and how long it takes
const DRIFT = 90; // frames over which the letters keep moving apart

export type Death = { readonly scene: At<'fight'>; readonly frame: number };
export const deathOf = (before: Game, after: Game): Death | null => {
  const last = after.events.at(-1);
  if (before.scene.at !== 'fight' || after.scene.at !== 'lab' || last === undefined) return null;
  return { frame: 0, scene: { ...before.scene, fight: last.after } }; // as it was at the very end, killer and all
};

type Mood = { readonly dark: number; readonly word: number; readonly apart: number };
const upTo = (value: number): number => Math.min(1, Math.max(0, value));
export const moodAt = (frame: number, calm: boolean): Mood =>
  (calm ? { dark: 1, word: 1, apart: 0 } : { dark: upTo(frame / DRAIN), word: upTo((frame - RISE.from) / RISE.length), apart: 1 - (1 - upTo((frame - RISE.from) / DRIFT)) ** 2 });

// Over the place, before the animals: the colour drains out, then only a dark red is left.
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

// Under the word: what got you and where, and how far you came.
export const epitaphOf = (scene: At<'fight'>): { readonly words: string; readonly beaten: readonly boolean[] } => ({
  words: `${anOf(titleOf(scene.fight.foe.creature))} got you in the ${whereabouts(scene).place}`,
  beaten: [0, 1].flatMap((round) => AREA_IDS.map((id) => scene.run.beaten[id] > round)),
});
const paintStory = (pen: Pen, scene: At<'fight'>): void => {
  const { words, beaten } = epitaphOf(scene);
  pen.text(words, 292, 106, '#c98f86', { align: 'middle', room: 340 });
  for (const [i, won] of beaten.entries()) pen.slab([292 - beaten.length * 5 + i * 10 + 2, 119, 6, 6], won ? '#d13a3f' : '#7d3540', 3);
  const lies = 'your body is still there';
  const half = (pen.width(lies, { size: 0.9 }) + 12) / 2;
  pen.icon('bone', 292 - half, 129, '#a8746f', 9);
  pen.text(lies, 292 - half + 12, 130, '#a8746f', { size: 0.9 });
};

const SIZE = 4.4;
const NIGHT = '#140509';
export const letterSpots = (widths: readonly number[], apart: number): number[] => {
  const gap = 2 + apart * 10;
  const total = widths.reduce((sum, w) => sum + w + gap, -gap);
  return widths.map((_, i) => 292 - total / 2 + widths.slice(0, i).reduce((sum, w) => sum + w + gap, 0));
};
export const paintDeath = (pen: Pen, scene: At<'fight'>, { dark, word, apart }: Mood): void => {
  const { context } = pen;
  context.save();
  context.globalAlpha = dark * 0.94;
  pen.rect(0, 0, STAGE.panel, STAGE.h, NIGHT);
  pen.rect(STAGE.panel, 0, STAGE.w - STAGE.panel, 14, NIGHT);
  context.globalAlpha = word;
  const letters = EPITAPH.split('');
  const spots = letterSpots(letters.map((letter) => pen.width(letter, { size: SIZE, raw: true })), apart);
  for (const [i, letter] of letters.entries()) pen.text(letter, spots[i] ?? 0, 68, '#d13a3f', { size: SIZE, raw: true });
  paintStory(pen, scene);
  context.restore();
};
