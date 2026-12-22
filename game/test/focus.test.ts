import assert from 'node:assert/strict';
import { RULES } from '../src/rules/balance.ts';
import type { Game } from '../src/rules/game.ts';
import type { SpeciesId } from '../src/rules/species.ts';
import { at, check, choose, finish, hunting } from './arena.ts';

const inHand = (game: Game): number => at(game, 'fight').fight.you.focus;
// Spend all but one in the first fight of an area, win it and go on to the second.
const secondFight = (id: SpeciesId): Game => {
  const game = hunting(1, id);
  assert.equal(inHand(game), RULES.focus);
  at(game, 'fight').fight.you.focus = 1;
  return choose(finish(game), ({ do: verb }) => verb === 'lick');
};

check('focus has to last a whole area, and a new area fills it again', () => {
  const second = secondFight('goat');
  assert.equal(inHand(second), 1);
  const away = choose(second, ({ do: verb }) => verb === 'flee');
  assert.equal(inHand(choose(away, ({ do: verb }) => verb === 'hunt')), RULES.focus);
});
check('the dog alone gets its focus back every fight', () => { assert.equal(inHand(secondFight('dog')), RULES.focus); });
