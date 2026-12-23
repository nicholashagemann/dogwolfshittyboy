import { RULES } from '../src/rules/balance.ts';
import { born, purebred } from '../src/rules/creature.ts';
import { begin, fighter, takeTurn } from '../src/rules/fight.ts';
import type { Fight, Plan } from '../src/rules/fight.ts';
import { sample } from '../src/rules/rng.ts';
import type { Dice } from '../src/rules/rng.ts';
import { area, AREA_IDS, CALM, STARTERS } from '../src/rules/species.ts';
import { ruled } from './arena.ts';

// One fight between any two animals that are equally tough, the enemy playing in the given way. The same seed is the same fight, whatever the way.
export type Wits = (typeof RULES.wits)[number];
type Player = (dice: Dice, fight: Fight) => Plan;
type Score = { readonly won: number; readonly margin: number; readonly turns: number }; // the enemy's: 1 if it won, and its health less yours
const EVERYONE = [...STARTERS, ...AREA_IDS.flatMap((id) => area(id).prey.concat(area(id).boss))].filter((id) => id !== CALM);
export const HURT = 0.6; // your health at the start, or the better players would hardly ever lose
const LIMIT = 60; // turns before nobody wins

export const contest = (wits: Wits, player: Player, seed: number, health = HURT): Score => {
  const dice = { seed: seed * 7919 };
  const [a = 'dog', b = 'cat'] = sample(dice, EVERYONE, 2);
  const score = { won: 0, margin: 0, turns: 0 };
  ruled({ wits: [wits, wits], skill: { wild: 0, boss: 0, mutated: 0, mutant: 0, last: 0 } }, () => {
    const fight = begin(dice, { ...fighter(born(purebred(a)), 'player'), hp: health }, fighter(born(purebred(b)), 'player'));
    while (fight.you.hp > 0 && fight.foe.hp > 0 && fight.turn < LIMIT) takeTurn(dice, fight, player(dice, fight));
    Object.assign(score, { won: Number(fight.you.hp <= 0), margin: fight.foe.hp - fight.you.hp, turns: fight.turn });
  });
  return score;
};
