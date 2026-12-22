import assert from 'node:assert/strict';
import { options } from '../src/rules/game.ts';
import type { Game } from '../src/rules/game.ts';
import { at, check, choose, finish, hunting } from './arena.ts';

const verbs = (game: Game): string[] => options(game).map(({ do: verb }) => verb);
const leave = (game: Game): Game => choose(game, ({ do: verb }) => verb === 'leave');

check('leaving after a win goes home as you are: no wound, no reward, and the area starts over', () => {
  const before = finish(hunting());
  at(before, 'spoils').self.hp = 0.4;
  const { run, self } = at(leave(before), 'map');
  const won = at(before, 'spoils');
  assert.deepEqual([self.hp, run.dna, self.creature.meals], [0.4, won.run.dna, won.self.creature.meals]);
  assert.deepEqual(self.creature.xp, won.self.creature.xp); // what the kill taught stays
  const second = choose(before, ({ do: verb }) => verb === 'lick');
  assert.equal(at(second, 'fight').hunt.step, 1);
  assert.equal(at(choose(leave(finish(second)), (action) => action.do === 'hunt' && action.area === at(second, 'fight').hunt.area), 'fight').hunt.step, 0);
});
check('leaving is the last choice, and not one after a boss', () => {
  let game = finish(hunting());
  for (let i = 0; i < 3; i++) {
    assert.equal(verbs(game).at(-1), 'leave');
    game = finish(choose(game, ({ do: verb }) => verb === 'lick'));
  }
  assert.deepEqual(verbs(game), ['lick', 'feast', 'stalk']);
});
