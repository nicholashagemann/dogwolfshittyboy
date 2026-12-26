import assert from 'node:assert/strict';
import { RULES } from '../src/rules/balance.ts';
import { born, purebred } from '../src/rules/creature.ts';
import { act } from '../src/rules/game.ts';
import type { Game } from '../src/rules/game.ts';
import type { Part } from '../src/rules/moves.ts';
import { DOT } from '../src/ui/dots.ts';
import { roleFor, wideIn } from '../src/ui/glyphs.ts';
import { UNDECIDED } from '../src/ui/page.ts';
import { pageFor } from '../src/ui/pages.ts';
import { points } from '../src/ui/points.ts';
import { tagsOf } from '../src/ui/tags.ts';
import type { Widget } from '../src/ui/widgets.ts';
import { at, check, choose, finish, hunting, onMap, ruled } from './arena.ts';

const widgetsOf = (game: Game): readonly Widget[] => pageFor(game, UNDECIDED, { tick: 0, dots: 3, calm: false, doing: null, flash: null, caption: '' }).widgets;
const hurt = (dna: number): Game => {
  const game = onMap(1, 'dog');
  const { run, self } = at(game, 'map');
  run.dna = dna;
  Object.assign(self.parts, { legs: 0, tail: 0.7 });
  return game;
};
type Chip = Extract<Widget, { kind: 'chip' }>;
const mends = (game: Game): Chip[] => widgetsOf(game).flatMap((widget) => (widget.kind === 'chip' && widget.wound !== null ? [widget] : []));

check('at home there is a mend button for every broken part, and none for a part that is only hurt', () => {
  assert.deepEqual(mends(onMap(1, 'dog')), []);
  assert.deepEqual(mends(hurt(5)).map(({ title, note, meter, press }) => [title, note, meter, press]), [
    ['mend: Legs', `${RULES.mend.cost} DNA`, 0, { kind: 'act', action: { do: 'mend', part: 'legs' } }],
  ]);
});
check('without enough DNA the mend buttons stay, grey, and say what is missing', () => {
  assert.deepEqual(mends(hurt(1)).map(({ note, press }) => [note, press]), [['1 of 2 DNA', null]]);
});
check('mending a part takes its button away and leaves the other', () => {
  const game = hurt(5);
  at(game, 'map').self.parts.tail = 0;
  const after = choose(game, (action) => action.do === 'mend' && action.part === 'legs');
  assert.deepEqual(mends(after).map(({ title }) => title), ['mend: Tail']);
});
check('no button on the hunt page covers another', () => {
  const game = hurt(5);
  Object.assign(at(game, 'map').self.parts, { head: 0, body: 0, tail: 0 });
  const boxes = widgetsOf(game).flatMap((widget) => ('press' in widget ? [widget.box] : []));
  assert.equal(mends(game).length, 4);
  for (const [i, [x, y, w, h]] of boxes.entries()) for (const [left, top, wide, high] of boxes.slice(i + 1)) assert.ok(x + w <= left || left + wide <= x || y + h <= top || top + high <= y);
});

const healOf = (game: Game, self: { readonly hp: number; readonly parts?: Partial<Record<Part, number>> }): readonly unknown[] => {
  const scene = at(game, 'map');
  scene.self.hp = self.hp;
  Object.assign(scene.self.parts, { head: 1, body: 1, legs: 1, tail: 1 }, self.parts);
  const [button] = widgetsOf(game).flatMap((widget) => (widget.kind === 'chip' && widget.kin === 'heal' ? [widget] : []));
  return [button?.title, button?.note, button?.hint, button?.press !== null];
};
check('the heal button says what it heals now, and what a broken part needs instead', () => {
  const game = hurt(5);
  assert.deepEqual(healOf(game, { hp: 0.4 }), ['heal: 1 DNA', '+50 health', 'you will have 90 of 100 health. The next heal costs 2 DNA', true]);
  assert.deepEqual(healOf(game, { hp: 0.8, parts: { legs: 0.3, tail: 0.7 } }), ['heal: 1 DNA', '+20 health, +50% hurt parts', 'you will have 100 of 100 health. Your legs and tail heal by up to 50%. The next heal costs 2 DNA', true]);
  assert.deepEqual(healOf(game, { hp: 1, parts: { head: 0.6, legs: 0 } }), ['heal: 1 DNA', '+50% hurt parts', 'your head heals by up to 50%. The next heal costs 2 DNA', true]);
  assert.deepEqual(healOf(game, { hp: 1, parts: { legs: 0 } }), ['heal: 1 DNA', 'broken parts need mending', 'only mending helps a broken part', false]);
  assert.deepEqual(healOf(game, { hp: 1 }), ['heal: 1 DNA', 'you are not hurt', '', false]);
  assert.deepEqual(healOf(hurt(0), { hp: 0.4 }), ['heal: 0 of 1 DNA', '+50 health', 'you will have 90 of 100 health. The next heal costs 2 DNA', false]);
});
check('healing at home does what its button says, by the share the rules give', () => {
  for (const amount of [0.5, 0.2]) ruled({ heal: { ...RULES.heal, amount } }, () => {
    const game = hurt(5);
    const [, , promise] = healOf(game, { hp: 0.33, parts: { head: 0.2, legs: 0, tail: 0.9 } });
    const { self } = at(choose(game, (action) => action.do === 'heal'), 'map');
    assert.equal(promise, `you will have ${points(self.hp)} of 100 health. Your head and tail heal by up to ${amount * 100}%. The next heal costs ${RULES.heal.cost + RULES.heal.more} DNA`);
    assert.deepEqual([self.parts.head, self.parts.legs, self.parts.tail], [0.2 + amount, 0, 1]);
  });
});
check('the longest lines fit the heal button and the lick wounds card', () => {
  for (const [words, size, room] of [['+50 health, +50% hurt parts', 0.88, 114], ['Heal: 0 of 1 DNA', 1, 114], ['+50% hurt parts', 0.85, 78]] as const) assert.ok(wideIn(roleFor(size), words) * DOT <= room, `${words}: ${wideIn(roleFor(size), words) * DOT}`);
});

const cardsOf = (game: Game) => widgetsOf(game).flatMap((widget) => (widget.kind === 'card' ? [[widget.title, widget.note, widget.press !== null] as const] : []));
check('a fight you already ate from still shows its feast, picked clean and out of reach', () => {
  const won = finish(hunting(1, 'dog'));
  const { run, hunt } = at(won, 'spoils');
  assert.deepEqual(cardsOf(won)[1], ['feast', `+${RULES.feast} DNA`, true]);
  run.eaten[hunt.area] = [hunt.step];
  assert.deepEqual(cardsOf(won), [['lick wounds', 'nothing to heal', true], ['feast', 'picked clean', false], ['stalk', `+${RULES.stalk} charge`, true], ['retreat', '', true]]);
});
check('a beaten opossum is a feast like any other, and once it got away you choose again without it', () => {
  const won = finish(hunting(1, 'dog'));
  const { hunt } = at(won, 'spoils');
  const beaten = hunt.foes[hunt.step];
  assert.ok(beaten !== undefined);
  assert.deepEqual(cardsOf(won)[1], ['feast', `+${RULES.feast} DNA`, true]);
  Object.assign(beaten, { creature: born(purebred('opossum')) });
  assert.deepEqual(cardsOf(won)[1], ['feast', `+${RULES.feast} DNA`, true]); // nothing gives it away
  const after = act(won, { do: 'feast' });
  assert.deepEqual(cardsOf(after), cardsOf(won).map((card, i) => (i === 1 ? ['feast', 'it got away', false] : card)));
});
check('bleeding counts down, poison only says what it does', () => {
  const { you } = at(hunting(1, 'dog'), 'fight').fight;
  const hints = (bleed: number): string[] => {
    Object.assign(you.status, { bleed, poison: 3 });
    return tagsOf(you, 0).map(({ hint }) => hint);
  };
  assert.deepEqual(hints(3), ['bleed: loses 3 health every turn, for 3 turns', 'poison: loses 1.5 health every turn']);
  assert.equal(hints(1)[0], 'bleed: loses 3 health every turn, for 1 turn');
});
