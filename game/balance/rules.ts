import { RULES } from '../src/rules/balance.ts';
import { born, builds, purebred, statOf } from '../src/rules/creature.ts';
import type { Creature, Genome } from '../src/rules/creature.ts';
import { mutation, MUTATION_IDS, SLOTS, STATUSES } from '../src/rules/moves.ts';
import { bossesOf, lastBossOf } from '../src/rules/pack.ts';
import { secret, SECRET_IDS } from '../src/rules/secrets.ts';
import type { SecretId } from '../src/rules/secrets.ts';
import { area, AREA_IDS, species, STARTERS, STATS } from '../src/rules/species.ts';
import type { AreaId, SpeciesId } from '../src/rules/species.ts';
import type { History } from './history.ts';
import { counted, facts, pill, said, sentence, sub, table, text } from './html.ts';
import type { Cell, Row } from './html.ts';
import { capVerdict, EVERYONE, EXTINCT, fights, mostOf, nameOf, stamp, strength } from './measured.ts';
import type { Build, Rate, Results } from './results.ts';
import { abilityOf, capital, causesOf, lastsWords, mutationWords, perksWords, round, share, STATUS_WORDS } from './words.ts';

// The tables of what is a rule, straight from the game.
const pointsOf = (beast: Creature): number => STATS.reduce((sum, stat) => sum + statOf(beast, stat), 0);
const between = (values: readonly number[]): string => { const [low, high] = [round(Math.min(...values)), round(Math.max(...values))]; return low === high ? low : `${low}–${high}`; };
const kindOf = (id: SpeciesId): string => {
  if (STARTERS.includes(id)) return 'Farm';
  return EXTINCT.includes(id) ? 'Extinct' : 'Wild';
};
const homeOf = (id: SpeciesId): string => { const home = AREA_IDS.find((each) => area(each).prey.includes(id) || area(each).boss === id); return home === undefined ? '–' : capital(area(home).name); };

const animalRow = (id: SpeciesId): Row => {
  const beast = born(purebred(id));
  const { name, details } = abilityOf(species(id).special);
  return { id: `animal-${id}`, kind: kindOf(id), cells: [said(nameOf(id)), said(kindOf(id)), said(homeOf(id)), ...STATS.map((stat) => counted(statOf(beast, stat))), counted(pointsOf(beast)), { html: `<b>${text(capital(name))}.</b> ${sentence(details)}`, by: name }] };
};
export const animals = (): string[] => [
  `<p class="chips" role="group" aria-label="Show">${['All', 'Farm', 'Wild', 'Extinct'].map((kind, i) => `<button type="button" data-show="${kind}" aria-pressed="${i === 0}">${kind}</button>`).join('')}</p>`,
  table('Animals', [{ title: 'Animal' }, { title: 'Kind' }, { title: 'Area' }, ...STATS.map((stat) => ({ title: capital(stat), number: true })), { title: 'Points', number: true }, { title: 'Ability', words: true }], EVERYONE.map(animalRow), true),
  '<p class="key">Press a heading to sort.</p>',
];

export const mutations = ({ mutations: measured }: Results, history: History): string[] => {
  const most = mostOf(measured.rows);
  const rowsIn = (slot: (typeof SLOTS)[number]): Row[] => MUTATION_IDS.filter((id) => mutation(id).part === slot).map((id) => {
    const row = measured.rows.find((each) => each.id === id);
    const waiting = row?.change === undefined ? '' : `<span class="item">${pill('Coming', 'quiet')} ${text(capital(row.change))}</span>`;
    return { id: `mutation-${id}`, cells: [said(capital(mutation(id).name)), said(capital(slot)), { html: sentence(mutationWords(id)) }, ...strength(row?.duel ?? null, row?.boss ?? null, most), { html: `${text(capital(row?.view ?? 'not measured'))}${waiting}` }] };
  });
  return [
    `<p>One for each place, so six at most. They cost ${RULES.mutate.join(', ')} DNA, one after the other. Strength: extra wins out of 100 fights.</p>`,
    table('Mutations', [{ title: 'Mutation' }, { title: 'Grows on' }, { title: 'What it does', words: true }, { title: 'In a duel', number: true }, { title: 'Against a boss', number: true }, { title: 'Balance’s view', words: true }], SLOTS.flatMap(rowsIn), true),
    stamp(measured, fights(measured), history),
  ];
};

export const statuses = (): string => table('Statuses', [{ title: 'Status' }, { title: 'Charge needed', number: true }, { title: 'Lasts' }, { title: 'What it does', words: true }, { title: 'Comes from', words: true }], STATUSES.map((status) => {
  const [name, does] = STATUS_WORDS[status];
  const needed = status === 'rage' ? RULES.specialCharge : RULES.ripe[status]; // rage only comes with a special, whenever that can be used
  return { id: `status-${status}`, cells: [said(capital(name)), counted(needed), said(lastsWords(status)), said(capital(does)), said(capital(causesOf(status, EVERYONE).join(', ')))] };
}));

const recipe = ({ head, body, legs, tail, senses, special }: Build | Genome): string =>
  Object.entries(Object.groupBy(Object.entries({ head, body, legs, tail, senses, special }), ([, from]) => from)).map(([from, parts = []]) => `${nameOf(from)}: ${parts.map(([part]) => part).join(', ')}`).join('; ');
const rateOf = (rate: Rate | undefined, flag: ReturnType<typeof capVerdict>): Cell => {
  if (rate === undefined || rate.percent === null) return counted(null);
  const give = rate.plusMinus === null ? '' : ` <small>±${round(rate.plusMinus)}</small>`;
  return { html: `${round(rate.percent)}%${give}${flag === null ? '' : ` ${pill(...flag)}`}`, by: rate.percent };
};
const crossRow = (id: SecretId, { specials: { rows }, caps }: Results): Row => {
  const { name, pair, perks, six = [] } = secret(id);
  const best = rows.filter((row) => row.id === id && row.percent !== null).toSorted((a, b) => (b.percent ?? 0) - (a.percent ?? 0))[0];
  const flag = best === undefined ? null : capVerdict(best.percent, caps);
  const born6 = six.length === 0 ? [] : [`born with 6 ${six.join(' and ')}`];
  return {
    id: `cross-${id}`, tone: flag?.[1], cells: [said(capital(name)), said(pair.map(nameOf).join(' + ')), { html: between(builds(...pair).map((genome) => pointsOf(born(genome)))) }, { html: sentence([...perksWords(perks), ...born6]) },
      rateOf(best, flag), best === undefined ? { html: '' } : { html: text(capital(recipe(best.build))) }],
  };
};
export const crosses = (results: Results, history: History): string[] => {
  const { specials } = results;
  const { percent, plusMinus } = specials.average;
  return [
    `<p>Two of the four body parts from each animal. One gives its senses, the other its ability. Points: at least ${RULES.floor}, at most ${RULES.cap.special}; an ordinary cross has at most ${RULES.cap.cross}.${percent === null ? '' : ` All of them together win ${round(percent)}% of games${plusMinus === null ? '' : ` (±${round(plusMinus)})`}.`}</p>`,
    table('Special crosses', [{ title: 'Cross' }, { title: 'Parents' }, { title: 'Points', number: true }, { title: 'Its own ability', words: true }, { title: 'Games won by its best build', number: true }, { title: 'That build', words: true }], SECRET_IDS.map((id) => crossRow(id, results)).toSorted((a, b) => Number(b.cells[4]?.by) - Number(a.cells[4]?.by)), true),
    '<p class="key">Not measured: none of its builds is among the strongest.</p>',
    stamp(specials, `${String(specials.rows[0]?.lives ?? '?')} games for each build shown`, history),
  ];
};

const bossRow = (id: AreaId): Row => {
  const partners = bossesOf(id).map((some) => some[0]).flatMap((genome) => (genome === undefined ? [] : Object.values(genome).filter((from) => from !== area(id).boss).slice(0, 1)));
  return { id: `boss-${id}`, cells: [said(capital(area(id).mutated)), said(nameOf(area(id).boss)), said(partners.map(nameOf).join(', ')), counted(bossesOf(id).flat().length), said(recipe(lastBossOf(id)))] };
};
export const roundTwo = (): string[] => [
  facts([
    ['Each area', 'its six animals pair off into three crosses, then the boss'],
    ['A boss', `the body of the area’s extinct animal, crossed with one of the area’s animals; ${RULES.crossed.points} to ${RULES.cap.cross} points, speed ${RULES.crossed.speed} or more, never a special cross, new every run`],
    ['The very last boss', 'the special cross in the last column'],
    ['Attack and toughness', `animals hit at ${share(RULES.fierce.prey)} and take ${share(RULES.tough.prey)} of what you can; bosses ${share(RULES.fierce.boss)} and ${share(RULES.tough.boss)}`],
    ['Tricks', `a boss shows a false stance ${share(RULES.feint)} of the time`],
  ]),
  sub('Mutations in each area'),
  table('Mutations in each area', [{ title: '' }, ...RULES.mutants.map((_, i) => ({ title: `Area ${i + 1}`, number: true })), { title: 'Last boss', number: true }],
    [{ id: 'mutants', cells: [{ html: 'Carried by each animal' }, ...RULES.mutants.map((count) => counted(count)), counted(RULES.mutants[5] + 1)] }]),
  sub('Bosses'),
  table('Bosses', [{ title: 'Area' }, { title: 'Body' }, { title: 'Crossed with one of', words: true }, { title: 'Possible bosses', number: true }, { title: 'If it is the very last', words: true }], AREA_IDS.map(bossRow)),
];
