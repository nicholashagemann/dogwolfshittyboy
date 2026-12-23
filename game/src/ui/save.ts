import { ACHIEVEMENT_IDS } from '../rules/achievements.ts';
import type { AchievementId } from '../rules/achievements.ts';
import { RULES } from '../rules/balance.ts';
import { act, newGame, options } from '../rules/game.ts';
import type { Game } from '../rules/game.ts';
import { BASICS, CALLS, GUARD, mutation, MUTATION_IDS, PARTS } from '../rules/moves.ts';
import { secret, SECRET_IDS } from '../rules/secrets.ts';
import { area, AREA_IDS, species, STARTERS } from '../rules/species.ts';
import type { SpeciesId } from '../rules/species.ts';
import { cutShort, givenUp, NO_RECORDS, tally } from './records.ts';
import type { Best, Records } from './records.ts';

// A save is a seed, which option was picked each time, and what had been earned for good before and after. Loading plays the picks back.
// Played back under other rules they would tell another story, so then the run is dropped and only what was earned is kept.
// `beaten`: the animals the next life can start as, besides the starters.
type Earned = Pick<Game, 'mixing' | 'found'> & { readonly beaten: readonly SpeciesId[]; readonly records: Records };
export type Saved = { readonly seed: number; readonly before: Earned; readonly picks: readonly number[] };
export const NOTHING: Earned = { mixing: false, found: [], beaten: [], records: NO_RECORDS };
type Won = Pick<Game, 'mixing' | 'found' | 'scene'>;
const beatenIn = ({ scene }: Won): readonly SpeciesId[] => {
  if (scene.at === 'lab') return scene.parents.filter((id) => !STARTERS.includes(id));
  return scene.at === 'won' ? [] : scene.run.trophies;
};
const earnedIn = (game: Won, records: Records): Earned => ({ mixing: game.mixing, found: game.found, beaten: beatenIn(game), records });

// Changing any number in the rules changes this by itself. Raise FORMAT when the rules' code changes what a pick does.
const FORMAT = 14;
const EVERYONE = [...STARTERS, ...AREA_IDS.flatMap((id) => [...area(id).prey, area(id).boss])];
const numbers = JSON.stringify([RULES, BASICS, CALLS, GUARD, EVERYONE.map(species), MUTATION_IDS.map(mutation), SECRET_IDS.map(secret), AREA_IDS.map(area)]);
let sum = 7;
for (let i = 0; i < numbers.length; i++) sum = (sum * 31 + numbers.charCodeAt(i)) % 4294967291;
const STAMP = `${FORMAT}-${sum}`;
const GENES = [...PARTS, 'senses', 'special'] as const;
const NAMELESS = '6'; // saves from before players had names

// The records, in four pieces: how many, who killed you, how far the best run came, and what it was.
const packRecords = ({ lives, fights, wins, best, killers }: Records): string => [
  [lives, fights, wins].join(','), killers.map(({ id, times }) => `${id}.${times}`).join(','),
  ...(best === null ? [] : [best.areas, [...GENES.map((gene) => best.genome[gene]), ...best.mutations].join(',')]),
].join('/');
const count = (text = ''): number => (/^\d{1,9}$/.test(text) ? Number(text) : 0);
const animalsIn = (texts: readonly string[]): SpeciesId[] => texts.flatMap((text) => EVERYONE.filter((id) => id === text));
const bestFrom = (areas: string | undefined, text = ''): Best | null => {
  const names = text.split(',');
  const [head, body, legs, tail, senses, special] = animalsIn(names.slice(0, GENES.length));
  if (areas === undefined || head === undefined || body === undefined || legs === undefined || tail === undefined || senses === undefined || special === undefined) return null;
  return { areas: count(areas), genome: { head, body, legs, tail, senses, special }, mutations: names.slice(GENES.length).flatMap((name) => MUTATION_IDS.filter((id) => id === name)) };
};
// A save from before there were records has none of the pieces.
const unpackRecords = ([counts = '', killers = '', areas, best]: readonly string[]): Records => {
  const [lives, fights, wins] = counts.split(',').map(count);
  return {
    lives: lives ?? 0, fights: fights ?? 0, wins: wins ?? 0, best: bestFrom(areas, best),
    killers: killers.split(',').flatMap((text) => {
      const [name = '', times] = text.split('.');
      return animalsIn([name]).map((id) => ({ id, times: count(times) }));
    }),
  };
};

const pack = ({ mixing, found, beaten, records }: Earned): string => `${[Number(mixing), ...found].join(',')}/${beaten.join(',')}/${packRecords(records)}`;
const unpack = (text = ''): Earned => {
  const [won = '', animals = '', ...rest] = text.split('/');
  const [mixing, ...ids] = won.split(',');
  return { mixing: mixing === '1', found: ids.flatMap((id): AchievementId[] => ACHIEVEMENT_IDS.filter((known) => known === id)), beaten: animalsIn(animals.split(',')), records: unpackRecords(rest) };
};

export const write = ({ seed, before, picks }: Saved, game: Won, records = NO_RECORDS): string =>
  [STAMP, seed, pack(before), pack(earnedIn(game, cutShort(records, game.scene))), ...picks].join(' ');
export const read = (text: string): Saved | null => {
  const [version = '', seed, ...rest] = text.split(' ');
  const [before, now, ...picks] = rest;
  const saved = (earned: Earned, list: readonly string[]): Saved | null =>
    ([seed, ...list].every((each) => each !== undefined && each !== '' && Number.isInteger(Number(each))) ? { seed: Number(seed), before: earned, picks: list.map(Number) } : null);
  if (version === STAMP) return saved(unpack(before), picks);
  if (version === NAMELESS) return saved(NOTHING, rest);
  return /^\d+-\d+$/.test(version) ? saved(unpack(now), []) : null;
};
// The run in this save was played under other rules.
export const isOutdated = (text: string): boolean => /^\d+-\d+ /.test(text) && !text.startsWith(`${STAMP} `);

// Giving up a life: back to the lab with everything earned and every animal beaten. No body is left, for nothing killed it. (P)
export const restart = (game: Won, seed: number, records: Records): Saved => ({ seed, before: earnedIn(game, givenUp(records, game.scene)), picks: [] });

// The records before this seed, and everything counted once more on the way: a pick that is played back cannot count twice.
export const relive = ({ seed, before, picks }: Saved): { readonly game: Game; readonly records: Records } => {
  let { records } = before;
  let game: Game = { ...newGame(seed), mixing: before.mixing, found: [...before.found], scene: { at: 'lab', parents: [...STARTERS, ...before.beaten] } };
  for (const index of picks) {
    const action = options(game)[index];
    if (action === undefined) continue;
    const next = act(game, action);
    records = tally(records, game, next);
    game = next;
  }
  return { game, records };
};
export const load = (saved: Saved): Game => relive(saved).game;
