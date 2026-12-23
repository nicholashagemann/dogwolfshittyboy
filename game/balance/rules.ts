import { RULES } from '../src/rules/balance.ts';
import { born, builds, purebred, statOf } from '../src/rules/creature.ts';
import type { Creature, Genome } from '../src/rules/creature.ts';
import type { Line } from '../src/rules/crossing.ts';
import { mutation, MUTATION_IDS, SLOTS, STATUSES } from '../src/rules/moves.ts';
import type { MutationId } from '../src/rules/moves.ts';
import { bossesOf, lastBossOf } from '../src/rules/pack.ts';
import { secret, SECRET_IDS } from '../src/rules/secrets.ts';
import type { SecretId } from '../src/rules/secrets.ts';
import { area, AREA_IDS, species, STARTERS, STATS } from '../src/rules/species.ts';
import type { AreaId, SpeciesId } from '../src/rules/species.ts';
import type { History } from './history.ts';
import { counted, detail, facts, illustrated, named, pill, said, sentence, sub, table, text } from './html.ts';
import type { Block, Cell, Row } from './html.ts';
import { ends, EVERYONE, EXTINCT, fights, gamesEach, mostOf, nameOf, rateCell, stale, stamp, strength } from './measured.ts';
import { animalImage, crossImage } from './pictures.ts';
import type { Results, Tried } from './results.ts';
import { changesOf, isOutside, rangeVerdict, TRIAL_COLUMN, trialCell, worstOf } from './trial.ts';
import { abilityOf, capital, causesOf, lastsWords, mutationWords, NOW, perksWords, round, SOON, share, STATUS_WORDS } from './words.ts';

// The tables of what is a rule, straight from the game.
const statsOf = (beast: Creature): Line => ({ health: statOf(beast, 'health'), attack: statOf(beast, 'attack'), defense: statOf(beast, 'defense'), speed: statOf(beast, 'speed'), dodge: statOf(beast, 'dodge'), senses: statOf(beast, 'senses') });
const pointsOf = (beast: Creature): number => STATS.reduce((sum, stat) => sum + statOf(beast, stat), 0);
const between = (values: readonly number[]): string => { const [low, high] = [round(Math.min(...values)), round(Math.max(...values))]; return low === high ? low : `${low}–${high}`; };
const kindOf = (id: SpeciesId): string => {
  if (STARTERS.includes(id)) return 'Farm';
  return EXTINCT.includes(id) ? 'Extinct' : 'Wild';
};
const homeOf = (id: SpeciesId): string | null => { const home = AREA_IDS.find((each) => area(each).prey.includes(id) || area(each).boss === id); return home === undefined ? null : capital(area(home).name); };
const SORTS = 'Press a heading to sort, again to turn it round, and a third time to put it back.';

const rangesIn = ({ ranges, trial }: Results): Results['ranges'] => trial?.ranges ?? ranges;
export const rangeOf = (id: SpeciesId, results: Results): readonly number[] | undefined => rangesIn(results)?.[{ Farm: 'starters', Extinct: 'extinct' }[kindOf(id)] ?? 'wild'];
const triedOf = (id: SpeciesId, { trial }: Results): Tried | undefined => trial?.animals.find((row) => row.id === id);
const markedFor = (results: Results): string => (rangesIn(results) === undefined ? '' : ' A mark shows what is outside the range for its kind by more than the ±.');
const animalRow = (id: SpeciesId, results: Results): Row => {
  const { animals: measured, caps, trial } = results;
  const beast = born(purebred(id));
  const { name, details } = abilityOf(species(id).special);
  const rate = measured?.rows.find((row) => row.id === id);
  const [kind, home, tried, range] = [kindOf(id), homeOf(id), triedOf(id, results), rangeOf(id, results)];
  const coming = changesOf(id, statsOf(beast), tried);
  const about = [...(kind === 'Extinct' ? ['extinct'] : []), ...(coming.length === 0 ? [] : ['changes'])].join(', ');
  return {
    id: `animal-${id}`, kind, group: home ?? 'Farm', tone: worstOf([rate && rangeVerdict(rate, trial === undefined ? range : undefined, caps), tried && rangeVerdict(tried, range, caps)]),
    cells: [illustrated(animalImage(id), named(nameOf(id), about, home ?? 'Farm')), said(capital(name)), ...(trial === undefined ? [trialCell(rate, range, caps)] : [rateCell(rate, caps), trialCell(tried, range, caps)]), ...STATS.map((stat) => counted(statOf(beast, stat))), counted(pointsOf(beast))],
    more: [detail(`${capital(name)}.`, sentence(details)), ...coming],
  };
};
export const animals = (results: Results, history: History): Block => {
  const { animals: measured, trial, caps } = results;
  const off = EVERYONE.filter((id) => { const tried = triedOf(id, results); return tried !== undefined && isOutside(rangeVerdict(tried, rangeOf(id, results), caps)); }).length;
  const rates = EVERYONE.map((id) => ({ name: nameOf(id), row: measured?.rows.find((row) => row.id === id) }));
  return {
    id: 'animals', title: 'Animals', gist: `${EVERYONE.length} · ${measured === undefined ? 'win rates not measured yet' : ends(rates.map(({ name, row }) => ({ name, value: row?.percent ?? null, words: ` ${round(row?.percent ?? 0)}%` })))}`, flags: [...(off === 0 ? [] : [pill(`${off} outside their range, ${SOON.toLowerCase()}`, 'warn')]), ...stale(measured, history)], parts: [
      `<p class="chips" role="group" aria-label="Show">${['All', 'Farm', 'Wild', 'Extinct'].map((kind, i) => `<button type="button" data-show="${kind}" aria-pressed="${i === 0}">${kind}</button>`).join('')}</p>`,
      `<p class="key">Press a name for what its ability does. ${SORTS}${markedFor(results)}</p>`,
      table('Animals', [{ title: 'Animal' }, { title: 'Ability' }, { title: trial === undefined ? 'Games won' : NOW, number: true, ...(trial === undefined ? {} : { about: 'games won' }) }, ...(trial === undefined ? [] : [TRIAL_COLUMN]), ...STATS.map((stat) => ({ title: capital(stat), number: true })), { title: 'Points', number: true }], EVERYONE.map((id) => animalRow(id, results)), true),
      ...(measured === undefined ? [] : [stamp(measured, gamesEach(measured.rows), history)]), ...(trial === undefined ? [] : [stamp(trial, gamesEach(trial.animals), history)]),
    ],
  };
};

type Grown = Results['mutations']['rows'][number];
const mutationRow = (id: MutationId, { duel, boss, view, change }: Pick<Grown, 'duel' | 'boss' | 'view' | 'change'>, most: number): Row => {
  const { name, part } = mutation(id);
  const coming = change === undefined ? [] : [detail('Coming:', text(change))];
  return {
    id: `mutation-${id}`, group: capital(part), cells: [named(capital(name), change === undefined ? '' : 'change coming', capital(part)), ...strength(duel, boss, most)],
    more: [detail('Does:', sentence(mutationWords(id))), detail('Balance’s view:', text(view)), ...coming],
  };
};
export const mutations = ({ mutations: measured }: Results, history: History): Block => {
  const found = (id: MutationId): Grown | undefined => measured.rows.find((each) => each.id === id);
  const ids = SLOTS.flatMap((slot) => MUTATION_IDS.filter((id) => mutation(id).part === slot));
  const rates = ids.map((id) => ({ name: mutation(id).name, row: found(id) }));
  return {
    id: 'mutations', title: 'Mutations', gist: `${MUTATION_IDS.length} · ${ends(rates.map(({ name, row }) => ({ name, value: row === undefined || row.duel === null || row.boss === null ? null : row.duel + row.boss, words: '' })))}`, flags: stale(measured, history), parts: [
      `<p>One for each place, so six at most. They cost ${RULES.mutate.join(', ')} DNA, one after the other. The numbers are extra wins out of 100 fights.</p>`,
      `<p class="key">Press a name for what it does. ${SORTS}</p>`,
      table('Mutations', [{ title: 'Mutation' }, { title: 'In a duel', number: true }, { title: 'Against a boss', number: true }], ids.map((id) => mutationRow(id, found(id) ?? { duel: null, boss: null, view: 'not measured' }, mostOf(measured.rows))), true),
      stamp(measured, fights(measured), history),
    ],
  };
};

export const statuses = (): Block => ({
  id: 'statuses', title: 'Statuses', gist: `${STATUSES.length} · ${STATUSES.map((status) => STATUS_WORDS[status][0]).join(', ')}`, parts: [
    table('Statuses', [{ title: 'Status' }, { title: 'Charge needed', number: true }, { title: 'Lasts' }], STATUSES.map((status) => {
      const [name, does] = STATUS_WORDS[status];
      const needed = status === 'rage' ? RULES.specialCharge : RULES.ripe[status]; // rage only comes with a special, whenever that can be used
      return { id: `status-${status}`, cells: [said(capital(name)), counted(needed), said(lastsWords(status))], more: [detail('Does:', text(does)), detail('Comes from:', text(causesOf(status, EVERYONE).join(', ')))] };
    })),
  ],
});

const recipe = ({ head, body, legs, tail }: Genome): string =>
  Object.entries(Object.groupBy(Object.entries({ head, body, legs, tail }), ([, from]) => from)).map(([from, parts]) => `${nameOf(from)}: ${parts.map(([part]) => part).join(', ')}`).join('; ');
// How often a special cross wins: with its fixed line of stats, or until there are any, with the strongest of its builds.
export const crossRate = ({ lines, specials }: Results, id: SecretId): Tried | undefined => {
  if (lines !== undefined) return lines.rows.find((row) => row.id === id);
  return specials?.rows.filter((row) => row.id === id && row.percent !== null).toSorted((a, b) => (b.percent ?? 0) - (a.percent ?? 0))[0];
};
const linesInGame = (id: SecretId): Line[] => builds(...secret(id).pair).map((genome) => born(genome)).map(statsOf);
const total = (line: Line): number => STATS.reduce((sum, stat) => sum + line[stat], 0);
export const inGame = (now: readonly Line[], wanted: Line): boolean => now.every((line) => STATS.every((stat) => round(line[stat]) === round(wanted[stat])));
// The line that waits to go into the game, or null once every build in the game has it.
const proposed = ({ lines }: Results, id: SecretId): Line | null => {
  const wanted = lines?.rows.find((row) => row.id === id)?.stats;
  return wanted === undefined || inGame(linesInGame(id), wanted) ? null : wanted;
};
const spread = (lines: readonly Line[], of: (line: Line) => number): Cell => { const values = lines.map(of); return { html: between(values), by: Math.max(...values) }; };
export const crossRange = (results: Results): readonly number[] | undefined => (results.lines === undefined ? undefined : rangesIn(results)?.['specials']);
const crossRow = (id: SecretId, results: Results): Row => {
  const { name, ability, pair, perks } = secret(id);
  const [rate, now, coming] = [crossRate(results, id), linesInGame(id), proposed(results, id)];
  const shown = coming === null ? now : [coming];
  const range = crossRange(results);
  const soon = rate?.ability;
  return {
    id: `cross-${id}`, tone: worstOf([rate && rangeVerdict(rate, range, results.caps)]),
    cells: [illustrated(crossImage(id), named(capital(name))), trialCell(rate, range, results.caps), ...STATS.map((stat) => spread(shown, (line) => line[stat])), spread(shown, total)],
    more: [detail('Made of:', text(pair.map(nameOf).join(' + '))), detail(`${capital(ability)}:`, sentence(perksWords(perks))),
      ...(soon === undefined ? [] : [detail(`${SOON}, only its own ability, ${soon.name}:`, sentence([soon.text.replace(/\.$/, '')]))]),
      ...(coming === null ? [] : [detail('In the game now, depending on the build:', text(`${STATS.map((stat) => `${stat} ${between(now.map((each) => each[stat]))}`).join(', ')}; ${between(now.map(total))} points`))])],
  };
};
const rank = ({ cells }: Row): number => Math.max(-1, Number(cells[1]?.by)); // not measured comes last
// How many are off, for the heading.
const crossMarks = (results: Results, rates: readonly Tried[]): string[] => {
  const { caps } = results;
  const range = crossRange(results);
  const over = rates.filter(({ percent }) => (percent ?? 0) > caps.soft).length;
  const off = range === undefined ? 0 : rates.filter((rate) => isOutside(rangeVerdict(rate, range, caps))).length;
  return [...(over === 0 ? [] : [pill(`${over} over ${caps.soft}%`, 'warn')]), ...(off === 0 || range === undefined ? [] : [pill(`${off} outside ${range.join('–')}%`, 'warn')])];
};
export const crosses = (results: Results, history: History): Block => {
  const { lines, specials } = results;
  const measured = lines ?? specials;
  const known = SECRET_IDS.map((id) => ({ name: capital(secret(id).name), rate: crossRate(results, id) }));
  const rates = known.flatMap(({ rate }) => (rate === undefined || rate.percent === null ? [] : [rate]));
  const waiting = SECRET_IDS.some((id) => proposed(results, id) !== null);
  const missing = SECRET_IDS.length - rates.length;
  return {
    id: 'crosses', title: 'Special crosses', gist: `${SECRET_IDS.length} · ${ends(known.map(({ name, rate }) => ({ name, value: rate?.percent ?? null, words: ` ${round(rate?.percent ?? 0)}%` })))}${missing > 0 && rates.length > 0 ? `, ${missing} not measured` : ''}`,
    flags: [...crossMarks(results, rates), ...(waiting ? [pill('Proposed stats', 'quiet')] : []), ...stale(measured, history)], parts: [
      ...(waiting ? [`<p>${pill('Proposed, not in the game yet', 'warn')} One fixed line of stats for each special cross, whatever parts it is built from. In the game, the stats still depend on the build.</p>`] : []),
      `<p>A cross gets its head, body, legs and tail from two animals, at least one part from each. The head gives attack and senses, the body health and defense, the legs speed and the tail dodge. An ordinary cross also gets the ability of one of the two. An ability that is a move needs the part that makes it, from the same animal. A cat never passes on its nine lives. An ordinary cross has at most ${RULES.cap} points. If its parts add up to more, its highest stat loses 1 point, again and again, until it has ${RULES.cap}. If some stats are equally high, the first of them loses it, in the order of the table below. A special cross has one fixed line of stats and only its own ability, whatever parts it got.</p>`,
      `<p class="key">${lines === undefined ? 'Games won: by its best build. ' : ''}Press a name for its ability and its parents. ${SORTS}</p>`,
      table('Special crosses', [{ title: 'Cross' }, lines !== undefined && lines.commit === undefined ? TRIAL_COLUMN : { title: 'Games won', number: true }, ...STATS.map((stat) => ({ title: capital(stat), number: true })), { title: 'Points', number: true }], SECRET_IDS.map((id) => crossRow(id, results)).toSorted((a, b) => rank(b) - rank(a)), true),
      ...(measured === undefined ? [] : [stamp(measured, gamesEach(rates), history)]),
    ],
  };
};

const bossRow = (id: AreaId): Row => {
  const partners = bossesOf(id).map((some) => some[0]).flatMap((genome) => (genome === undefined ? [] : Object.values(genome).filter((from) => from !== area(id).boss).slice(0, 1)));
  return {
    id: `boss-${id}`, cells: [named(capital(area(id).mutated)), said(nameOf(area(id).boss)), counted(bossesOf(id).flat().length)],
    more: [detail('Crossed with one of:', text(partners.map(nameOf).join(', '))), detail('If it is the very last boss:', text(recipe(lastBossOf(id))))],
  };
};
const LAST = RULES.mutants[5] + 1;
export const roundTwo = (): Block => ({
  id: 'round-two', title: 'Round two', gist: `crosses with ${RULES.mutants[0]} to ${RULES.mutants[5]} mutations, the last boss has ${LAST}`, parts: [
    facts([
      ['Each area', 'its six animals pair off into three crosses, then the boss'],
      ['A boss', `the body of the area’s extinct animal, crossed with one of the area’s animals; ${RULES.crossed.points} to ${RULES.cap} points, speed ${RULES.crossed.speed} or more, or as slow as the extinct animal, never a special cross, new every run`],
      ['The very last boss', 'a special cross, a different one for each area'],
      ['Attack and toughness', `animals hit at ${share(RULES.fierce.prey)} and take ${share(RULES.tough.prey)} of what you can; bosses ${share(RULES.fierce.boss)}, mutant bosses ${share(RULES.fierce.mutant)} and the last one ${share(RULES.fierce.last)}, and ${share(RULES.tough.boss)}`],
      ['Tricks', `a boss shows a false stance ${share(RULES.wits[RULES.skill.boss]?.feint ?? 0)} of the time`],
    ]),
    sub('Mutations in each area'),
    table('Mutations in each area', [{ title: '' }, ...RULES.mutants.map((_, i) => ({ title: `Area ${i + 1}`, number: true })), { title: 'Last boss', number: true }],
      [{ id: 'mutants', cells: [{ html: 'Each animal' }, ...RULES.mutants.map((count) => counted(count)), counted(LAST)] }]),
    sub('Bosses'),
    table('Bosses', [{ title: 'Area' }, { title: 'Body' }, { title: 'Possible bosses', number: true }], AREA_IDS.map(bossRow)),
  ],
});
