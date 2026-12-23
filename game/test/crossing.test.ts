import assert from 'node:assert/strict';
import { abilitiesOf, lineOf } from '../src/rules/crossing.ts';
import { purebred } from '../src/rules/creature.ts';
import type { Genome } from '../src/rules/creature.ts';
import { act, newGame, options } from '../src/rules/game.ts';
import type { Game } from '../src/rules/game.ts';
import { PARTS } from '../src/rules/moves.ts';
import { secretBetween } from '../src/rules/secrets.ts';
import { area, AREA_IDS, STARTERS } from '../src/rules/species.ts';
import type { SpeciesId } from '../src/rules/species.ts';
import { crossIn, pickedFor } from '../src/ui/cross.ts';
import { lean } from '../src/ui/lean.ts';
import { UNDECIDED } from '../src/ui/page.ts';
import type { Choice, Showing } from '../src/ui/page.ts';
import { pageFor } from '../src/ui/pages.ts';
import type { Lean, Of } from '../src/ui/widgets.ts';
import { check } from './arena.ts';

// In the lab you can reach every cross that is allowed, and none that is not.
const STILL: Showing = { tick: 0, dots: 3, calm: false, doing: null, flash: null, caption: '', brew: 99 };
const EVERYONE: readonly SpeciesId[] = [...STARTERS, ...AREA_IDS.flatMap((id) => area(id).prey), ...AREA_IDS.map((id) => area(id).boss)];
type Pair = Choice['parents'];
const PAIRS: readonly Pair[] = [['megatherium', 'zebra'], ['zebra', 'megatherium'], ['mammoth', 'megatherium'], ['smilodon', 'mammoth'], ['cat', 'dog'], ['dog', 'lynx'], ['giraffe', 'grizzly'], ['dog', 'wolf']];
const SIDES = [0, 1] as const;
const MIXES: readonly Choice['mix'][] = SIDES.flatMap((head) => SIDES.flatMap((body) => SIDES.flatMap((legs) => SIDES.map((tail) => ({ head, body, legs, tail })))));
const every = (parents: Pair): Choice[] => MIXES.flatMap((mix) => SIDES.map((ability): Choice => ({ ...UNDECIDED, parents, mix, ability })));
const labFor = (parents: readonly SpeciesId[]): Game => ({ ...newGame(1), mixing: true, scene: { at: 'lab', parents } });
const spell = (genome: Genome): string => JSON.stringify(genome);
const allowed = (parents: Pair): string[] => options(labFor(parents)).flatMap((action) => (action.do === 'born' ? [spell(action.genome)] : []));
const begins = (choice: Choice): string | null => {
  const go = pageFor(labFor(choice.parents), { ...choice, made: true }, STILL).widgets.find((widget): widget is Of<'chip'> => widget.kind === 'chip' && widget.title === 'begin');
  return go?.press?.kind === 'act' && go.press.action.do === 'born' ? spell(go.press.action.genome) : null;
};
const widgetsIn = (choice: Choice) => pageFor(labFor(choice.parents), choice, STILL).widgets;
const does = (choice: Choice, ...what: readonly Lean[]): Choice => what.reduce((now, each) => lean(each, now), choice);

check('every cross that is allowed can be made in the lab, and it begins as exactly that animal', () => {
  for (const pair of PAIRS) {
    const made = new Set(every(pair).filter((choice) => crossIn(choice).trouble === '').map((choice) => begins(choice)));
    const wild = new Set(pair.map((id) => spell(purebred(id))));
    const crosses = new Set(allowed(pair).filter((each) => !wild.has(each)));
    if (secretBetween(...pair) === null) assert.deepEqual([...made].map(String).toSorted(), [...crosses].toSorted(), pair.join(' + '));
    for (const each of made) assert.ok(each !== null && crosses.has(each), `${pair.join(' + ')}: ${each}`); // letter for letter, because saves look a pick up by its text
  }
});
check('whichever two animals and parts are picked, the lab offers a cross that is allowed or says why there is none', () => {
  for (const [i, a] of EVERYONE.entries()) for (const b of EVERYONE.slice(i + 1)) {
    const fine = new Set(allowed([a, b]));
    for (const mix of MIXES) {
      const { genome, trouble } = crossIn({ parents: [b, a], mix, ability: 0 });
      assert.ok(trouble !== '' || fine.has(spell(genome)), `${b} + ${a}: ${spell(genome)}`);
    }
  }
});
check('a press on a part takes it from that parent, and the numbers in the middle are those of the cross', () => {
  let choice = does({ ...UNDECIDED, parents: ['giraffe', 'grizzly'] }, ...PARTS.map((part) => ({ kind: 'give', part, side: 0 } as const)));
  for (const part of PARTS.slice(0, 3)) {
    const share = widgetsIn(choice).find((widget): widget is Of<'part'> => widget.kind === 'part' && widget.part === part && widget.side === 1);
    assert.ok(share?.press?.kind === 'give' && !share.on);
    choice = does(choice, share.press);
    assert.equal(crossIn(choice).genome[part], 'grizzly');
    assert.equal(crossIn(choice).genome.tail, 'giraffe');
  }
  const gold = widgetsIn(choice).filter((widget): widget is Of<'part'> => widget.kind === 'part' && widget.on);
  const middle = widgetsIn(choice).filter((widget): widget is Of<'sum'> => widget.kind === 'sum');
  for (const { part, stats } of gold) for (const [stat, value] of stats ?? []) {
    const cell = middle.find((each) => each.part === part)?.now?.find((each) => each.stat === stat);
    assert.ok(cell !== undefined);
    assert.equal(cell.value + cell.lost, value, `${part}: ${stat}`);
  }
});
check('what a cross with too many points loses is shown twice: beside the parent it comes from, and on the number in the middle', () => {
  const choice: Choice = { ...UNDECIDED, parents: ['mammoth', 'smilodon'], mix: { head: 1, body: 0, legs: 1, tail: 1 } };
  const { lost } = lineOf(crossIn(choice).genome);
  assert.ok(Object.keys(lost).length > 0);
  const beside = widgetsIn(choice).flatMap((widget) => (widget.kind === 'part' ? [[widget.on, widget.lost] as const] : []));
  for (const [on, shown] of beside) assert.deepEqual(shown, on ? lost : {});
  const middle = widgetsIn(choice).flatMap((widget) => (widget.kind === 'sum' ? widget.now ?? [] : [])).filter((cell) => cell.lost > 0);
  assert.deepEqual(Object.fromEntries(middle.map((cell) => [cell.stat, cell.lost])), lost);
  const total = Object.values(lost).reduce((sum, some) => sum + some, 0);
  assert.ok(widgetsIn(choice).some((widget) => widget.kind === 'cross' && widget.words.endsWith(`, ${total} lost`)));
});
check('all four parts from one parent make no cross: the button is grey and says what to do', () => {
  for (const side of SIDES) {
    const choice: Choice = { ...UNDECIDED, parents: ['dog', 'lynx'], mix: { head: side, body: side, legs: side, tail: side } };
    const go = widgetsIn(choice).find((widget): widget is Of<'chip'> => widget.kind === 'chip' && widget.title === 'Unholy Union');
    assert.deepEqual([go?.press, go?.hint], [null, 'take a part from both animals']);
  }
});
const giftsIn = (choice: Choice) => widgetsIn(choice).filter((widget): widget is Of<'gift'> => widget.kind === 'gift');
const offersIn = ({ parents, mix }: Choice) => abilitiesOf(parents, { head: parents[mix.head], body: parents[mix.body], legs: parents[mix.legs], tail: parents[mix.tail] });
check('an ability these parts cannot use is grey and says which part it needs, and the other one is taken', () => {
  for (const choice of PAIRS.filter((pair) => secretBetween(...pair) === null).flatMap(every)) {
    const [offers, gifts] = [offersIn(choice), giftsIn(choice)];
    assert.deepEqual(gifts.map(({ lacks, press }) => [lacks, press === null]), offers.map(({ usable }) => [!usable, !usable]));
    for (const [i, offer] of offers.entries()) if (!offer.usable) assert.match(gifts[i]?.text ?? '', new RegExp(`${offer.needs ?? 'has it'}$`));
    if (offers.some(({ usable }) => usable)) assert.equal(gifts.filter(({ on, lacks }) => on && !lacks).length, 1, `${choice.parents.join(' + ')} has one ability`);
  }
});
check('an ability that lost its part comes back with it', () => {
  const start: Choice = { ...UNDECIDED, parents: ['megatherium', 'dog'], mix: { head: 1, body: 1, legs: 0, tail: 0 }, ability: 0 };
  const without = does(start, { kind: 'give', part: 'legs', side: 1 });
  assert.deepEqual([start, without, does(without, { kind: 'give', part: 'legs', side: 0 })].map((choice) => crossIn(choice).genome.special), ['megatherium', 'dog', 'megatherium']);
});
const look = (choice: Choice, brew = 99, found: Game['found'] = []) => {
  const { widgets } = pageFor({ ...labFor(['dog', 'wolf']), found }, choice, { ...STILL, brew });
  const cross = widgets.find((widget): widget is Of<'cross'> => widget.kind === 'cross');
  const sums = widgets.filter((widget): widget is Of<'sum'> => widget.kind === 'sum').every(({ now }) => now === null);
  return [cross?.unseen, cross?.words === '???', sums];
};
check('a special cross stays a shadow without a name or numbers until it is made, and any change hides it again', () => {
  const pair: Choice = { ...UNDECIDED, parents: ['dog', 'wolf'] };
  const made = does(pair, { kind: 'unite' });
  const own = secretBetween('dog', 'wolf');
  assert.ok(own !== null);
  assert.deepEqual([look(pair), look(made, 3), look(made), look(does(made, { kind: 'give', part: 'head', side: 1 })), look(pair, 0, [own])], [[true, true, true], [true, true, true], [false, false, false], [true, true, true], [false, false, false]]);
});
check('it cannot begin while the two are still becoming one, and begins as what was made', () => {
  const choice: Choice = { ...UNDECIDED, parents: ['dog', 'lynx'], made: true };
  const go = (brew: number) => pageFor(labFor(['dog', 'lynx']), choice, { ...STILL, brew }).widgets.find((widget): widget is Of<'chip'> => widget.kind === 'chip' && widget.title === 'begin')?.press ?? null;
  assert.equal(go(15), null);
  const press = go(16);
  assert.ok(press?.kind === 'act');
  const { scene } = act(labFor(['dog', 'lynx']), press.action);
  assert.ok(scene.at === 'map');
  assert.deepEqual(scene.self.creature.genome, crossIn(choice).genome);
});
check('what you were when you died stands ready in the lab again: the same parents, parts and ability', () => {
  for (const pair of PAIRS) for (const choice of every(pair)) {
    const { genome, trouble } = crossIn(choice);
    if (trouble === '') assert.deepEqual(crossIn(pickedFor(genome)).genome, genome);
  }
  for (const id of EVERYONE) assert.deepEqual([crossIn(pickedFor(purebred(id))).paired, crossIn(pickedFor(purebred(id))).genome], [false, purebred(id)]);
});
