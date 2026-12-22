import assert from 'node:assert/strict';
import { RULES } from '../src/rules/balance.ts';
import type { Fight } from '../src/rules/fight.ts';
import type { MoveId } from '../src/rules/moves.ts';
import { lettersFor } from '../src/ui/letters.ts';
import { at, check, choose, hunting } from './arena.ts';

// Everything said over you in one turn, blow by blow.
const said = (id: 'cat' | 'dog', move: MoveId, prepare: (fight: Fight) => void): string[] => {
  const game = structuredClone(hunting(3, id));
  const { fight } = at(game, 'fight');
  prepare(fight);
  const { events } = choose(game, (action) => action.do === 'turn' && action.plan.move === move && !action.plan.focus);
  return events.flatMap((event, i) => lettersFor(event, events[i - 1]?.after ?? fight, events[i + 1]?.after ?? null)).flatMap(({ on, words }) => (on === 'you' ? [words] : []));
};
const bleeding = ({ you, foe }: Fight): void => {
  you.hp = 0.02;
  you.status.bleed = 2;
  foe.status.stun = 1;
};
const struck = (fight: Fight): void => {
  fight.you.hp = 0.1;
  fight.foe.charge.bite = RULES.full;
  fight.intent = { move: 'bite', shown: 'bite', aim: 'body', focus: false };
};
const BACK = `+${RULES.nine * 100} Health`;
check('what nearly killed a cat never says that it healed, its last stand does', () => {
  assert.deepEqual(said('cat', 'guard', bleeding), ['bleeding: -2', 'Last Stand', BACK]);
  assert.deepEqual(said('cat', 'call', struck).slice(-2), ['Last Stand', BACK]);
  assert.equal(said('cat', 'call', struck).filter((words) => words.endsWith('Health')).length, 1);
});
check('any other animal only stands', () => {
  assert.deepEqual(said('dog', 'guard', bleeding), ['bleeding: -2', 'Last Stand']);
  assert.ok(!said('dog', 'call', struck).some((words) => words.endsWith('Health')));
});
