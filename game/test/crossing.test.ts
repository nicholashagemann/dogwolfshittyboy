import assert from 'node:assert/strict';
import { abilitiesOf, CARRIES, lineOf } from '../src/rules/crossing.ts';
import { builds, purebred } from '../src/rules/creature.ts';
import type { Genome } from '../src/rules/creature.ts';
import { act, newGame, options } from '../src/rules/game.ts';
import type { Game } from '../src/rules/game.ts';
import { PARTS } from '../src/rules/moves.ts';
import { secretBetween } from '../src/rules/secrets.ts';
import { area, AREA_IDS, STARTERS } from '../src/rules/species.ts';
import type { SpeciesId } from '../src/rules/species.ts';
import { crossIn, pickedFor } from '../src/ui/cross.ts';
import { DOT } from '../src/ui/dots.ts';
import { roleFor, wideIn } from '../src/ui/glyphs.ts';
import { lean } from '../src/ui/lean.ts';
import { UNDECIDED } from '../src/ui/page.ts';
import type { Choice, Showing } from '../src/ui/page.ts';
import { pageFor } from '../src/ui/pages.ts';
import { spoken } from '../src/ui/pen.ts';
import { paint } from '../src/ui/widgets.ts';
import type { Lean, Of } from '../src/ui/widgets.ts';
import { check } from './arena.ts';
import { recorder } from './recorder.ts';

// In the lab you can reach every cross that is allowed, and none that is not.
const STILL: Showing = { tick: 0, dots: 3, calm: false, doing: null, flash: null, caption: '', brew: 99 };
const EVERYONE: readonly SpeciesId[] = [...STARTERS, ...AREA_IDS.flatMap((id) => area(id).prey), ...AREA_IDS.map((id) => area(id).boss)];
type Pair = Choice['parents'];
const PAIRS: readonly Pair[] = [['megatherium', 'zebra'], ['zebra', 'megatherium'], ['mammoth', 'megatherium'], ['smilodon', 'mammoth'], ['cat', 'dog'], ['dog', 'lynx'], ['giraffe', 'grizzly'], ['dog', 'wolf']];
const SIDES = [0, 1] as const;
const RED = '#b3202c'; // what is lost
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
const offersIn = ({ parents, mix }: Choice) => abilitiesOf(parents, { head: parents[mix.head], body: parents[mix.body], legs: parents[mix.legs], tail: parents[mix.tail] });
const does = (choice: Choice, ...what: readonly Lean[]): Choice => what.reduce((now, each) => lean(each, now), choice);

check('every cross that is allowed can be made in the lab, and it begins as exactly that animal', () => {
  for (const pair of PAIRS) {
    const made = new Set(every(pair).filter((choice) => crossIn(choice).trouble === '').map((choice) => begins(choice)));
    const wild = new Set(pair.map((id) => spell(purebred(id))));
    const crosses = new Set(allowed(pair).filter((each) => !wild.has(each)));
    assert.deepEqual([...made].map(String).toSorted(), [...crosses].toSorted(), pair.join(' + '));
    for (const each of made) assert.ok(each !== null && crosses.has(each), `${pair.join(' + ')}: ${each}`); // letter for letter, because saves look a pick up by its text
  }
});
check('whichever two animals and parts are picked, the lab offers a cross that is allowed or says why there is none', () => {
  for (const [i, a] of EVERYONE.entries()) for (const b of EVERYONE.slice(i + 1)) {
    const fine = new Set(allowed([a, b]));
    for (const mix of MIXES) {
      const choice: Choice = { ...UNDECIDED, parents: [b, a], mix };
      const { genome, trouble } = crossIn(choice);
      const isMixed = new Set(Object.values(mix)).size === 2;
      assert.equal(trouble === '', isMixed && offersIn(choice).some(({ usable }) => usable), `${b} + ${a}: ${trouble}`);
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
  assert.deepEqual(gold.map(({ part, side }) => `${part} ${side}`).toSorted(), PARTS.map((part) => `${part} ${choice.mix[part]}`).toSorted());
  assert.ok(gold.every(({ stats }) => stats !== null && stats.length > 0));
  for (const { part, stats } of gold) for (const [stat, value] of stats ?? []) {
    const cell = middle.find((each) => each.part === part)?.now?.find((each) => each.stat === stat);
    assert.ok(cell !== undefined);
    assert.equal(cell.value + cell.lost, value, `${part}: ${stat}`);
  }
});
const mixIn = ({ mix }: Choice): string => PARTS.map((part) => mix[part]).join('');
const reached = (parents: Pair): Choice[] => {
  const start: Choice = { ...UNDECIDED, parents };
  const found = new Map([[mixIn(start), start]]);
  for (const choice of found.values()) for (const widget of widgetsIn(choice)) {
    if (widget.kind !== 'part' || widget.press === null || widget.press.kind !== 'give') continue;
    const next = does(choice, widget.press);
    if (!found.has(mixIn(next))) found.set(mixIn(next), next);
  }
  return [...found.values()];
};
const canUnite = (choice: Choice): boolean => widgetsIn(choice).some((widget) => widget.kind === 'chip' && widget.title === 'Unholy Union' && widget.press !== null);
const partsOf = ({ head, body, legs, tail }: Genome): string => [head, body, legs, tail].join(' ');
check('the part buttons lead to all fourteen ways to share out the parts, and each can be made if the rules allow it', () => {
  for (const pair of PAIRS) {
    const mixed = reached(pair).filter(({ mix }) => new Set(Object.values(mix)).size === 2);
    assert.equal(new Set(mixed.map((choice) => mixIn(choice))).size, 14, pair.join(' + '));
    assert.deepEqual(mixed.filter((choice) => canUnite(choice)).map((choice) => partsOf(crossIn(choice).genome)).toSorted(), [...new Set(builds(...pair).map((genome) => partsOf(genome)))].toSorted(), pair.join(' + '));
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
  const pen = recorder();
  for (const widget of widgetsIn(choice)) if (widget.kind === 'part' || widget.kind === 'sum') paint(pen, widget);
  const red = pen.said.filter(({ colour }) => colour === RED).map(({ words }) => words);
  assert.deepEqual(red.toSorted(), [...Object.values(lost).map((some) => `-${some}`), ...middle.map(({ stat, value }) => `${stat} ${value}`)].toSorted());
});
check('all four parts from one parent make no cross: the button is grey and says what to do', () => {
  for (const side of SIDES) {
    const choice: Choice = { ...UNDECIDED, parents: ['dog', 'lynx'], mix: { head: side, body: side, legs: side, tail: side } };
    const go = widgetsIn(choice).find((widget): widget is Of<'chip'> => widget.kind === 'chip' && widget.title === 'Unholy Union');
    assert.deepEqual([go?.press, go?.hint], [null, 'take at least one part from each animal']);
  }
});
const giftsIn = (choice: Choice) => widgetsIn(choice).filter((widget): widget is Of<'gift'> => widget.kind === 'gift');
check('an ability these parts cannot use is grey and says which part it needs, and the other one is taken', () => {
  for (const choice of PAIRS.filter((pair) => secretBetween(...pair) === null).flatMap(every)) {
    const [offers, gifts] = [offersIn(choice), giftsIn(choice)];
    assert.deepEqual(gifts.map(({ lacks, press }) => [lacks, press === null]), offers.map(({ usable }) => [!usable, !usable]));
    for (const [i, offer] of offers.entries()) if (!offer.usable) assert.match(gifts[i]?.text ?? '', new RegExp(`${offer.needs ?? 'has it'}$`));
    if (offers.some(({ usable }) => usable)) assert.equal(gifts.filter(({ on, lacks }) => on && !lacks).length, 1, `${choice.parents.join(' + ')} has one ability`);
  }
});
check('a press on an ability takes that one', () => {
  const pair: Choice = { ...UNDECIDED, parents: ['dog', 'goat'] };
  for (const side of SIDES) {
    const press = giftsIn(pair)[side]?.press;
    assert.ok(press?.kind === 'gift');
    const picked = does({ ...pair, ability: side === 0 ? 1 : 0 }, press);
    assert.equal(crossIn(picked).genome.special, pair.parents[side]);
    assert.deepEqual(giftsIn(picked).map(({ on }) => on), SIDES.map((each) => each === side));
  }
});
check('a press on what is already picked leaves a finished cross as it is', () => {
  const made: Choice = { ...UNDECIDED, parents: ['dog', 'wolf'], made: true };
  const same: readonly Lean[] = [{ kind: 'give', part: 'head', side: made.mix.head }, { kind: 'pod', side: 1 }, { kind: 'parent', id: 'wolf' }];
  assert.ok(does(made, ...same).made);
  for (const other of [{ kind: 'give', part: 'head', side: 1 }, { kind: 'parent', id: 'pig' }] as const) assert.ok(!does(made, other).made, other.kind);
  const kitten: Choice = { ...UNDECIDED, parents: ['cat', 'dog'], made: true }; // a cat keeps its own ability, so the dog's is lit without a press
  assert.ok(does(kitten, { kind: 'gift', side: 1 }).made);
  assert.ok(!does({ ...kitten, parents: ['goat', 'dog'] }, { kind: 'gift', side: 1 }).made);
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
check('every number in the middle has its name beside it, at the size of small words, inside its plate', () => {
  for (const choice of [{ ...UNDECIDED, parents: ['mammoth', 'elephant'] }, { ...UNDECIDED, parents: ['dog', 'wolf'], made: true }] as const) {
    const sums = widgetsIn(choice).filter((widget): widget is Of<'sum'> => widget.kind === 'sum');
    for (const widget of sums) {
      const pen = recorder();
      paint(pen, widget);
      assert.deepEqual(pen.said.map(({ words }) => words), CARRIES[widget.part].map((stat) => `${stat} ${widget.now?.find((each) => each.stat === stat)?.value}`));
      const room = (widget.box[2] - 20) / pen.said.length;
      for (const { words } of pen.said) assert.ok(wideIn(roleFor(0.85), spoken(words)) * DOT <= room, `${words} is too long`);
    }
  }
});
const faces = (parents: Pair): string[] => widgetsIn({ ...UNDECIDED, parents }).flatMap((widget) => {
  if ((widget.kind !== 'part' && widget.kind !== 'gift') || widget.on || widget.press === null) return [];
  const pen = recorder();
  paint(pen, widget);
  return [pen.boxes.join()];
});
check('what is not picked has one colour, wherever the animal lives', () => {
  const all = [...faces(['dog', 'moose']), ...faces(['lion', 'arcticfox'])];
  assert.ok(all.length > 8);
  const shared = (all[0] ?? '').split(',').filter((colour) => all.every((each) => each.split(',').includes(colour)));
  assert.ok(shared.includes('#40567a'), shared.join());
});
