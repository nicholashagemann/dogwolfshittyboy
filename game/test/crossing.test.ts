import assert from 'node:assert/strict';
import { builds, purebred } from '../src/rules/creature.ts';
import type { Genome } from '../src/rules/creature.ts';
import { newGame } from '../src/rules/game.ts';
import { secretBetween } from '../src/rules/secrets.ts';
import { area, AREA_IDS, species, STARTERS } from '../src/rules/species.ts';
import type { SpeciesId } from '../src/rules/species.ts';
import { wanted } from '../src/ui/home.ts';
import { lean } from '../src/ui/lean.ts';
import { UNDECIDED } from '../src/ui/page.ts';
import type { Choice, Showing } from '../src/ui/page.ts';
import { pageFor } from '../src/ui/pages.ts';
import type { Widget } from '../src/ui/widgets.ts';
import { check } from './arena.ts';

// In the laboratory you can reach every cross that is allowed, and none that is not.
const STILL: Showing = { tick: 0, dots: 3, calm: false, doing: null, flash: null, caption: '' };
const EVERYONE: readonly SpeciesId[] = [...STARTERS, ...AREA_IDS.flatMap((id) => area(id).prey), ...AREA_IDS.map((id) => area(id).boss)];
type Card = Extract<Widget, { kind: 'card' }>;
type Pair = Choice['parents'];
const spell = (genome: Genome): string => Object.values(genome).join(' ');
const lab = (choice: Choice): Card[] =>
  pageFor({ ...newGame(1), mixing: true, scene: { at: 'lab', parents: choice.parents } }, choice, STILL).widgets.filter((widget) => widget.kind === 'card');
const cardIn = (choice: Choice, icon: Card['icon']): Card => {
  const card = lab(choice).find((each) => each.icon === icon);
  assert.ok(card, `${icon} for ${choice.parents.join(' + ')}`);
  return card;
};
const pressed = (choice: Choice, icon: Card['icon']): Choice => {
  const { press } = cardIn(choice, icon);
  return press?.kind === 'build' ? lean(press, choice, true) : choice;
};
// Every cross the two buttons lead to: the senses turned round on each split of the parts.
const reached = (parents: Pair): Set<string> => {
  let choice: Choice = { ...UNDECIDED, parents };
  const seen = new Set<string>();
  for (let k = 0; k < 7; k++) {
    seen.add(spell(wanted(choice)));
    if (secretBetween(...parents) === null) seen.add(spell(wanted(pressed(choice, 'eye'))));
    assert.equal(cardIn(choice, 'paw').press?.kind, 'act', parents.join(' + '));
    choice = pressed(choice, 'helix');
  }
  return seen;
};
const PAIRS: readonly Pair[] = [['megatherium', 'zebra'], ['zebra', 'megatherium'], ['mammoth', 'megatherium'], ['smilodon', 'mammoth'], ['cat', 'dog'], ['dog', 'lynx'], ['giraffe', 'grizzly']];
check('the buttons lead to every allowed cross of a pair and to no other', () => {
  for (const pair of PAIRS) assert.deepEqual([...reached(pair)].toSorted(), builds(...pair).map(spell).toSorted(), pair.join(' + '));
});
check('whatever was picked before, any two animals give a cross that is allowed', () => {
  for (const a of EVERYONE) for (const b of EVERYONE) {
    const allowed = new Set(a === b ? [spell(purebred(a))] : builds(a, b).map(spell));
    for (let build = 0; build < 12; build++) assert.ok(allowed.has(spell(wanted({ parents: [a, b], build }))), `${a} + ${b}, ${build}`);
  }
});
const sloth = (build: number): Choice => ({ ...UNDECIDED, parents: ['zebra', 'megatherium'], build });
check('an ability that these parts cannot use is grey, and says which part it needs', () => {
  const stuck = Array.from({ length: 12 }, (_, build) => sloth(build)).filter((choice) => wanted(choice).legs === 'zebra');
  assert.ok(stuck.length > 0);
  const { special, name } = species('megatherium');
  assert.ok(special.kind === 'move');
  for (const choice of stuck) assert.deepEqual([cardIn(choice, 'eye').press, cardIn(choice, 'eye').hint], [null, `needs ${name} legs`]);
  const free = Array.from({ length: 12 }, (_, build) => sloth(build)).filter((choice) => wanted(choice).legs === 'megatherium');
  for (const choice of free) assert.ok(cardIn(choice, 'eye').press !== null);
});
check('the marks under the crossing button count the splits there are', () => {
  for (const pair of PAIRS) {
    const splits = new Set(builds(...pair).map(({ head, body, legs, tail }) => [head, body, legs, tail].join(' '))).size;
    let choice: Choice = { ...UNDECIDED, parents: pair };
    const seen = [];
    for (let k = 0; k < splits; k++) {
      seen.push(cardIn(choice, 'helix').pips);
      choice = pressed(choice, 'helix');
    }
    assert.deepEqual(seen.map(([at, all]) => [at, all]), Array.from({ length: splits }, (_, i) => [i + 1, splits]), pair.join(' + '));
  }
});
