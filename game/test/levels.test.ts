import assert from 'node:assert/strict';
import { RULES } from '../src/rules/balance.ts';
import { born, purebred } from '../src/rules/creature.ts';
import { begin, fighter } from '../src/rules/fight.ts';
import type { Fight } from '../src/rules/fight.ts';
import { scheme, witsOf } from '../src/rules/mind.ts';
import type { MoveId } from '../src/rules/moves.ts';
import { lastBossOf } from '../src/rules/pack.ts';
import { STATS } from '../src/rules/species.ts';
import { check, levelled, ruled, SEEDS } from './arena.ts';
import { reader } from './bots.ts';
import { contest } from './contest.ts';

// ---------- each level of cleverness is really better than the one below ----------
// All of them fight the same fights, against somebody at full health who reads their stance.
const LEVELS = [1, 2, 3, 4, 5] as const;
const fightsAt = (level: number, count: number): { readonly won: number; readonly margin: number } => {
  const wits = RULES.wits[level] ?? RULES.wits[0];
  const scores = Array.from({ length: count }, (_, i) => contest(wits, (_dice, fight) => reader(fight), i + 1, 1));
  const mean = (of: 'won' | 'margin'): number => scores.reduce((sum, score) => sum + score[of], 0) / count;
  return { won: mean('won'), margin: mean('margin') };
};
check('every level wins clearly more fights than the one below it, up to the fifth', () => {
  const won = LEVELS.map((level) => fightsAt(level, level < 5 ? 240 : 80).won);
  for (const [i, share] of won.slice(1).entries()) assert.ok(share > (won[i] ?? 1) + 0.04, `level ${i + 2} wins ${share}, level ${i + 1} ${won[i] ?? ''}`);
});
check('the last boss plays best of all', () => {
  const [fifth, sixth] = [fightsAt(5, 80), fightsAt(6, 80)];
  assert.ok(sixth.margin > fifth.margin && sixth.won >= fifth.won, `${sixth.won} and ${sixth.margin} against ${fifth.won} and ${fifth.margin}`);
});
check('who has which level: animals 2, mutant animals 3, bosses 4, mutant bosses 5, the last boss 6', () => {
  const [plain, mixed] = [born(purebred('bison')), born({ ...purebred('bison'), head: 'goat' })];
  const all = [fighter(plain, 'prey'), fighter(mixed, 'prey'), fighter(plain, 'boss'), fighter(mixed, 'boss'), fighter(born(lastBossOf('tundra')), 'boss')];
  assert.deepEqual(all.map((foe) => RULES.wits.indexOf(witsOf(foe))), [2, 3, 4, 5, 6]);
});

// ---------- what even an ordinary animal knows ----------
const meet = (seed: number): Fight => levelled(begin({ seed }, fighter(born(purebred('wolf')), 'player'), fighter(born(purebred('bison')), 'prey')));
const plans = (level: number, prepare: (fight: Fight) => void): Record<MoveId, number> => {
  const count = { bite: 0, leg: 0, body: 0, call: 0, special: 0, guard: 0 };
  ruled({ skill: { ...RULES.skill, wild: level } }, () => {
    for (const seed of SEEDS) {
      const fight = meet(seed);
      prepare(fight);
      count[scheme({ seed }, fight.foe, fight.you).move] += 1;
    }
  });
  return count;
};
const weak = ({ foe, you }: Fight): void => { foe.charge.guard = 2; Object.assign(you.charge, { bite: 5, leg: 5, body: 5 }); };
const moody = ({ foe, you }: Fight): void => { for (const name of STATS) [foe.mods[name], you.mods[name]] = [RULES.shift, -RULES.shift]; };
check('it never guards at 1 or 2 charge when your attacks would go through, which somebody without sense does', () => {
  assert.equal(plans(2, weak).guard, 0);
  assert.ok(plans(1, weak).guard > 0);
});
check('it never repeats a call that changes nothing any more', () => {
  assert.equal(plans(2, moody).call, 0);
  assert.ok(plans(1, moody).call > 0);
});
check('it prefers the attack that has charged up', () => {
  const { bite, leg } = plans(2, ({ foe }) => { Object.assign(foe.charge, { bite: RULES.full, leg: 1, body: 1, special: 1 }); });
  assert.ok(bite > SEEDS.length / 2 && leg < SEEDS.length / 10, `${bite} bites, ${leg} kicks`);
});
