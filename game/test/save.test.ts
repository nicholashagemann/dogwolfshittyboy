import assert from 'node:assert/strict';
import { act, newGame, options } from '../src/rules/game.ts';
import type { Game } from '../src/rules/game.ts';
import { isOutdated, load, NOTHING, read, restart, write } from '../src/ui/save.ts';
import type { Saved } from '../src/ui/save.ts';
import { NO_RECORDS } from '../src/ui/records.ts';
import { STARTERS } from '../src/rules/species.ts';
import { at, check, finish, hunting } from './arena.ts';

const EARNED: Saved['before'] = { mixing: true, found: ['stink', 'chair'], beaten: ['wolf', 'boar'], records: NO_RECORDS };
const earned: Game = { ...newGame(9), mixing: true, found: ['stink', 'chair'], scene: { at: 'lab', parents: [...STARTERS, 'wolf', 'boar'] } };
const played = (before: Saved['before'], steps: number): { readonly saved: Saved; readonly game: Game } => {
  let game: Game = before === NOTHING ? newGame(9) : { ...earned, found: [...before.found] };
  const picks: number[] = [];
  for (let i = 0; i < steps; i++) {
    const index = (i * 7) % options(game).length;
    const action = options(game)[index];
    if (action === undefined) throw new Error('nothing to do');
    game = act(game, action);
    picks.push(index);
  }
  return { saved: { seed: 9, before, picks }, game };
};
const back = (text: string): Game => {
  const saved = read(text);
  if (saved === null) throw new Error('unreadable');
  return load(saved);
};
const otherRules = (text: string): string => text.replace(/^(\d+)-\d+/, '$1-12345');

check('a save brings back exactly the game that was left, whatever had been earned before it', () => {
  for (const before of [NOTHING, EARNED]) {
    const { saved, game } = played(before, 60);
    assert.deepEqual({ ...back(write(saved, game)), events: [] }, { ...game, events: [] });
  }
});
check('when the rules change the run is lost, but nothing that was earned', () => {
  const { saved } = played(NOTHING, 20);
  const text = otherRules(write(saved, earned));
  assert.ok(isOutdated(text) && !isOutdated(write(saved, earned)));
  const game = back(text);
  assert.equal(game.scene.at, 'lab');
  assert.deepEqual([game.mixing, game.found], [true, ['stink', 'chair']]);
  assert.deepEqual(at(game, 'lab').parents, [...STARTERS, 'wolf', 'boar']);
});
check('animals beaten in a life that a change of rules cut short can still be chosen', () => {
  const alive = finish(hunting(1, 'dog'));
  const { trophies } = at(alive, 'spoils').run;
  assert.equal(trophies.length, 1);
  assert.deepEqual(at(back(otherRules(write({ seed: 1, before: NOTHING, picks: [] }, alive))), 'lab').parents, [...STARTERS, ...trophies]);
});
check('a save from before names is still played back, and rubbish is refused', () => {
  const { saved, game } = played(NOTHING, 12);
  assert.deepEqual({ ...back(`6 9 ${saved.picks.join(' ')}`), events: [] }, { ...game, events: [] });
  for (const text of ['', 'hello', '6', '6 x', '5 9 1', `${write(saved, newGame(9))} x`]) assert.equal(read(text), null, text);
});
check('restarting ends the life but keeps what was earned and every animal beaten, through a reload', () => {
  const alive: Game = { ...finish(hunting(1, 'dog')), mixing: true, found: ['stink'] };
  const { trophies } = at(alive, 'spoils').run;
  const again = restart(alive, 5, NO_RECORDS);
  const game = load(again);
  assert.deepEqual([at(game, 'lab').parents, game.mixing, game.found, game.grave], [[...STARTERS, ...trophies], true, ['stink'], null]);
  assert.deepEqual(back(write(again, game, NO_RECORDS)), game);
});
