import assert from 'node:assert/strict';
import { born, builds, legsOf, moveOf, purebred } from '../src/rules/creature.ts';
import { secret, SECRET_IDS } from '../src/rules/secrets.ts';
import { motionOf } from '../src/ui/motions.ts';
import { check } from './arena.ts';

check('a loudmouth always punches, whichever parent gave its legs, and stands on the hind legs of a hippo', () => {
  const mixes = builds('gorilla', 'hippo').map((genome) => born(genome));
  assert.deepEqual(new Set(mixes.map(({ genome }) => genome.legs)), new Set(['gorilla', 'hippo']));
  for (const beast of mixes) assert.deepEqual([moveOf(beast, 'leg')?.name, motionOf(beast, 'leg'), legsOf(beast).hind], ['jab', 'punch', 'hippo']);
});
check('every other special cross strikes with the legs it was given', () => {
  for (const id of SECRET_IDS.filter((each) => each !== 'loudmouth')) for (const genome of builds(...secret(id).pair)) {
    assert.equal(moveOf(born(genome), 'leg')?.name, moveOf(born(purebred(genome.legs)), 'leg')?.name, id);
  }
});
check('a hogzilla that has grown too big to turn round stomps with its own legs, and claws with those of a polar bear', () => {
  const grown = builds('pig', 'polarbear').map((genome) => ({ legs: genome.legs, motion: motionOf(Object.assign(born(genome), { meals: 5 }), 'leg') }));
  assert.deepEqual(new Set(grown.filter(({ legs }) => legs === 'pig').map(({ motion }) => motion)), new Set(['stomp']));
  assert.deepEqual(new Set(grown.filter(({ legs }) => legs === 'polarbear').map(({ motion }) => motion)), new Set([motionOf(born(purebred('polarbear')), 'leg')]));
});
