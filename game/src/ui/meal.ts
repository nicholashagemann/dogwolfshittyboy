import { feast, FEAST, geneOf, lick, LICK, woundsOf } from '../art/animal.ts';
import type { Gene } from '../art/animal.ts';
import { WORLD } from '../places/plot.ts';
import { titleOf } from '../rules/creature.ts';
import { makeCanvas } from './brush.ts';
import { BURP, HIGHEST, RISES, writeGain } from './burp.ts';
import type { Spot } from './burp.ts';
import type { Brush } from './brush.ts';
import { FIELD, pullBack } from './camera.ts';
import { STAND } from './effects.ts';
import type { Effect } from './effects.ts';
import type { At } from './page.ts';
import { trick, TRICK } from './trick.ts';
import type { Action, Game } from '../rules/game.ts';
import { pitchOf } from '../sound/voices.ts';
import type { Cue } from '../sound/voices.ts';

// What it does after a win: it eats what it beat, or licks its wounds. It plays once, over the place it happened, before the hunt goes on.
type Play = (context: CanvasRenderingContext2D, frame: number) => Spot | null | void;
export type Meal = {
  readonly scene: At<'spoils'>; readonly play: Play; readonly table: HTMLCanvasElement; readonly alt: string;
  readonly frame: number; readonly frames: number; readonly voice: 'lick' | 'chew' | 'dodge'; readonly lands: readonly number[]; // lands: when the tongue touches down, or the teeth, or when dinner leaves
  readonly zoom: number; readonly gain: Gain | null;
};
type Gain = { readonly dna: number; readonly at: number }; // what a feast brought, and the frame where it shows
// For a counter that reads the DNA from the scene of the meal, which is from before it: how much to add to that by now.
export type Fed = { readonly frame: number; readonly gain: Gain | null };
export const burpedUp = (meal: Fed | null): number => (meal !== null && meal.gain !== null && meal.frame >= meal.gain.at ? meal.gain.dna : 0);
const BITES = [18, 30, 42, 54, 66]; // the frames where feast.js takes a piece out
const UNDER = 14; // how much of the table is below the floor
const ROOM = FIELD.floor - 20; // from the floor to the strip along the top

// How far back to stand, to fit the widest and tallest thing on the table at that moment.
const needOf = (play: Play, table: HTMLCanvasElement, frame: number): number => {
  const context = table.getContext('2d');
  if (context === null) return 1;
  play(context, frame);
  const { width, height } = table;
  const { data } = context.getImageData(0, 0, width, height);
  let [wide, tall] = [0, 0];
  for (let i = 3; i < data.length; i += 4) {
    if ((data[i] ?? 0) === 0) continue;
    const [x, y] = [(i >> 2) % width, Math.floor((i >> 2) / width)];
    wide = Math.max(wide, Math.abs(x - width / 2));
    tall = Math.max(tall, height - UNDER - y);
  }
  return Math.max((wide * 2 + 16) / FIELD.w, tall / ROOM);
};

const dine = (mine: Gene, theirs: Gene, dna: number): Play => {
  const eats = feast(mine, theirs);
  return (context, frame) => {
    const risen = eats(context, frame);
    if (risen !== null && dna > 0) writeGain(context, risen, dna);
    return risen;
  };
};
// A tall animal burps far above its dinner: stand back until the DNA over it fits as well.
const roomToRise = (play: Play, table: HTMLCanvasElement): number => Math.max(needOf(play, table, 20), needOf(play, table, HIGHEST));

// gained: the DNA a feast brought.
export const startMeal = (scene: At<'spoils'>, does: 'feast' | 'lick' | 'trick', dots: number, gained = 0): Meal | null => {
  const eaten = scene.hunt.foes[scene.hunt.step];
  if (eaten === undefined) return null;
  const { creature } = scene.self;
  const own = titleOf(creature);
  const mine = geneOf(creature, woundsOf(scene.self)); // with every wound it has
  const base = { scene, frame: 0, gain: null };
  if (does === 'lick') { // it reaches highest halfway through a lick, and when it looks up at the end
    const [play, table] = [lick(mine), makeCanvas(LICK.width, LICK.height)];
    return { ...base, play, table, frames: LICK.frames, voice: 'lick', lands: LICK.lands, alt: `${own} is licking its wounds`, zoom: pullBack(Math.max(...[(LICK.lands[0] ?? 0) + 4, LICK.frames - 1].map((frame) => needOf(play, table, frame))), dots) };
  }
  const theirs = geneOf(eaten.creature, woundsOf(eaten));
  if (does === 'trick') {
    const [play, table] = [trick(mine, theirs), makeCanvas(TRICK.width, TRICK.height)];
    return { ...base, play, table, frames: TRICK.frames, voice: 'dodge', lands: [TRICK.up], alt: `${own} was tricked, it got away`, zoom: pullBack(Math.max(...[TRICK.lean, TRICK.up + 3].map((frame) => needOf(play, table, frame))), dots) };
  }
  const [play, table] = [dine(mine, theirs, gained), makeCanvas(FEAST.width, FEAST.height)];
  return { ...base, play, table, gain: gained > 0 ? { dna: gained, at: RISES } : null, frames: FEAST.frames, voice: 'chew', lands: BITES, alt: `${own} is eating`, zoom: pullBack(roomToRise(play, table), dots) };
};
const dnaIn = ({ scene }: Game): number => ('run' in scene ? scene.run.dna : 0);
export const mealAfter = (before: Game, after: Game, { do: does }: Action, dots: number): Meal | null => {
  if (before.scene.at !== 'spoils' || (does !== 'feast' && does !== 'lick')) return null;
  return startMeal(before.scene, does === 'feast' && after.scene.at === 'spoils' && after.scene.tricked ? 'trick' : does, dots, dnaIn(after) - dnaIn(before));
};
export const saysOf = (meal: Meal | null): Effect[] => (meal !== null && meal.voice === 'dodge' && meal.frame === TRICK.up
  ? [{ kind: 'said', on: 'foe', tone: 'stand', words: 'played dead', x: FIELD.middle + 98, y: 126, span: [FIELD.middle, FIELD.x + FIELD.w - 3], life: STAND }] : []);
export const chew = (meal: Meal): Meal | null => (meal.frame + 1 >= meal.frames ? null : { ...meal, frame: meal.frame + 1 });
const soundIn = ({ voice, frame, lands }: Meal): Cue['voice'] | null => {
  if (voice === 'chew' && frame === BURP) return 'burp';
  return lands.includes(frame) ? voice : null;
};
export const noiseOf = (meal: Meal | null): Cue[] => {
  const voice = meal === null ? null : soundIn(meal);
  return meal === null || voice === null ? [] : [{ voice, pitch: pitchOf(meal.scene.self.creature) }];
};

export const paintMeal = ({ context }: Brush, { play, table, frame }: Meal): void => {
  const own = table.getContext('2d');
  if (own === null) return;
  play(own, frame);
  context.drawImage(table, WORLD.middle - table.width / 2, WORLD.floor + UNDER - table.height);
};
