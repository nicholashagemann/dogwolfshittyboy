import assert from 'node:assert/strict';
import { RULES } from '../src/rules/balance.ts';
import type { Game } from '../src/rules/game.ts';
import type { SpeciesId } from '../src/rules/species.ts';
import { newsOf } from '../src/ui/news.ts';
import { UNDECIDED } from '../src/ui/page.ts';
import { pageFor } from '../src/ui/pages.ts';
import { at, check, finish, hunting } from './arena.ts';

const said = (before: Game, after: Game): string[] => newsOf(before, after).flatMap((news) => (news.kind === 'words' && news.words.includes('focus') ? [news.words] : []));
const spent = (id: SpeciesId): Game => {
  const game = structuredClone(hunting(1, id));
  at(game, 'fight').fight.you.focus = 1;
  return game;
};
const dots = (game: Game) => {
  const { widgets } = pageFor(game, UNDECIDED, { tick: 0, dots: 3, calm: false, doing: null, flash: null, caption: '' });
  return widgets.flatMap((widget) => (widget.kind === 'chip' && widget.title === 'focus' ? [{ left: widget.left, hint: widget.hint }] : []))[0];
};

check('the focus button shows a dot for each one left, out of what an area gives', () => {
  assert.deepEqual([dots(hunting(1, 'cat'))?.left, dots(spent('cat'))?.left], [[RULES.focus, RULES.focus], [1, RULES.focus]]);
});
check('it says focus has to last the area, except for the dog', () => {
  assert.match(dots(hunting(1, 'cat'))?.hint ?? '', /has to last the whole area/);
  assert.match(dots(hunting(1, 'dog'))?.hint ?? '', /full again every fight/);
});
check('entering an area says how much focus there is, and for how long: a dog has it again in every fight', () => {
  for (const [id, long] of [['cat', 'for this area'], ['dog', 'in every fight']] as const) {
    const inside = hunting(1, id);
    const { run, fight } = at(inside, 'fight');
    const outside: Game = { ...inside, scene: { at: 'map', run, self: { ...fight.you, focus: 0 } } };
    assert.deepEqual(said(outside, inside), [`you have ${RULES.focus} focus ${long}`]);
  }
});
check('only the dog is told that its focus is full again after a fight', () => {
  const [cat, dog] = [spent('cat'), spent('dog')];
  assert.deepEqual([said(cat, finish(cat)), said(dog, finish(dog))], [[], ['focus is full again']]);
});
