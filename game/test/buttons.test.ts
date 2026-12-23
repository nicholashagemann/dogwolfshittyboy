import assert from 'node:assert/strict';
import { born, purebred } from '../src/rules/creature.ts';
import { newGame } from '../src/rules/game.ts';
import { area, AREA_IDS, STARTERS } from '../src/rules/species.ts';
import type { SpeciesId } from '../src/rules/species.ts';
import { Buttons } from '../src/ui/buttons.ts';
import type { Button } from '../src/ui/buttons.ts';
import { cards, UNDECIDED } from '../src/ui/page.ts';
import type { CardText } from '../src/ui/page.ts';
import { pageFor } from '../src/ui/pages.ts';
import type { Press } from '../src/ui/widgets.ts';
import { at, check, choose, finish, hunting } from './arena.ts';

// Just enough of a browser to put buttons on the page and point at them.
class Element {
  static made: Element[] = [];
  readonly style = {};
  readonly says = new Map<string, string>();
  readonly hears = new Map<string, () => void>();
  constructor() { Element.made.push(this); }
  addEventListener(name: string, does: () => void): void { this.hears.set(name, does); }
  getAttribute(name: string): string | null { return this.says.get(name) ?? null; }
  setAttribute(name: string, value: string): void { this.says.set(name, value); }
  append(): void { this.says.set('full', 'yes'); }
  remove(): void { Element.made = Element.made.filter((each) => each !== this); }
}
Object.assign(globalThis, { innerWidth: 960, innerHeight: 540, document: { activeElement: null, createElement: () => new Element() } });

const list = (...texts: readonly (readonly [title: string, hint: string])[]): Button[] =>
  cards(texts.map(([title, hint]): CardText => ({ icon: 'paw', title, hint, press: { kind: 'who' } }))).flatMap((widget) => ('press' in widget ? [widget] : []));
const pointing = () => {
  const said: string[] = [];
  const stirs: number[] = [];
  const stage = document.createElement('div');
  Element.made = [];
  const buttons = new Buttons(stage, { press: () => undefined, over: (button) => { said.push(button?.hint ?? ''); }, stir: () => { stirs.push(1); } });
  const hear = (i: number, name: string): void => { Element.made[i]?.hears.get(name)?.(); };
  const point = (i: number): void => { hear(i, 'pointermove'); };
  return { buttons, hear, point, now: () => said.at(-1), stirred: () => stirs.length };
};
check('what is said about a button goes when its page goes, though the pointer never left it', () => {
  const { buttons, point, now } = pointing();
  buttons.show(list(['bite', 'hurts'], ['guard', 'goes first']), 2);
  point(1);
  assert.equal(now(), 'goes first');
  buttons.show(list(['feast', 'more DNA']), 2);
  assert.equal(now(), '');
});
check('it keeps up with a button that changes, and goes when another takes its place', () => {
  const { buttons, point, now } = pointing();
  buttons.show(list(['bite', '2 more kills']), 2);
  point(0);
  buttons.show(list(['bite', '1 more kill']), 2);
  assert.equal(now(), '1 more kill');
  buttons.show(list(['feast', 'more DNA']), 2);
  assert.equal(now(), '');
});
check('a button lights up under the pointer, sinks while it is pressed and rests when the pointer leaves', () => {
  const { buttons, hear, point, stirred } = pointing();
  const [bite, guard] = list(['bite', ''], ['guard', '']);
  assert.ok(bite && guard);
  buttons.show([bite, guard], 2);
  const looks = () => [buttons.touch(bite), buttons.touch(guard)];
  point(0);
  assert.deepEqual(looks(), ['over', 'none']);
  hear(0, 'pointerdown');
  point(0); // moving while pressed does not let go
  assert.deepEqual(looks(), ['down', 'none']);
  hear(0, 'pointerup');
  assert.deepEqual(looks(), ['over', 'none']);
  hear(0, 'pointerdown');
  hear(0, 'pointerleave');
  assert.deepEqual(looks(), ['none', 'none']);
  const drawn = stirred();
  point(1);
  point(1); // staying put asks for no new picture
  assert.equal(stirred(), drawn + 1);
});
check('escape goes back wherever there is a way back, and does nothing elsewhere', () => {
  const { buttons } = pointing();
  const back = { kind: 'desk', to: 'shut' } as const satisfies Press;
  buttons.show(cards([{ icon: 'call', title: 'sound', press: { kind: 'sound' } }, { icon: 'back', title: 'back', press: back }]).flatMap((widget) => ('press' in widget ? [widget] : [])), 2);
  assert.deepEqual([buttons.forKey('Escape'), buttons.forKey('1'), buttons.forKey('3'), buttons.forKey('a')], [back, { kind: 'sound' }, null, null]);
  buttons.show(list(['bite', '']), 2);
  assert.equal(buttons.forKey('Escape'), null);
  buttons.show([{ kind: 'spot', box: [0, 0, 480, 270], label: 'close', hint: '', press: back, on: false }], 2);
  assert.deepEqual(buttons.forKey('Escape'), back);
});

const fleeing = (id: SpeciesId): string | undefined => {
  const game = hunting(1, 'dog');
  Object.assign(at(game, 'fight').fight.you, { creature: born(purebred(id)) });
  const { widgets } = pageFor(game, UNDECIDED, { tick: 0, dots: 3, calm: false, doing: null, flash: null, caption: '' });
  return widgets.flatMap((widget) => (widget.kind === 'chip' && widget.title === 'flee' ? [widget.hint] : []))[0];
};
check('fleeing only warns of a parting hit if there is one', () => {
  assert.deepEqual([fleeing('dog'), fleeing('horse')], ['it gets one free hit', 'no parting hit for this one']);
});

check('after a win you can also retreat, which says what it costs, and escape does not do it by accident', () => {
  const won = finish(hunting(1, 'dog'));
  const { widgets } = pageFor(won, UNDECIDED, { tick: 0, dots: 3, calm: false, doing: null, flash: null, caption: '' });
  const found = widgets.flatMap((widget) => (widget.kind === 'card' ? [widget] : []));
  assert.deepEqual(found.map(({ title }) => title), ['lick wounds', 'feast', 'stalk', 'retreat']);
  const last = found.at(-1);
  assert.match(last?.hint ?? '', /starts over/);
  assert.deepEqual(last?.press, { kind: 'act', action: { do: 'leave' } });
  assert.equal(choose(won, ({ do: verb }) => verb === 'leave').scene.at, 'map');
  const { buttons } = pointing();
  buttons.show(found, 2);
  assert.equal(buttons.forKey('Escape'), null);
  assert.deepEqual(buttons.forKey('4'), last.press);
});

const arrowKeys = (parents: readonly SpeciesId[]) => {
  const { buttons } = pointing();
  const { widgets } = pageFor({ ...newGame(1), scene: { at: 'lab', parents } }, { ...UNDECIDED, pod: 0, leaf: 1 }, { tick: 0, dots: 3, calm: false, doing: null, flash: null, caption: '' });
  buttons.show(widgets.flatMap((widget) => ('press' in widget ? [widget] : [])), 2);
  return [buttons.forKey('ArrowLeft'), buttons.forKey('ArrowRight')];
};
check('the arrow keys turn the page of animals, and do nothing when they all fit on one', () => {
  assert.deepEqual(arrowKeys([...STARTERS, ...AREA_IDS.flatMap((id) => area(id).prey)]), [{ kind: 'leaf', page: 0 }, { kind: 'leaf', page: 2 }]);
  assert.deepEqual(arrowKeys(STARTERS), [null, null]);
});
check('in the lab the key 1 joins two animals, and then begins', () => {
  const { buttons } = pointing();
  const keyed = (made: boolean) => {
    const { widgets } = pageFor({ ...newGame(1), mixing: true, scene: { at: 'lab', parents: STARTERS } }, { ...UNDECIDED, parents: ['dog', 'pig'], made }, { tick: 0, dots: 3, calm: false, doing: null, flash: null, caption: '', brew: 16 });
    buttons.show(widgets.flatMap((widget) => ('press' in widget ? [widget] : [])), 2);
    return [buttons.forKey('1')?.kind, buttons.forKey('2')];
  };
  assert.deepEqual([keyed(false), keyed(true)], [['unite', null], ['act', null]]);
});
