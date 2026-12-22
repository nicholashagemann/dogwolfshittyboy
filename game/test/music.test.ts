import assert from 'node:assert/strict';
import { settle } from '../music/arrange.ts';
import { chordsOf, keyOf, SCORES, tuneOf } from '../music/scores.ts';
import { AREA_IDS } from '../src/rules/species.ts';
import { LOOPS } from '../src/sound/loops.ts';
import { TRACK_IDS } from '../src/sound/tracks.ts';
import { check } from './arena.ts';

const all = AREA_IDS.flatMap((id) => [false, true].map((dark) => ({ id, dark, score: SCORES[id] })));

check('every tune is sixteen full bars with a chord for each', () => {
  for (const { id, dark, score } of all) {
    assert.equal(chordsOf(score, dark).length, 16, id);
    const last = tuneOf(score, dark).at(-1);
    assert.ok(last !== undefined && last.at >= 15 * score.bar && last.at + last.length <= 16 * score.bar, id);
    assert.equal(score.figure.steps.length, score.bar, id);
    for (const pattern of Object.values(score.drums)) assert.equal(pattern.length, score.bar * 2, id);
  }
});
check('the dark version is the same tune in other notes', () => {
  for (const id of AREA_IDS) {
    const [bright, dark] = [tuneOf(SCORES[id], false), tuneOf(SCORES[id], true)];
    assert.deepEqual(dark.map(({ at, length }) => [at, length]), bright.map(({ at, length }) => [at, length]), id);
    assert.ok(dark.some(({ key }, i) => key !== bright[i]?.key), `${id} does not change`);
  }
});
// A long or accented note that rubs against its chord by a half step sounds like a mistake.
check('long notes on the beat sit well with their chord', () => {
  for (const { id, dark, score } of all) for (const { key, at, length } of tuneOf(score, dark)) {
    if (length < 3 || at % score.bar !== 0) continue;
    const chord = chordsOf(score, dark)[Math.floor(at / score.bar)] ?? [];
    const rubs = chord.filter((note) => [1, 11].includes((((key - note) % 12) + 12) % 12) && !chord.some((other) => (key - other) % 12 === 0));
    assert.deepEqual(rubs, [], `${id}${dark ? ' dark' : ''}, bar ${at / score.bar + 1}`);
  }
});
check('instruments stay in reach without bending the tune', () => {
  for (const { id, dark, score } of all) for (const player of [...score.lead, 'clarinet', 'trumpet', 'horn']) {
    const tune = tuneOf(score, dark);
    for (const half of [tune.filter(({ at }) => at < 8 * score.bar), tune.filter(({ at }) => at >= 8 * score.bar)]) {
      const moved = settle(player, half, 0);
      assert.equal(new Set(moved.map(({ key }, i) => key - (half[i]?.key ?? 0))).size, 1, `${id} ${player}`);
    }
  }
});
check('notes are read as written', () => {
  const scale = { root: 60, scale: [0, 2, 4, 5, 7, 9, 11], dark: [0, 1, 3, 5, 7, 8, 10] };
  assert.deepEqual(['1', '5', "1'", '6,', '#4', 'b2'].map((word) => keyOf(word, scale, false)), [60, 67, 72, 57, 66, 61]);
  assert.throws(() => keyOf('8', scale, false));
});
check('every tune has a length, and none is over before it starts', () => {
  assert.deepEqual(Object.keys(LOOPS).toSorted(), TRACK_IDS.toSorted());
  for (const seconds of Object.values(LOOPS)) assert.ok(seconds > 25 && seconds < 90, String(seconds));
});
