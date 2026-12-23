import { STAGE } from './brush.ts';
import type { Touch } from './pill.ts';
import { spread } from './touch.ts';
import type { Box } from './touch.ts';
import type { Press, Widget } from './widgets.ts';

// Real buttons sit over the canvas, so the keyboard and screen readers work. They are only rebuilt when they move, so the pointer and the keyboard keep their place.
export type Button = Extract<Widget, { press: Press | null }>;
type Hands = { readonly press: (what: Press) => void; readonly over: (button: Button | null) => void; readonly stir: () => void }; // stir: it looks different now
const FINGER = 44;
const ARROWS: ReadonlyMap<string, string> = new Map([['ArrowLeft', '<'], ['ArrowRight', '>']]);
export const place = (element: HTMLElement, [x, y, w, h]: Box): void => {
  element.style.cssText = `left:${x / 4.8}%;top:${y / 2.7}%;width:${w / 4.8}%;height:${h / 2.7}%`;
};
const spare = (whole: number, scale: number, used: number): number => Math.max(0, (whole / scale - used) / 2);

const titleOf = ({ label, hint }: Button): string => [label, hint].filter((words) => words !== '').join(', ');
const nameOf = (button: Button): string => ('title' in button ? button.title : button.label);
const describe = (button: HTMLButtonElement, widget: Button | undefined): void => {
  if (widget === undefined) return;
  const says = { 'aria-label': titleOf(widget), 'aria-disabled': String(widget.press === null), 'aria-pressed': String(widget.on) };
  for (const [name, value] of Object.entries(says)) if (button.getAttribute(name) !== value) button.setAttribute(name, value);
};

const isBeginning = ({ press }: Button): boolean => press?.kind === 'unite' || (press?.kind === 'act' && press.action.do === 'born'); // the lab has no cards: there, 1 begins

export class Buttons {
  private key = '';
  private now: readonly Button[] = [];
  private made: readonly HTMLButtonElement[] = [];
  private on = -1; // the one under the pointer or the keyboard
  private held = false; // and whether it is being pressed
  private readonly stage: HTMLElement;
  private readonly hands: Hands;

  constructor(stage: HTMLElement, hands: Hands) {
    this.stage = stage;
    this.hands = hands;
  }

  // 1 is the first card, Escape is whichever card goes back or whatever closes the page, and the arrow keys are the arrows.
  forKey(key: string): Press | null {
    const arrow = ARROWS.get(key);
    if (arrow !== undefined) return this.now.find((widget) => widget.kind === 'chip' && widget.title === arrow)?.press ?? null;
    return this.forCard(key);
  }

  private forCard(key: string): Press | null {
    const cards = this.now.filter((widget) => widget.kind === 'card');
    if (key === 'Escape') return (cards.find(({ title }) => title === 'back') ?? this.now.find(({ label }) => label === 'close'))?.press ?? null;
    const numbered: readonly Button[] = cards.length > 0 ? cards : this.now.filter(isBeginning);
    return numbered[Number(key) - 1]?.press ?? null;
  }

  show(next: readonly Button[], scale: number): void {
    const was = this.now[this.on];
    this.now = next;
    const key = JSON.stringify([scale, innerWidth, innerHeight, next.map(({ box }) => box)]);
    if (key !== this.key) this.build(next, scale);
    this.key = key;
    for (const [i, button] of this.made.entries()) describe(button, next[i]);
    this.follow(was, next[this.on]);
  }

  // What is said about a button goes when the button does, and keeps up with it when it changes.
  private follow(was: Button | undefined, now: Button | undefined): void {
    if (was === undefined || now === undefined || titleOf(was) === titleOf(now)) return;
    this.point(nameOf(was) === nameOf(now) ? this.on : -1);
  }

  private point(i: number, held = false): void {
    const stirred = i !== this.on || held !== this.held;
    Object.assign(this, { on: i, held });
    this.hands.over(this.now[i] ?? null);
    if (stirred) this.hands.stir();
  }

  touch(widget: Widget): Touch {
    const here = this.now[this.on];
    if (here === undefined || !('box' in widget) || widget.box.join() !== here.box.join()) return 'none';
    return this.held ? 'down' : 'over';
  }

  private build(next: readonly Button[], scale: number): void {
    const focused = this.made.find((button) => button === document.activeElement)?.getAttribute('aria-label') ?? null;
    for (const old of this.made) old.remove();
    if (this.on >= 0) this.point(-1); // a button that is taken away never says that the pointer left it
    const [x, y] = [spare(innerWidth, scale, STAGE.w), spare(innerHeight, scale, STAGE.h)];
    const areas = spread(next.map(({ box }) => box), Math.ceil(FINGER / scale), [-x, -y, STAGE.w + x * 2, STAGE.h + y * 2]);
    this.made = next.map(({ box }, i) => this.make(i, areas[i] ?? box));
    this.stage.append(...this.made);
    if (focused !== null) this.made[next.findIndex((widget) => titleOf(widget) === focused)]?.focus();
  }

  private make(i: number, area: Box): HTMLButtonElement {
    const button = document.createElement('button');
    button.tabIndex = 0; // Safari's Tab key passes over buttons that do not say so
    place(button, area);
    button.addEventListener('click', () => {
      const does = this.now[i]?.press;
      if (does === undefined || does === null) return;
      Object.assign(this, { on: -1, held: false });
      this.hands.press(does);
    });
    const over = (): void => { this.point(i, this.held && this.on === i); };
    button.addEventListener('focus', over);
    button.addEventListener('pointermove', over); // not when a button merely turns up under a pointer that lies still
    button.addEventListener('pointerdown', () => { this.point(i, true); });
    for (const name of ['pointerup', 'pointercancel']) button.addEventListener(name, () => { this.point(i); });
    for (const name of ['pointerleave', 'blur']) button.addEventListener(name, () => { this.point(-1); });
    return button;
  }
}
