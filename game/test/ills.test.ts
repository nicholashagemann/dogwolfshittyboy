import assert from 'node:assert/strict';
import { RULES } from '../src/rules/balance.ts';
import { takeTurn } from '../src/rules/fight.ts';
import { check, landed, turn } from './arena.ts';

const close = (actual: number, expected: number): void => { assert.ok(Math.abs(actual - expected) < 1e-9, `${actual} is not ${expected}`); };

// Only calls, so nothing but the sickness costs any health.
const ailing = (status: 'bleed' | 'poison', turns: number): { readonly lost: number; readonly left: number } => {
  const { fight } = turn({ you: 'dog', move: 'call', prepare: ({ you }) => { you.status[status] = RULES.lastsFor[status]; } });
  for (let i = 1; i < turns; i++) {
    fight.intent = { move: 'call', shown: 'call', aim: 'body', focus: false };
    takeTurn({ seed: i }, fight, { move: 'call', aim: 'body', focus: false });
  }
  return { lost: 1 - fight.you.hp, left: fight.you.status[status] };
};
check('bleeding hurts for three turns, whatever you do, and stops', () => {
  close(ailing('bleed', 1).lost, RULES.bleed);
  close(ailing('bleed', 3).lost, RULES.bleed * 3);
  close(ailing('bleed', 6).lost, RULES.bleed * 3);
});
check('poison hurts less each turn, but never wears off', () => {
  close(ailing('poison', 1).lost, RULES.poison);
  close(ailing('poison', 8).lost, RULES.poison * 8);
  assert.equal(ailing('poison', 8).left, 1);
});
check('both are felt at the end of the turn, after every blow, bleeding first', () => {
  const { events } = landed({ you: 'dog', move: 'bite', foeMove: 'bite', prepare: ({ you }) => { Object.assign(you.status, { bleed: 2, poison: 1 }); } });
  assert.deepEqual(events.slice(-2).map((event) => (event.kind === 'harm' ? event.from : event.kind)), ['bleed', 'poison']);
});
