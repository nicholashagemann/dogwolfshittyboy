import assert from 'node:assert/strict';
import { born, purebred } from '../src/rules/creature.ts';
import type { SpeciesId } from '../src/rules/species.ts';
import { Buttons } from '../src/ui/buttons.ts';
import type { Button } from '../src/ui/buttons.ts';
import { cards, UNDECIDED } from '../src/ui/page.ts';
import type { CardText } from '../src/ui/page.ts';
import { pageFor } from '../src/ui/pages.ts';
import type { Press } from '../src/ui/widgets.ts';
import { at, check, hunting } from './arena.ts';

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
  const stage = document.createElement('div');
  Element.made = [];
  const buttons = new Buttons(stage, { press: () => undefined, over: (button) => { said.push(button?.hint ?? ''); } });
  const point = (i: number): void => { Element.made[i]?.hears.get('pointermove')?.(); };
  return { buttons, point, now: () => said.at(-1) };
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
check('escape goes back wherever there is a way back, and does nothing elsewhere', () => {
  const { buttons } = pointing();
  const back = { kind: 'desk', to: 'shut' } as const satisfies Press;
  buttons.show(cards([{ icon: 'call', title: 'sound', press: { kind: 'sound' } }, { icon: 'back', title: 'back', press: back }]).flatMap((widget) => ('press' in widget ? [widget] : [])), 2);
  assert.deepEqual([buttons.forKey('Escape'), buttons.forKey('1'), buttons.forKey('3'), buttons.forKey('a')], [back, { kind: 'sound' }, null, null]);
  buttons.show(list(['bite', '']), 2);
  assert.equal(buttons.forKey('Escape'), null);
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
