import assert from 'node:assert/strict';
import { RULES } from '../src/rules/balance.ts';
import { ATTACKS, born, purebred } from '../src/rules/creature.ts';
import { begin, fighter, takeTurn } from '../src/rules/fight.ts';
import type { Fight, Fighter } from '../src/rules/fight.ts';
import { scheme } from '../src/rules/mind.ts';
import { at, check, choose, finish, hunting, levelled, SEEDS, strikes } from './arena.ts';

// How ready everybody is when a fight starts: one basic attack a little more than the rest, one a little less.
const meeting = (seed: number, rank: Fighter['rank'] = 'prey'): Fight => begin({ seed }, fighter(born(purebred('dog')), 'player'), fighter(born(purebred('bison')), rank));
const LOW = RULES.start - RULES.apart;
const HIGH = RULES.start + RULES.apart;
const sorted = ({ charge }: Fighter): number[] => ATTACKS.map((id) => charge[id]).toSorted((a, b) => a - b);

check('every fight starts with 2, 3 and 4 charge on the three basic attacks, for you and for the enemy, and 3 on everything else', () => {
  assert.deepEqual([LOW, RULES.start, HIGH], [2, 3, 4]);
  for (const seed of SEEDS) for (const side of [meeting(seed).you, meeting(seed).foe]) {
    assert.deepEqual(sorted(side), [2, 3, 4]);
    assert.deepEqual([side.charge.guard, side.charge.call, side.charge.special], [3, 3, 3]);
  }
});
check('chance decides which attack is ahead, for each side by itself, and the same dice always decide alike', () => {
  for (const id of ATTACKS) for (const side of ['you', 'foe'] as const) {
    const ahead = SEEDS.filter((seed) => meeting(seed)[side].charge[id] === HIGH).length;
    assert.ok(ahead > SEEDS.length / 6 && ahead < SEEDS.length / 2, `${side} ${id}: ${ahead} of ${SEEDS.length}`);
  }
  assert.ok(SEEDS.some((seed) => ATTACKS.some((id) => meeting(seed).you.charge[id] !== meeting(seed).foe.charge[id])));
  for (const seed of SEEDS) assert.deepEqual(meeting(seed), meeting(seed));
});
check('of the three attacks only the one that is ahead gets through a first guard', () => {
  for (const seed of SEEDS) for (const move of ATTACKS) {
    const fight = meeting(seed);
    const ready = fight.you.charge[move];
    Object.assign(fight, { intent: { move: 'guard', shown: 'guard', aim: 'body', focus: false } });
    const result = strikes(takeTurn({ seed }, fight, { move, aim: 'body', focus: false })).find(({ by }) => by === 'you')?.result;
    if (result !== 'dodged') assert.equal(result, ready === HIGH ? 'hit' : 'guarded', `${move} at ${ready}`);
  }
});
check('every fight deals again, and stalking adds its charge on top', () => {
  const won = finish(hunting(5));
  assert.deepEqual(sorted(at(choose(won, ({ do: verb }) => verb === 'lick'), 'fight').fight.you), [2, 3, 4]);
  const { you } = at(choose(won, ({ do: verb }) => verb === 'stalk'), 'fight').fight;
  assert.deepEqual([...sorted(you), you.charge.guard], [LOW + RULES.stalk, RULES.start + RULES.stalk, HIGH + RULES.stalk, RULES.start + RULES.stalk]);
});
const guards = (ready: (fight: Fight) => Fight): number => SEEDS.flatMap((seed) => [seed, seed + 1000, seed + 2000, seed + 3000, seed + 4000]).filter((seed) => {
  const { you, foe } = ready(meeting(seed, 'boss'));
  return scheme({ seed }, foe, you).move === 'guard';
}).length;
check('a boss guards less when one of your attacks would get through its guard', () => {
  const [open, safe] = [guards((fight) => fight), guards((fight) => { fight.you.charge.bite = 1; fight.you.charge.leg = 1; fight.you.charge.body = 1; return fight; })];
  assert.ok(open > 0 && open < safe * 0.6, `${open} against ${safe}`);
  assert.ok(guards(levelled) > open);
});
