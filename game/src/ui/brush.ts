import type { MoveId } from '../rules/moves.ts';

// Pixel drawing for the world, and the measures and colours everything shares.
export const STAGE = { w: 480, h: 270, menu: 217 } as const;
export const INK = '#1a1430';
export const CREAM = '#f3e6cb';
export const GOLD = '#ffd268';

export type Tint = readonly [string, string, string]; // dark, full, bright
export const TINTS: Readonly<Record<MoveId, Tint>> = {
  bite: ['#7a2b22', '#d8622f', '#ffb45a'], leg: ['#5c1631', '#c22f4a', '#ff8f86'], body: ['#6d4a12', '#e0a92e', '#ffe98a'],
  call: ['#3a2566', '#8052c4', '#d2aaff'], special: ['#1d4a3a', '#2f9568', '#a5ecb4'], guard: ['#1c3d63', '#3a86b8', '#a5e3f0'],
};

export class Brush {
  readonly context: CanvasRenderingContext2D;

  constructor(canvas: HTMLCanvasElement) {
    const context = canvas.getContext('2d');
    if (context === null) throw new Error('this browser cannot draw');
    context.imageSmoothingEnabled = false;
    this.context = context;
  }

  rect(x: number, y: number, w: number, h: number, colour: string): void {
    this.context.fillStyle = colour;
    this.context.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }
}

export const makeCanvas = (w: number, h: number): HTMLCanvasElement => {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  return canvas;
};
