import { SECRET_IDS } from '../src/rules/secrets.ts';
import { AREA_IDS, area, species, STARTERS } from '../src/rules/species.ts';
import type { SpeciesId } from '../src/rules/species.ts';
import type { History } from './history.ts';
import { counted, illustrated, pill, said, sub, table, text } from './html.ts';
import type { Block } from './html.ts';
import { animalImage, crossImage, mixImage } from './pictures.ts';
import { alone, ends, ENOUGH, isJudged, isOff, judge, judgedRows, PLAYER_NAMES, playersExplained, stale } from './players.ts';
import { PLAYERS } from './results.ts';
import type { Band, Dated, Rate, Results, Target, Tried } from './results.ts';
import { capital, dayOf, NOT_YET, round, SOON } from './words.ts';

// The tables of what was measured: each one says when, on which rules, how often, and whether the rules have moved on.
const EXTINCT: ReadonlySet<SpeciesId> = new Set(AREA_IDS.map((id) => area(id).boss));
export const EVERYONE: readonly SpeciesId[] = [...STARTERS, ...AREA_IDS.map(area).flatMap(({ prey, boss }) => prey.concat(boss))];
export const nameOf = (id: string): string => { const known = EVERYONE.find((each) => each === id); return known === undefined ? id : capital(species(known).name); };
const imageOf = (id: string): string => { const known = EVERYONE.find((each) => each === id); return known === undefined ? '' : animalImage(known); };
// The kinds as the targets call them.
export const kindOf = (id: SpeciesId): 'starters' | 'wild' | 'extinct' => {
  if (STARTERS.includes(id)) return 'starters';
  return EXTINCT.has(id) ? 'extinct' : 'wild';
};
export const KINDS: Readonly<Record<string, string>> = { starters: 'Farm animals', wild: 'Wild animals', extinct: 'Extinct animals', crosses: 'Good ordinary crosses', specials: 'Special crosses' };

const thousands = (count: number): string => count.toLocaleString('en-US');
const age = (commit: string, history: History): string => (history.isOld(commit) ? 'The rules have changed since.' : 'These are still the rules.');
export const stamp = ({ date, commit, note }: Dated, size: string, history: History): string =>
  `<p class="stamp">Measured ${text(dayOf(date))} ${commit === undefined ? 'in the test version' : `on rules ${text(commit)}`}${size === '' ? '' : `, ${text(size)}`}.${commit === undefined ? '' : ` ${age(commit, history)}`}</p><details><summary>How it was measured</summary><p>${text(note)}</p></details>`;
export const runsEach = (rates: readonly Rate[]): string => {
  const lives = rates.flatMap(({ lives: count }) => (count === null ? [] : [count]));
  const [low, high] = [Math.min(...lives), Math.max(...lives)];
  if (lives.length === 0) return '';
  return `${low === high ? thousands(low) : `${thousands(low)} to ${thousands(high)}`} runs each`;
};
const shade = (band: Band | undefined): string => {
  const [low, high] = band ?? [];
  return low === undefined || high === undefined ? '' : `<i class="aim" style="left:${low}%;width:${high - low}%"></i>`;
};
const NONE: Tried = { percent: null, plusMinus: null, lives: null };
// One bar. The target is shaded for the strong player only, and only its numbers get a verdict.
type Shown = { readonly which: string; readonly rate: Tried; readonly band: Band | undefined; readonly judged: boolean; readonly limit: number };
const line = ({ which, rate, band, judged, limit }: Shown): string => {
  const { percent, plusMinus, lives, provisional = false } = rate;
  const runs = [plusMinus === null ? '' : `±${round(plusMinus)}`, lives === null ? '' : `in ${thousands(lives)} runs`].filter((part) => part !== '').join(' ');
  const marks = [...(percent === null || judged ? [pill(...judge(rate, band, limit))] : []), ...(provisional ? [pill('Provisional', 'quiet')] : []), ...(runs === '' ? [] : [`<small>${text(runs)}</small>`])];
  return `<span class="who">${which}</span><span class="rate">${percent === null ? '–' : `${round(percent)}%`}</span><span class="verdict">${marks.join(' ')}</span>
<div class="bar" aria-hidden="true">${shade(band)}<i class="fill" style="width:${percent ?? 0}%"></i><i class="cap bad" style="left:${limit}%"></i></div>`;
};
const wanted = ({ goal, all, each, few }: Target): string => [
  capital(goal), [`Target ${all.join('–')}%`, ...(each === undefined ? [] : [`each one ${each.join('–')}%`]), ...(few === undefined ? [] : [`at most ${few.most} above ${few.over}%`])].join(', '),
].join(' · ');
const bars = (kind: string, { winRates: tables, targets, limit, trial }: Results, history: History): string => {
  const target = targets[kind];
  const tried = trial?.kinds.find((each) => each.kind === kind);
  const lines = PLAYERS.map((player) => line({
    which: PLAYER_NAMES[player], rate: tables[player]?.rows.find((row) => row.kind === kind) ?? NONE, band: player === 'strong' ? target?.all : undefined, judged: isJudged(player, tables[player], history), limit,
  }));
  const soon = tried === undefined || trial === undefined ? [] : [line({ which: `${text(SOON)} <small>${text(NOT_YET)}</small>`, rate: tried, band: trial.player === 'strong' ? target?.all : undefined, judged: trial.player === 'strong', limit })];
  return `<li><b>${text(KINDS[kind] ?? kind)}${target === undefined ? '' : ` <small>${text(wanted(target))}</small>`}</b>\n${[...lines, ...soon].join('\n')}</li>`;
};
const onTarget = ({ winRates: { strong }, targets, limit }: Results, history: History): string => {
  if (!isJudged('strong', strong, history)) return 'strong player: not measured on these rules yet';
  const rows = judgedRows(strong, history);
  const missed = rows.filter((row) => isOff(judge(row, targets[row.kind]?.all, limit))).length;
  return `strong player: ${missed === 0 ? 'no kind is clearly off target' : `${missed} of ${rows.length} off target`}`;
};

// One of each kind, to stand for it. An ordinary cross is of the first two farm animals.
const faces = (): Readonly<Record<string, string>> => {
  const [first, second] = STARTERS;
  const [home] = AREA_IDS.map(area);
  const [wild] = home?.prey ?? [];
  const [special] = SECRET_IDS;
  return {
    ...(first === undefined ? {} : { starters: animalImage(first) }), ...(wild === undefined ? {} : { wild: animalImage(wild) }), ...(home === undefined ? {} : { extinct: animalImage(home.boss) }),
    ...(first === undefined || second === undefined ? {} : { crosses: mixImage(first, second) }), ...(special === undefined ? {} : { specials: crossImage(special) }),
  };
};
// The win rates at a glance, above everything else: what the strong player wins with each kind, where its target lies, and whether it is met.
const tile = (row: Rate & { readonly kind: string }, { targets, limit }: Results, judged: boolean): string => {
  const { percent } = row;
  const band = targets[row.kind]?.all;
  const [words, tone] = judge(row, band, limit);
  const mark = percent === null ? '' : `<i class="dot" style="left:${round(Math.min(100, percent))}%"></i>`;
  return `<li${judged && isOff([words, tone]) ? ` class="${tone}"` : ''}><span class="face">${faces()[row.kind] ?? ''}</span><b>${text(KINDS[row.kind] ?? row.kind)}</b><span class="figure">${percent === null ? '–' : `${round(percent)}%`}</span>${judged ? pill(words, tone) : ''}
<span class="gauge" aria-hidden="true">${shade(band)}${mark}</span><small>${band === undefined ? 'No target set' : `Target ${text(band.join('–'))}%`}</small></li>`;
};
export const glance = (results: Results, history: History): string => {
  const strong = results.winRates.strong;
  if (strong === undefined || strong.rows.length === 0) return '';
  return `<section class="glance" aria-label="Win rates at a glance"><h2>Runs won by the strong player</h2>
<ul class="tiles">${strong.rows.map((row) => tile(row, results, isJudged('strong', strong, history))).join('\n')}</ul></section>
`;
};
export const winRates = (results: Results, history: History): Block => {
  const { winRates: tables, targets, limit, trial } = results;
  const stamps = PLAYERS.flatMap((player) => { const measured = tables[player]; return measured === undefined ? [] : [sub(PLAYER_NAMES[player]), stamp(measured, '', history)]; });
  return {
    id: 'wins', title: 'Win rates', gist: onTarget(results, history), flags: stale(tables, history), open: true, parts: [
      `<ul class="bars">${Object.keys(targets).map((kind) => bars(kind, results, history)).join('\n')}</ul>`,
      `<p class="key">Bar: runs won. Shaded: the target, for the strong player only. A miss smaller than the ± counts as on target. With fewer than ${ENOUGH} runs nothing is judged. Red line: ${limit}%. Nothing may win more than that.</p>`,
      playersExplained, ...stamps, ...(trial === undefined ? [] : [sub(SOON), stamp(trial, '', history)]),
    ],
  };
};
export const farmRates = ({ starters }: Results, history: History): Block => ({
  id: 'starters', title: 'What mutations do for farm animals', gist: `with the best one offered: ${ends(starters.rows.map(({ id, best }) => ({ name: nameOf(id), value: best, words: ` ${round(best ?? 0)}%` })))}`, flags: stale(alone(starters), history), parts: [
    `<p>Runs won by the ${text(starters.player)} player.</p>`,
    table('What mutations do for farm animals', [{ title: 'Animal' }, { title: 'No mutations', number: true }, { title: 'Any offered', number: true }, { title: 'Best offered', number: true }],
      starters.rows.map(({ id, none, any, best }) => ({ id: `starter-${id}`, cells: [illustrated(imageOf(id), said(nameOf(id))), counted(none, '%'), counted(any, '%'), counted(best, '%')] })), true),
    stamp(starters, `${thousands(starters.lives)} runs each`, history),
  ],
});

const worth = (value: number | null, most: number): { html: string; by: number } =>
  (value === null ? { html: '<span class="none">not measured</span>', by: -Infinity } : { html: `<span class="worth"><i style="width:${round(Math.max(0, value / most) * 100)}%"></i></span><b>${value < 0 ? '−' : '+'}${Math.abs(value).toFixed(1)}</b>`, by: value });
export const strength = (duel: number | null, boss: number | null, most: number): { html: string; by: number }[] => [worth(duel, most), worth(boss, most)];
export const mostOf = (rows: readonly { readonly duel: number | null; readonly boss: number | null }[]): number => Math.max(1, ...rows.flatMap(({ duel, boss }) => [duel ?? 0, boss ?? 0]));
export const fights = ({ fights: count, plusMinus: { duel, boss } }: Pick<Results['stats'], 'fights' | 'plusMinus'>): string => `${thousands(count)} fights each; give or take ${duel === null ? '?' : round(duel)} in a duel, ${boss === null ? '?' : round(boss)} against a boss`;
export const statsTable = ({ stats }: Results, history: History): Block => ({
  id: 'stats', title: 'Stats', gist: `what one more point is worth: ${ends(stats.rows.map(({ stat, duel, boss }) => ({ name: stat, value: duel === null || boss === null ? null : duel + boss, words: '' })))}`, flags: stale(alone(stats), history), parts: [
    `<p>Extra wins out of 100 fights for one more point. Played by the ${text(stats.player)} player.</p>`,
    table('What one more point is worth', [{ title: 'Stat' }, { title: 'In a duel', number: true }, { title: 'Against a boss', number: true }],
      stats.rows.map(({ stat, duel, boss }) => ({ cells: [said(capital(stat)), ...strength(duel, boss, mostOf(stats.rows))] })), true),
    stamp(stats, fights(stats), history),
  ],
});
