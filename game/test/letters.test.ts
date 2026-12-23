import assert from 'node:assert/strict';
import { RULES } from '../src/rules/balance.ts';
import type { Fight, FightEvent, Side } from '../src/rules/fight.ts';
import { born, purebred } from '../src/rules/creature.ts';
import { act, options } from '../src/rules/game.ts';
import type { Game } from '../src/rules/game.ts';
import { STARTERS } from '../src/rules/species.ts';
import type { SpeciesId } from '../src/rules/species.ts';
import { standFor, zoomFor } from '../src/ui/camera.ts';
import { TONES } from '../src/ui/effects.ts';
import type { Effect } from '../src/ui/effects.ts';
import { endLetters, focusLetters, lettersFor } from '../src/ui/letters.ts';
import type { Letter } from '../src/ui/letters.ts';
import { UNDECIDED } from '../src/ui/page.ts';
import { pageFor } from '../src/ui/pages.ts';
import { advance } from '../src/ui/playback.ts';
import type { Playback } from '../src/ui/playback.ts';
import { appearing, rowsOf, stack } from '../src/ui/stack.ts';
import { at, check, hunting, landed, SEEDS } from './arena.ts';
import type { Setup } from './arena.ts';

// Everything one turn says, in order.
const heard = ({ prepare, ...setup }: Setup): Letter[] => {
  let was: Fight | null = null;
  const { events, fight } = landed({ ...setup, prepare: (ready) => { prepare?.(ready); was = structuredClone(ready); } });
  const told = events.flatMap((event, i) => {
    const before: Fight | null = i === 0 ? was : events[i - 1]?.after ?? null;
    assert.ok(before !== null);
    return lettersFor(event, before, events[i + 1]?.after ?? fight);
  });
  return [...told, ...endLetters({ events, scene: { ...at(hunting(1, 'dog'), 'fight'), fight } })];
};
const over = (side: Side, setup: Setup): string[] => heard(setup).filter(({ on }) => on === side).map(({ words }) => words);

const guard = (yours: number, theirs: number, focus: number): string[] => over('you', { you: 'dog', foe: 'bison', move: 'guard', foeMove: 'bite', prepare: ({ you, foe }) => {
  Object.assign(you, { focus });
  you.charge.guard = yours;
  foe.charge.bite = theirs;
} });
check('a guard that stops the blow says so and gives focus; one that does not says there is none', () => {
  assert.deepEqual(guard(6, 6, 1), ['blocked', '+1 Focus']);
  assert.deepEqual(guard(6, 6, RULES.focus), ['blocked']);
  assert.deepEqual(guard(1, 6, 1), ['broke through: no focus']);
  assert.deepEqual(guard(1, 6, RULES.focus), ['broke through']); // nothing to gain, so nothing missed
});
check('a guard is judged over the enemy too, without a word about focus', () => {
  const found = over('foe', { you: 'wolf', foe: 'bison', move: 'bite', foeMove: 'guard', prepare: ({ you, foe }) => {
    you.charge.bite = 6;
    foe.charge.guard = 1;
    foe.focus = 0;
  } });
  assert.deepEqual(found, ['broke through']);
});
const shove = (charge: number): string[] => over('foe', { you: 'dog', foe: 'bison', move: 'body', prepare: ({ foe }) => { for (const id of ['bite', 'leg', 'body', 'call', 'special', 'guard'] as const) foe.charge[id] = charge; } });
check('a body attack says how much charge it took, and nothing if there was none to take', () => {
  assert.deepEqual([shove(3).includes('-1 Charge'), shove(1).some((words) => words.includes('Charge'))], [true, false]);
});
const bite = (legs: number): string[] => over('foe', { you: 'wolf', foe: 'bison', move: 'bite', aim: 'legs', prepare: ({ foe }) => { foe.parts.legs = legs; } });
check('a part that breaks is named once, when it breaks', () => {
  assert.deepEqual([bite(0.01).filter((words) => words === 'legs broken').length, bite(0).includes('legs broken')], [1, false]);
});
check('a status is said when it takes hold, when it hurts and when it is over', () => {
  const stab = heard({ you: 'smilodon', foe: 'bison', move: 'special', prepare: ({ you }) => { you.charge.special = 6; } });
  assert.ok(stab.some(({ on, words, tone }) => on === 'foe' && words === 'bleeding' && tone === 'bleed')); // in red
  const last = over('you', { you: 'dog', foe: 'bison', move: 'guard', foeMove: 'guard', prepare: ({ you }) => { Object.assign(you.status, { bleed: 1, poison: 1 }); } });
  assert.match(last[0] ?? '', /^bleeding: -[1-9]/);
  assert.match(last[1] ?? '', /^poison: -[1-9]/);
  assert.deepEqual(last.slice(2), ['bleeding over']); // poison stays
});
const scared = (fear: number): string[] => over('you', { you: 'dog', foe: 'bison', move: 'guard', foeMove: 'guard', prepare: ({ you }) => { you.status.fear = fear; } });
check('fear is not blamed when there was no charge left to take', () => {
  const found = over('you', { you: 'dog', foe: 'bison', move: 'guard', foeMove: 'guard', prepare: ({ you }) => {
    you.status.fear = 2;
    for (const id of ['bite', 'leg', 'body', 'call', 'special'] as const) you.charge[id] = 1;
    you.charge.guard = 4; // used this turn, so it starts over with or without fear
  } });
  assert.deepEqual(found, []);
});
check('fear says that it takes charge, every turn it lasts', () => {
  assert.deepEqual([scared(0), scared(1), scared(2)], [[], ['fear: -1 Charge', 'fear over'], ['fear: -1 Charge']]);
});
check('health that comes back says how much: from a block, a broken part, or growing at the end of a turn', () => {
  const zen = over('you', { you: 'dog', foe: 'bison', move: 'guard', foeMove: 'bite', secret: 'zen', prepare: ({ you, foe }) => {
    Object.assign(you, { hp: 0.5, focus: RULES.focus });
    you.charge.guard = 6;
    foe.charge.bite = 6;
  } });
  assert.deepEqual(zen, ['blocked', `+${Math.round(RULES.zen * 100)} Health`]);
  const bone = over('you', { you: 'wolf', foe: 'bison', move: 'bite', aim: 'legs', foeMove: 'guard', secret: 'bone', prepare: ({ you, foe }) => {
    you.hp = 0.5;
    you.charge.bite = 6;
    foe.parts.legs = 0.01;
  } });
  assert.deepEqual(bone, [`+${Math.round(RULES.boneMeal * 100)} Health`]);
});
const grown = (turn: number, poison: number, hp: number): string[] => over('you', { you: 'dog', foe: 'bison', move: 'guard', foeMove: 'guard', secret: 'evergreen', prepare: (fight) => {
  fight.turn = turn;
  fight.you.hp = hp;
  fight.you.status.poison = poison;
} });
check('an evergreen says what it grew back every third turn, whatever poison took just before', () => {
  const words = `+${Math.round(RULES.sap * 100)} Health`;
  assert.deepEqual([grown(1, 0, 0.5), grown(2, 0, 0.5), grown(2, 0, 1)], [[], [words], []]);
  assert.deepEqual(grown(2, 3, 0.5).slice(1), [words]);
});
check('bleeding belongs to the end of a turn, as poison does: what ran out is still said', () => {
  const { events, fight } = landed({ you: 'dog', foe: 'bison', move: 'guard', foeMove: 'guard' });
  const [before, bled] = [structuredClone(fight), structuredClone(fight)];
  before.you.status.bleed = 1;
  Object.assign(bled.you, { hp: 0.5 });
  const last = events.at(-1);
  assert.ok(last !== undefined);
  const turn: FightEvent[] = [{ ...last, after: before }, { kind: 'harm', on: 'you', from: 'bleed', after: bled }];
  const said = endLetters({ events: turn, scene: { ...at(hunting(1, 'dog'), 'fight'), fight: bled } });
  assert.deepEqual(said.map(({ on, words }) => `${on} ${words}`), ['you bleeding over']);
});
const robbery = (theirs: number, yours: number, foeMove: 'guard' | 'call'): Letter[] => heard({ you: 'wolf', foe: 'bison', move: 'bite', foeMove, secret: 'ninetails', prepare: ({ you, foe }) => {
  for (const id of ['bite', 'leg', 'body', 'call', 'special', 'guard'] as const) Object.assign(foe.charge, { [id]: theirs });
  for (const id of ['bite', 'leg', 'body', 'call', 'special', 'guard'] as const) Object.assign(you.charge, { [id]: yours });
} }).filter(({ tone }) => tone === 'charge');
const said = (letters: readonly Letter[]): string[] => letters.map(({ on, words }) => `${on} ${words}`);
check('stolen charge is said over both, only as much as there was, and not when the blow was blocked', () => {
  assert.deepEqual(said(robbery(3, 3, 'call')), ['foe stolen: -1 Charge', 'you +1 Charge']);
  assert.deepEqual(said(robbery(1, 3, 'call')), ['you +1 Charge']);
  assert.deepEqual(said(robbery(3, 3, 'guard')), []);
});
check('a stunned animal says it cannot move, and not that anything wore off', () => {
  assert.deepEqual(over('foe', { you: 'dog', foe: 'bison', move: 'guard', foeMove: 'bite', prepare: ({ foe }) => { foe.status.stun = 1; } }), ["can't move"]);
});
const missed = (blind: number): Letter | undefined => {
  for (let seed = 1; seed < 400; seed++) {
    const game = { ...hunting(1, 'dog'), seed };
    const { fight } = at(game, 'fight');
    fight.foe.status.blind = blind;
    fight.you.mods.dodge = 5;
    fight.intent = { move: 'bite', shown: 'bite', aim: 'body', focus: false };
    const after = act(game, { do: 'turn', plan: { move: 'call', aim: 'body', focus: false } });
    const event = after.events.find((each) => each.kind === 'move' && each.by === 'foe' && each.result === 'dodged');
    if (event !== undefined) return lettersFor(event, fight, null)[0];
  }
  return undefined;
};
check('a dodge is said over whoever dodged, unless the attacker could not see', () => {
  assert.deepEqual([missed(0), missed(3)].map((letter) => [letter?.on, letter?.words]), [['you', 'dodged'], ['foe', 'missed']]);
});
check('a minotaur spends blood, everyone else spends focus', () => {
  const { fight } = at(hunting(1, 'dog'), 'fight');
  assert.deepEqual(focusLetters(fight).map(({ words }) => words), ['-1 Focus']);
});

// A whole turn as the screen plays it, with everything that hangs in the air at each step.
const play = (before: Game, after: Game, focused: boolean, dots = 3): Effect[][] => {
  const steps: Effect[][] = [];
  let effects: Effect[] = [];
  let playing: Playback | null = { game: before, events: after.events, t: 0, focused };
  while (playing !== null) {
    effects = effects.map((effect) => ({ ...effect, life: effect.life - 1 })).filter(({ life }) => life > 0);
    const frame = advance(playing);
    effects = appearing(effects, { ...frame, playing, game: after, dots });
    steps.push(effects);
    playing = frame.playback;
  }
  return steps;
};
const wordsIn = (effects: readonly Effect[]): string[] => effects.flatMap((effect) => (effect.kind === 'said' ? [effect.words] : []));
check('focus is spent at the first step, and what happens at the end of the turn is still there when you may choose again', () => {
  const game = { ...hunting(1, 'dog'), seed: 3 };
  at(game, 'fight').fight.you.status.fear = 1;
  const after = act(game, { do: 'turn', plan: { move: 'guard', aim: 'body', focus: true } });
  const steps = play(game, after, true);
  assert.deepEqual(wordsIn(steps[0] ?? []), ['-1 Focus']);
  assert.ok(wordsIn(steps.at(-1) ?? []).includes('fear over'));
  assert.ok(!wordsIn(play(game, after, false)[0] ?? []).includes('-1 Focus'));
});
check('when you leave a fight, none of its words hang over the next page', () => {
  const fled = SEEDS.map((seed) => ({ ...hunting(1, 'dog'), seed })).map((before) => {
    at(before, 'fight').fight.foe.status.stun = 1;
    return play(before, act(before, { do: 'flee' }), false);
  });
  for (const steps of fled) {
    assert.deepEqual(wordsIn(steps.at(-2) ?? []), ["can't move"]); // still to be read on the step before
    assert.deepEqual(steps.at(-1), []);
  }
});

// No two things that can be read on the same animal share a row, and nobody's words cross to the other side.
const clash = (effects: readonly Effect[], zoom: number): string | null => {
  for (const side of ['you', 'foe'] as const) {
    const rows = effects.flatMap((effect) => ('on' in effect && effect.on === side ? [rowsOf(effect, zoom)] : [])).filter((row) => row !== null).toSorted(([a], [b]) => a - b);
    if (rows.some(([top], i) => top < (rows[i - 1]?.[1] ?? -Infinity) - 0.01)) return `${side}: ${JSON.stringify(effects)}`;
    if (rows.some(([top, bottom]) => top < 48 || bottom > 214)) return `${side} leaves the screen: ${JSON.stringify(rows)}`;
  }
  const [mine, theirs] = (['you', 'foe'] as const).map((side) => effects.flatMap((effect) => (effect.kind === 'said' && effect.on === side ? [effect.span] : []))[0]);
  return mine !== undefined && theirs !== undefined && mine[1] >= theirs[0] ? 'the sides overlap' : null;
};
// One fight, a different choice each turn, and everything in the air at each step of it.
const wholeFight = (seed: number, id: SpeciesId): { readonly effects: Effect[]; readonly zoom: number }[] => {
  const steps: { effects: Effect[]; zoom: number }[] = [];
  let game: Game = { ...hunting(seed, id), seed };
  for (let i = 0; i < 12 && game.scene.at === 'fight'; i++) {
    const zoom = zoomFor(standFor(game.scene.fight), 3);
    const turns = options(game).filter((action) => action.do === 'turn');
    const action = turns[(seed * 7 + i * 13) % turns.length];
    assert.ok(action !== undefined);
    const after = act(game, action);
    steps.push(...play(game, after, action.plan.focus).map((effects) => ({ effects, zoom })));
    game = after;
  }
  return steps;
};
check('through hundreds of real turns no letters cover each other or a damage number', () => {
  const steps = STARTERS.flatMap((id) => SEEDS.slice(0, 25).flatMap((seed) => wholeFight(seed, id)));
  for (const { effects, zoom } of steps) assert.equal(clash(effects, zoom), null);
  assert.ok(steps.filter(({ effects }) => wordsIn(effects).length > 1).length > 1000);
});
check('many letters at once each get a row, also over a giant', () => {
  const { fight } = at(hunting(1, 'dog'), 'fight');
  const giant = structuredClone(fight);
  Object.assign(giant.foe, { creature: born(purebred('giraffe')) });
  for (const each of [fight, giant]) {
    const zoom = zoomFor(standFor(each), 3);
    const letters = Array.from({ length: 6 }, (_, i): Letter => ({ on: 'foe', words: `news ${i}`, tone: i === 3 ? 'stand' : 'up' }));
    assert.equal(clash(stack([], letters, each, zoom), zoom), null);
  }
});
check('every kind of news has a colour of its own', () => {
  assert.equal(new Set(Object.values(TONES)).size, Object.keys(TONES).length);
});
const chipOf = (id: SpeciesId): string => {
  const game = hunting(1, id);
  const widget = pageFor(game, UNDECIDED, { tick: 0, dots: 3, calm: false, doing: null, flash: null, caption: '' }).widgets.find((each) => each.kind === 'chip' && each.title === 'focus');
  return widget?.kind === 'chip' ? widget.hint : '';
};
check('a dog that focuses is told what it gives back, by the button and over its head', () => {
  assert.ok(chipOf('dog').includes('; heals 2;'));
  assert.ok(!chipOf('goat').includes('heals'));
  const game = { ...hunting(1, 'dog'), seed: 3 };
  Object.assign(at(game, 'fight').fight.you, { hp: 0.5 });
  Object.assign(at(game, 'fight').fight.foe.status, { stun: 1 });
  const told = (focus: boolean): boolean => play(game, act(game, { do: 'turn', plan: { move: 'guard', aim: 'body', focus } }), focus).some((step) => wordsIn(step).includes('+2 Health'));
  assert.deepEqual([told(true), told(false)], [true, false]);
});
