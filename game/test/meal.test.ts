import assert from 'node:assert/strict';
import type { Part } from '../src/rules/moves.ts';
import { chew, noiseOf, startMeal } from '../src/ui/meal.ts';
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

const licking = (...lost: readonly Part[]): Meal => {
  const scene = at(finish(hunting(1, 'dog')), 'spoils');
  for (const part of lost) scene.self.parts[part] = 0;
  const meal = startMeal(scene, 'lick', 3);
  if (meal === null) throw new Error('nothing to lick');
  return meal;
};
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
check('every bite of the feast is heard, and it shows the one that eats', () => {
  const meal = startMeal(licking().scene, 'feast', 3);
  assert.ok(meal !== null);
  assert.deepEqual(heard(meal), ['chew', 'chew', 'chew', 'chew', 'chew']);
  assert.match(meal.alt, /eating$/);
});
