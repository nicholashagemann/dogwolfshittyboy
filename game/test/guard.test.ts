import assert from 'node:assert/strict';
import { RULES } from '../src/rules/balance.ts';
import { born, purebred } from '../src/rules/creature.ts';
import { fighter } from '../src/rules/fight.ts';
import { concentrate } from '../src/rules/focus.ts';
import { options } from '../src/rules/game.ts';
import type { MoveId } from '../src/rules/moves.ts';
import { at, check, evenly, hunting, SEEDS, turn } from './arena.ts';

const close = (actual: number, expected: number): void => { assert.ok(Math.abs(actual - expected) < 1e-9, `${actual} is not ${expected}`); };
// A dog's bite at one charge into a guard at another: how it ended, and the damage.
const against = (bite: number, guard: number, move: MoveId = 'guard') => {
  const landing = SEEDS.map((seed) => turn({ you: 'armadillo', foe: 'dog', move, foeMove: 'bite', prepare: ({ you, foe }) => { foe.charge.bite = bite; you.charge.guard = guard; } }, seed));
  return landing.find(({ theirs }) => theirs?.result !== 'dodged') ?? turn({ you: 'armadillo', move });
};
const open = (bite: number) => against(bite, 1, 'call').theirs?.damage ?? 0;

check('a guard stops any blow charged no higher than it, and halves a stronger one', () => {
  for (const [bite, guard] of [[1, 1], [3, 3], [3, 5], [RULES.full, RULES.full]] as const) assert.deepEqual([against(bite, guard).theirs?.result, against(bite, guard).theirs?.damage], ['guarded', 0], `${bite} into ${guard}`);
  for (const [bite, guard] of [[2, 1], [RULES.full, 5]] as const) {
    assert.equal(against(bite, guard).theirs?.result, 'hit');
    close(against(bite, guard).theirs?.damage ?? 0, open(bite) * RULES.through);
  }
});
check('rolling up blocks like a guard of its own charge', evenly(() => {
  assert.deepEqual([3, 4].map((bite) => against(bite, 1, 'special').theirs?.result), ['guarded', 'hit']);
  close(against(4, RULES.full, 'special').theirs?.damage ?? 0, open(4) * RULES.through);
}));
check('focus adds one charge to a guard and two to anything else, and a minotaur that pays for one gets no harder blow from it', () => {
  const game = hunting();
  const { fight } = at(game, 'fight');
  fight.foe.status.stun = 1;
  assert.ok(options(game).some((action) => action.do === 'turn' && action.plan.move === 'guard' && action.plan.focus));
  const me = fighter(born(purebred('cat')), 'player');
  concentrate(me, 'guard');
  assert.deepEqual([me.charge.guard, me.focus], [RULES.start + 1, RULES.focus - 1]);
  concentrate(me, 'bite');
  assert.deepEqual([me.charge.guard, me.charge.bite], [RULES.start + 1, RULES.start + 2]);
  const bull = fighter({ ...born(purebred('dog')), secret: 'minotaur' }, 'player');
  concentrate(bull, 'guard');
  assert.deepEqual([bull.charge.guard, bull.sneak], [RULES.full, 1]);
});
check('a guard starts like any other move, builds while unused and starts over when used', () => {
  assert.equal(fighter(born(purebred('dog')), 'player').charge.guard, RULES.start);
  assert.equal(turn({ you: 'dog', move: 'call' }).fight.you.charge.guard, RULES.start + 1);
  assert.equal(turn({ you: 'dog', move: 'guard', prepare: ({ you }) => { you.charge.guard = 5; } }).fight.you.charge.guard, 1);
});
check('a guard that is broken through pays nothing back', () => {
  assert.equal(against(3, 3).fight.you.charge.bite, RULES.start + 1 + RULES.counter);
  assert.equal(against(4, 3).fight.you.charge.bite, RULES.start + 1);
});
