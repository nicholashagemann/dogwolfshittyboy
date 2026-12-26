import assert from 'node:assert/strict';
import { geneOf, pointsOf, reachOf } from '../src/art/animal.ts';
import type { Gene } from '../src/art/animal.ts';
import { born, purebred } from '../src/rules/creature.ts';
import { fighter } from '../src/rules/fight.ts';
import type { Fight } from '../src/rules/fight.ts';
import { PARTS } from '../src/rules/moves.ts';
import type { MoveId, Part } from '../src/rules/moves.ts';
import type { SpeciesId } from '../src/rules/species.ts';
import { pivot, standFor } from '../src/ui/camera.ts';
import { poseFor } from '../src/ui/motion.ts';
import { lengthOf, motion, motionOf } from '../src/ui/motions.ts';
import { aimed, carry } from '../src/ui/reach.ts';
import type { Lunge } from '../src/ui/reach.ts';
import { check } from './arena.ts';

const geneFor = (id: SpeciesId): Gene => geneOf(born(purebred(id)));
const between = (who: SpeciesId, them: SpeciesId, aim: Part, by: 'you' | 'foe' = 'you'): Lunge => {
  const [mine, theirs] = [fighter(born(purebred(who)), 'prey'), fighter(born(purebred(them)), 'prey')];
  const pair: Pick<Fight, 'you' | 'foe'> = by === 'you' ? { you: mine, foe: theirs } : { you: theirs, foe: mine };
  return { stand: standFor(pair), by, gene: geneFor(who), target: geneFor(them), aim };
};
const nameOf = (who: SpeciesId, move: MoveId) => motionOf(born(purebred(who)), move);

// Where what it strikes with is at the moment of the blow, and where the blow is said to land. Both from the point the attacker stands on.
type Meeting = { readonly tool: readonly [number, number]; readonly touch: readonly [number, number] };
const meet = (who: SpeciesId, move: MoveId, them: SpeciesId, aim: Part): Meeting => {
  const [blow, name] = [between(who, them, aim), nameOf(who, move)];
  const { hit } = motion(name);
  const { ahead, stage } = carry(blow, name, hit, poseFor({ kind: 'acting', motion: name, t: hit }, 1, 0, 0));
  const at = pointsOf(blow.gene, stage);
  const [x, y] = { bite: at.jaws, leg: stage.turned ? at.hind : at.paw, body: at.chest, call: at.lip, special: at.lip, guard: at.lip }[move];
  const along = stage.off * blow.stand.lunge + ahead + (stage.turned ? pivot(reachOf(blow.gene), 1) - x : x);
  return { tool: [along, y + stage.rise], touch: aimed(blow, name)?.touch ?? [0, 0] };
};
const PAIRS = [['arcticfox', 'elephant'], ['cat', 'giraffe'], ['giraffe', 'arcticfox'], ['tiger', 'horse'], ['hippo', 'hare'], ['hare', 'mammoth'], ['elephant', 'cat']] as const;
check('whatever strikes is where the blow lands, however big or small the two are and whichever part is aimed at', () => {
  for (const [who, them] of PAIRS) for (const move of ['bite', 'leg'] as const) for (const aim of PARTS) {
    const { tool, touch } = meet(who, move, them, aim);
    assert.ok(Math.abs(tool[0] - touch[0]) < 3, `${who} ${move} ${them} ${aim}: ${tool[0]} is not ${touch[0]}`);
    assert.ok(Math.abs(tool[1] - touch[1]) < 26, `${who} ${move} ${them} ${aim}: ${tool[1]} high is not ${touch[1]}`);
  }
});
check('a bite closes on it: the spot it hits is between the jaws, and the lower one stays out of the ground', () => {
  for (const [who, them] of [...PAIRS, ['hippo', 'arcticfox'], ['hippo', 'elephant'], ['lion', 'arcticfox'], ['mammoth', 'cat']] as const) {
    const [blow, name] = [between(who, them, 'body'), nameOf(who, 'bite')];
    const { hit } = motion(name);
    const { stage } = carry(blow, name, hit, poseFor({ kind: 'acting', motion: name, t: hit }, 1, 0, 0));
    const { lip, chin } = pointsOf(blow.gene, stage);
    const { touch } = aimed(blow, name) ?? { touch: [0, 0] };
    const middle = (lip[1] + chin[1]) / 2 + stage.rise;
    assert.ok(Math.abs(middle - touch[1]) < 14, `${who} on ${them}: the mouth is at ${middle}, the bite at ${touch[1]}`);
    assert.ok(chin[1] + stage.rise > 0, `${who} on ${them}: its chin is ${chin[1] + stage.rise} high`);
  }
});
check('a kicking leg is never longer than the animal\'s leg', () => {
  for (const [who, them] of [['horse', 'arcticfox'], ['hare', 'elephant'], ['giraffe', 'cat'], ['zebra', 'giraffe']] as const) {
    const [blow, name] = [between(who, them, 'body'), nameOf(who, 'leg')];
    const { hit } = motion(name);
    const { stage } = carry(blow, name, hit, poseFor({ kind: 'acting', motion: name, t: hit }, 1, 0, 0));
    const [standing, kicking] = [pointsOf(blow.gene, {}), pointsOf(blow.gene, stage)];
    const long = ({ hip, hind }: typeof standing): number => Math.hypot(hip[0] - hind[0], hip[1] - hind[1]) / standing.size;
    assert.ok(long(kicking) < long(standing) * (who === 'hare' ? 2.4 : 1.25), `${who}: ${long(kicking)}, standing ${long(standing)}`); // it stands with its knees a little bent; a hare sits on a leg folded in three, and throws all of it out
  }
});
check('the part you aim at is the part that is touched', () => {
  for (const [who, them] of PAIRS) {
    const [head, body, legs, tail] = (['head', 'body', 'legs', 'tail'] as const).map((aim) => meet(who, 'bite', them, aim).touch);
    assert.ok(head !== undefined && body !== undefined && legs !== undefined && tail !== undefined);
    assert.ok(head[1] > legs[1], `${who} on ${them}: the head is not above the legs`);
    assert.ok(head[0] < tail[0] && body[0] < tail[0], `${who} on ${them}: the tail is not behind the rest`);
  }
});
check('it begins and ends where it stands, on the ground, and both sides strike alike', () => {
  for (const [who, them] of PAIRS) for (const move of ['bite', 'leg', 'body'] as const) {
    const name = nameOf(who, move);
    const at = (t: number, by: 'you' | 'foe') => carry(between(who, them, 'body', by), name, t, poseFor({ kind: 'acting', motion: name, t }, 1, 0, 0));
    for (const t of [0, lengthOf(name)]) assert.ok(Math.abs(at(t, 'you').ahead) + Math.abs(at(t, 'you').stage.rise) < 0.5, `${who} ${name} at ${t}`);
    assert.ok(Math.abs(at(motion(name).hit, 'you').ahead - at(motion(name).hit, 'foe').ahead) < 2);
  }
});
check('only an attack goes anywhere, and a dance made for two is left alone', () => {
  const still = poseFor({ kind: 'waiting' }, 1, 0, 0);
  for (const name of ['howl', 'roar', 'growl', 'glare', 'guard', 'grab', 'stab', 'tusks'] as const) assert.deepEqual(carry(between('wolf', 'horse', 'body'), name, 5, still), { ahead: 0, stage: still }, name);
});
check('a bite arrives with its mouth open and shuts it in the next frame', () => {
  for (const name of ['bite', 'snap', 'chomp', 'nip', 'hamstring'] as const) {
    const jaw = (t: number) => poseFor({ kind: 'acting', motion: name, t }, 1, 0, 0).jaw;
    assert.ok(jaw(motion(name).hit) > 0.4 && jaw(motion(name).hit + 1) < 0.1, name);
  }
});
