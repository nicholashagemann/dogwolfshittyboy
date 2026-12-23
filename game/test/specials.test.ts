import assert from 'node:assert/strict';
import { geneOf, pointsOf } from '../src/art/animal.ts';
import { born, moveOf, purebred } from '../src/rules/creature.ts';
import { fighter } from '../src/rules/fight.ts';
import { PARTS } from '../src/rules/moves.ts';
import type { Part } from '../src/rules/moves.ts';
import { AREA_IDS, STARTERS, area, species } from '../src/rules/species.ts';
import type { SpeciesId } from '../src/rules/species.ts';
import { motionIn, overhead, strikeOf } from '../src/ui/blow.ts';
import { standFor } from '../src/ui/camera.ts';
import { heldBy } from '../src/ui/grip.ts';
import type { Moved } from '../src/ui/impact.ts';
import { poseFor } from '../src/ui/motion.ts';
import { atFull, fromBehind, lengthOf, motion, motionOf } from '../src/ui/motions.ts';
import type { MotionName } from '../src/ui/motions.ts';
import { aimed, carry } from '../src/ui/reach.ts';
import { SPECIAL_MOTIONS } from '../src/ui/specials.ts';
import { at, check, hunting } from './arena.ts';

const EVERYONE: readonly SpeciesId[] = [STARTERS, AREA_IDS.flatMap((id) => area(id).prey), AREA_IDS.map((id) => area(id).boss)].flat();
const specialOf = (id: SpeciesId): MotionName => motionOf(born(purebred(id)), 'special');
const OWNERS = EVERYONE.filter((id) => species(id).special.kind === 'move' && Object.hasOwn(SPECIAL_MOTIONS, specialOf(id)));
const lungeFor = (id: SpeciesId, them: SpeciesId) => (aim: Part) => {
  const [me, it] = [id, them].map((each) => born(purebred(each)));
  assert.ok(me !== undefined && it !== undefined);
  return { stand: standFor({ you: fighter(me, 'prey'), foe: fighter(it, 'prey') }), by: 'you' as const, gene: geneOf(me), target: geneOf(it), aim };
};

check('every motion made for a special belongs to one animal, and the full one takes longer', () => {
  const names = OWNERS.flatMap((id) => [specialOf(id), atFull(specialOf(id))]);
  assert.deepEqual(names.toSorted(), Object.keys(SPECIAL_MOTIONS).toSorted());
  for (const id of OWNERS) assert.ok(lengthOf(atFull(specialOf(id))) > lengthOf(specialOf(id)), id);
});

const lowest = (id: SpeciesId, them: SpeciesId, aim: Part, name: MotionName): number => {
  const blow = lungeFor(id, them)(aim);
  return Math.min(...Array.from({ length: lengthOf(name) + 1 }, (_, t) => {
    const { stage } = carry(blow, name, t, poseFor({ kind: 'acting', motion: name, t }, 1, 0, 0));
    return pointsOf(blow.gene, stage).low[1] + stage.rise;
  }));
};
check('on the way there and back no head goes into the ground', () => {
  for (const id of OWNERS) for (const them of ['hare', 'wolf', 'giraffe'] as const) for (const aim of PARTS) {
    assert.ok(Math.min(...[specialOf(id), atFull(specialOf(id))].map((name) => lowest(id, them, aim, name))) > 3, `${id} on ${them}, at the ${aim}`);
  }
});

check('a snow leopard comes down on their back, whichever part it goes for', () => {
  for (const them of ['hare', 'wolf', 'moose'] as const) for (const aim of PARTS) {
    const blow = lungeFor('snowleopard', them)(aim);
    const back = pointsOf(blow.target, {}).chest[1];
    for (const name of ['leap', 'plunge'] as const) assert.ok((aimed(blow, name)?.touch[1] ?? 0) > back, `${name} on ${them} at the ${aim}: ${aimed(blow, name)?.touch[1] ?? 0} high, its back is at ${back}`);
  }
});

const highest = (id: SpeciesId, them: SpeciesId): number => {
  const { stand, by, gene } = lungeFor(id, them)('body');
  const name = atFull(specialOf(id));
  return Math.max(...Array.from({ length: lengthOf(name) }, (_, t) => heldBy({ stand, by, gene }, name, t).rise));
};
check('the heavier they are, the less high they are thrown', () => {
  assert.equal(highest('boar', 'hare'), 38);
  assert.ok(highest('boar', 'wolf') > 34 && highest('boar', 'mammoth') < 12 && highest('rhino', 'mammoth') < 25);
});

const blowOf = (id: SpeciesId, them: SpeciesId, result: 'hit' | 'guarded' | 'dodged'): Moved => {
  const [you, foe] = [fighter(born(purebred(id)), 'prey'), fighter(born(purebred(them)), 'prey')];
  const move = moveOf(you.creature, 'special');
  assert.ok(move !== null);
  return { kind: 'move', by: 'you', id: 'special', move, aim: 'body', result, damage: 0.1, critical: false, full: true, after: { ...at(hunting(1, 'dog'), 'fight').fight, you, foe } };
};
check('a guard stops the bison and the rhino: nobody runs on through it', () => {
  for (const id of ['bison', 'rhino'] as const) {
    assert.equal(motionIn(blowOf(id, 'wolf', 'guarded')), 'charge', id);
    assert.equal(motionIn(blowOf(id, 'wolf', 'hit')), atFull(specialOf(id)), id);
  }
});

check('no number and no word covers the face of a snow leopard on their back', () => {
  for (const them of EVERYONE) for (const result of ['hit', 'guarded', 'dodged'] as const) {
    const event = blowOf('snowleopard', them, result);
    const [name, stand] = [motionIn(event), standFor(event.after)];
    const { hit } = motion(name);
    const blow = { stand, by: 'you' as const, ...strikeOf(event, name, hit), gene: geneOf(event.after.you.creature), target: geneOf(event.after.foe.creature) };
    const { ahead, stage } = carry(blow, name, hit, poseFor({ kind: 'acting', motion: name, t: hit }, 1, 0, 0));
    const face = stand.you.x + stage.off * stand.lunge + ahead + pointsOf(blow.gene, stage).lip[0] * stand.you.growth;
    const apart = Math.abs(overhead(event, stand) - face) / Math.max(1, stand.need);
    assert.ok(apart > 20, `${them}, ${result}: ${Math.round(apart)} from its nose`);
  }
});

check('only the bison leaves the picture in front and comes back in from behind, from one frame to the next', () => {
  for (const id of EVERYONE) assert.equal(fromBehind(specialOf(id)), id === 'bison', id);
  for (const name of ['trample', 'trampled'] as const) {
    const keys = motion(name).keys.map(([t, change]) => [t, change.off ?? 0] as const);
    const out = keys.findIndex(([, off]) => off > 400);
    const [gone, back] = [keys[out], keys[out + 1]];
    assert.ok(gone !== undefined && back !== undefined && back[1] < -250 && back[0] === gone[0] + 1, name);
  }
});
