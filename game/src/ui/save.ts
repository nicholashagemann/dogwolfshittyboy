import { ACHIEVEMENT_IDS } from '../rules/achievements.ts';
import type { AchievementId } from '../rules/achievements.ts';
import { RULES } from '../rules/balance.ts';
import { act, newGame, options } from '../rules/game.ts';
import type { Game } from '../rules/game.ts';
import { BASICS, CALLS, GUARD, mutation, MUTATION_IDS } from '../rules/moves.ts';
import { secret, SECRET_IDS } from '../rules/secrets.ts';
import { area, AREA_IDS, species, STARTERS } from '../rules/species.ts';
import type { SpeciesId } from '../rules/species.ts';

// A save is a seed, which option was picked each time, and what had been earned for good before and after. Loading plays the picks back.
// Played back under other rules they would tell another story, so then the run is dropped and only what was earned is kept.
// `beaten`: the animals the next life can start as, besides the starters.
type Earned = Pick<Game, 'mixing' | 'found'> & { readonly beaten: readonly SpeciesId[] };
export type Saved = { readonly seed: number; readonly before: Earned; readonly picks: readonly number[] };
export const NOTHING: Earned = { mixing: false, found: [], beaten: [] };
type Won = Pick<Game, 'mixing' | 'found' | 'scene'>;
const beatenIn = ({ scene }: Won): readonly SpeciesId[] => {
  if (scene.at === 'lab') return scene.parents.filter((id) => !STARTERS.includes(id));
  return scene.at === 'won' ? [] : scene.run.trophies;
};
const earnedIn = (game: Won): Earned => ({ mixing: game.mixing, found: game.found, beaten: beatenIn(game) });

// Changing any number in the rules changes this by itself. Raise FORMAT when the rules' code changes what a pick does.
const FORMAT = 9;
const EVERYONE = [...STARTERS, ...AREA_IDS.flatMap((id) => [...area(id).prey, area(id).boss])];
const numbers = JSON.stringify([RULES, BASICS, CALLS, GUARD, EVERYONE.map(species), MUTATION_IDS.map(mutation), SECRET_IDS.map(secret), AREA_IDS.map(area)]);
let sum = 7;
for (let i = 0; i < numbers.length; i++) sum = (sum * 31 + numbers.charCodeAt(i)) % 4294967291;
const STAMP = `${FORMAT}-${sum}`;
const NAMELESS = '6'; // saves from before players had names

const pack = ({ mixing, found, beaten }: Earned): string => `${[Number(mixing), ...found].join(',')}/${beaten.join(',')}`;
const unpack = (text = ''): Earned => {
  const [won = '', animals = ''] = text.split('/');
  const [mixing, ...ids] = won.split(',');
  return { mixing: mixing === '1', found: ids.flatMap((id): AchievementId[] => ACHIEVEMENT_IDS.filter((known) => known === id)), beaten: animals.split(',').flatMap((id): SpeciesId[] => EVERYONE.filter((known) => known === id)) };
};

export const write = ({ seed, before, picks }: Saved, game: Won): string => [STAMP, seed, pack(before), pack(earnedIn(game)), ...picks].join(' ');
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
export const restart = (game: Won, seed: number): Saved => ({ seed, before: earnedIn(game), picks: [] });

export const load = ({ seed, before, picks }: Saved): Game => {
  let game: Game = { ...newGame(seed), mixing: before.mixing, found: [...before.found], scene: { at: 'lab', parents: [...STARTERS, ...before.beaten] } };
  for (const index of picks) {
    const action = options(game)[index];
    if (action !== undefined) game = act(game, action);
  }
  return game;
};
