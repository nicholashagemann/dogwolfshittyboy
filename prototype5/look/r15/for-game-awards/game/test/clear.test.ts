import assert from 'node:assert/strict';
import { RULES } from '../src/rules/balance.ts';
import { born, inflicts, moveOf, movesOf, purebred, ripeOf } from '../src/rules/creature.ts';
import type { Creature } from '../src/rules/creature.ts';
import { fighter } from '../src/rules/fight.ts';
import type { Fight } from '../src/rules/fight.ts';
import { area, AREA_IDS, STARTERS } from '../src/rules/species.ts';
import type { SpeciesId } from '../src/rules/species.ts';
import { mutation, MUTATION_IDS } from '../src/rules/moves.ts';
import type { MoveId } from '../src/rules/moves.ts';
import { ACHIEVEMENT_IDS, achievement } from '../src/rules/achievements.ts';
import { mutationCost, newGame } from '../src/rules/game.ts';
import { fightPage } from '../src/ui/duel.ts';
import { effectsFor, hintFor, killsFor, levelShown, powerShown } from '../src/ui/facts.ts';
import { UNDECIDED } from '../src/ui/page.ts';
import type { Choice, Showing } from '../src/ui/page.ts';
import { pageFor } from '../src/ui/pages.ts';
import { roleFor, wideIn } from '../src/ui/glyphs.ts';
import { DOT } from '../src/ui/dots.ts';
import { CAPTION, linesIn, spoken } from '../src/ui/pen.ts';
import { changesOf, sizeIn, tagsOf } from '../src/ui/tags.ts';
import { flagsOf } from '../src/ui/attack.ts';
import { signOn } from '../src/ui/controls.ts';
import { AREAS, GROWTHS, KINS, MOVES, SHUT, STONE } from '../src/ui/pill.ts';
import { BROKEN, LOOKS, PARTS_AS, PLAQUE } from '../src/ui/plain.ts';
import type { Widget } from '../src/ui/widgets.ts';
import { at, check, hunting, landed, onMap } from './arena.ts';

// Can you tell what a move will do before you use it, and what it did after?
const STILL: Showing = { tick: 0, dots: 3, calm: false, doing: null, flash: null, caption: '' };
const ANIMALS = [...STARTERS, ...AREA_IDS.flatMap((id) => area(id).prey), ...AREA_IDS.map((id) => area(id).boss)];
const widthOf = (words: string): number => wideIn(roleFor(1), words) * DOT;
const facing = (creature: Creature, foe: SpeciesId = 'wolf') => ({ you: fighter(creature, 'player'), foe: fighter(born(purebred(foe)), 'prey') });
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
const asCat = (fight: Fight): void => { Object.assign(fight.you, { creature: born(purebred('cat')) }); };
check('focus shows on the card before you spend it, and never past full', () => {
  assert.deepEqual([pips(3, false, asCat), pips(3, true, asCat), pips(5, true, asCat)], [[3, 6, 0], [3, 6, 2], [5, 6, 1]]);
  assert.deepEqual([pips(2, true), pips(5, true)], [[2, 6, 3], [5, 6, 1]]); // a good boy
});
check('a minotaur pays blood for a full charge, and its card shows all of it', () => {
  assert.deepEqual(pips(1, true, (fight) => { Object.assign(fight.you.creature, { secret: 'minotaur' }); }), [1, 6, 5]);
});
check('every move says what it does, with the charge its status needs', () => {
  for (const creature of ANIMALS.flatMap((id) => [born(purebred(id)), born(purebred(id), 0, ['venom', 'shock', 'stinger']), born(purebred(id), 0, ['dread', 'glow'])])) {
    const id = creature.genome.head;
    for (const move of movesOf(creature)) {
      const hint = hintFor(facing(creature), move);
      assert.ok(hint.length > 3, `${id} ${move}: ${hint}`);
      for (const line of linesIn(spoken(hint), CAPTION, widthOf)) assert.ok(widthOf(line) <= CAPTION, `${id} ${move}: ${line}`); // all of it on the screen at full size
      for (const status of inflicts(creature, move)) {
        const needs = ripeOf(creature, move, status);
        assert.ok(hint.includes(`${needs} charge`) || (needs === RULES.full && hint.includes('full charge')), `${id} ${move}: ${hint}`);
      }
    }
  }
});
check('a mutation shows on the move it changes', () => {
  const plain = born(purebred('dog'));
  assert.deepEqual(effectsFor(facing(plain), 'bite'), []);
  assert.deepEqual(effectsFor(facing(born(purebred('dog'), 0, ['venom'])), 'bite'), [{ word: 'poisons', status: 'poison', needs: RULES.ripe.poison }]);
});
const named = (duel: Pick<Fight, 'you' | 'foe'>, id: MoveId): string[] => effectsFor(duel, id).map(({ word }) => word);
check('a card names every status and says how far each number would move right now', () => {
  const dog = facing(born(purebred('dog')));
  assert.deepEqual(named(dog, 'call'), ['-2 Attack']);
  dog.foe.mods.attack = -2;
  assert.deepEqual(named(dog, 'call'), ['-1 Attack']);
  dog.foe.mods.attack = -3;
  assert.deepEqual(named(dog, 'call'), ['0 Attack']);
  assert.match(hintFor(dog, 'call'), /its attack can't go lower/);
  assert.deepEqual(named(facing(born(purebred('dog'), 0, ['dread'])), 'call'), ['frightens', '-2 Attack']);
});
const POWER = { move: 'bite', aim: 'body', focus: false } as const;
const bite = ({ you }: Pick<Fight, 'you'>, focus = false): number => Number(powerShown(you, { ...POWER, focus }));
check('the power on a card belongs to the move: 100 for a first bite, more with charge, focus and level, whoever bites', () => {
  const dog = facing(born(purebred('dog')));
  assert.deepEqual([bite(dog), bite(facing(born(purebred('elephant'))))], [100, 100]);
  assert.ok(bite(dog, true) > 100);
  assert.ok(bite(facing(born(purebred('dog'), RULES.kills[1]))) > 100);
  dog.you.charge.bite = RULES.full;
  assert.ok(bite(dog) > 100 && bite(dog) % 5 === 0);
  dog.you.charge.bite = RULES.start;
  dog.you.mods.attack = 2;
  assert.equal(bite(dog), 100);
  for (const move of ['guard', 'call'] as const) assert.equal(powerShown(dog.you, { ...POWER, move }), '');
});
const after = (kills: number) => killsFor(born(purebred('dog'), kills), 'bite');
check('a card has a skull for each kill the next level takes, filled as you make them, and none at the top', () => {
  const [one, two] = RULES.kills;
  assert.deepEqual([after(0), after(one), after(two - 1), after(two), after(RULES.kills[4])], [[0, one], [0, two - one], [two - one - 1, two - one], [0, RULES.kills[2] - two], [0, 0]]);
  assert.deepEqual(killsFor(born(purebred('dog')), 'call'), [0, 0]);
});
check('nothing said about a move counts kills', () => {
  for (const id of movesOf(born(purebred('dog')))) assert.doesNotMatch(hintFor(facing(born(purebred('dog'))), id), /kill/);
});
check('only moves that strike show a level', () => {
  const dog = born(purebred('dog'), RULES.kills[1]);
  assert.equal(levelShown(dog, 'bite'), 3);
  for (const id of movesOf(dog)) assert.equal(levelShown(dog, id) > 0, (moveOf(dog, id)?.power ?? 0) > 0, id);
});

const said = (prepare: (fight: Fight) => void, move: MoveId, foeMove: MoveId = 'guard'): string[] => {
  const { events, fight } = landed({ you: 'wolf', foe: 'moose', move, foeMove, prepare });
  return events.flatMap((event, i) => changesOf(event, events[i + 1]?.after ?? fight)).map(({ words }) => words);
};
check('a call says which number it moved and how far, for you and for the enemy', () => {
  assert.deepEqual(said(() => {}, 'call'), ['+2 Attack']);
  assert.deepEqual(said(() => {}, 'guard', 'call'), ['-2 Attack']);
  assert.deepEqual(said(({ you }) => { you.mods.attack = 2; }, 'call'), ['+1 Attack']);
  assert.deepEqual(said(({ you }) => { you.mods.attack = 3; }, 'call'), ["attack can't go higher"]);
});
check('statuses and changed numbers stay under the health bar, each explained, and stay on the screen', () => {
  const { you } = at(hunting(1, 'dog'), 'fight').fight;
  assert.deepEqual(tagsOf(you, 336), []);
  you.status.rage = 2;
  you.mods.attack = -2;
  assert.deepEqual(tagsOf(you, 336).map(({ words, hint }) => [words, hint]), [['rage', 'rage: does 35% more damage but cannot guard, 2 more turns'], ['attack -2', 'attack -2 for the rest of this fight']]);
  Object.assign(you.status, { bleed: 1, poison: 1, stun: 1, blind: 1, fear: 1 });
  for (const stat of ['defense', 'speed', 'dodge', 'senses'] as const) you.mods[stat] = -3;
  Object.assign(you, { edge: true, quick: true, waited: 3 });
  for (const left of [118, 226, 336]) {
    const all = tagsOf(you, left);
    for (const [i, { box: [x, y, w, h], words, mood }] of all.entries()) {
      assert.ok(x >= left && x + w <= left + 132 && y + h <= 115, `${words}: from ${x} to ${x + w}, down to ${y + h}`); // as wide as the health bar above it
      const spare = w - wideIn(roleFor(sizeIn(mood)), spoken(words)) * DOT;
      assert.ok(spare >= 6 && spare <= 9, `${words}: ${spare} left over`); // as wide as its own words
      for (const { box: [x2, y2, w2] } of all.slice(i + 1)) assert.ok(y2 !== y || x + w < x2 || x2 + w2 < x, words);
    }
  }
});

const lab = (mixing: boolean, choice: Partial<Choice>) => pageFor({ ...newGame(1), mixing, scene: { at: 'lab', parents: ['dog', 'cat'] } }, { ...UNDECIDED, ...choice }, STILL).widgets;
const titles = (widgets: readonly Widget[]): string[] => widgets.flatMap((widget) => (widget.kind === 'chip' ? [widget.title] : []));
check('the lab has one button to begin, and the way to everything else', () => {
  assert.deepEqual(titles(lab(true, { lab: true })), ['begin', 'back', 'brags', 'record', 'how to play']);
  assert.deepEqual(titles(lab(true, { lab: true, parents: ['dog', 'lynx'] })), ['Unholy Union', 'back', 'brags', 'record', 'how to play']);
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
  const { pips: squares, effects: [{ word } = { word: '' }] } = cardOf((fight) => {
    Object.assign(fight.intent, { shown: 'bite', move: 'bite' });
    fight.you.charge.guard = 2;
    fight.foe.charge.bite = coming;
  }, 'guard', { focus });
  return [word, ...squares];
};
check('guard shows its charge, nothing for focus, and gives nothing away about the coming blow', () => {
  assert.deepEqual([guarding(1), guarding(6), guarding(6, true)], [['', 2, 6, 0], ['', 2, 6, 0], ['', 2, 6, 0]]);
});
const guard = (focus: boolean, prepare: (fight: Fight) => void = () => {}) => cardOf(prepare, 'guard', { focus });
check('with focus on, the guard says why it gets none, and can still be used', () => {
  const none = /^focus does not work on a guard/;
  assert.match(guard(true).hint, none);
  assert.doesNotMatch(guard(false).hint, none);
  assert.deepEqual(guard(true).press, { kind: 'act', action: { do: 'turn', plan: { move: 'guard', aim: 'body', focus: false } } });
  const raging = guard(true, ({ you }) => { you.status.rage = 2; }); // then it cannot guard at all
  assert.deepEqual([raging.press, none.test(raging.hint)], [null, false]);
});
check('nothing under the enemy says what is coming', () => {
  const { widgets } = pageFor(hunting(1, 'dog'), UNDECIDED, STILL);
  assert.ok(!widgets.some((widget) => 'hint' in widget && widget.hint.includes('coming next')));
});
const settings = (desk: Choice['desk'], quiet = { sound: false, music: false }) => cardsIn(pageFor(hunting(1, 'dog'), { ...UNDECIDED, desk }, { ...STILL, player: 'Mo', quiet }).widgets).map(({ title, note, press }) => [title, note, press]);
check('the settings hold the sound, the music, the player and starting over, and ask before anything is lost', () => {
  assert.deepEqual(settings('open'), [['sound', 'on', { kind: 'sound' }], ['music', 'on', { kind: 'music' }], ['Mo', '', { kind: 'who' }], ['rename', '', { kind: 'desk', to: 'rename' }], ['delete', '', { kind: 'desk', to: 'forget' }], ['restart', '', { kind: 'desk', to: 'sure' }], ['how to play', '', { kind: 'desk', to: 'howto' }], ['credits', '', { kind: 'credits' }], ['back', '', { kind: 'desk', to: 'shut' }]]);
  assert.deepEqual(settings('open', { sound: true, music: false }).slice(0, 2).map(([, note]) => note), ['off', 'on']);
  assert.deepEqual(settings('sure'), [['restart', '', { kind: 'restart' }], ['back', '', { kind: 'desk', to: 'open' }]]);
  assert.deepEqual(settings('forget'), [['delete', '', { kind: 'forget' }], ['back', '', { kind: 'desk', to: 'open' }]]);
});

const chipsIn = (widgets: readonly Widget[]) => widgets.filter((widget) => widget.kind === 'chip');
check('each mutation says what it is called, where it grows, what it does and what it costs', () => {
  for (const id of MUTATION_IDS) {
    const game = onMap();
    const { run, self } = at(game, 'map');
    const cost = mutationCost(self);
    Object.assign(run, { offer: [id], dna: id === 'venom' ? cost - 1 : cost });
    const { name, part, text } = mutation(id);
    const chip = chipsIn(pageFor(game, UNDECIDED, STILL).widgets).find(({ gene }) => gene?.id === id);
    assert.deepEqual([chip?.title, chip?.note, chip?.price], [`${part}: ${spoken(name)}`, text, id === 'venom' ? `${cost - 1} of ${cost} DNA` : `${cost} DNA`]);
  }
});
check('healing is green and stands apart from the mutations', () => {
  const chips = chipsIn(pageFor(onMap(), UNDECIDED, STILL).widgets);
  const heal = chips.find(({ title }) => title.startsWith('heal'));
  assert.equal(heal?.kin, 'heal');
  for (const shade of [KINS.heal.face, SHUT.heal.face]) {
    const [red = 0, green = 0, blue = 0] = [1, 3, 5].map((from) => Number.parseInt(shade.slice(from, from + 2), 16));
    assert.ok(green > 1.2 * Math.max(red, blue), shade);
  }
  const genes = chips.filter(({ gene }) => gene !== null);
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

const light = (shade: string): number => {
  const [red = 0, green = 0, blue = 0] = [1, 3, 5].map((from) => Number.parseInt(shade.slice(from, from + 2), 16) / 255).map((v) => (v <= 0.04 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
};
check('the words on every button can be read', () => {
  for (const { face, ink } of [...Object.values(MOVES), ...Object.values(AREAS), ...Object.values(GROWTHS), ...Object.values(KINS), ...Object.values(SHUT), STONE, ...Object.values(PARTS_AS), BROKEN, PLAQUE, ...Object.values(LOOKS).map((look) => look.skin)]) {
    const [dark = 0, bright = 0] = [light(face), light(ink)].toSorted((a, b) => a - b);
    assert.ok((bright + 0.05) / (dark + 0.05) >= 4.5, `${ink} on ${face}`);
  }
});
check('everything that takes hold does so at one charge, and only a call has two of them: it has no skulls where the second would stand', () => {
  for (const creature of ANIMALS.flatMap((id) => [born(purebred(id)), born(purebred(id), 0, ['dread', 'glow']), born(purebred(id), 0, ['venom', 'shock', 'stinger']), born(purebred(id), 0, ['saw', 'shock', 'club'])])) {
    for (const id of movesOf(creature)) {
      const { effects, kills } = cardOf((fight) => { Object.assign(fight.you, { creature }); }, id);
      const flags = flagsOf(effects);
      assert.ok(flags.length <= 1 && (flags.every(({ words }) => words.length === 1) || kills[1] === 0), `${creature.genome.head} ${id}`);
    }
  }
});
const signs = (widgets: readonly Widget[]) => cardsIn(widgets).flatMap((card) => (signOn(card) === null ? [] : [[card.title, signOn(card)]]));
check('the map shows where your last body lies, and other buttons have no picture', () => {
  const map = onMap();
  assert.deepEqual(signs(pageFor(map, UNDECIDED, STILL).widgets), []);
  const grave = { area: 'woods', creature: at(map, 'map').self.creature } as const;
  assert.deepEqual(signs(pageFor(Object.assign(map, { grave }), UNDECIDED, STILL).widgets), [['Woods', 'bone']]);
});
check('an area that is beaten is grey, and none has tick marks', () => {
  const map = onMap();
  at(map, 'map').run.beaten.woods = 1;
  const areas = cardsIn(pageFor(map, UNDECIDED, STILL).widgets);
  assert.deepEqual(areas.map(({ place, press, pips: [, all] }) => [place, press === null, all]), AREA_IDS.map((id) => [`wild ${id}`, id === 'woods', 0]));
});
