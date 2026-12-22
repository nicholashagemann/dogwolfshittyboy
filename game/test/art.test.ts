import assert from 'node:assert/strict';
import { LOOKS } from '../../prototype5/looks.js';
import { MUTANTS } from '../../prototype5/mutations.js';
import { unique as drawnUnique } from '../../prototype5/unique.js';
import { draw, geneOf, isDrawn, reachOf } from '../src/art/animal.ts';
import { WORLD } from '../src/places/plot.ts';
import { PLACE_IDS, paintPlace } from '../src/places/places.ts';
import { born, growthOf, purebred } from '../src/rules/creature.ts';
import type { Creature } from '../src/rules/creature.ts';
import { fighter } from '../src/rules/fight.ts';
import { MUTATION_IDS, PARTS } from '../src/rules/moves.ts';
import { secret, SECRET_IDS } from '../src/rules/secrets.ts';
import { area, AREA_IDS, STARTERS } from '../src/rules/species.ts';
import type { SpeciesId } from '../src/rules/species.ts';
import { unique, UNIQUE_IDS } from '../src/rules/uniques.ts';
import { FIELD, pivot, standAlone, standFor, toScreen, zoomFor } from '../src/ui/camera.ts';
import { aimBoxes } from '../src/ui/duel.ts';
import { check } from './arena.ts';

const EVERYONE: readonly SpeciesId[] = [...STARTERS, ...AREA_IDS.flatMap((id) => area(id).prey.concat(area(id).boss))];
const pure = (id: SpeciesId): Creature => born(purebred(id));
const facing = (you: Creature, foe: Creature) => standFor({ you: fighter(you, 'player'), foe: fighter(foe, 'prey') });
const differs = (a: Parameters<typeof geneOf>, b: Parameters<typeof geneOf>): boolean => !Buffer.from(draw(geneOf(...a))).equals(Buffer.from(draw(geneOf(...b))));

check('every species, mutation and special in the rules has been drawn', () => {
  assert.deepEqual(EVERYONE.filter((id) => !isDrawn(id)), []);
  assert.deepEqual(MUTATION_IDS.filter((id) => MUTANTS[id] === undefined), []);
  assert.deepEqual(SECRET_IDS.filter((id) => LOOKS[id] === undefined), []);
});
check('every mutation, special and broken part can be seen on the animal', () => {
  const dog = pure('dog');
  for (const id of MUTATION_IDS) assert.ok(differs([dog], [{ ...dog, mutations: [id] }]), id);
  for (const part of PARTS) if (part !== 'body') assert.ok(differs([dog], [dog, [part]]), part);
  for (const id of SECRET_IDS) {
    const [a, b] = secret(id).pair;
    const made = born({ ...purebred(a), body: b, legs: b });
    assert.equal(made.secret, id);
    assert.ok(differs([{ ...made, secret: null }], [made]), id);
  }
});
check('every mutation has exactly one unique look, drawn on the animals the rules say', () => {
  assert.deepEqual(UNIQUE_IDS.map((id) => unique(id).mutation).toSorted(), MUTATION_IDS.toSorted());
  for (const id of UNIQUE_IDS.filter((each) => each !== 'spikes')) for (const animal of EVERYONE)
    assert.equal(drawnUnique(geneOf(pure(animal)), unique(id).mutation) !== undefined, unique(id).animals.includes(animal), `${id} on ${animal}`);
  const quills = pure('porcupine'); // it has no spines to grow, so its own quills get longer
  assert.ok(reachOf(geneOf({ ...quills, mutations: ['spines'] })).top > reachOf(geneOf(quills)).top + 12);
});
check('every place is painted edge to edge', () => {
  for (const id of PLACE_IDS) assert.ok(paintPlace(id).pixels.every((value, i) => i % 4 !== 3 || value === 255), id);
});
check('any two animals fit on the screen, heads below the name plates, and never overlap', () => {
  for (const mine of EVERYONE) for (const theirs of EVERYONE) for (const dots of [1, 2, 3, 6]) {
    const stand = facing(pure(mine), pure(theirs));
    const zoom = zoomFor(stand, dots);
    const { you, foe } = stand;
    const [left, right] = [toScreen([you.x - you.reach.back, 0], zoom)[0], toScreen([foe.x + foe.reach.back, 0], zoom)[0]];
    assert.ok(left >= FIELD.x && right <= FIELD.x + FIELD.w, `${mine} against ${theirs} at ${dots}`);
    const [turnedLeft, turnedRight] = [you.x + pivot(you.reach, 1) - you.reach.front, foe.x - pivot(foe.reach, 1) + foe.reach.front];
    assert.ok(toScreen([turnedLeft, 0], zoom)[0] >= FIELD.x && toScreen([turnedRight, 0], zoom)[0] <= FIELD.x + FIELD.w, `${mine} or ${theirs} turns off the screen`);
    assert.ok(Math.max(you.reach.top, foe.reach.top) / zoom <= FIELD.floor - 50, `${mine} against ${theirs} is too tall at ${dots}`);
    assert.ok(you.x + you.reach.front < foe.x - foe.reach.front, `${mine} touches ${theirs}`);
  }
});
check('each part of the enemy has a button of its own, on the screen and over that part, even when it turns around', () => {
  for (const id of EVERYONE) for (const turned of [false, true]) {
    const stand = facing(pure('dog'), pure(id));
    const zoom = zoomFor(stand, 3);
    const boxes = aimBoxes(stand, zoom, turned);
    assert.equal(new Set(PARTS.map((part) => boxes[part].join(' '))).size, 4, id);
    for (const part of PARTS) {
      const [x, y, w, h] = boxes[part];
      const [along, up] = stand.foe.reach.spots[part];
      const [cx, cy] = toScreen([stand.foe.x + (turned ? along - pivot(stand.foe.reach, 1) : -along), WORLD.floor - up], zoom);
      assert.ok(x >= FIELD.x && x + w <= FIELD.x + FIELD.w, `${id} ${part} is off the screen`);
      assert.ok(cx >= x - 1 && cx <= x + w + 1 && cy >= y - 1 && cy <= y + h + 1, `${id} ${part} is somewhere else`);
    }
  }
});
const hog = (meals: number): Creature => ({ ...born({ ...purebred('pig'), body: 'polarbear', legs: 'polarbear' }), meals });
check('hogzilla grows with every meal, keeps its place on the left, and ends as mostly legs', () => {
  assert.equal(growthOf({ ...pure('pig'), meals: 9 }), 1);
  const sizes = [0, 1, 5, 20, 40].map((meals) => growthOf(hog(meals)));
  assert.deepEqual(sizes, sizes.toSorted((a, b) => a - b));
  assert.equal(new Set(sizes).size, 5);
  for (const meals of [0, 1, 5, 20, 40]) {
    const { you, foe } = facing(hog(meals), pure('wolf'));
    assert.equal(foe.x, facing(hog(0), pure('wolf')).foe.x);
    assert.ok(you.x < foe.x, `${meals} meals`);
  }
  const huge = facing(hog(40), pure('wolf')).you;
  assert.ok(huge.reach.spots.head[1] * huge.growth > FIELD.floor, 'its head is still on the screen');
});
check('the camera never pulls back for a well-fed hogzilla, in a fight or alone', () => {
  for (const dots of [1, 2, 3, 6]) for (const meals of [1, 5, 20, 40]) {
    assert.equal(zoomFor(facing(hog(meals), pure('wolf')), dots), zoomFor(facing(hog(0), pure('wolf')), dots), `${meals} meals, fighting`);
    const [fed, hungry] = [standAlone(hog(meals), [292, 478], dots), standAlone(hog(0), [292, 478], dots)];
    assert.equal(fed.zoom, hungry.zoom, `${meals} meals, alone`);
    assert.ok(fed.growth > hungry.growth);
  }
});
