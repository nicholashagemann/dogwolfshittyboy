import assert from 'node:assert/strict';
import { RULES } from '../src/rules/balance.ts';
import { born, purebred } from '../src/rules/creature.ts';
import { act, newGame, options } from '../src/rules/game.ts';
import type { Game } from '../src/rules/game.ts';
import { AREA_IDS } from '../src/rules/species.ts';
import type { SpeciesId } from '../src/rules/species.ts';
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
const as = (id: SpeciesId): Game => choose(act({ ...newGame(3), scene: { at: 'lab', parents: [id] } }, { do: 'born', genome: purebred(id) }), ({ do: verb }) => verb === 'hunt');
// Its last moment: whatever it does now, the next blow that lands kills it.
const doomed = (game: Game, last = 0): Game => {
  const ready = structuredClone(game);
  Object.assign(at(ready, 'fight').fight.you, { hp: 0.0001, last });
  let now = ready;
  while (now.scene.at === 'fight') now = choose(now, (action) => action.do === 'turn' && action.plan.move === 'call');
  return now;
};
check('an opossum plays dead once and gets home alive, and again only in round two', () => {
  const start = finish(as('opossum'));
  const second = choose(start, ({ do: verb }) => verb === 'feast');
  const { run, self } = at(doomed(second), 'map');
  const [killing, ruse] = doomed(second).events.slice(-2);
  assert.deepEqual([killing?.after.you.hp, ruse?.kind, ruse?.after.you.hp], [0, 'ruse', RULES.playDead]);
  assert.deepEqual([self.hp, self.last, self.ruse, run.dna], [RULES.playDead, 0, 0, RULES.feast]);
  const back = choose(doomed(second), (action) => action.do === 'hunt' && action.area === at(second, 'fight').hunt.area);
  assert.equal(at(back, 'fight').hunt.step, 0);
  assert.equal(doomed(back).scene.at, 'lab'); // the second time it is dead
  let game = finish(back);
  for (let i = 0; i < 2; i++) game = finish(choose(game, ({ do: verb }) => verb === 'lick'));
  const boss = choose(game, ({ do: verb }) => verb === 'lick');
  assert.equal(at(finish(boss), 'spoils').self.ruse, 0); // one area beaten is not enough
  const { run: later, hunt } = at(boss, 'fight');
  for (const area of AREA_IDS) later.beaten[area] = Number(area !== hunt.area);
  assert.equal(at(finish(boss), 'spoils').self.ruse, 1);
});
check('playing dead waits for the Last Stand, works on the way out, and only for whoever has the ability', () => {
  assert.equal(at(doomed(as('opossum'), 1), 'map').self.last, 0);
  assert.equal(doomed(as('wolf')).scene.at, 'lab');
  for (let seed = 1; seed <= 40; seed++) {
    const game = { ...structuredClone(as('opossum')), seed };
    Object.assign(at(game, 'fight').fight.you, { hp: 0.0001, last: 0 });
    assert.equal(choose(game, ({ do: verb }) => verb === 'flee').scene.at, 'map');
  }
});
check('a beaten opossum was only resting: a feast on it feeds nothing, and you choose again without it', () => {
  const met = structuredClone(hunting());
  const { fight, hunt } = at(met, 'fight');
  Object.assign(fight.foe, { creature: born(purebred('opossum')) });
  Object.assign(hunt.foes, [fight.foe]);
  const won = finish(met);
  assert.deepEqual([verbs(won), won.found], [['lick', 'feast', 'stalk', 'leave'], []]);
  const tricked = choose(won, ({ do: verb }) => verb === 'feast');
  assert.deepEqual([verbs(tricked), tricked.found], [['lick', 'stalk', 'leave'], ['resting']]);
  assert.deepEqual(at(tricked, 'spoils'), { ...at(won, 'spoils'), tricked: true }); // nothing eaten, nothing else changed
  assert.throws(() => act(tricked, { do: 'feast' }));
  assert.equal(choose(tricked, ({ do: verb }) => verb === 'stalk').scene.at, 'fight');
});
