import assert from 'node:assert/strict';
import { exceptions, greatPairs } from '../balance/lab.ts';
import { LAB, PARTNERS } from '../balance/labdata.ts';
import { pageOf } from '../balance/page.ts';
import { results } from '../balance/results.ts';
import { capital } from '../balance/words.ts';
import { secret, SECRET_IDS } from '../src/rules/secrets.ts';
import { species } from '../src/rules/species.ts';
import type { SpeciesId } from '../src/rules/species.ts';
import { check } from './arena.ts';
import { EVERYONE, has, NOW, partOf, plain, rowIn } from './reading.ts';

const page = pageOf(results, NOW);
const part = partOf(page, 'lab');
const SIZES = ['tiny', 'small', 'medium', 'large', 'giant'];

check('the lab stands after the special crosses, closed, and says first that none of it is in the game', () => {
  assert.match(page, /<a href="#crosses">Special crosses<\/a><a href="#lab">The lab<\/a>/);
  assert.match(page, /<details class="block" id="lab"><summary><h2>The lab<\/h2>/);
  const [, first] = /<details class="block" id="lab">.*?<div class="inside"><p>(.*?)<\/p>/s.exec(page) ?? [];
  assert.match(first ?? '', /^None of this is in the game yet\./);
  has(part, 'with a safe build and a risky build, is planned', 'in a copy of the game', 'A strong player, which is a program, played whole runs');
});
check('it shows what was measured: each grade on both builds, and every total with its runs', () => {
  for (const [i, { pair, safe, risky }] of LAB.grades.entries()) has(rowIn(page, `lab-grade-${i}`), `|${pair}|${safe[0]}%|±${safe[1]}|${risky[0]}%|±${risky[1]}|`);
  has(rowIn(page, 'lab-grade-0'), '|24%|±7|38%|±7|');
  for (const { total, wins, runs, safe, risky } of LAB.totals) has(rowIn(page, `lab-total-${total}`), `|${total}|${wins}%|${safe === null ? '–' : `${safe}%`}|${risky === null ? '–' : `${risky}%`}|${runs}|`);
  has(rowIn(page, 'lab-total-20'), '|20|53%|55%|52%|260|');
  assert.equal(LAB.totals.reduce((sum, { runs }) => sum + runs, 0), LAB.runs);
  has(part, '1,810 runs', ...LAB.gradeNotes, ...LAB.totalNotes);
});
check('it says which totals you kept, what one point more would have given, and that the lab recharges only for a beaten boss', () => {
  has(part, 'On 23 Dec 2026 you kept the totals', '|Safe build, any pair|17 to 19 points|', '|Risky build, great pair|18 to 20 points|', '|Risky build, good pair|17 to 19 points|', '|Risky build, fair pair|16 to 18 points|', '|Risky build, poor pair|16 or 17 points|');
  has(part, 'would have won 43% ±8 on a safe build instead of 24% ±7, and 54% ±8 on a risky build instead of 38% ±7', 'The highest total would have been 21 points, which wins about 72%');
  assert.equal(LAB.tricks.length, 7);
  for (const [i, { trick, brings, state: [words] }] of LAB.tricks.entries()) has(rowIn(page, `lab-trick-${i}`), `|${trick}|${brings}|${words}|`);
  has(rowIn(page, 'lab-trick-5'), 'Dying on purpose', 'The lab recharges only when you beat a boss.');
  assert.doesNotMatch(plain(page), /after a life with a won fight|jackpot|snake eyes/i);
});

// The three hidden rules, counted here from what the game says about each animal.
const kept = (one: SpeciesId, other: SpeciesId): number => {
  const [a, b] = [species(one), species(other)];
  return [a.call === b.call, Math.abs(a.size - b.size) <= 1, a.legs === b.legs].filter(Boolean).length;
};
const isGood = (one: SpeciesId, other: SpeciesId): boolean => species(one).call === species(other).call && Math.abs(species(one).size - species(other).size) <= 1;
const uniqueOf = (id: SpeciesId): SpeciesId | undefined => SECRET_IDS.map((each) => secret(each).pair).find((pair) => pair.includes(id))?.find((each) => each !== id);
check('every animal has exactly three great partners, and each of them has it back', () => {
  assert.deepEqual(Object.keys(PARTNERS).toSorted(), EVERYONE.toSorted());
  for (const id of EVERYONE) {
    const { great } = PARTNERS[id];
    assert.equal(new Set(great).size, 3, id);
    for (const other of great) assert.ok(other !== id && other !== uniqueOf(id) && PARTNERS[other].great.includes(id), `${id} and ${other}`);
  }
  assert.equal(greatPairs().length, 72);
});
check('the other grades follow from the three rules: good is the same call and a close size, fair is two rules, poor is the rest', () => {
  for (const id of EVERYONE) {
    const { great, good, fair, poor } = PARTNERS[id];
    const others = EVERYONE.filter((other) => other !== id && other !== uniqueOf(id) && !great.includes(other));
    assert.deepEqual(good.toSorted(), others.filter((other) => isGood(id, other)).toSorted(), id);
    const rest = others.filter((other) => !isGood(id, other));
    assert.deepEqual([fair, poor], [rest.filter((other) => kept(id, other) === 2).length, rest.filter((other) => kept(id, other) < 2).length], id);
    assert.equal(great.length + good.length + fair + poor + 1, EVERYONE.length - 1, id);
  }
});
check('nine great pairs break a rule, and the page lists exactly those', () => {
  const NINE = [
    'Anteater + spider monkey: different calls', 'Anteater + capybara: different leg attacks', 'Tiger + gorilla: different leg attacks', 'Gorilla + polar bear: different leg attacks', 'Giant ape + lion: different leg attacks',
    'Giant ape + giant sloth: different leg attacks', 'Porcupine + Arctic hare: different leg attacks', 'Arctic fox + honey badger: different calls', 'Rhino + zebra: different calls',
  ];
  const found = exceptions();
  assert.deepEqual(found.toSorted(), NINE.toSorted());
  for (const [one, other] of greatPairs()) assert.equal(kept(one, other) === 3, !found.some((each) => each.startsWith(`${capital(species(one).name)} + ${species(other).name}:`)), `${one} and ${other}`);
  has(part, ...found, 'you kept exactly three great partners for each animal', 'That makes 72 great pairs: 63 keep all three rules, and 9 break one');
});
const names = (ids: readonly SpeciesId[]): string => (ids.length === 0 ? 'none' : ids.map((each) => species(each).name).join(', '));
check('every animal has a row with its size, call and leg attack from the game, its partners and its special cross', () => {
  for (const id of EVERYONE) {
    const { name, size, call, legs } = species(id);
    const { great, good, fair, poor } = PARTNERS[id];
    const cross = SECRET_IDS.find((each) => secret(each).pair.includes(id));
    assert.ok(cross !== undefined, id);
    has(rowIn(page, `partner-${id}`), `|${name}|${SIZES[size - 1] ?? ''}|${call}|${legs}|${names(great)}|${names(good)}|${fair}|${poor}|${secret(cross).name}|with ${species(uniqueOf(id) ?? id).name}|`);
  }
  assert.match(page, /<table class="sorts"><thead><tr><th scope="col"><button type="button">Animal<\/button><\/th><th scope="col"><button type="button">Size<\/button>/);
});
