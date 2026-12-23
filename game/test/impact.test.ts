import assert from 'node:assert/strict';
import { geneOf } from '../src/art/animal.ts';
import { born, purebred } from '../src/rules/creature.ts';
import { fighter, takeTurn } from '../src/rules/fight.ts';
import type { Fight } from '../src/rules/fight.ts';
import type { MoveId, Part } from '../src/rules/moves.ts';
import { PARTS } from '../src/rules/moves.ts';
import type { SpeciesId } from '../src/rules/species.ts';
import { jolt } from '../src/ui/camera.ts';
import { frameAt, isBlow, markSize, shakeOf, timingOf, weightOf } from '../src/ui/impact.ts';
import type { Moved } from '../src/ui/impact.ts';
import { poseFor } from '../src/ui/motion.ts';
import type { Stage } from '../src/ui/motion.ts';
import { lengthOf, motion, motionOf } from '../src/ui/motions.ts';
import { advance, effectsOf, show } from '../src/ui/playback.ts';
import type { Playback } from '../src/ui/playback.ts';
import { reactionTo, sinkOf } from '../src/ui/reaction.ts';
import { at, check, hunting } from './arena.ts';

const geneFor = (id: SpeciesId) => geneOf(born(purebred(id)));
// A real blow, with what matters here set by hand.
const blow = (who: SpeciesId, move: MoveId, them: SpeciesId, change: Partial<Moved> = {}): { readonly event: Moved; readonly before: Fight } => {
  const before: Fight = { ...at(hunting(), 'fight').fight, you: fighter(born(purebred(who)), 'player'), foe: fighter(born(purebred(them)), 'prey') };
  const event = takeTurn({ seed: 1 }, structuredClone(before), { move, aim: 'body', focus: false }).find((each) => each.kind === 'move' && each.by === 'you');
  assert.ok(event?.kind === 'move');
  const { foe } = event.after;
  return { before, event: { ...event, result: 'hit', damage: 0.2, critical: false, full: false, ...change, after: { ...event.after, foe: { ...foe, hp: 0.5 } } } };
};
const playing = ({ event, before }: ReturnType<typeof blow>): Playback => {
  const game = hunting();
  return { game: { ...game, scene: { ...at(game, 'fight'), fight: before } }, events: [event], t: 0 };
};
// How the enemy stands in every frame of the blow, and in which frame it lands.
const filmed = (made: ReturnType<typeof blow>): { readonly kinds: string[]; readonly poses: Stage[]; readonly lands: number } => {
  const [kinds, poses]: [string[], Stage[]] = [[], []];
  let [now, lands]: [Playback | null, number] = [playing(made), -1];
  while (now !== null) {
    const foe = show(now, 0).doing?.foe ?? { kind: 'waiting' };
    kinds.push(foe.kind);
    poses.push(poseFor(foe, 1, 0, 0));
    const next = advance(now);
    if (next.landed !== null) lands = now.t + 1;
    now = next.playback;
  }
  return { kinds, poses, lands };
};
const stance = ({ poses, lands }: ReturnType<typeof filmed>, later = 0): Stage => poses[lands + later] ?? poseFor({ kind: 'waiting' }, 1, 0, 0);
const struckAt = (aim: Part): Stage => stance(filmed(blow('tiger', 'bite', 'horse', { aim })));
const dodgedBy = (them: SpeciesId, aim: Part): Stage => stance(filmed(blow('tiger', 'bite', them, { result: 'dodged', damage: 0, aim })));
const drawnBack = (full: boolean): Stage => {
  const { doing } = show({ ...playing(blow('tiger', 'bite', 'horse', { full })), t: 3 }, 0);
  return poseFor(doing?.you ?? { kind: 'waiting' }, 1, 0, 0);
};
const still = poseFor({ kind: 'waiting' }, 1, 0, 0);

check('a heavier blow stands still for longer, a critical one longer again, and a full charge gathers itself first', () => {
  const frames = (change: Partial<Moved>): number => filmed(blow('tiger', 'bite', 'horse', change)).kinds.length;
  const usual = lengthOf('bite') + 5;
  assert.deepEqual([frames({ result: 'dodged', damage: 0 }), frames({ damage: 0.05 }), frames({ damage: 0.5 })], [usual, usual + 1, usual + 2]);
  assert.equal(frames({ damage: 0.5, critical: true }), usual + 4);
  assert.equal(filmed(blow('tiger', 'bite', 'horse', { full: true })).lands, motion('bite').hit + 3);
});
check('it stands still at the moment the blow lands, and every other frame is still shown once and in order', () => {
  for (const name of ['bite', 'stomp', 'buck', 'crash'] as const) {
    const timing = timingOf({ damage: 0.5, result: 'hit', critical: true, full: true }, name);
    const all = Array.from({ length: lengthOf(name) + timing.wind + timing.hold }, (_, t) => frameAt(timing, name, t));
    assert.deepEqual([...new Set(all)], Array.from({ length: lengthOf(name) }, (_, t) => t), name);
    assert.deepEqual(all, all.toSorted((a, b) => a - b), name);
    assert.equal(all[motion(name).hit + timing.wind], motion(name).hit, `${name} lands when the rules say it does`);
  }
});
check('a move made for two, a call and a guard keep their own time', () => {
  for (const name of ['grabbed', 'tusks', 'howl', 'guard'] as const) {
    assert.ok(!isBlow(name));
    assert.deepEqual(timingOf({ damage: 0.9, result: 'hit', critical: true, full: true }, name), { wind: 0, hold: 0 });
  }
});
check('whoever dodges is out of the way when the blow comes, and unhurt', () => {
  for (const [who, them] of [['elephant', 'arcticfox'], ['tiger', 'giraffe'], ['dog', 'cat']] as const) for (const aim of PARTS) {
    const film = filmed(blow(who, 'bite', them, { result: 'dodged', damage: 0, aim }));
    assert.ok(film.kinds.includes('dodging') && !film.kinds.includes('hurt'), `${them} ${aim}`);
    assert.ok(stance(film).off <= -20, `${them} ${aim} only moved ${stance(film).off}`);
    assert.deepEqual(film.poses.at(-1), film.poses[0]);
  }
});
check('small ones duck under a blow at the head and jump over one at the legs; a giraffe leans back', () => {
  assert.ok(dodgedBy('cat', 'head').dy > 10 && dodgedBy('cat', 'legs').rise > 20);
  assert.ok(dodgedBy('giraffe', 'legs').rise === 0 && dodgedBy('giraffe', 'head').head < -0.2);
});
check('a guard braces, is pushed back, and stops the attacker short', () => {
  const film = filmed(blow('lion', 'bite', 'dog', { result: 'guarded', damage: 0.02 }));
  assert.ok(film.kinds.includes('bracing') && !film.kinds.includes('hurt'));
  assert.ok(stance(film).dy > 6 && stance(film, 2).off < stance(film).off);
  const mark = (result: 'hit' | 'guarded'): number => effectsOf(blow('lion', 'leg', 'dog', { result }).event, blow('lion', 'leg', 'dog').before).find(({ kind }) => kind === 'claw')?.x ?? 0;
  assert.ok(mark('guarded') < mark('hit') - 20);
});
check('it shows where it is hit: the head snaps back, the legs give way, the tail end is thrown up', () => {
  assert.ok(struckAt('head').head < struckAt('body').head - 0.1);
  assert.ok(struckAt('legs').dy > struckAt('body').dy + 4);
  assert.ok(struckAt('tail').rear[1] < -5 && struckAt('tail').tail > 0.5);
});
check('and which way: a stomp presses down, a hook lifts, everything else shoves back', () => {
  const [stomp, hook, bite] = [filmed(blow('elephant', 'leg', 'arcticfox', { damage: 0.48 })), filmed(blow('bull', 'special', 'wolf', { damage: 0.48 })), filmed(blow('lion', 'bite', 'wolf', { damage: 0.48 }))];
  assert.ok(stance(stomp).dy > 12, `the fox is only ${stance(stomp).dy} lower`);
  assert.ok(Math.max(...hook.poses.map(({ rise }) => rise)) > 10 && Math.max(...bite.poses.map(({ rise }) => rise)) === 0);
  assert.ok(Math.min(...bite.poses.map(({ off }) => off)) < -15);
});
check('the harder the blow, the more it shows', () => {
  const [light, middling, heavy] = [0.05, 0.25, 0.5].map((damage) => ({ film: filmed(blow('tiger', 'bite', 'horse', { damage })), weight: weightOf({ damage, result: 'hit' }) }));
  assert.ok(light !== undefined && middling !== undefined && heavy !== undefined);
  assert.deepEqual([light.weight, middling.weight, heavy.weight], [1, 2, 3]);
  const tilt = ({ film }: typeof light): number => stance(film).tilt;
  assert.ok(tilt(light) > tilt(middling) && tilt(middling) > tilt(heavy) && tilt(light) < still.tilt);
});
check('a foot that comes down on something small goes down with it', () => {
  const { event } = blow('elephant', 'leg', 'arcticfox', { damage: 0.48 });
  assert.ok(sinkOf(event, 'stomp') > 12);
  assert.equal(sinkOf({ ...event, result: 'dodged' }, 'stomp'), 0);
  const height = (each: Moved): number => effectsOf(each, event.after).find(({ kind }) => kind === 'slam')?.y ?? 0;
  assert.ok(height(event) > height({ ...event, damage: 0.01 }) + 5);
});
check('a critical hit and a full charge leave a bigger mark and shake harder', () => {
  const event = { damage: 0.2, result: 'hit', critical: false, full: false } as const;
  assert.ok(markSize({ ...event, critical: true }) > markSize({ ...event, full: true }) && markSize({ ...event, full: true }) > markSize(event));
  assert.ok(shakeOf({ ...event, critical: true }) > shakeOf(event) && shakeOf({ ...event, damage: 0.5 }) > shakeOf(event));
  assert.equal(shakeOf({ ...event, damage: 0 }), 0);
  assert.ok(Math.abs(jolt(shakeOf({ ...event, critical: true }), false, 0)[0]) > Math.abs(jolt(shakeOf(event), false, 0)[0]));
});
check('at full charge it draws back further and stares before it strikes', () => {
  assert.ok(drawnBack(true).glare && !drawnBack(false).glare && drawnBack(true).off < drawnBack(false).off - 5);
});
check('nobody reacts to a call, and every reaction is over before the next event', () => {
  assert.equal(reactionTo(blow('wolf', 'call', 'horse').event, motionOf(born(purebred('wolf')), 'call'), geneFor('horse')), null);
  for (const result of ['hit', 'dodged', 'guarded'] as const) for (const move of ['bite', 'leg', 'body'] as const) for (const damage of [0.1, 0.5]) {
    const { kinds } = filmed(blow('tiger', move, 'horse', { result, damage, critical: result === 'hit', full: true }));
    assert.equal(kinds.at(-1), 'waiting', `${move} ${result}`);
  }
});
