import assert from 'node:assert/strict';
import { RULES } from '../src/rules/balance.ts';
import { born, builds, inflicts } from '../src/rules/creature.ts';
import { fittingFor } from '../src/rules/fitting.ts';
import type { Fighter } from '../src/rules/fight.ts';
import { act, options } from '../src/rules/game.ts';
import type { Game } from '../src/rules/game.ts';
import { witsOf } from '../src/rules/mind.ts';
import { MOVES, mutation } from '../src/rules/moves.ts';
import { packOf } from '../src/rules/pack.ts';
import { secret, SECRET_IDS } from '../src/rules/secrets.ts';
import { area, AREA_IDS } from '../src/rules/species.ts';
import type { AreaId } from '../src/rules/species.ts';
import { check, finish, onMap, SEEDS } from './arena.ts';

// ---------- a special cross among the animals of round two ----------
const wild = { level: 6, crossed: true, finale: false, mutants: 2 };
const packs = (id: AreaId, rare: boolean): Fighter[][] => SEEDS.map((seed) => packOf({ seed }, id, { ...wild, rare }, null));
const specialsIn = (pack: readonly Fighter[]): Fighter[] => pack.filter(({ creature }) => creature.secret !== null);
check('an ordinary animal of round two is never a special cross', () => {
  for (const id of AREA_IDS) for (const pack of packs(id, false)) assert.equal(specialsIn(pack).length, 0, id);
});
check('where one waits, exactly one of the three animals is one, with mutations, as clever as a mutant boss', () => {
  for (const id of AREA_IDS) {
    const all = packs(id, true);
    for (const pack of all) {
      const [one, two] = specialsIn(pack);
      assert.ok(one !== undefined && two === undefined && one.rank === 'prey', id);
      assert.deepEqual([one.creature.mutations.length, RULES.wits.indexOf(witsOf(one))], [2, 5]);
    }
    for (const { creature: { mutations: [first = 'saw'] } } of all.flatMap(specialsIn)) assert.equal(mutation(first).inflict, undefined, first); // chosen to suit it, not drawn
    assert.equal(new Set(all.map((pack) => pack.findIndex(({ creature }) => creature.secret !== null))).size, 3, id); // any of the three
  }
});
const kindsIn = (id: AreaId): Set<string> => new Set(packs(id, true).flatMap(specialsIn).map(({ creature }) => creature.secret ?? ''));
check('it is a cross of two animals of the area where there is such a pair, and any where there is none', () => {
  assert.deepEqual([...kindsIn('woods'), ...kindsIn('mountains')], ['stink', 'eyes']);
  for (const id of ['jungle', 'savanna', 'tundra', 'delta'] as const) assert.ok(kindsIn(id).size > 8, id);
  const met = new Set(AREA_IDS.flatMap((id) => [...kindsIn(id)]));
  assert.deepEqual(SECRET_IDS.filter((id) => !met.has(id)), ['dogwolf', 'minotaur', 'devil', 'ego', 'highhorse', 'hogzilla']); // only the lab makes these
});
check('it never takes the place of the animal that killed you', () => {
  const [killer = 'wolf'] = area('woods').prey;
  for (const seed of SEEDS) for (const step of [0, 1, 2]) assert.equal(packOf({ seed }, 'woods', { ...wild, rare: true }, { step, killer })[step]?.creature.genome.body, killer);
});
check('every special cross has mutations that suit it, and they never bring a second way to take your turn, your aim or your charge', () => {
  for (const id of SECRET_IDS) for (const genome of builds(...secret(id).pair)) for (const seed of SEEDS.slice(0, 5)) {
    const beast = born(genome);
    const mutations = fittingFor({ seed }, beast, 2);
    const denials = MOVES.flatMap((move) => inflicts({ ...beast, mutations }, move)).filter((status) => status === 'stun' || status === 'blind' || status === 'fear');
    assert.ok(mutations.length === 2 && mutation(mutations[0] ?? 'saw').inflict === undefined && denials.length <= 1, `${id} ${mutations.join()} ${denials.join()}`);
  }
});

// ---------- once or twice in a run ----------
const runOf = (game: Game) => (game.scene.at === 'map' ? game.scene.run : null);
check('a run has one before the third area of round two, and in about half of the runs another in the third or fourth', () => {
  const all = Array.from({ length: 400 }, (_, i) => runOf(onMap(i + 1))?.rare ?? []);
  for (const rare of all) assert.ok((rare.length === 1 || rare.length === 2) && [0, 1].includes(rare[0] ?? 9) && [2, 3].includes(rare[1] ?? 2), rare.join());
  const share = all.filter(({ length }) => length === 2).length / all.length;
  assert.ok(share > 0.4 && share < 0.6, String(share));
  assert.equal(new Set(all.map((rare) => rare.join())).size, 6); // each of them in either area
});
const inRoundTwo = (beaten: number, rare: number[]): Game => {
  const game = onMap(4);
  const run = runOf(game);
  if (game.scene.at !== 'map' || run === null) throw new Error('not on the map');
  const done = { woods: 1, mountains: 1, jungle: 1, savanna: 1, tundra: 1, delta: 1 };
  for (const id of AREA_IDS.slice(0, beaten)) done[id] = 2;
  return { ...game, scene: { ...game.scene, run: { ...run, beaten: done, rare } } };
};
const hunting = (game: Game): Game => { const hunt = options(game).find((action) => action.do === 'hunt'); return hunt === undefined ? game : act(game, hunt); };
const waiting = (game: Game): number => (game.scene.at === 'fight' ? specialsIn(game.scene.hunt.foes.slice(0, 3)).length : -1);
check('it waits in the area you enter at that point of the run, whichever one that is, and nowhere in round one', () => {
  const met = (beaten: number, ...rare: number[]): number => waiting(hunting(inRoundTwo(beaten, rare)));
  assert.deepEqual([met(0, 0), met(0, 1), met(1, 1), met(3, 0, 3), met(4, 0, 3)], [1, 0, 1, 1, 0]);
  assert.equal(waiting(hunting(onMap(3))), 0);
});
const on = (game: Game): Game => { const next = options(game).find((action) => action.do === 'feast' || action.do === 'lick'); return next === undefined ? game : act(game, next); };
check('once beaten, it does not come back', () => {
  let game = hunting(inRoundTwo(0, [0, 2]));
  while (game.scene.at === 'fight' && game.scene.fight.foe.creature.secret === null) game = on(finish(game));
  assert.ok(game.scene.at === 'fight' && game.scene.fight.foe.creature.secret !== null);
  game = finish(game);
  assert.ok(game.scene.at === 'spoils');
  assert.deepEqual(game.scene.run.rare, [2]);
});
