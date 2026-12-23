import assert from 'node:assert/strict';
import { newGame } from '../src/rules/game.ts';
import { NO_RECORDS } from '../src/ui/records.ts';
import { fresh, names, reseat, seat, store, unseat } from '../src/ui/seats.ts';
import { remember } from '../src/ui/store.ts';
import { check } from './arena.ts';

// There is no browser here, so everything is kept in memory.
const play = (name: string, seed: number): void => { store(name, { saved: { ...fresh(), seed }, game: newGame(seed), records: NO_RECORDS, pool: [] }); };
const seedOf = (name: string): number => seat(name).saved.seed;
const start = (): void => {
  for (const name of names()) unseat(name);
  play('mo', 11);
  play('will', 22);
};

check('a renamed player keeps their game, their place and everybody else', () => {
  start();
  reseat('will', 'bill');
  assert.deepEqual([names(), seedOf('bill'), seedOf('mo')], [['bill', 'mo'], 22, 11]);
  assert.notEqual(seedOf('will'), 22);
});
check('nobody can take a name that is in use, or no name', () => {
  start();
  for (const to of ['mo', '']) reseat('will', to);
  assert.deepEqual([names(), seedOf('will'), seedOf('mo')], [['will', 'mo'], 22, 11]);
});
check('a deleted player is gone, and nobody else is', () => {
  start();
  unseat('will');
  assert.deepEqual([names(), seedOf('mo')], [['mo'], 11]);
  assert.notEqual(seedOf('will'), 22);
});
check('after the last player is deleted, the next one starts with nothing, not with the game from before there were names', () => {
  start();
  remember('dogwolfshittyboy-game', '6 77 0 3 2');
  for (const name of ['mo', 'will']) unseat(name);
  assert.deepEqual(seat('new').saved.picks, []);
  assert.notEqual(seedOf('new'), 77);
});
