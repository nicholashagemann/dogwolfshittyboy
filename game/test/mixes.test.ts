import assert from 'node:assert/strict';
import { RULES } from '../src/rules/balance.ts';
import { born, purebred, statOf } from '../src/rules/creature.ts';
import type { Genome } from '../src/rules/creature.ts';
import { abilitiesOf, builds, CARRIES, crossOf, lineOf, mixesOf } from '../src/rules/crossing.ts';
import type { Line, Mix, Parents } from '../src/rules/crossing.ts';
import { fighter } from '../src/rules/fight.ts';
import { stat } from '../src/rules/force.ts';
import { newGame, options } from '../src/rules/game.ts';
import { livesOf } from '../src/rules/lives.ts';
import { PARTS } from '../src/rules/moves.ts';
import type { Part } from '../src/rules/moves.ts';
import { bossesOf, lastBossOf, packOf } from '../src/rules/pack.ts';
import { secret, SECRET_IDS, secretBetween } from '../src/rules/secrets.ts';
import { area, AREA_IDS, species, STARTERS, STATS } from '../src/rules/species.ts';
import type { SpeciesId, Stat } from '../src/rules/species.ts';
import { check, ruled } from './arena.ts';

// The rule for crossing two animals: who gives which part, what the parts bring, how much a cross can hold, and whose ability it gets.
const EVERYONE: readonly SpeciesId[] = [...STARTERS, ...AREA_IDS.flatMap((id) => [...area(id).prey, area(id).boss])];
const COUPLES: readonly Parents[] = EVERYONE.flatMap((a, i) => EVERYONE.slice(i + 1).map((b): Parents => [a, b]));
const ORDINARY = COUPLES.filter((pair) => secretBetween(...pair) === null);
const text = (of: unknown): string => JSON.stringify(of);
const total = (line: Line): number => STATS.reduce((sum, name) => sum + line[name], 0);
const givers = (mix: Mix): SpeciesId[] => PARTS.map((part) => mix[part]);
const eitherWay = ([a, b]: Parents): readonly Parents[] => [[a, b], [b, a]];
const partsOf = ({ head, body, legs, tail }: Mix): Mix => ({ head, body, legs, tail });

check('two animals mix in fourteen ways, and each of them gives at least one part', () => {
  assert.equal(COUPLES.length, 1128);
  for (const pair of COUPLES) {
    const mixes = mixesOf(pair);
    assert.deepEqual([mixes.length, new Set(mixes.map(text)).size], [14, 14], text(pair));
    for (const mix of mixes) assert.deepEqual(new Set(givers(mix)), new Set(pair));
  }
  for (const id of EVERYONE) assert.equal(crossOf([id, 'dog'], purebred(id), id), null); // one parent gives everything: no cross
});
const FROM: Readonly<Record<Stat, Part>> = { health: 'body', defense: 'body', attack: 'head', senses: 'head', speed: 'legs', dodge: 'tail' };
check('the head brings attack and senses, the body health and defense, the legs speed and the tail dodge', () => {
  assert.deepEqual(CARRIES, { head: ['attack', 'senses'], body: ['health', 'defense'], legs: ['speed'], tail: ['dodge'] });
  for (const pair of ORDINARY) for (const genome of builds(...pair)) {
    const { before } = lineOf(genome);
    for (const name of STATS) assert.equal(before[name], species(genome[FROM[name]]).stats[name], `${name} of ${text(genome)}`);
    assert.equal(genome.senses, genome.head);
  }
});
check('any two animals can give three stats each', () => {
  for (const pair of COUPLES) {
    const shares = builds(...pair).map((genome) => PARTS.filter((part) => genome[part] === pair[0]).flatMap((part) => CARRIES[part]).length);
    assert.ok(shares.includes(3), text(pair));
  }
});

// ---------- the cap ----------
// Says what is wrong with what this cross lost, or nothing.
const isFair = (before: Line, line: Line): boolean => {
  const most = Math.max(...STATS.map((name) => line[name]));
  const lower = STATS.filter((name) => line[name] < before[name]);
  if (lower.some((name) => line[name] < most - 1)) return false; // only ever the highest
  const equals = STATS.filter((name) => before[name] >= most && line[name] >= most - 1 && (line[name] === most || lower.includes(name))); // once as high as each other
  return equals.every((name, i) => line[name] === most || equals.slice(0, i).every((earlier) => line[earlier] < most)); // the first ones went first
};
check('every stat of every cross is a whole number, and an ordinary cross never holds more than the cap, whatever the cap is', () => {
  for (const cap of [20, 19, 18]) ruled({ cap }, () => {
    for (const pair of ORDINARY) for (const genome of builds(...pair)) {
      const { line, before, lost } = lineOf(genome);
      assert.ok(STATS.every((name) => Number.isInteger(line[name]) && line[name] >= 1), text(line));
      assert.equal(total(line), Math.min(cap, total(before)), text(genome));
      assert.ok(isFair(before, line), `${text(before)} became ${text(line)}`);
      for (const name of STATS) assert.equal(before[name] - (lost[name] ?? 0), line[name]);
      assert.ok(Object.values(lost).every((points) => points > 0));
    }
    for (const id of EVERYONE) assert.deepEqual(lineOf(purebred(id)), { line: species(id).stats, before: species(id).stats, lost: {} }); // a pure animal keeps all it has
  });
});
check('what is over comes off the highest stat, one point at a time, and of equals the first on the card loses it', () => {
  const cross = crossOf(['mammoth', 'zebra'], { head: 'mammoth', body: 'mammoth', legs: 'zebra', tail: 'zebra' }, 'mammoth');
  assert.ok(cross !== null);
  const before = { health: 6, attack: 4, defense: 5, speed: 5, dodge: 3, senses: 2 };
  const steps: readonly (readonly [number, Line])[] = [
    [25, before], [24, { ...before, health: 5 }], [23, { ...before, health: 4 }], [22, { ...before, health: 4, defense: 4 }],
    [21, { ...before, health: 4, defense: 4, speed: 4 }], [20, { ...before, health: 3, defense: 4, speed: 4 }], [19, { ...before, health: 3, attack: 3, defense: 4, speed: 4 }],
  ];
  for (const [cap, line] of steps) ruled({ cap }, () => { assert.deepEqual([lineOf(cross).before, lineOf(cross).line], [before, line]); });
  ruled({ cap: 20 }, () => { assert.deepEqual(lineOf(cross).lost, { health: 3, defense: 1, speed: 1 }); });
});
check('the numbers in a fight are the ones the laboratory shows, with mutations on top', () => {
  for (const pair of COUPLES) for (const genome of builds(...pair)) {
    const { line } = lineOf(genome);
    for (const name of STATS) assert.equal(statOf(born(genome), name), line[name], text(genome));
  }
  for (const id of AREA_IDS) for (const name of STATS) assert.equal(statOf(born(lastBossOf(id)), name), lineOf(lastBossOf(id)).line[name]);
  const [full] = builds('mammoth', 'zebra');
  assert.ok(full !== undefined);
  assert.equal(statOf(born(full, 0, ['plates']), 'defense'), lineOf(full).line.defense + 2);
});
check('a broken head halves attack and senses, and nothing else', () => {
  for (const id of ['wolf', 'hare'] as const) {
    const [whole, hurt] = [fighter(born(purebred(id)), 'player'), fighter(born(purebred(id)), 'player')];
    hurt.parts.head = 0;
    assert.deepEqual(STATS.filter((name) => stat(hurt, name) === stat(whole, name) * RULES.broken), ['attack', 'senses']);
    assert.deepEqual(STATS.filter((name) => stat(hurt, name) === stat(whole, name)), ['health', 'defense', 'speed', 'dodge']);
  }
});

// ---------- the ability ----------
check('an ability is on offer when its parent gives the part it is made with, and else the part is named', () => {
  const mix = { head: 'megatherium', body: 'wolf', legs: 'wolf', tail: 'wolf' } as const;
  assert.deepEqual(abilitiesOf(['wolf', 'megatherium'], mix), [{ from: 'wolf', usable: false, needs: 'head' }, { from: 'megatherium', usable: false, needs: 'legs' }]);
  assert.deepEqual(abilitiesOf(['megatherium', 'zebra'], { ...mix, body: 'zebra', legs: 'zebra', tail: 'zebra' }), [{ from: 'megatherium', usable: false, needs: 'legs' }, { from: 'zebra', usable: true }]);
  for (const pair of ORDINARY) for (const each of mixesOf(pair)) for (const offer of abilitiesOf(pair, each)) {
    const { special } = species(offer.from);
    const needs = special.kind === 'move' ? special.move.part : null;
    const usable = offer.from !== 'cat' && (needs === null || each[needs] === offer.from);
    assert.deepEqual(offer, usable ? { from: offer.from, usable } : { from: offer.from, usable, needs }, `${text(each)} with ${offer.from}`);
  }
});
check('the crosses that are allowed are exactly the ones whose ability is on offer, each of them once', () => {
  for (const pair of ORDINARY) {
    const offered = mixesOf(pair).flatMap((mix) => abilitiesOf(pair, mix).filter(({ usable }) => usable).map(({ from }) => text({ ...mix, senses: mix.head, special: from })));
    assert.deepEqual(builds(...pair).map(text), offered, text(pair));
    assert.equal(new Set(offered).size, offered.length);
  }
  assert.ok(!builds('wolf', 'megatherium').some(({ head, legs }) => head === 'megatherium' && legs === 'wolf')); // neither can use what it has
});
check('nine lives are never passed on, whatever a cat gives', () => {
  for (const other of EVERYONE.filter((id) => id !== 'cat')) for (const pair of eitherWay(['cat', other])) {
    for (const mix of mixesOf(pair)) assert.deepEqual(abilitiesOf(pair, mix).find(({ from }) => from === 'cat'), { from: 'cat', usable: false, needs: null });
    const made = builds(...pair);
    assert.ok(made.length >= 7 && made.every((genome) => genome.special === other && livesOf(fighter(born(genome), 'player')) === null), other);
  }
});
check('a special cross can have any of the fourteen mixes, and is the same animal in all of them', () => {
  for (const id of SECRET_IDS) {
    const [a, b] = secret(id).pair;
    const made = builds(a, b);
    assert.deepEqual(made.map((genome) => text(partsOf(genome))), mixesOf([a, b]).map(text), id);
    for (const genome of made) {
      const { line, lost } = lineOf(genome);
      assert.deepEqual([STATS.map((name) => line[name]).join(''), lost, born(genome).secret], [secret(id).line, {}, id]);
      const asked = eitherWay([a, b]).flatMap((pair) => pair.map((ability) => text(crossOf(pair, genome, ability))));
      assert.deepEqual(new Set(asked), new Set([text(genome)])); // whoever comes first, and whichever ability is asked for
      assert.ok(abilitiesOf([a, b], genome).some(({ usable }) => usable));
    }
  }
});

// ---------- where the crosses are used ----------
check('every cross you can begin as is spelled the way crossOf spells it, so a save finds it again', () => {
  const pairs: readonly Parents[] = [['dog', 'moose'], ['zebra', 'megatherium'], ['cat', 'wolf'], ['lion', 'cat'], ['dog', 'wolf'], ['irishelk', 'mammoth']];
  for (const pair of pairs) for (const [a, b] of eitherWay(pair)) {
    const [first, second, ...crosses] = options({ ...newGame(1), mixing: true, scene: { at: 'lab', parents: [a, b] } });
    const wanted = mixesOf([a, b]).flatMap((mix) => abilitiesOf(pair, mix).filter(({ usable }) => usable).map(({ from }) => ({ do: 'born', genome: crossOf(pair, mix, from) })));
    assert.deepEqual([first, second], [a, b].map((id) => ({ do: 'born', genome: purebred(id) })));
    assert.ok(crosses.length >= 7);
    for (const action of crosses) assert.ok(wanted.some((each) => text(each) === text(action)), text(action));
    for (const each of wanted) assert.deepEqual(crosses.find((action) => text(action) === text(each)), each);
    for (const { genome } of [{ genome: purebred(a) }, ...wanted]) assert.deepEqual(Object.keys(genome ?? {}), ['head', 'body', 'legs', 'tail', 'senses', 'special']);
  }
});
const isAllowed = (genome: Genome): boolean => {
  const [a, b] = new Set(givers(genome));
  return a !== undefined && b !== undefined && builds(a, b).some((each) => text(each) === text(genome));
};
check('every enemy of round two is a cross that you could make too', () => {
  for (const id of AREA_IDS) for (let seed = 1; seed <= 40; seed++) {
    const pack = packOf({ seed }, id, { level: 6, crossed: true, finale: false, mutants: 1 }, null);
    assert.equal(pack.length, 4);
    for (const { creature } of pack) assert.ok(isAllowed(creature.genome), `${id} ${text(creature.genome)}`);
  }
});
const worth = (genome: Genome): number => { const { line } = lineOf(genome); return total(line) + line.speed - line.defense; };
check('every possible boss is there once, with the body and the move of the extinct animal, and no better cross was left out', () => {
  for (const id of AREA_IDS) {
    const { boss, prey } = area(id);
    const groups = bossesOf(id);
    const all = groups.flat();
    assert.ok(groups.length >= 3, id);
    assert.equal(new Set(all.map(text)).size, all.length, id);
    for (const { body, special } of all) assert.deepEqual([body, special], [boss, boss], id);
    const least = Math.min(...all.map(worth));
    const others = prey.flatMap((each) => (secretBetween(boss, each) === null ? builds(boss, each) : [])).filter((genome) => genome.body === boss && genome.special === boss && total(lineOf(genome).line) >= 19);
    assert.deepEqual(all.map(text).toSorted(), others.filter((genome) => worth(genome) >= least).map(text).toSorted(), id);
  }
});
check('the six very last bosses are the animals they were', () => {
  assert.deepEqual(AREA_IDS.map((id) => givers(lastBossOf(id)).join(' ')), [
    'irishelk irishelk moose moose', 'smilodon smilodon snowleopard snowleopard', 'bull gigantopithecus gigantopithecus bull',
    'daeodon daeodon hyena hyena', 'mammoth mammoth armadillo armadillo', 'anteater megatherium megatherium anteater',
  ]);
  for (const id of AREA_IDS) assert.deepEqual([lastBossOf(id).special, lastBossOf(id).senses], [area(id).boss, lastBossOf(id).head]);
});
