import assert from 'node:assert/strict';
import { born, builds, purebred } from '../src/rules/creature.ts';
import type { Genome } from '../src/rules/creature.ts';
import { act, newGame } from '../src/rules/game.ts';
import type { Game } from '../src/rules/game.ts';
import { area, AREA_IDS, STARTERS } from '../src/rules/species.ts';
import type { SpeciesId } from '../src/rules/species.ts';
import { corners } from '../src/ui/header.ts';
import { crossIn } from '../src/ui/cross.ts';
import { homeOf } from '../src/ui/home.ts';
import { brewed, lastMade } from '../src/ui/lab.ts';
import { lean } from '../src/ui/lean.ts';
import { afresh, UNDECIDED } from '../src/ui/page.ts';
import type { Choice, Showing } from '../src/ui/page.ts';
import { pageFor } from '../src/ui/pages.ts';
import { touches } from '../src/ui/partbars.ts';
import { spread } from '../src/ui/touch.ts';
import type { Lean, Of } from '../src/ui/widgets.ts';
import { at, check, finish, hunting, onMap } from './arena.ts';

const STILL: Showing = { tick: 0, dots: 3, calm: false, doing: null, flash: null, caption: '' };
const IN_LAB: Choice = { ...UNDECIDED, lab: true };
const MANY: readonly SpeciesId[] = [...STARTERS, ...AREA_IDS.flatMap((id) => area(id).prey.slice(0, 3).concat(area(id).boss))];
const lab = (parents: readonly SpeciesId[]): Game => ({ ...newGame(1), mixing: true, scene: { at: 'lab', parents } });
const pick = (side: 0 | 1, more: Partial<Choice> = {}): Choice => ({ ...IN_LAB, pod: side, ...more });
const open = (parents: readonly SpeciesId[], choice: Choice) => {
  const presses = pageFor(lab(parents), choice, STILL).widgets.flatMap((widget) => ('press' in widget && widget.press !== null ? [widget.press] : []));
  return { shown: presses.flatMap((press) => (press.kind === 'parent' ? [press.id] : [])), back: presses.find((press) => press.kind === 'leaf')?.page, next: presses.findLast((press) => press.kind === 'leaf')?.page };
};
const ORDER = [...MANY.slice(STARTERS.length), ...STARTERS]; // what you beat comes first

check('the list shows fifteen animals at a time, and the arrow goes past every one and back to the start', () => {
  const seen: SpeciesId[] = [];
  let leaf = 0;
  do {
    const { shown, next } = open(MANY, pick(0, { leaf }));
    assert.ok(shown.length > 0 && shown.length <= 15);
    seen.push(...shown);
    leaf = next ?? 0;
  } while (leaf !== 0);
  assert.deepEqual(seen, ORDER);
});
check('the left arrow undoes the right one, and from the first page it goes to the last', () => {
  const last = Math.ceil(MANY.length / 15) - 1;
  for (let leaf = 0; leaf <= last; leaf++) {
    const { back, next } = open(MANY, pick(0, { leaf }));
    assert.deepEqual([back, next], [leaf === 0 ? last : leaf - 1, leaf === last ? 0 : leaf + 1]);
  }
});
const chipsOf = (choice: Choice): Of<'chip'>[] => pageFor(lab(MANY), choice, STILL).widgets.filter((widget): widget is Of<'chip'> => widget.kind === 'chip');
const animalsAmong = (chips: readonly Of<'chip'>[]): Of<'chip'>[] => chips.filter(({ press }) => press?.kind === 'parent');
check('the arrows stand under the animals, the left one on the left, and over no other button', () => {
  for (const choice of [0, 1].flatMap((leaf) => [pick(0, { leaf }), pick(1, { leaf, parents: ['dog', 'lynx'] })])) {
    const chips = chipsOf(choice);
    const [back, on] = (['leaf back', 'leaf on'] as const).map((kin) => chips.find((chip) => chip.kin === kin)?.box);
    assert.ok(back !== undefined && on !== undefined);
    assert.ok(back[0] >= 0 && back[0] + back[2] <= on[0] && on[0] + on[2] <= 480 && Math.max(back[1] + back[3], on[1] + on[3]) <= 270, `${back.join()} and ${on.join()}`);
    const others = chips.filter(({ kin }) => kin !== 'leaf back' && kin !== 'leaf on');
    const under = choice.pod === 1 ? ['done', 'empty the pod'] : ['done'];
    assert.deepEqual(others.slice(-under.length).map(({ title }) => title), under);
    for (const { box, title } of others) assert.ok(!touches(box, back) && !touches(box, on), title);
    for (const { box: [, y, , h], title } of animalsAmong(others)) assert.ok(y + h <= Math.min(back[1], on[1]), title);
  }
});
check('the homes above the list leave only the animals from there, and every animal is in one of them', () => {
  const homes = pageFor(lab(MANY), pick(0), STILL).widgets.flatMap((widget) => ('press' in widget && widget.press?.kind === 'herd' ? [widget.press] : []));
  assert.equal(homes.length, 8);
  const found = homes.filter(({ from }) => from !== 'all').map((home) => open(MANY, lean(home, pick(0))).shown);
  assert.ok(found.every((ids) => ids.length > 0));
  assert.deepEqual(found.flat().toSorted(), MANY.toSorted());
});
check('the arrows come with the sixteenth animal, not before', () => {
  assert.deepEqual([15, 16].map((many) => open(MANY.slice(0, many), pick(0)).next !== undefined), [false, true]);
});
check('six animals need no arrows and no homes', () => {
  const { widgets } = pageFor(lab(STARTERS), pick(0), STILL);
  assert.deepEqual(widgets.filter((widget) => 'press' in widget && (widget.press?.kind === 'leaf' || widget.press?.kind === 'herd')), []);
  assert.deepEqual(open(STARTERS, pick(0)).shown, [...STARTERS]);
});
check('every animal button knows where the animal lives, whether it is extinct, and its face', () => {
  const origins = [0, 1].flatMap((leaf) => pageFor(lab(MANY), pick(0, { leaf }), STILL).widgets.flatMap((widget) => (widget.kind === 'chip' && widget.press?.kind === 'parent' ? [[widget.press.id, widget.origin] as const] : [])));
  const found = new Map(origins);
  assert.equal(found.size, MANY.length);
  assert.deepEqual([found.get('dog'), found.get('wolf'), found.get('irishelk')], [{ home: 'farm', extinct: false, face: 'dog' }, { home: 'woods', extinct: false, face: 'wolf' }, { home: 'woods', extinct: true, face: 'irishelk' }]);
  assert.equal([...found.values()].filter((origin) => origin?.extinct === true).length, AREA_IDS.length);
});
check('the list opens where the animal in the pod is, and at the start for an empty pod', () => {
  for (const id of MANY) assert.ok(open(MANY, pick(0, { parents: [id, id] })).shown.includes(id), id);
  assert.equal(open(MANY, pick(1, { parents: ['pig', 'pig'] })).shown[0], ORDER[0]);
});

const does = (choice: Choice, ...what: readonly Lean[]): Choice => what.reduce((now, each) => lean(each, now), choice);
const pod = (side: 0 | 1): Lean => ({ kind: 'pod', side });
const parent = (id: SpeciesId): Lean => ({ kind: 'parent', id });
check('an animal goes into the open pod, and the list shuts', () => {
  const both = does(IN_LAB, pod(0), parent('cat'), pod(1), parent('pig'));
  assert.deepEqual([both.parents, both.pod], [['cat', 'pig'], null]);
  assert.deepEqual(does(IN_LAB, pod(0), parent('cat')).parents, ['cat', 'cat']); // alone
  assert.deepEqual(does(both, pod(0), parent('dog')).parents, ['dog', 'pig']);
  assert.deepEqual(does(both, pod(1), parent('dog')).parents, ['cat', 'dog']);
  assert.deepEqual(does(both, pod(1), { kind: 'alone' }).parents, ['cat', 'cat']);
});
check('the animal in the other pod cannot be picked again', () => {
  const both = { parents: ['cat', 'pig'] } as const;
  assert.deepEqual([open(STARTERS, pick(0, both)).shown.includes('pig'), open(STARTERS, pick(1, both)).shown.includes('cat')], [false, false]);
  assert.ok(!open(STARTERS, pick(1, { parents: ['cat', 'cat'] })).shown.includes('cat'));
});
const podsIn = (choice: Choice, { mixing = true, over = null }: { readonly mixing?: boolean; readonly over?: Showing['over'] } = {}) =>
  pageFor({ ...lab(['dog', 'goat', 'pig']), mixing }, choice, { ...STILL, over }).widgets.filter((widget): widget is Of<'pod'> => widget.kind === 'pod');
check('until two can be joined the second pod is dark and says why, and one animal can begin', () => {
  const { widgets } = pageFor({ ...lab(STARTERS), mixing: false }, IN_LAB, STILL);
  const [first, second] = podsIn(IN_LAB, { mixing: false });
  assert.deepEqual([first?.press, second?.press, second?.power], [{ kind: 'pod', side: 0 }, null, false]);
  assert.ok(widgets.some((widget) => widget.kind === 'sign' && widget.title === 'beat all 6 normal bosses on one life'));
  assert.equal(second?.hint, 'this pod does not work yet: beat all 6 normal bosses on one life');
  assert.ok(widgets.some((widget) => widget.kind === 'chip' && widget.title === 'begin' && widget.press !== null));
  assert.deepEqual(podsIn(IN_LAB)[1]?.press, { kind: 'pod', side: 1 });
});
const readOut = (parents: Choice['parents'], mix = IN_LAB.mix) => pageFor(lab(MANY), { ...IN_LAB, parents, mix }, STILL);
check('the page reads out the numbers of the cross and what it lost, and an ability says the charge it needs', () => {
  assert.match(readOut(['dog', 'dog']).alt, /health 3, attack 2, defense 2, speed 3, dodge 2, senses 4$/);
  assert.match(readOut(['mammoth', 'smilodon'], { head: 1, body: 0, legs: 1, tail: 1 }).alt, / \d, \d lost/);
  assert.equal(readOut(['dog', 'wolf']).alt, 'lab, an animal you have not made yet');
  const gifts = readOut(['bighorn', 'smilodon']).widgets.flatMap((widget) => (widget.kind === 'gift' && !widget.lacks ? [widget.text] : []));
  assert.ok(gifts.includes('stuns (needs 6 charge)'), gifts.join());
});
const signsIn = (choice: Choice): string[] => pageFor(lab(STARTERS), choice, STILL).widgets.flatMap((widget) => (widget.kind === 'sign' ? [widget.title] : []));
check('with one animal you can begin, or add a second one: the other pod says so, and a press opens its list', () => {
  const [, second] = podsIn(IN_LAB);
  assert.deepEqual([signsIn(IN_LAB), second?.label], [['dog', 'add an animal'], 'right pod, add an animal']);
  assert.ok(chipsOf(IN_LAB).some(({ title, press }) => title === 'begin' && press !== null));
  assert.ok(second?.press?.kind === 'pod');
  const choosing = does(IN_LAB, second.press);
  assert.deepEqual(open(STARTERS, choosing).shown, STARTERS.filter((id) => id !== 'dog'));
  assert.deepEqual(signsIn(does(choosing, parent('pig'))), ['dog', 'pig']);
});
check('with one animal there is no part and no ability to press', () => {
  const rows = pageFor(lab(STARTERS), IN_LAB, STILL).widgets.flatMap((widget) => (widget.kind === 'part' || widget.kind === 'gift' ? [widget.press] : []));
  assert.deepEqual(rows, [null]);
});
check('the animal you point at is shown dimmed in the pod, and is not picked yet', () => {
  const choice = pick(1, { parents: ['dog', 'goat'] });
  const [first, second] = podsIn(choice, { over: { kind: 'parent', id: 'pig' } });
  assert.deepEqual([first?.sure, second?.id, second?.sure], [true, 'pig', false]);
  assert.deepEqual(podsIn(choice).map(({ id, sure }) => [id, sure]), [['dog', true], ['goat', true]]);
});
check('nothing in the lab lies over anything else', () => {
  const states: readonly Choice[] = [IN_LAB, { ...IN_LAB, parents: ['dog', 'lynx'] }, { ...IN_LAB, parents: ['dog', 'wolf'] }, pick(0), pick(1, { parents: ['dog', 'lynx'] })];
  for (const [i, choice] of states.entries()) {
    const boxes = pageFor(lab(MANY), choice, STILL).widgets.flatMap((widget) => ('box' in widget && widget.kind !== 'board' ? [[widget.kind, widget.box] as const] : []));
    for (const [k, [kind, box]] of boxes.entries()) {
      assert.ok(box[0] >= 0 && box[1] >= 0 && box[0] + box[2] <= 480 && box[1] + box[3] <= 270, `${i}: ${kind} ${box.join()}`);
      for (const [other, each] of boxes.slice(k + 1)) assert.ok(!touches(box, each), `${i}: ${kind} ${box.join()} and ${other} ${each.join()}`);
    }
  }
});

check('after a death you can begin as an animal you beat, with Unholy Union still locked', () => {
  const beaten = finish(hunting(1, 'dog'));
  const [prize] = at(beaten, 'spoils').run.trophies;
  assert.ok(prize !== undefined);
  const game: Game = { ...newGame(1), scene: { at: 'lab', parents: [...STARTERS, prize] } };
  const start = afresh(UNDECIDED, game.scene);
  assert.equal(open(game.scene.at === 'lab' ? game.scene.parents : [], start).shown[0], prize);
  const begin = pageFor(game, start, STILL).widgets.find((widget): widget is Of<'card'> => widget.kind === 'card' && widget.title === 'begin');
  assert.ok(begin?.press?.kind === 'act' && begin.press.action.do === 'born');
  assert.equal(begin.press.action.genome.head, prize);
});
check('a new life forgets an animal it can no longer choose', () => {
  assert.deepEqual(afresh({ ...UNDECIDED, parents: ['wolf', 'wolf'] }, { at: 'lab', parents: STARTERS }).parents, UNDECIDED.parents);
  assert.deepEqual(afresh({ ...UNDECIDED, parents: ['pig', 'pig'] }, { at: 'lab', parents: STARTERS }).parents, ['pig', 'pig']);
});
check('a new life starts as what you picked last, or as the first animal you beat if that was only the dog', () => {
  const scene = { at: 'lab', parents: [...STARTERS, 'wolf', 'lynx'] } as const;
  assert.deepEqual(afresh(UNDECIDED, scene).parents, ['wolf', 'wolf']);
  assert.deepEqual(afresh({ ...UNDECIDED, parents: ['lynx', 'lynx'] }, scene).parents, ['lynx', 'lynx']);
  assert.deepEqual(afresh({ ...UNDECIDED, parents: ['dog', 'cat'] }, scene).parents, ['dog', 'cat']);
});
check('the lab is always the lab, whichever animal is picked, and dark on one side until two can be joined', () => {
  for (const id of ['pig', 'wolf', 'mammoth'] as const) assert.deepEqual([true, false].map((mixing) => pageFor({ ...lab(MANY), mixing }, { ...IN_LAB, parents: [id, id] }, STILL).scene), ['pods', 'pods without power']);
  assert.deepEqual([homeOf(lab(MANY), IN_LAB), homeOf(newGame(1), IN_LAB)], ['pods', 'pods without power']); // also behind the settings and the records
});
const living = (genome: Genome) => {
  const { run, self } = at(onMap(1, 'dog'), 'map');
  return homeOf({ mixing: true, scene: { at: 'map', run, self: { ...self, creature: born(genome) } } }, UNDECIDED);
};
check('once a life has begun, home goes with the animal: the farm, a den, a glacier for the extinct, the laboratory for a cross', () => {
  const [build] = builds('dog', 'wolf');
  assert.ok(build !== undefined);
  assert.deepEqual([living(purebred('dog')), living(purebred('lynx')), living(purebred('mammoth')), living(purebred('daeodon')), living(build)], ['farm', 'den', 'glacier 1', 'glacier 3', 'laboratory']);
  assert.equal(homeOf(hunting(1, 'dog'), UNDECIDED), 'farm');
});
// How much room a finger gets on each button, in a window of 900x560.
const SCALE = 1.875;
type Room = { readonly of: string; readonly does: string; readonly room: number };
const roomsIn = (parents: readonly SpeciesId[], choice: Choice): Room[] => {
  const { widgets } = pageFor(lab(parents), choice, STILL);
  const buttons = [...widgets, ...corners(false, { sound: false, music: false })].flatMap((widget) => ('press' in widget ? [widget] : []));
  const above = (560 / SCALE - 270) / 2;
  const areas = spread(buttons.map(({ box }) => box), Math.ceil(44 / SCALE), [0, -above, 480, 270 + above * 2]);
  return areas.map(([, , w, h], i) => ({ of: buttons[i]?.kind ?? '', does: buttons[i]?.press?.kind ?? '', room: Math.min(w, h) * SCALE }));
};
const fingerRoom = (parents: readonly SpeciesId[]): number[] => roomsIn(parents, pick(0, { leaf: 0 })).flatMap(({ does: what, room }) => (['parent', 'leaf'].includes(what) ? [room] : []));
check('every animal in the list of the lab is big enough for a finger in a small window', () => {
  const [few, many] = [fingerRoom(STARTERS), fingerRoom(MANY)];
  assert.deepEqual([few.length, many.length], [STARTERS.length, 17]);
  assert.ok(Math.min(...few, ...many) >= 44, [...few, ...many].join());
});
// How many of each, and the least room today. A part has less than the 44 a finger wants, and must not get worse.
const TODAY = [['part', 16, 31.875], ['gift', 3, 48.75], ['foot', 8, 45]] as const;
check('the parts, the abilities and the four buttons at the foot leave a finger no less room than today', () => {
  const rooms = ([['dog', 'lynx'], ['dog', 'wolf']] as const).flatMap((parents) => roomsIn(MANY, { ...IN_LAB, parents }));
  for (const [group, many, least] of TODAY) {
    const found = rooms.filter(({ of, does: what }) => (group === 'foot' ? of === 'chip' && ['brag', 'desk', 'lab'].includes(what) : of === group)).map(({ room }) => room);
    assert.equal(found.length, many, group);
    assert.ok(Math.min(...found) >= least, `${group}: ${found.join()}`);
  }
});
check('the making takes sixteen steps, starts over with every new pair, and is done at once for anyone who wants no flashes', () => {
  const made = { ...IN_LAB, made: true };
  let brew = 0;
  for (let k = 0; k < 16; k++) brew = brewed({ choice: made, brew }, false);
  assert.deepEqual([brew, brewed({ choice: IN_LAB, brew }, false), brewed({ choice: made, brew: 0 }, true)], [16, 0, 16]);
});
check('what you were when you died is what stands ready after closing the game', () => {
  const [genome] = builds('dog', 'wolf');
  assert.ok(genome !== undefined);
  assert.deepEqual(lastMade(newGame(1)), {});
  const grave = { area: 'woods', step: 0, killer: 'boar', genome, secret: null, mutations: [], broken: [] } as const;
  assert.deepEqual(new Set(lastMade({ ...newGame(1), grave: { ...grave, mutations: [], broken: [] } }).parents), new Set(['dog', 'wolf']));
});
check('what you are now is what stands ready when you die, and not an older body, even if the game was closed in between', () => {
  const now = builds('dog', 'pig')[3];
  assert.ok(now !== undefined);
  const older = { area: 'woods', step: 0, killer: 'boar', genome: purebred('goat'), secret: null, mutations: [], broken: [] } as const;
  const { scene } = act({ ...newGame(1), mixing: true, grave: { ...older, mutations: [], broken: [] } }, { do: 'born', genome: now });
  assert.equal(scene.at, 'map');
  assert.deepEqual(crossIn({ ...UNDECIDED, ...lastMade({ ...newGame(1), scene, grave: { ...older, mutations: [], broken: [] } }) }).genome, now);
});
const drainedIn = (choice: Choice) => pageFor({ ...lab(MANY), mixing: true }, choice, { ...STILL, brew: 99 }).widgets.flatMap((widget) => (widget.kind === 'pod' ? [widget.drained] : []));
check('while a list is open the pods are full again, also after the making', () => {
  const made: Choice = { ...IN_LAB, parents: ['dog', 'pig'], made: true };
  assert.deepEqual([drainedIn(made), drainedIn(lean(pod(1), made))], [[1, 1], [0, 0]]);
});
check('an animal that is already in the other pod says so on the screen', () => {
  const said = (caption: string) => pageFor(lab(MANY), pick(1, { parents: ['dog', 'pig'] }), { ...STILL, caption }).widgets.flatMap((widget) => (widget.kind === 'words' ? [widget.words] : []));
  const { hint } = pageFor(lab(MANY), pick(1, { parents: ['pig', 'wolf'], leaf: 3 }), STILL).widgets.flatMap((widget) => (widget.kind === 'chip' && widget.title === 'pig' ? [widget] : []))[0] ?? { hint: '' };
  assert.deepEqual([hint, said(hint), said('something longer')], ['already in the other pod', ['already in the other pod'], ['']]);
});
