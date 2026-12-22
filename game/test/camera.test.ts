import assert from 'node:assert/strict';
import { dotsFor } from '../src/ui/camera.ts';
import { check } from './arena.ts';

check('the game fills the window, in whole steps when that wastes little', () => {
  assert.equal(dotsFor(1440, 810), 3);
  assert.equal(dotsFor(1500, 850), 3);
  assert.equal(dotsFor(900, 560), 1.875);
  for (const [w, h] of [[400, 300], [700, 900], [1000, 500], [1919, 1079], [2880, 1700]] as const) {
    const dots = dotsFor(w, h);
    assert.ok(dots * 480 <= w && dots * 270 <= h && (dots * 480 >= w * 0.88 || dots * 270 >= h * 0.88), `${w}x${h}: ${dots}`);
  }
});
