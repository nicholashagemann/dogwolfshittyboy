import assert from 'node:assert/strict';
import { geneOf, reachOf } from '../src/art/animal.ts';
import { born, purebred } from '../src/rules/creature.ts';
import type { Creature, Genome } from '../src/rules/creature.ts';
import { fighter } from '../src/rules/fight.ts';
import type { Fight } from '../src/rules/fight.ts';
import { AREA_IDS, STARTERS, area } from '../src/rules/species.ts';
import type { SpeciesId } from '../src/rules/species.ts';
import { INK } from '../src/ui/brush.ts';
import { standFor, toScreen, zoomFor } from '../src/ui/camera.ts';
import { fightPage } from '../src/ui/duel.ts';
import { UNDECIDED } from '../src/ui/page.ts';
import type { Page, Showing } from '../src/ui/page.ts';
import { paintBar, tintOf, touches } from '../src/ui/partbars.ts';
import type { Bar } from '../src/ui/partbars.ts';
import { tagsOf } from '../src/ui/tags.ts';
import { WORLD } from '../src/places/plot.ts';
import type { Box } from '../src/ui/pill.ts';
import { at, check, hunting } from './arena.ts';

const EVERYONE: readonly SpeciesId[] = [...STARTERS, ...AREA_IDS.flatMap((id) => area(id).prey.concat(area(id).boss))];
const TAILLESS = ['porcupine', 'wombat', 'gorilla', 'capybara', 'gigantopithecus'] as const satisfies readonly SpeciesId[];
const cross = (head: SpeciesId, body: SpeciesId, legs: SpeciesId, tail: SpeciesId): Genome => ({ head, body, legs, tail, senses: head, special: body });
// Crosses that look like real animals, and awkward ones: long necks on low bodies, antlers over a tail, big heads on small legs.
const CROSSES = [
  cross('moose', 'moose', 'zebra', 'zebra'), cross('wolf', 'horse', 'horse', 'wolf'), cross('lion', 'lion', 'giraffe', 'giraffe'), cross('pig', 'giraffe', 'giraffe', 'pig'), cross('giraffe', 'hippo', 'hippo', 'giraffe'),
  cross('anteater', 'giraffe', 'giraffe', 'anteater'), cross('camel', 'pig', 'camel', 'pig'), cross('pig', 'pig', 'elephant', 'elephant'), cross('hyena', 'giraffe', 'giraffe', 'hyena'), cross('hippo', 'cat', 'cat', 'hippo'), cross('giraffe', 'armadillo', 'giraffe', 'armadillo'),
  cross('moose', 'armadillo', 'moose', 'armadillo'), cross('elephant', 'dog', 'dog', 'elephant'), cross('irishelk', 'hare', 'hare', 'cat'), cross('giraffe', 'cat', 'cat', 'giraffe'), cross('hare', 'arcticfox', 'arcticfox', 'cat'),
];
const STILL: Showing = { tick: 0, dots: 3, calm: false, doing: null, flash: null, caption: '' };
type Setting = { readonly foe?: SpeciesId; readonly prepare?: (fight: Fight) => void; readonly showing?: Partial<Showing>; readonly compare?: boolean };
const pageOf = (creature: Creature, { foe = 'wolf', prepare = () => {}, showing = {}, compare = false }: Setting = {}): { readonly page: Page; readonly fight: Fight } => {
  const game = hunting();
  const fight: Fight = { ...at(game, 'fight').fight, you: fighter(creature, 'player'), foe: fighter(born(purebred(foe)), 'prey') };
  prepare(fight);
  return { fight, page: fightPage(game, { ...at(game, 'fight'), fight }, { ...UNDECIDED, compare }, { ...STILL, ...showing }) };
};
const barsIn = ({ widgets }: Page): Bar[] => widgets.filter((widget) => widget.kind === 'bar');
const barsOf = (id: SpeciesId, setting?: Setting): Bar[] => barsIn(pageOf(born(purebred(id)), setting).page);
const boxOf = (bars: readonly Bar[], part: Bar['part']): Box => {
  const bar = bars.find((each) => each.part === part);
  assert.ok(bar, `a bar for the ${part}`);
  return bar.box;
};

check('your head, legs and tail each have a bar with what is left of them; an animal without a tail has none for it', () => {
  for (const id of EVERYONE) {
    const bars = barsOf(id, { prepare: ({ you }) => { Object.assign(you.parts, { head: 0.7, legs: 0.4, tail: 0.2 }); } });
    const wanted = TAILLESS.some((each) => each === id) ? [['head', 0.7], ['legs', 0.4]] : [['head', 0.7], ['legs', 0.4], ['tail', 0.2]];
    assert.deepEqual(bars.map(({ part, full }) => [part, full]), wanted, id);
  }
  assert.deepEqual(barsIn(pageOf(born(purebred('gorilla'), 0, ['stinger'])).page).map(({ part }) => part), ['head', 'legs', 'tail'], 'a tail that has grown');
});
check('the enemy has none: nothing that happens to it changes them', () => {
  const plain = barsOf('wolf');
  assert.deepEqual(barsOf('wolf', { prepare: ({ foe }) => { Object.assign(foe.parts, { head: 0, legs: 0.2, tail: 0 }); } }), plain);
  assert.equal(plain.length, 3);
});
check('they are gone while a turn plays and while the comparison is open, and there again after', () => {
  const doing = { you: { kind: 'waiting' }, foe: { kind: 'waiting' } } as const;
  assert.deepEqual([barsOf('wolf', { showing: { doing } }), barsOf('wolf', { compare: true })], [[], []]);
});
check('each is beside its own part, however tall or long the animal is', () => {
  for (const id of ['hare', 'wolf', 'horse', 'opossum', 'hippo', 'grizzly'] as const) {
    const { page: { zoom }, page, fight } = pageOf(born(purebred(id)));
    const { you } = standFor(fight);
    const spot = (part: Bar['part']): readonly [number, number] => toScreen([you.x + you.reach.spots[part][0], WORLD.floor - you.reach.spots[part][1]], zoom);
    const [head, legs, tail] = [boxOf(barsIn(page), 'head'), boxOf(barsIn(page), 'legs'), boxOf(barsIn(page), 'tail')];
    assert.ok(Math.abs(head[0] + 10 - spot('head')[0]) < 1 && head[1] + 3 < spot('head')[1] - 8, `${id}: over the head`);
    assert.ok(Math.abs(legs[0] + 10 - spot('legs')[0]) < 1 && legs[1] === 217, `${id}: under the front feet`);
    assert.ok(tail[0] + 10 < spot('tail')[0] + 6 && Math.abs(tail[1] - spot('tail')[1]) < 45, `${id}: over the tail: ${tail.map(Math.round).join()} for ${spot('tail').map(Math.round).join()}`);
  }
  const [elk] = [boxOf(barsOf('irishelk'), 'tail')];
  assert.ok(elk[1] > boxOf(barsOf('irishelk'), 'head')[1] + 30, 'its antlers hang over its tail and are not part of it');
});
// Everything around them that is painted on the same glass.
const signsIn = ({ widgets }: Page): Box[] => widgets.flatMap((widget): Box[] => {
  if (widget.kind === 'plate') return [[widget.x, 24, 132, 24], ...tagsOf(widget.fighter, widget.x).map(({ box }) => box)];
  return widget.kind === 'chip' || widget.kind === 'card' ? [widget.box] : [];
});
const crowd = ({ you }: Fight): void => { Object.assign(you.status, { poison: 1, bleed: 2, rage: 2, fear: 2 }); Object.assign(you.mods, { attack: 2, defense: -2, speed: 1, dodge: -1 }); };
check('over the antlers, and under the chin when the plate or a label is in the way', () => {
  const { page: { zoom }, page, fight } = pageOf(born(purebred('irishelk')));
  const top = toScreen([0, WORLD.floor - reachOf(geneOf(fight.you.creature)).top], zoom)[1];
  assert.ok(Math.abs(boxOf(barsIn(page), 'head')[1] + 7 - top) < 1.5);
  const crowded = pageOf(born(purebred('irishelk')), { prepare: crowd });
  const [x, y, w, h] = boxOf(barsIn(page), 'head');
  assert.ok(signsIn(crowded.page).some((sign) => touches([x, y - 9, w, h + 9], sign, 1)), 'no label is in the way, so this proves nothing');
  const labelled = barsIn(crowded.page);
  assert.ok(boxOf(labelled, 'head')[1] > boxOf(barsIn(page), 'head')[1] + 40);
});
check('an animal with its head low has the bar close over its head too, not high over its back', () => {
  for (const id of ['boar', 'pig', 'bison'] as const) {
    const { page: { zoom }, page, fight } = pageOf(born(purebred(id)));
    const top = toScreen([0, WORLD.floor - reachOf(geneOf(fight.you.creature)).top], zoom)[1];
    assert.ok(boxOf(barsIn(page), 'head')[1] + 3 > top - 6, `${id}: ${boxOf(barsIn(page), 'head')[1]} over ${top}`);
  }
});
check('they hold still while it breathes', () => {
  for (const id of ['cat', 'giraffe'] as const) for (const tick of [3, 8, 12, 20]) assert.deepEqual(barsOf(id, { showing: { tick } }), barsOf(id), `${id} at ${tick}`);
});

const LABELS = { poison: 1, bleed: 2, rage: 2, fear: 2 };
const SETTINGS: readonly Setting[] = [
  {}, { foe: 'giraffe' }, { prepare: ({ you }) => { Object.assign(you.parts, { head: 0, legs: 0, tail: 0 }); } }, { prepare: ({ you }) => { Object.assign(you.status, LABELS); } },
];
const arrowOn = ({ beasts, zoom }: Page): Box | null => {
  const arrow = beasts.find(({ flip }) => !flip)?.arrow ?? null;
  if (arrow === null) return null;
  const [[left, top], [right, bottom]] = [toScreen([arrow[0] - 5, arrow[1] - 1], zoom), toScreen([arrow[0] + 6, arrow[1] + 7], zoom)];
  return [left, top, right - left, bottom - top];
};
const clear = (boxes: readonly Box[], signs: readonly Box[], name: string): void => {
  for (const [k, box] of boxes.entries()) for (const other of [...signs, ...boxes.slice(k + 1)]) assert.ok(!touches(box, other), `${name}: ${box.map(Math.round).join()} on ${other.join()}`);
};
const CASES = [...EVERYONE.map(purebred), ...CROSSES].flatMap((genome) => SETTINGS.flatMap((setting) => (['head', 'tail'] as const).map((aim) => ({ genome, setting, aim }))));
check('they touch no plate, label, button or each other, nor does the arrow that stands on one: all animals and the crosses', () => {
  let arrows = 0;
  for (const { genome, setting, aim } of CASES) {
    const { page } = pageOf(born(genome), { ...setting, prepare: (now) => {
      setting.prepare?.(now);
      Object.assign(now.intent, { aim });
      Object.assign(now.foe.creature, { genome: { ...now.foe.creature.genome, senses: 'pig' } }); // so that it is seen where it aims
    } });
    const [bars, arrow, name] = [barsIn(page), arrowOn(page), `${Object.values(genome).join('/')} against ${setting.foe ?? 'wolf'}, aimed at its ${aim}`];
    assert.ok(bars.length >= 2, `${name}: has its bars`);
    arrows += Number(arrow !== null);
    clear([...bars.map(({ box }) => box), ...(arrow === null ? [] : [arrow])], signsIn(page), name);
  }
  assert.ok(arrows > CASES.length / 3, `only ${arrows} arrows seen`);
});
check('the arrow of whoever aims at your head stands on its bar', () => {
  const { page } = pageOf(born(purebred('wolf')), { prepare: ({ intent }) => { Object.assign(intent, { aim: 'head' }); } });
  const [arrow, [x, y]] = [arrowOn(page), boxOf(barsIn(page), 'head')];
  assert.ok(arrow !== null && Math.abs(arrow[0] + arrow[2] / 2 - x - 10) < 1 && arrow[1] + arrow[3] <= y && zoomFor(standFor(pageOf(born(purebred('wolf'))).fight), 3) === page.zoom);
});

type Drawn = { readonly colour: string; readonly w: number };
const painted = (full: number): Drawn[] => {
  const drawn: Drawn[] = [];
  paintBar({ slab: ([, , w], colour) => { drawn.push({ colour, w }); }, rect: (_x, _y, w, _h, colour) => { drawn.push({ colour, w }); } }, { kind: 'bar', part: 'legs', under: true, full, box: [0, 0, 20, 3] });
  return drawn;
};
check('green, gold and red like the big bar, on a dark one; a broken part has red dashes and no health', () => {
  assert.deepEqual([1, 0.4, 0.1].map(tintOf), ['#8fdc8a', '#ffd268', '#f27a72']);
  assert.deepEqual(painted(0.5), [{ colour: INK, w: 20 }, { colour: '#5a4f73', w: 19 }, { colour: '#ffd268', w: 9.5 }]);
  const [ground, ...dashes] = painted(0);
  assert.equal(ground?.colour, INK);
  assert.ok(dashes.length >= 4 && dashes.every(({ colour, w }) => colour === '#ff6b7d' && w === 2));
});
