import assert from 'node:assert/strict';
import { geneOf, pointsOf } from '../src/art/animal.ts';
import { born, purebred } from '../src/rules/creature.ts';
import type { Genome } from '../src/rules/creature.ts';
import { fighter } from '../src/rules/fight.ts';
import type { SpeciesId } from '../src/rules/species.ts';
import { standFor } from '../src/ui/camera.ts';
import { heldBy } from '../src/ui/grip.ts';
import { motion } from '../src/ui/motions.ts';
import type { MotionName } from '../src/ui/motions.ts';
import { placeOf } from '../src/ui/placing.ts';
import { at, check, hunting } from './arena.ts';

const giraffeOn = (body: SpeciesId): Genome => ({ head: 'giraffe', body: 'giraffe', legs: body, tail: body, senses: body, special: body });
// How high its head is in one frame, in pixels of the screen.
const headAt = (body: SpeciesId, name: MotionName, t: number): number => {
  const you = fighter(born(giraffeOn(body)), 'player');
  const fight = { ...at(hunting(), 'fight').fight, you, foe: fighter(born(purebred('horse')), 'prey') };
  const stand = standFor(fight);
  const { stage } = placeOf({ fight, stand, doing: { you: { kind: 'acting', motion: name, t }, foe: { kind: 'waiting' } }, tick: 0 }, 'you');
  const { nape, lip } = pointsOf(geneOf(you.creature), stage);
  return (Math.max(nape[1], lip[1]) + stage.rise) / Math.max(1, stand.need);
};

check('a long neck ducks under the name plates when it rears or sits on somebody', () => {
  for (const [body, name] of [['polarbear', 'shatter'], ['snowleopard', 'plunge']] as const) {
    const { hit } = motion(name);
    for (const t of [hit, hit + 1, hit + 2]) assert.ok(headAt(body, name, t) < 160, `${name}, frame ${t}: ${Math.round(headAt(body, name, t))}`);
  }
  for (let t = 0; t < motion('shatter').hit; t++) assert.ok(headAt('polarbear', 'shatter', t) < 160, `rearing, frame ${t}: ${Math.round(headAt('polarbear', 'shatter', t))}`);
});

check('an elephant lifts nobody up behind the name plates', () => {
  const elephant = born(purebred('elephant'));
  for (const id of ['cat', 'hare', 'wolf', 'horse', 'camel', 'sable', 'moose', 'mammoth'] as const) {
    const stand = standFor({ you: fighter(elephant, 'player'), foe: fighter(born(purebred(id)), 'prey') });
    const lifts = [10, 11, 12].map((t) => heldBy({ stand, by: 'you', gene: geneOf(elephant) }, 'toss', t).rise);
    const top = (stand.foe.reach.top + Math.max(...lifts)) / Math.max(1, stand.need);
    assert.ok(top < 166 && Math.max(...lifts) > 20, `${id}: ${Math.round(top)} high, lifted ${Math.round(Math.max(...lifts))}`);
  }
});
