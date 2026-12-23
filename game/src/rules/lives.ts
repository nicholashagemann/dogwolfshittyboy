import { RULES } from './balance.ts';
import { perk } from './creature.ts';
import type { Creature } from './creature.ts';
import type { Fighter } from './fight.ts';
import { PARTS } from './moves.ts';

// What stands between an animal and the end of its life: last stands, playing dead, and a cat's nine lives.
const pureCat = ({ genome }: Creature): boolean => Object.values(genome).every((id) => id === 'cat');

// Of the enemies, only bosses have one. A cat has none: it has its lives.
export const standsOf = (creature: Creature, rank: Fighter['rank']): number => (pureCat(creature) ? 0 : Number(rank !== 'prey') + perk(creature, 'undying'));

// How often it can still get home instead of dying.
export const rusesOf = (creature: Creature, rank: Fighter['rank']): number => {
  if (rank !== 'player') return 0;
  return pureCat(creature) ? RULES.lives - 1 : Number(perk(creature, 'possum') > 0);
};

// The lives a pure cat has left, the one it is living included; nobody else counts them.
export const livesOf = ({ creature, ruse }: Fighter): number | null => (pureCat(creature) ? ruse + 1 : null);

// Home instead of dead: a cat starts its next life whole, anyone else only played dead.
export const getAway = (me: Fighter): 'life' | 'ruse' => {
  me.ruse -= 1;
  if (!pureCat(me.creature)) {
    me.hp = RULES.playDead;
    return 'ruse';
  }
  me.hp = 1;
  for (const part of PARTS) me.parts[part] = 1;
  me.parts.senses = 1;
  return 'life';
};

// When the areas mutate, and only then, it can play dead once more. A lost life is lost for good.
export const playDeadAgain = (me: Fighter): void => { if (!pureCat(me.creature)) me.ruse = rusesOf(me.creature, 'player'); };

// Whether every last stand it ever had is used up, and the return of them all. That has to be bought.
export const isSpent = ({ creature, last }: Fighter): boolean => last === 0 && standsOf(creature, 'player') > 0;
export const rally = (me: Fighter): void => { me.last = standsOf(me.creature, 'player'); };
