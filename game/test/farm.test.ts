import assert from 'node:assert/strict';
import { RULES } from '../src/rules/balance.ts';
import { concentrate } from '../src/rules/focus.ts';
import { forecast } from '../src/rules/force.ts';
import { born, purebred } from '../src/rules/creature.ts';
import { begin, fighter } from '../src/rules/fight.ts';
import type { SpeciesId } from '../src/rules/species.ts';
import { at, check, choose, finish, hunting, landed } from './arena.ts';

const focused = (id: SpeciesId): number => {
  const me = fighter(born(purebred(id)), 'player');
  concentrate(me, 'bite');
  return me.charge.bite;
};
check('a good boy focuses harder: one focus gives it a full move', () => {
  assert.deepEqual([focused('dog'), focused('goat')], [RULES.full, RULES.full - 1]);
});

check('licking wounds does not bring a last stand back', () => {
  const game = finish(hunting(1, 'dog'));
  at(game, 'spoils').self.last = 0;
  assert.equal(at(choose(game, (action) => action.do === 'lick'), 'fight').fight.you.last, 0);
});

// The speed of the horse's enemy decides who goes first; nothing else changes.
const kick = (speed: number): number => landed({ you: 'horse', foe: 'zebra', move: 'bite', foeMove: 'call', prepare: ({ foe }) => { foe.mods.speed = speed; } }).yours.damage;
check('a horse hits harder when it goes first', () => {
  assert.ok(Math.abs(kick(-9) / kick(9) - 1 - RULES.bolt) < 1e-9, `${kick(-9)} ${kick(9)}`);
});
check('the forecast of a horse knows what a stance shows, not what a feint hides', () => {
  const fight = begin({ seed: 1 }, fighter(born(purebred('horse')), 'player'), fighter(born(purebred('bison')), 'prey'));
  const plan = { move: 'bite', aim: 'body', focus: false } as const;
  const showing = (move: 'bite' | 'guard', shown: 'bite' | 'guard'): number => forecast({ ...fight, intent: { ...plan, move, shown } }, plan);
  assert.equal(showing('guard', 'bite'), showing('bite', 'bite'));
  assert.ok(showing('bite', 'guard') < showing('bite', 'bite'));
});
