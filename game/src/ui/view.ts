import { hash, WORLD } from '../places/plot.ts';
import { airOf, paintPlace } from '../places/places.ts';
import type { Air, PlaceId } from '../places/places.ts';
import { Brush, makeCanvas } from './brush.ts';
import { FIELD, leftEdge } from './camera.ts';

// The window onto the world. It has a canvas of its own under the controls, so it can pull back without shrinking them.
const PAINTED = new Map<PlaceId, HTMLCanvasElement>();
const backdrop = (id: PlaceId): HTMLCanvasElement => {
  const known = PAINTED.get(id);
  if (known !== undefined) return known;
  const canvas = makeCanvas(WORLD.w, WORLD.h);
  canvas.getContext('2d')?.putImageData(new ImageData(paintPlace(id).pixels, WORLD.w, WORLD.h), 0, 0);
  PAINTED.set(id, canvas);
  return canvas;
};

const wrap = (value: number, size: number): number => ((value % size) + size) % size;
const paintAir = (brush: Brush, { colours, count, fall, drift, size }: Air, tick: number, layer: number): void => {
  for (let i = layer; i < count; i += 2) {
    const speed = 0.7 + hash(i, 3) * 0.6;
    const x = WORLD.left + wrap(hash(i) * WORLD.w + drift * speed * tick + Math.sin(tick * 0.07 + i) * 3, WORLD.w);
    const y = wrap(hash(i, 7) * WORLD.h + fall * speed * tick, WORLD.h);
    brush.rect(x, y, size, Math.max(size, Math.abs(fall)), colours[i % colours.length] ?? '');
  }
};

export type View = { readonly place: PlaceId; readonly zoom: number; readonly tick: number; readonly jolt: readonly [number, number]; readonly calm: boolean };
export class Window {
  private readonly brush: Brush;
  private readonly canvas: HTMLCanvasElement;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.brush = new Brush(canvas);
  }

  paint({ place, zoom, tick, jolt: [jx, jy], calm }: View, inside: (brush: Brush) => void): void {
    const [w, h] = [Math.ceil(FIELD.w * zoom), Math.ceil(FIELD.h * zoom)];
    if (this.canvas.width !== w || this.canvas.height !== h) {
      this.canvas.width = w;
      this.canvas.height = h;
      this.canvas.style.width = `${(w / (FIELD.w * zoom)) * 100}%`;
      this.canvas.style.height = `${(h / (FIELD.h * zoom)) * 100}%`;
    }
    const { context } = this.brush;
    const air = calm ? null : airOf(place);
    context.save();
    context.imageSmoothingEnabled = false;
    context.drawImage(backdrop(place), jx + WORLD.left - Math.floor(leftEdge(zoom)), jy - Math.floor(WORLD.floor - FIELD.floor * zoom));
    context.translate(jx - Math.floor(leftEdge(zoom)), jy - Math.floor(WORLD.floor - FIELD.floor * zoom));
    if (air !== null) paintAir(this.brush, air, tick, 0);
    inside(this.brush);
    if (air !== null) paintAir(this.brush, air, tick, 1);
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
