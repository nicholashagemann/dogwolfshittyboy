import assert from 'node:assert/strict';
import { RULES } from '../src/rules/balance.ts';
import { born, inflicts, moveOf, movesOf, purebred } from '../src/rules/creature.ts';
import type { Fight } from '../src/rules/fight.ts';
import { concentrate } from '../src/rules/focus.ts';
import { area, AREA_IDS, STARTERS } from '../src/rules/species.ts';
import { mutation, MUTATION_IDS } from '../src/rules/moves.ts';
import type { MoveId } from '../src/rules/moves.ts';
import { ACHIEVEMENT_IDS, achievement } from '../src/rules/achievements.ts';
import { mutationCost, newGame } from '../src/rules/game.ts';
import { fightPage } from '../src/ui/duel.ts';
import { effectOf, hintFor, levelShown } from '../src/ui/facts.ts';
import { UNDECIDED } from '../src/ui/page.ts';
import type { Choice, Showing } from '../src/ui/page.ts';
import { pageFor } from '../src/ui/pages.ts';
import { spoken } from '../src/ui/pen.ts';
import { changeEffects } from '../src/ui/playback.ts';
import { tagsOf } from '../src/ui/tags.ts';
import { KINS } from '../src/ui/widgets.ts';
import type { Widget } from '../src/ui/widgets.ts';
import { at, check, hunting, landed, onMap } from './arena.ts';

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
  assert.deepEqual(cardsIn(lab(false, {})).map(({ icon, press }) => [icon, press !== null]), [['paw', true], ['lock', false], ['trophy', true], ['bone', true]]);
  assert.deepEqual(cardsIn(lab(true, {})).map(({ title }) => title), ['begin', 'Unholy Union', 'senses', 'brags', 'record']);
  assert.ok(wordsIn(lab(true, {})).includes('begin, or add a second animal'));
  assert.ok(!wordsIn(lab(true, { parents: ['dog', 'cat'] })).includes('begin, or add a second animal'));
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
const guarding = (coming: number, focus = false) => {
  const { pips: squares, effect: { word } } = cardOf((fight) => {
    Object.assign(fight.intent, { shown: 'bite', move: 'bite' });
    fight.you.charge.guard = 2;
    fight.foe.charge.bite = coming;
  }, 'guard', { focus });
  return [word, ...squares];
};
check('guard shows its charge and what focus adds, and gives nothing away about the coming blow', () => {
  const { you } = structuredClone(at(hunting(1, 'dog'), 'fight').fight);
  const had = you.charge.guard;
  concentrate(you, 'guard');
  const adds = you.charge.guard - had;
  assert.ok(adds > 0);
  assert.deepEqual([guarding(1), guarding(6), guarding(6, true)], [['', 2, 6, 0], ['', 2, 6, 0], ['', 2, 6, adds]]);
});
check('nothing under the enemy says what is coming', () => {
  const { widgets } = pageFor(hunting(1, 'dog'), UNDECIDED, STILL);
  assert.ok(!widgets.some((widget) => 'hint' in widget && widget.hint.includes('coming next')));
});
const settings = (desk: Choice['desk'], muted = false) => cardsIn(pageFor(hunting(1, 'dog'), { ...UNDECIDED, desk }, { ...STILL, player: 'Mo', muted }).widgets).map(({ title, note, press }) => [title, note, press]);
check('the settings hold the sound, the player and starting over, and ask before anything is lost', () => {
  assert.deepEqual(settings('open'), [['sound', 'on', { kind: 'sound' }], ['Mo', '', { kind: 'who' }], ['rename', '', { kind: 'desk', to: 'rename' }], ['delete', '', { kind: 'desk', to: 'forget' }], ['restart', '', { kind: 'desk', to: 'sure' }], ['back', '', { kind: 'desk', to: 'shut' }]]);
  assert.equal(settings('open', true)[0]?.[1], 'off');
  assert.deepEqual(settings('sure'), [['restart', '', { kind: 'restart' }], ['back', '', { kind: 'desk', to: 'open' }]]);
  assert.deepEqual(settings('forget'), [['delete', '', { kind: 'forget' }], ['back', '', { kind: 'desk', to: 'open' }]]);
});

const chipsIn = (widgets: readonly Widget[]) => widgets.filter((widget) => widget.kind === 'chip');
check('each mutation says what it is called, where it grows, what it does and what it costs', () => {
  for (const id of MUTATION_IDS) {
    const game = onMap();
    const { run, self } = at(game, 'map');
    run.offer = [id];
    const { name, part, text } = mutation(id);
    const chip = chipsIn(pageFor(game, UNDECIDED, STILL).widgets).find(({ title }) => title === name);
    assert.deepEqual([chip?.note, chip?.price, chip?.kin], [`${part}: ${text}`, `${mutationCost(self)} DNA`, 'gene']);
  }
});
check('healing is green and stands apart from the mutations', () => {
  const chips = chipsIn(pageFor(onMap(), UNDECIDED, STILL).widgets);
  const heal = chips.find(({ title }) => title === 'heal');
  assert.equal(heal?.kin, 'heal');
  for (const shade of KINS.heal) {
    const [red = 0, green = 0, blue = 0] = [1, 3, 5].map((from) => Number.parseInt(shade.slice(from, from + 2), 16));
    assert.ok(green > 1.2 * Math.max(red, blue), shade);
  }
  const genes = chips.filter(({ kin }) => kin === 'gene');
  assert.equal(genes.length, 3);
  assert.ok(genes.every(({ box: [, y] }) => y > heal.box[1] + 100));
});
const renaming = (typed: string) => {
  const { widgets } = pageFor(hunting(1, 'dog'), { ...UNDECIDED, desk: 'rename' }, { ...STILL, player: 'mo', typed, names: ['mo', 'will'] });
  return [cardsIn(widgets)[0]?.press ?? null, widgets.some((widget) => widget.kind === 'words' && widget.words.includes('already plays here'))];
};
check('a new name is taken only if nobody has it yet', () => {
  assert.deepEqual([renaming('max'), renaming('will'), renaming('mo'), renaming('')], [[{ kind: 'rename' }, false], [null, true], [null, false], [null, false]]);
});
