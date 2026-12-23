import assert from 'node:assert/strict';
import { RULES } from '../src/rules/balance.ts';
import { ATTACKS, born, movesOf, purebred } from '../src/rules/creature.ts';
import { begin, fighter } from '../src/rules/fight.ts';
import { act, newGame } from '../src/rules/game.ts';
import { getAway } from '../src/rules/lives.ts';
import { PARTS } from '../src/rules/moves.ts';
import { packOf } from '../src/rules/pack.ts';
import { area, AREA_IDS } from '../src/rules/species.ts';
import type { SpeciesId } from '../src/rules/species.ts';
import { at, check, choose, finish } from './arena.ts';

const many = Array.from({ length: 600 }, (_, i) => i + 1);
const as = (id: SpeciesId) => choose(act({ ...newGame(3), scene: { at: 'lab', parents: [id] } }, { do: 'born', genome: purebred(id) }), ({ do: verb }) => verb === 'hunt');
check('playing dead comes back once, when the areas mutate, and not from a boss of round two', () => {
  let game = as('opossum');
  at(game, 'fight').fight.you.ruse = 0;
  for (let i = 0; i < 3; i++) game = choose(finish(game), ({ do: verb }) => verb === 'lick');
  const { run, hunt } = at(game, 'fight');
  const after = (here: number, others: number): number => {
    for (const id of AREA_IDS) run.beaten[id] = id === hunt.area ? here : others;
    return at(finish(game), 'spoils').self.ruse;
  };
  assert.deepEqual([after(0, 1), after(1, 1)], [1, 0]);
});
check('the very last boss comes with its extinct parent’s move', () => {
  for (const id of AREA_IDS) {
    const boss = packOf({ seed: 1 }, id, { level: 6, crossed: true, finale: true, mutants: 3 }, null).at(-1);
    assert.ok(boss !== undefined && movesOf(boss.creature).includes('special'), id);
  }
});
check('dying to a boss changes nothing about who waits in that area', () => {
  for (const id of AREA_IDS) for (const crossed of [false, true]) {
    const wild = { level: 2, crossed, finale: false, mutants: 0 };
    assert.deepEqual(packOf({ seed: 5 }, id, wild, { step: 3, killer: area(id).boss }), packOf({ seed: 5 }, id, wild, null), id);
  }
});
check('the enemy plans its first move with the charge it was dealt', () => {
  const plans = many.map((seed) => begin({ seed }, fighter(born(purebred('dog')), 'player'), fighter(born(purebred('bison')), 'prey')));
  const bites = (charge: number): number => plans.filter(({ foe, intent }) => intent.move === 'bite' && foe.charge.bite === charge).length;
  assert.ok(bites(4) > 1.3 * bites(2), `${bites(4)} against ${bites(2)}`);
});
check('only a cat comes home whole: an opossum keeps its broken parts', () => {
  const me = fighter(born(purebred('opossum')), 'player');
  me.parts.head = 0;
  assert.equal(getAway(me), 'ruse');
  assert.equal(me.parts.head, 0);
});
const wild = { level: 6, crossed: true, finale: false, mutants: 1 };
check('the crosses you meet differ in their parts and in their favorite attack', () => {
  const foes = many.slice(0, 80).flatMap((seed) => packOf({ seed }, 'woods', wild, null).slice(0, 3).map(({ creature }) => creature));
  assert.equal(new Set(foes.map(({ genome }) => PARTS.map((part) => genome[part] === genome.head).join())).size, 7);
  assert.equal(new Set(foes.map(({ xp }) => ATTACKS.toSorted((a, b) => xp[b] - xp[a])[0])).size, 3);
});
check('nothing is dealt more than a full charge', () => {
  const me = fighter(born(purebred('dog')), 'player');
  Object.assign(me.charge, { bite: RULES.full, leg: RULES.full, body: RULES.full });
  assert.equal(Math.max(...Object.values(begin({ seed: 1 }, me, fighter(born(purebred('bison')), 'prey')).you.charge)), RULES.full);
});
const stunOf = (id: SpeciesId): number => begin({ seed: 1 }, fighter(born(purebred('capybara')), 'player'), fighter(born(purebred(id)), 'prey')).foe.status.stun;
check('nothing stuns a honey badger, not even an enemy it did not expect', () => {
  assert.deepEqual([stunOf('wolf'), stunOf('honeybadger')], [1, 0]);
});
