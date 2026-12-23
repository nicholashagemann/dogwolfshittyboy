import { hash, WORLD } from '../places/plot.ts';
import type { Bounds } from '../places/plot.ts';
import { airOf, paintPlace } from '../places/places.ts';
import type { Air, PlaceId } from '../places/places.ts';
import { Brush, makeCanvas, STAGE } from './brush.ts';
import { painted, seen } from './camera.ts';
import type { Spare } from './camera.ts';

// The window onto the world. It has a canvas of its own under the controls, so it can pull back without shrinking them.
type Painted = { readonly canvas: HTMLCanvasElement; readonly bounds: Bounds };
const PAINTED = new Map<PlaceId, Painted>();
const covers = (one: Bounds, other: Bounds): boolean => one.left <= other.left && one.right >= other.right && one.top <= other.top && one.bottom >= other.bottom;
const backdrop = (id: PlaceId, bounds: Bounds): Painted => {
  const known = PAINTED.get(id);
  if (known !== undefined && covers(known.bounds, bounds)) return known;
  const { pixels, w, h } = paintPlace(id, bounds);
  const canvas = makeCanvas(w, h);
  canvas.getContext('2d')?.putImageData(new ImageData(pixels, w, h), 0, 0);
  const made = { canvas, bounds };
  PAINTED.set(id, made);
  return made;
};

const wrap = (value: number, size: number): number => ((value % size) + size) % size;
type Sky = { readonly bounds: Bounds; readonly tick: number; readonly layer: number };
const paintAir = (brush: Brush, { colours, count, fall, drift, size }: Air, { bounds: { left, right, top, bottom }, tick, layer }: Sky): void => {
  const [w, h] = [right - left, bottom - top];
  for (let i = layer; i < (count * w * h) / (WORLD.w * WORLD.h); i += 2) {
    const speed = 0.7 + hash(i, 3) * 0.6;
    const x = left + wrap(hash(i) * w + drift * speed * tick + Math.sin(tick * 0.07 + i) * 3, w);
    const y = top + wrap(hash(i, 7) * h + fall * speed * tick, h);
    brush.rect(x, y, size, Math.max(size, Math.abs(fall)), colours[i % colours.length] ?? '');
  }
};

export type View = { readonly place: PlaceId; readonly zoom: number; readonly tick: number; readonly jolt: readonly [number, number]; readonly calm: boolean; readonly spare: Spare };
export class Window {
  private readonly brush: Brush;
  private readonly canvas: HTMLCanvasElement;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.brush = new Brush(canvas);
  }

  paint({ place, zoom, tick, jolt: [jx, jy], calm, spare }: View, inside: (brush: Brush) => void): void {
    const [ex, ey] = [Math.ceil(spare.x * zoom), Math.ceil(spare.y * zoom)]; // what shows beside the stage, in whole pixels, so the animals stay where they were
    const [w, h] = [Math.ceil(STAGE.w * zoom) + ex * 2, Math.ceil(STAGE.h * zoom) + ey * 2];
    if (this.canvas.width !== w || this.canvas.height !== h) [this.canvas.width, this.canvas.height] = [w, h];
    const part = (steps: number, whole: number): string => `${(steps / (whole * zoom)) * 100}%`;
    Object.assign(this.canvas.style, { left: part(-ex, STAGE.w), top: part(-ey, STAGE.h), width: part(w, STAGE.w), height: part(h, STAGE.h) });
    const { context } = this.brush;
    const air = calm ? null : airOf(place);
    const { canvas, bounds } = backdrop(place, painted(spare));
    const { left, top } = seen(zoom, { x: 0, y: 0 });
    context.save();
    context.imageSmoothingEnabled = false;
    context.translate(jx + ex - Math.floor(left), jy + ey - Math.floor(top));
    context.drawImage(canvas, bounds.left, bounds.top);
    if (air !== null) paintAir(this.brush, air, { bounds, tick, layer: 0 });
    inside(this.brush);
    if (air !== null) paintAir(this.brush, air, { bounds, tick, layer: 1 });
    context.restore();
  }
}

// Does it before the next picture, once, however often it is asked.
export const inOneFrame = (does: () => void): (() => void) => {
  let due = false;
  return () => {
    if (due) return;
    due = true;
    requestAnimationFrame(() => {
      due = false;
      does();
    });
  };
};
