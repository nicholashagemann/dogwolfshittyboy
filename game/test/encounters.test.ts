import assert from 'node:assert/strict';
import { RULES } from '../src/rules/balance.ts';
import { born, levelOf, purebred } from '../src/rules/creature.ts';
import { begin, fighter } from '../src/rules/fight.ts';
import { options } from '../src/rules/game.ts';
import type { Action, Game } from '../src/rules/game.ts';
import type { MoveId, MutationId } from '../src/rules/moves.ts';
import { CALM } from '../src/rules/species.ts';
import { at, check, choose, finish, hunting, onMap, SEEDS } from './arena.ts';

// ---------- your last body ----------
// Die at the first fight wearing these mutations, then come back as another animal and beat the killer.
const recover = (worn: readonly MutationId[], wearing: readonly MutationId[] = []) => {
  const doomed = hunting(4);
  const { fight } = at(doomed, 'fight');
  Object.assign(fight.you, { hp: 0.0001, last: 0 });
  fight.you.creature.mutations.push(...worn);
  fight.you.creature.xp.leg = 3;
  Object.assign(fight.you.parts, { tail: 0 });
  const { genome, secret } = fight.you.creature;
  const killer = fight.foe.creature.genome.body;
  let dead = doomed;
  while (dead.scene.at === 'fight') dead = choose(dead, (action) => action.do === 'turn' && action.plan.move === 'call');
  assert.deepEqual(dead.grave, { area: 'woods', step: 0, killer, genome, secret, mutations: worn, broken: ['tail'] });
  const back = choose(choose(dead, ({ do: verb }) => verb === 'born'), (action) => action.do === 'hunt' && action.area === 'woods');
  assert.equal(at(back, 'fight').fight.foe.creature.genome.body, killer);
  at(back, 'fight').fight.you.creature.mutations.push(...wearing);
  const won = finish(back);
  const { run, self } = at(won, 'spoils');
  assert.equal(won.grave, null);
  assert.equal(run.dna, RULES.body);
  assert.equal(levelOf(self.creature, 'leg'), 1);
  return won;
};
const wearing = (game: Game): MutationId[] => at(game, 'spoils').self.creature.mutations;
const verbs = (game: Game): string[] => options(game).map((action) => (action.do === 'inherit' ? action.id : action.do));
check('beating the killer at your body gives DNA and its one mutation, on top of the usual choice', () => {
  const won = recover(['venom']);
  assert.deepEqual([wearing(won), verbs(won)], [['venom'], ['lick', 'feast', 'stalk', 'leave']]);
  assert.deepEqual(wearing(recover([])), []);
});
check('there is only ever one body: dying again leaves a new one and the old one is gone', () => {
  let game = hunting(4);
  for (const worn of ['venom', 'saw'] as const) {
    if (game.scene.at === 'lab') game = choose(choose(game, ({ do: verb }) => verb === 'born'), (action) => action.do === 'hunt' && action.area === 'delta');
    const { you } = at(game, 'fight').fight;
    Object.assign(you, { hp: 0.0001, last: 0 });
    you.creature.mutations.push(worn);
    while (game.scene.at === 'fight') game = choose(game, (action) => action.do === 'turn' && action.plan.move === 'call');
  }
  assert.deepEqual([game.grave?.area, game.grave?.mutations], ['delta', ['saw']]);
});
check('a body with several mutations gives the one you pick, and never one for a part already changed', () => {
  const won = recover(['venom', 'plates', 'whip'], ['saw']);
  assert.deepEqual([wearing(won), verbs(won)], [['saw'], ['plates', 'whip']]);
  const picked = choose(won, (action) => action.do === 'inherit' && action.id === 'whip');
  assert.deepEqual([wearing(picked), verbs(picked)], [['saw', 'whip'], ['lick', 'feast', 'stalk', 'leave']]);
  assert.deepEqual(wearing(recover(['venom'], ['saw'])), ['saw']);
});

// ---------- the animal that will not fight ----------
const sitting = (): Game => {
  for (const seed of SEEDS) {
    const game = choose(onMap(seed), (action) => action.do === 'hunt' && action.area === 'jungle');
    if (at(game, 'fight').fight.foe.creature.genome.body === CALM) return game;
  }
  throw new Error('no capybara came by');
};
const using = (move: MoveId) => (action: Action): boolean => action.do === 'turn' && action.plan.move === move;
check('attack the capybara and it runs away for good', () => {
  const { run, hunt, fight } = at(choose(sitting(), using('bite')), 'fight');
  assert.equal(hunt.step, 1);
  assert.notEqual(fight.foe.creature.genome.body, CALM);
  assert.ok(!run.trophies.includes(CALM));
});
// A bite at full charge into a capybara with this much health left.
const strong = (hp: number): Game => {
  const game = sitting();
  const { you, foe } = at(game, 'fight').fight;
  you.charge.bite = RULES.full;
  foe.hp = hp;
  return choose(game, using('bite'));
};
check('a blow that would kill the capybara outright does, as an ordinary win that befriends nobody', () => {
  const dead = strong(0.01);
  const { run, self } = at(dead, 'spoils');
  assert.equal(self.creature.xp.bite, 1);
  assert.deepEqual([run.trophies.includes(CALM), dead.found], [false, []]);
  assert.equal(at(strong(1), 'fight').hunt.step, 1);
});
check('guard three times running and it is yours to splice; anything else starts the count again', () => {
  const guarded = (game: Game, times: number): Game => (times === 0 ? game : guarded(choose(game, using('guard')), times - 1));
  assert.equal(at(guarded(sitting(), 2), 'fight').hunt.step, 0);
  const friends = at(guarded(sitting(), RULES.trust), 'fight');
  assert.equal(friends.hunt.step, 1);
  assert.ok(friends.run.trophies.includes(CALM));
  assert.deepEqual([guarded(sitting(), 2).found, guarded(sitting(), RULES.trust).found], [[], ['chair']]);
  assert.equal(friends.fight.you.hp, 1);
  assert.equal(at(guarded(choose(guarded(sitting(), 2), using('call')), 2), 'fight').hunt.step, 0);
});
const guards = (rank: 'prey' | 'boss'): number => Array.from({ length: 400 }, (_, seed) => begin({ seed }, fighter(born(purebred('bison')), 'player'), fighter(born(purebred('mammoth')), rank)).intent.move).filter((move) => move === 'guard').length;
check('bosses guard far more often than other enemies', () => {
  assert.ok(guards('boss') > 2 * guards('prey') + 10, `${guards('boss')} against ${guards('prey')} of 400`);
});
