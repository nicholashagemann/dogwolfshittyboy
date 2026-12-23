import type { History } from './history.ts';
import { counted, pill } from './html.ts';
import type { Cell, Column, Tone } from './html.ts';
import { PLAYERS } from './results.ts';
import type { Band, Both, Dated, Player, Rate, Results } from './results.ts';
import { round } from './words.ts';

// The two test players: how their numbers are judged and shown. The targets are for the strong one, and only its numbers on the rules as they are now are held against them.
export const PLAYER_NAMES: Readonly<Record<Player, string>> = { strong: 'Strong player', usual: 'Usual player' };
export const WON: readonly Column[] = PLAYERS.map((player) => ({ title: PLAYER_NAMES[player], about: 'runs won', number: true }));

// How each of them plays, typed here because the players are not part of the rules. A test holds the usual one against its program.
export const TRIES: Readonly<Record<Player, number>> = { strong: 6, usual: 3 }; // how often it tries each choice in its head
const AHEAD: Readonly<Record<Player, number>> = { strong: 4, usual: 3 }; // and how many turns after this one
export const playersExplained = `<details><summary>The two test players</summary><p>Both are programs that play whole runs. They look at the enemy’s stance, and before every move they try their choices in their head. The strong player tries each choice ${TRIES.strong} times, for this turn and the next ${AHEAD.strong}. The usual player tries each choice ${TRIES.usual} times, for this turn and the next ${AHEAD.usual}. The strong player goes first to the area whose boss looks easiest to beat. When it is losing a fight and has no last stand left, it usually runs away. The usual player picks its areas at random and never runs away. The targets are for the strong player only.</p></details>`;

export const ENOUGH = 20; // with fewer runs than this a number is shown but not judged
const isThin = ({ percent, lives }: Rate): boolean => percent !== null && lives !== null && lives < ENOUGH;
export type Verdict = readonly [words: string, tone: Tone];
// Around a target, a miss smaller than the measurement can tell counts as on target.
const against = (percent: number, slack: number, [low = 0, high = 100]: Band): Verdict => {
  if (percent + slack < low) return percent === 0 ? ['Never won', 'bad'] : [`Under ${low}%`, 'warn'];
  return percent - slack > high ? [`Over ${high}%`, 'warn'] : ['On target', 'good'];
};
// Nothing may be over the limit.
export const judge = (rate: Rate, band: Band | undefined, limit: number): Verdict => {
  if (rate.percent === null) return ['Not measured', 'quiet'];
  if (isThin(rate)) return ['Too few runs', 'quiet'];
  if (rate.percent > limit) return [`Over ${limit}%`, 'bad'];
  return band === undefined ? ['No target set', 'quiet'] : against(rate.percent, rate.plusMinus ?? 0, band);
};
export const isOff = ([, tone]: Verdict): boolean => tone === 'warn' || tone === 'bad';
export const isJudged = (player: string, measured: Dated | undefined, history: History): boolean =>
  player === 'strong' && measured?.commit !== undefined && !history.isOld(measured.commit);

// The rows of the strong player's table, if they may be held against the targets.
export const judgedRows = <T>(table: (Dated & { readonly rows: readonly T[] }) | undefined, history: History): readonly T[] => (table !== undefined && isJudged('strong', table, history) ? table.rows : []);
export const offIn = (rates: readonly Rate[], band: Band | undefined, limit: number): number => rates.filter((rate) => isOff(judge(rate, band, limit))).length;

// How many special crosses win more than only a few of them should.
export const highOnes = ({ crosses, targets }: Results, history: History): { readonly count: number; readonly over: number; readonly most: number } | null => {
  const few = targets['specials']?.few;
  return few === undefined ? null : { ...few, count: judgedRows(crosses.strong, history).filter((rate) => !isThin(rate) && (rate.percent ?? 0) > few.over).length };
};

// Out of date, and for which player when it is only one of them.
const oldOnes = (tables: Both<Dated>, history: History): { readonly some: boolean; readonly whose: string } => {
  const known = PLAYERS.filter((player) => tables[player] !== undefined);
  const old = known.filter((player) => { const commit = tables[player]?.commit; return commit !== undefined && history.isOld(commit); });
  return { some: old.length > 0, whose: old.length === known.length ? '' : old.map((player) => PLAYER_NAMES[player]).join(', ') };
};
export const stale = (tables: Both<Dated>, history: History): string[] => {
  const { some, whose } = oldOnes(tables, history);
  return some ? [pill(whose === '' ? 'Out of date' : `${whose}: out of date`, 'warn')] : [];
};
// The same for a list of tables: null when nothing in it is old.
export const staleWords = (tables: Both<Dated>, history: History): string | null => {
  const { some, whose } = oldOnes(tables, history);
  if (!some) return null;
  return whose === '' ? '' : ` (${whose.toLowerCase()})`;
};
// A table that only one player was measured for.
export const alone = (table: Dated & { readonly player: string }): Both<Dated> => ({ [table.player === 'strong' ? 'strong' : 'usual']: table });

// One cell for each player. A mark only where the number is judged, and only when it is off or rests on too few runs.
export const wonCells = (rates: Both<Rate>, tables: Both<Dated>, band: Band | undefined, limit: number, history: History): Cell[] =>
  PLAYERS.map((player) => {
    const rate = rates[player];
    if (rate === undefined || rate.percent === null) return counted(null);
    const verdict = judge(rate, band, limit);
    const mark = isJudged(player, tables[player], history) && (isOff(verdict) || isThin(rate)) ? `${pill(...verdict)} ` : '';
    return { html: `${mark}${round(rate.percent)}%${rate.plusMinus === null ? '' : ` <small>±${round(rate.plusMinus)}</small>`}`, by: rate.percent };
  });

type Named = { readonly name: string; readonly value: number | null; readonly words: string };
// The two ends of a list, for a heading.
export const ends = (rates: readonly Named[]): string => {
  const known = rates.flatMap(({ name, value, words }) => (value === null ? [] : [{ value, words: `${name}${words}` }])).toSorted((a, b) => b.value - a.value);
  const [best, worst] = [known[0], known.at(-1)];
  return best === undefined || worst === undefined ? 'not measured yet' : `strongest ${best.words}, weakest ${worst.words}`;
};
// The same for a table of runs won: the strong player's, or as long as there is none, the usual one's.
export const endsOfBest = (names: readonly { readonly id: string; readonly name: string }[], tables: Both<Dated & { readonly rows: readonly (Rate & { readonly id: string })[] }>): string => {
  const player = PLAYERS.find((each) => tables[each] !== undefined);
  if (player === undefined) return 'not measured yet';
  if (tables[player]?.rows.some(isThin) === true) return `${PLAYER_NAMES[player].toLowerCase()}: too few runs of each to rank them`;
  const percentOf = (id: string): number | null => tables[player]?.rows.find((row) => row.id === id)?.percent ?? null;
  const missing = names.filter(({ id }) => percentOf(id) === null).length;
  return `${PLAYER_NAMES[player].toLowerCase()}: ${ends(names.map(({ id, name }) => ({ name, value: percentOf(id), words: ` ${round(percentOf(id) ?? 0)}%` })))}${missing > 0 && missing < names.length ? `, ${missing} not measured` : ''}`;
};
export const rateOf = (id: string, tables: Both<{ readonly rows: readonly (Rate & { readonly id: string })[] }>): Both<Rate> => ({
  strong: tables.strong?.rows.find((row) => row.id === id), usual: tables.usual?.rows.find((row) => row.id === id),
});
