import assert from 'node:assert/strict';
import { RULES } from '../src/rules/balance.ts';
import { newGame } from '../src/rules/game.ts';
import { LESSONS, lessonsFrom } from '../src/ui/howto.ts';
import { UNDECIDED } from '../src/ui/page.ts';
import { pageFor } from '../src/ui/pages.ts';
import { NO_RECORDS } from '../src/ui/records.ts';
import { fresh, names, seat, store, unseat } from '../src/ui/seats.ts';
import { twoLines } from '../src/ui/sheet.ts';
import { remember } from '../src/ui/store.ts';
import { check, hunting } from './arena.ts';

const STILL = { tick: 0, dots: 3, calm: false, doing: null, flash: null, caption: '' };
const OPEN = { kind: 'desk', to: 'howto' } as const;
const numbersIn = (notes: typeof LESSONS): string[] => notes.flatMap(({ words }) => words.match(/\d+/g) ?? []);
check('every number on the sheet comes from the rules', () => {
  assert.deepEqual(numbersIn(LESSONS), [String(RULES.focusCharge), String(RULES.focus)]);
  assert.deepEqual(numbersIn(lessonsFrom({ focus: 71, focusCharge: 82 })), ['82', '71']); // none of them is typed in
});
check('the sheet covers everything, is read aloud, and any click closes it', () => {
  const { widgets, alt } = pageFor(hunting(1, 'dog'), { ...UNDECIDED, desk: 'howto' }, STILL);
  assert.deepEqual(widgets.flatMap((widget) => ('press' in widget ? [[widget.box, widget.press]] : [])), [[[0, 0, 480, 270], { kind: 'desk', to: 'shut' }]]);
  for (const { title, words } of LESSONS) assert.ok(alt.includes(`${title}: ${words}`), title);
});
check('it opens from the start screen and from the settings, also in the middle of a fight', () => {
  const start = pageFor(newGame(1), UNDECIDED, STILL).widgets;
  const settings = pageFor(hunting(1, 'dog'), { ...UNDECIDED, desk: 'open' }, STILL).widgets;
  for (const widgets of [start, settings]) {
    const [card, ...more] = widgets.filter((widget) => widget.kind === 'card' && widget.title === 'how to play');
    assert.ok(card?.kind === 'card' && more.length === 0);
    assert.deepEqual(card.press, OPEN);
    for (const widget of widgets) if (widget.kind === 'card') assert.ok(widget.box[1] + widget.box[3] <= 268, widget.title); // all of it on the screen
  }
});
check('only a name that never played here is new', () => {
  for (const name of names()) unseat(name);
  assert.equal(seat('mo').isNew, true);
  store('mo', { saved: fresh(), game: newGame(3), records: NO_RECORDS });
  assert.deepEqual([seat('mo').isNew, seat('will').isNew], [false, true]);
  remember('dogwolfshittyboy-players', 'mo:1-1 5 0/// 0///'); // the rules changed, so the run is gone, but not the player
  assert.deepEqual([seat('mo').outdated, seat('mo').isNew], [true, false]);
  unseat('mo');
  remember('dogwolfshittyboy-game', '6 77 0 3 2'); // a game from before there were names
  assert.equal(seat('mo').isNew, false);
  remember('dogwolfshittyboy-game', '');
});
check('a sentence fills its first line before it starts the second, and loses no word', () => {
  assert.deepEqual(twoLines('one two three four', 13, (words) => words.length), ['one two three', 'four']);
  assert.deepEqual(twoLines('one two', 13, (words) => words.length), ['one two', '']);
});
