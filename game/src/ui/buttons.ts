import { STAGE } from './brush.ts';
import { spread } from './touch.ts';
import type { Box } from './touch.ts';
import type { Press, Widget } from './widgets.ts';

// Real buttons sit over the canvas, so the keyboard and screen readers work. They are only rebuilt when they move, so the pointer and the keyboard keep their place.
export type Button = Extract<Widget, { press: Press | null }>;
type Hands = { readonly press: (what: Press) => void; readonly over: (button: Button | null) => void };
const FINGER = 44;
export const place = (element: HTMLElement, [x, y, w, h]: Box): void => {
  element.style.cssText = `left:${x / 4.8}%;top:${y / 2.7}%;width:${w / 4.8}%;height:${h / 2.7}%`;
};
const spare = (whole: number, scale: number, used: number): number => Math.max(0, Math.min(40, (whole / scale - used) / 2));

const titleOf = ({ label, hint }: Button): string => [label, hint].filter((words) => words !== '').join(', ');
const describe = (button: HTMLButtonElement, widget: Button | undefined): void => {
  if (widget === undefined) return;
  const says = { 'aria-label': titleOf(widget), 'aria-disabled': String(widget.press === null), 'aria-pressed': String(widget.on) };
  for (const [name, value] of Object.entries(says)) if (button.getAttribute(name) !== value) button.setAttribute(name, value);
};

export class Buttons {
  private key = '';
  private now: readonly Button[] = [];
  private made: readonly HTMLButtonElement[] = [];
  private readonly stage: HTMLElement;
  private readonly hands: Hands;

  constructor(stage: HTMLElement, hands: Hands) {
    this.stage = stage;
    this.hands = hands;
  }

  cardAt(index: number): Press | null {
    return this.now.filter((widget) => widget.kind === 'card')[index]?.press ?? null;
  }

  show(next: readonly Button[], scale: number): void {
    this.now = next;
    const key = JSON.stringify([scale, innerWidth, innerHeight, next.map(({ box }) => box)]);
    if (key !== this.key) this.build(next, scale);
    this.key = key;
    for (const [i, button] of this.made.entries()) describe(button, next[i]);
  }

  private build(next: readonly Button[], scale: number): void {
    const focused = this.made.find((button) => button === document.activeElement)?.getAttribute('aria-label') ?? null;
    for (const old of this.made) old.remove();
    const [x, y] = [spare(innerWidth, scale, STAGE.w), spare(innerHeight, scale, STAGE.h)];
    const areas = spread(next.map(({ box }) => box), Math.ceil(FINGER / scale), [-x, -y, STAGE.w + x * 2, STAGE.h + y * 2]);
    this.made = next.map(({ box }, i) => this.make(i, areas[i] ?? box));
    this.stage.append(...this.made);
    if (focused !== null) this.made[next.findIndex((widget) => titleOf(widget) === focused)]?.focus();
  }

  private make(i: number, area: Box): HTMLButtonElement {
    const button = document.createElement('button');
    place(button, area);
    button.addEventListener('click', () => {
      const does = this.now[i]?.press;
      if (does !== undefined && does !== null) this.hands.press(does);
    });
    for (const name of ['pointerenter', 'focus']) button.addEventListener(name, () => { this.hands.over(this.now[i] ?? null); });
    for (const name of ['pointerleave', 'blur']) button.addEventListener(name, () => { this.hands.over(null); });
    return button;
  }
}
