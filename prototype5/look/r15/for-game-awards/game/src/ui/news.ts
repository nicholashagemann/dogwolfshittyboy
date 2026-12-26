import type { AchievementId } from '../rules/achievements.ts';
import { goalsOf, levelOf, moveOf, perk } from '../rules/creature.ts';
import type { Creature } from '../rules/creature.ts';
import { levelIn } from '../rules/game.ts';
import type { Game } from '../rules/game.ts';
import { MOVES, mutation } from '../rules/moves.ts';
import type { MoveId } from '../rules/moves.ts';

// What a step of the game brought, worked out by comparing before with after, and told one thing at a time.
export const CROSSING = 'Unholy Union';
export const KEY = 'beat all 6 normal bosses on one life'; // what opens it, in Nick's words
type MoveNews = { readonly kind: 'move'; readonly id: MoveId; readonly creature: Creature; readonly from: string; readonly to: string; readonly level: number; readonly pips: readonly [had: number, has: number, all: number]; readonly up: boolean };
export type News = MoveNews | { readonly kind: 'animal'; readonly creature: Creature; readonly level: number } | { readonly kind: 'words'; readonly words: string };

const animalIn = ({ scene }: Game): Creature | null => {
  if (scene.at === 'lab') return null;
  return scene.at === 'fight' ? scene.fight.you.creature : scene.self.creature;
};
const levelAt = ({ scene }: Game): number => ('run' in scene ? levelIn(scene.run) : 0);

const moveNews = (was: Creature, is: Creature, id: MoveId): MoveNews[] => {
  const [level, now] = [levelOf(was, id), levelOf(is, id)];
  const goals = goalsOf(is);
  const [floor, goal] = [goals[level - 2] ?? 0, goals[level - 1]];
  if (is.xp[id] === was.xp[id] || goal === undefined) return []; // nothing learned, or nothing left to learn
  const nameOf = (creature: Creature): string => moveOf(creature, id)?.name ?? id;
  return [{ kind: 'move', id, creature: is, from: nameOf(was), to: nameOf(is), level: now, up: now > level, pips: [was.xp[id] - floor, Math.min(goal, is.xp[id]) - floor, goal - floor] }];
};

// Beating whoever stands over your last body gives back some of what you had, without asking when there is only one thing to give.
const bodyNews = (before: Game, after: Game, was: Creature | null, is: Creature | null): string[] => {
  if (before.grave === null || after.grave !== null || was === null || is === null) return [];
  const [given] = is.mutations.slice(was.mutations.length);
  return [given === undefined ? 'your last body: DNA' : `your last body: DNA, ${mutation(given).name}`];
};

// Focus has to last a whole area, except for a good boy, so it says when it is full again. A minotaur has no use for it.
const focusNews = (before: Game, after: Game, is: Creature | null): string[] => {
  if (is === null || perk(is, 'blood focus') > 0) return [];
  if (before.scene.at === 'map' && after.scene.at === 'fight') return [`you have ${after.scene.fight.you.focus} focus ${perk(is, 'good boy') > 0 ? 'in every fight' : 'for this area'}`];
  const left = after.events.at(-1)?.after.you.focus;
  return after.scene.at === 'spoils' && left !== undefined && after.scene.self.focus > left ? ['focus is full again'] : [];
};

// What it earned, for good. Told at the bottom of the screen, beside everything else.
export const earnedIn = (before: Pick<Game, 'found'>, after: Pick<Game, 'found'>): readonly AchievementId[] => after.found.slice(before.found.length);

export const newsOf = (before: Game, after: Game): News[] => {
  const [was, is] = [animalIn(before), animalIn(after)];
  const moves = was === null || is === null ? [] : MOVES.flatMap((id) => moveNews(was, is, id));
  const level = levelAt(after);
  const grown: News[] = was !== null && is !== null && level > levelAt(before) ? [{ kind: 'animal', creature: is, level }] : [];
  const words = [
    ...focusNews(before, after, is), ...bodyNews(before, after, was, is),
    ...(after.mixing && !before.mixing ? [`unlocked: ${CROSSING}, on the start page. How to play in the lab explains it`] : []),
  ];
  const learned = after.scene.at === 'won' ? [] : [...moves, ...grown]; // too late to matter
  return [...learned, ...words.map((each): News => ({ kind: 'words', words: each }))];
};

// Frames. Change these to make it quicker or slower.
export const BEATS = { pip: 5, flip: 8, turned: 11, stamp: 12 } as const;
const LENGTH = { quiet: 14, up: 34, animal: 30 } as const;
const lengthFor = (news: News): number => {
  if (news.kind === 'words') return 1;
  if (news.kind === 'animal') return LENGTH.animal;
  return news.up ? LENGTH.up : LENGTH.quiet;
};

export type Ticker = { readonly list: readonly News[]; readonly t: number };
export const SILENT: Ticker = { list: [], t: 0 };
export const tell = ({ list: [first, ...rest], t }: Ticker): Ticker => {
  if (first === undefined) return SILENT;
  return t + 1 >= lengthFor(first) ? { list: rest, t: 0 } : { list: [first, ...rest], t: t + 1 };
};
// Pressing on cuts the show short, but never swallows words nobody has read yet.
export const hurry = ({ list }: Ticker, next: readonly News[]): Ticker => ({ t: 0, list: [...next, ...list.filter(({ kind }) => kind === 'words')] });
