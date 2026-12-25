import assert from 'node:assert/strict';
import { RULES } from '../src/rules/balance.ts';
import { born, purebred } from '../src/rules/creature.ts';
import type { Fight } from '../src/rules/fight.ts';
import { newGame } from '../src/rules/game.ts';
import type { Game } from '../src/rules/game.ts';
import type { MoveId } from '../src/rules/moves.ts';
import type { SpeciesId } from '../src/rules/species.ts';
import { deathOf } from '../src/ui/death.ts';
import { lettersFor } from '../src/ui/letters.ts';
import { livesLeft } from '../src/ui/lives.ts';
import { UNDECIDED } from '../src/ui/page.ts';
import { pageFor } from '../src/ui/pages.ts';
import { advance, show } from '../src/ui/playback.ts';
import type { Playback } from '../src/ui/playback.ts';
import type { Widget } from '../src/ui/widgets.ts';
import { at, check, choose, finish, hunting, SEEDS } from './arena.ts';

const STILL = { tick: 0, dots: 3, calm: false, doing: null, flash: null, caption: '' };

// Everything said over you in one turn, blow by blow.
const said = (id: 'cat' | 'dog', move: MoveId, prepare: (fight: Fight) => void): string[] => {
  const game = structuredClone(hunting(3, id));
  const { fight } = at(game, 'fight');
  prepare(fight);
  const { events } = choose(game, (action) => action.do === 'turn' && action.plan.move === move && !action.plan.focus);
  return events.flatMap((event, i) => lettersFor(event, events[i - 1]?.after ?? fight, events[i + 1]?.after ?? null)).flatMap(({ on, words }) => (on === 'you' ? [words] : []));
};
const bleeding = ({ you, foe }: Fight): void => {
  you.hp = 0.02;
  you.status.bleed = 2;
  foe.status.stun = 1;
};
const struck = (fight: Fight): void => {
  fight.you.hp = 0.1;
  fight.foe.charge.bite = RULES.full;
  fight.intent = { move: 'bite', shown: 'bite', aim: 'body', focus: false };
};
check('what kills a cat costs it a life, where another animal has a last stand; neither says that it healed', () => {
  for (const [id, words] of [['cat', livesLeft(RULES.lives - 1)], ['dog', 'Last Stand']] as const) {
    assert.deepEqual(said(id, 'guard', bleeding), ['bleeding: -2', words], id);
    assert.equal(said(id, 'call', struck).at(-1), words, id);
  }
});
type Plain = Pick<Widget, 'kind'> & { readonly hint?: string };
const hints = (page: { readonly widgets: readonly Plain[] }): string[] => page.widgets.flatMap(({ kind, hint }) => (kind === 'spot' && hint !== undefined && /li(fe|ves) left/.test(hint) ? [hint] : []));
check('a cat shows its lives in a fight, after it and at home, and no other animal has any', () => {
  for (const [id, lives] of [['cat', [`${livesLeft(RULES.lives)}. Losing one costs you all your DNA`]], ['dog', []]] as const) {
    const fighting = hunting(1, id);
    const home = finish(hunting(1, id));
    for (const game of [fighting, home, choose(home, ({ do: verb }) => verb === 'leave')]) assert.deepEqual(hints(pageFor(game, UNDECIDED, STILL)), lives, `${id}, ${game.scene.at}`);
  }
  assert.deepEqual([livesLeft(8), livesLeft(1)], ['8 lives left', '1 life left']);
});
// A cat with this many lives left and no last stand, at the turn that costs it one.
const dying = (lives: number): { readonly before: Game; readonly after: Game } => {
  for (const seed of SEEDS) {
    const before = { ...structuredClone(hunting(1, 'cat')), seed };
    Object.assign(at(before, 'fight').fight.you, { hp: 0.0001, last: 0, ruse: lives - 1 });
    const after = choose(before, ({ do: verb }) => verb === 'flee');
    if (after.events.at(-1)?.kind === 'life') return { before, after };
  }
  throw new Error('it never died');
};
check('a lost life is seen: the cat drops, gets up as the letters say how many are left, and runs home', () => {
  for (const [lives, words] of [[RULES.lives, livesLeft(RULES.lives - 1)], [2, '1 life left']] as const) {
    const { before, after } = dying(lives);
    assert.equal(deathOf(before, after), null);
    let playback: Playback | null = { game: before, events: after.events, t: 0 };
    const seen: { readonly kind: string; readonly caption: string; readonly hp: number }[] = [];
    while (playback !== null) {
      const { doing, caption } = show(playback, 0);
      seen.push({ kind: doing?.you.kind ?? '', caption, hp: at(playback.game, 'fight').fight.you.hp });
      playback = advance(playback).playback;
    }
    const drops = seen.findIndex(({ kind }) => kind === 'fallen');
    const runs = seen.findIndex(({ kind }) => kind === 'leaving');
    assert.ok(drops > 0 && runs - drops >= 12, `${drops} ${runs}`);
    assert.ok(seen.slice(drops, runs).every(({ kind, hp }) => kind === 'fallen' && hp === 0) && seen.slice(runs).every(({ kind, caption }) => kind === 'leaving' && caption === words), words);
    assert.equal(seen.at(-1)?.hp, at(after, 'map').self.hp);
    const [last] = after.events.slice(-1);
    assert.ok(last !== undefined);
    assert.deepEqual(lettersFor(last, last.after, null), [{ on: 'you', tone: 'stand', words }]);
    assert.deepEqual(hints(pageFor(after, UNDECIDED, STILL)), [lives > 2 ? `${words}. Losing one costs you all your DNA` : words]); // the last one is not lost for DNA
  }
});
check('the button that begins says nine lives for a cat alone', () => {
  const lab = at(newGame(1), 'lab');
  const begins = (parents: readonly [SpeciesId, SpeciesId]): string[] => pageFor({ ...newGame(1), mixing: true, scene: lab }, { ...UNDECIDED, lab: true, parents, made: true }, STILL).widgets.flatMap((widget) => (widget.kind === 'chip' && widget.title === 'begin' ? [widget.hint] : []));
  assert.deepEqual([begins(['cat', 'cat']), begins(['dog', 'dog']), begins(['cat', 'dog'])], [['nine lives'], ['one life'], ['one life']]);
});
const special = (game: Game): Extract<Widget, { kind: 'card' }> => {
  const found = pageFor(game, UNDECIDED, STILL).widgets.find((widget) => widget.kind === 'card' && widget.move === 'special');
  assert.ok(found?.kind === 'card');
  return found;
};
check('a move that works once per fight says when it is used, and is there again in the next fight', () => {
  for (const [id, once] of [['lynx', true], ['arcticfox', false]] as const) {
    const game = structuredClone(hunting(1, 'dog'));
    const { you } = at(game, 'fight').fight;
    Object.assign(you, { creature: born(purebred(id)) });
    you.charge.special = RULES.full;
    assert.notEqual(special(game).press, null, id);
    you.spent = once;
    const { press, pips, effects, odds, hint } = special(game);
    assert.equal(press === null, once, id);
    if (once) assert.deepEqual([pips[0], effects.map(({ word }) => word), odds, hint], [0, ['used'], null, 'works once per fight, and you have used it']);
    const next = choose(finish(game), ({ do: verb }) => verb === 'feast');
    assert.ok(special(next).effects.every(({ word }) => word !== 'used'), id);
  }
});
