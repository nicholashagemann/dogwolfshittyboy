import type { Stat } from '../src/rules/species.ts';
import data from './results.json' with { type: 'json' };

// Everything that was measured, and what is being tested: balance writes results.json, the page only reads it. What is a rule is never in it.
// null means not measured. A commit is the last change to the rules that the measured game had. Dates are YYYY-MM-DD.
type Percent = number | null;
type Measured = { readonly date: string; readonly commit: string; readonly note: string };
type Fights = Measured & { readonly fights: number; readonly plusMinus: { readonly duel: Percent; readonly boss: Percent } };
export type Rate = { readonly percent: Percent; readonly plusMinus: Percent; readonly lives: number | null };
export type Build = Readonly<Record<'head' | 'body' | 'legs' | 'tail' | 'senses' | 'special', string>>;
type Played = Rate & { readonly build: Build };
export type Dated = Omit<Measured, 'commit'> & { readonly commit?: string | undefined };
// Without a commit these are proposals, played with rules that are not in the game.
type Lines = Dated & { readonly rows: readonly (Rate & { readonly id: string; readonly stats: Readonly<Record<Stat, number>> })[] };
export type Results = {
  readonly updated: string;
  readonly caps: { readonly soft: number; readonly hard: number };
  readonly winRates: Measured & { readonly rows: readonly (Rate & { readonly kind: string; readonly aim?: readonly number[] | undefined; readonly goal?: string | undefined })[] }; // no aim: nobody set a target
  readonly starters: Measured & { readonly lives: number; readonly rows: readonly { readonly id: string; readonly none: Percent; readonly any: Percent; readonly best: Percent }[] };
  readonly stats: Fights & { readonly rows: readonly { readonly stat: string; readonly duel: Percent; readonly boss: Percent }[] };
  readonly mutations: Fights & { readonly rows: readonly { readonly id: string; readonly duel: Percent; readonly boss: Percent; readonly view: string; readonly change?: string | undefined }[] };
  readonly animals?: (Measured & { readonly rows: readonly (Rate & { readonly id: string })[] }) | undefined;
  readonly lines?: Lines | undefined; // one fixed line of stats for each special cross
  readonly specials?: (Measured & { readonly rows: readonly (Played & { readonly id: string })[] }) | undefined; // only the strongest builds: used until there are lines
  readonly testing: readonly { readonly what: string; readonly since: string }[];
  readonly waiting: readonly { readonly question: string; readonly since: string }[];
};
export const results: Results = data;
