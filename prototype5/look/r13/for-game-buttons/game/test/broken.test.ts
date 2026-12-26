import assert from 'node:assert/strict';
import { born, purebred } from '../src/rules/creature.ts';
import { fighter } from '../src/rules/fight.ts';
import type { Game } from '../src/rules/game.ts';
import type { MoveId, MutationId, Part } from '../src/rules/moves.ts';
import { mutation } from '../src/rules/moves.ts';
import { STAGE } from '../src/ui/brush.ts';
import { UNDECIDED } from '../src/ui/page.ts';
import type { Showing } from '../src/ui/page.ts';
import { mealPage, pageFor } from '../src/ui/pages.ts';
import type { Of, Widget } from '../src/ui/widgets.ts';
import { check, hunting } from './arena.ts';

// Buttons that change with your body: an attack whose part is broken, and what you can take from your last body.
const SHOWING: Showing = { tick: 0, dots: 3, doing: null, flash: null, caption: '', calm: true };
const isCard = (widget: Widget): widget is Of<'card'> => widget.kind === 'card';
const cardsWith = (parts: Partial<Record<Part, number>>): ReadonlyMap<MoveId | null, Of<'card'>> => {
  const game = structuredClone(hunting(1, 'dog'));
  assert.ok(game.scene.at === 'fight');
  Object.assign(game.scene.fight.you.parts, parts);
  return new Map(pageFor(game, UNDECIDED, SHOWING).widgets.filter(isCard).map((card) => [card.move, card]));
};
const cardOf = (move: MoveId, parts: Partial<Record<Part, number>>): Of<'card'> => {
  const card = cardsWith(parts).get(move);
  assert.ok(card !== undefined, move);
  return card;
};
check('an attack with a broken part is cracked and shows half its power, but can still be used', () => {
  const [whole, hurt, broken] = [cardOf('bite', {}), cardOf('bite', { head: 0.2 }), cardOf('bite', { head: 0 })];
  assert.ok(Number(whole.note) > 0 && Math.abs(Number(broken.note) - Number(whole.note) / 2) <= 2.5, `${broken.note} of ${whole.note}`);
  assert.deepEqual([whole, hurt, broken].map((card) => card.broken), [false, false, true]);
  assert.match(broken.label, /broken/);
  assert.notEqual(broken.press, null);
  assert.equal(cardOf('leg', { legs: 0 }).broken, true);
});
check('a broken head leaves every other attack as it was', () => {
  for (const move of ['leg', 'body', 'call', 'guard'] as const) {
    const [whole, broken] = [cardOf(move, {}), cardOf(move, { head: 0 })];
    assert.deepEqual([broken.broken, broken.note], [false, whole.note], move);
  }
});

const WORN: readonly MutationId[] = ['shock', 'saw', 'club', 'plates', 'third', 'ragdoll'];
const spoils = (gifts: readonly MutationId[]): Game => {
  const game = hunting(1, 'dog');
  assert.ok(game.scene.at === 'fight');
  const { run, hunt } = game.scene;
  return { ...game, scene: { at: 'spoils', run, hunt, self: fighter(born(purebred('dog')), 'player'), gifts, tricked: false } };
};
check('each mutation of your last body has a button of its own on the screen, and none covers another', () => {
  assert.equal(new Set(WORN.map((id) => mutation(id).part)).size, 6); // one for every part: there cannot be more
  for (let many = 1; many <= WORN.length; many++) {
    const chips = pageFor(spoils(WORN.slice(0, many)), UNDECIDED, SHOWING).widgets.filter((widget): widget is Of<'chip'> => widget.kind === 'chip');
    assert.deepEqual(chips.map(({ gene }) => gene?.id), WORN.slice(0, many));
    for (const [i, { box: [x, y, w, h], press, price }] of chips.entries()) {
      assert.ok(x >= 0 && x + w <= STAGE.w && y + h <= STAGE.h, `${i + 1} of ${many} runs off the screen`);
      assert.deepEqual([press?.kind, price], ['act', '']);
      for (const { box: [left, top, wide, high] } of chips.slice(i + 1)) assert.ok(x + w <= left || left + wide <= x || y + h <= top || top + high <= y, `${many}: two on top of each other`);
    }
  }
});
check('skipping the meal has its rabbit', () => {
  const { scene } = spoils([]);
  assert.ok(scene.at === 'spoils');
  assert.deepEqual(mealPage(scene, 1).widgets.filter(isCard).map(({ cover }) => cover), ['skip']);
});
