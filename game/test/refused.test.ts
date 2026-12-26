import assert from 'node:assert/strict';
import { born, purebred } from '../src/rules/creature.ts';
import { fighter } from '../src/rules/fight.ts';
import { act } from '../src/rules/game.ts';
import type { MoveId } from '../src/rules/moves.ts';
import { SAID } from '../src/ui/effects.ts';
import { REFUSED } from '../src/ui/letters.ts';
import type { Letter } from '../src/ui/letters.ts';
import { playbackOf } from '../src/ui/playback.ts';
import { stack } from '../src/ui/stack.ts';
import { at, check, hunting } from './arena.ts';
import { play, wordsIn } from './turns.ts';

const GUARDING = { do: 'turn', plan: { move: 'guard', aim: 'body', focus: false } } as const;
check('focus tried on a guard is refused in words at once, which go away by themselves, and only then', () => {
  const game = { ...hunting(1, 'dog'), seed: 3 };
  const tried = (move: MoveId, armed: boolean, focus = false): string[][] => {
    const action = { do: 'turn', plan: { move, aim: 'body', focus } } as const;
    const after = act(game, action);
    const playing = playbackOf(game, after, action, { focus: armed });
    assert.ok(playing !== null);
    return play(game, after, playing).map(wordsIn);
  };
  const REFUSAL = "Focus doesn't work on guard!";
  const guarded = tried('guard', true);
  assert.deepEqual(guarded[0], [REFUSAL]);
  const small = { ...hunting(1, 'cat'), seed: 3 };
  Object.assign(at(small, 'fight').fight, { foe: fighter(born(purebred('mammoth')), 'prey') });
  const [first] = play(small, act(small, GUARDING), playbackOf(small, act(small, GUARDING), GUARDING, { focus: true }) ?? false);
  const line = first?.find((effect) => effect.kind === 'said');
  assert.ok(line !== undefined && line.span[1] - line.span[0] > 200, 'room to be read beside a giant');
  assert.equal(guarded.filter((words) => words.includes(REFUSAL)).length, Math.min(SAID, guarded.length));
  for (const steps of [tried('guard', false), tried('bite', true, true), tried('call', true, true), tried('bite', false)]) assert.ok(!steps.flat().includes(REFUSAL));
});
check('nothing said over the enemy shares a row with the refusal', () => {
  const { fight } = at(hunting(1, 'dog'), 'fight');
  Object.assign(fight, { foe: fighter(born(purebred('dog')), 'prey') }); // as tall as you, so its words would start on the same row
  const row = (letters: readonly Letter[]): number[] => stack([], letters, fight, 1).flatMap((effect) => (effect.kind === 'said' ? [effect.y] : []));
  const theirs: Letter = { on: 'foe', tone: 'dodge', words: 'dodged' };
  assert.deepEqual(row([REFUSED]), row([theirs]));
  const [refusal, reply] = row([REFUSED, theirs]);
  assert.notEqual(refusal, reply);
});
