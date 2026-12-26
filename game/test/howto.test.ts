import assert from 'node:assert/strict';
import { RULES } from '../src/rules/balance.ts';
import { CARRIES } from '../src/rules/crossing.ts';
import { act, newGame } from '../src/rules/game.ts';
import type { Game } from '../src/rules/game.ts';
import { TELLS } from '../src/rules/moves.ts';
import { secret, SECRET_IDS } from '../src/rules/secrets.ts';
import { area, AREA_IDS, species, STARTERS } from '../src/rules/species.ts';
import type { SpeciesId } from '../src/rules/species.ts';
import { DOT } from '../src/ui/dots.ts';
import { hasLetter, roleFor, wideIn } from '../src/ui/glyphs.ts';
import { sheets } from '../src/ui/howto.ts';
import type { Lesson } from '../src/ui/howto.ts';
import { lean } from '../src/ui/lean.ts';
import { UNDECIDED } from '../src/ui/page.ts';
import type { Choice } from '../src/ui/page.ts';
import { pageFor } from '../src/ui/pages.ts';
import { points } from '../src/ui/points.ts';
import { NO_RECORDS } from '../src/ui/records.ts';
import { fresh, names, seat, store, unseat } from '../src/ui/seats.ts';
import { linesFit, shapeOf, wrapped } from '../src/ui/sheet.ts';
import { remember } from '../src/ui/store.ts';
import type { Widget } from '../src/ui/widgets.ts';
import { at, check, finish, hunting, ruled } from './arena.ts';

const STILL = { tick: 0, dots: 3, calm: false, doing: null, flash: null, caption: '' };
const OPEN = { kind: 'desk', to: 'howto' } as const;
const LAB = { kind: 'desk', to: 'lab howto' } as const;
const SHUT = { kind: 'desk', to: 'shut' } as const;
const everySheet = () => [...sheets('game'), ...sheets('lab')];
const wordsOf = (lesson: Lesson): string => everySheet().flatMap(({ notes }) => notes).find((note) => note.lesson === lesson)?.words ?? '';

// Each rule set to something the game would never use, and what the sheet has to say then.
const SAID: readonly (readonly [Lesson, object, string])[] = [
  ['charge', { full: 9 }, 'The 9 bars'], ['charge', { chargeBase: 0, chargeStep: 1, start: 4 }, '50% more damage than with 4'],
  ['guard', { counter: 7 }, 'your other moves gain 7 extra charge'], ['guard', { through: 0.71 }, 'you take 71% of the damage'],
  ['card', { fullAim: 0.71 }, 'bars add 71% to it'], ['card', { full: 9 }, 'All 9 bars'],
  ['card', { spread: { least: 0.21, most: 0.71 } }, 'between 21% and 71%'], ['dodge', { leastHit: 0.07 }, 'never goes below 7% unless the enemy is blind'],
  ['aim', { aimed: 0.71 }, 'only 71% of that'], ['aim', { broken: 0.23 }, 'is 23% as strong'],
  ['focus', { focusCharge: 7 }, 'the move you pick 7 more charge'], ['focus', { focusGuard: 7 }, 'or 7 for a guard'],
  ['focus', { focus: 8 }, 'You get 8 focus'],
  ['focus', { chargeBase: 0, chargeStep: 1, start: 2 }, 'from 2 bars to 4 is 100% more damage'], ['senses', { aim: { ...RULES.aim, bite: 0.71 } }, 'a bite hits 71% of the time'],
  ['level', { kills: [2, 5, 9] }, 'needs 2 skulls to reach level 2. The next levels need 3 and 4 more'], ['level', { kills: [2, 5, 9] }, 'Level 4 is the highest'], ['level', { level: 0.71 }, 'adds 71% damage'], ['level', { specialCharge: 5 }, 'needs 5 bars before you can use it'],
  ['health', { base: 0 }, '25% less'], ['attack', { base: 0 }, '33% more'], ['defense', { base: 0 }, '25% less'], // 3 and 4 are then all there is
  ['dodge', { aimStep: 0.17 }, '17% off'], ['senses', { aimStep: 0.17 }, 'Each point more adds 17%'], ['senses', { keen: 0.07 }, '7% to your chance of a critical hit'],
  ['senses', { luckMost: 0.71 }, 'up to 71%'], ['senses', { critical: 7 }, '7 times the damage'],
  ['lick', { lick: 0.71 }, '71% of your full health back'], ['lick', { lick: 0.71 }, 'hurt part gets 71% back'], ['feast', { feast: 7 }, 'get 7 DNA'],
  ['stalk', { stalk: 1 }, 'with 1 more charge than usual'], ['charge', { start: 4, apart: 2 }, 'have 2, 4 and 6 charge, in random order. Other moves have 4'], ['watch', { start: 4, apart: 2 }, 'one of its attacks starts with 6'],
  ['dna', { rally: { cost: 17 } }, '17 DNA brings your last stand back'],
  ['dna', { heal: { cost: 7, amount: 0.71 } }, '7 DNA gives you 71% of your full health back'], ['dna', { heal: { cost: 7, amount: 0.71 } }, 'hurt part gets 71% back'], ['dna', { mend: { cost: 7 } }, 'mending it costs 7 DNA'], ['dna', { mutate: [71, 82] }, 'costs 71 DNA, the second costs 82'], ['dna', { bossDna: 7 }, 'gives you 7 DNA'],
  ['death', { body: 7 }, 'get 7 DNA'],
];
check('change a rule and how to play says the new number', () => {
  for (const [lesson, changed, said] of SAID) {
    assert.ok(!wordsOf(lesson).includes(said), `${lesson} already says ${said}`);
    ruled(changed, () => { assert.ok(wordsOf(lesson).includes(said), `${said}: ${wordsOf(lesson)}`); });
  }
});
check('the two stances it describes are the ones the enemy takes', () => {
  assert.deepEqual([TELLS.bite, TELLS.guard], ['head low, jaws parted', 'leaning away']); // changed? then change the sentence under "Watch the enemy" too
});
const widthOf = (words: string): number => wideIn(roleFor(1), words) * DOT;
check('every sentence fits its row at full size, in letters the game has', () => {
  for (const { notes } of everySheet()) for (const { title, words } of notes) {
    const { room } = shapeOf(notes.length);
    const lines = wrapped(words, room, widthOf);
    assert.equal(lines.join(' '), words);
    assert.ok(lines.length <= linesFit(notes.length), `${title}: ${lines.length} lines`);
    for (const line of lines) assert.ok(widthOf(line) <= room, line);
    for (const letter of words) assert.ok(hasLetter(roleFor(1), letter), `no ${letter}`);
  }
});

const pressesIn = (widgets: readonly Widget[]): [string, unknown][] => widgets.flatMap((widget): [string, unknown][] => ('press' in widget ? [[widget.label, widget.press]] : []));
const sheetAt = (sheet: number, about: 'game' | 'lab') => pageFor(hunting(1, 'dog'), { ...UNDECIDED, desk: about === 'game' ? 'howto' : 'lab howto', sheet }, STILL);
check('each sheet is read aloud in full, a click goes on to the next, and the last one closes', () => {
  for (const about of ['game', 'lab'] as const) for (const [i, { title, notes }] of sheets(about).entries()) {
    const all = sheets(about);
    const { widgets, alt } = sheetAt(i, about);
    const last = i === all.length - 1;
    const presses = new Map(pressesIn(widgets));
    assert.ok(alt.includes(about === 'game' ? `${i + 1} of 5. ${title}` : `How to play. ${title}`));
    for (const note of notes) assert.ok(alt.includes(`${note.title}: ${note.words}`), note.title);
    const anywhere = widgets.find((widget) => widget.kind === 'spot');
    assert.deepEqual([anywhere?.box, anywhere?.press], [[0, 0, 480, 270], last ? SHUT : { kind: 'sheet', at: i + 1 }]);
    assert.deepEqual(presses.get('close'), SHUT);
    assert.deepEqual([presses.get('previous page'), presses.get('next page')], [i === 0 ? undefined : { kind: 'sheet', at: i - 1 }, last ? undefined : { kind: 'sheet', at: i + 1 }]);
  }
});
check('how to play has five pages and not a word about the lab, whose own page is behind the button in the lab', () => {
  assert.deepEqual([sheets('game').length, sheets('lab').length], [5, 1]);
  assert.ok(!/\blab\b|\bpods?\b|unholy union/i.test(JSON.stringify(sheets('game'))));
  const inLab: Choice = { ...UNDECIDED, lab: true };
  const open = { ...newGame(1), mixing: true };
  const button = (choice: Choice) => pageFor(open, choice, STILL).widgets.flatMap((widget) => ('press' in widget && widget.label === 'how to play' && widget.press?.kind === 'desk' ? [widget.press] : []));
  assert.deepEqual([button(UNDECIDED), button(inLab)], [[OPEN], [LAB]]);
  const there = lean(LAB, inLab);
  assert.match(pageFor(open, there, STILL).alt, /^How to play\. The lab and the Unholy Union\./);
  const back = lean(SHUT, there);
  assert.deepEqual([back.desk, back.lab], ['shut', true]); // closing it leaves you in the lab
});
check('how to play explains the game and names no animal', () => {
  const told = everySheet().flatMap(({ title, notes }) => [title].concat(notes.flatMap((note) => [note.title, note.words]))).join(' ');
  const animals = [...STARTERS, ...AREA_IDS.flatMap((id) => area(id).prey), ...AREA_IDS.map((id) => area(id).boss)].map((id) => species(id).name);
  assert.equal(animals.length, 48);
  for (const name of [...animals, ...SECRET_IDS.map((id) => secret(id).name)]) assert.ok(!new RegExp(`\\b${name}s?\\b`, 'i').test(told), name);
});
check('it always opens on the first sheet', () => {
  const third = lean({ kind: 'sheet', at: 2 }, lean(OPEN, UNDECIDED));
  assert.deepEqual([third.desk, third.sheet], ['howto', 2]);
  assert.equal(lean(OPEN, lean(SHUT, third)).sheet, 0);
});
check('it opens from the start screen and from the settings, also in the middle of a fight', () => {
  const start = pageFor(newGame(1), UNDECIDED, STILL).widgets;
  const settings = pageFor(hunting(1, 'dog'), { ...UNDECIDED, desk: 'open' }, STILL).widgets;
  for (const widgets of [start, settings]) {
    const [card, ...more] = widgets.filter((widget) => (widget.kind === 'card' || widget.kind === 'chip') && widget.title === 'how to play');
    assert.ok(card !== undefined && 'press' in card && more.length === 0);
    assert.deepEqual(card.press, OPEN);
    for (const widget of widgets) if (widget.kind === 'card') assert.ok(widget.box[1] + widget.box[3] <= 268, widget.title); // all of it on the screen
  }
});

// ---------- the three choices after a win ----------
type Hurt = { readonly hp: number; readonly tail?: number };
const wonBy = (id: SpeciesId, { hp, tail = 1 }: Hurt): Game => {
  const game = finish(hunting(1, id));
  const { self } = at(game, 'spoils');
  self.hp = hp;
  self.parts.tail = tail;
  return game;
};
const cardIn = (game: Game, title: string): { readonly note: string; readonly hint: string } => {
  const card = pageFor(game, UNDECIDED, STILL).widgets.find((widget) => widget.kind === 'card' && widget.title === title);
  assert.ok(card?.kind === 'card');
  return card;
};
const promised = (words: string): number => Number(/\d+/.exec(words)?.[0] ?? 0);
const lickedBy = (id: SpeciesId, hurt: Hurt): void => {
  const game = wonBy(id, hurt);
  const { note, hint } = cardIn(game, 'lick wounds');
  const { fight: { you } } = at(act(game, { do: 'lick' }), 'fight');
  assert.equal(note.includes('health') ? promised(note) : 0, points(you.hp) - points(hurt.hp), `${id} ${note}`);
  assert.ok(!note.includes('health') || hint.includes(`${points(you.hp)} of 100`), hint);
  const { tail = 1 } = hurt;
  assert.equal(/your tail heals/i.test(hint), tail > 0 && tail < 1);
  if (tail === 0) assert.equal(you.parts.tail, 0);
  else if (tail < 0.5) assert.equal(Math.round((you.parts.tail - tail) * 100), Number(/by up to (\d+)%/.exec(hint)?.[1])); // too badly hurt to heal completely
};
check('lick wounds heals exactly what its card says', () => {
  for (const id of ['dog', 'pig'] as const) for (const hp of [0.004, 0.42, 0.777, 0.9, 1]) for (const tail of [0, 0.2, 1]) lickedBy(id, { hp, tail });
  ruled({ lick: 0.11 }, () => { lickedBy('dog', { hp: 0.42, tail: 0.2 }); });
  assert.deepEqual([1, 0.2].map((tail) => cardIn(wonBy('dog', { hp: 1, tail }), 'lick wounds').note), ['nothing to heal', '+35% hurt parts']);
});
const fed = (id: SpeciesId): number => {
  const game = wonBy(id, { hp: 1 });
  at(game, 'spoils').run.dna = 5;
  const { note, hint } = cardIn(game, 'feast');
  const { run: { dna } } = at(act(game, { do: 'feast' }), 'fight');
  assert.deepEqual([promised(note), promised(hint)], [dna - 5, dna]);
  return dna - 5;
};
check('feast gives exactly the DNA its card says', () => {
  assert.equal(fed('goat'), fed('dog') + 1);
  ruled({ feast: 7 }, () => { assert.equal(fed('dog'), 7); });
});
const stalked = (): void => {
  const game = wonBy('dog', { hp: 1 });
  const { note, hint } = cardIn(game, 'stalk');
  const { fight: { you: { charge } } } = at(act(game, { do: 'stalk' }), 'fight');
  assert.deepEqual([promised(note), promised(hint)], [charge.call - RULES.start, charge.call - RULES.start]); // every fight starts with 3 on a call; the three attacks differ
};
check('stalk gives exactly the charge its card says, never past full', () => {
  stalked();
  ruled({ stalk: 1 }, stalked);
  ruled({ stalk: 9 }, stalked);
});

check('only a name that never played here is new', () => {
  for (const name of names()) unseat(name);
  assert.equal(seat('mo').isNew, true);
  store('mo', { saved: fresh(), game: newGame(3), records: NO_RECORDS, pool: [] });
  assert.deepEqual([seat('mo').isNew, seat('will').isNew], [false, true]);
  remember('dogwolfshittyboy-players', 'mo:1-1 5 0/// 0///'); // the rules changed, so the run is gone, but not the player
  assert.deepEqual([seat('mo').outdated, seat('mo').isNew], [true, false]);
  unseat('mo');
  remember('dogwolfshittyboy-game', '6 77 0 3 2'); // a game from before there were names
  assert.equal(seat('mo').isNew, false);
  remember('dogwolfshittyboy-game', '');
});
check('where to hit names every stat that a hurt part weakens', () => {
  for (const part of ['head', 'legs', 'tail'] as const) assert.ok(wordsOf('aim').includes(`the ${part} its ${CARRIES[part].join(' and ')}`), part);
});
check('a sentence fills each line before it starts the next, and loses no word', () => {
  assert.deepEqual(wrapped('one two three four five', 13, (words) => words.length), ['one two three', 'four five']);
  assert.deepEqual(wrapped('one two', 13, (words) => words.length), ['one two']);
});
