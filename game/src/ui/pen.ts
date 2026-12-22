import { SHAPES } from './icons.ts';
import type { Icon } from './icons.ts';

// Draws the controls: smooth letters, icons and boxes, as sharp as the screen can show them. Places are still given on the 480x270 stage.
// Plain for nearly everything, bold for numbers that land, angry for rage.
const FACES = { plain: '400', bold: '600', angry: 'italic 800' } as const;
type Face = keyof typeof FACES;
export const FONTS = Object.values(FACES).map((face) => `${face} 10px rubik`);
type TextStyle = { readonly size?: number; readonly align?: 'left' | 'middle' | 'right'; readonly edge?: string; readonly room?: number; readonly face?: Face; readonly raw?: boolean }; // room: it shrinks to fit this
const ALIGN = { left: 'left', middle: 'center', right: 'right' } as const;
const LETTER = 8.2; // at size 1 a capital is nearly 6 high, and `y` is half a step above it
const HALF = LETTER * 0.35; // half a capital
const FACE = 'rubik, system-ui, sans-serif';
// Everything starts with a capital, except the name of the game. `raw` is for letters drawn one by one.
const TITLE = 'dogwolfshittyboy';
export const spoken = (words: string): string => (words === TITLE ? words : words.replace(/^[^a-zA-Z0-9]*[a-z]/, (start) => start.toUpperCase()));
// Breaks words into as many lines as they need, as even as they can be.
export const linesIn = (words: string, room: number, width: (words: string) => number): string[] => {
  const each = words.split(' ');
  if (width(words) <= room || each.length === 1) return [words];
  const breaks = each.slice(1).map((_, i) => [each.slice(0, i + 1).join(' '), each.slice(i + 1).join(' ')] as const);
  const [best] = breaks.toSorted((a, b) => Math.max(...a.map(width)) - Math.max(...b.map(width)));
  return best === undefined ? [words] : [...best];
};
const PATHS = new Map<Icon, Path2D>();
const pathOf = (name: Icon): Path2D => {
  const path = PATHS.get(name) ?? new Path2D(SHAPES[name]);
  PATHS.set(name, path);
  return path;
};

export class Pen {
  readonly context: CanvasRenderingContext2D;
  private readonly canvas: HTMLCanvasElement;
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

  // How many real pixels each step of the stage gets.
  fit(dots: number): void {
    this.canvas.width = Math.round(this.w * dots);
    this.canvas.height = Math.round(this.h * dots);
    this.context.setTransform(this.canvas.width / this.w, 0, 0, this.canvas.height / this.h, 0, 0);
  }

  clear(): void {
    this.context.clearRect(0, 0, this.w, this.h);
  }

  rect(x: number, y: number, w: number, h: number, colour: string): void {
    this.context.fillStyle = colour;
    this.context.fillRect(x, y, w, h);
  }

  // A box with round corners.
  slab([x, y, w, h]: readonly [number, number, number, number], colour: string, round: number): void {
    const { context } = this;
    context.fillStyle = colour;
    context.beginPath();
    context.roundRect(x, y, Math.max(0, w), h, Math.min(round, Math.max(0, w) / 2, h / 2));
    context.fill();
  }

  // The outline of such a box.
  ring([x, y, w, h]: readonly [number, number, number, number], colour: string, round: number, thick: number): void {
    const { context } = this;
    Object.assign(context, { strokeStyle: colour, lineWidth: thick });
    context.beginPath();
    context.roundRect(x, y, w, h, round);
    context.stroke();
  }

  // The point under a flag.
  tip(x: number, y: number, size: number, colour: string): void {
    const { context } = this;
    context.fillStyle = colour;
    context.beginPath();
    context.moveTo(x - size, y);
    context.lineTo(x + size, y);
    context.lineTo(x, y + size);
    context.fill();
  }

  // Nothing drawn by `does` shows outside this box with round corners.
  inside([x, y, w, h]: readonly [number, number, number, number], round: number, does: () => void): void {
    const { context } = this;
    context.save();
    context.beginPath();
    context.roundRect(x, y, w, h, round);
    context.clip();
    does();
    context.restore();
  }

  // Pixel art, kept sharp.
  picture(image: HTMLCanvasElement, [x, y, w, h]: readonly [number, number, number, number]): void {
    this.context.imageSmoothingEnabled = false;
    this.context.drawImage(image, x, y, w, h);
  }

  icon(name: Icon, x: number, y: number, colour: string, size = 13): void {
    const { context } = this;
    context.save();
    context.translate(x, y);
    context.scale(size / 256, size / 256);
    context.fillStyle = colour;
    context.fill(pathOf(name));
    context.restore();
  }

  width(words: string, { size = 1, face = 'plain', raw = false }: TextStyle = {}): number {
    this.context.font = `${FACES[face]} ${LETTER * size}px ${FACE}`;
    return this.context.measureText(raw ? words : spoken(words)).width;
  }

  text(words: string, x: number, y: number, colour: string, { size = 1, align = 'left', edge, room = Infinity, face = 'plain', raw = false }: TextStyle = {}): void {
    const { context } = this;
    const fits = size * Math.min(1, room / Math.max(1, this.width(words, { size, face, raw })));
    const said = raw ? words : spoken(words);
    context.font = `${FACES[face]} ${LETTER * fits}px ${FACE}`;
    context.textAlign = ALIGN[align];
    const base = y + 3.5 * size + HALF * fits;
    if (edge !== undefined) {
      Object.assign(context, { strokeStyle: edge, lineWidth: 2 + size * 0.6, lineJoin: 'round' });
      context.strokeText(said, x, base);
    }
    context.fillStyle = colour;
    context.fillText(said, x, base);
  }
}
