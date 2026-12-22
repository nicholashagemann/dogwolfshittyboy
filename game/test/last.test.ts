import assert from 'node:assert/strict';
import { begin, fighter, takeTurn } from '../src/rules/fight.ts';
import type { Fight, FightEvent } from '../src/rules/fight.ts';
import { born, purebred } from '../src/rules/creature.ts';
import { WORLD } from '../src/places/plot.ts';
import { effectsOf } from '../src/ui/playback.ts';
import { check, SEEDS } from './arena.ts';

// The event just before a Last Stand, the stand itself, and how many events tell of one.
const saved = (prepare: (fight: Fight) => void, side: 'you' | 'foe'): { cause: FightEvent | undefined; stand: FightEvent | undefined; times: number } => {
  for (const seed of SEEDS) {
    const fight = begin({ seed }, fighter(born(purebred('rhino')), 'player'), fighter(born(purebred('opossum')), 'prey'));
    fight.intent = { move: 'call', shown: 'call', aim: 'body', focus: false };
    fight[side].last = 1;
    fight[side].hp = 0.001;
    prepare(fight);
    const events = takeTurn({ seed }, fight, { move: 'bite', aim: 'body', focus: false });
    const place = events.findIndex(({ kind }) => kind === 'last');
    if (place >= 0) return { cause: events[place - 1], stand: events[place], times: events.filter(({ kind }) => kind === 'last').length };
  }
  throw new Error('nobody was saved');
};
const lives = (event: FightEvent | undefined, side: 'you' | 'foe') => event?.after[side].last;

check('a last stand is told straight after the blow that caused it, and only then costs the life', () => {
  const { cause, stand, times } = saved(() => {}, 'foe');
  assert.ok(cause?.kind === 'move' && cause.by === 'you' && cause.damage > 0);
  assert.deepEqual([lives(cause, 'foe'), lives(stand, 'foe'), times], [1, 0, 1]);
});
const said = (event: FightEvent | undefined) => (event === undefined ? [] : effectsOf(event, event.after).flatMap((effect) => (effect.kind === 'stand' ? [[effect.words, effect.x < WORLD.middle]] : [])));
check('Last Stand is said over the animal it saved, and over nobody else', () => {
  const [yours, theirs] = [saved(({ you }) => { you.status.bleed = 3; }, 'you'), saved(() => {}, 'foe')];
  assert.deepEqual([said(yours.stand), said(theirs.stand), said(yours.cause), said(theirs.cause)], [[['Last Stand', true]], [['Last Stand', false]], [], []]);
});
check('the same for bleeding and for poison', () => {
  for (const status of ['bleed', 'poison'] as const) {
    const { cause, stand } = saved(({ you }) => { you.status[status] = 3; }, 'you');
    assert.ok(cause?.kind === 'harm' && cause.from === status && cause.on === 'you', status);
    assert.deepEqual([lives(cause, 'you'), lives(stand, 'you')], [1, 0]);
  }
});
