import assert from 'node:assert/strict';
import { geneOf, pointsOf, reachOf } from '../src/art/animal.ts';
import type { Gene } from '../src/art/animal.ts';
import { born, purebred } from '../src/rules/creature.ts';
import type { Creature } from '../src/rules/creature.ts';
import { fighter, takeTurn } from '../src/rules/fight.ts';
import type { Fight } from '../src/rules/fight.ts';
import type { MoveId, Part } from '../src/rules/moves.ts';
import { AREA_IDS, area, STARTERS } from '../src/rules/species.ts';
import type { SpeciesId } from '../src/rules/species.ts';
import { WORLD } from '../src/places/plot.ts';
import { UNDECIDED } from '../src/ui/page.ts';
import { FIELD, standFor, toScreen, zoomFor } from '../src/ui/camera.ts';
import { gathered, hushes, timingOf } from '../src/ui/impact.ts';
import type { Moved } from '../src/ui/impact.ts';
import { poseFor } from '../src/ui/motion.ts';
import { motion, motionOf } from '../src/ui/motions.ts';
import { pageFor } from '../src/ui/pages.ts';
import { advance, effectsOf, show } from '../src/ui/playback.ts';
import type { Playback } from '../src/ui/playback.ts';
import { carry } from '../src/ui/reach.ts';
import { appearing } from '../src/ui/stack.ts';
import { paintLetters } from '../src/ui/effects.ts';
import { at, check, hunting } from './arena.ts';

const SPECIES_IDS: readonly SpeciesId[] = [...STARTERS, ...AREA_IDS.flatMap((id) => area(id).prey.concat(area(id).boss))];
type Made = { readonly event: Moved; readonly before: Fight };
const blow = (you: Creature, move: MoveId, foe: Creature, change: Partial<Moved> = {}): Made => {
  const before: Fight = { ...at(hunting(), 'fight').fight, you: fighter(you, 'player'), foe: fighter(foe, 'prey') };
  const event = takeTurn({ seed: 1 }, structuredClone(before), { move, aim: 'body', focus: false }).find((each) => each.kind === 'move' && each.by === 'you');
  assert.ok(event?.kind === 'move');
  return { before, event: { ...event, result: 'hit', damage: 0.2, critical: false, full: false, ...change, after: { ...event.after, foe: { ...event.after.foe, hp: 0.5 } } } };
};
const plain = (id: SpeciesId): Creature => born(purebred(id));

// How far its paw is past its nose when the blow lands, and how long its front leg is then, next to how long it is when it stands.
const clawing = (who: SpeciesId, them: SpeciesId, aim: Part): { readonly past: number; readonly long: number; readonly room: number } => {
  const [me, name] = [plain(who), motionOf(plain(who), 'leg')];
  const gene: Gene = geneOf(me);
  const stand = standFor({ you: fighter(me, 'player'), foe: fighter(plain(them), 'prey') });
  const { hit } = motion(name);
  const { stage } = carry({ stand, by: 'you', gene, target: geneOf(plain(them)), aim }, name, hit, poseFor({ kind: 'acting', motion: name, t: hit }, 1, 0, 0));
  const [standing, striking] = [pointsOf(gene, {}), pointsOf(gene, stage)];
  const leg = ({ arm, paw, size }: typeof standing): number => Math.hypot(arm[0] - paw[0], arm[1] - paw[1]) / size;
  return { past: (striking.paw[0] - striking.lip[0]) / striking.size, long: leg(striking), room: leg(standing) * 1.3 + 6 };
};
const CLAWS = SPECIES_IDS.filter((id) => motionOf(plain(id), 'leg') !== 'buck');
check('a paw lands in front of the face, not under it', () => {
  const hidden = CLAWS.filter((who) => clawing(who, 'horse', 'body').past < 3.5);
  assert.deepEqual(hidden, []);
});
check('no front leg grows to reach, however short it is and however tall the enemy', () => {
  for (const who of CLAWS) for (const them of ['cat', 'horse', 'giraffe'] as const) for (const aim of ['head', 'body', 'legs'] as const) {
    const { long, room } = clawing(who, them, aim);
    assert.ok(long < room + 1, `${who} on ${them} ${aim}: ${long} is more than ${room}`);
  }
});

const pagesOf = ({ event, before }: Made) => {
  const game = hunting();
  const seen = [];
  let now: Playback | null = { game: { ...game, scene: { ...at(game, 'fight'), fight: before } }, events: [event], t: 0 };
  while (now !== null) {
    seen.push(pageFor(now.game, UNDECIDED, { dots: 3, calm: false, ...show(now, 0) }).beasts);
    now = advance(now).playback;
  }
  return seen;
};
check('nobody is pushed or steps back out of the picture', () => {
  for (const [who, them] of [['elephant', 'arcticfox'], ['lion', 'dog'], ['tiger', 'horse'], ['cat', 'giraffe']] as const) for (const result of ['hit', 'dodged', 'guarded'] as const) {
    const made = blow(plain(who), 'leg', plain(them), { result, damage: result === 'hit' ? 0.6 : 0 });
    const half = (FIELD.w * Math.max(1, standFor(made.before).need)) / 2;
    for (const beasts of pagesOf(made)) {
      const foe = beasts.find(({ flip }) => flip);
      assert.ok(foe !== undefined);
      const back = foe.x - foe.stage.off + reachOf(geneOf(foe.creature)).back;
      assert.ok(back <= WORLD.middle + half, `${them} ${result} by ${who}: ${back} of ${WORLD.middle + half}`);
    }
  }
});

const HOG = (meals: number): Creature => ({ ...born({ ...purebred('polarbear'), head: 'pig', senses: 'pig' }), meals });
check('a hogzilla that has grown still hits what it aims at', () => {
  for (const meals of [2, 8, 25]) {
    const { event } = blow(HOG(meals), 'bite', plain('horse'));
    const stand = standFor(event.after);
    const name = motionOf(HOG(meals), 'bite');
    const { hit } = motion(name);
    const { ahead } = carry({ stand, by: 'you', gene: geneOf(HOG(meals)), target: geneOf(plain('horse')), aim: 'body' }, name, hit, poseFor({ kind: 'acting', motion: name, t: hit }, 1, 0, 0));
    assert.notEqual(ahead, 0, String(meals));
  }
});

const marks = (change: Partial<Moved>, move: MoveId = 'bite'): string[] => {
  const { event, before } = blow(plain('lion'), move, plain('dog'), change);
  return effectsOf(event, before).map(({ kind }) => kind);
};
check('a bite leaves a spark and a number and no drawn teeth; on a guard only the shield', () => {
  assert.deepEqual(marks({}), ['spark', 'number']);
  assert.deepEqual(marks({ result: 'guarded', damage: 0 }), ['guard']);
  assert.ok(marks({}, 'leg').includes('claw'));
});
check('the number hangs over the head of whoever is hurt, clear of the one who strikes', () => {
  for (const [who, them] of [['giraffe', 'arcticfox'], ['elephant', 'cat'], ['cat', 'giraffe'], ['lion', 'dog']] as const) {
    const { event, before } = blow(plain(who), 'bite', plain(them));
    const number = effectsOf(event, before).find((effect) => effect.kind === 'number');
    const { foe } = standFor(event.after);
    assert.ok(number?.kind === 'number' && number.on === 'foe');
    assert.ok(number.y <= Math.max(WORLD.floor - reachOf(geneOf(plain(them))).top, WORLD.floor - 150), `${who} ${them}: ${number.y}`);
    assert.ok(number.x <= foe.x + foe.reach.back, `${who} ${them}: ${number.x}`);
  }
});

// Who is drawn last, and so in front, when the blow lands.
const inFront = (who: SpeciesId, them: SpeciesId, change: Partial<Moved>): 'you' | 'foe' => {
  const made = blow(plain(who), 'leg', plain(them), change);
  const pages = pagesOf(made);
  return pages[motion(motionOf(plain(who), 'leg')).hit]?.at(-1)?.flip === true ? 'foe' : 'you';
};
check('whoever strikes is in front, unless it would hide someone much smaller', () => {
  assert.equal(inFront('elephant', 'arcticfox', { aim: 'tail' }), 'foe');
  assert.equal(inFront('elephant', 'arcticfox', { aim: 'body' }), 'you');
  assert.equal(inFront('arcticfox', 'elephant', { aim: 'tail' }), 'you');
  assert.equal(inFront('tiger', 'horse', { aim: 'tail' }), 'you');
});
check('no nose or beard goes into the ground', () => {
  for (const [who, move] of [['bison', 'body'], ['muskox', 'body'], ['rhino', 'body'], ['bison', 'call'], ['moose', 'call'], ['goat', 'bite']] as const) {
    const [me, name] = [plain(who), motionOf(plain(who), move)];
    const { hit } = motion(name);
    const stand = standFor({ you: fighter(me, 'player'), foe: fighter(plain('arcticfox'), 'prey') });
    const { stage } = carry({ stand, by: 'you', gene: geneOf(me), target: geneOf(plain('arcticfox')), aim: 'body' }, name, hit, poseFor({ kind: 'acting', motion: name, t: hit }, 1, 0, 0));
    const { low, lip } = pointsOf(geneOf(me), stage);
    assert.ok(Math.min(low[1], lip[1]) + stage.rise > 2, `${who} ${move}: beard ${low[1]}, nose ${lip[1]}`);
  }
});
check('words about a call stay off the face of whoever calls, and of anyone too tall for words over its head', () => {
  for (const [who, them] of [['wolf', 'arcticfox'], ['cat', 'elephant'], ['cat', 'giraffe']] as const) {
    const { event, before } = blow(plain(who), 'call', plain(them), { result: 'done', damage: 0 });
    const game = { ...hunting(), scene: { ...at(hunting(), 'fight'), fight: before } };
    const said = appearing([], { playing: { game, events: [event], t: 0 }, landed: event, playback: { game, events: [], t: 0 }, game, dots: 3 }).filter((effect) => effect.kind === 'said');
    const stand = standFor(before);
    for (const { on, x } of said) {
      const [side, d] = [stand[on], on === 'you' ? 1 : -1];
      const [face] = toScreen([side.x + side.reach.spots.head[0] * d, 0], zoomFor(stand, 3));
      assert.ok(Math.abs(x - face) > 20, `${who} ${on}: ${x}, face ${face}`);
    }
    assert.ok(said.length > 0, who);
  }
});
const hushed = (change: Partial<Moved>, hp = 0.5): boolean => {
  const { event } = blow(plain('lion'), 'bite', plain('dog'), change);
  return hushes({ ...event, after: { ...event.after, foe: { ...event.after.foe, hp } } });
};
check('the music makes room for a critical or a killing blow, and for no other', () => {
  assert.deepEqual([hushed({}), hushed({ critical: true }), hushed({}, 0), hushed({ result: 'dodged', critical: true })], [false, true, true, false]);
});

const width = (words: string, { size = 1 }: { readonly size?: number } = {}): number => words.length * 5 * size;
check('every word and number stays whole and well inside the picture, however near the edge it belongs', () => {
  const drawn: { readonly words: string; readonly from: number; readonly to: number }[] = [];
  const pen = { width, text: (words: string, x: number, _: number, __: string, look: { readonly size?: number } = {}): void => { drawn.push({ words, from: x - width(words, look) / 2, to: x + width(words, look) / 2 }); } };
  for (const by of ['you', 'foe'] as const) for (const x of [-400, 0, 400]) {
    paintLetters(pen, { kind: 'number', on: by, x: WORLD.middle + x, y: 100, life: 13, words: '148' }, 1);
    const { event, before } = blow(plain('elephant'), 'leg', plain('arcticfox'), { critical: true });
    const game = { ...hunting(), scene: { ...at(hunting(), 'fight'), fight: before } };
    for (const effect of appearing([], { playing: { game, events: [event], t: 0 }, landed: event, playback: { game, events: [], t: 0 }, game, dots: 3 })) paintLetters(pen, effect, 1);
  }
  assert.ok(drawn.some(({ words }) => words.toLowerCase() === 'critical!') && drawn.length > 6);
  for (const { words, from, to } of drawn) assert.ok(from >= FIELD.x + 8 && to <= FIELD.x + FIELD.w - 8, `${words}: ${from} to ${to}`);
});
check('a full charge creeps further back in every frame of its wind-up', () => {
  const { event } = blow(plain('bull'), 'special', plain('dog'), { full: true });
  const name = motionOf(plain('bull'), 'special');
  const back = [0, 1, 2, 3, 4, 5].map((t) => gathered(timingOf(event, name), name, t));
  assert.ok(back.every((now, i) => i === 0 || now > (back[i - 1] ?? 1)), back.join(' '));
});
