import assert from 'node:assert/strict';
import { geneOf, handsOf } from '../src/art/animal.ts';
import { born, purebred } from '../src/rules/creature.ts';
import type { Genome } from '../src/rules/creature.ts';
import { fighter } from '../src/rules/fight.ts';
import type { Side } from '../src/rules/fight.ts';
import { AREA_IDS, STARTERS, area } from '../src/rules/species.ts';
import { standFor } from '../src/ui/camera.ts';
import { closesAt, heldBy, stepFor } from '../src/ui/grip.ts';
import type { Grip } from '../src/ui/grip.ts';
import { poseFor } from '../src/ui/motion.ts';
import { lengthOf, motion } from '../src/ui/motions.ts';
import { check } from './arena.ts';

const SPECIES_IDS = [...STARTERS, ...AREA_IDS.flatMap((id) => area(id).prey.concat(area(id).boss))];

const APE = purebred('gigantopithecus');
const APES = [APE, ...area('jungle').prey.map((legs): Genome => Object.assign(purebred('gigantopithecus'), { legs, tail: legs }))]; // every kind of legs a boss of the jungle can have
const between = (you: Genome, foe: Genome, by: Side): Grip => ({
  by, stand: standFor({ you: fighter(born(you), 'player'), foe: fighter(born(foe), 'boss') }), gene: geneOf(born(by === 'you' ? you : foe)),
});
const LIFT = 16;

const PAIRS = APES.flatMap((ape) => SPECIES_IDS.flatMap((id) => [between(purebred(id), ape, 'foe'), between(ape, purebred(id), 'you')].map((grip) => ({ grip, who: `${id} held by an ape on the legs of a ${ape.legs}` }))));
check('a full Grab holds every animal upside down in its paws, and puts it back where it stood', () => {
  for (const { grip, who } of PAIRS) {
    const [me, it] = grip.by === 'you' ? [grip.stand.you, grip.stand.foe] : [grip.stand.foe, grip.stand.you];
    const { rise, over } = heldBy(grip, 'grabbed', LIFT);
    const paws = handsOf(grip.gene, poseFor({ kind: 'acting', motion: 'grabbed', t: LIFT }, 1, 0, 0))[1];
    assert.equal(over, it.reach.top <= me.reach.top * 1.7, `${who} is lifted unless it is far too tall`);
    if (over) assert.ok(rise <= paws && paws <= rise + it.reach.top, `${who} hangs beside its paws`);
    const end = heldBy(grip, 'grabbed', lengthOf('grabbed'));
    assert.deepEqual({ rise: end.rise, over: end.over, moved: Math.round(Math.abs(end.shift)) }, { rise: 0, over: false, moved: 0 }, who);
  }
});

// Nobody jumps into the hands: they close around it where it stands, and from then on it goes where they go.
check('nobody leaves the ground or its place before the paws have closed on it', () => {
  for (const { grip, who } of PAIRS) for (const name of ['grab', 'grabbed'] as const) for (let t = 0; t <= closesAt(name); t += 1) {
    const { rise, shift, over } = heldBy(grip, name, t);
    assert.deepEqual({ rise, shift: Math.abs(shift), over }, { rise: 0, shift: 0, over: false }, `${who}, ${name}, frame ${t}`);
  }
});

check('the paws close behind its nose, and it rises exactly as they do', () => {
  for (const { grip, who } of PAIRS) for (const name of ['grab', 'grabbed'] as const) {
    const [me, it, d] = grip.by === 'you' ? [grip.stand.you, grip.stand.foe, 1] : [grip.stand.foe, grip.stand.you, -1];
    const paws = (t: number): { x: number; up: number } => {
      const pose = poseFor({ kind: 'acting', motion: name, t }, 1, 0, 0);
      const [along, up] = handsOf(grip.gene, pose);
      return { x: me.x + (pose.off * grip.stand.lunge + along) * d + stepFor(grip, name, t), up };
    };
    const closed = paws(closesAt(name));
    const inside = (closed.x - (it.x - it.reach.front * d)) * d;
    assert.ok(inside > 10 && inside <= it.reach.front + it.reach.back, `${who}: the paws close ${inside} behind its nose`);
    if (it.reach.top > me.reach.top * 1.7) continue;
    for (let t = closesAt(name); !heldBy(grip, name, t).over && t < motion(name).hit; t += 1) {
      const { rise, shift } = heldBy(grip, name, t);
      assert.ok(Math.abs(rise - Math.max(0, paws(t).up - closed.up)) < 0.01 && Math.abs(shift - (paws(t).x - closed.x)) < 0.01, `${who} moves by itself, ${name}, frame ${t}`);
    }
  }
});

check('it lands on its back when the blow counts', () => {
  const { rise, over } = heldBy(between(purebred('wolf'), APE, 'foe'), 'grabbed', motion('grabbed').hit);
  assert.deepEqual({ rise, over }, { rise: 0, over: true });
});

check('what is far too big for the ape only gets a yank', () => {
  const { stand, ...grip } = between(APE, purebred('pig'), 'you');
  const { rise, over, shift } = heldBy({ ...grip, stand: { ...stand, foe: { ...stand.foe, growth: 9 } } }, 'grabbed', LIFT);
  assert.deepEqual({ rise, over }, { rise: 0, over: false });
  assert.ok(shift < 0, 'towards the ape');
});
