import assert from 'node:assert/strict';
import { isDeepStrictEqual } from 'node:util';
import { RULES } from '../src/rules/balance.ts';
import { levelOf, purebred } from '../src/rules/creature.ts';
import type { Genome } from '../src/rules/creature.ts';
import { act, mutationCost, newGame, options, replay, roundOf } from '../src/rules/game.ts';
import type { Fighter } from '../src/rules/fight.ts';
import type { Game } from '../src/rules/game.ts';
import { mutation } from '../src/rules/moves.ts';
import { pick } from '../src/rules/rng.ts';
import { bossesOf } from '../src/rules/pack.ts';
import { area, AREA_IDS, STARTERS } from '../src/rules/species.ts';
import type { SpeciesId } from '../src/rules/species.ts';
import { NOTHING, load, placeOf, read, write } from '../src/ui/save.ts';
import { at, check, choose, finish, hunting, onMap, SEEDS, strikes } from './arena.ts';

const fighters = ({ scene }: Game) => {
  if (scene.at === 'fight') return [scene.fight.you, scene.fight.foe];
  return scene.at === 'lab' ? [] : [scene.self];
};
const wander = (seed: number, steps: number): { game: Game; picks: number[]; places: number[]; trail: Game[] } => {
  const dice = { seed };
  const picks: number[] = [];
  const places: number[] = []; // the same picks, as a save counts them
  const trail = [newGame(seed)];
  let [game] = [newGame(seed)];
  for (let i = 0; i < steps; i++) {
    const choice = pick(dice, [...options(game).keys()]);
    const action = options(game)[choice];
    assert.ok(action !== undefined);
    picks.push(choice);
    places.push(placeOf(game, action));
    game = act(game, action);
    trail.push(game);
  }
  return { game, picks, places, trail };
};
const fleeAs = (id: SpeciesId) => choose(choose(finish(hunting(3, id)), ({ do: verb }) => verb === 'lick'), ({ do: verb }) => verb === 'flee');
const mauled = (last: number): Game => {
  for (const seed of SEEDS) {
    const game = { ...hunting(), seed };
    const { fight } = at(game, 'fight');
    Object.assign(fight.you, { hp: 0.001, last });
    fight.intent = { move: 'bite', shown: 'bite', aim: 'body', focus: false };
    const next = choose(game, ({ do: verb }) => verb === 'flee');
    if (strikes(next.events).some(({ damage }) => damage > 0)) return next;
  }
  throw new Error('it never hit');
};
const afterwards = (verb: string, id: SpeciesId = 'dog') => at(choose(finish(hunting(1, id)), (action) => action.do === verb), 'fight');
const clear = (game: Game): Game => {
  let now = choose(game, ({ do: verb }) => verb === 'hunt');
  while (now.scene.at !== 'map' && now.scene.at !== 'won') now = now.scene.at === 'fight' ? finish(now) : choose(now, ({ do: verb }) => verb === 'lick');
  return now;
};

// ---------- any game ----------
check('every option offered is safe, and the numbers stay in range', () => {
  for (const seed of SEEDS) for (const game of wander(seed, 60).trail) {
    assert.ok(options(game).length > 0);
    for (const { hp, charge, parts, focus, creature } of fighters(game)) {
      assert.ok(hp > 0 && hp <= 1 && focus >= 0);
      assert.ok(Object.values(charge).every((value) => value >= 1 && value <= RULES.full));
      assert.ok(Object.values(parts).every((value) => value >= 0 && value <= 1));
      assert.equal(new Set(creature.mutations.map((id) => mutation(id).part)).size, creature.mutations.length);
    }
  }
});
check('acting never changes the game you had', () => {
  for (const game of wander(5, 60).trail) {
    const before = structuredClone(game);
    const [action] = options(game);
    assert.ok(action !== undefined);
    act(game, action);
    assert.deepEqual(game, before);
  }
});
check('an action from another place is refused', () => { assert.throws(() => act(newGame(1), { do: 'flee' }), /cannot flee/u); });
check('the same seed and picks give the same game, through a save and back', () => {
  for (const seed of [1, 2, 3]) {
    const { game, picks, places } = wander(seed, 80);
    assert.deepEqual(replay(seed, picks), game);
    const saved = read(write({ seed, before: NOTHING, picks: places }, game));
    assert.ok(saved !== null);
    assert.deepEqual(load(saved), game);
  }
  assert.notDeepEqual(hunting(1).scene, hunting(2).scene);
});
check('a broken or older save is ignored', () => { for (const text of ['', '0 5 1', '1', '1 x', '1 5 y']) assert.equal(read(text), null, text); });

// ---------- a run ----------
check('specials under three charge and aimed blows while blind are not offered', () => {
  const game = hunting(1, 'bull');
  const { you } = at(game, 'fight').fight;
  const plans = () => options(game).flatMap((action) => (action.do === 'turn' ? [action.plan] : []));
  assert.ok(plans().some(({ move, aim }) => move === 'special' && aim === 'head'));
  you.charge.special = RULES.specialCharge - 1;
  you.status.blind = 1;
  assert.ok(plans().every(({ move, aim }) => move !== 'special' && aim === 'body'));
});
check('the killing blow is the move that learns', () => {
  for (const move of ['bite', 'leg', 'body'] as const) {
    const { creature } = at(finish(hunting(), move), 'spoils').self;
    assert.deepEqual(Object.entries(creature.xp).filter(([, kills]) => kills > 0), [[move, 1]]);
    assert.equal(levelOf(creature, move), 2);
  }
});
check('fleeing costs one blow and the area starts over', () => {
  const away = fleeAs('dog');
  assert.deepEqual(strikes(away.events).map(({ by }) => by), ['foe']);
  assert.equal(at(choose(away, ({ do: verb }) => verb === 'hunt'), 'fight').hunt.step, 0);
  assert.equal(strikes(fleeAs('horse').events).length, 1); // the horse too
});
// A whole area without a Last Stand, after so many others: what the boss leaves you with.
const standsAfter = (others: number, id: SpeciesId = 'dog'): number => {
  let game = hunting(1, id);
  const { run, hunt, fight } = at(game, 'fight');
  for (const [i, other] of AREA_IDS.filter((each) => each !== hunt.area).entries()) run.beaten[other] = Math.floor((others + 4 - i) / 5);
  run.beaten[hunt.area] = Number(others > 5);
  fight.you.last = 0;
  for (let i = 0; i < 3; i++) game = choose(finish(game), ({ do: verb }) => verb === 'lick');
  return at(finish(game), 'spoils').self.last;
};
check('Last Stand saves you once, and does not come back by itself, not even when the areas mutate', () => {
  const saved = at(mauled(1), 'map').self;
  assert.deepEqual([saved.hp, saved.last], [0.01, 0]);
  assert.equal(mauled(0).scene.at, 'lab');
  assert.deepEqual([0, 4, 5, 6, 9].map((others) => standsAfter(others)), [0, 0, 0, 0, 0]);
});
check('beasts you beat become parents after you die', () => {
  const game = choose(finish(hunting(4)), ({ do: verb }) => verb === 'lick');
  const { run, fight } = at(game, 'fight');
  Object.assign(fight.you, { hp: 0.0001, last: 0 });
  let dead = game;
  while (dead.scene.at === 'fight') dead = choose(dead, (action) => action.do === 'turn' && action.plan.move === 'call');
  assert.deepEqual(at(dead, 'lab').parents, [...STARTERS, ...run.trophies]);
  const born = options(dead).map((action) => (action.do === 'born' ? action.genome : null));
  assert.ok(!dead.mixing && run.trophies.length > 0);
  assert.deepEqual(born, [...STARTERS, ...run.trophies].map(purebred)); // each on its own, before Unholy Union opens
  assert.equal(run.trophies.length, 1);
});
check('a mutation costs more each time and brings a new offer for the parts left', () => {
  let game = onMap();
  for (const cost of RULES.mutate) {
    const { run, self } = at(game, 'map');
    assert.equal(mutationCost(self), cost);
    run.dna = cost - 1;
    assert.ok(options(game).every(({ do: verb }) => verb !== 'mutate'));
    run.dna = cost;
    game = choose(game, ({ do: verb }) => verb === 'mutate');
    assert.equal(at(game, 'map').run.dna, 0);
  }
  assert.deepEqual(at(game, 'map').run.offer, []);
});
check('healing, feasting and stalking do what they say', () => {
  const game = onMap();
  const { run, self } = at(game, 'map');
  Object.assign(self, { hp: 0.2 });
  run.dna = RULES.heal.cost;
  const healed = at(choose(game, ({ do: verb }) => verb === 'heal'), 'map');
  assert.deepEqual([healed.self.hp, healed.run.dna], [0.7, 0]);
  assert.deepEqual([afterwards('feast').run.dna, afterwards('feast', 'goat').run.dna], [3, 4]);
  const { bite, leg, body } = afterwards('stalk').fight.you.charge; // the three start one apart, in any order
  assert.deepEqual([bite, leg, body].toSorted((a, b) => a - b), [2, 3, 4].map((charge) => charge + RULES.stalk));
});
check('a boss alone gives enough DNA to bring back all health', () => {
  let game = onMap();
  const { run, self } = at(game, 'map');
  run.dna = RULES.bossDna;
  Object.assign(self, { hp: 0.01 });
  while (options(game).some(({ do: verb }) => verb === 'heal')) game = choose(game, ({ do: verb }) => verb === 'heal');
  const after = at(game, 'map');
  assert.equal(after.self.hp, 1);
});
const genomesOf = (foes: readonly Fighter[]): SpeciesId[] => foes.slice(0, 3).flatMap(({ creature }) => Object.values(creature.genome));
const packOf = (game: Game) => at(choose(game, ({ do: verb }) => verb === 'hunt'), 'fight').hunt.foes.map(({ creature }) => creature.genome);
const byText = (a: unknown, b: unknown): number => JSON.stringify(a).localeCompare(JSON.stringify(b));
check('round two opens after all six areas, with mutants, and then you have won', () => {
  let game = onMap(9);
  for (let i = 0; i < 6; i++) {
    assert.equal(roundOf(at(game, 'map').run), 0);
    assert.equal(options(game).filter(({ do: verb }) => verb === 'hunt').length, 6 - i);
    game = clear(game);
  }
  assert.equal(roundOf(at(game, 'map').run), 1);
  const { foes } = at(choose(game, ({ do: verb }) => verb === 'hunt'), 'fight').hunt;
  assert.deepEqual(foes.map(({ creature }) => creature.mutations.length), [1, 1, 1, 1]);
  const secrets: (string | null)[][] = [];
  const counts: number[][] = [];
  const met: (Genome | undefined)[] = AREA_IDS.map((id) => purebred(area(id).boss));
  for (let i = 0; i < 6; i++) {
    const pack = at(choose(game, ({ do: verb }) => verb === 'hunt'), 'fight').hunt.foes;
    secrets.push(pack.map(({ creature }) => creature.secret));
    met.push(pack[3]?.creature.genome);
    counts.push([pack[0], pack[3]].map((foe) => foe?.creature.mutations.length ?? 0));
    game = clear(game);
  }
  assert.deepEqual(at(game, 'won').bosses.toSorted(byText), met.toSorted(byText)); // the twelve it really fought
  const next = at(choose(game, ({ do: verb }) => verb === 'again'), 'lab');
  assert.ok(next.parents.length > STARTERS.length); // everything it beat on the way
  assert.deepEqual(counts, [[1, 1], [1, 1], [2, 2], [2, 2], [3, 3], [3, 4]]);
  assert.ok(secrets.slice(0, 5).every((pack) => pack[3] === null));
  assert.equal(typeof secrets.at(-1)?.[3], 'string');
});
// No special cross waits anywhere: test/rare.test.ts is about those.
const withoutRares = (game: Game): Game => { const scene = at(game, 'map'); return { ...game, scene: { ...scene, run: { ...scene.run, rare: [] } } }; };
check('in a mutated area the six animals pair off into three crosses, led by a boss that is new each time', () => {
  let game = onMap(9);
  assert.ok(packOf(game).every(({ head, body }) => head === body)); // round one is all purebred
  for (let i = 0; i < 6; i++) game = clear(game);
  game = withoutRares(game);
  const led = new Set<string>();
  for (let seed = 1; seed <= 60; seed++) {
    const hunt = options(game).filter((action) => action.do === 'hunt')[seed % 5]; // the last area is still shut
    assert.ok(hunt !== undefined);
    const { foes } = at(act({ ...game, seed }, hunt), 'fight').hunt;
    const parents = [...new Set(genomesOf(foes))];
    assert.deepEqual(parents.toSorted(), area(hunt.area).prey.toSorted());
    const boss = foes[3]?.creature.genome;
    assert.ok(boss !== undefined && bossesOf(hunt.area).flat().some((each) => isDeepStrictEqual(each, boss)));
    led.add(JSON.stringify(boss));
    for (const { creature } of foes.slice(0, 3)) assert.equal(creature.secret, null);
  }
  assert.ok(led.size > 30, `${led.size}`);
});
check('in a mutated area, what killed you is the body of the cross waiting where you fell', () => {
  let game = onMap(9);
  for (let i = 0; i < 6; i++) game = clear(game);
  game = withoutRares(game);
  for (const step of [0, 1, 2]) {
    for (let seed = 1; seed <= 20; seed++) {
      const met = act({ ...game, seed, grave: { area: 'tundra', step, killer: 'hare', genome: purebred('dog'), secret: null, mutations: [], broken: [] } }, { do: 'hunt', area: 'tundra' });
      const { foes } = at(met, 'fight').hunt;
      assert.equal(foes[step]?.creature.genome.body, 'hare');
      assert.equal(new Set(genomesOf(foes)).size, 6);
    }
  }
});
check('no enemy ever focuses, whatever it plans', () => {
  for (const seed of SEEDS) for (const { scene } of wander(seed, 60).trail) if (scene.at === 'fight') assert.equal(scene.fight.intent.focus, false);
});
const mixes = (game: Game): number => options(game).filter((action) => action.do === 'born' && action.genome.head !== action.genome.body).length;
check('two animals can only be crossed once all six areas have been beaten in one life, and then for good', () => {
  let game = onMap(9);
  for (let i = 0; i < 5; i++) game = clear(game);
  assert.equal(game.mixing, false);
  assert.equal(mixes({ ...game, scene: { at: 'lab', parents: STARTERS } }), 0);
  assert.equal(options({ ...game, scene: { at: 'lab', parents: STARTERS } }).length, STARTERS.length);
  game = clear(game);
  assert.equal(game.mixing, true);
  assert.ok(mixes({ ...game, scene: { at: 'lab', parents: STARTERS } }) > 0);
});
