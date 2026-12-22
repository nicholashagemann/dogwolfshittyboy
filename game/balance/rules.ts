import { RULES } from '../src/rules/balance.ts';
import { born, builds, purebred, statOf } from '../src/rules/creature.ts';
import type { Creature, Genome } from '../src/rules/creature.ts';
import { mutation, MUTATION_IDS, SLOTS, STATUSES } from '../src/rules/moves.ts';
import type { MutationId } from '../src/rules/moves.ts';
import { bossesOf, lastBossOf } from '../src/rules/pack.ts';
import { secret, SECRET_IDS } from '../src/rules/secrets.ts';
import type { SecretId } from '../src/rules/secrets.ts';
import { area, AREA_IDS, species, STARTERS, STATS } from '../src/rules/species.ts';
import type { AreaId, SpeciesId } from '../src/rules/species.ts';
import type { History } from './history.ts';
import { counted, facts, line, named, pill, said, sentence, sub, table, text } from './html.ts';
import type { Block, Row } from './html.ts';
import { capVerdict, ends, EVERYONE, EXTINCT, fights, gamesEach, mostOf, nameOf, rateCell, stale, stamp, strength } from './measured.ts';
import type { Build, Played, Rate, Results } from './results.ts';
import { abilityOf, capital, causesOf, lastsWords, mutationWords, perksWords, round, share, STATUS_WORDS } from './words.ts';

// The tables of what is a rule, straight from the game.
const pointsOf = (beast: Creature): number => STATS.reduce((sum, stat) => sum + statOf(beast, stat), 0);
const between = (values: readonly number[]): string => { const [low, high] = [round(Math.min(...values)), round(Math.max(...values))]; return low === high ? low : `${low}–${high}`; };
const kindOf = (id: SpeciesId): string => {
  if (STARTERS.includes(id)) return 'Farm';
  return EXTINCT.includes(id) ? 'Extinct' : 'Wild';
};
const homeOf = (id: SpeciesId): string | null => { const home = AREA_IDS.find((each) => area(each).prey.includes(id) || area(each).boss === id); return home === undefined ? null : capital(area(home).name); };
const SORTS = 'Press a heading to sort, again to turn it round, and a third time to put it back.';

const named6 = (six: readonly string[]): string[] => (six.length === 0 ? [] : [`born with 6 ${six.join(' and ')}`]);
const animalRow = (id: SpeciesId, { animals: measured, caps }: Results): Row => {
  const beast = born(purebred(id));
  const { name, details } = abilityOf(species(id).special);
  const rate = measured?.rows.find((row) => row.id === id);
  const [kind, home] = [kindOf(id), homeOf(id)];
  return {
    id: `animal-${id}`, kind, group: home ?? 'Farm', tone: rate === undefined ? undefined : capVerdict(rate.percent, caps)?.[1],
    cells: [named(nameOf(id), kind === 'Extinct' ? 'extinct' : '', home ?? 'Farm'), rateCell(rate, caps), ...STATS.map((stat) => counted(statOf(beast, stat))), counted(pointsOf(beast))],
    more: [line(`${capital(name)}.`, sentence(details))],
  };
};
export const animals = (results: Results, history: History): Block => {
  const measured = results.animals;
  const rates = EVERYONE.map((id) => ({ name: nameOf(id), row: measured?.rows.find((row) => row.id === id) }));
  return {
    id: 'animals', title: 'Animals', gist: `${EVERYONE.length} · ${measured === undefined ? 'win rates not measured yet' : ends(rates.map(({ name, row }) => ({ name, value: row?.percent ?? null, words: ` ${round(row?.percent ?? 0)}%` })))}`, flags: stale(measured, history), parts: [
      `<p class="chips" role="group" aria-label="Show">${['All', 'Farm', 'Wild', 'Extinct'].map((kind, i) => `<button type="button" data-show="${kind}" aria-pressed="${i === 0}">${kind}</button>`).join('')}</p>`,
      `<p class="key">Press a name for its ability. ${SORTS}</p>`,
      table('Animals', [{ title: 'Animal' }, { title: 'Games won', number: true }, ...STATS.map((stat) => ({ title: capital(stat), number: true })), { title: 'Points', number: true }], EVERYONE.map((id) => animalRow(id, results)), true),
      ...(measured === undefined ? [] : [stamp(measured, gamesEach(measured.rows), history)]),
    ],
  };
};

type Grown = Results['mutations']['rows'][number];
const mutationRow = (id: MutationId, { duel, boss, view, change }: Pick<Grown, 'duel' | 'boss' | 'view' | 'change'>, most: number): Row => {
  const { name, part } = mutation(id);
  const coming = change === undefined ? [] : [line('Coming:', text(change))];
  return {
    id: `mutation-${id}`, group: capital(part), cells: [named(capital(name), change === undefined ? '' : 'change coming', capital(part)), ...strength(duel, boss, most)],
    more: [line('Does:', sentence(mutationWords(id))), line('Balance’s view:', text(view)), ...coming],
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
      return { id: `status-${status}`, cells: [said(capital(name)), counted(needed), said(lastsWords(status))], more: [line('Does:', text(does)), line('Comes from:', text(causesOf(status, EVERYONE).join(', ')))] };
    })),
  ],
});

const recipe = ({ head, body, legs, tail, senses, special }: Build | Genome): string =>
  Object.entries(Object.groupBy(Object.entries({ head, body, legs, tail, senses, special }), ([, from]) => from)).map(([from, parts = []]) => `${nameOf(from)}: ${parts.map(([part]) => part).join(', ')}`).join('; ');
// Until all twenty-four are measured, only the strongest builds are known.
type CrossRates = { readonly average?: Rate; readonly best?: Played };
export const crossRates = ({ crosses24, specials }: Results, id: SecretId): CrossRates => {
  if (crosses24 !== undefined) return crosses24.rows.find((row) => row.id === id) ?? {};
  const best = specials?.rows.filter((row) => row.id === id && row.percent !== null).toSorted((a, b) => (b.percent ?? 0) - (a.percent ?? 0))[0];
  return best === undefined ? {} : { best };
};
const crossRow = (id: SecretId, results: Results): Row => {
  const { name, pair, perks, six = [] } = secret(id);
  const { average, best } = crossRates(results, id);
  const points = builds(...pair).map((genome) => pointsOf(born(genome)));
  return {
    id: `cross-${id}`, tone: best === undefined ? undefined : capVerdict(best.percent, results.caps)?.[1],
    cells: [named(capital(name)), rateCell(average, results.caps), rateCell(best, results.caps), { html: between(points), by: Math.max(...points) }],
    more: [line('Made of:', text(pair.map(nameOf).join(' + '))), line('Ability:', sentence([...perksWords(perks), ...named6(six)])), ...(best === undefined ? [] : [line('Best build:', text(recipe(best.build)))])],
  };
};
const rank = ({ cells }: Row): number => Math.max(...cells.slice(1, 3).map(({ by }) => Number(by)));
export const crosses = (results: Results, history: History): Block => {
  const measured = results.crosses24 ?? results.specials;
  const known = SECRET_IDS.map((id) => ({ name: capital(secret(id).name), rate: crossRates(results, id).best }));
  const over = known.filter(({ rate }) => (rate?.percent ?? 0) > results.caps.soft).length;
  const rates = known.flatMap(({ rate }) => (rate === undefined || rate.percent === null ? [] : [rate]));
  return {
    id: 'crosses', title: 'Special crosses', gist: `${SECRET_IDS.length} · ${ends(known.map(({ name, rate }) => ({ name, value: rate?.percent ?? null, words: ` ${round(rate?.percent ?? 0)}%` })))}${rates.length < SECRET_IDS.length ? `, ${SECRET_IDS.length - rates.length} not measured` : ''}`,
    flags: [...(over === 0 ? [] : [pill(`${over} over ${results.caps.soft}%`, 'warn')]), ...stale(measured, history)], parts: [
      `<p>Two of the four body parts come from each animal. One gives its senses, the other its ability. A special cross has ${RULES.floor} to ${RULES.cap.special} points; an ordinary one at most ${RULES.cap.cross}.</p>`,
      `<p class="key">Average: over all twelve ways to build it. Press a name for its parents, its ability and its best build. ${SORTS}</p>`,
      table('Special crosses', [{ title: 'Cross' }, { title: 'Games won, average', number: true }, { title: 'Games won, best build', number: true }, { title: 'Points', number: true }], SECRET_IDS.map((id) => crossRow(id, results)).toSorted((a, b) => (rank(a) === rank(b) ? 0 : rank(b) - rank(a))), true),
      ...(measured === undefined ? [] : [stamp(measured, gamesEach(rates), history)]),
    ],
  };
};

const bossRow = (id: AreaId): Row => {
  const partners = bossesOf(id).map((some) => some[0]).flatMap((genome) => (genome === undefined ? [] : Object.values(genome).filter((from) => from !== area(id).boss).slice(0, 1)));
  return {
    id: `boss-${id}`, cells: [named(capital(area(id).mutated)), said(nameOf(area(id).boss)), counted(bossesOf(id).flat().length)],
    more: [line('Crossed with one of:', text(partners.map(nameOf).join(', '))), line('If it is the very last boss:', text(recipe(lastBossOf(id))))],
  };
};
const LAST = RULES.mutants[5] + 1;
export const roundTwo = (): Block => ({
  id: 'round-two', title: 'Round two', gist: `crosses with ${RULES.mutants[0]} to ${RULES.mutants[5]} mutations, the last boss has ${LAST}`, parts: [
    facts([
      ['Each area', 'its six animals pair off into three crosses, then the boss'],
      ['A boss', `the body of the area’s extinct animal, crossed with one of the area’s animals; ${RULES.crossed.points} to ${RULES.cap.cross} points, speed ${RULES.crossed.speed} or more, never a special cross, new every run`],
      ['The very last boss', 'a special cross, a different one for each area'],
      ['Attack and toughness', `animals hit at ${share(RULES.fierce.prey)} and take ${share(RULES.tough.prey)} of what you can; bosses ${share(RULES.fierce.boss)} and ${share(RULES.tough.boss)}`],
      ['Tricks', `a boss shows a false stance ${share(RULES.feint)} of the time`],
    ]),
    sub('Mutations in each area'),
    table('Mutations in each area', [{ title: '' }, ...RULES.mutants.map((_, i) => ({ title: `Area ${i + 1}`, number: true })), { title: 'Last boss', number: true }],
      [{ id: 'mutants', cells: [{ html: 'Each animal' }, ...RULES.mutants.map((count) => counted(count)), counted(LAST)] }]),
    sub('Bosses'),
    table('Bosses', [{ title: 'Area' }, { title: 'Body' }, { title: 'Possible bosses', number: true }], AREA_IDS.map(bossRow)),
  ],
});
