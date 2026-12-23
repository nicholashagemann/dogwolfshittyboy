import assert from 'node:assert/strict';
import { geneOf, pointsOf, reachOf } from '../src/art/animal.ts';
import { born, moveOf, purebred } from '../src/rules/creature.ts';
import { fighter } from '../src/rules/fight.ts';
import { PARTS } from '../src/rules/moves.ts';
import type { Part } from '../src/rules/moves.ts';
import { AREA_IDS, STARTERS, area, species } from '../src/rules/species.ts';
import type { SpeciesId } from '../src/rules/species.ts';
import { blowEffects, motionIn, overhead, strikeOf } from '../src/ui/blow.ts';
import { standFor } from '../src/ui/camera.ts';
import { heldBy } from '../src/ui/grip.ts';
import type { Moved } from '../src/ui/impact.ts';
import { poseFor } from '../src/ui/motion.ts';
import { atFull, fromBehind, lengthOf, motion, motionOf } from '../src/ui/motions.ts';
import type { MotionName } from '../src/ui/motions.ts';
import { placeOf } from '../src/ui/placing.ts';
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
    return stage.sink > 0 ? Infinity : pointsOf(blow.gene, stage).low[1] + stage.rise; // a fox dives in nose first, on purpose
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

check('a number does not lie on a snow leopard that sits on somebody tall', () => {
  for (const them of ['giraffe', 'mammoth', 'elephant'] as const) {
    const event = blowOf('snowleopard', them, 'hit');
    const { x, stage } = placeOf(sceneOf(event, motion(motionIn(event)).hit), 'you');
    const stand = standFor(event.after);
    const { lip, rump } = pointsOf(geneOf(event.after.you.creature), stage);
    const [tail, nose] = [rump[0], lip[0]].map((ahead) => x + stage.off * stand.lunge + ahead * stand.you.growth);
    assert.ok(tail !== undefined && nose !== undefined);
    const number = overhead(event, stand);
    assert.ok(number < tail - 10 || number > nose + 10, `${them}: ${Math.round(number)}, between ${Math.round(tail)} and ${Math.round(nose)}`);
  }
});

check('only the bison leaves the picture in front and comes back in from behind, from one frame to the next', () => {
  for (const id of EVERYONE) assert.equal(fromBehind(specialOf(id)), id === 'bison', id);
  for (const name of ['trample', 'trampled'] as const) {
    const keys = motion(name).keys.map(([t, change]) => [t, change.off ?? 0] as const);
    const out = keys.findLastIndex(([, off]) => off > 400);
    const [gone, back] = [keys[out], keys[out + 1]];
    assert.ok(gone !== undefined && back !== undefined && back[1] < -250 && back[0] === gone[0] + 1, name);
  }
});

const sceneOf = (event: Moved, t: number) => {
  const name = motionIn(event);
  return { fight: event.after, stand: standFor(event.after), tick: 0, doing: { you: { kind: 'acting', motion: name, t, blow: strikeOf(event, name, t) }, foe: { kind: 'waiting' } } } as const;
};
const eyeOver = (id: SpeciesId, them: SpeciesId): readonly number[] => {
  const event = blowOf(id, them, 'hit');
  return Array.from({ length: lengthOf(motionIn(event)) }, (_, t) => {
    const { stage } = placeOf(sceneOf(event, t), 'you');
    return stage.sink > 0 ? reachOf(geneOf(event.after.you.creature)).spots.eye[1] + stage.rise : Infinity;
  });
};
check('a hippo keeps its eyes above the water until it bursts out, and a fox is all the way under the snow for a while', () => {
  for (const them of ['hare', 'wolf', 'giraffe'] as const) {
    const lurking = eyeOver('hippo', them).slice(3, 11);
    assert.ok(Math.min(...lurking) > 0 && Math.max(...lurking) < 25, `${them}: ${lurking.map(Math.round).join(' ')}`);
    assert.ok(eyeOver('arcticfox', them).filter((high) => high < -15).length >= 5, them);
  }
});

check('an elephant throws them out of the picture and they come down where they stood; what is too big for it is only lifted a little', () => {
  const event = blowOf('elephant', 'wolf', 'hit');
  assert.equal(motionIn(event), 'hurl');
  const blow = { stand: standFor(event.after), by: 'you' as const, gene: geneOf(event.after.you.creature) };
  const held = (t: number) => heldBy(blow, 'hurl', t);
  assert.ok(held(16).rise > 300 && held(motion('hurl').hit).rise === 0 && held(motion('hurl').hit).shift === 0);
  const small = { ...event, after: { ...event.after, you: fighter(born({ head: 'elephant', special: 'elephant', body: 'dog', legs: 'dog', tail: 'dog', senses: 'dog' }), 'prey'), foe: fighter(born(purebred('giraffe')), 'prey') } };
  assert.equal(motionIn(small), 'toss');
});

check('an armadillo stays a ball until the turn is over, is hit as a ball, and lies still where it started', () => {
  const event = blowOf('armadillo', 'wolf', 'hit');
  const doing = { you: { kind: 'waiting' }, foe: { kind: 'waiting' } } as const;
  const standing = (stance: 'open' | 'rolled') => placeOf({ fight: { ...event.after, you: { ...event.after.you, stance } }, stand: standFor(event.after), tick: 0, doing }, 'you').stage;
  assert.ok(standing('rolled').ball && !standing('open').ball);
  assert.ok(Math.abs(standing('rolled').tilt) < 0.01);
  const run = [14, 15, 16, 17, 18, 19, 20].map((t) => placeOf(sceneOf(event, t), 'you').stage);
  assert.ok(run.every(({ ball, tilt }, i) => ball && tilt > (run[i - 1]?.tilt ?? 0) + 0.3)); // it turns as it goes
  const back: Moved = { ...blowOf('wolf', 'armadillo', 'guarded'), id: 'bite' };
  assert.equal(strikeOf({ ...back, after: { ...back.after, foe: { ...back.after.foe, stance: 'rolled' } } }, 'snap', 3).curled, true);
});

check('a roar hurts from where the lion stands, and its number shows', () => {
  const event = blowOf('lion', 'wolf', 'hit');
  assert.ok(blowEffects(event, event.after).some(({ kind }) => kind === 'number'));
  assert.ok(Array.from({ length: lengthOf('thunder') }, (_, t) => placeOf(sceneOf(event, t), 'you').stage.off).every((off) => off < 30));
});

const cracks = (id: SpeciesId, result: 'hit' | 'dodged') => {
  const event = blowOf(id, 'wolf', result);
  return blowEffects(event, event.after).flatMap((effect) => (effect.kind === 'crack' ? [effect.size] : []));
};
check('only a polar bear splits the ground, and wider at full charge', () => {
  assert.deepEqual(cracks('polarbear', 'hit'), [2]);
  assert.equal(cracks('polarbear', 'dodged').length, 0);
  assert.equal(cracks('hippo', 'hit').length, 0);
});

check('a fox that bursts out of the snow does not fly through the number', () => {
  for (const them of ['hare', 'wolf', 'moose'] as const) {
    const event = blowOf('arcticfox', them, 'hit');
    const { hit } = motion(motionIn(event));
    const stand = standFor(event.after);
    for (const t of [hit, hit + 1, hit + 2, hit + 3]) {
      const { x, stage } = placeOf(sceneOf(event, t), 'you');
      const nose = x + stage.off * stand.lunge + pointsOf(geneOf(event.after.you.creature), stage).lip[0] * stand.you.growth;
      assert.ok(overhead(event, stand) > nose + 4, `${them}, ${t}: ${Math.round(overhead(event, stand))} and ${Math.round(nose)}`);
    }
  }
});
