import assert from 'node:assert/strict';
import { newGame } from '../src/rules/game.ts';
import type { Game } from '../src/rules/game.ts';
import { area, AREA_IDS, STARTERS } from '../src/rules/species.ts';
import type { SpeciesId } from '../src/rules/species.ts';
import { afresh, UNDECIDED } from '../src/ui/page.ts';
import type { Choice } from '../src/ui/page.ts';
import { pageFor } from '../src/ui/pages.ts';
import { at, check, finish, hunting } from './arena.ts';

const MANY: readonly SpeciesId[] = [...STARTERS, ...AREA_IDS.flatMap((id) => area(id).prey.slice(0, 3).concat(area(id).boss))];
const lab = (parents: readonly SpeciesId[]): Game => ({ ...newGame(1), mixing: true, scene: { at: 'lab', parents } });
const open = (parents: readonly SpeciesId[], choice: Choice) => {
  const presses = pageFor(lab(parents), choice, { tick: 0, dots: 3, calm: false, doing: null, flash: null, caption: '' }).widgets.flatMap((widget) => ('press' in widget && widget.press !== null ? [widget.press] : []));
  return { shown: presses.flatMap((press) => (press.kind === 'parent' ? [press.id] : [])), next: presses.find((press) => press.kind === 'leaf')?.page };
};

check('the lab shows eight animals at a time, and the arrow goes past every one and back to the start', () => {
  const seen: SpeciesId[] = [];
  let leaf = 0;
  do {
    const { shown, next } = open(MANY, { ...UNDECIDED, leaf });
    assert.ok(shown.length > 0 && shown.length <= 8);
    seen.push(...shown);
    leaf = next ?? 0;
  } while (leaf !== 0);
  assert.deepEqual(seen, [...MANY.slice(STARTERS.length), ...STARTERS]); // what you beat comes first
});
check('the lab opens where the chosen animal is', () => {
  for (const id of MANY) assert.ok(open(MANY, { ...UNDECIDED, parents: ['dog', id] }).shown.includes(id), id);
});
check('there is no arrow when everyone fits', () => {
  assert.equal(open(MANY.slice(0, 8), UNDECIDED).next, undefined);
  assert.notEqual(open(MANY.slice(0, 9), UNDECIDED).next, undefined);
});

type Look = { readonly shown: unknown; readonly begins: unknown };
const point = (mixing: boolean, parents: readonly [SpeciesId, SpeciesId], id: SpeciesId | null): Look => {
  const over = id === null ? null : { kind: 'parent', id } as const;
  const { beasts, widgets } = pageFor({ ...lab(['dog', 'goat', 'pig']), mixing }, { ...UNDECIDED, parents }, { tick: 0, dots: 3, calm: false, doing: null, flash: null, caption: '', over });
  return { shown: beasts[0]?.creature.genome, begins: widgets.find((widget) => widget.kind === 'card' && widget.title === 'begin') };
};
check('the lab shows the animal you point at, and still begins with the one you picked', () => {
  const [goat, pig] = [point(false, ['goat', 'goat'], null), point(false, ['pig', 'pig'], null)];
  assert.notDeepEqual(goat.shown, pig.shown);
  assert.deepEqual(point(false, ['goat', 'goat'], 'pig'), { shown: pig.shown, begins: goat.begins });
  const [now, next] = [point(true, ['dog', 'goat'], null), point(true, ['goat', 'pig'], null)];
  assert.deepEqual(point(true, ['dog', 'goat'], 'pig'), { shown: next.shown, begins: now.begins });
  assert.deepEqual(point(true, ['dog', 'goat'], 'goat'), now); // already in it: nothing to try
});

check('after a death you can begin as an animal you beat, with Unholy Union still locked', () => {
  const beaten = finish(hunting(1, 'dog'));
  const [prize] = at(beaten, 'spoils').run.trophies;
  assert.ok(prize !== undefined);
  const game: Game = { ...newGame(1), scene: { at: 'lab', parents: [...STARTERS, prize] } };
  const { widgets } = pageFor(game, { ...afresh(UNDECIDED, game.scene), parents: [prize, prize] }, { tick: 0, dots: 3, calm: false, doing: null, flash: null, caption: '' });
  const [first] = widgets.flatMap((widget) => ('press' in widget && widget.press?.kind === 'parent' ? [widget.press.id] : []));
  assert.equal(first, prize);
  const begin = widgets.find((widget) => widget.kind === 'card' && widget.title === 'begin');
  assert.ok(begin !== undefined && 'press' in begin && begin.press !== null);
});
check('a new life forgets an animal it can no longer choose', () => {
  assert.deepEqual(afresh({ ...UNDECIDED, parents: ['wolf', 'wolf'] }, { at: 'lab', parents: STARTERS }).parents, UNDECIDED.parents);
  assert.deepEqual(afresh({ ...UNDECIDED, parents: ['pig', 'pig'] }, { at: 'lab', parents: STARTERS }).parents, ['pig', 'pig']);
});
