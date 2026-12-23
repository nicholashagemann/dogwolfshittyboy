import { RULES } from '../rules/balance.ts';
import type { Fighter } from '../rules/fight.ts';
import { livesOf } from '../rules/lives.ts';
import { pictureOf } from './dots.ts';
import type { Pen } from './pen.ts';
import type { Widget } from './widgets.ts';

// The lives of a pure cat stand on its plate as small faces, and are lost from the right.
const PITCH = 6;
const ROOM = RULES.lives * PITCH + 2;
// They end where the health bar ends: a pure cat has no heart there.
const startOf = (x: number): number => x + 127 - RULES.lives * PITCH;
export const livesLeft = (lives: number | null): string => `${lives ?? 0} ${lives === 1 ? 'life' : 'lives'} left`;
// The last one is not lost for DNA: with it the animal is dead.
const livesHint = (lives: number): string => `${livesLeft(lives)}${lives > 1 ? '. Losing one costs you all your DNA' : ''}`;
// Gives back how much of the plate they took. x: the left edge of the plate.
export const paintLives = (pen: Pen, x: number, fighter: Fighter): number => {
  const lives = livesOf(fighter);
  if (lives === null) return 0;
  for (let k = 0; k < RULES.lives; k++) pen.dots(pictureOf(k < lives ? 'life' : 'life gone'), startOf(x) + k * PITCH, 29);
  return ROOM;
};
export const livesSpots = (fighter: Fighter, x: number): Widget[] => {
  const lives = livesOf(fighter);
  return lives === null ? [] : [{ kind: 'spot', box: [startOf(x) - 1, 27, ROOM, 9], label: '', hint: livesHint(lives), press: null, on: false }];
};
