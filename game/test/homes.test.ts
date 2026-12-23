import assert from 'node:assert/strict';
import { statSync } from 'node:fs';
import { settle } from '../music/arrange.ts';
import { fileOf, HOME_IDS, HOMES } from '../music/homes.ts';
import type { Home } from '../music/homes.ts';
import { chordsOf, tuneOf } from '../music/scores.ts';
import type { Score } from '../music/scores.ts';
import { check } from './arena.ts';

// The tunes to choose from for each home hold together the same way the battle tunes do.
const all = HOME_IDS.flatMap((id) => HOMES[id].map((home, i) => ({ home, name: `${id} ${i + 1}`, file: fileOf(id, i) })));
const scoreOf = (home: Home): Score => Object.assign({ dark: home.scale }, home);
check('three tunes for each home, none of them a copy, each with a file to listen to', () => {
  for (const id of HOME_IDS) assert.equal(HOMES[id].length, 3, id);
  assert.equal(new Set(all.map(({ home }) => home.tune)).size, 12);
  for (const { file } of all) assert.ok(statSync(new URL(`../music/others/${file}`, import.meta.url)).size > 100_000, file);
});
check('sixteen full bars, a chord for each, and every note in reach of whoever plays it', () => {
  for (const { home, name } of all) {
    const score = scoreOf(home);
    assert.equal(chordsOf(score, false).length, 16, name);
    assert.equal(home.figure.steps.length, home.bar, name);
    for (const pattern of Object.values(home.drums)) assert.equal(pattern.length, home.bar * 2, name);
    const notes = tuneOf(score, false);
    for (const player of home.lead) for (const half of [0, 1]) settle(player, notes.filter(({ at }) => Math.floor(at / (8 * home.bar)) === half), 0);
    const seconds = (16 * home.bar * home.passes * 30) / home.speed;
    assert.ok(seconds > 40 && seconds < 90, `${name}: ${seconds} s`);
  }
});
check('long notes on the beat sit well with their chord', () => {
  for (const { home, name } of all) for (const { key, at, length } of tuneOf(scoreOf(home), false)) {
    if (length < 3 || at % home.bar !== 0) continue;
    const chord = chordsOf(scoreOf(home), false)[at / home.bar] ?? [];
    const apart = chord.map((note) => (((key - note) % 12) + 12) % 12);
    assert.ok(apart.includes(0) || !apart.some((each) => each === 1 || each === 11), `${name}, bar ${at / home.bar + 1}`);
  }
});
