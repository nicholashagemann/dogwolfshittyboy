import assert from 'node:assert/strict';
import { born, purebred } from '../src/rules/creature.ts';
import { act } from '../src/rules/game.ts';
import { PARTS } from '../src/rules/moves.ts';
import type { Part } from '../src/rules/moves.ts';
import { chew, mealAfter, noiseOf, saysOf, startMeal } from '../src/ui/meal.ts';
import type { Meal } from '../src/ui/meal.ts';
import { at, check, finish, hunting } from './arena.ts';

// Just enough of a browser to see which pictures of the animal are put on the table.
const drawn: Uint8ClampedArray[] = [];
class Picture {
  readonly data: Uint8ClampedArray;
  constructor(data: Uint8ClampedArray) { this.data = data; }
}
const brush = {
  putImageData: ({ data }: Picture): void => { drawn.push(data); }, clearRect: (): void => undefined, drawImage: (): void => undefined, fillRect: (): void => undefined,
  getImageData: (_x: number, _y: number, w: number, h: number): Picture => new Picture(new Uint8ClampedArray(w * h * 4)),
};
Object.assign(globalThis, { ImageData: Picture, document: { createElement: () => ({ width: 0, height: 0, getContext: () => brush }) } });

const eating = (does: 'feast' | 'lick', mine: readonly Part[], theirs: readonly Part[] = []): Meal => {
  const scene = at(finish(hunting(1, 'dog')), 'spoils');
  const loser = scene.hunt.foes[scene.hunt.step];
  for (const part of mine) scene.self.parts[part] = 0;
  if (loser !== undefined) for (const part of [...PARTS, 'senses'] as const) loser.parts[part] = part !== 'senses' && theirs.includes(part) ? 0 : 1;
  const meal = startMeal(scene, does, 3);
  if (meal === null) throw new Error('nothing to eat');
  return meal;
};
const licking = (...lost: readonly Part[]): Meal => eating('lick', lost);
// Everything put on the table, one picture after another.
const served = (mine: readonly Part[], theirs: readonly Part[]): Uint8ClampedArray[] => {
  drawn.length = 0;
  eating('feast', mine, theirs);
  return [...drawn];
};
const differences = (a: Uint8ClampedArray = new Uint8ClampedArray(), b: Uint8ClampedArray = new Uint8ClampedArray()): number => a.reduce((sum, value, i) => sum + Number(value !== b[i]), 0);
const picture = (...lost: readonly Part[]): Uint8ClampedArray => {
  drawn.length = 0;
  licking(...lost);
  const [first] = drawn;
  if (first === undefined) throw new Error('nothing was drawn');
  return first;
};
const heard = (meal: Meal): string[] => watch(meal).flatMap(noiseOf).map(({ voice }) => voice);
const watch = (meal: Meal): Meal[] => {
  const seen = [meal];
  for (let now = chew(meal); now !== null && seen.length < 500; now = chew(now)) seen.push(now);
  return seen;
};

check('licking wounds is over in five seconds, and every lick is heard once', () => {
  const seen = watch(licking());
  assert.ok(seen.length > 24 && seen.length <= 60, `${seen.length} frames`);
  assert.deepEqual(heard(licking()), ['lick', 'lick', 'lick', 'lick']);
  assert.match(licking().alt, /licking its wounds$/);
});
check('it licks the wounds it has, not a whole animal', () => {
  const [hurt, whole] = [picture('tail'), picture()];
  const changed = hurt.reduce((sum, value, i) => sum + Number(value !== whole[i]), 0);
  assert.ok(changed > 400, `only ${changed} differences`);
});
check('at a feast both show their wounds: the one that eats, and what is left of the loser', () => {
  const [whole, hurt, torn] = [served([], []), served(['tail', 'legs'], []), served([], ['head'])];
  assert.ok(differences(whole.at(-1), hurt.at(-1)) > 400, 'the winner looks whole');
  assert.equal(differences(whole[0], hurt[0]), 0);
  assert.ok(differences(whole[0], torn[0]) > 400, 'the loser looks whole');
  assert.equal(differences(whole.at(-1), torn.at(-1)), 0);
});
check('every bite of the feast is heard, then one burp, and it shows the one that eats', () => {
  const meal = startMeal(licking().scene, 'feast', 3);
  assert.ok(meal !== null);
  assert.deepEqual(heard(meal), ['chew', 'chew', 'chew', 'chew', 'chew', 'burp']);
  assert.match(meal.alt, /eating$/);
});
check('a feast on an opossum is no feast: it bends down, the opossum jumps up with one sound and a few big words, and nothing is chewed', () => {
  const won = finish(hunting(1, 'dog'));
  const { hunt } = at(won, 'spoils');
  Object.assign(hunt.foes[hunt.step] ?? {}, { creature: born(purebred('opossum')) });
  const meal = mealAfter(won, act(won, { do: 'feast' }), { do: 'feast' }, 3);
  assert.ok(meal !== null);
  assert.deepEqual(heard(meal), ['dodge']);
  const seen = watch(meal);
  const said = seen.flatMap((each, i) => saysOf(each).map((effect) => [i, 'words' in effect ? effect.words : '']));
  assert.deepEqual(said, [[seen.findIndex((each) => noiseOf(each).length > 0), 'played dead']]);
  assert.ok(seen.length <= 60, `${seen.length} frames`);
  assert.doesNotMatch(meal.alt, /eating/);
});
check('any other feast is eaten, and says nothing', () => {
  const won = finish(hunting(1, 'dog'));
  Object.assign(at(won, 'spoils').hunt.foes[0] ?? {}, { creature: born(purebred('wolf')) });
  const meal = mealAfter(won, act(won, { do: 'feast' }), { do: 'feast' }, 3);
  assert.ok(meal !== null);
  assert.deepEqual(heard(meal), ['chew', 'chew', 'chew', 'chew', 'chew', 'burp']);
  assert.deepEqual(watch(meal).flatMap(saysOf), []);
  assert.equal(mealAfter(won, act(won, { do: 'stalk' }), { do: 'stalk' }, 3), null);
});
