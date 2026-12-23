import { moveAt, movesOf } from '../src/rules/creature.ts';
import { rehearse } from '../src/rules/fight.ts';
import { usable } from '../src/rules/mind.ts';
import type { Fight, Fighter, Plan } from '../src/rules/fight.ts';
import { chanceOf } from '../src/rules/aim.ts';
import { strength } from '../src/rules/force.ts';
import type { MoveId } from '../src/rules/moves.ts';
import { pick, roll } from '../src/rules/rng.ts';
import type { Dice } from '../src/rules/rng.ts';

// Scripted players. A careful one imagines each choice a few times and keeps the best; `reads` is how often it believes the enemy's stance.
export type Bot = { readonly name: string; readonly reads: number; readonly imagines: number };
export const BOTS = {
  random: { name: 'random', reads: 0, imagines: 0 },
  blind: { name: 'blind', reads: 0, imagines: 3 },
  turtle: { name: 'turtle', reads: 0, imagines: 0 }, // guards every other turn, whatever it sees
  careful: { name: 'careful', reads: 1, imagines: 3 },
  strong: { name: 'strong', reads: 1, imagines: 8 }, // takes its time over every choice
} satisfies Record<string, Bot>;

const DEPTH = 3; // turns imagined after the choice itself

const strongest = (me: Fighter, them: Fighter): Plan => {
  const worth = (id: MoveId): number => {
    const move = moveAt(me, id);
    return move === null ? 0 : strength(me, them, id, move) * chanceOf(me, them, id, move);
  };
  const [move = 'bite'] = usable(me).toSorted((a, b) => worth(b) - worth(a));
  return { move, aim: 'body', focus: false };
};

// In the turns it imagines, it guards when a real blow is coming that its guard would stop.
const WORTH_GUARDING = 0.12;
const sensible = ({ you, foe, intent: { move: id } }: Fight): Plan => {
  const move = moveAt(foe, id);
  const coming = move === null || move.power === 0 ? 0 : strength(foe, you, id, move);
  const stops = coming > WORTH_GUARDING && foe.charge[id] <= you.charge.guard && usable(you).includes('guard');
  return stops ? { move: 'guard', aim: 'body', focus: false } : strongest(you, foe);
};

// The quickest player who still reads the stance: it guards when that helps and otherwise hits as hard as it can.
export const reader = (fight: Fight): Plan => sensible({ ...fight, intent: { ...fight.intent, move: fight.intent.shown } });

const value = ({ you, foe }: Fight): number =>
  you.hp - foe.hp + 0.2 * (you.last - foe.last) + 0.02 * (you.focus) + (foe.hp <= 0 ? 1 : 0) - (you.hp <= 0 ? 1 : 0);

const imagine = (dice: Dice, fight: Fight, plan: Plan, believed: MoveId): number => {
  const dream = structuredClone(fight);
  dream.intent = { ...dream.intent, move: believed, shown: believed, aim: 'body' };
  rehearse(dice, dream, plan);
  for (let i = 0; i < DEPTH && dream.you.hp > 0 && dream.foe.hp > 0; i++) rehearse(dice, dream, sensible(dream));
  return value(dream);
};

// The bot sees only what a player sees: the stance, never the real plan behind a feint.
export const decide = (bot: Bot, dice: Dice, fight: Fight, plans: readonly Plan[]): Plan => {
  if (bot.name === 'turtle') return fight.turn % 2 === 0 && usable(fight.you).includes('guard') ? { move: 'guard', aim: 'body', focus: false } : strongest(fight.you, fight.foe);
  if (bot.imagines === 0) return pick(dice, plans);
  const guesses = Array.from({ length: bot.imagines }, () => (roll(dice) < bot.reads ? fight.intent.shown : pick(dice, movesOf(fight.foe.creature))));
  const scored = plans.filter(({ aim, focus }) => aim === 'body' || !focus).map((plan) => ({ plan, score: guesses.reduce((sum, guess) => sum + imagine(dice, fight, plan, guess), 0) }));
  const best = scored.toSorted((a, b) => b.score - a.score)[0];
  if (best === undefined) throw new Error('nothing to do');
  return best.plan;
};
