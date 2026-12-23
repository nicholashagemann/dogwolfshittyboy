import { DOT, pictureOf, sizeOf } from './dots.ts';
import { capOf, fitting, roleFor, wideIn, write } from './glyphs.ts';
import { isDrawn, SHAPES } from './icons.ts';
import type { Icon, Shape } from './icons.ts';
import type { Spare } from './camera.ts';

// Draws the controls, in dots of half a step: letters, boxes and pictures. Places are given on the 480x270 stage. Only the icons that wait for a drawing of their own are still smooth.
type TextStyle = { readonly size?: number; readonly align?: 'left' | 'middle' | 'right'; readonly edge?: string; readonly room?: number; readonly raw?: boolean }; // room: a smaller size is taken to fit this
const snap = (value: number): number => Math.round(value / DOT) * DOT;
type Box = readonly [number, number, number, number];
// A round corner in steps: how far each row of dots starts from the side.
const stepsOf = ([, , , h]: Box, round: number): number[] => Array.from({ length: Math.round(h / DOT) }, (_, k) => {
  const [r, rows] = [round / DOT, Math.round(h / DOT)];
  const d = Math.max(r - k - 0.5, k + 0.5 - (rows - r), 0);
  return d === 0 ? 0 : Math.round(r - Math.sqrt(Math.max(0, r * r - d * d))) * DOT;
});
const snapped = ([x, y, w, h]: Box): Box => [snap(x), snap(y), snap(Math.max(0, w)), snap(h)];
// Everything starts with a capital, except the name of the game. `raw` is for letters drawn one by one.
const TITLE = 'dogwolfshittyboy';
export const spoken = (words: string): string => (words === TITLE ? words : words.replace(/^[^a-zA-Z0-9]*[a-z]/, (start) => start.toUpperCase()));
// The same for a screen reader, which makes nothing of question marks.
export const aloud = (words: string): string => words.replaceAll(' + ???', ' and an unknown animal').replaceAll('???', 'not known yet');
export const CAPTION = 348; // how wide a line at the bottom of the screen can be
// Breaks words into as many lines as they need, as even as they can be.
export const linesIn = (words: string, room: number, width: (words: string) => number): string[] => {
  const each = words.split(' ');
  if (width(words) <= room || each.length === 1) return [words];
  const breaks = each.slice(1).map((_, i) => [each.slice(0, i + 1).join(' '), each.slice(i + 1).join(' ')] as const);
  const [best] = breaks.toSorted((a, b) => Math.max(...a.map(width)) - Math.max(...b.map(width)));
  return best === undefined ? [words] : [...best];
};
const MIDDLE = 3.5; // from `y` to the middle of the capitals, at size 1
const PATHS = new Map<Shape, Path2D>();
const pathOf = (name: Shape): Path2D => {
  const path = PATHS.get(name) ?? new Path2D(SHAPES[name]);
  PATHS.set(name, path);
  return path;
};

const part = (steps: number, whole: number): string => `${(steps / whole) * 100}%`;
export class Pen {
  readonly context: CanvasRenderingContext2D;
  private readonly canvas: HTMLCanvasElement;
  private spare: Spare = { x: 0, y: 0 };
  private readonly w: number;
  private readonly h: number;

  constructor(canvas: HTMLCanvasElement, w: number, h: number) {
    const context = canvas.getContext('2d');
    if (context === null) throw new Error('this browser cannot draw');
    this.canvas = canvas;
    this.context = context;
    this.w = w;
    this.h = h;
  }

  // How many real pixels each step gets.
  fit(dots: number, { x, y }: Spare = { x: 0, y: 0 }): void {
    const [w, h] = [Math.round(this.w * dots), Math.round(this.h * dots)];
    const [left, top] = [Math.round(x * dots), Math.round(y * dots)];
    [this.canvas.width, this.canvas.height] = [w + left * 2, h + top * 2];
    this.spare = { x, y };
    this.context.setTransform(w / this.w, 0, 0, h / this.h, left, top);
  }

  // The same, and the canvas reaches past the stage on every side, to the edges of the window.
  cover(dots: number, spare: Spare): void {
    this.fit(dots, spare);
    Object.assign(this.canvas.style, { left: part(-spare.x, this.w), top: part(-spare.y, this.h), width: part(this.w + spare.x * 2, this.w), height: part(this.h + spare.y * 2, this.h) });
  }

  clear(): void {
    this.context.clearRect(-this.spare.x, -this.spare.y, this.w + this.spare.x * 2, this.h + this.spare.y * 2);
  }

  // From one side of the window to the other: all of it, or only a strip along its top.
  flood(colour: string, high = this.h + this.spare.y * 2): void {
    this.rect(-this.spare.x, -this.spare.y, this.w + this.spare.x * 2, high, colour);
  }

  // The strip hangs from the top of the window, not of the stage.
  atTop(does: () => void): void {
    this.context.save();
    this.context.translate(0, -this.spare.y);
    does();
    this.context.restore();
  }

  rect(x: number, y: number, w: number, h: number, colour: string): void {
    this.context.fillStyle = colour;
    this.context.fillRect(x, y, w, h);
  }

  // A box with round corners.
  slab(box: Box, colour: string, round: number): void {
    const { context } = this;
    context.fillStyle = colour;
    context.beginPath();
    this.trace(box, round);
    context.fill();
  }

  // Goes around a stepped box as one line, so no seams show between its rows.
  private trace(box: Box, round: number): void {
    const { context } = this;
    const [x, y, w, h] = snapped(box);
    const steps = stepsOf([x, y, w, h], Math.min(round, w / 2, h / 2));
    context.moveTo(x + (steps[0] ?? 0), y); // each box is a line of its own, or a ring would have a seam from one to the other
    for (const [k, inset] of steps.entries()) for (const at of [y + k * DOT, y + (k + 1) * DOT]) context.lineTo(x + inset, at);
    for (const [k, inset] of [...steps.entries()].toReversed()) for (const at of [y + (k + 1) * DOT, y + k * DOT]) context.lineTo(x + w - inset, at);
    context.closePath();
  }

  // The outline of such a box, drawn inside it.
  ring([x, y, w, h]: Box, colour: string, round: number, thick: number): void {
    const { context } = this;
    context.fillStyle = colour;
    context.beginPath();
    this.trace([x, y, w, h], round);
    this.trace([x + thick, y + thick, w - thick * 2, h - thick * 2], Math.max(0, round - thick));
    context.fill('evenodd');
  }

  // The point under a flag.
  tip(x: number, y: number, size: number, colour: string): void {
    for (let k = 0; k < size / DOT; k++) this.rect(snap(x) - size + k * DOT, snap(y) + k * DOT, (size - k * DOT) * 2, DOT, colour);
  }

  // Nothing drawn by `does` shows outside this box with round corners.
  inside(box: Box, round: number, does: () => void): void {
    const { context } = this;
    context.save();
    context.beginPath();
    this.trace(box, round);
    context.clip();
    does();
    context.restore();
  }

  // Pixel art, kept sharp.
  picture(image: HTMLCanvasElement, [x, y, w, h]: readonly [number, number, number, number]): void {
    this.context.imageSmoothingEnabled = false;
    this.context.drawImage(image, x, y, w, h);
  }

  // A picture in the game's own dots, never stretched.
  dots(image: HTMLCanvasElement, x: number, y: number): void {
    this.picture(image, [snap(x), snap(y), image.width * DOT, image.height * DOT]);
  }

  icon(name: Icon, x: number, y: number, colour: string, size = 13): void {
    if (isDrawn(name)) { // in the middle of where the icon would be
      const [w, h] = sizeOf(name);
      this.dots(pictureOf(name), x + (size - w * DOT) / 2, y + (size - h * DOT) / 2);
      return;
    }
    const { context } = this;
    context.save();
    context.translate(x, y);
    context.scale(size / 256, size / 256);
    context.fillStyle = colour;
    context.fill(pathOf(name));
    context.restore();
  }

  width(words: string, { size = 1, raw = false }: TextStyle = {}): number {
    return wideIn(roleFor(size), raw ? words : spoken(words)) * DOT;
  }

  // A player's name can be too long even in the smallest letters: the end goes.
  short(words: string, room: number): string {
    let kept = words;
    while (kept.length > 1 && this.width(kept, { size: 0.5 }) > room) kept = kept.slice(0, -1);
    return kept.trimEnd();
  }

  text(words: string, x: number, y: number, colour: string, { size = 1, align = 'left', edge, room = Infinity, raw = false }: TextStyle = {}): void {
    const said = raw ? words : spoken(words);
    const role = fitting(roleFor(size), said, room / DOT);
    const { image, left, base } = write(role, said, colour, edge);
    const [wide, cap] = [wideIn(role, said) * DOT, capOf(role) * DOT];
    const from = { left: 0, middle: wide / 2, right: wide }[align];
    this.dots(image, x - from - left * DOT, y + MIDDLE * size + cap / 2 - base * DOT); // `y` is a little above the capitals, and they stay in the middle of the line whatever their size
  }
}
