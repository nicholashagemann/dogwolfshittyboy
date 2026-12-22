import assert from 'node:assert/strict';
import { born, builds, purebred } from '../src/rules/creature.ts';
import type { Genome } from '../src/rules/creature.ts';
import { newGame } from '../src/rules/game.ts';
import type { Game } from '../src/rules/game.ts';
import { area, AREA_IDS, STARTERS } from '../src/rules/species.ts';
import type { SpeciesId } from '../src/rules/species.ts';
import { corners } from '../src/ui/header.ts';
import { homeOf } from '../src/ui/home.ts';
import { afresh, picking, UNDECIDED } from '../src/ui/page.ts';
import type { Choice } from '../src/ui/page.ts';
import { pageFor } from '../src/ui/pages.ts';
import { spread } from '../src/ui/touch.ts';
import { at, check, finish, hunting, onMap } from './arena.ts';

const STILL = { tick: 0, dots: 3, calm: false, doing: null, flash: null, caption: '' } as const;
const MANY: readonly SpeciesId[] = [...STARTERS, ...AREA_IDS.flatMap((id) => area(id).prey.slice(0, 3).concat(area(id).boss))];
const lab = (parents: readonly SpeciesId[]): Game => ({ ...newGame(1), mixing: true, scene: { at: 'lab', parents } });
const open = (parents: readonly SpeciesId[], choice: Choice) => {
  const presses = pageFor(lab(parents), choice, { tick: 0, dots: 3, calm: false, doing: null, flash: null, caption: '' }).widgets.flatMap((widget) => ('press' in widget && widget.press !== null ? [widget.press] : []));
  return { shown: presses.flatMap((press) => (press.kind === 'parent' ? [press.id] : [])), back: presses.find((press) => press.kind === 'leaf')?.page, next: presses.findLast((press) => press.kind === 'leaf')?.page };
};

check('the lab shows eight animals at a time, and the arrow goes past every one and back to the start', () => {
  const seen: SpeciesId[] = [];
  let leaf = 0;
  do {
    const { shown, next } = open(MANY, { ...UNDECIDED, leaf });
    assert.ok(shown.length > 0 && shown.length <= 8);
    seen.push(...shown);
    leaf = next ?? 0;
  } while (leaf !== 0);
  assert.deepEqual(seen, [...MANY.slice(STARTERS.length), ...STARTERS]); // what you beat comes first
});
check('one arrow on each side of the animals: the left one undoes the right one, and from the first page it goes to the last', () => {
  const last = Math.ceil(MANY.length / 8) - 1;
  for (let leaf = 0; leaf <= last; leaf++) {
    const { back, next } = open(MANY, { ...UNDECIDED, leaf });
    assert.deepEqual([back, next], [leaf === 0 ? last : leaf - 1, leaf === last ? 0 : leaf + 1]);
  }
  const boxes = pageFor(lab(MANY), UNDECIDED, STILL).widgets.flatMap((widget) => ('press' in widget && ['parent', 'leaf'].includes(widget.press?.kind ?? '') ? [widget.box] : []));
  const [left, right] = [boxes[0], boxes.at(-1)];
  assert.ok(left !== undefined && right !== undefined);
  for (const [x, , w] of boxes.slice(1, -1)) assert.ok(x > left[0] + left[2] && x + w < right[0]);
});
check('every animal button knows where the animal lives and whether it is extinct', () => {
  const origins = MANY.flatMap((_, leaf) => pageFor(lab(MANY), { ...UNDECIDED, leaf }, STILL).widgets.flatMap((widget) => (widget.kind === 'chip' && widget.press?.kind === 'parent' ? [[widget.press.id, widget.origin] as const] : [])));
  const found = new Map(origins);
  assert.equal(found.size, MANY.length);
  assert.deepEqual([found.get('dog'), found.get('wolf'), found.get('irishelk')], [{ home: 'farm', extinct: false }, { home: 'woods', extinct: false }, { home: 'woods', extinct: true }]);
  assert.equal([...found.values()].filter((origin) => origin?.extinct === true).length, AREA_IDS.length);
});
check('the lab opens where the chosen animal is', () => {
  for (const id of MANY) assert.ok(open(MANY, { ...UNDECIDED, parents: ['dog', id] }).shown.includes(id), id);
});
check('there is no arrow when everyone fits', () => {
  assert.equal(open(MANY.slice(0, 8), UNDECIDED).next, undefined);
  assert.notEqual(open(MANY.slice(0, 9), UNDECIDED).next, undefined);
});

const clicks = (mixing: boolean, ...ids: readonly SpeciesId[]) => ids.reduce((choice, id) => picking(choice, id, mixing), UNDECIDED).parents.join(' + ');
check('a click adds an animal or drops it again, the last one stays, and a third takes the place of the second', () => {
  const tries: readonly (readonly SpeciesId[])[] = [['cat'], ['cat', 'dog'], ['cat', 'cat'], ['dog'], ['cat', 'pig'], ['cat', 'dog', 'cat']];
  const found = tries.map((ids) => clicks(true, ...ids));
  assert.deepEqual(found, ['dog + cat', 'cat + cat', 'dog + dog', 'dog + dog', 'dog + pig', 'cat + cat']);
  assert.deepEqual([clicks(false, 'cat'), clicks(false, 'cat', 'pig')], ['cat + cat', 'pig + pig']);
});
type Look = { readonly shown: unknown; readonly begins: unknown };
const point = (mixing: boolean, parents: readonly [SpeciesId, SpeciesId], id: SpeciesId | null): Look => {
  const over = id === null ? null : { kind: 'parent', id } as const;
  const { beasts, widgets } = pageFor({ ...lab(['dog', 'goat', 'pig']), mixing }, { ...UNDECIDED, parents }, { tick: 0, dots: 3, calm: false, doing: null, flash: null, caption: '', over });
  return { shown: beasts[0]?.creature.genome, begins: widgets.find((widget) => widget.kind === 'card' && widget.title === 'begin') };
};
check('the lab shows the animal you point at, and still begins with the one you picked', () => {
  const [goat, pig] = [point(false, ['goat', 'goat'], null), point(false, ['pig', 'pig'], null)];
  assert.notDeepEqual(goat.shown, pig.shown);
  assert.deepEqual(point(false, ['goat', 'goat'], 'pig'), { shown: pig.shown, begins: goat.begins });
  const [now, next] = [point(true, ['dog', 'goat'], null), point(true, ['dog', 'pig'], null)];
  assert.deepEqual(point(true, ['dog', 'goat'], 'pig'), { shown: next.shown, begins: now.begins });
  assert.deepEqual(point(true, ['dog', 'goat'], 'goat'), now); // already in it: nothing to try
});

check('after a death you can begin as an animal you beat, with Unholy Union still locked', () => {
  const beaten = finish(hunting(1, 'dog'));
  const [prize] = at(beaten, 'spoils').run.trophies;
  assert.ok(prize !== undefined);
  const game: Game = { ...newGame(1), scene: { at: 'lab', parents: [...STARTERS, prize] } };
  const { widgets } = pageFor(game, { ...afresh(UNDECIDED, game.scene), parents: [prize, prize] }, { tick: 0, dots: 3, calm: false, doing: null, flash: null, caption: '' });
  const [first] = widgets.flatMap((widget) => ('press' in widget && widget.press?.kind === 'parent' ? [widget.press.id] : []));
  assert.equal(first, prize);
  const begin = widgets.find((widget) => widget.kind === 'card' && widget.title === 'begin');
  assert.ok(begin !== undefined && 'press' in begin && begin.press !== null);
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
const see = (id: SpeciesId | null) => {
  const { beasts, widgets } = pageFor(lab(STARTERS), { ...UNDECIDED, parents: ['goat', 'goat'] }, { tick: 0, dots: 3, calm: false, doing: null, flash: null, caption: '', over: id === null ? null : { kind: 'parent', id } });
  return { dim: beasts[0]?.shade !== null, says: widgets.some((widget) => widget.kind === 'words' && widget.words.endsWith('Not picked yet')) };
};
check('an animal you only point at is dimmed and says it is not picked', () => {
  assert.deepEqual([see(null), see('goat'), see('pig')], [{ dim: false, says: false }, { dim: false, says: false }, { dim: true, says: true }]);
});
check('home goes with your animal: starters on the farm, the wild ones in the den, the extinct in a glacier, anything made of two in the laboratory', () => {
  const homes = ([['pig', 'pig'], ['wolf', 'wolf'], ['mammoth', 'mammoth'], ['daeodon', 'daeodon'], ['dog', 'wolf']] as const).map((parents) => {
    const choice = { ...UNDECIDED, parents };
    const { place, scene } = pageFor(lab(MANY), choice, STILL);
    assert.equal(scene, homeOf(lab(MANY).scene, choice)); // the other screens ask homeOf
    return [place, scene];
  });
  assert.deepEqual(homes, [['farm', 'farm'], ['den', 'den'], ['glacier', 'glacier 1'], ['glacier', 'glacier 3'], ['lab', 'laboratory']]);
});
check('a living animal takes its home along, whatever is picked for the next life', () => {
  const picked = { ...UNDECIDED, parents: ['wolf', 'wolf'] } as const;
  const [build] = builds('dog', 'wolf');
  assert.ok(build !== undefined);
  const living = (genome: Genome) => {
    const { run, self } = at(onMap(1, 'dog'), 'map');
    return homeOf({ at: 'map', run, self: { ...self, creature: born(genome) } }, picked);
  };
  assert.deepEqual([living(purebred('dog')), living(purebred('lynx')), living(build)], ['farm', 'den', 'laboratory']);
  assert.equal(homeOf(hunting(1, 'dog').scene, picked), 'farm');
});
// How much room a finger gets on each animal, and on the arrow, in a window of 900x560.
const SCALE = 1.875;
const fingerRoom = (parents: readonly SpeciesId[]): number[] => {
  const { widgets } = pageFor(lab(parents), { ...UNDECIDED, leaf: 0 }, { tick: 0, dots: 3, calm: false, doing: null, flash: null, caption: '' });
  const buttons = [...widgets, ...corners(false, { sound: false, music: false })].flatMap((widget) => ('press' in widget ? [widget] : []));
  const above = (560 / SCALE - 270) / 2;
  const areas = spread(buttons.map(({ box }) => box), Math.ceil(44 / SCALE), [0, -above, 480, 270 + above * 2]);
  return areas.filter((_, i) => ['parent', 'leaf'].includes(buttons[i]?.press?.kind ?? '')).map(([, , w, h]) => Math.min(w, h) * SCALE);
};
check('every animal on the starting screen is big enough for a finger in a small window', () => {
  const [few, many] = [fingerRoom(STARTERS), fingerRoom(MANY)];
  assert.deepEqual([few.length, many.length], [STARTERS.length, 10]);
  assert.ok(Math.min(...few, ...many) >= 44, [...few, ...many].join());
});
