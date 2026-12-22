import assert from 'node:assert/strict';
import { newGame } from '../src/rules/game.ts';
import { enter, keep, NAME_ROOM, readPlayers, savedOf, tidy, writePlayers } from '../src/ui/players.ts';
import type { Players } from '../src/ui/players.ts';
import { NO_RECORDS } from '../src/ui/records.ts';
import { NOTHING } from '../src/ui/save.ts';
import { check } from './arena.ts';

const NICK = { seed: 11, before: NOTHING, picks: [0, 3, 2] };
const WILL = { seed: 22, before: NOTHING, picks: [5] };
const both: Players = keep(enter(keep(enter([], 'nick', ''), NICK, newGame(1), NO_RECORDS), 'will', ''), WILL, newGame(1), NO_RECORDS);

check('each name keeps its own game, through switching and a reload', () => {
  assert.deepEqual(savedOf(both), WILL);
  const later = readPlayers(writePlayers(enter(both, 'nick', '')));
  assert.deepEqual(savedOf(later), NICK);
  assert.deepEqual(savedOf(enter(later, 'will', '')), WILL);
  assert.equal(later.length, 2);
});
check('whoever played last is first, so they are the one it opens with', () => {
  assert.deepEqual(both.map(({ name }) => name), ['will', 'nick']);
  assert.deepEqual(readPlayers(writePlayers(enter(both, 'nick', ''))).map(({ name }) => name), ['nick', 'will']);
});
check('the game from before there were names goes to the first name only', () => {
  const first = enter([], 'nick', '6 11 0 3 2');
  assert.deepEqual(savedOf(first), NICK);
  assert.equal(savedOf(enter(first, 'will', '6 11 0 3 2')), null);
});
check('the same name typed another way is the same player', () => {
  assert.deepEqual(['Nick', '  NICK ', 'nick'].map(tidy), ['nick', 'nick', 'nick']);
  assert.equal(tidy('José'), 'jose');
  assert.equal(tidy('a:b\nc'), 'abc');
  assert.equal(tidy('  !!  '), '');
  assert.ok(tidy('abcdefghijk lmnop').length <= NAME_ROOM && !tidy('abcdefghijk lmnop').endsWith(' '));
});
check('a damaged save loses that line, not the other players', () => {
  assert.deepEqual(readPlayers(`:1 2\nBAD NAME:1\n${writePlayers(both)}\n\n`).map(({ name }) => name), ['will', 'nick']);
  assert.deepEqual(readPlayers(''), []);
  assert.equal(savedOf(readPlayers('nick:not a save')), null);
});
const savedWith = (lives: number): string => keep(enter([], 'nick', ''), NICK, newGame(1), { ...NO_RECORDS, lives })[0]?.save ?? '';
check('a player keeps their own records', () => {
  assert.notEqual(savedWith(7), savedWith(0));
  assert.match(savedWith(7).split(' ')[3] ?? '', /\/7,0,0\//);
});
