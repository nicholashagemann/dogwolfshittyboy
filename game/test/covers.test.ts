import assert from 'node:assert/strict';
import { born, purebred } from '../src/rules/creature.ts';
import { fighter } from '../src/rules/fight.ts';
import { newGame } from '../src/rules/game.ts';
import { COVER_IDS } from '../src/ui/covers.ts';
import { drawPicture, mix, sizeOf } from '../src/ui/dots.ts';
import type { PictureId } from '../src/ui/dots.ts';
import { depthAt, homeSkin } from '../src/ui/homes.ts';
import { markFor } from '../src/ui/marks.ts';
import { UNDECIDED } from '../src/ui/page.ts';
import type { Showing } from '../src/ui/page.ts';
import { pageFor } from '../src/ui/pages.ts';
import { MOVES } from '../src/ui/pill.ts';
import type { Widget } from '../src/ui/widgets.ts';
import { PLACES } from '../src/ui/scenery.ts';
import { check, hunting } from './arena.ts';

// The pictures on the buttons.
const SHOWING: Showing = { tick: 0, dots: 3, doing: null, flash: null, caption: '', calm: true };
const paintedBy = (id: PictureId): string[] => {
  const [w, h] = sizeOf(id);
  const pixels = Array.from({ length: w * h }, () => '');
  drawPicture(id, (left, top, wide, colour) => {
    assert.match(colour, /^#[\da-f]{6}$/, `${id} paints with ${colour}`);
    assert.ok(left >= 0 && left + wide <= w && top < h, `${id} paints outside itself`);
    pixels.fill(colour, top * w + left, top * w + left + wide);
  });
  return pixels;
};
const lightOf = (colour: string): number => [0.3, 0.59, 0.11].reduce((sum, part, i) => sum + part * Number.parseInt(colour.slice(1 + i * 2, 3 + i * 2), 16), 0);

check('every picture fills its button and shows something', () => {
  for (const id of [...COVER_IDS, ...PLACES]) {
    const pixels = paintedBy(id);
    assert.ok(pixels.every((colour) => colour !== ''), `${id} leaves holes`);
    assert.ok(new Set(pixels).size >= 3, `${id} is nearly empty`);
    if (id !== 'heal') assert.deepEqual(sizeOf(id), [186, 68], `${id} is another size than its button`);
  }
});
check('every attack leaves a mark of its own at the right of its card, and none behind its name', () => {
  const marks = [...['swipe', 'buck', 'hook'].map((title) => markFor('leg', title)), ...(['bite', 'body', 'call', 'special', 'guard'] as const).map((move) => markFor(move, move))];
  assert.equal(new Set(marks).size, 8);
  for (const id of new Set(marks)) {
    const pixels = paintedBy(id);
    const [w] = sizeOf(id);
    const at = (from: number, to: number): number => pixels.filter((colour, i) => colour !== '' && i % w >= from && i % w < to).length;
    assert.deepEqual(sizeOf(id), [186, 78], `${id} would leave streaks on a tall card`);
    assert.equal(at(0, 58), 0, `${id} runs under the sign and the name`);
    assert.ok(at(118, 186) > 600, `${id} hardly shows`);
  }
  assert.deepEqual(['swipe', 'buck', 'quake', 'hook'].map((title) => markFor('leg', title)), ['mark claw', 'mark kick', 'mark stomp', 'mark punch']);
});
check('the mark stays quiet enough to read white words on', () => {
  for (const { face, ledge } of Object.values(MOVES)) assert.ok(lightOf(mix(face, ledge, 0.75)) < lightOf(face), `${face} gets lighter`);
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
  assert.deepEqual(covers, ['begin', 'union', 'brags', 'record', 'howto']);
});
