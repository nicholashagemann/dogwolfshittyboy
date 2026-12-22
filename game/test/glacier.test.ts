import assert from 'node:assert/strict';
import { airOf, glacierOf, paintPlace } from '../src/places/places.ts';
import { WORLD } from '../src/places/plot.ts';
import { AREA_IDS, area, STARTERS } from '../src/rules/species.ts';
import { check } from './arena.ts';

// Where the extinct wake up.
const EXTINCT = AREA_IDS.map((id) => area(id).boss);
check('every extinct animal wakes up in a glacier, two in each, and nobody else does', () => {
  const homes = EXTINCT.map(glacierOf);
  assert.ok(!homes.includes(null));
  assert.deepEqual([...new Set(homes)].map((home) => homes.filter((each) => each === home).length), [2, 2, 2]);
  assert.ok(STARTERS.every((id) => glacierOf(id) === null));
});
const at = (pixels: Uint8ClampedArray, x: number, y: number): string => pixels.slice((y * WORLD.w + x - WORLD.left) * 4, (y * WORLD.w + x - WORLD.left) * 4 + 3).join();
check('the three glaciers show others in the ice, and the way out stays open', () => {
  const walls = ([1, 2, 3] as const).map((n) => paintPlace(`glacier ${n}`).pixels);
  const differs = (from: number, to: number): boolean => Array.from({ length: to - from }, (_, i) => new Set(walls.map((pixels) => at(pixels, from + i, 270))).size > 1).includes(true);
  assert.deepEqual([differs(60, 220), differs(270, 370), differs(420, 600)], [true, false, true]);
  assert.notEqual(airOf('glacier 1'), null);
});
