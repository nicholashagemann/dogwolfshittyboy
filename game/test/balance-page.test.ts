import assert from 'node:assert/strict';
import type { History } from '../balance/history.ts';
import { saveNote } from '../balance/notes.ts';
import { pageOf } from '../balance/page.ts';
import { inGame } from '../balance/rules.ts';
import { results } from '../balance/results.ts';
import { capital } from '../balance/words.ts';
import type { Build, Dated, Results } from '../balance/results.ts';
import { RULES } from '../src/rules/balance.ts';
import { born, builds, purebred, statOf } from '../src/rules/creature.ts';
import { mutation, MUTATION_IDS, STATUSES } from '../src/rules/moves.ts';
import type { Perks, Status } from '../src/rules/moves.ts';
import { bossesOf } from '../src/rules/pack.ts';
import { secret, SECRET_IDS } from '../src/rules/secrets.ts';
import { area, AREA_IDS, species, STARTERS, STATS } from '../src/rules/species.ts';
import type { SpeciesId } from '../src/rules/species.ts';
import { check } from './arena.ts';

const NOW: History = { changes: [{ commit: 'abc1234', when: '2026-12-22 14:14', title: 'A <b>batch</b>' }], unsaved: false, isOld: () => false };
const page = pageOf(results, NOW);
const plain = (html: string): string => html.replaceAll(/<[^>]+>/g, '|').replaceAll(/\s*\|[\s|]*/g, '|').replaceAll('&#39;', "'").replaceAll('&lt;', '<').replaceAll('&gt;', '>');
const nameOfAbility = (id: SpeciesId): string => { const { special } = species(id); return special.kind === 'move' ? special.move.name : special.name; };
// One row of a table, as its cells of text.
const rowIn = (html: string, id: string): string => {
  const [, found] = new RegExp(`<tbody id="${id}"[^>]*>(.*?)</tbody>`, 's').exec(html) ?? [];
  assert.ok(found !== undefined, `no row for ${id}`);
  return plain(found);
};
const has = (row: string, ...parts: readonly (string | number)[]): void => { for (const part of parts) assert.ok(row.toLowerCase().includes(String(part).toLowerCase()), `"${part}" is missing in ${row}`); };
const tidy = (value: number): string => String(Math.round(value * 10) / 10);
const EVERYONE = [...STARTERS, ...AREA_IDS.map(area).flatMap(({ prey, boss }) => prey.concat(boss))];

check('every animal is on the balance page, with the stats it has in the game', () => {
  assert.equal(EVERYONE.length, 48);
  for (const id of EVERYONE) {
    const { name, special } = species(id);
    const stats = STATS.map((stat) => statOf(born(purebred(id)), stat));
    has(rowIn(page, `animal-${id}`), `|${name}|`, `|${nameOfAbility(id)}|`, `|${[...stats, stats.reduce((a, b) => a + b, 0)].map(tidy).join('|')}|`);
    if (special.kind === 'move' && special.move.power > 0) has(rowIn(page, `animal-${id}`), `power ${tidy(special.move.power * 100)}`);
  }
});
const numbersOf = (perks: Perks): string[] => {
  const known = [[perks.thorns, RULES.thorns, '% health'], [perks.lucky, RULES.insight, ' points'], ...[perks['slip bite'], perks['slip leg'], perks['slip body']].map((slip) => [slip, RULES.slip, '%'] as const)] as const;
  return known.flatMap(([n, each, unit]) => (n === undefined ? [] : [`${tidy(n * each * 100)}${unit}`]));
};
check('every mutation is on it, with its numbers', () => {
  for (const id of MUTATION_IDS) {
    const { name, stats = {}, inflict = {}, ripe, perks = {} } = mutation(id);
    const row = rowIn(page, `mutation-${id}`);
    has(row, `|${name}|`, ...STATS.flatMap((stat) => { const by = stats[stat]; return by === undefined ? [] : [`${by < 0 ? '−' : '+'}${Math.abs(by)} ${stat}`]; }));
    for (const status of Object.values(inflict)) has(row, `from ${ripe ?? RULES.ripe[status]} charge`);
    has(row, ...numbersOf(perks));
  }
});
check('every status is on it, with the charge it needs and how long it lasts', () => {
  for (const status of STATUSES) has(rowIn(page, `status-${status}`), `|${status === 'rage' ? RULES.specialCharge : RULES.ripe[status]}|`, status === 'poison' ? 'whole fight' : `|${RULES.lastsFor[status]} turn`);
  has(rowIn(page, 'status-bleed'), `${tidy(RULES.bleed * 100)}% health`);
  has(rowIn(page, 'status-poison'), `${tidy(RULES.poison * 100)}% health`);
});
const causes = (status: Status): string => rowIn(page, `status-${status}`);
check('a status names everything that causes it: moves with a charge of their own, mutations and special crosses', () => {
  has(causes('rage'), "hook 'em", 'adrenal glands', 'minotaur');
  has(causes('blind'), 'peekaboo (from 4)', 'spray', 'stink bomb');
  has(causes('stun'), 'unsuspecting', 'headbanger');
});
check('every special cross is on it, with its parents and its points', () => {
  for (const id of SECRET_IDS) {
    const { name, ability, pair } = secret(id);
    const beasts = builds(...pair).map((genome) => born(genome));
    const row = rowIn(page, `cross-${id}`);
    has(row, `|${name}|`, ...pair.map((each) => species(each).name), `${capital(ability)}:`);
    for (const stat of STATS) has(row, ...[Math.min, Math.max].map((end) => tidy(end(...beasts.map((beast) => statOf(beast, stat))))));
    const points = beasts.map((beast) => STATS.reduce((sum, stat) => sum + statOf(beast, stat), 0));
    has(row, tidy(Math.min(...points)), tidy(Math.max(...points)));
  }
});
check('round two is on it as the game draws it', () => {
  has(rowIn(page, 'mutants'), `|${[...RULES.mutants, RULES.mutants[5] + 1].join('|')}|`);
  for (const id of AREA_IDS) has(rowIn(page, `boss-${id}`), species(area(id).boss).name, `|${bossesOf(id).flat().length}|`);
});
// Every table of measurements there is so far, by the part of the page it stands in.
const measured = ({ winRates, starters, stats, mutations, animals, lines, specials }: Results): (readonly [string, Dated])[] =>
  ([['wins', winRates], ['starters', starters], ['stats', stats], ['mutations', mutations], ['animals', animals], ['crosses', lines ?? specials]] as const).flatMap(([id, table]) => (table === undefined ? [] : [[id, table] as const]));
const isBuild = (build: Build): boolean => Object.values(build).every((from) => EVERYONE.some((each) => each === from));
check('everything measured belongs to something in the game', () => {
  assert.deepEqual(results.winRates.rows.map(({ kind }) => kind).toSorted(), ['crosses', 'extinct', 'specials', 'starters', 'wild']);
  assert.deepEqual(results.starters.rows.map(({ id }) => id).toSorted(), STARTERS.toSorted());
  assert.deepEqual(results.stats.rows.map(({ stat }) => stat).toSorted(), STATS.toSorted());
  assert.deepEqual(results.mutations.rows.map(({ id }) => id).toSorted(), MUTATION_IDS.toSorted());
  if (results.animals !== undefined) assert.deepEqual(results.animals.rows.map(({ id }) => id).toSorted(), EVERYONE.toSorted());
  if (results.lines !== undefined) assert.deepEqual(results.lines.rows.map(({ id }) => id).toSorted(), SECRET_IDS.toSorted());
  const { trial } = results;
  if (trial !== undefined) {
    assert.deepEqual(trial.animals.map(({ id }) => id).toSorted(), EVERYONE.toSorted());
    assert.deepEqual(trial.kinds.map(({ kind }) => kind).toSorted(), results.winRates.rows.map(({ kind }) => kind).toSorted());
    for (const kind of Object.keys(trial.ranges)) assert.ok(['starters', 'wild', 'extinct', 'specials'].includes(kind), kind);
  }
  for (const { id, build } of results.specials?.rows ?? []) assert.ok(SECRET_IDS.some((each) => each === id) && isBuild(build), id);
  const days = [results.updated, ...measured(results).map(([, { date }]) => date), ...[...results.testing, ...results.waiting].map(({ since }) => since)];
  for (const day of days) assert.match(day, /^\d{4}-\d\d-\d\d$/);
});

const rated = (percent: number | null, aim?: readonly number[]): string => {
  const [row] = results.winRates.rows;
  assert.ok(row !== undefined);
  const made: Results = { ...results, winRates: { ...results.winRates, rows: [{ ...row, percent, plusMinus: 2, aim }] } };
  return plain(/<ul class="bars">.*?<\/ul>/s.exec(pageOf(made, NOW))?.[0] ?? '');
};
check('a win rate is judged by its target and by the two limits', () => {
  const verdicts: readonly (readonly [string, string])[] = [
    [rated(10, [20, 40]), 'too low'], [rated(19, [20, 40]), 'on target'], [rated(30, [20, 40]), 'on target'], [rated(43, [20, 40]), 'too high'],
    [rated(91, [55, 100]), 'over 90%'], [rated(96, [55, 100]), 'over 95%'], [rated(null, [20, 40]), 'not measured'], [rated(30), 'no target set'],
  ];
  for (const [row, words] of verdicts) has(row, `|${words}|`);
});
const BLANK = { date: '2026-12-22', commit: 'abc1234', note: '' };
const rate = (percent: number | null) => ({ percent, plusMinus: percent === null ? null : 3, lives: percent === null ? null : 480 });
const LINE = { health: 6, attack: 5, defense: 4, speed: 3, dodge: 1.5, senses: 1 };
// The page as it is once every animal and every special cross has been measured, with these numbers for the first two of each.
const full = ([one, two]: readonly [number | null, number | null]): string => pageOf({
  ...results, ranges: undefined, animals: { ...BLANK, rows: EVERYONE.map((id, i) => ({ id, ...rate(i < 2 ? [one, two][i] ?? null : 50) })) },
  specials: undefined, lines: { date: BLANK.date, note: '', rows: SECRET_IDS.map((id, i) => ({ id, stats: LINE, ...rate(i < 2 ? [one, two][i] ?? null : 50) })) },
}, NOW);
const partOf = (html: string, id: string): string => plain(html.split('<details class="block"').find((each) => each.startsWith(` id="${id}"`)) ?? '');
check('special crosses that are in the game are not called coming', () => {
  const { lines } = results;
  assert.ok(lines !== undefined);
  assert.doesNotMatch(partOf(pageOf({ ...results, trial: undefined, lines: { ...lines, commit: 'abc1234' } }, NOW), 'crosses'), /not in the game yet/);
  assert.match(partOf(pageOf({ ...results, trial: undefined, lines: { ...lines, commit: undefined } }, NOW), 'crosses'), /not in the game yet/);
});
check('every animal and every special cross shows how often it wins, or that nobody has measured it', () => {
  const [html, [animal, other], [cross, second]] = [full([91.2, null]), EVERYONE, SECRET_IDS];
  assert.ok(animal !== undefined && other !== undefined && cross !== undefined && second !== undefined);
  has(rowIn(html, `animal-${animal}`), '|Over 90%|91.2%|±3|');
  has(rowIn(html, `animal-${other}`), '|not measured|');
  has(rowIn(html, `cross-${cross}`), '|Over 90%|91.2%|±3|6|5|4|3|1.5|1|20.5|', 'in the game now');
  has(rowIn(html, `cross-${second}`), '|not measured|6|5|4|3|1.5|1|20.5|');
  for (const id of EVERYONE.slice(2)) has(rowIn(html, `animal-${id}`), '|50%|±3|');
  has(partOf(html, 'crosses'), '1 over 90%', '1 not measured', '480 games each', 'Proposed, not in the game yet');
  assert.ok(!partOf(html, 'crosses').includes('Out of date'));
  has(partOf(html, 'animals'), `strongest ${species(animal).name} 91.2%`);
});
// The second set of numbers, made up: a wild animal over its range, others over it by less than the ±, one with other stats and another ability, one that is far too strong, and a cross below its range.
const WILD = AREA_IDS.flatMap((id) => area(id).prey);
const now = (id: SpeciesId): string => `|${tidy(results.animals?.rows.find((row) => row.id === id)?.percent ?? 0)}%|`;
const trialPage = (): string => {
  const [over, changed, wrong] = WILD;
  const tried = (id: SpeciesId) => {
    if (id === over) return { id, ...rate(44), provisional: true };
    if (id === changed) return { id, ...rate(20), stats: LINE, ability: { name: 'Juggling', text: 'its antlers break <first>' } };
    return { id, ...rate(id === wrong ? 97 : 42) };
  };
  return pageOf({
    ...results, trial: { date: BLANK.date, note: '', ranges: { wild: [0, 40], specials: [55, 80] }, kinds: results.winRates.rows.map(({ kind }) => Object.assign(rate(kind === 'extinct' ? 77 : 42), { kind })), animals: EVERYONE.map(tried) },
    lines: { date: BLANK.date, note: '', rows: SECRET_IDS.map((id, i) => Object.assign(rate(i === 0 ? 51 : 53), { id, stats: LINE })) },
  }, NOW);
};
check('what was measured with the coming changes stands beside what is in the game, and says when it is off', () => {
  const html = trialPage();
  const [over, changed, wrong, fine] = WILD;
  assert.ok(over !== undefined && changed !== undefined && wrong !== undefined && fine !== undefined);
  has(rowIn(html, `animal-${over}`), now(over), '|Over 40%|Provisional|44%|±3|');
  has(rowIn(html, `animal-${changed}`), now(changed), '|20%|±3|', '|changes|', 'Juggling instead of', 'its antlers break <first>', 'health 6, now', '20.5 points, now');
  has(rowIn(html, `animal-${wrong}`), '|Over 95%|97%|');
  const plainRow = rowIn(html, `animal-${fine}`);
  has(plainRow, now(fine), '|42%|±3|');
  assert.doesNotMatch(plainRow, /Over|Under|Provisional|changes/);
  has(partOf(html, 'animals'), '2 outside their range', 'In the game now', 'With today’s changes|not in the game yet');
  const [first, second] = SECRET_IDS;
  has(rowIn(html, `cross-${first ?? ''}`), '|Under 55%|51%|');
  assert.doesNotMatch(rowIn(html, `cross-${second ?? ''}`), /Under|Over/);
  has(partOf(html, 'crosses'), '1 outside 55–80%');
  assert.equal(partOf(html, 'wins').split('|42%|').length - 1, 4);
  has(partOf(html, 'wins'), '|77%|Too high|');
});
check('without a second set of numbers there is no empty column for it', () => {
  const html = pageOf({ ...results, trial: undefined }, NOW);
  for (const id of ['wins', 'animals']) assert.ok(!partOf(html, id).includes('With today'), id);
});
check('the ranges outlive the second set of numbers', () => {
  const [low, over] = WILD;
  assert.ok(low !== undefined && over !== undefined);
  const animals = { ...BLANK, note: '', rows: EVERYONE.map((id) => Object.assign(rate(id === over ? 44 : 20), { id })) };
  const html = pageOf({ ...results, animals, trial: undefined, ranges: { wild: [0, 40] } }, NOW);
  has(rowIn(html, `animal-${over}`), '|Over 40%|44%|±3|');
  assert.doesNotMatch(rowIn(html, `animal-${low}`), /Over|Under/);
  assert.doesNotMatch(rowIn(pageOf({ ...results, animals, trial: undefined, ranges: undefined }, NOW), `animal-${over}`), /Over/);
});
const look = (html: string): string => /<section class="look".*?<\/section>/s.exec(html)?.[0] ?? '';
check('whatever is off stands at the top, with a link to its place', () => {
  const html = look(full([91.2, 96]));
  for (const id of [...EVERYONE.slice(0, 2).map((each) => `animal-${each}`), ...SECRET_IDS.slice(0, 2).map((each) => `cross-${each}`)]) assert.ok(html.includes(`href="#${id}"`), id);
  assert.ok(!html.includes(`#animal-${EVERYONE[2] ?? ''}"`));
  has(plain(html), 'over 90%', 'over 95%');
  const asking = look(pageOf({ ...results, waiting: [{ question: 'Keep it?', since: '2026-12-22' }] }, NOW));
  has(plain(asking), 'keep it?');
});
check('an animal or a cross outside the range for its kind stands at the top too, unless the ± explains it', () => {
  const [boss, near] = AREA_IDS.map((id) => area(id).boss);
  assert.ok(boss !== undefined && near !== undefined);
  const animals = { ...BLANK, rows: EVERYONE.map((id) => Object.assign(rate({ [boss]: 24, [near]: 33 }[id] ?? 38), { id })) };
  const html = look(pageOf({ ...results, animals, trial: undefined, ranges: { extinct: [35, 50] } }, NOW));
  has(plain(html), `|${species(boss).name}|24%|Under 35%|`);
  assert.ok(html.includes(`href="#animal-${boss}"`) && !html.includes(`#animal-${near}"`));
});
check('a table measured on older rules says so, on its closed heading and at the top', () => {
  assert.ok(!page.includes('Out of date'));
  const old = pageOf(results, { ...NOW, isOld: (commit) => commit === results.mutations.commit });
  for (const [id, { commit }] of measured(results)) assert.equal(partOf(old, id).split('Out of date').length - 1, Number(commit === results.mutations.commit), id);
  has(plain(old), 'measured on older rules');
});
check('long tables start closed, and what they hold is still in the page', () => {
  const open = [...page.matchAll(/<details class="block" id="([^"]+)" open>/g)].map(([, id]) => id);
  assert.deepEqual(open, results.waiting.length === 0 ? ['wins'] : ['wins', 'waiting']);
});
check('the page is one safe file that loads nothing', () => {
  assert.match(page, /^<!DOCTYPE html>\n<html lang="en"><head><meta charset="utf-8"><title>Game balance<\/title><meta name="claude:search" content="[^"]+">/);
  assert.doesNotMatch(page, /https?:|<link|@import|url\(| src=(?!"data:image\/png;base64,)/); // pictures are in the page itself
  assert.ok(page.includes('A &lt;b&gt;batch&lt;/b&gt;'));
  for (const [, name] of page.matchAll(/href="#([^"]+)"/g)) assert.ok(page.includes(` id="${name}"`), name);
});

check('a line is proposed until every build in the game has it', () => {
  assert.equal(inGame([LINE, { ...LINE, health: 6.04 }], LINE), true); // the page rounds to one place
  assert.equal(inGame([LINE, { ...LINE, senses: 2 }], LINE), false);
});
const CODE = [...page.matchAll(/<script[^>]*>(.*?)<\/script>/gs)].map(([, code = '']) => code).join('\n');
check('the comment box is there, closed until the page can save, and nothing stored is ever read as markup', () => {
  assert.match(page, /<textarea id="note-text"[^>]* disabled>/);
  assert.match(page, /<form id="note-form" data-rules="abc1234">/);
  assert.match(CODE, /claude\?\.use\('db'\)/);
  assert.match(CODE, /event\.key !== 'Enter' \|\| event\.shiftKey/);
  assert.doesNotMatch(CODE, /innerHTML|outerHTML|insertAdjacentHTML|document\.write|alert\(/);
});
type Kept = { readonly text: string };
// A store that fails with these codes, one after the other, and then works.
const store = (...codes: readonly string[]) => {
  const kept: Kept[] = [];
  const left = [...codes];
  return { kept, doc: { set: async (fields: Readonly<Record<string, unknown>>) => { const code = left.shift(); if (code !== undefined) throw Object.assign(new Error(code), { code }); kept.push({ text: String(fields['text']) }); await Promise.resolve(); } } };
};
check('a comment is tried once more after a hiccup, and a real failure says why', async () => {
  const [fine, hiccup, dead, packed] = [store(), store('unavailable'), store('unavailable', 'unavailable'), store('quota_exceeded')];
  assert.deepEqual([await saveNote(fine.doc, { text: 'a' }), await saveNote(hiccup.doc, { text: 'b' })], [null, null]);
  assert.deepEqual([fine.kept, hiccup.kept], [[{ text: 'a' }], [{ text: 'b' }]]);
  assert.match(await saveNote(dead.doc, { text: 'c' }) ?? '', /reach/);
  assert.match(await saveNote(packed.doc, { text: 'd' }) ?? '', /full/);
  assert.deepEqual([dead.kept, packed.kept], [[], []]);
});
