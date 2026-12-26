import assert from 'node:assert/strict';
import { statOf } from '../src/rules/creature.ts';
import { PARTS } from '../src/rules/moves.ts';
import { newGame } from '../src/rules/game.ts';
import type { Game } from '../src/rules/game.ts';
import { AREA_IDS, area, STARTERS } from '../src/rules/species.ts';
import { CREAM, GOLD, INK } from '../src/ui/brush.ts';
import { rgbOf, sizeOf } from '../src/ui/dots.ts';
import { UNDECIDED } from '../src/ui/page.ts';
import type { Choice, Showing } from '../src/ui/page.ts';
import { pageFor } from '../src/ui/pages.ts';
import { homeSkin } from '../src/ui/homes.ts';
import { KINS, PICKED, STONE } from '../src/ui/pill.ts';
import { LOOKS, PARTS_AS } from '../src/ui/plain.ts';
import { recordPage } from '../src/ui/record.ts';
import { NO_RECORDS } from '../src/ui/records.ts';
import { paint } from '../src/ui/widgets.ts';
import type { Of, Widget } from '../src/ui/widgets.ts';
import { at, check, hunting } from './arena.ts';
import { recorder } from './recorder.ts';
import type { Recorder } from './recorder.ts';

// The small buttons that have a look of their own, the labels that are no buttons, and the grey of whatever cannot be pressed.
const STILL: Showing = { tick: 0, dots: 3, doing: null, flash: null, caption: '', calm: true };
type Button = Of<'card'> | Of<'chip'>;
const buttonsOn = (game: Game, choice: Partial<Choice> = {}): Button[] => pageFor(game, { ...UNDECIDED, ...choice }, STILL).widgets.filter((widget): widget is Button => widget.kind === 'card' || widget.kind === 'chip');
const chipsOf = (buttons: readonly Widget[], kin: Of<'chip'>['kin']): Of<'chip'>[] => buttons.flatMap((widget) => (widget.kind === 'chip' && widget.kin === kin ? [widget] : []));
const painted = (widget: Widget): Recorder => {
  const pen = recorder();
  paint(pen, widget);
  return pen;
};
const lab = (mixing: boolean, found: Game['found'] = []): Game => ({ ...newGame(1), mixing, found, scene: { at: 'lab', parents: [...STARTERS, ...AREA_IDS.flatMap((id) => area(id).prey)] } });
// Its head is broken and yours cannot aim, and no focus is left.
const blinded = (blind: number): Game => {
  const game = hunting(1, 'dog');
  const { you, foe } = at(game, 'fight').fight;
  Object.assign(foe.parts, { head: 0 });
  Object.assign(you.status, { blind });
  Object.assign(you, { focus: 0 });
  return game;
};

check('the picture of a small button is as wide and as high as the button, so nothing repeats or is cut off', () => {
  const sheet = buttonsOn(newGame(1), { desk: 'howto', sheet: 1 });
  const all = [...buttonsOn(lab(true), { lab: true, pod: 0 }), ...sheet, ...buttonsOn(lab(true), { desk: 'lab howto', sheet: 0 }), ...buttonsOn(hunting(1, 'dog'))];
  for (const [kin, { art }] of Object.entries(LOOKS)) {
    const found = all.filter((widget) => widget.kind === 'chip' && widget.kin === kin);
    assert.ok(found.length > 0, `nothing on any page is ${kin}`);
    for (const { box: [, , w, h] } of found) assert.deepEqual(sizeOf(art), [w * 2, (h - 2) * 2], kin);
  }
});
check('an arrow is a picture and writes no words, and every other button says what it does', () => {
  const arrows = [...buttonsOn(lab(true), { lab: true, pod: 0 }), ...buttonsOn(newGame(1), { desk: 'howto', sheet: 1 })].filter(({ title }) => title === '<' || title === '>');
  assert.deepEqual(arrows.map((widget) => widget.kind === 'chip' && widget.kin), ['leaf back', 'leaf on', 'leaf back', 'leaf on']);
  for (const arrow of arrows) assert.deepEqual([painted(arrow).said, painted(arrow).laid.length], [[], 1], arrow.label);
  const [done] = chipsOf(buttonsOn(newGame(1), { desk: 'howto', sheet: 4 }), 'done');
  const [focus] = chipsOf(buttonsOn(hunting(1, 'dog')), 'focus');
  assert.ok(done && focus);
  assert.deepEqual([done, focus].map((widget) => painted(widget).said.map(({ words }) => words)), [['done'], ['focus']]);
});
const luminance = (colour: string): number => {
  const [r = 0, g = 0, b = 0] = rgbOf(colour).map((value) => (value <= 10 ? value / 3294.6 : ((value / 255 + 0.055) / 1.055) ** 2.4));
  return r * 0.2126 + g * 0.7152 + b * 0.0722;
};
check('a label cannot be pressed, looks like the health plate and not like a button, and can be read', () => {
  const { widgets } = recordPage({ ...NO_RECORDS, lives: 7 }, STILL);
  const labels = chipsOf(widgets, 'label');
  assert.equal(labels.length, 3);
  for (const label of labels) {
    const { boxes, said } = painted(label);
    assert.deepEqual([label.press, boxes, said.map(({ words }) => words)], [null, [INK, CREAM], [label.title, label.note]]);
    for (const { colour } of said) assert.ok((luminance(CREAM) + 0.05) / (luminance(colour) + 0.05) >= 4.5, `${colour} on cream`);
  }
});
const inLab = (mixing: boolean, choice: Partial<Choice> = {}): readonly Widget[] => pageFor(lab(mixing), { ...UNDECIDED, lab: true, ...choice }, STILL).widgets;
const firstOf = ({ creature, unseen }: Of<'hexagon'>): string => (unseen ? '?' : `health ${statOf(creature, 'health')}`);
check('the plates of the lab cannot be pressed, look like the health plate, and can be read', () => {
  const states: readonly Partial<Choice>[] = [{}, { parents: ['dog', 'lynx'] }, { parents: ['dog', 'wolf'] }, { parents: ['mammoth', 'smilodon'], mix: { head: 1, body: 0, legs: 1, tail: 1 } }];
  const plates = states.flatMap((choice) => inLab(true, choice).filter((widget) => widget.kind === 'hexagon' || widget.kind === 'between'));
  assert.deepEqual(['hexagon', 'between'].map((kind) => plates.filter((plate) => plate.kind === kind).length), [10, 2]);
  for (const plate of plates) {
    const { boxes, said } = painted(plate);
    assert.deepEqual(['press' in plate, boxes, said[0]?.words], [false, [INK, CREAM], plate.kind === 'hexagon' ? firstOf(plate) : 'ability']);
    for (const { colour } of said) assert.ok((luminance(CREAM) + 0.05) / (luminance(colour) + 0.05) >= 4.5, `${colour} on cream`);
  }
});
check('the name under a pod is in the colour of its home, gold while you choose, violet while the pod is empty, and grey and shut while it is locked', () => {
  const [farm, mountains] = (['farm', 'mountains'] as const).map((home) => homeSkin({ home, extinct: false }).face);
  const grounds = new Set([farm, mountains, GOLD, KINS.plain.face, STONE.face]);
  const signs = (mixing: boolean, choice: Partial<Choice> = {}) => inLab(mixing, choice).flatMap((widget) => (widget.kind === 'sign' ? [[painted(widget).boxes.filter((colour) => grounds.has(colour)).join(), widget.press !== null]] : []));
  const both = { parents: ['dog', 'lynx'] } as const;
  assert.deepEqual([signs(true, both), signs(true, { ...both, pod: 1 })], [[[farm, true], [mountains, true]], [[farm, true], [GOLD, true]]]);
  assert.deepEqual([signs(true), signs(false)], [[[farm, true], [KINS.plain.face, true]], [[farm, true], [STONE.face, false]]]);
});
const isAim = (widget: Widget): boolean => widget.kind === 'chip' && ['head', 'body', 'legs', 'tail'].includes(widget.title) && widget.kin === 'aim';
check('whatever cannot be pressed is grey, and nothing that can be pressed is', () => {
  const listed = buttonsOn(lab(true), { lab: true, pod: 1, parents: ['dog', 'goat'], leaf: 2 }).map((widget): Button => (widget.kind === 'chip' && widget.origin !== null ? Object.assign(widget, { origin: { home: 'farm', extinct: false } }) : widget)); // without their faces, which need a real canvas
  const buttons = [...buttonsOn(lab(false), { lab: true }), ...buttonsOn(lab(true), { lab: true, parents: ['dog', 'lynx'] }), ...buttonsOn(lab(true), { lab: true, parents: ['dog', 'lynx'], mix: { head: 0, body: 0, legs: 0, tail: 0 } }), ...listed, ...buttonsOn(blinded(2)), ...buttonsOn(newGame(1), { desk: 'rename' })].filter((widget) => !isAim(widget) && !(widget.kind === 'chip' && widget.kin === 'label'));
  assert.ok(buttons.filter(({ press }) => press === null).length >= 4);
  for (const widget of buttons) assert.equal(painted(widget).boxes.includes(STONE.face), widget.press === null, widget.title);
});
const head = (blind: number): Button | undefined => buttonsOn(blinded(blind)).find((widget) => isAim(widget) && widget.title === 'head');
check('a broken part is not that grey: it can still be aimed at', () => {
  const [broken, away] = [head(0), head(2)];
  assert.ok(broken?.kind === 'chip' && away);
  assert.deepEqual(broken.press, { kind: 'aim', part: 'head' });
  assert.equal(away.press, null);
  assert.deepEqual([broken, away].map((widget) => painted(widget).boxes.includes(STONE.face)), [false, true]);
  assert.deepEqual([broken, { ...broken, meter: 1 }].map((widget) => painted(widget).boxes.includes(PARTS_AS.head.face)), [false, true]); // but it does look broken
});
const giftsDrawn = (touch: 'none' | 'over', choice: Partial<Choice> = {}): string[] => inLab(true, choice).flatMap((widget) => {
  if (widget.kind !== 'gift') return [];
  const pen = recorder();
  paint(pen, widget, touch);
  return [pen.boxes.join()];
});
check('what cannot be pressed in the lab does not light up under the pointer', () => {
  const both = { parents: ['dog', 'lynx'] } as const;
  assert.ok(giftsDrawn('over').length > 0);
  assert.deepEqual(giftsDrawn('over'), giftsDrawn('none'));
  assert.notDeepEqual(giftsDrawn('over', both), giftsDrawn('none', both));
});
check('each part you can aim at has a colour of its own while it is whole, and gold when you picked it', () => {
  const game = hunting(1, 'dog');
  const grounds = new Set([PICKED, STONE, ...Object.values(PARTS_AS)].map(({ face }) => face));
  const seen = (aim: Choice['aim']): string[] => buttonsOn(game, { aim }).filter(isAim).map((widget) => painted(widget).boxes.filter((colour) => grounds.has(colour)).join());
  const own = PARTS.map((part) => PARTS_AS[part].face);
  assert.equal(new Set(own).size, 4);
  assert.deepEqual([seen('head'), seen('tail')], [[PICKED.face, ...own.slice(1)], [...own.slice(0, 3), PICKED.face]]);
});
