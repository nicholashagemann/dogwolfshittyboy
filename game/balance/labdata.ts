import type { SpeciesId } from '../src/rules/species.ts';
import type { Tone } from './html.ts';

// The lab that is planned, where a cross is partly luck: what was measured for it, and what you ruled. None of it is in the game, so it is typed here and not read from the rules.
// A share of runs won with its measuring error, both in percent.
export type Won = readonly [percent: number, plusMinus: number];
type Grade = { readonly pair: string; readonly safe: Won; readonly risky: Won };
type Total = { readonly total: number; readonly wins: number; readonly runs: number; readonly safe: number | null; readonly risky: number | null }; // null: no runs with this total
type Kept = { readonly build: string; readonly from: number; readonly to: number };
type Trick = { readonly trick: string; readonly brings: string; readonly state: readonly [words: string, tone: Tone]; readonly how: string };

type Lab = {
  readonly ruled: string; readonly runs: number;
  readonly grades: readonly Grade[]; readonly gradeNotes: readonly string[];
  readonly totals: readonly Total[]; readonly totalNotes: readonly string[];
  readonly kept: readonly Kept[]; readonly higher: Readonly<Record<'safe' | 'risky', Won>>;
  readonly tricks: readonly Trick[];
};
export const LAB: Lab = {
  ruled: '2026-12-23', // the day you kept the totals, three great partners for each animal, and power only for a beaten boss
  runs: 1810,
  // The first row is the one the totals are judged by.
  grades: [
    { pair: 'Great, with the better of its two abilities', safe: [24, 7], risky: [38, 7] },
    { pair: 'Great, both abilities averaged', safe: [18, 5], risky: [34, 6] },
    { pair: 'Good, averaged', safe: [15, 6], risky: [15, 6] },
    { pair: 'Fair, averaged', safe: [18, 8], risky: [10, 7] },
    { pair: 'Poor, averaged', safe: [14, 8], risky: [11, 7] },
  ],
  gradeNotes: [
    'A risky build is clearly better only for great pairs. For the others a safe build is as good or a little better.',
    'Good, fair and poor pairs cannot be told apart in these fights. Only a great pair feels different.',
    'The 14 great pairs that had no safe build before: safe 9% ±7, risky 27% ±12. Offering them a safe build gives nothing away.',
  ],
  totals: [
    { total: 16, wins: 3, runs: 61, safe: null, risky: 3 },
    { total: 17, wins: 9, runs: 264, safe: 8, risky: 12 },
    { total: 18, wins: 18, runs: 549, safe: 16, risky: 20 },
    { total: 19, wins: 32, runs: 644, safe: 30, risky: 34 },
    { total: 20, wins: 53, runs: 260, safe: 55, risky: 52 },
    { total: 21, wins: 72, runs: 32, safe: null, risky: 72 },
  ],
  totalNotes: [
    'The runs with 20 and 21 points are all great pairs.',
    'Safe builds with 20 points and risky builds with 21 come from the trial with every total one point higher. With the totals you kept, a safe build stops at 19 and a risky one at 20.',
    'The 21 rests on 32 runs, so it is a rough number (55 to 84%).',
  ],
  kept: [
    { build: 'Safe build, any pair', from: 17, to: 19 },
    { build: 'Risky build, great pair', from: 18, to: 20 },
    { build: 'Risky build, good pair', from: 17, to: 19 },
    { build: 'Risky build, fair pair', from: 16, to: 18 },
    { build: 'Risky build, poor pair', from: 16, to: 17 },
  ],
  // Great pairs with the better ability, had every total been one point higher.
  higher: { safe: [43, 8], risky: [54, 8] },
  tricks: [
    { trick: 'Making the same cross again, or loading the game again, for better luck', brings: 'Nothing.', state: ['Planned, not built', 'quiet'], how: 'The same pair, parts and choice always give the same cross.' },
    { trick: 'Turning crosses down until one with 20 points comes', brings: 'With three great pairs on risky builds, a cross with 20 points comes in 49% of the lab’s charges instead of 20%. Wins go from about 36% to about 45%.', state: ['Partly closed', 'warn'], how: 'Every cross you turn down uses up both of its animals. It takes six animals from three great pairs, so it has to be earned.' },
    { trick: 'Knowing the hidden rules', brings: 'A pair picked blindly wins 13 to 15%. A great pair on a risky build wins 34%, or 38% with the better ability.', state: ['Open on purpose', 'quiet'], how: 'That is learning the game.' },
    { trick: 'Always crossing two roaring animals', brings: 'Nothing. Great pairs of two roaring animals win 32% ±12 on a risky build, other great pairs 40% ±8.', state: ['Closed', 'good'], how: '' },
    { trick: 'Choosing parts so that a safe build has a certain ability', brings: 'It is counted in the safe numbers above.', state: ['Open, harmless', 'quiet'], how: 'A safe build still wins less than a risky one for great pairs.' },
    { trick: 'Dying on purpose to charge the lab again', brings: 'Not measured.', state: ['Planned, not built', 'quiet'], how: 'The lab recharges only when you beat a boss.' },
    { trick: 'Throwing away weak animals', brings: 'Nothing. A cross of two weak animals does not improve the next one.', state: ['Closed', 'good'], how: '' },
  ],
};

// Which animals cross well. great: its three great partners. good: the same call and a close size. fair and poor: how many of the others.
// Size, call and leg attack are the game's own, and the unique partner is the one it has a special cross with, so neither is repeated here.
type Partners = { readonly great: readonly SpeciesId[]; readonly good: readonly SpeciesId[]; readonly fair: number; readonly poor: number };
export const PARTNERS: Readonly<Record<SpeciesId, Partners>> = {
  dog: { great: ['wolverine', 'snowleopard', 'honeybadger'], good: ['pig', 'boar', 'cougar', 'wombat', 'cheetah'], fair: 10, poor: 28 },
  cat: { great: ['skunk', 'lynx', 'armadillo'], good: ['goat', 'porcupine', 'opossum', 'capybara', 'hare'], fair: 9, poor: 29 },
  horse: { great: ['bighorn', 'buffalo', 'zebra'], good: ['anteater', 'sable'], fair: 16, poor: 25 },
  bull: { great: ['pig', 'bison', 'muskox'], good: ['moose', 'boar', 'cougar', 'cheetah', 'camel', 'daeodon', 'snowleopard', 'rhino'], fair: 10, poor: 25 },
  goat: { great: ['bighorn', 'capybara', 'hare'], good: ['cat', 'skunk', 'porcupine', 'opossum', 'lynx', 'anteater', 'armadillo'], fair: 6, poor: 30 },
  pig: { great: ['bull', 'boar', 'camel'], good: ['dog', 'cougar', 'wombat', 'cheetah', 'muskox', 'snowleopard'], fair: 10, poor: 27 },
  wolf: { great: ['spidermonkey', 'hyena', 'arcticfox'], good: [], fair: 13, poor: 30 },
  moose: { great: ['camel', 'daeodon', 'rhino'], good: ['bull', 'bison', 'muskox'], fair: 10, poor: 30 },
  skunk: { great: ['cat', 'opossum', 'armadillo'], good: ['goat', 'lynx', 'capybara', 'hare'], fair: 9, poor: 30 },
  porcupine: { great: ['opossum', 'lynx', 'hare'], good: ['cat', 'goat', 'armadillo', 'capybara'], fair: 9, poor: 30 },
  boar: { great: ['pig', 'camel', 'muskox'], good: ['dog', 'bull', 'cougar', 'wombat', 'cheetah', 'snowleopard'], fair: 9, poor: 28 },
  opossum: { great: ['skunk', 'porcupine', 'armadillo'], good: ['cat', 'goat', 'lynx', 'capybara', 'hare'], fair: 8, poor: 30 },
  irishelk: { great: ['elephant', 'mammoth', 'hippo'], good: ['grizzly', 'smilodon', 'tiger', 'gorilla', 'gigantopithecus', 'lion', 'polarbear', 'megatherium'], fair: 11, poor: 24 },
  grizzly: { great: ['smilodon', 'polarbear', 'megatherium'], good: ['irishelk', 'tiger', 'gorilla', 'gigantopithecus', 'lion', 'elephant', 'mammoth', 'hippo'], fair: 0, poor: 35 },
  cougar: { great: ['wombat', 'cheetah', 'snowleopard'], good: ['dog', 'bull', 'pig', 'boar', 'camel', 'muskox'], fair: 9, poor: 28 },
  bighorn: { great: ['horse', 'goat', 'sable'], good: ['lynx', 'anteater', 'capybara', 'zebra'], fair: 7, poor: 32 },
  lynx: { great: ['cat', 'porcupine', 'anteater'], good: ['goat', 'skunk', 'opossum', 'bighorn', 'armadillo', 'capybara', 'hare'], fair: 10, poor: 26 },
  bison: { great: ['bull', 'daeodon', 'muskox'], good: ['moose', 'camel', 'rhino'], fair: 10, poor: 30 },
  wombat: { great: ['cougar', 'cheetah', 'wolverine'], good: ['dog', 'pig', 'boar', 'snowleopard'], fair: 11, poor: 28 },
  smilodon: { great: ['grizzly', 'tiger', 'lion'], good: ['irishelk', 'gorilla', 'gigantopithecus', 'elephant', 'polarbear', 'mammoth', 'hippo', 'megatherium'], fair: 3, poor: 32 },
  tiger: { great: ['smilodon', 'gorilla', 'lion'], good: ['irishelk', 'grizzly', 'gigantopithecus', 'elephant', 'polarbear', 'mammoth', 'hippo', 'megatherium'], fair: 4, poor: 31 },
  gorilla: { great: ['tiger', 'gigantopithecus', 'polarbear'], good: ['irishelk', 'grizzly', 'smilodon', 'lion', 'elephant', 'mammoth', 'megatherium'], fair: 0, poor: 36 },
  anteater: { great: ['lynx', 'spidermonkey', 'capybara'], good: ['horse', 'goat', 'bighorn', 'sable', 'zebra'], fair: 15, poor: 23 },
  armadillo: { great: ['cat', 'skunk', 'opossum'], good: ['goat', 'porcupine', 'lynx', 'capybara', 'hare'], fair: 9, poor: 29 },
  spidermonkey: { great: ['wolf', 'anteater', 'hyena'], good: [], fair: 13, poor: 30 },
  capybara: { great: ['goat', 'anteater', 'hare'], good: ['cat', 'skunk', 'porcupine', 'opossum', 'bighorn', 'lynx', 'armadillo'], fair: 7, poor: 29 },
  gigantopithecus: { great: ['gorilla', 'lion', 'megatherium'], good: ['irishelk', 'grizzly', 'smilodon', 'tiger', 'elephant', 'polarbear', 'mammoth', 'hippo'], fair: 0, poor: 35 },
  lion: { great: ['smilodon', 'tiger', 'gigantopithecus'], good: ['irishelk', 'grizzly', 'gorilla', 'elephant', 'polarbear', 'mammoth', 'hippo', 'megatherium'], fair: 4, poor: 31 },
  hyena: { great: ['wolf', 'spidermonkey', 'arcticfox'], good: [], fair: 14, poor: 29 },
  giraffe: { great: ['buffalo', 'sable', 'zebra'], good: [], fair: 15, poor: 28 },
  cheetah: { great: ['cougar', 'wombat', 'snowleopard'], good: ['dog', 'bull', 'pig', 'boar', 'camel', 'muskox'], fair: 10, poor: 27 },
  camel: { great: ['pig', 'moose', 'boar'], good: ['bull', 'cougar', 'bison', 'cheetah', 'daeodon', 'muskox', 'snowleopard', 'rhino'], fair: 10, poor: 25 },
  elephant: { great: ['irishelk', 'mammoth', 'hippo'], good: ['grizzly', 'smilodon', 'tiger', 'gorilla', 'gigantopithecus', 'lion', 'polarbear', 'megatherium'], fair: 11, poor: 24 },
  daeodon: { great: ['moose', 'bison', 'rhino'], good: ['bull', 'camel', 'muskox'], fair: 11, poor: 29 },
  polarbear: { great: ['grizzly', 'gorilla', 'megatherium'], good: ['irishelk', 'smilodon', 'tiger', 'gigantopithecus', 'lion', 'elephant', 'mammoth', 'hippo'], fair: 0, poor: 35 },
  muskox: { great: ['bull', 'boar', 'bison'], good: ['pig', 'moose', 'cougar', 'cheetah', 'camel', 'daeodon', 'snowleopard', 'rhino'], fair: 9, poor: 26 },
  wolverine: { great: ['dog', 'wombat', 'honeybadger'], good: [], fair: 12, poor: 31 },
  hare: { great: ['goat', 'porcupine', 'capybara'], good: ['cat', 'skunk', 'opossum', 'lynx', 'armadillo'], fair: 6, poor: 32 },
  arcticfox: { great: ['wolf', 'hyena', 'honeybadger'], good: [], fair: 9, poor: 34 },
  snowleopard: { great: ['dog', 'cougar', 'cheetah'], good: ['bull', 'pig', 'boar', 'wombat', 'camel', 'muskox'], fair: 9, poor: 28 },
  mammoth: { great: ['irishelk', 'elephant', 'hippo'], good: ['grizzly', 'smilodon', 'tiger', 'gorilla', 'gigantopithecus', 'lion', 'polarbear', 'megatherium'], fair: 12, poor: 23 },
  hippo: { great: ['irishelk', 'elephant', 'mammoth'], good: ['grizzly', 'smilodon', 'tiger', 'gigantopithecus', 'lion', 'polarbear', 'megatherium'], fair: 12, poor: 24 },
  rhino: { great: ['moose', 'daeodon', 'zebra'], good: ['bull', 'bison', 'camel', 'muskox'], fair: 9, poor: 30 },
  buffalo: { great: ['horse', 'giraffe', 'sable'], good: ['zebra'], fair: 15, poor: 27 },
  honeybadger: { great: ['dog', 'wolverine', 'arcticfox'], good: [], fair: 12, poor: 31 },
  sable: { great: ['bighorn', 'giraffe', 'buffalo'], good: ['horse', 'anteater', 'zebra'], fair: 15, poor: 25 },
  zebra: { great: ['horse', 'giraffe', 'rhino'], good: ['bighorn', 'anteater', 'buffalo', 'sable'], fair: 15, poor: 24 },
  megatherium: { great: ['grizzly', 'gigantopithecus', 'polarbear'], good: ['irishelk', 'smilodon', 'tiger', 'gorilla', 'lion', 'elephant', 'mammoth', 'hippo'], fair: 0, poor: 35 },
};
