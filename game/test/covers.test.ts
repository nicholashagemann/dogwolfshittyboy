import assert from 'node:assert/strict';
import { born, purebred } from '../src/rules/creature.ts';
import { fighter } from '../src/rules/fight.ts';
import { newGame } from '../src/rules/game.ts';
import { COVER_IDS, drawCover } from '../src/ui/covers.ts';
import type { CoverId } from '../src/ui/covers.ts';
import { depthAt, homeSkin } from '../src/ui/homes.ts';
import { UNDECIDED } from '../src/ui/page.ts';
import type { Showing } from '../src/ui/page.ts';
import { pageFor } from '../src/ui/pages.ts';
import type { Widget } from '../src/ui/widgets.ts';
import { check, hunting } from './arena.ts';

// The pictures on the buttons.
const SHOWING: Showing = { tick: 0, dots: 3, doing: null, flash: null, caption: '', calm: true };
const paintedBy = (id: CoverId, w: number, h: number): string[] => {
  const pixels = Array.from({ length: w * h }, () => '');
  drawCover(id, [w, h], (left, top, wide, high, colour) => {
    assert.match(colour, /^#[\da-f]{6}$/, `${id} paints with ${colour}`);
    for (let y = Math.max(0, Math.round(top)); y < Math.min(h, Math.round(top + high)); y++) for (let x = Math.max(0, Math.round(left)); x < Math.min(w, Math.round(left + wide)); x++) pixels[y * w + x] = colour;
  });
  return pixels;
};
const lightOf = (colour: string): number => [0.3, 0.59, 0.11].reduce((sum, part, i) => sum + part * Number.parseInt(colour.slice(1 + i * 2, 3 + i * 2), 16), 0);

check('every picture fills its button, tall or short, and shows something', () => {
  for (const id of COVER_IDS) {
    for (const h of [35, 40]) {
      const pixels = paintedBy(id, 93, h);
      assert.ok(pixels.every((colour) => colour !== ''), `${id} leaves holes at ${h}`);
      if (id !== 'guard') assert.ok(new Set(pixels).size >= 4, `${id} is nearly empty at ${h}`);
    }
  }
});
check('the guard stays calm: two shades of blue that are close together', () => {
  const lights = [...new Set(paintedBy('guard', 93, 40))].map(lightOf);
  assert.equal(lights.length, 2);
  assert.ok(Math.abs((lights[0] ?? 0) - (lights[1] ?? 0)) < 24, lights.join(' and '));
});
check('the stone goes around the edge of the button and never behind its name', () => {
  assert.ok(depthAt(0, 0, [80, 19]) < -1, 'stone outside the round corner');
  for (let x = 12; x < 68; x++) for (let y = 4; y < 15; y++) assert.ok(depthAt(x, y, [80, 19]) >= 2.7, `stone at ${x}, ${y}`);
  assert.notDeepEqual(homeSkin({ home: 'farm', extinct: false }), homeSkin({ home: 'woods', extinct: false }));
});
check('fleeing shows your own animal, and the first page shows what each button is for', () => {
  const flee = (id: 'cat' | 'horse'): Widget | undefined => {
    const game = hunting(1, id);
    return pageFor(game, UNDECIDED, SHOWING).widgets.find((widget) => widget.kind === 'chip' && widget.title === 'flee');
  };
  for (const id of ['cat', 'horse'] as const) {
    const widget = flee(id);
    assert.ok(widget?.kind === 'chip' && widget.cover !== null && typeof widget.cover !== 'string');
    assert.equal(widget.cover.leaving.creature.genome.tail, fighter(born(purebred(id)), 'player').creature.genome.tail);
  }
  const covers = pageFor(newGame(1), UNDECIDED, SHOWING).widgets.flatMap((widget) => (widget.kind === 'card' && widget.cover !== null ? [widget.cover] : []));
  assert.deepEqual(covers, ['begin', 'union', 'brags']);
});
