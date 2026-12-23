import assert from 'node:assert/strict';
import { RULES } from '../src/rules/balance.ts';
import { born, moveOf, purebred } from '../src/rules/creature.ts';
import { fighter, takeTurn } from '../src/rules/fight.ts';
import { might, stat } from '../src/rules/force.ts';
import type { SpeciesId } from '../src/rules/species.ts';
import { at, check, finish, hunting, SEEDS, turn } from './arena.ts';

// What a bison's bite costs the bison, against a guard charged this high.
const pricked = (you: SpeciesId, guard: number, move: 'guard' | 'call' = 'guard'): number => {
  const met = SEEDS.map((seed) => turn({ you, foe: 'bison', move, foeMove: 'bite', prepare: (fight) => { fight.you.charge.guard = guard; fight.foe.charge.bite = 3; } }, seed)).find(({ theirs }) => theirs?.result === (guard === RULES.full && move === 'guard' ? 'guarded' : 'hit'));
  assert.ok(met !== undefined);
  return 1 - met.fight.foe.hp;
};
check('quills: an attack stopped by the guard hurts the attacker, any other does not', () => {
  assert.ok(Math.abs(pricked('porcupine', RULES.full) - RULES.quills) < 1e-9, String(pricked('porcupine', RULES.full)));
  assert.deepEqual([pricked('porcupine', 1), pricked('porcupine', 1, 'call'), pricked('dog', RULES.full)], [0, 0, 0]);
});

// The health it has after winning a fight half dead.
const left = (id: SpeciesId): number => {
  const game = structuredClone(hunting(1, 'dog'));
  const { fight } = at(game, 'fight');
  Object.assign(fight.you, { creature: born(purebred(id)), hp: 0.5 });
  return at(finish(game), 'spoils').self.hp;
};
check('an anteater heals a tenth after every fight', () => {
  const [ant, dog] = [left('anteater'), left('dog')];
  assert.ok(Math.abs(ant - dog - RULES.snack) < 1e-9, `${ant} ${dog}`);
});

const earned = (move: 'guard' | 'special') => {
  const met = SEEDS.map((seed) => turn({ you: 'armadillo', foe: 'bison', move, foeMove: 'bite', prepare: ({ you, foe }) => { you.charge[move] = RULES.full; you.focus = 0; you.charge.call = 1; foe.charge.bite = 2; } }, seed)).find(({ theirs }) => theirs?.result === 'guarded');
  assert.ok(met !== undefined);
  return [met.fight.you.focus, met.fight.you.charge.call];
};
check('rolled up, an armadillo earns nothing by blocking, only the charge of every turn; a guard earns more', () => {
  assert.deepEqual([earned('special'), earned('guard')], [[0, 2], [1, 2 + RULES.counter]]);
});

const grab = (seed: number) => turn({ you: 'spidermonkey', foe: 'hare', move: 'special' }, seed);
check('a tail grab leaves the enemy no dodge for the rest of this turn and all of the next', () => {
  const seed = SEEDS.find((each) => grab(each).yours?.result === 'hit') ?? 0;
  const { fight } = grab(seed);
  const dodge = [stat(fight.foe, 'dodge')];
  for (let i = 0; i < 2; i++) {
    Object.assign(fight.foe, { hp: 1 });
    takeTurn({ seed }, fight, { move: 'guard', aim: 'body', focus: false });
    dodge.push(stat(fight.foe, 'dodge'));
  }
  assert.equal(dodge[0], 0);
  assert.ok((dodge[1] ?? 0) > 3 && dodge[2] === dodge[1], String(dodge));
});

// How much harder an animal bites after waiting this many turns, at the same charge.
const eager = (id: SpeciesId, waits: number, between?: 'bite'): number => {
  const { fight } = turn({ you: id, move: between ?? 'call' });
  for (let i = 1; i < waits; i++) takeTurn({ seed: i }, Object.assign(fight, { foe: { ...fight.foe, hp: 1 }, you: { ...fight.you, hp: 1 } }), { move: 'call', aim: 'body', focus: false });
  const fresh = fighter(fight.you.creature, 'player');
  const move = moveOf(fresh.creature, 'bite');
  assert.ok(move !== null);
  return might({ ...fresh, waited: fight.you.waited }, 'bite', move) / might(fresh, 'bite', move) - 1;
};
check('a patient hunter bites a fifth harder for every turn it waited, up to three; an attack starts it over', () => {
  const grown = [1, 2, 3, 5].map((waits) => eager('cougar', waits));
  for (const [i, turns] of [1, 2, 3, 3].entries()) assert.ok(Math.abs((grown[i] ?? 0) - RULES.patience * turns) < 1e-9, String(grown));
  assert.deepEqual([eager('cougar', 1, 'bite'), eager('dog', 3)], [0, 0]);
});
