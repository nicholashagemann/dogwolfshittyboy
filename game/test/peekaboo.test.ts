import assert from 'node:assert/strict';
import { geneOf, handsOf, topIn } from '../src/art/animal.ts';
import { born, moveOf, purebred, ripeOf } from '../src/rules/creature.ts';
import type { Genome } from '../src/rules/creature.ts';
import { fighter } from '../src/rules/fight.ts';
import { AREA_IDS, STARTERS, area } from '../src/rules/species.ts';
import type { SpeciesId } from '../src/rules/species.ts';
import { RULES } from '../src/rules/balance.ts';
import { WORLD } from '../src/places/plot.ts';
import { motionIn } from '../src/ui/blow.ts';
import type { Moved } from '../src/ui/impact.ts';
import { effectsOf } from '../src/ui/playback.ts';
import { fightPage } from '../src/ui/duel.ts';
import { UNDECIDED } from '../src/ui/page.ts';
import { standFor } from '../src/ui/camera.ts';
import { walkUp } from '../src/ui/grip.ts';
import { poseFor } from '../src/ui/motion.ts';
import { placeOf } from '../src/ui/placing.ts';
import { lengthOf, motion, motionAt } from '../src/ui/motions.ts';
import { at, check, hunting } from './arena.ts';

const EVERYONE: readonly SpeciesId[] = [...STARTERS, ...AREA_IDS.flatMap((id) => area(id).prey.concat(area(id).boss))];
const MONKEY = purebred('spidermonkey');
const MONKEYS = [MONKEY, ...(['capybara', 'tiger', 'elephant', 'hare'] as const).map((id): Genome => Object.assign(purebred(id), { legs: 'spidermonkey', tail: 'spidermonkey', special: 'spidermonkey' }))];
const [ON, OFF] = motion('peekaboo').eyes ?? [0, 0];

check('Peekaboo puts its hands on the eyes of every animal, from both sides, and keeps them there until the punch', () => {
  for (const who of MONKEYS) for (const id of EVERYONE) for (const by of ['you', 'foe'] as const) {
    const [monkey, victim] = [fighter(born(who), 'player'), fighter(born(purebred(id)), 'player')];
    const stand = standFor(by === 'you' ? { you: monkey, foe: victim } : { you: victim, foe: monkey });
    const [me, it, d] = by === 'you' ? [stand.you, stand.foe, 1] : [stand.foe, stand.you, -1];
    const [along, up] = it.reach.spots.eye;
    const grip = { stand, by, gene: geneOf(monkey.creature) };
    const { step, rise, sink } = walkUp(grip, 'peekaboo', ON);
    const pose = poseFor({ kind: 'acting', motion: 'peekaboo', t: ON }, 1, 0, 0);
    const [ahead, high] = handsOf(grip.gene, pose);
    const palm = { x: (me.x + step * 1 - it.x) * d + pose.off * stand.lunge + ahead + 13, up: high + 7 + rise - sink };
    const name = `${id} by ${who.body}, ${by}`;
    assert.ok(Math.abs(palm.x + along) < 1, `${name}: ${palm.x + along} beside its eyes`);
    assert.ok(Math.abs(palm.up - up) < 1, `${name}: ${palm.up - up} above its eyes`);
    assert.deepEqual(walkUp(grip, 'peekaboo', OFF), walkUp(grip, 'peekaboo', ON), `${name}: they stay there`);
    assert.deepEqual(walkUp(grip, 'peekaboo', lengthOf('peekaboo')), { step: 0, rise: 0, sink: 0, duck: 0 }, `${name}: and it goes home`);
  }
});

check('its eyes are shut from the moment the hands are there, and not before', () => {
  for (let t = 0; t < lengthOf('peekaboo'); t += 1) if (t < ON - 1 || t >= ON) assert.equal(poseFor({ kind: 'taking', motion: 'peekaboo', t }, 1, 10, 0).blink, t >= ON, `frame ${t}`);
});

// Peekaboo is played from the charge that blinds, in the wind-up and in the blow.
const blowAt = (charge: number, result: 'hit' | 'dodged' = 'hit', them: SpeciesId = 'dog'): Moved => {
  const [monkey, victim] = [fighter(born(MONKEY), 'player'), fighter(born(purebred(them)), 'prey')];
  monkey.charge.special = charge;
  const move = moveOf(born(MONKEY), 'special');
  if (move === null) throw new Error('the monkey has no Peekaboo');
  const after = { you: monkey, foe: victim, turn: 0, first: 'you', blow: 'special', intent: { move: 'bite', shown: 'bite', aim: 'body', focus: false } } as const;
  return { kind: 'move', by: 'you', id: 'special', move, aim: 'body', result, damage: 0.1, critical: false, full: charge === RULES.full, after };
};
const played = (charge: number, result: 'hit' | 'dodged' = 'hit'): string => motionIn(blowAt(charge, result));
check('the hands go over the eyes from the charge that blinds, and below it there is only a slap', () => {
  const ripe = ripeOf(born(MONKEY), 'special', 'blind');
  assert.ok(ripe > 1 && ripe < RULES.full);
  for (let charge = 1; charge <= RULES.full; charge += 1) {
    assert.equal(played(charge), charge >= ripe ? 'peekaboo' : 'slap', `blow at ${charge}`);
    assert.equal(motionAt(born(MONKEY), 'special', charge), charge >= ripe ? 'peekaboo' : 'slap', `wind-up at ${charge}`);
  }
  assert.equal(played(RULES.full, 'dodged'), 'slap');
});
const drawn = (id: SpeciesId): { readonly rise: number; readonly paw: number } => {
  const now = { ...at(hunting(), 'fight').fight, you: fighter(born(MONKEY), 'player'), foe: fighter(born(purebred(id)), 'prey') };
  const blow = { aim: 'body', sink: 0, past: 0, gathered: 0 } as const;
  const { beasts } = fightPage(hunting(), { ...at(hunting(), 'fight'), fight: now }, UNDECIDED, { tick: 0, dots: 3, flash: null, caption: '', calm: false, doing: { you: { kind: 'acting', motion: 'peekaboo', t: ON, blow }, foe: { kind: 'taking', motion: 'peekaboo', t: ON } } });
  const stage = beasts.find(({ flip }) => !flip)?.stage;
  assert.ok(stage !== undefined);
  return { rise: stage.rise, paw: stage.paw[1] };
};
check('in the picture it hangs at the face of a tall one, and its hands come down to the face of a small one', () => {
  assert.ok(drawn('giraffe').rise > drawn('horse').rise && drawn('giraffe').rise > 40);
  assert.ok(drawn('cat').paw > drawn('horse').paw);
});
check('the punch leaves its spark on the face, however high that is', () => {
  for (const id of ['cat', 'horse', 'giraffe'] as const) {
    const event = blowAt(RULES.full, 'hit', id);
    const spark = effectsOf(event, event.after).find(({ kind }) => kind === 'spark');
    const { foe } = standFor(event.after);
    const [along, up] = foe.reach.spots.eye;
    assert.ok(spark?.kind === 'spark' && Math.hypot(spark.x - foe.x + along, WORLD.floor - spark.y - up) < 20, `${id}: ${JSON.stringify(spark)}`);
  }
});
// Measured in the picture itself, tail and antlers included, when it throws its head back, when it looks up, when it leans back to punch and when the punch swings its tail up.
const LONGEST: Readonly<Partial<Record<SpeciesId, number>>> = { elephant: 75, giraffe: 78, irishelk: 91, megatherium: 68, sable: 56 }; // on a giraffe: the biggest cannot go up far, so their arms stretch more than the others' 48
const AWKWARD: ReadonlySet<SpeciesId> = new Set(['giraffe', 'gigantopithecus', 'camel']); // the tallest, and two that are tall for how close the camera is
const PLATES = 166; // where the name plates start, as the camera shows it
const onMonkeyLegs = (id: SpeciesId): Genome => Object.assign(purebred(id), { legs: 'spidermonkey', tail: 'spidermonkey', special: 'spidermonkey' });
const shown = (who: Genome, them: SpeciesId, t: number): { readonly top: number; readonly arms: number; readonly off: number } => {
  const fight = { ...at(hunting(), 'fight').fight, you: fighter(born(who), 'player'), foe: fighter(born(purebred(them)), 'prey') };
  const [stand, blow] = [standFor(fight), { aim: 'body', sink: 0, past: 0, gathered: 0 } as const];
  const gene = geneOf(fight.you.creature);
  const { stage } = placeOf({ fight, stand, tick: 0, doing: { you: { kind: 'acting', motion: 'peekaboo', t, blow }, foe: { kind: 'taking', motion: 'peekaboo', t } } }, 'you');
  const off = handsOf(gene, stage)[1] * stand.you.growth + 7 + stage.rise - stand.foe.reach.spots.eye[1];
  return { off, top: (topIn(gene, stage) + stage.rise) / Math.max(1, stand.need), arms: -walkUp({ stand, by: 'you', gene }, 'peekaboo', t).sink };
};
check('nobody on monkey legs goes up behind the name plates, whoever it plays Peekaboo with: the arms do the last bit', () => {
  for (const who of [...MONKEYS, onMonkeyLegs('irishelk'), onMonkeyLegs('giraffe'), onMonkeyLegs('sable')]) for (const them of EVERYONE) for (const t of AWKWARD.has(them) ? [ON + 2, ON + 4, OFF - 2, OFF + 1] : [OFF + 1]) {
    const { top, arms, off } = shown(who, them, t);
    assert.ok(top <= PLATES, `${who.body} on ${them}, frame ${t}: ${Math.round(top)} high`);
    assert.ok(t !== ON + 4 || Math.abs(off) < 1.5, `${who.body} on ${them}: hands drawn ${Math.round(off)} above the eyes`); // later one of them is off to punch
    assert.ok(arms <= (LONGEST[who.body] ?? 48), `${who.body} on ${them}: arms ${Math.round(arms)} further`);
  }
});
