import assert from 'node:assert/strict';
import { RULES } from '../src/rules/balance.ts';
import { born, purebred } from '../src/rules/creature.ts';
import { act } from '../src/rules/game.ts';
import type { Game } from '../src/rules/game.ts';
import { UNDECIDED } from '../src/ui/page.ts';
import { pageFor } from '../src/ui/pages.ts';
import { tagsOf } from '../src/ui/tags.ts';
import type { Widget } from '../src/ui/widgets.ts';
import { at, check, choose, finish, hunting, onMap } from './arena.ts';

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

check('at home there is a mend button for every injured part, broken or not, and none for a whole animal', () => {
  assert.deepEqual(mends(onMap(1, 'dog')), []);
  assert.deepEqual(mends(hurt(5)).map(({ title, note, meter, press }) => [title, note, meter, press]), [
    ['mend: Legs', `${RULES.mend.cost} DNA`, 0, { kind: 'act', action: { do: 'mend', part: 'legs' } }],
    ['mend: Tail', `${RULES.mend.cost} DNA`, 0.7, { kind: 'act', action: { do: 'mend', part: 'tail' } }],
  ]);
});
check('without enough DNA the mend buttons stay, grey, and say what is missing', () => {
  assert.deepEqual(mends(hurt(1)).map(({ note, press }) => [note, press]), [['1 of 2 DNA', null], ['1 of 2 DNA', null]]);
});
check('mending a part takes its button away and leaves the other', () => {
  const after = choose(hurt(5), (action) => action.do === 'mend' && action.part === 'legs');
  assert.deepEqual(mends(after).map(({ title }) => title), ['mend: Tail']);
});
check('no button on the hunt page covers another', () => {
  const game = hurt(5);
  Object.assign(at(game, 'map').self.parts, { head: 0.5, body: 0.5 });
  const boxes = widgetsOf(game).flatMap((widget) => ('press' in widget ? [widget.box] : []));
  assert.equal(mends(game).length, 4);
  for (const [i, [x, y, w, h]] of boxes.entries()) for (const [left, top, wide, high] of boxes.slice(i + 1)) assert.ok(x + w <= left || left + wide <= x || y + h <= top || top + high <= y);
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
  assert.deepEqual(hints(3), ['bleed: loses more health, for 3 turns', 'poison: loses a little health every turn']);
  assert.equal(hints(1)[0], 'bleed: loses more health, for 1 turn');
});
