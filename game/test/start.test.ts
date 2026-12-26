import assert from 'node:assert/strict';
import { born, purebred, statOf } from '../src/rules/creature.ts';
import { act, newGame } from '../src/rules/game.ts';
import type { Game } from '../src/rules/game.ts';
import { area, AREA_IDS, STARTERS, STATS } from '../src/rules/species.ts';
import type { SpeciesId } from '../src/rules/species.ts';
import { homeOf } from '../src/ui/home.ts';
import { lean } from '../src/ui/lean.ts';
import { afresh, UNDECIDED } from '../src/ui/page.ts';
import type { Choice, Page, Showing } from '../src/ui/page.ts';
import { pageFor } from '../src/ui/pages.ts';
import type { Lean, Of, Widget } from '../src/ui/widgets.ts';
import { check } from './arena.ts';

// Every life begins on the start page: an animal, its hexagon, and the button of the lab.
const STILL: Showing = { tick: 0, dots: 3, calm: false, doing: null, flash: null, caption: '' };
const MANY: readonly SpeciesId[] = [...STARTERS, ...AREA_IDS.flatMap((id) => area(id).prey.slice(0, 3).concat(area(id).boss))];
const starting = (parents: readonly SpeciesId[], mixing = false): Game => ({ ...newGame(1), mixing, scene: { at: 'lab', parents } });
const see = (choice: Partial<Choice> = {}, mixing = false, over: Showing['over'] = null): Page => pageFor(starting(MANY, mixing), { ...UNDECIDED, ...choice }, { ...STILL, over });
const cardsOn = ({ widgets }: Page): Of<'card'>[] => widgets.filter((widget): widget is Of<'card'> => widget.kind === 'card');
const pressOf = (page: Page, title: string) => cardsOn(page).find((card) => card.title === title)?.press;
const IN_LAB: ReadonlySet<Widget['kind']> = new Set<Widget['kind']>(['pod', 'sign', 'part', 'gift', 'cross', 'hexagon']);
const isLab = ({ widgets }: Page): boolean => widgets.some(({ kind }) => IN_LAB.has(kind));

check('every life begins on the start page, also once two animals can be joined', () => {
  for (const mixing of [false, true]) {
    const game = starting(MANY, mixing);
    const page = pageFor(game, afresh({ ...UNDECIDED, lab: true, made: true, parents: ['dog', 'wolf'] }, game.scene), STILL);
    assert.ok(!isLab(page));
    assert.deepEqual(cardsOn(page).map(({ title }) => title), ['begin', 'Unholy Union', 'brags', 'record', 'how to play']);
  }
});
check('the button of the lab is locked and says why until two can be joined, then it opens the lab, and back leads to the start page', () => {
  assert.equal(pressOf(see(), 'Unholy Union'), null);
  assert.equal(cardsOn(see()).find(({ title }) => title === 'Unholy Union')?.hint, 'first beat the bosses of all six areas in one life');
  const open = pressOf(see({}, true), 'Unholy Union');
  assert.ok(open?.kind === 'lab');
  const inside = lean(open, { ...UNDECIDED, parents: ['wolf', 'wolf'] });
  const lab = see(inside, true);
  assert.ok(isLab(lab));
  assert.deepEqual([lab.scene, inside.parents], ['pods', ['wolf', 'wolf']]);
  const back = lab.widgets.flatMap((widget) => (widget.kind === 'chip' && widget.title === 'back' && widget.press?.kind === 'lab' ? [widget.press] : []));
  assert.equal(back.length, 1);
  for (const press of back) assert.ok(!isLab(see(lean(press, inside), true)));
});
check('an animal is picked with one click, shows its numbers in the hexagon, and begins as itself', () => {
  for (const id of MANY) for (const mixing of [false, true]) {
    const choice = lean({ kind: 'parent', id } satisfies Lean, { ...UNDECIDED, parents: ['dog', 'wolf'] });
    assert.deepEqual(choice.parents, [id, id]);
    const page = see(choice, mixing);
    const chart = page.widgets.find((widget): widget is Of<'chart'> => widget.kind === 'chart');
    const [animal] = chart?.animals ?? [];
    assert.ok(animal !== undefined);
    assert.deepEqual(STATS.map((stat) => statOf(animal.creature, stat)), STATS.map((stat) => statOf(born(purebred(id)), stat)));
    const begin = pressOf(page, 'begin');
    assert.ok(begin?.kind === 'act');
    const { scene } = act(starting(MANY, mixing), begin.action);
    assert.ok(scene.at === 'map');
    assert.deepEqual(scene.self.creature.genome, purebred(id));
  }
});
check('the animal you point at is dimmed and says it is not picked, and begin keeps the one you picked', () => {
  const [now, over] = [see({ parents: ['goat', 'goat'] }), see({ parents: ['goat', 'goat'] }, false, { kind: 'parent', id: 'pig' })];
  const looks = [now, over].map(({ beasts: [beast], widgets }) => [beast?.creature.genome.head, (beast?.shade ?? null) !== null, widgets.some((widget) => widget.kind === 'words' && widget.words.endsWith('Not picked yet'))]);
  assert.deepEqual(looks, [['goat', false, false], ['pig', true, true]]);
  assert.deepEqual(pressOf(over, 'begin'), pressOf(now, 'begin'));
});
check('eight animals at a time, and the arrow goes past every one, what you beat first', () => {
  const seen: SpeciesId[] = [];
  let leaf = 0;
  do {
    const presses = see({ leaf }).widgets.flatMap((widget) => ('press' in widget && widget.press !== null ? [widget.press] : []));
    seen.push(...presses.flatMap((press) => (press.kind === 'parent' ? [press.id] : [])));
    leaf = presses.findLast((press) => press.kind === 'leaf')?.page ?? 0;
  } while (leaf !== 0);
  assert.deepEqual(seen, [...MANY.slice(STARTERS.length), ...STARTERS]);
});
check('the start page is the home of the animal you picked', () => {
  const homes = (['dog', 'lynx', 'mammoth'] as const).map((id) => [homeOf(starting(MANY), { lab: false, parents: [id, id] }), see({ parents: [id, id] }).place]);
  assert.deepEqual(homes, [['farm', 'farm'], ['den', 'den'], ['glacier 1', 'glacier']]);
});
