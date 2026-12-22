import { readFileSync } from 'node:fs';
import { choosing, sorting } from './buttons.ts';
import type { History } from './history.ts';
import { hitRules } from './hits.ts';
import { pill, said, section, sub, table, text } from './html.ts';
import { statsTable, winRates } from './measured.ts';
import type { Results } from './results.ts';
import { animals, crosses, mutations, roundTwo, statuses } from './rules.ts';
import { dayOf } from './words.ts';

// The whole page as one file, for claude.ai or any browser: nothing is loaded from anywhere.
const NAV = [['wins', 'Win rates'], ['stats', 'Stats'], ['animals', 'Animals'], ['mutations', 'Mutations'], ['statuses', 'Statuses'], ['crosses', 'Special crosses'], ['round-two', 'Round two'], ['changes', 'Changes']] as const;
const about = 'The balance of a pixel-art animal fighting game: win rates against their targets, every animal, mutation, status and special cross with its numbers, and what has changed. A reference page of sortable tables, made from the game’s own rules. Also a stat sheet, a tier list or patch notes.';

const counts = (count: number, one: string, many: string): string => `${count} ${count === 1 ? one : many}`;
const top = ({ updated, waiting, testing, winRates: rates, starters, stats, mutations: grown, specials }: Results, { changes, unsaved, isOld }: History): string => {
  const [latest] = changes;
  const old = [rates, starters, stats, grown, specials].filter(({ commit }) => isOld(commit)).length;
  return `<header><h1>Game balance</h1>
<p>${latest === undefined ? '' : `Rules of ${text(dayOf(latest.when))} (${text(latest.commit)}). `}Measurements of ${text(dayOf(updated))}.</p>
<p class="state">${unsaved ? pill('Includes rules that are not saved yet', 'warn') : ''}${old === 0 ? pill('All measurements up to date', 'good') : pill(`${counts(old, 'table', 'tables')} out of date`, 'warn')}
<a href="#changes">${pill(waiting.length === 0 ? 'Nothing waits for your answer' : `${counts(waiting.length, 'question waits', 'questions wait')} for your answer`, waiting.length === 0 ? 'quiet' : 'warn')}</a>
<a href="#changes">${pill(`${counts(testing.length, 'change', 'changes')} being tested`, 'quiet')}</a></p></header>`;
};

const dated = (name: string, title: string, rows: readonly (readonly [string, string])[], none: string): string =>
  (rows.length === 0 ? `<p>${text(none)}</p>` : table(name, [{ title, words: true }, { title: 'Since' }], rows.map(([words, since]) => ({ cells: [said(words), said(dayOf(since))] }))));
const news = ({ waiting, testing }: Results, { changes }: History): string[] => [
  sub('Waiting for your answer'), dated('Waiting for your answer', 'Question', waiting.map(({ question, since }) => [question, since]), 'Nothing right now.'),
  sub('Being tested'), dated('Being tested', 'Change', testing.map(({ what, since }) => [what, since]), 'Nothing right now.'),
  sub('In the game'), table('In the game', [{ title: 'Change', words: true }, { title: 'When' }, { title: 'Commit' }], changes.map(({ title, when, commit }) => ({ cells: [said(title), said(dayOf(when)), said(commit)] }))),
];

const STYLE = readFileSync(new URL('page.css', import.meta.url), 'utf8');
export const pageOf = (results: Results, history: History): string => `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><title>Game balance</title><meta name="claude:search" content="${text(about)}">
<meta name="viewport" content="width=device-width,initial-scale=1">
<style>
${STYLE}</style></head><body>
${top(results, history)}
<nav aria-label="Sections">${NAV.map(([id, title]) => `<a href="#${id}">${text(title)}</a>`).join('')}</nav>
<main>
${section('wins', 'Win rates', winRates(results, history))}
${section('stats', 'Stats', [...statsTable(results, history), hitRules()])}
${section('animals', 'Animals', animals())}
${section('mutations', 'Mutations', mutations(results, history))}
${section('statuses', 'Statuses', [statuses()])}
${section('crosses', 'Special crosses', crosses(results, history))}
${section('round-two', 'Round two', roundTwo())}
${section('changes', 'Changes', news(results, history))}
</main>
<script>
(${sorting.toString()})();
(${choosing.toString()})();
</script></body></html>
`;
