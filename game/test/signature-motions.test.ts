import assert from 'node:assert/strict';
import { born, purebred } from '../src/rules/creature.ts';
import type { FightEvent } from '../src/rules/fight.ts';
import type { Game } from '../src/rules/game.ts';
import { AREA_IDS, STARTERS, area } from '../src/rules/species.ts';
import type { SpeciesId } from '../src/rules/species.ts';
import { atFull, lengthOf, motion, motionOf } from '../src/ui/motions.ts';
import type { MotionName } from '../src/ui/motions.ts';
import { advance, fightIn } from '../src/ui/playback.ts';
import type { Playback } from '../src/ui/playback.ts';
import { appearing } from '../src/ui/stack.ts';
import { at, check, hunting, landed } from './arena.ts';

const EVERYONE: readonly SpeciesId[] = [...STARTERS, ...AREA_IDS.flatMap((id) => [...area(id).prey, area(id).boss])];
const specialOf = (id: SpeciesId): MotionName => motionOf(born(purebred(id)), 'special');
const BOSSES = AREA_IDS.map((id) => area(id).boss);
const SIGNATURES = BOSSES.flatMap((id) => [specialOf(id), atFull(specialOf(id))]);

check('every extinct animal has a signature move of its own, and a bigger one at full charge', () => {
  assert.equal(new Set(SIGNATURES).size, BOSSES.length * 2);
  for (const id of BOSSES) assert.ok(lengthOf(atFull(specialOf(id))) > lengthOf(specialOf(id)), `the full one of the ${id} takes longer`);
});

check('nobody else moves like that', () => {
  for (const id of EVERYONE) for (const move of ['bite', 'leg', 'body', 'call', 'special'] as const) {
    if (move === 'special' && (BOSSES.includes(id) || id === 'spidermonkey')) continue; // Peekaboo has a bigger one too
    const name = motionOf(born(purebred(id)), move);
    assert.ok(!SIGNATURES.includes(name) && (atFull(name) === name || move === 'special'), `the ${move} of the ${id}`);
  }
});

check('the enemy stands still until the move reaches it, and both are done at the same time', () => {
  for (const name of SIGNATURES) {
    const { hit, them = [] } = motion(name);
    const [first, still] = them;
    assert.deepEqual([first, still?.[1]], [[0, {}], {}], name);
    assert.ok((still?.[0] ?? 0) >= 4 && (still?.[0] ?? 0) < hit, `${name} waits until just before the blow`);
    assert.equal(them.at(-1)?.[0], lengthOf(name), name);
  }
});

type Step = { readonly legs: number; readonly hp: number; readonly sparks: number };
// What can be seen of the enemy at each step of one blow, up to the moment it lands.
const stepsOf = (game: Game, blow: FightEvent, steps: number): Step[] => {
  const seen: Step[] = [];
  let playing: Playback = { game, events: [blow], t: 0 };
  for (let i = 0; i < steps; i++) {
    const { playback, landed: done } = advance(playing);
    const sparks = appearing([], { playing, playback, landed: done, game, dots: 3 }).length;
    if (playback === null) break;
    playing = playback;
    const now = fightIn(playback.game);
    if (now !== null) seen.push({ legs: now.foe.parts.legs, hp: now.foe.hp, sparks });
  }
  return seen;
};

// Nick: "leg damage hits first and then body damage after the wolf is pushed back and the tusks rip up".
check('a full tusk charge hurts the legs first, and the body only when the tusks rip up', () => {
  const game = hunting(1, 'dog');
  const { fight: was } = at(game, 'fight');
  const { yours } = landed({ you: 'mammoth', foe: 'bison', move: 'special', prepare: (fight) => { fight.you.charge.special = 6; Object.assign(was, structuredClone(fight)); } });
  const { first = 0, hit } = motion(atFull(specialOf('mammoth')));
  const { parts, hp } = yours.after.foe;
  const seen = stepsOf(game, yours, hit);
  assert.deepEqual(seen[first - 2], { legs: 1, hp: 1, sparks: 0 }, 'untouched until then');
  assert.deepEqual(seen[first - 1], { legs: parts.legs, hp: 1, sparks: 2 }, 'the legs go first, and it can be seen');
  assert.deepEqual(seen[first], { legs: parts.legs, hp: 1, sparks: 0 }, 'only once');
  assert.deepEqual([seen[hit - 1]?.legs, seen[hit - 1]?.hp], [parts.legs, hp], 'then the body');
});
