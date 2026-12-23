import assert from 'node:assert/strict';
import { INK } from '../src/ui/brush.ts';
import { Pen } from '../src/ui/pen.ts';
import { MOVES, paintPill } from '../src/ui/pill.ts';
import { check } from './arena.ts';

// A canvas that remembers its lines and says what colour a point got in the end.
type Spot = readonly [x: number, y: number];
type Fill = { readonly colour: string; readonly lines: readonly (readonly [Spot, Spot])[] };
const canvas = () => {
  const fills: Fill[] = [];
  let lines: (readonly [Spot, Spot])[] = [];
  let start: Spot | null = null;
  let last: Spot | null = null;
  const go = (to: Spot): void => {
    if (last !== null) lines.push([last, to]);
    start ??= to;
    last = to;
  };
  const context = {
    fillStyle: '', save: () => {}, restore: () => {}, clip: () => {}, setTransform: () => {},
    beginPath: () => { lines = []; start = null; last = null; },
    moveTo: (x: number, y: number) => { start = [x, y]; last = start; },
    lineTo: (x: number, y: number) => { go([x, y]); },
    closePath: () => { if (start !== null) go(start); },
    fill: () => { fills.push({ colour: context.fillStyle, lines }); },
  };
  const covers = ({ lines: around }: Fill, [x, y]: Spot): boolean =>
    around.filter(([[ax, ay], [bx, by]]) => (ay > y) !== (by > y) && x < ax + ((y - ay) / (by - ay)) * (bx - ax)).length % 2 === 1;
  const under = (spot: Spot): string[] => fills.filter((fill) => covers(fill, spot)).map(({ colour }) => colour);
  return { context, under, at: (spot: Spot): string => under(spot).at(-1) ?? 'nothing' };
};
const penOn = ({ context }: ReturnType<typeof canvas>): Pen => {
  Object.assign(globalThis, { document: { createElement: () => ({ width: 0, height: 0, style: {}, getContext: () => context }) } });
  return new Pen(document.createElement('canvas'), 480, 270);
};
const ALONG = [12.25, 25.25, 40.25, 55.25, 68.25];

check('a ring is as thick on every side, from one end to the other', () => {
  const paper = canvas();
  penOn(paper).ring([0, 0, 80, 18], 'gold', 9, 3);
  for (const x of ALONG) assert.deepEqual([0.25, 2.75, 3.25, 14.75, 15.25, 17.75].map((y) => paper.at([x, y])), ['gold', 'gold', 'nothing', 'nothing', 'gold', 'gold'], `at ${x}`);
});
check('the dark line of a button stays inside its box, so buttons in a row stay apart', () => {
  const paper = canvas();
  paintPill(penOn(paper), [0, 0, 80, 20], MOVES.bite, 'none');
  for (const x of ALONG) {
    assert.deepEqual([paper.at([x, -0.25]), paper.at([x, 20.25])], ['nothing', 'nothing'], `at ${x}`);
    assert.deepEqual([paper.at([x, 0.25]), paper.at([x, 19.75])], [INK, INK], `at ${x}`);
  }
  assert.deepEqual([-0.25, 0.25, 79.75, 80.25].map((x) => paper.at([x, 9.25])), ['nothing', INK, INK, 'nothing']);
});
const styleAfter = (fit: (pen: Pen) => void): object => {
  const style = {};
  Object.assign(globalThis, { document: { createElement: () => ({ width: 0, height: 0, style, getContext: () => canvas().context }) } });
  fit(new Pen(document.createElement('canvas'), 104, 50));
  return style;
};
check('only the pen for the whole window sizes its canvas on the page; a sign keeps the size its style gives it', () => {
  assert.deepEqual(styleAfter((pen) => { pen.fit(4); }), {});
  assert.deepEqual(Object.keys(styleAfter((pen) => { pen.cover(4, { x: 1, y: 1 }); })), ['left', 'top', 'width', 'height']);
});
check('a button you point at has a white line right inside its dark one', () => {
  const paper = canvas();
  paintPill(penOn(paper), [0, 0, 80, 20], MOVES.bite, 'over');
  assert.deepEqual([0.25, 1.25].map((y) => paper.at([40.25, y])), [INK, 'rgba(255,255,255,.07)']);
  assert.ok(paper.under([40.25, 1.25]).includes('#ffffff'));
});
