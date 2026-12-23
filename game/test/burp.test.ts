import assert from 'node:assert/strict';
import { FEAST } from '../src/art/animal.ts';
import { RULES } from '../src/rules/balance.ts';
import { born, purebred } from '../src/rules/creature.ts';
import { act } from '../src/rules/game.ts';
import type { Game } from '../src/rules/game.ts';
import type { SpeciesId } from '../src/rules/species.ts';
import { WORLD } from '../src/places/plot.ts';
import { FIELD, toScreen } from '../src/ui/camera.ts';
import { burpedUp, chew, mealAfter, noiseOf } from '../src/ui/meal.ts';
import type { Meal } from '../src/ui/meal.ts';
import { at, check, finish, hunting } from './arena.ts';

// A canvas that really holds its pixels, as far as a feast needs one. Like a browser it gives a colour back as #rrggbb.
const hex = (colour: string): string => (colour.startsWith('rgb') ? `#${(colour.match(/\d+/g) ?? []).map((part) => Number(part).toString(16).padStart(2, '0')).join('')}` : colour);
class Picture {
  readonly data: Uint8ClampedArray;
  readonly width: number;
  readonly height: number;
  constructor(data: Uint8ClampedArray, width: number, height: number) { [this.data, this.width, this.height] = [data, width, height]; }
}
class Sheet {
  width = 0;
  height = 0;
  private colour = '';
  pixels = new Uint8ClampedArray();
  getContext(): this {
    if (this.pixels.length !== this.width * this.height * 4) this.pixels = new Uint8ClampedArray(this.width * this.height * 4);
    return this;
  }
  get fillStyle(): string { return this.colour; }
  set fillStyle(colour: string) { this.colour = hex(colour); }
  clearRect(): void { this.pixels.fill(0); }
  putImageData({ data }: Picture): void { this.pixels.set(data); }
  getImageData(): Picture { return new Picture(this.pixels, this.width, this.height); }
  private dot(x: number, y: number, colour: ArrayLike<number>): void {
    if (x >= 0 && x < this.width && y >= 0 && y < this.height) this.pixels.set(colour, (y * this.width + x) * 4);
  }
  drawImage({ pixels, width }: Sheet, left: number, top: number): void {
    for (let i = 0; i < pixels.length; i += 4) if (pixels[i + 3] !== 0) this.dot(left + ((i / 4) % width), top + Math.floor(i / 4 / width), pixels.subarray(i, i + 4));
  }
  fillRect(x: number, y: number, w: number, h: number): void {
    const colour = [...[1, 3, 5].map((from) => Number.parseInt(this.colour.slice(from, from + 2), 16)), 255];
    for (let i = 0; i < w * h; i++) this.dot(x + (i % w), y + Math.floor(i / w), colour);
  }
}
Object.assign(globalThis, { ImageData: Picture, document: { createElement: () => new Sheet() } });

const DNA = 9; // what it had before
type Dinner = { readonly meal: Meal; readonly before: Game; readonly after: Game; readonly gained: number };
const feastOf = (id: SpeciesId, does: 'feast' | 'lick' = 'feast', eaten: SpeciesId = 'wolf'): Dinner => {
  const before = finish(hunting(1, 'dog'));
  const { run, self, hunt } = at(before, 'spoils');
  run.dna = DNA;
  Object.assign(self, { creature: born(purebred(id)), hp: 0.5 });
  Object.assign(hunt.foes[hunt.step] ?? {}, { creature: born(purebred(eaten)) });
  const after = act(before, { do: does });
  const meal = mealAfter(before, after, { do: does }, 3);
  if (meal === null || !('run' in after.scene)) throw new Error('nothing to eat');
  return { meal, before, after, gained: after.scene.run.dna - DNA };
};
const watch = (meal: Meal): Meal[] => {
  const seen = [meal];
  for (let now = chew(meal); now !== null; now = chew(now)) seen.push(now);
  return seen;
};
const burpsIn = (meal: Meal): number[] => watch(meal).filter((each) => noiseOf(each).some(({ voice }) => voice === 'burp')).map(({ frame }) => frame);
const show = ({ play, table }: Meal, frame: number): ImageData => {
  const context = table.getContext('2d');
  if (context === null) throw new Error('no table');
  play(context, frame);
  return context.getImageData(0, 0, table.width, table.height);
};
type Colour = readonly [number, number, number];
const [YELLOW, BLUE, GREEN]: readonly [Colour, Colour, Colour] = [[255, 201, 77], [95, 224, 224], [190, 226, 120]];
type Place = readonly [x: number, y: number];
const isAt = ({ data, width }: ImageData, [x, y]: Place, colour: Colour): boolean => colour.every((value, k) => data[(y * width + x) * 4 + k] === value);
const placesOf = (image: ImageData, colour: Colour): Place[] =>
  Array.from({ length: image.width * image.height }, (_, i): Place => [i % image.width, Math.floor(i / image.width)]).filter((place) => isAt(image, place, colour));
const spotIn = ({ play, table }: Meal, frame: number): Place | null => {
  const context = table.getContext('2d');
  if (context === null) throw new Error('no table');
  return play(context, frame) ?? null;
};
const risen = (meal: Meal, frame: number): Place => {
  const spot = spotIn(meal, frame);
  assert.ok(spot !== null, `no DNA at ${frame}`);
  return spot;
};
// The last sign, read back from the picture square by square.
const digitIn = (meal: Meal, frame: number): string[] => {
  const [[middle, top], image] = [risen(meal, frame), show(meal, frame)];
  return [0, 1, 2, 3, 4].map((down) => [0, 1, 2].map((across) => (isAt(image, [middle - 14 + across * 2, top + 4 + down * 2], YELLOW) ? '#' : '.')).join(''));
};

check('the number beside the DNA is what was gained: 3, and 4 for a goat', () => {
  assert.equal(RULES.feast, 3);
  const [dog, goat] = [feastOf('dog'), feastOf('goat')];
  assert.deepEqual([dog.gained, goat.gained], [3, 4]);
  for (const frame of [78, 85, 91]) {
    assert.deepEqual(digitIn(dog.meal, frame), ['###', '..#', '.##', '..#', '###'], `dog, frame ${frame}`);
    assert.deepEqual(digitIn(goat.meal, frame), ['#.#', '#.#', '###', '..#', '..#'], `goat, frame ${frame}`);
  }
});
check('it burps once, after the last bite, when the green puff comes out', () => {
  const { meal } = feastOf('dog');
  const puffs = watch(meal).map(({ frame }) => frame).filter((frame) => frame > 60 && placesOf(show(meal, frame), GREEN).length > 0);
  const [first] = puffs;
  assert.ok(first !== undefined && first > Math.max(...meal.lands) && puffs.length > 3);
  assert.deepEqual(burpsIn(meal), [first]);
});
check('the DNA is over the burp and the number to its left, both in the same colours', () => {
  for (const id of ['cat', 'dog', 'giraffe', 'mammoth', 'irishelk'] as const) {
    const { meal } = feastOf(id);
    for (const frame of [82, 84, 86]) {
      const [[middle, top], image] = [risen(meal, frame), show(meal, frame)];
      const puff = placesOf(image, GREEN);
      const [left, right] = [Math.min(...puff.map(([x]) => x)), Math.max(...puff.map(([x]) => x))];
      assert.ok(top + 18 < Math.min(...puff.map(([, y]) => y)), `${id}, ${frame}: lower than the top of the burp`);
      assert.ok(Math.abs(middle - (left + right) / 2) < 9, `${id}, ${frame}: at ${middle}, and the burp goes from ${left} to ${right}`);
      for (const [colour, from] of [[BLUE, -22], [YELLOW, -14]] as const) {
        const there = placesOf(image, colour).filter(([x, y]) => y >= top && y < top + 18 && x >= middle - 24 && x < middle - 7).map(([x]) => x - middle);
        assert.deepEqual([Math.min(...there), Math.max(...there)], [from, from + 5], `${id}, ${frame}`);
      }
    }
  }
});
check('a feast takes as long as it always did, and the number is there for more than a second', () => {
  const { meal } = feastOf('dog');
  assert.equal(meal.frames, FEAST.frames);
  assert.ok(watch(meal).filter(({ frame }) => spotIn(meal, frame) !== null).length > 12);
});
check('licking wounds and being tricked bring no burp and no DNA', () => {
  for (const { meal, gained } of [feastOf('dog', 'lick'), feastOf('dog', 'feast', 'opossum')]) {
    assert.deepEqual([gained, burpsIn(meal), meal.gain, watch(meal).some((each) => burpedUp(each) !== 0)], [0, [], null, false]);
  }
});
check('what a counter has to add to the DNA from before the meal: nothing until the number shows, then all of it', () => {
  const { meal, before, after, gained } = feastOf('goat');
  for (const each of watch(meal)) assert.equal(burpedUp(each), spotIn(meal, each.frame) === null ? 0 : gained, `frame ${each.frame}`);
  assert.equal(meal.scene.run.dna, DNA);
  assert.deepEqual([at(before, 'spoils').run.dna, 'run' in after.scene ? after.scene.run.dna : 0], [DNA, DNA + gained]); // skipping only closes the meal: the game is already past it
  assert.equal(burpedUp(null), 0);
});

check('DNA and number are inside the picture until the end, for small ones, giants, long necks and antlers', () => {
  for (const [id, eaten] of [['cat', 'wolf'], ['hare', 'elephant'], ['goat', 'wolf'], ['giraffe', 'wolf'], ['giraffe', 'mammoth'], ['mammoth', 'wolf'], ['elephant', 'hare'], ['irishelk', 'wolf'], ['moose', 'wolf'], ['megatherium', 'wolf']] as const) {
    const { meal } = feastOf(id, 'feast', eaten);
    const { width, height } = meal.table;
    for (let frame = 78; frame < meal.frames; frame++) {
      const [middle, top] = risen(meal, frame);
      const [left, high] = toScreen([WORLD.middle - width / 2 + middle - 24, WORLD.floor + 14 - height + top], meal.zoom);
      const [right] = toScreen([WORLD.middle - width / 2 + middle + 8, 0], meal.zoom);
      assert.ok(top >= 0 && high >= 15 && left >= FIELD.x && right <= FIELD.x + FIELD.w, `${id} on ${eaten}, frame ${frame}: ${left} to ${right}, top at ${high}`);
    }
  }
});
