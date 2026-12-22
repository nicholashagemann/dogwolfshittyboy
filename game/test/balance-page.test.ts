import assert from 'node:assert/strict';
import type { History } from '../balance/history.ts';
import { pageOf } from '../balance/page.ts';
import { results } from '../balance/results.ts';
import type { Results } from '../balance/results.ts';
import { RULES } from '../src/rules/balance.ts';
import { born, builds, purebred, statOf } from '../src/rules/creature.ts';
import { mutation, MUTATION_IDS, STATUSES } from '../src/rules/moves.ts';
import type { Perks } from '../src/rules/moves.ts';
import { bossesOf } from '../src/rules/pack.ts';
import { secret, SECRET_IDS } from '../src/rules/secrets.ts';
import { area, AREA_IDS, species, STARTERS, STATS } from '../src/rules/species.ts';
import { check } from './arena.ts';

const NOW: History = { changes: [{ commit: 'abc1234', when: '2026-12-22 14:14', title: 'A <b>batch</b>' }], unsaved: false, isOld: () => false };
const page = pageOf(results, NOW);
const plain = (html: string): string => html.replaceAll(/<[^>]+>/g, '|').replaceAll(/\|[\s|]*/g, '|').replaceAll('&#39;', "'").replaceAll('&lt;', '<').replaceAll('&gt;', '>');
// One row of a table, as its cells of text.
const rowIn = (html: string, id: string): string => {
  const [, found] = new RegExp(`<tr id="${id}"[^>]*>(.*?)</tr>`, 's').exec(html) ?? [];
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
    has(rowIn(page, `animal-${id}`), `|${name}|`, `|${[...stats, stats.reduce((a, b) => a + b, 0)].map(tidy).join('|')}|`, special.kind === 'move' ? special.move.name : special.name);
    if (special.kind === 'move' && special.move.power > 0) has(rowIn(page, `animal-${id}`), `${tidy(special.move.power * 100)}% of a bite`);
  }
});
const numbersOf = (perks: Perks): string[] => {
  const known = [[perks.thorns, RULES.thorns, '% health'], [perks.grit, RULES.grit, '%'], [perks.lucky, RULES.insight, ' points'], ...[perks['slip bite'], perks['slip leg'], perks['slip body']].map((slip) => [slip, RULES.slip, ' points'] as const)] as const;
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
check('every special cross is on it, with its parents and its points', () => {
  for (const id of SECRET_IDS) {
    const { name, pair } = secret(id);
    const points = builds(...pair).map((genome) => STATS.reduce((sum, stat) => sum + statOf(born(genome), stat), 0));
    has(rowIn(page, `cross-${id}`), `|${name}|`, ...pair.map((each) => species(each).name), tidy(Math.min(...points)), tidy(Math.max(...points)));
  }
});
check('round two is on it as the game draws it', () => {
  has(rowIn(page, 'mutants'), `|${[...RULES.mutants, RULES.mutants[5] + 1].join('|')}|`);
  for (const id of AREA_IDS) has(rowIn(page, `boss-${id}`), species(area(id).boss).name, `|${bossesOf(id).flat().length}|`);
});
check('everything measured belongs to something in the game', () => {
  assert.deepEqual(results.winRates.rows.map(({ kind }) => kind).toSorted(), ['crosses', 'extinct', 'specials', 'starters', 'wild']);
  assert.deepEqual(results.starters.rows.map(({ id }) => id).toSorted(), STARTERS.toSorted());
  assert.deepEqual(results.stats.rows.map(({ stat }) => stat).toSorted(), STATS.toSorted());
  assert.deepEqual(results.mutations.rows.map(({ id }) => id).toSorted(), MUTATION_IDS.toSorted());
  for (const { id, build } of results.specials.rows) assert.ok(SECRET_IDS.some((each) => each === id) && Object.values(build).every((from) => EVERYONE.some((each) => each === from)), id);
  const days = [results.updated, ...[results.winRates, results.starters, results.stats, results.mutations, results.specials].map(({ date }) => date), ...[...results.testing, ...results.waiting].map(({ since }) => since)];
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
check('a table measured on older rules says so', () => {
  assert.ok(!page.includes('Out of date'));
  const old = pageOf(results, { ...NOW, isOld: (commit) => commit === results.mutations.commit });
  const tables = [results.winRates, results.starters, results.stats, results.mutations, results.specials].filter(({ commit }) => commit === results.mutations.commit).length;
  assert.equal(old.split('Out of date').length - 1, tables);
  has(plain(old), `${tables} table`);
});
check('the page is one safe file that loads nothing', () => {
  assert.match(page, /^<!DOCTYPE html>\n<html lang="en"><head><meta charset="utf-8"><title>Game balance<\/title><meta name="claude:search" content="[^"]+">/);
  assert.doesNotMatch(page, /https?:|<link|@import|url\(| src=/);
  assert.ok(page.includes('A &lt;b&gt;batch&lt;/b&gt;'));
  for (const [, name] of page.matchAll(/href="#([^"]+)"/g)) assert.ok(page.includes(`<section id="${name}"`), name);
});
