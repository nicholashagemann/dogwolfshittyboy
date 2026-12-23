import { RULES } from './balance.ts';
import type { Genome } from './creature.ts';
import type { Fighter } from './fight.ts';
import { kindOf } from './mind.ts';
import type { MutationId } from './moves.ts';
import type { Stays } from './pack.ts';
import { pick, roll } from './rng.ts';
import type { Dice } from './rng.ts';
import { AREA_IDS } from './species.ts';
import type { AreaId, SpeciesId } from './species.ts';

// A run: what one life has behind it, and what waits for it.
export type Run = {
  dna: number;
  heals: number; // since the last boss: each heal costs more than the one before
  readonly beaten: Record<AreaId, number>;
  readonly last: AreaId; // where the very last boss waits: once the areas have mutated, it stays shut until the other five are beaten
  readonly trophies: SpeciesId[];
  readonly bosses: Genome[]; // each one beaten, in order
  offer: MutationId[];
  readonly eaten: Partial<Record<AreaId, number[]>>; // the fights in an unfinished area you have feasted on
  readonly stays: Partial<Record<AreaId, Stays>>; // who waits there unchanged when you come back to an unfinished area
  rallied: boolean; // the last stand has been bought back
  rare: number[]; // how many areas of round two are behind you where a special cross still waits
};
export type Hunt = { readonly area: AreaId; step: number; readonly foes: readonly Fighter[] }; // three animals, then the boss

// ---------- how far it is ----------
const wins = (run: Run): number[] => AREA_IDS.map((id) => run.beaten[id]);
export const roundOf = (run: Run): number => Math.min(...wins(run));
export const levelIn = (run: Run): number => Math.min(6, 1 + areasBeaten(run));
export const areasBeaten = (run: Run): number => wins(run).reduce((a, b) => a + b, 0);
export const isFinale = (run: Run): boolean => areasBeaten(run) === 2 * AREA_IDS.length - 1;

// How many areas of the round are behind you.
export const depthOf = (run: Run): number => areasBeaten(run) - AREA_IDS.length * roundOf(run);
// The area of the very last boss stays shut until it is the only one left.
export const isShut = (run: Run, id: AreaId): boolean => run.last === id && roundOf(run) > 0 && !isFinale(run);
export const openAreas = (run: Run): AreaId[] => AREA_IDS.filter((id) => run.beaten[id] === roundOf(run) && !isShut(run, id));

// ---------- who waits ----------
export const stay = (run: Run, id: AreaId, step: number, foe: Fighter | undefined): void => { if (foe !== undefined) run.stays[id] = { ...run.stays[id], [step]: foe.creature }; };
export const meetRare = (run: Run): void => { run.rare = run.rare.filter((depth) => depth !== depthOf(run)); }; // no second one comes in its place
// An enemy you flee from stays where it is.
export const turnBack = (run: Run, { area, step }: Hunt, foe: Fighter): void => {
  stay(run, area, step, foe);
  if (kindOf(foe) === 'rare') meetRare(run);
};

// ---------- a new one ----------
// Before which areas of round two a special cross waits: the first or the second, and perhaps the third or the fourth as well.
const rares = (dice: Dice): number[] => [pick(dice, [0, 1]), ...(roll(dice) < RULES.rare ? [pick(dice, [2, 3])] : [])];
// What waits later in the run has dice of its own, so that it says nothing about the first fights.
const LATER = 0x5f3759df;
export const newRun = (dice: Dice, offer: MutationId[]): Run => {
  const later = { seed: dice.seed ^ LATER };
  return {
    dna: 0, heals: 0, beaten: { woods: 0, mountains: 0, jungle: 0, savanna: 0, tundra: 0, delta: 0 }, last: pick(later, AREA_IDS), trophies: [], bosses: [], offer, eaten: {}, stays: {}, rallied: false, rare: rares(later),
  };
};
