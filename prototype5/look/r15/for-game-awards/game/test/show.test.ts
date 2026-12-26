import assert from 'node:assert/strict';
import { born, purebred } from '../src/rules/creature.ts';
import type { Fight } from '../src/rules/fight.ts';
import { act, options } from '../src/rules/game.ts';
import type { Game } from '../src/rules/game.ts';
import { mutation, STATUSES } from '../src/rules/moves.ts';
import type { MutationId, Status } from '../src/rules/moves.ts';
import { AREA_IDS } from '../src/rules/species.ts';
import { deathOf, moodAt, paintDeath } from '../src/ui/death.ts';
import { deathPage, fightPage } from '../src/ui/duel.ts';
import { DRIPPED } from '../src/ui/extinct.ts';
import { faceAt, showOff } from '../src/ui/levelup.ts';
import { anchorOf, burstsFor, fearAfter, motesOf, shownMoods } from '../src/ui/moods.ts';
import type { Burst } from '../src/ui/moods.ts';
import { BEATS, hurry, newsOf, SILENT, tell } from '../src/ui/news.ts';
import type { News, Ticker } from '../src/ui/news.ts';
import { points } from '../src/ui/points.ts';
import { aimAfter, UNDECIDED } from '../src/ui/page.ts';
import type { Showing } from '../src/ui/page.ts';
import { advance, effectsOf, show } from '../src/ui/playback.ts';
import { FLINCH } from '../src/ui/reaction.ts';
import type { Playback } from '../src/ui/playback.ts';
import { at, check, choose, finish, hunting, landed, onMap, SEEDS, turn } from './arena.ts';

const STILL: Showing = { tick: 0, dots: 3, calm: false, doing: null, flash: null, caption: '' };
const kinds = (news: readonly News[]): string[] => news.map(({ kind }) => kind);
const atBoss = (): Game => {
  const game = hunting(1, 'dog');
  const { hunt } = at(game, 'fight');
  hunt.step = 3;
  return game;
};

// ---------- levels ----------
check('the first kill with a move turns nip into bite', () => {
  const before = hunting(1, 'dog');
  const [news] = newsOf(before, finish(before));
  assert.ok(news?.kind === 'move' && news.up);
  assert.deepEqual([news.id, news.from, news.to, news.level], ['bite', 'nip', 'bite', 2]);
  assert.equal(faceAt(news, BEATS.turned - 1).title, 'nip');
  assert.equal(faceAt(news, BEATS.turned).title, 'bite');
});
check('a kill that is not enough only fills a pip, and nobody shows off', () => {
  const before = hunting(1, 'dog');
  at(before, 'fight').fight.you.creature.xp.bite = 1;
  const [news] = newsOf(before, finish(before));
  assert.ok(news?.kind === 'move' && !news.up);
  assert.deepEqual(news.pips, [0, 1, 2]);
  assert.deepEqual([faceAt(news, 0).pips, faceAt(news, BEATS.pip).pips], [[0, 2], [1, 2]]);
  for (let t = 0; t < 40; t++) assert.equal(showOff({ list: [news], t }).kind, 'waiting');
});
check('after a boss the move goes first, then the animal, then the words', () => {
  const before = atBoss();
  at(before, 'fight').fight.you.focus = 0; // so there is something to say: it is full again
  const news = newsOf(before, finish(before));
  assert.deepEqual(kinds(news), ['move', 'animal', 'words']);
  assert.deepEqual(news[1], { kind: 'animal', level: 2, creature: news[1]?.kind === 'animal' ? news[1].creature : null });
});
const unlocked = (beaten: number, mixing = false): boolean => {
  const before = { ...atBoss(), mixing };
  const { run, hunt } = at(before, 'fight');
  AREA_IDS.filter((id) => id !== hunt.area).slice(0, beaten).forEach((id) => { run.beaten[id] = 1; });
  return newsOf(before, finish(before)).some((news) => news.kind === 'words' && news.words === 'unlocked: Unholy Union, on the start page. How to play in the lab explains it');
};
check('the boss of the sixth area opens Unholy Union, and it is said once', () => {
  assert.deepEqual([unlocked(0), unlocked(4), unlocked(5), unlocked(5, true)], [false, false, true, false]);
});
check('the animal stops growing at level six', () => {
  const before = atBoss();
  const { run } = at(before, 'fight');
  Object.assign(run.beaten, { woods: 1, mountains: 1, jungle: 1, savanna: 1, tundra: 1, delta: 1 });
  assert.ok(!kinds(newsOf(before, finish(before))).includes('animal'));
});
const told = (mutations: readonly MutationId[]): string[] => {
  const before = hunting(1, 'dog');
  const { hunt } = at(before, 'fight');
  before.grave = { area: hunt.area, step: hunt.step, killer: 'wolf', genome: purebred('dog'), secret: null, mutations, broken: [] };
  return newsOf(before, finish(before)).flatMap((news) => (news.kind === 'words' ? [news.words] : []));
};
check('getting your last body back is news, with the mutation it gave you', () => {
  assert.deepEqual(told([]), ['your last body: DNA']);
  assert.deepEqual(told(['venom']), [`your last body: DNA, ${mutation('venom').name}`]);
  assert.deepEqual(told(['venom', 'saw', 'club']), ['your last body: DNA']); // then you choose
});
check('a new life is not news', () => { assert.deepEqual(newsOf(hunting(1, 'dog'), onMap(2, 'cat')).filter(({ kind }) => kind !== 'words'), []); });
check('news is told once, in order, and pressing on never swallows what is told in words', () => {
  const list: News[] = [{ kind: 'animal', level: 2, creature: born(purebred('dog')) }, { kind: 'words', words: 'a' }];
  let ticker: Ticker = { list, t: 0 };
  const seen: string[] = [];
  for (let i = 0; i < 80; i++) {
    const [first] = ticker.list;
    if (first !== undefined && ticker.t === 0) seen.push(first.kind);
    ticker = tell(ticker);
  }
  assert.deepEqual([seen, ticker], [['animal', 'words'], SILENT]);
  assert.deepEqual(kinds(hurry({ list, t: 3 }, []).list), ['words']);
});

// ---------- statuses ----------
const with3 = (...on: readonly Status[]): Record<Status, number> => ({ bleed: 0, poison: 0, stun: 0, blind: 0, fear: 0, rage: 0, ...Object.fromEntries(on.map((name) => [name, 2])) });
check('two statuses show together, three take turns and all get one', () => {
  assert.deepEqual(shownMoods(with3('bleed', 'fear'), 5), ['bleed', 'fear']);
  const seen = new Set<Status>();
  for (let tick = 0; tick < 60; tick++) {
    const now = shownMoods(with3('bleed', 'fear', 'rage'), tick);
    assert.equal(now.length, 1);
    for (const each of now) seen.add(each);
  }
  assert.equal(seen.size, 3);
});
check('nothing round the head covers the eyes, where a feint glints', () => {
  const ticks = Array.from({ length: 60 }, (_, i) => i);
  for (const status of STATUSES.filter((name) => anchorOf(name) === 'head'))
    for (const [x, y, size] of ticks.flatMap((tick) => motesOf(status, tick))) assert.ok(Math.hypot(x, y) - size > 14, `${status} at ${x},${y}`);
});
check('specks hang around it only while it stands still', () => {
  const scene = at(hunting(1, 'dog'), 'fight');
  scene.fight.you.status.bleed = 2;
  const game = { ...hunting(1, 'dog'), scene };
  const moods = (doing: Showing['doing']): readonly Status[] | undefined => fightPage(game, scene, UNDECIDED, { ...STILL, doing }).beasts[0]?.moods;
  assert.deepEqual(moods(null), ['bleed']);
  assert.deepEqual(moods({ you: { kind: 'acting', motion: 'snap', t: 3 }, foe: { kind: 'waiting' } }), []);
  assert.deepEqual(moods({ you: { kind: 'hurt', keys: FLINCH, t: 0 }, foe: { kind: 'waiting' } }), []);
});

const bursts = (move: 'bite' | 'guard', prepare: (fight: Fight) => void): Burst[] => landed({ you: 'wolf', move, foeMove: 'call', prepare }).events.flatMap(burstsFor);
const has = (list: readonly Burst[], on: Burst['on'], status: Status): boolean => list.some((each) => each.on === on && each.status === status);
check('bleed, rage, poison and stun burst at the moment they act', () => {
  for (const move of ['bite', 'guard'] as const) assert.ok(has(bursts(move, ({ you }) => { you.status.bleed = 2; }), 'you', 'bleed'), move);
  assert.ok(has(bursts('bite', ({ you }) => { you.status.rage = 2; }), 'you', 'rage'));
  assert.ok(has(bursts('guard', ({ foe }) => { foe.status.poison = 2; }), 'foe', 'poison'));
  assert.ok(has(turn({ you: 'wolf', move: 'bite', prepare: ({ you }) => { you.status.stun = 1; } }).events.flatMap(burstsFor), 'you', 'stun'));
});
check('blindness bursts only when it makes you miss', () => {
  const outcomes = SEEDS.map((seed) => turn({ you: 'wolf', move: 'bite', prepare: ({ you }) => { you.status.blind = 2; } }, seed));
  assert.ok(outcomes.some(({ yours }) => yours?.result === 'dodged') && outcomes.some(({ yours }) => yours?.result === 'hit'));
  for (const { yours } of outcomes) if (yours !== undefined) assert.equal(has(burstsFor(yours), 'you', 'blind'), yours.result === 'dodged');
});
check('fear bursts at the end of the turn, also on its last turn, but not on the way out of a fight', () => {
  const game = hunting(1, 'dog');
  at(game, 'fight').fight.you.status.fear = 1;
  const guard = options(game).find((action) => action.do === 'turn' && action.plan.move === 'guard');
  assert.ok(guard !== undefined);
  assert.ok(has(fearAfter(act(game, guard)), 'you', 'fear'));
  assert.deepEqual(fearAfter(act(hunting(1, 'dog'), guard)).filter(({ on }) => on === 'you'), []);
  assert.deepEqual(fearAfter(choose(game, (action) => action.do === 'flee')), []);
});

// ---------- falling and dying ----------
const killed = (): { readonly before: Game; readonly after: Game } => {
  for (const seed of SEEDS) {
    const before = { ...hunting(1, 'dog'), seed };
    const { you } = at(before, 'fight').fight;
    Object.assign(you, { hp: 0.0001, last: 0 });
    const after = choose(before, (action) => action.do === 'flee');
    if (after.scene.at === 'lab') return { before, after };
  }
  throw new Error('would not die');
};
// Every frame of a turn, right up to the page that follows it.
const framesOf = (before: Game, after: Game, side: 'you' | 'foe'): string[] => {
  const doing: string[] = [];
  let playback: Playback | null = { game: before, events: after.events, t: 0 };
  while (playback !== null) {
    doing.push(show(playback, 0).doing?.[side].kind ?? '');
    playback = advance(playback).playback;
  }
  return doing;
};
check('the loser goes down once, and is still down on the very last frame', () => {
  const { before, after } = killed();
  const fight = hunting(1, 'dog');
  Object.assign(at(fight, 'fight').fight.foe, { hp: 0.0001, last: 0 });
  const won = SEEDS.map((seed) => choose({ ...structuredClone(fight), seed }, (action) => action.do === 'turn' && action.plan.move === 'bite')).find(({ scene }) => scene.at === 'spoils');
  assert.ok(won);
  for (const doing of [framesOf(before, after, 'you'), framesOf(fight, won, 'foe')]) {
    assert.ok(doing.includes('hurt') && doing.includes('fallen'), doing.join(' '));
    assert.ok(doing.slice(doing.indexOf('fallen')).every((kind) => kind === 'fallen'), doing.join(' '));
  }
});
check('death shows the killer as it was, and only death does', () => {
  const { before, after } = killed();
  at(before, 'fight').fight.foe.creature.mutations.push('venom');
  const death = deathOf(before, after);
  assert.ok(death !== null && death.scene.fight.you.hp <= 0);
  assert.equal(deathOf(before, choose(hunting(1, 'dog'), (action) => action.do === 'turn')), null);
  assert.equal(deathOf(before, finish(hunting(1, 'dog'))), null);
  const page = deathPage({ ...death, frame: 30 }, STILL);
  assert.deepEqual(page.beasts.map(({ down }) => down), [true, false]);
  assert.ok((page.beasts[1]?.shade?.amount ?? 0) > 0.9);
  assert.deepEqual(page.widgets.map((widget) => widget.kind === 'spot' && widget.box), [[0, 0, 480, 270]]);
});
check('the word comes up slowly and bleeds; with less motion it is just there', () => {
  assert.deepEqual(moodAt(0, false), { dark: 0, word: 0, run: 0 });
  assert.deepEqual(moodAt(0, true), { dark: 1, word: 1, run: DRIPPED });
  const late = moodAt(400, false);
  assert.ok(late.word === 1 && late.run > DRIPPED);
});
// What the end of a run paints: each block, and how solid it is.
const paintedAt = (frame: number, calm = false) => {
  const context = { globalAlpha: 1, save: () => {}, restore: () => {} };
  const marks: { readonly solid: number; readonly box: readonly number[] }[] = [];
  const rect = (x: number, y: number, w: number, h: number): void => { marks.push({ solid: context.globalAlpha, box: [x, y, w, h] }); };
  paintDeath({ context, rect, flood: (_: string, high = 270) => { rect(0, 0, 480, high); } }, moodAt(frame, calm));
  return marks;
};
check('in the end there is only the word: the dark covers everything else, and every drop falls inside the screen', () => {
  for (const marks of [paintedAt(300), paintedAt(0, true)]) {
    const night = marks.findLastIndex(({ solid, box: [x, y, w, h] }) => solid === 1 && x === 0 && y === 0 && w === 480 && h === 270);
    assert.ok(night >= 0);
    const word = marks.slice(night + 1);
    assert.ok(word.length > 100 && word.every(({ solid, box: [x = 0, , w = 0] }) => solid === 1 && x > 108 && x + w < 476));
  }
  assert.ok(paintedAt(300).length > paintedAt(40).length); // it has run further
  assert.ok(Math.max(...paintedAt(0, true).slice(2).map(({ box: [, y = 0, , h = 0] }) => y + h)) < 270);
});

// ---------- numbers ----------
const cardNote = (game: Game, choice: Partial<typeof UNDECIDED>): number => {
  const [card] = fightPage(game, at(game, 'fight'), { ...UNDECIDED, ...choice }, STILL).widgets;
  return card?.kind === 'card' ? Number(card.note) : NaN;
};
type Aimed = { readonly seed: number; readonly aim: 'body' | 'head'; readonly focus: boolean };
const AIMED: readonly Aimed[] = SEEDS.flatMap((seed) => (['body', 'head'] as const).flatMap((aim) => [{ seed, aim, focus: false }, { seed, aim, focus: true }]));
// What popped up, what the bar lost and how big the blow was; nothing if it did not land first and clean.
const compare = ({ seed, aim, focus }: Aimed): { readonly shown: number; readonly lost: number; readonly whole: number; readonly fatal: boolean } | null => {
  const game = { ...hunting(seed, 'dog'), seed };
  const { fight } = at(game, 'fight');
  const [first] = choose(game, (action) => action.do === 'turn' && action.plan.move === 'bite' && action.plan.aim === aim && action.plan.focus === focus).events;
  if (first?.kind !== 'move' || first.by !== 'you' || first.result !== 'hit') return null;
  const shown = effectsOf(first, fight).find((effect) => effect.kind === 'number');
  return { shown: shown?.kind === 'number' ? Number(shown.words) : NaN, lost: points(fight.foe.hp) - points(first.after.foe.hp), whole: points(first.damage), fatal: first.after.foe.hp === 0 };
};
check('a card says the same wherever you aim, and more with focus', () => {
  const game = hunting(1, 'dog');
  assert.equal(cardNote(game, { aim: 'head' }), cardNote(game, {}));
  assert.ok(cardNote(game, { focus: true }) > cardNote(game, {}));
});
check('what pops up is what the bar loses, and a killing blow shows its full size', () => {
  const blows = AIMED.flatMap((each) => compare(each) ?? []);
  assert.ok(blows.length > 20, `only ${blows.length} blows landed first`);
  for (const { shown, lost, whole, fatal } of blows) assert.ok(fatal ? shown === whole && shown >= lost : shown === lost, JSON.stringify({ shown, lost, whole, fatal }));
});

check('your aim stays where it was until that part breaks, and a new fight starts on the body', () => {
  const [map, fight] = [onMap().scene, at(hunting(), 'fight')];
  const worn = structuredClone(fight);
  worn.fight.foe.parts.legs = 0.2;
  assert.equal(aimAfter(fight, worn, 'legs'), 'legs');
  worn.fight.foe.parts.legs = 0;
  assert.equal(aimAfter(fight, worn, 'legs'), 'body');
  assert.equal(aimAfter(fight, worn, 'head'), 'head');
  assert.equal(aimAfter(map, fight, 'head'), 'body');
});
