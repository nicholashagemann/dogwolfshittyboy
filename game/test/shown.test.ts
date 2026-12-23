import assert from 'node:assert/strict';
import { RULES } from '../src/rules/balance.ts';
import { born, purebred } from '../src/rules/creature.ts';
import type { Creature } from '../src/rules/creature.ts';
import { begin, fighter } from '../src/rules/fight.ts';
import type { Fight, Fighter } from '../src/rules/fight.ts';
import { newGame } from '../src/rules/game.ts';
import type { Game } from '../src/rules/game.ts';
import { secret, SECRET_IDS } from '../src/rules/secrets.ts';
import type { SecretId } from '../src/rules/secrets.ts';
import { area, AREA_IDS } from '../src/rules/species.ts';
import type { SpeciesId } from '../src/rules/species.ts';
import { flagsOf } from '../src/ui/attack.ts';
import { fightPage } from '../src/ui/duel.ts';
import { effectsFor, hintFor, killsFor } from '../src/ui/facts.ts';
import { lettersFor } from '../src/ui/letters.ts';
import { wanted } from '../src/ui/home.ts';
import { UNDECIDED } from '../src/ui/page.ts';
import type { Choice, Showing } from '../src/ui/page.ts';
import { pageFor } from '../src/ui/pages.ts';
import { tagsOf } from '../src/ui/tags.ts';
import type { Widget } from '../src/ui/widgets.ts';
import { at, check, hunting, landed } from './arena.ts';
import type { Setup } from './arena.ts';

// Do the screens say what an ability is, what it is doing, and what it cannot do?
const STILL: Showing = { tick: 0, dots: 3, calm: false, doing: null, flash: null, caption: '' };
const special = (id: SecretId): Creature => born(wanted({ parents: secret(id).pair, build: 0 }));
const master = (creature: Creature): Creature => ({ ...creature, xp: { ...creature.xp, bite: RULES.kills.at(-1) ?? 0 } });
const screen = (you: Creature, foe: SpeciesId = 'bison', prepare: (fight: Fight) => void = () => {}, choice: Partial<Choice> = {}, found: Game['found'] = []): readonly Widget[] => {
  const game: Game = { ...hunting(1, 'dog'), found };
  const fight = begin({ seed: 1 }, fighter(you, 'player'), fighter(born(purebred(foe)), 'prey'));
  prepare(fight);
  return fightPage(game, { ...at(game, 'fight'), fight }, { ...UNDECIDED, ...choice }, STILL).widgets;
};
const cards = (widgets: readonly Widget[]): string[] => widgets.flatMap((widget) => (widget.kind === 'card' ? [widget.icon] : []));
const hints = (widgets: readonly Widget[]): string[] => widgets.flatMap((widget) => (widget.kind === 'spot' ? [widget.hint] : []));

check('a trait or a special cross has no card for a special move, and its name says what it can do', () => {
  for (const id of ['moose', 'cougar', 'zebra', 'camel'] as const) assert.ok(!cards(screen(born(purebred(id)))).includes('special'), id);
  assert.ok(cards(screen(born(purebred('lynx')))).includes('special'));
  for (const id of SECRET_IDS) {
    const widgets = screen(special(id), 'bison', () => {}, {}, [id]);
    assert.ok(!cards(widgets).includes('special'), id);
    assert.ok(hints(widgets).includes(`${secret(id).ability} - ${secret(id).text}`), id);
    assert.ok(hints(screen(special(id))).includes('???'), id);
  }
});

const labWith = (parents: Choice['parents'], found: Game['found']): readonly Widget[] => pageFor({ ...newGame(1), mixing: true, found }, { ...UNDECIDED, parents }, STILL).widgets;
const said = (widgets: readonly Widget[]): string[] => widgets.flatMap((widget) => (widget.kind === 'words' ? [widget.words] : []));
check('in the lab a special pair is a mystery until it is made, and has no senses to choose', () => {
  assert.ok(said(labWith(['dog', 'wolf'], [])).includes('???'));
  assert.ok(!said(labWith(['dog', 'wolf'], [])).some((words) => words.includes('dogwolf')));
  assert.deepEqual(said(labWith(['dog', 'wolf'], ['dogwolf'])).toSorted(), ['dog + wolf = dogwolf', `${secret('dogwolf').ability} - ${secret('dogwolf').text}`]);
  assert.ok(!cards(labWith(['dog', 'wolf'], ['dogwolf'])).includes('eye'));
  assert.ok(cards(labWith(['dog', 'lynx'], [])).includes('eye'));
});

const labels = (creature: Creature, prepare: (you: Fighter) => void): string[] => {
  const you = fighter(creature, 'player');
  prepare(you);
  return tagsOf(you, 0).map(({ words }) => words);
};
check('what an ability is doing, or has used up, stands under the health', () => {
  const plain = born(purebred('dog'));
  assert.deepEqual(labels(plain, () => {}), []);
  assert.deepEqual(labels(plain, (you) => { you.waited = 2; }), []); // everyone waits, but only a cougar gains by it
  assert.deepEqual(labels(born(purebred('cougar')), (you) => { you.waited = 2; }), [`waited +${Math.round(RULES.patience * 200)}%`]);
  assert.deepEqual(labels(born(purebred('moose')), (you) => { you.shed = true; }), ['shed']);
  assert.deepEqual(labels(born(purebred('camel')), (you) => { you.drank = true; }), ['hump used']);
  assert.deepEqual(labels(plain, (you) => { you.raged = true; }), ['rage used']);
  assert.deepEqual(labels(special('phantom'), (you) => { you.edge = true; }), ['on edge']);
  assert.deepEqual(labels(special('blur'), (you) => { you.quick = true; }), ['twice next']);
  assert.deepEqual((['not yet', 'now', 'spent'] as const).map((ringing) => labels(special('headbanger'), (you) => { you.ringing = ringing; })), [[], ['stuns next'], ['stun used']]);
  assert.deepEqual(labels(special('awakening'), (you) => { you.awake = true; }), ['woken up']);
});

check('claws say that an aimed blow loses less', () => {
  const duel = { you: fighter(born(purebred('cat')), 'player'), foe: fighter(born(purebred('wolf')), 'prey') };
  assert.ok(effectsFor(duel, 'leg').some(({ word, needs }) => word === 'precise' && needs === 0));
  assert.match(hintFor(duel, 'leg'), /^aimed blows lose less/);
});

check('every signature move marks something at full charge', () => {
  for (const id of AREA_IDS.map((each) => area(each).boss)) {
    const duel = { you: fighter(born(purebred(id)), 'player'), foe: fighter(born(purebred('wolf')), 'prey') };
    assert.ok(flagsOf(effectsFor(duel, 'special')).some(({ needs }) => needs === RULES.full), id);
  }
});

const aims = (widgets: readonly Widget[]) => widgets.flatMap((widget) => (widget.kind === 'chip' && ['head', 'body', 'legs', 'tail'].includes(widget.title) ? [{ part: widget.title, on: widget.on, open: widget.press !== null }] : []));
check('nothing but the body can be picked on a zebra, or while you are blind', () => {
  const closed = [{ part: 'head', on: false, open: false }, { part: 'body', on: true, open: true }, { part: 'legs', on: false, open: false }, { part: 'tail', on: false, open: false }];
  const dog = born(purebred('dog'));
  assert.deepEqual(aims(screen(dog, 'zebra', () => {}, { aim: 'legs' })), closed);
  assert.deepEqual(aims(screen(dog, 'bison', ({ you }) => { you.status.blind = 2; }, { aim: 'legs' })), closed);
  assert.ok(aims(screen(dog, 'bison', () => {}, { aim: 'legs' })).every(({ part, on, open }) => open && on === (part === 'legs')));
  const strikes = screen(dog, 'zebra', () => {}, { aim: 'legs' }).filter((widget) => widget.kind === 'card' && widget.icon === 'bite');
  assert.ok(strikes.length === 1 && strikes.every((widget) => widget.kind === 'card' && widget.press !== null)); // an old aim does not lock your moves
});

const told = (setup: Setup): string[] => {
  let was: Fight | null = null;
  const { events, fight } = landed({ ...setup, prepare: (ready) => { setup.prepare?.(ready); was = structuredClone(ready); } });
  return events.flatMap((event, i) => {
    const before: Fight | null = i === 0 ? was : events[i - 1]?.after ?? null;
    assert.ok(before !== null);
    return lettersFor(event, before, events[i + 1]?.after ?? fight).map(({ words }) => words);
  });
};
const legs = (foe: SpeciesId): string[] => told({ you: 'wolf', foe, move: 'bite', aim: 'legs', prepare: ({ foe: it }) => { it.parts.legs = 0.01; } });
check('a fight says when the antlers break', () => {
  assert.ok(legs('moose').includes('shed') && !legs('moose').includes('legs broken'));
  assert.ok(legs('bison').includes('legs broken') && !legs('bison').includes('shed'));
});

check('a dogwolf has a seventh level to go for, and nobody else', () => {
  assert.deepEqual(killsFor(master(special('dogwolf')), 'bite'), [0, RULES.seventh - (RULES.kills.at(-1) ?? 0)]);
  assert.deepEqual(killsFor(master(born(purebred('wolf'))), 'bite'), [0, 0]);
});
