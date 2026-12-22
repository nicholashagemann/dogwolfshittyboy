import assert from 'node:assert/strict';
import { RULES } from '../src/rules/balance.ts';
import { born, inflicts, moveOf, movesOf, purebred } from '../src/rules/creature.ts';
import type { Fight } from '../src/rules/fight.ts';
import { area, AREA_IDS, STARTERS } from '../src/rules/species.ts';
import type { MoveId } from '../src/rules/moves.ts';
import { ACHIEVEMENT_IDS, achievement } from '../src/rules/achievements.ts';
import { newGame } from '../src/rules/game.ts';
import { fightPage } from '../src/ui/duel.ts';
import { effectOf, hintFor, levelShown } from '../src/ui/facts.ts';
import { UNDECIDED } from '../src/ui/page.ts';
import type { Choice, Showing } from '../src/ui/page.ts';
import { pageFor } from '../src/ui/pages.ts';
import { spoken } from '../src/ui/pen.ts';
import { changeEffects } from '../src/ui/playback.ts';
import { tagsOf } from '../src/ui/tags.ts';
import type { Widget } from '../src/ui/widgets.ts';
import { at, check, hunting, landed } from './arena.ts';

// Can you tell what a move will do before you use it, and what it did after?
const STILL: Showing = { tick: 0, dots: 3, calm: false, doing: null, flash: null, caption: '' };
const ANIMALS = [...STARTERS, ...AREA_IDS.flatMap((id) => area(id).prey), ...AREA_IDS.map((id) => area(id).boss)];
type Card = Extract<Widget, { kind: 'card' }>;
const cardsIn = (widgets: readonly Widget[]): Card[] => widgets.filter((widget) => widget.kind === 'card');
const cardOf = (prepare: (fight: Fight) => void, id: MoveId, choice: Partial<Choice> = {}): Card => {
  const game = hunting(1, 'dog');
  const scene = at(game, 'fight');
  prepare(scene.fight);
  const card = cardsIn(fightPage(game, scene, { ...UNDECIDED, ...choice }, STILL).widgets).find(({ icon }) => icon === id);
  assert.ok(card);
  return card;
};

const pips = (charge: number, focus: boolean, prepare: (fight: Fight) => void = () => {}) => cardOf((fight) => { prepare(fight); fight.you.charge.bite = charge; }, 'bite', { focus }).pips;
check('focus shows on the card before you spend it, and never past full', () => {
  assert.deepEqual([pips(3, false), pips(3, true), pips(5, true)], [[3, 6, 0], [3, 6, 2], [5, 6, 1]]);
});
check('a minotaur pays blood for a full charge, and its card shows all of it', () => {
  assert.deepEqual(pips(1, true, (fight) => { Object.assign(fight.you.creature, { secret: 'minotaur' }); }), [1, 6, 5]);
});
check('every move says what it does, with the charge its status needs', () => {
  for (const creature of ANIMALS.flatMap((id) => [born(purebred(id)), born(purebred(id), 0, ['venom', 'shock', 'stinger']), born(purebred(id), 0, ['dread', 'glow'])])) {
    const id = creature.genome.head;
    for (const move of movesOf(creature)) {
      const hint = hintFor(creature, move);
      assert.ok(hint.length > 3 && hint.length <= 90, `${id} ${move}: ${hint}`);
      for (const status of inflicts(creature, move)) assert.ok(hint.includes(`${RULES.ripe[status]} charge`), `${id} ${move}: ${hint}`);
    }
  }
});
check('a mutation shows on the move it changes', () => {
  const plain = born(purebred('dog'));
  assert.deepEqual(effectOf(plain, 'bite'), { word: '', status: null, needs: 0 });
  assert.deepEqual(effectOf(born(purebred('dog'), 0, ['venom']), 'bite'), { word: 'poisons', status: 'poison', needs: RULES.ripe.poison });
  assert.equal(effectOf(plain, 'call').word, '- attack');
});
check('only moves that strike show a level', () => {
  const dog = born(purebred('dog'), RULES.kills[1]);
  assert.equal(levelShown(dog, 'bite'), 3);
  for (const id of movesOf(dog)) assert.equal(levelShown(dog, id) > 0, (moveOf(dog, id)?.power ?? 0) > 0, id);
});

const said = (prepare: (fight: Fight) => void, move: MoveId, foeMove: MoveId = 'guard'): string[] => {
  const { events, fight } = landed({ you: 'wolf', foe: 'moose', move, foeMove, prepare });
  return events.flatMap((_, i) => changeEffects(events.slice(i), fight)).flatMap((effect) => (effect.kind === 'change' ? [effect.words] : []));
};
check('a call says which number it moved and how far, for you and for the enemy', () => {
  assert.deepEqual(said(() => {}, 'call'), ['attack +2']);
  assert.deepEqual(said(() => {}, 'guard', 'call'), ['attack -2']);
  assert.deepEqual(said(({ you }) => { you.mods.attack = 2; }, 'call'), ['attack +1']);
  assert.deepEqual(said(({ you }) => { you.mods.attack = 3; }, 'call'), ["attack can't go higher"]);
});
check('statuses and changed numbers stay under the health bar, each explained, and stay on the screen', () => {
  const { you } = at(hunting(1, 'dog'), 'fight').fight;
  assert.deepEqual(tagsOf(you, 336), []);
  you.status.rage = 2;
  you.mods.attack = -2;
  assert.deepEqual(tagsOf(you, 336).map(({ words, hint }) => [words, hint]), [['rage', 'rage: hits harder but cannot guard, 2 more turns'], ['attack -2', 'attack -2 for the rest of this fight']]);
  Object.assign(you.status, { bleed: 1, poison: 1, stun: 1, blind: 1, fear: 1 });
  for (const { box: [x, , w] } of tagsOf(you, 336)) assert.ok(x + w <= 474);
});

const lab = (mixing: boolean, choice: Partial<Choice>) => pageFor({ ...newGame(1), mixing, scene: { at: 'lab', parents: ['dog', 'cat'] } }, { ...UNDECIDED, ...choice }, STILL).widgets;
const wordsIn = (widgets: readonly Widget[]): string[] => widgets.flatMap((widget) => (widget.kind === 'words' ? [widget.words] : []));
check('the lab begins with begin, and hides what is not open yet', () => {
  assert.deepEqual(cardsIn(lab(false, {})).map(({ icon, press }) => [icon, press !== null]), [['leg', true], ['lock', false], ['trophy', true]]);
  assert.deepEqual(cardsIn(lab(true, {})).map(({ title }) => title), ['begin', 'Unholy Union', 'senses', 'brags']);
  assert.ok(wordsIn(lab(true, {})).includes('pick a second animal'));
  assert.ok(!wordsIn(lab(true, { parents: ['dog', 'cat'] })).includes('pick a second animal'));
});
check('achievements show every title and half of how', () => {
  const chips = [1, 2, 3].flatMap((page) => lab(false, { bragging: page })).filter((widget) => widget.kind === 'chip');
  for (const id of ACHIEVEMENT_IDS) {
    const chip = chips.find(({ title }) => title === achievement(id).title);
    assert.ok(chip !== undefined && /\?\?\?|something about an? /.test(chip.hint), id);
    assert.notEqual(chip.hint, achievement(id).how);
  }
});
check('everything starts with a capital but the name of the game', () => {
  assert.deepEqual(['wolf', '- attack', "'tis but a scratch", '6 DNA', '360 no scope', 'dogwolfshittyboy', 'Irish elk'].map(spoken), ['Wolf', '- Attack', "'Tis but a scratch", '6 DNA', '360 no scope', 'dogwolfshittyboy', 'Irish elk']);
  const page = pageFor({ ...hunting(1, 'dog') }, UNDECIDED, STILL);
  assert.match(page.place, /^[A-Z]/);
});
check('guard shows its charge, what focus adds, and whether it stops the coming blow', () => {
  const facing = (guard: number, coming: number, focus = false) => {
    const { pips: squares, effect: { word } } = cardOf((fight) => {
      Object.assign(fight.intent, { shown: 'bite', move: 'bite' });
      fight.you.charge.guard = guard;
      fight.foe.charge.bite = coming;
    }, 'guard', { focus });
    return [word, ...squares];
  };
  assert.deepEqual([facing(3, 3), facing(2, 3), facing(2, 3, true)], [['blocks it', 3, 6, 0], ['halves it', 2, 6, 0], ['blocks it', 2, 6, 2]]);
  assert.equal(cardOf((fight) => { Object.assign(fight.intent, { shown: 'call' }); }, 'guard').effect.word, '');
});
check('the coming blow and its charge stand under the enemy', () => {
  const { foe } = at(hunting(1, 'dog'), 'fight').fight;
  foe.charge.bite = 4;
  assert.match(tagsOf(foe, 336, 'bite')[0]?.words ?? '', / 4$/);
});
