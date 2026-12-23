import assert from 'node:assert/strict';
import { born, movesOf, purebred } from '../src/rules/creature.ts';
import { AREA_IDS, STARTERS, area } from '../src/rules/species.ts';
import { poseFor } from '../src/ui/motion.ts';
import { check } from './arena.ts';
import { lengthOf, motion, motionOf } from '../src/ui/motions.ts';

const SPECIES_IDS = [...STARTERS, ...AREA_IDS.flatMap((id) => area(id).prey.concat(area(id).boss))];
const EVERY = SPECIES_IDS.flatMap((id) => movesOf(born(purebred(id))).map((move) => ({ id, move, name: motionOf(born(purebred(id)), move) })));

check('every attack starts from the pose that gave it away', () => {
  for (const { id, move, name } of EVERY)
    assert.deepEqual(poseFor({ kind: 'acting', motion: name, t: 0 }, 1, 5, 1), poseFor({ kind: 'threatening', motion: name }, 1, 5, 1), `${id} ${move}`);
});
check('every tell can be told from standing still', () => {
  for (const { id, move, name } of EVERY) assert.notDeepEqual(poseFor({ kind: 'threatening', motion: name }, 1, 5, 1), poseFor({ kind: 'waiting' }, 1, 5, 1), `${id} ${move}`);
});
check('an attack grows out of its tell: the head and body never swing the other way first', () => {
  for (const { name } of EVERY) {
    const [first, second] = motion(name).keys;
    for (const amount of ['head', 'tilt'] as const) assert.ok((first?.[1][amount] ?? 0) * (second?.[1][amount] ?? 0) > -0.002, `${name} ${amount}`);
  }
});
check('poses come in order, the hit lands inside the motion, and it ends standing', () => {
  for (const { name } of EVERY) {
    const frames = motion(name).keys.map(([frame]) => frame);
    assert.deepEqual(frames, [...new Set(frames)].toSorted((a, b) => a - b), name);
    assert.ok(frames[0] === 0 && motion(name).hit > 0 && motion(name).hit < lengthOf(name), name);
    assert.deepEqual(motion(name).keys.at(-1)?.[1], {}, name);
  }
});
const named = (id: 'horse' | 'bull' | 'cat' | 'elephant', move: 'leg' | 'body' | 'special') => motionOf(born(purebred(id)), move);
check('a horse kicks backwards, an elephant rears up for it, a bull uses a front hoof and sweeps its horns, a cat headbutts, a horse uses its body', () => {
  assert.deepEqual([named('horse', 'leg'), named('bull', 'leg'), named('elephant', 'leg'), named('bull', 'special'), named('cat', 'body'), named('horse', 'body')], ['buck', 'chop', 'stomp', 'sweep', 'butt', 'crash']);
});
