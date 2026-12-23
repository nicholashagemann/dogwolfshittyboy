import assert from 'node:assert/strict';
import { RULES } from '../src/rules/balance.ts';
import { options } from '../src/rules/game.ts';
import type { Game } from '../src/rules/game.ts';
import { at, check, choose, finish, hunting, onMap } from './arena.ts';

const verbs = (game: Game): string[] => options(game).map(({ do: verb }) => verb);
const does = (game: Game, verb: string): Game => choose(game, (action) => action.do === verb);
const back = (game: Game, area: string): Game => choose(game, (action) => action.do === 'hunt' && action.area === area);

check('picked clean: a fight feeds you once, however you leave, and the others still do', () => {
  const start = back(onMap(), 'savanna'); // no opossums there, which never feed you
  const { area } = at(start, 'fight').hunt;
  const second = does(finish(start), 'feast');
  for (const home of [does(second, 'flee'), does(finish(second), 'leave')]) {
    const again = finish(back(home, area));
    assert.deepEqual(verbs(again), ['lick', 'stalk', 'leave']);
    assert.ok(verbs(finish(does(again, 'lick'))).includes('feast'));
    const { run } = at(home, 'map');
    assert.equal(run.dna, RULES.feast); // nothing eaten is ever taken back
  }
  const elsewhere = options(does(second, 'flee')).find((action) => action.do === 'hunt' && action.area !== area);
  assert.ok(elsewhere?.do === 'hunt');
  assert.ok(verbs(finish(back(does(second, 'flee'), elsewhere.area))).includes('feast'));
});
check('picked clean: the boss always feeds you, and beating it lays the table again', () => {
  let game = back(onMap(), 'savanna');
  const { area } = at(game, 'fight').hunt;
  for (let i = 0; i < 3; i++) game = does(finish(game), 'feast');
  game = finish(back(does(game, 'flee'), area));
  for (let i = 0; i < 3; i++) game = finish(does(game, 'lick'));
  assert.deepEqual(verbs(game), ['lick', 'feast', 'stalk']);
  assert.deepEqual(at(does(game, 'feast'), 'map').run.eaten, {});
});
check('healing brings back the same share of health and of every hurt part; a broken part needs mending', () => {
  const game = onMap();
  const { run, self } = at(game, 'map');
  Object.assign(self, { hp: 0.4 });
  Object.assign(self.parts, { head: 0, legs: 0.7, tail: 0.2 });
  run.dna = RULES.heal.cost + RULES.mend.cost;
  const healed = does(game, 'heal');
  assert.deepEqual([at(healed, 'map').self.hp, at(healed, 'map').self.parts.head, at(healed, 'map').self.parts.legs, at(healed, 'map').self.parts.tail], [0.9, 0, 1, 0.7]);
  assert.deepEqual(options(healed).flatMap((action) => (action.do === 'mend' ? [action.part] : [])), ['head']);
  const mended = choose(healed, (action) => action.do === 'mend' && action.part === 'head');
  const { run: after, self: whole } = at(mended, 'map');
  assert.deepEqual([whole.parts.head, whole.parts.legs, whole.hp, after.dna], [1, 1, 0.9, 0]);
  assert.ok(!verbs(mended).includes('mend'));
});
check('licking wounds brings back the same share of health and of every hurt part, and nothing of a broken one', () => {
  for (const [id, share] of [['dog', RULES.lick], ['pig', RULES.lick + 0.15]] as const) {
    const won = finish(hunting(1, id));
    const { self } = at(won, 'spoils');
    self.hp = 0.3;
    Object.assign(self.parts, { head: 0, body: 0.9, legs: 0.2, tail: 1 });
    const { hp, parts } = at(does(won, 'lick'), 'fight').fight.you;
    assert.deepEqual([hp, parts.head, parts.body, parts.legs, parts.tail], [0.3 + share, 0, 1, 0.2 + share, 1]);
  }
});
check('nothing to pay for: no heal for a whole animal at full health, no mending of a part that is only hurt or without the DNA', () => {
  const game = onMap();
  const { run, self } = at(game, 'map');
  run.dna = 5;
  assert.ok(!verbs(game).includes('heal') && !verbs(game).includes('mend'));
  self.parts.tail = 0.4;
  assert.ok(verbs(game).includes('heal') && !verbs(game).includes('mend'));
  const { hp, parts } = at(does(game, 'heal'), 'map').self;
  assert.deepEqual([hp, parts.tail], [1, 0.9]);
  self.parts.tail = 0;
  assert.ok(!verbs(game).includes('heal') && verbs(game).at(-1) === 'mend');
  run.dna = RULES.mend.cost - 1;
  assert.ok(!verbs(game).includes('mend'));
});
