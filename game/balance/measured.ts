import { AREA_IDS, area, species, STARTERS } from '../src/rules/species.ts';
import type { SpeciesId } from '../src/rules/species.ts';
import type { History } from './history.ts';
import { counted, illustrated, pill, said, table, text } from './html.ts';
import type { Block, Cell, Tone } from './html.ts';
import { animalImage } from './pictures.ts';
import type { Dated, Rate, Results, Tried } from './results.ts';
import { capital, dayOf, NOT_YET, NOW, round, SOON } from './words.ts';

// The tables of what was measured: each one says when, on which rules, how often, and whether the rules have moved on.
export const EXTINCT: readonly SpeciesId[] = AREA_IDS.map((id) => area(id).boss);
export const EVERYONE: readonly SpeciesId[] = [...STARTERS, ...AREA_IDS.map(area).flatMap(({ prey, boss }) => prey.concat(boss))];
export const nameOf = (id: string): string => { const known = EVERYONE.find((each) => each === id); return known === undefined ? id : capital(species(known).name); };
const imageOf = (id: string): string => { const known = EVERYONE.find((each) => each === id); return known === undefined ? '' : animalImage(known); };
export const KINDS: Readonly<Record<string, string>> = { starters: 'Farm animals', wild: 'Wild animals', extinct: 'Extinct animals', crosses: 'Good crosses', specials: 'Special crosses' };

const thousands = (count: number): string => count.toLocaleString('en-US');
export const stale = (measured: Dated | undefined, history: History): string[] => (measured?.commit !== undefined && history.isOld(measured.commit) ? [pill('Out of date', 'warn')] : []);
const age = (commit: string, history: History): string => (history.isOld(commit) ? 'The rules have changed since.' : 'These are still the rules.');
export const stamp = ({ date, commit, note }: Dated, size: string, history: History): string =>
  `<p class="stamp">Measured ${text(dayOf(date))} ${commit === undefined ? 'in the test version' : `on rules ${text(commit)}`}${size === '' ? '' : `, ${text(size)}`}.${commit === undefined ? '' : ` ${age(commit, history)}`}</p><details><summary>How it was measured</summary><p>${text(note)}</p></details>`;
export const gamesEach = (rates: readonly Rate[]): string => {
  const lives = rates.flatMap(({ lives: count }) => (count === null ? [] : [count]));
  const [low, high] = [Math.min(...lives), Math.max(...lives)];
  if (lives.length === 0) return '';
  return `${low === high ? thousands(low) : `${thousands(low)} to ${thousands(high)}`} games each`;
};
// The two ends of a list, for a heading.
export const ends = (rates: readonly { readonly name: string; readonly value: number | null; readonly words: string }[]): string => {
  const known = rates.flatMap(({ name, value, words }) => (value === null ? [] : [{ value, words: `${name}${words}` }])).toSorted((a, b) => b.value - a.value);
  const [best, worst] = [known[0], known.at(-1)];
  return best === undefined || worst === undefined ? 'not measured yet' : `strongest ${best.words}, weakest ${worst.words}`;
};

type Caps = Results['caps'];
type Verdict = readonly [words: string, tone: Tone];
export const capVerdict = (percent: number | null, caps: Caps): Verdict | null => {
  if (percent === null) return ['Not measured', 'quiet'];
  if (percent > caps.hard) return [`Over ${caps.hard}%`, 'bad'];
  return percent > caps.soft ? [`Over ${caps.soft}%`, 'warn'] : null;
};
export const rateCell = (rate: Rate | undefined, caps: Caps): Cell => {
  if (rate === undefined || rate.percent === null) return counted(null);
  const flag = capVerdict(rate.percent, caps);
  return { html: `${flag === null ? '' : `${pill(...flag)} `}${round(rate.percent)}%${rate.plusMinus === null ? '' : ` <small>±${round(rate.plusMinus)}</small>`}`, by: rate.percent };
};
// A miss smaller than the measurement can tell counts as on target.
export const verdict = ({ percent, plusMinus }: Rate, aim: readonly number[] | undefined, caps: Caps): Verdict => {
  const slack = plusMinus ?? 0;
  const capped = capVerdict(percent, caps);
  const [low, high] = aim ?? [];
  if (capped !== null) return capped;
  if (percent === null || low === undefined || high === undefined) return ['No target set', 'quiet'];
  if (percent + slack < low) return ['Too low', 'bad'];
  return percent - slack > high ? ['Too high', 'warn'] : ['On target', 'good'];
};

const band = (aim: readonly number[] | undefined): string => {
  const [low, high] = aim ?? [];
  return low === undefined || high === undefined ? '' : `<i class="aim" style="left:${low}%;width:${high - low}%"></i>`;
};
type Aimed = Results['winRates']['rows'][number];
const line = (which: string, rate: Tried, { aim }: Aimed, caps: Caps): string => {
  const { percent, plusMinus, lives, provisional = false } = rate;
  const games = `${plusMinus === null ? '' : `±${round(plusMinus)}`}${lives === null ? '' : ` in ${thousands(lives)} games`}`.trim();
  return `<span>${which}</span><span class="rate">${percent === null ? '–' : `${round(percent)}%`}</span><span>${pill(...verdict(rate, aim, caps))}${provisional ? ` ${pill('Provisional', 'quiet')}` : ''}${games === '' ? '' : ` <small>${text(games)}</small>`}</span>
<div class="bar" aria-hidden="true">${band(aim)}<i class="fill" style="width:${percent ?? 0}%"></i><i class="cap warn" style="left:${caps.soft}%"></i><i class="cap bad" style="left:${caps.hard}%"></i></div>`;
};
const bars = (row: Aimed, tried: Tried | undefined, caps: Caps): string => {
  const { kind, aim, goal } = row;
  const wanted = [goal === undefined ? '' : capital(goal), aim === undefined ? '' : `Target ${aim.join('–')}%`].filter((part) => part !== '').join(' · ');
  const soon = tried === undefined ? '' : `\n${line(`${text(SOON)} <small>${text(NOT_YET)}</small>`, tried, row, caps)}`;
  return `<li><b>${text(KINDS[kind] ?? kind)}${wanted === '' ? '' : ` <small>${text(wanted)}</small>`}</b>\n${line(text(NOW), row, row, caps)}${soon}</li>`;
};
export const winRates = ({ winRates: rates, caps, trial }: Results, history: History): Block => {
  const tried = (kind: string): Tried | undefined => trial?.kinds.find((each) => each.kind === kind);
  const isOff = (rate: Rate, aim: Aimed['aim']): boolean => ['warn', 'bad'].includes(verdict(rate, aim, caps)[1]);
  const missed = rates.rows.filter((row) => isOff(row, row.aim)).length;
  const soon = rates.rows.filter(({ kind, aim }) => { const rate = tried(kind); return rate !== undefined && isOff(rate, aim); }).length;
  return {
    id: 'wins', title: 'Win rates', gist: `${missed === 0 ? 'every kind with a target is on it' : `${missed} of ${rates.rows.length} off target`}${trial === undefined ? '' : `; ${SOON.toLowerCase()}, ${soon === 0 ? 'none off target' : `${soon} of ${rates.rows.length}`}`}`, flags: stale(rates, history), open: true, parts: [
      `<ul class="bars">${rates.rows.map((row) => bars(row, tried(row.kind), caps)).join('\n')}</ul>`,
      `<p class="key">Bar: whole games won. Shaded: the target. Lines: ${caps.soft}%, the limit to stay under, and ${caps.hard}%, the limit nothing may pass. A miss smaller than the ± counts as on target.</p>`,
      stamp(rates, '', history), ...(trial === undefined ? [] : [stamp(trial, '', history)]),
    ],
  };
};
export const farmRates = ({ starters }: Results, history: History): Block => ({
  id: 'starters', title: 'What mutations do for farm animals', gist: `with the best one offered: ${ends(starters.rows.map(({ id, best }) => ({ name: nameOf(id), value: best, words: ` ${round(best ?? 0)}%` })))}`, flags: stale(starters, history), parts: [
    '<p>Whole games won.</p>',
    table('What mutations do for farm animals', [{ title: 'Animal' }, { title: 'No mutations', number: true }, { title: 'Any offered', number: true }, { title: 'Best offered', number: true }],
      starters.rows.map(({ id, none, any, best }) => ({ id: `starter-${id}`, cells: [illustrated(imageOf(id), said(nameOf(id))), counted(none, '%'), counted(any, '%'), counted(best, '%')] })), true),
    stamp(starters, `${thousands(starters.lives)} games each`, history),
  ],
});

const worth = (value: number | null, most: number): { html: string; by: number } =>
  (value === null ? { html: '<span class="none">not measured</span>', by: -Infinity } : { html: `<span class="worth"><i style="width:${round(Math.max(0, value / most) * 100)}%"></i></span><b>${value < 0 ? '−' : '+'}${Math.abs(value).toFixed(1)}</b>`, by: value });
export const strength = (duel: number | null, boss: number | null, most: number): { html: string; by: number }[] => [worth(duel, most), worth(boss, most)];
export const mostOf = (rows: readonly { readonly duel: number | null; readonly boss: number | null }[]): number => Math.max(1, ...rows.flatMap(({ duel, boss }) => [duel ?? 0, boss ?? 0]));
export const fights = ({ fights: count, plusMinus: { duel, boss } }: Pick<Results['stats'], 'fights' | 'plusMinus'>): string => `${thousands(count)} fights each; give or take ${duel === null ? '?' : round(duel)} in a duel, ${boss === null ? '?' : round(boss)} against a boss`;
export const statsTable = ({ stats }: Results, history: History): Block => ({
  id: 'stats', title: 'Stats', gist: `what one more point is worth: ${ends(stats.rows.map(({ stat, duel, boss }) => ({ name: stat, value: duel === null || boss === null ? null : duel + boss, words: '' })))}`, flags: stale(stats, history), parts: [
    '<p>Extra wins out of 100 fights for one more point.</p>',
    table('What one more point is worth', [{ title: 'Stat' }, { title: 'In a duel', number: true }, { title: 'Against a boss', number: true }],
      stats.rows.map(({ stat, duel, boss }) => ({ cells: [said(capital(stat)), ...strength(duel, boss, mostOf(stats.rows))] })), true),
    stamp(stats, fights(stats), history),
  ],
});
