import { AREA_IDS, area, species, STARTERS } from '../src/rules/species.ts';
import type { SpeciesId } from '../src/rules/species.ts';
import type { History } from './history.ts';
import { counted, pill, said, sub, table, text } from './html.ts';
import type { Tone } from './html.ts';
import type { Measured, Rate, Results } from './results.ts';
import { capital, dayOf, round } from './words.ts';

// The tables of what was measured: each one says when, on which rules, how often, and whether the rules have moved on.
export const EXTINCT: readonly SpeciesId[] = AREA_IDS.map((id) => area(id).boss);
export const EVERYONE: readonly SpeciesId[] = [...STARTERS, ...AREA_IDS.map(area).flatMap(({ prey, boss }) => prey.concat(boss))];
export const nameOf = (id: string): string => { const known = EVERYONE.find((each) => each === id); return known === undefined ? id : capital(species(known).name); };
const KINDS: Readonly<Record<string, string>> = { starters: 'Farm animals', wild: 'Wild animals', extinct: 'Extinct animals', crosses: 'Good crosses', specials: 'Special crosses' };

const thousands = (count: number): string => count.toLocaleString('en-US');
export const stamp = ({ date, commit, note }: Measured, size: string, history: History): string =>
  `<p class="stamp">${history.isOld(commit) ? pill('Out of date: the rules have changed since', 'warn') : pill('Up to date', 'good')} <span>Measured ${text(dayOf(date))} on rules ${text(commit)}${size === '' ? '' : `, ${text(size)}`}.</span></p><details><summary>How it was measured</summary><p>${text(note)}</p></details>`;

type Caps = Results['caps'];
type Verdict = readonly [words: string, tone: Tone];
export const capVerdict = (percent: number | null, caps: Caps): Verdict | null => {
  if (percent === null) return ['Not measured', 'quiet'];
  if (percent > caps.hard) return [`Over ${caps.hard}%`, 'bad'];
  return percent > caps.soft ? [`Over ${caps.soft}%`, 'warn'] : null;
};
// A miss smaller than the measurement can tell counts as on target.
const verdict = ({ percent, plusMinus }: Rate, aim: readonly number[] | undefined, caps: Caps): Verdict => {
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
const bar = (kind: string, rate: Rate, { aim, goal }: { aim?: readonly number[] | undefined; goal?: string | undefined }, caps: Caps): string => {
  const { percent, plusMinus, lives } = rate;
  const [words, tone] = verdict(rate, aim, caps);
  const games = `${plusMinus === null ? '' : `±${round(plusMinus)}`}${lives === null ? '' : ` in ${thousands(lives)} games`}`;
  const wanted = aim === undefined ? '' : `Target ${aim.join('–')}%`;
  return `<li><b>${text(KINDS[kind] ?? kind)}</b><span class="rate">${percent === null ? '–' : `${round(percent)}%`}</span>${pill(words, tone)}
<div class="bar" aria-hidden="true">${band(aim)}<i class="fill" style="width:${percent ?? 0}%"></i><i class="cap warn" style="left:${caps.soft}%"></i><i class="cap bad" style="left:${caps.hard}%"></i></div>
<small>${text([goal === undefined ? '' : capital(goal), wanted, games].filter((part) => part.trim() !== '').join(' · '))}</small></li>`;
};
export const winRates = ({ winRates: rates, starters, caps }: Results, history: History): string[] => [
  `<ul class="bars">${rates.rows.map((row) => bar(row.kind, row, row, caps)).join('\n')}</ul>`,
  `<p class="key">Bar: whole games won. Shaded: the target. Lines: ${caps.soft}%, the limit to stay under, and ${caps.hard}%, the limit nothing may pass. A miss smaller than the ± counts as on target.</p>`,
  stamp(rates, '', history),
  sub('Each farm animal'),
  table('Each farm animal', [{ title: 'Animal' }, { title: 'No mutations', number: true }, { title: 'Any mutation offered', number: true }, { title: 'Best one offered', number: true }],
    starters.rows.map(({ id, none, any, best }) => ({ id: `starter-${id}`, cells: [said(nameOf(id)), counted(none, '%'), counted(any, '%'), counted(best, '%')] })), true),
  stamp(starters, `${thousands(starters.lives)} games each`, history),
];

const worth = (value: number | null, most: number): { html: string; by: number } =>
  (value === null ? { html: '<span class="none">not measured</span>', by: -Infinity } : { html: `<span class="worth"><i style="width:${round(Math.max(0, value / most) * 100)}%"></i></span><b>${value < 0 ? '−' : '+'}${Math.abs(value).toFixed(1)}</b>`, by: value });
export const strength = (duel: number | null, boss: number | null, most: number): { html: string; by: number }[] => [worth(duel, most), worth(boss, most)];
export const mostOf = (rows: readonly { readonly duel: number | null; readonly boss: number | null }[]): number => Math.max(1, ...rows.flatMap(({ duel, boss }) => [duel ?? 0, boss ?? 0]));
export const fights = ({ fights: count, plusMinus: { duel, boss } }: Pick<Results['stats'], 'fights' | 'plusMinus'>): string => `${thousands(count)} fights each; give or take ${duel === null ? '?' : round(duel)} in a duel, ${boss === null ? '?' : round(boss)} against a boss`;
export const statsTable = ({ stats }: Results, history: History): string[] => [
  sub('What one more point is worth'),
  '<p>Extra wins out of 100 fights.</p>',
  table('What one more point is worth', [{ title: 'Stat' }, { title: 'In a duel', number: true }, { title: 'Against a boss', number: true }],
    stats.rows.map(({ stat, duel, boss }) => ({ cells: [said(capital(stat)), ...strength(duel, boss, mostOf(stats.rows))] })), true),
  stamp(stats, fights(stats), history),
];
