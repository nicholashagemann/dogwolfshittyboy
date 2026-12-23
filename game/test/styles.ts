// Which way of fighting suits an enemy: `npm run styles` compares the six levels, `npm run styles -- 4` tries other styles at level 4, `npm run styles -- 4 2000` with so many fights each.
// Everyone fights the same fights with the same dice: any two animals, the player hurt a little, because the scripted players are cleverer than most enemies.
import { execFile } from 'node:child_process';
import { availableParallelism } from 'node:os';
import { promisify } from 'node:util';
import { RULES } from '../src/rules/balance.ts';
import { fightPlans } from '../src/rules/game.ts';
import { BOTS, decide } from './bots.ts';
import { contest } from './contest.ts';
import type { Wits } from './contest.ts';

// What to try at a level: each changes one habit and keeps the rest.
const STYLES: Readonly<Record<string, Partial<Wits>>> = {
  'as it is': {},
  'greedy for damage': { patience: 0, timing: 0, wary: 0, ripe: 0, reads: 0, aims: 'anywhere' },
  'cautious': { timing: 1.5, wary: 0.05 },
  'never guards': { timing: 0, wary: 0 },
  'guards by charge, not by danger': { timing: 0, wary: 0.05 },
  'guards against big blows only': { timing: 1, wary: 0 },
  'hoards charge': { patience: 2 },
  'does not wait for charge': { patience: 0 },
  'breaks parts': { aims: 'to cripple' },
  'aims where it helps': { aims: 'where it helps' },
  'aims anywhere': { aims: 'anywhere' },
  'minds your guard': { reads: 0.5 },
  'waits for its status': { ripe: 1 },
  'surer of itself': { sharp: 8 },
  'less sure of itself': { sharp: 1.5 },
  'never feints': { feint: 0 },
  'feints a lot': { feint: 0.5 },
};
const PLAYERS = [BOTS.careful, BOTS.strong];
type Score = { readonly who: string; readonly player: string; readonly won: number; readonly margin: number; readonly turns: number };

const levels = (): (readonly [string, Wits])[] => RULES.wits.slice(1).map((wits, i) => [`level ${i + 1}`, wits] as const);
const stylesAt = (level: number): (readonly [string, Wits])[] => {
  const base = RULES.wits[level] ?? RULES.wits[1];
  return Object.entries(STYLES).map(([name, change]) => [name, { ...base, ...change }]);
};
const report = (scores: readonly Score[]): void => {
  for (const [player, theirs] of Map.groupBy(scores, (score) => score.player)) {
    const rows = [...Map.groupBy(theirs, ({ who }) => who)].map(([who, all]) => {
      const mean = (of: (score: Score) => number): number => all.reduce((sum, score) => sum + of(score), 0) / all.length;
      const won = mean((score) => score.won);
      return { who, won, slack: 1.96 * Math.sqrt((won * (1 - won)) / all.length), margin: mean((score) => score.margin), turns: mean((score) => score.turns), fights: all.length };
    });
    process.stdout.write(`\nagainst the ${player} player\n`);
    for (const { who, won, slack, margin, turns, fights } of rows.toSorted((a, b) => b.won - a.won))
      process.stdout.write(`${who.padEnd(34)} enemy wins ${(100 * won).toFixed(1).padStart(5)}% (+-${(100 * slack).toFixed(1)})  by ${(100 * margin).toFixed(0).padStart(3)} health  ${turns.toFixed(1)} turns  ${fights} fights\n`);
  }
};

const [level = '0', fights = '400', shard] = process.argv.slice(2);
const shards = Number(process.env["CORES"] ?? Math.max(1, availableParallelism() - 2));
if (shard === undefined) {
  const run = promisify(execFile);
  const parts = await Promise.all(Array.from({ length: shards }, (_, i) => run(process.execPath, [import.meta.filename, level, fights, String(i)], { maxBuffer: 1 << 28 })));
  report(parts.flatMap(({ stdout }) => stdout.trim().split('\n').map((line) => {
    const [who = '', player = '', ...numbers] = line.split(',');
    const [won = 0, margin = 0, turns = 0] = numbers.map(Number);
    return { who, player, won, margin, turns };
  })));
} else {
  const entrants = level === '0' ? levels() : stylesAt(Number(level));
  const matches = PLAYERS.flatMap((bot) => entrants.map(([who, wits]) => ({ bot, who: who.replaceAll(',', ''), wits })));
  for (let seed = 1 + Number(shard); seed <= Number(fights); seed += shards) for (const { bot, who, wits } of matches) {
    const { won, margin, turns } = contest(wits, (dice, fight) => decide(bot, dice, fight, fightPlans(fight)), seed);
    process.stdout.write(`${who},${bot.name},${won},${margin},${turns}\n`);
  }
}
