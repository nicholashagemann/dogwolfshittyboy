import assert from 'node:assert/strict';
import { RULES } from '../src/rules/balance.ts';
import { fighter } from '../src/rules/fight.ts';
import { options } from '../src/rules/game.ts';
import type { Game } from '../src/rules/game.ts';
import { canRally } from '../src/rules/shop.ts';
import { AREA_IDS } from '../src/rules/species.ts';
import type { SpeciesId } from '../src/rules/species.ts';
import { DOT } from '../src/ui/dots.ts';
import { roleFor, wideIn } from '../src/ui/glyphs.ts';
import { UNDECIDED } from '../src/ui/page.ts';
import type { Showing } from '../src/ui/page.ts';
import { pageFor } from '../src/ui/pages.ts';
import { touches } from '../src/ui/partbars.ts';
import { spoken } from '../src/ui/pen.ts';
import { STONE } from '../src/ui/pill.ts';
import { paint } from '../src/ui/widgets.ts';
import { at, check, choose, onMap } from './arena.ts';
import { recorder } from './recorder.ts';

const STILL: Showing = { tick: 0, dots: 3, calm: false, doing: null, flash: null, caption: '' };

// Buying a last stand back: at home, once in a run, after the areas have mutated.
const COST = 10;
type Home = { readonly id?: SpeciesId; readonly beaten?: number; readonly last?: number; readonly dna?: number; readonly undying?: true };
const home = ({ id = 'dog', beaten = AREA_IDS.length, last = 0, dna = COST, undying }: Home = {}): Game => {
  const game = onMap(1, id);
  const { run, self } = at(game, 'map');
  for (const [i, each] of AREA_IDS.entries()) run.beaten[each] = Number(i < beaten);
  run.dna = dna;
  const { creature } = self;
  Object.assign(at(game, 'map'), { self: { ...fighter(undying ? { ...creature, secret: 'undying' } : creature, 'player'), last } });
  return game;
};
const isOffered = (game: Game): boolean => options(game).some((action) => action.do === 'rally');
const isShown = (game: Game): boolean => canRally(at(game, 'map'));
const bought = (game: Game): Game => choose(game, (action) => action.do === 'rally');

check('a last stand can be bought back for exactly 10 DNA, and changes nothing else', () => {
  const [before, after] = [at(home({ dna: 13 }), 'map'), at(bought(home({ dna: 13 })), 'map')];
  assert.equal(RULES.rally.cost, COST);
  assert.deepEqual([after.self.last, after.run.dna], [1, 3]);
  assert.deepEqual({ ...after, self: { ...after.self, last: 0 }, run: { ...after.run, dna: 13, rallied: false } }, before);
});
check('it is not for sale before every area has mutated', () => {
  for (let beaten = 0; beaten < AREA_IDS.length; beaten++) assert.deepEqual([isShown(home({ beaten })), isOffered(home({ beaten }))], [false, false], `${beaten} areas beaten`);
  assert.deepEqual([isShown(home()), isOffered(home())], [true, true]);
});
check('it is not for sale while there is one left', () => {
  assert.deepEqual([isShown(home({ last: 1 })), isOffered(home({ last: 1 }))], [false, false]);
});
check('without enough DNA it shows, but cannot be bought', () => {
  assert.deepEqual([isShown(home({ dna: COST - 1 })), isOffered(home({ dna: COST - 1 }))], [true, false]);
});
check('it cannot be bought twice in a run, however much DNA there is', () => {
  const again = bought(home({ dna: 5 * COST }));
  at(again, 'map').self.last = 0;
  assert.deepEqual([isShown(again), isOffered(again)], [false, false]);
});
check('undying gets both of its last stands back, once both are gone; a cat has none to buy', () => {
  assert.equal(at(bought(home({ undying: true })), 'map').self.last, 2);
  assert.ok(!isShown(home({ undying: true, last: 1 })));
  assert.ok(!isShown(home({ id: 'cat' })));
});

const button = (game: Game) => pageFor(game, UNDECIDED, STILL).widgets.flatMap((widget) => (widget.kind === 'chip' && /^last stands?$/.test(widget.title) ? [widget] : []));
check('at home its button shows once it is for sale, is grey while the DNA is short, and is gone after buying', () => {
  assert.deepEqual([home({ beaten: 5 }), home({ last: 1 }), bought(home()), home({ id: 'cat' })].map((game) => button(game).length), [0, 0, 0, 0]);
  assert.deepEqual(button(home()).map(({ title, note, press }) => [title, note, press]), [['last stand', `${COST} DNA`, { kind: 'act', action: { do: 'rally' } }]]);
  assert.deepEqual(button(home({ dna: 4 })).map(({ title, note, press }) => [title, note, press]), [['last stand', `4 of ${COST} DNA`, null]]);
  assert.deepEqual(button(home({ undying: true })).map(({ title }) => title), ['last stands']);
});
check('it turns to the grey of all buttons that cannot be pressed, and only then', () => {
  for (const [dna, isGrey] of [[4, true], [COST, false]] as const) {
    const [own] = button(home({ dna }));
    assert.ok(own !== undefined);
    const pen = recorder();
    paint(pen, own);
    assert.equal(pen.boxes.includes(STONE.face), isGrey, `with ${dna} DNA`);
  }
});
check('its words fit on it, and it touches nothing else at home', () => {
  for (const dna of [4, COST]) {
    const game = home({ dna, undying: true });
    Object.assign(at(game, 'map').self.parts, { head: 0, legs: 0, tail: 0 });
    const chips = pageFor(game, UNDECIDED, STILL).widgets.filter((widget) => widget.kind === 'chip');
    const own = chips.find(({ title }) => title.startsWith('last stand'));
    assert.ok(own !== undefined);
    const [x, , w] = own.box;
    assert.ok(x + w <= 477, 'inside the picture');
    for (const [words, size] of [[own.title, 1], [own.note, 0.88]] as const) assert.ok(wideIn(roleFor(size), spoken(words)) * DOT <= w - 10, `${words} is too long`);
    assert.deepEqual(chips.filter((each) => each !== own && touches(own.box, each.box)).map(({ title }) => title), []);
  }
});
