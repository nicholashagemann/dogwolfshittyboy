import { secret, SECRET_IDS } from '../src/rules/secrets.ts';
import type { SecretId } from '../src/rules/secrets.ts';
import { species } from '../src/rules/species.ts';
import type { SpeciesId } from '../src/rules/species.ts';
import { counted, facts, illustrated, pill, said, sub, table, text } from './html.ts';
import type { Block, Cell, Row } from './html.ts';
import { LAB, PARTNERS } from './labdata.ts';
import type { Won } from './labdata.ts';
import { EVERYONE, KINDS, nameOf } from './measured.ts';
import { animalImage } from './pictures.ts';
import type { Results } from './results.ts';
import { capital, dayOf, round } from './words.ts';

// The lab that is planned: what its fights showed, what you ruled, and which animals cross well. Nothing of it is in the game.
const SIZES = ['tiny', 'small', 'medium', 'large', 'giant'];
const NEAR = 1; // sizes this many steps apart still suit each other
// The three hidden rules, as what a pair that breaks one is told.
const broken = (one: SpeciesId, other: SpeciesId): string[] => {
  const [a, b] = [species(one), species(other)];
  return [...(a.call === b.call ? [] : ['different calls']), ...(Math.abs(a.size - b.size) <= NEAR ? [] : ['sizes more than one step apart']), ...(a.legs === b.legs ? [] : ['different leg attacks'])];
};
// Every great pair, once.
export const greatPairs = (): (readonly [SpeciesId, SpeciesId])[] =>
  EVERYONE.flatMap((id, i) => PARTNERS[id].great.filter((other) => EVERYONE.indexOf(other) > i).map((other) => [id, other] as const));
// The great pairs that break a rule, as "Arctic fox + honey badger: different calls".
export const exceptions = (): string[] =>
  greatPairs().flatMap(([one, other]) => { const rules = broken(one, other); return rules.length === 0 ? [] : [`${capital(species(one).name)} + ${species(other).name}: ${rules.join(', ')}`]; });

const none: Cell = { html: '<span class="none">–</span>', by: -Infinity };
const bar = (percent: number): string => `<span class="worth"><i style="width:${round(percent)}%"></i></span>`;
const won = ([percent, plusMinus]: Won): Cell => ({ html: `${bar(percent)}<b>${round(percent)}%</b> <small>±${round(plusMinus)}</small>`, by: percent });
const rate = (percent: number | null): Cell => (percent === null ? none : { html: `${bar(percent)}<b>${round(percent)}%</b>`, by: percent });
const withError = ([percent, plusMinus]: Won): string => `${round(percent)}% ±${round(plusMinus)}`;
const notes = (lines: readonly string[]): string => `<ul class="notes">${lines.map((line) => `<li>${text(line)}</li>`).join('')}</ul>`;
const points = ({ from, to }: { readonly from: number; readonly to: number }): string => `${from} ${to - from === 1 ? 'or' : 'to'} ${to} points`;

// What the game wins now, to hold the lab's numbers against. Only what the strong player measured.
const now = ({ winRates: { strong } }: Results): string[] => {
  const known = (strong?.rows ?? []).flatMap(({ kind, percent }) => (percent === null || kind === 'starters' || kind === 'crosses' ? [] : [`${(KINDS[kind] ?? kind).toLowerCase()} ${round(percent)}%`]));
  return known.length === 0 ? [] : [`<p>For comparison, the strong player wins this often in the game as it is: ${text(known.join(', '))}.</p>`];
};
const grades = (): string[] => [
  sub('How often each grade wins'),
  '<p>After a cross is made, the lab says how well the two animals suit each other: poor, fair, good or great. The ± is the measuring error.</p>',
  table('How often each grade wins', [{ title: 'Pair' }, { title: 'Safe build', about: 'runs won', number: true }, { title: 'Risky build', about: 'runs won', number: true }],
    LAB.grades.map(({ pair, safe, risky }, i) => ({ id: `lab-grade-${i}`, cells: [said(pair), won(safe), won(risky)] }))),
  notes(LAB.gradeNotes),
];
const totals = (): string[] => [
  sub('What one point of total is worth'),
  `<p>All lab fights together, ${LAB.runs.toLocaleString('en-US')} runs, by the points the cross had in all. Safe and risky builds win about equally often at the same total.</p>`,
  table('What one point of total is worth', [{ title: 'Points in all' }, { title: 'Runs won', number: true }, { title: 'Safe build', number: true }, { title: 'Risky build', number: true }, { title: 'Runs', number: true }],
    LAB.totals.map(({ total, wins, runs, safe, risky }) => ({ id: `lab-total-${total}`, cells: [{ html: String(total), by: total }, rate(wins), rate(safe), rate(risky), counted(runs)] }))),
  notes(LAB.totalNotes),
];
const kept = (): string[] => {
  const [best] = LAB.grades;
  const top = Math.max(...LAB.kept.map(({ to }) => to)) + 1;
  const topWins = LAB.totals.find(({ total }) => total === top)?.wins;
  return [
    sub('The totals you kept'),
    `<p>On ${text(dayOf(LAB.ruled))} you kept the totals as you had set them.</p>`,
    facts(LAB.kept.map((each) => [each.build, points(each)])),
    ...(best === undefined ? [] : [`<p class="aside">With every total one point higher, a great pair with the better of its two abilities would have won ${text(withError(LAB.higher.safe))} on a safe build instead of ${text(withError(best.safe))}, and ${text(withError(LAB.higher.risky))} on a risky build instead of ${text(withError(best.risky))}.${topWins === undefined ? '' : ` The highest total would have been ${top} points, which wins about ${round(topWins)}%.`}</p>`]),
  ];
};
const tricks = (): string[] => [
  sub('What a player could game'),
  `<p>Whether a trick would let you win without playing well. On ${text(dayOf(LAB.ruled))} you ruled that the lab recharges only when you beat a boss.</p>`,
  table('What a player could game', [{ title: 'Trick' }, { title: 'What it brings', words: true }, { title: 'Is it closed?', words: true }],
    LAB.tricks.map(({ trick, brings, state, how }, i) => ({ id: `lab-trick-${i}`, cells: [said(trick), said(brings), { html: `${pill(...state)}${how === '' ? '' : ` ${text(how)}`}`, by: state[0].toLowerCase() }] }))),
];

const crossOf = (id: SpeciesId): SecretId | undefined => SECRET_IDS.find((each) => secret(each).pair.includes(id));
const unique = (id: SpeciesId): Cell => {
  const cross = crossOf(id);
  const partner = cross === undefined ? undefined : secret(cross).pair.find((each) => each !== id);
  if (cross === undefined || partner === undefined) return none;
  return { html: `<a href="#cross-${cross}">${text(capital(secret(cross).name))}</a> <small>with ${text(species(partner).name)}</small>`, by: secret(cross).name.toLowerCase() };
};
const listed = (ids: readonly SpeciesId[]): Cell => ({ html: ids.length === 0 ? '<span class="none">none</span>' : text(ids.map((id) => species(id).name).join(', ')), by: ids.length });
const partnerRow = (id: SpeciesId): Row => {
  const { size, call, legs } = species(id);
  const { great, good, fair, poor } = PARTNERS[id];
  return { id: `partner-${id}`, cells: [illustrated(animalImage(id), said(nameOf(id))), { html: text(SIZES[size - 1] ?? String(size)), by: size }, said(call), said(legs), listed(great), listed(good), counted(fair), counted(poor), unique(id)] };
};
// Every call or leg attack there is, as "claw, kick, punch".
const every = (of: (animal: ReturnType<typeof species>) => string): string => [...new Set(EVERYONE.map((id) => of(species(id))))].toSorted().join(', ');
const partners = (): string[] => {
  const [pairs, odd] = [greatPairs().length, exceptions()];
  return [
    sub('Which animals cross well'),
    `<p>Three hidden rules decide how well two animals suit each other: the same call (${text(every(({ call }) => call))}), sizes no more than one step apart, and the same leg attack (${text(every(({ legs }) => legs))}).</p>`,
    `<p>On ${text(dayOf(LAB.ruled))} you kept exactly three great partners for each animal. That makes ${pairs} great pairs: ${pairs - odd.length} keep all three rules, and ${odd.length} break one and are listed under the table.</p>`,
    facts([
      ['Great', 'three partners for each animal'],
      ['Good', 'the same call and a close size'],
      ['Fair', 'any other two of the rules hold'],
      ['Poor', 'one rule holds, or none'],
      ['Unique', 'the special cross each animal has with one other'],
    ]),
    '<p class="key">Press a heading to sort, again to turn it round, and a third time to put it back. Fair and poor are how many of the other animals.</p>',
    table('Which animals cross well', [{ title: 'Animal' }, { title: 'Size' }, { title: 'Call' }, { title: 'Leg attack' }, { title: 'Great', list: true }, { title: 'Good', list: true }, { title: 'Fair', number: true }, { title: 'Poor', number: true }, { title: 'Unique' }], EVERYONE.map(partnerRow), true),
    sub('The great pairs that break a rule'),
    notes(odd),
  ];
};

export const lab = (results: Results): Block => {
  const [best] = LAB.grades;
  return {
    id: 'lab', title: 'The lab', gist: `not in the game yet${best === undefined ? '' : ` · a great pair wins ${round(best.safe[0])}% on a safe build, ${round(best.risky[0])}% on a risky one`}`, flags: [pill('Planned', 'quiet')], parts: [
      '<p>None of this is in the game yet. In the game you still choose every part of a cross and its ability yourself. The lab where a cross is partly luck, with a safe build and a risky build, is planned.</p>',
      '<p>The fights were run in a copy of the game with that lab in it. A strong player, which is a program, played whole runs, with your totals as you ruled them.</p>',
      ...now(results), ...grades(), ...totals(), ...kept(), ...tricks(), ...partners(),
    ],
  };
};
