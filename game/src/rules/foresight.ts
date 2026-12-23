import { chanceOf } from './aim.ts';
import { moveAt } from './creature.ts';
import type { Fight, Fighter, Intent, Plan } from './fight.ts';
import { strength } from './force.ts';
import { usable, witsOf } from './mind.ts';
import type { Foresight } from './mind.ts';
import { PARTS } from './moves.ts';
import type { MoveId } from './moves.ts';
import type { Dice } from './rng.ts';

// How a clever enemy looks ahead: it plays each idea a few times on a copy of the fight, against somebody who reads its stance and answers it.
const WORTH_GUARDING = 0.12; // share of health a blow must threaten before anybody guards against it

const harm = (me: Fighter, them: Fighter, id: MoveId): number => {
  const move = moveAt(me, id);
  return move === null ? 0 : strength(me, them, id, move) * chanceOf(me, them, id, move);
};
const answer = ({ you, foe, intent: { shown } }: Fight): Plan => {
  const stops = usable(you).includes('guard') && you.charge.guard >= foe.charge[shown] && harm(foe, you, shown) > WORTH_GUARDING;
  const [move = 'bite'] = usable(you).toSorted((a, b) => harm(you, foe, b) - harm(you, foe, a));
  return { move: stops ? 'guard' : move, aim: 'body', focus: false };
};

// Everything about it that a turn can change; copying the whole of it would be slow.
const copyOf = (me: Fighter): Fighter => ({ ...me, parts: { ...me.parts }, charge: { ...me.charge }, status: { ...me.status }, mods: { ...me.mods } });

// What a fight is worth to the enemy. Broken parts count, and so does being alive at the end.
const standing = (me: Fighter): number => me.hp + 0.2 * me.last + 0.05 * PARTS.reduce((sum, part) => sum + me.parts[part], 0) + Number(me.hp > 0);
const ready = (me: Fighter): number => usable(me).reduce((sum, id) => sum + me.charge[id], 0);
type Play = (dice: Dice, fight: Fight, plan: Plan) => void; // a whole turn, with a plain plan for the next one
export const foresight = (dice: Dice, fight: Fight, play: Play): Foresight => (intent: Intent) => {
  const { dreams, depth, stock } = witsOf(fight.foe);
  let hope = 0;
  for (let i = 0; i < dreams; i++) {
    const dream = { ...fight, you: copyOf(fight.you), foe: copyOf(fight.foe), intent };
    for (let turn = 0; turn <= depth && dream.you.hp > 0 && dream.foe.hp > 0; turn++) play(dice, dream, answer(dream));
    if (dream.you.hp > 0 && dream.foe.hp > 0) hope += stock * (ready(dream.foe) - ready(dream.you));
    hope += standing(dream.foe) - standing(dream.you);
  }
  return hope / dreams;
};
