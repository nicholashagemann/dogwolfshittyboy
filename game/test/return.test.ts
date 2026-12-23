import assert from 'node:assert/strict';
import { RULES } from '../src/rules/balance.ts';
import type { Fighter } from '../src/rules/fight.ts';
import { act, isShut, options } from '../src/rules/game.ts';
import type { Game } from '../src/rules/game.ts';
import { worst } from '../src/rules/mind.ts';
import { lastBossOf, lastNameOf } from '../src/rules/pack.ts';
import { healCost } from '../src/rules/shop.ts';
import { AREA_IDS } from '../src/rules/species.ts';
import type { AreaId } from '../src/rules/species.ts';
import { at, check, choose, finish, hunting, onMap, SEEDS } from './arena.ts';

const enter = (game: Game, id: AreaId): Game => act(game, { do: 'hunt', area: id });
const foesOf = (game: Game): readonly Fighter[] => at(game, 'fight').hunt.foes;
const flee = (game: Game): Game => { const ready = structuredClone(game); at(ready, 'fight').fight.foe.status.stun = 1; return act(ready, { do: 'flee' }); }; // stunned, so nobody dies of it
const looks = (foe: Fighter | undefined): unknown => [foe?.creature.genome, foe?.creature.mutations, foe?.creature.xp];
const next = (game: Game): Game => choose(finish(game), ({ do: verb }) => verb === 'lick');
const openIn = (game: Game): AreaId[] => options(game).flatMap((action) => (action.do === 'hunt' ? [action.area] : []));

// Every fight of an area, won.
const clear = (game: Game, id: AreaId | undefined = openIn(game)[0]): Game => {
  let now = enter(game, id ?? 'woods');
  while (now.scene.at === 'fight') now = next(now);
  return now;
};

const mutated = (seed: number): Game => { let game = onMap(seed); for (let i = 0; i < 6; i++) game = clear(game); return game; };

// ---------- who is still there when you come back ----------
check('the enemy you fled from waits at its place at full health, and so does the boss; the others are new', () => {
  for (const start of [onMap(3), mutated(3)]) {
    const [id = 'woods'] = openIn(start);
    const first = next(enter(start, id));
    const met = foesOf(first);
    const others = SEEDS.slice(0, 30).map((seed) => foesOf(enter({ ...flee(first), seed }, id)));
    for (const foes of others) {
      assert.deepEqual([looks(foes[1]), looks(foes[3])], [looks(met[1]), looks(met[3])]);
      assert.deepEqual([foes[1]?.hp, foes[1]?.rank, foes[3]?.rank], [1, 'prey', 'boss']);
    }
    for (const step of [0, 2]) assert.ok(new Set(others.map((foes) => JSON.stringify(looks(foes[step])))).size > 3, `${step}`);
  }
});
check('the boss is the same after a retreat too, and every area has its own', () => {
  const start = mutated(5);
  const [id = 'woods', other = 'delta'] = openIn(start);
  const first = enter(start, id);
  const home = choose(finish(first), ({ do: verb }) => verb === 'leave');
  assert.deepEqual(looks(foesOf(enter(home, id))[3]), looks(foesOf(first)[3]));
  assert.notDeepEqual(looks(foesOf(enter(home, other))[3]), looks(foesOf(first)[3]));
});
check('once you have beaten the enemy you fled from, another one may come', () => {
  const [id = 'woods'] = openIn(onMap(3));
  const fled = enter(flee(enter(onMap(3), id)), id);
  const home = choose(finish(fled), ({ do: verb }) => verb === 'leave');
  assert.ok(new Set(SEEDS.slice(0, 30).map((seed) => foesOf(enter({ ...home, seed }, id))[0]?.creature.genome.body)).size > 3);
});
check('whoever waits for you learns as fast as the others: leaving early does not keep a boss weak', () => {
  let game = mutated(7);
  const [id = 'woods'] = openIn(game);
  const early = foesOf(enter(game, id))[3];
  game = flee(enter(game, id));
  while (openIn(game).length > 1) game = clear(game, openIn(game).find((each) => each !== id));
  const late = foesOf(enter(game, id))[3];
  assert.deepEqual(late?.creature.genome, early?.creature.genome);
  assert.deepEqual([early?.creature.mutations.length, late?.creature.mutations.length], [1, 3]);
  assert.deepEqual(late?.creature.mutations.slice(0, 1), early?.creature.mutations);
});
const most = (foe: Fighter | undefined): number => Math.max(...(['bite', 'leg', 'body'] as const).map((each) => foe?.creature.xp[each] ?? 0));
check('the same goes for the first round', () => {
  let first = onMap(7);
  const [area = 'woods'] = openIn(first);
  const beginner = foesOf(enter(first, area))[3];
  first = flee(enter(first, area));
  while (openIn(first).length > 1) first = clear(first, openIn(first).find((each) => each !== area));
  const grown = foesOf(enter(first, area))[3];
  assert.ok(most(grown) > most(beginner));
});
check('a special cross you flee from stays, and no second one joins it', () => {
  for (const seed of SEEDS.slice(0, 20)) {
    let game = mutated(seed);
    at(game, 'map').run.rare = [0];
    game = enter(game, openIn(game)[0] ?? 'woods');
    while (at(game, 'fight').fight.foe.creature.secret === null) game = next(game);
    const { hunt, fight } = at(game, 'fight');
    const back = foesOf(enter(flee(game), hunt.area)).slice(0, 3);
    assert.deepEqual(looks(back[hunt.step]), looks(fight.foe));
    assert.equal(back.filter(({ creature }) => creature.secret !== null).length, 1);
  }
});

// ---------- what fleeing costs ----------
check('whoever you flee from uses its best attack that is ready, not what it had planned', () => {
  for (const [i, seed] of SEEDS.entries()) {
    const game = hunting(seed, i % 2 === 0 ? 'horse' : 'dog'); // nobody flees for free
    const { fight } = at(game, 'fight');
    Object.assign(fight.intent, { move: 'call', shown: 'call' });
    const { events } = act(game, { do: 'flee' });
    const used = events.flatMap((event) => (event.kind === 'move' ? [[event.by, event.id]] : []));
    assert.deepEqual(used, [['foe', worst(fight.foe, fight.you).id]]);
  }
});

// ---------- what healing costs ----------
check('each heal costs 1 DNA more than the one before, until you beat a boss', () => {
  let game = onMap();
  at(game, 'map').run.dna = 10;
  const paid = [1, 2, 3].map(() => {
    at(game, 'map').self.hp = 0.1;
    const before = at(game, 'map').run.dna;
    game = choose(game, ({ do: verb }) => verb === 'heal');
    return before - at(game, 'map').run.dna;
  });
  assert.deepEqual(paid, [1, 2, 3]);
  Object.assign(at(game, 'map').self, { hp: 0.1 });
  at(game, 'map').run.dna = 3;
  assert.ok(options(game).every(({ do: verb }) => verb !== 'heal')); // the fourth costs 4
  const { run } = at(clear(game), 'map');
  assert.deepEqual([healCost(run), run.heals], [RULES.heal.cost, 0]);
});

// ---------- the last boss ----------
check('once the areas have mutated, one of them is shut until the other five are beaten, and the last boss waits there', () => {
  assert.equal(new Set(SEEDS.map((seed) => at(onMap(seed), 'map').run.last)).size, AREA_IDS.length); // any of them
  assert.deepEqual(openIn(onMap(4)), AREA_IDS); // in round one nothing is shut
  let game = mutated(4);
  const { run, run: { last } } = at(game, 'map');
  assert.ok(isShut(run, last));
  assert.throws(() => enter(game, last), /cannot hunt/u);
  while (openIn(game).length > 1) { assert.ok(!openIn(game).includes(last)); game = clear(game); }
  game = clear(game);
  assert.deepEqual([openIn(game), lastNameOf('delta')], [[last], 'reaper']);
  assert.deepEqual(foesOf(enter(game, last))[3]?.creature.genome, lastBossOf(last));
});
