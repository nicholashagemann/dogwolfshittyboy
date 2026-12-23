import assert from 'node:assert/strict';
import { RULES } from '../src/rules/balance.ts';
import { born, builds, canUse, purebred } from '../src/rules/creature.ts';
import { fighter } from '../src/rules/fight.ts';
import type { Game } from '../src/rules/game.ts';
import { livesOf } from '../src/rules/lives.ts';
import { PARTS } from '../src/rules/moves.ts';
import { AREA_IDS, area, STARTERS } from '../src/rules/species.ts';
import type { SpeciesId } from '../src/rules/species.ts';
import { at, check, choose, finish, hunting } from './arena.ts';

const WHOLE = { head: 1, body: 1, legs: 1, tail: 1 };
// Hurt all over and at its last moment: the next blow that lands is the end of this life.
const killed = (game: Game): Game => {
  let now = structuredClone(game);
  Object.assign(at(now, 'fight').fight.you, { hp: 0.0001, last: 0, parts: { head: 0, body: 1, legs: 0.5, tail: 0 } });
  while (now.scene.at === 'fight') now = choose(now, (action) => action.do === 'turn' && action.plan.move === 'call');
  return now;
};
const again = (game: Game): Game => choose(game, ({ do: verb }) => verb === 'hunt');

check('a cat that dies goes home whole, one life poorer and without its DNA, and keeps what it has learned', () => {
  const second = choose(finish(hunting(1, 'cat')), ({ do: verb }) => verb === 'feast');
  const { run, self } = at(killed(second), 'map');
  assert.deepEqual([self.hp, self.parts, livesOf(self)], [1, WHOLE, RULES.lives - 1]);
  assert.ok(at(second, 'fight').run.dna > 0);
  assert.deepEqual([run.dna, self.creature.xp], [0, at(second, 'fight').fight.you.creature.xp]);
  assert.equal(killed(second).events.at(-1)?.kind, 'life');
  assert.equal(killed(second).grave, null); // no body is left behind
  assert.equal(at(again(killed(second)), 'fight').hunt.step, 0); // and the area starts over
});
check('it dies for good when its lives are used up, and not before', () => {
  let game = hunting(2, 'cat');
  for (let left = RULES.lives - 1; left > 0; left--) {
    const home = killed(game);
    assert.equal(livesOf(at(home, 'map').self), left);
    game = again(home);
  }
  assert.equal(killed(game).scene.at, 'lab');
  assert.notEqual(killed(game).grave, null);
});
check('a lost life never comes back: not by licking, not from a boss, not when the areas mutate', () => {
  let game = again(killed(hunting(3, 'cat')));
  for (let i = 0; i < 3; i++) game = choose(finish(game), ({ do: verb }) => verb === 'lick');
  const { run, hunt } = at(game, 'fight');
  for (const id of AREA_IDS) run.beaten[id] = Number(id !== hunt.area);
  const { self } = at(finish(game), 'spoils');
  assert.equal(livesOf(self), RULES.lives - 1);
});
check('a cat has no last stand, not at birth, not in its next life and not from a boss; its crosses do', () => {
  const boss = hunting(4, 'cat');
  let game = again(killed(boss));
  assert.deepEqual([at(boss, 'fight').fight.you.last, at(game, 'fight').fight.you.last], [0, 0]);
  for (let i = 0; i < 3; i++) game = choose(finish(game), ({ do: verb }) => verb === 'lick');
  assert.equal(at(finish(game), 'spoils').self.last, 0);
  assert.ok(builds('cat', 'dog').every((genome) => fighter(born(genome), 'player').last === 1));
});
check('nine lives are for a pure cat only: a cross always has the other animal\'s ability', () => {
  const others: SpeciesId[] = [...STARTERS, ...AREA_IDS.flatMap((id) => area(id).prey), ...AREA_IDS.map((id) => area(id).boss)].filter((id) => id !== 'cat');
  for (const other of others) {
    const made = [...builds('cat', other), ...builds(other, 'cat')];
    assert.ok(made.every((genome) => genome.special === other && livesOf(fighter(born(genome), 'player')) === null), other);
    for (const part of PARTS) if (canUse({ ...purebred(other), [part]: 'cat' }, other)) assert.ok(made.some((genome) => genome[part] === 'cat'), `${other} ${part}`); // a cat may still give any part that ability is not made with
  }
  assert.deepEqual([livesOf(fighter(born(purebred('cat')), 'player')), livesOf(fighter(born(purebred('dog')), 'player'))], [RULES.lives, null]);
});
