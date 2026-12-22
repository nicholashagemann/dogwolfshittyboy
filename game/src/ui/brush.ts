import type { Icon } from './icons.ts';

// Pixel drawing for the world, and the measures and colours everything shares.
export const STAGE = { w: 480, h: 270, floor: 214, panel: 104 } as const;
export const INK = '#1a1430';
export const CREAM = '#f3e6cb';
export const GOLD = '#ffd268';

export type Tint = readonly [string, string, string]; // dark, full, bright
export const TINTS: Readonly<Record<Icon, Tint>> = {
  bite: ['#7a2b22', '#d8622f', '#ffb45a'], leg: ['#5c1631', '#c22f4a', '#ff8f86'], body: ['#6d4a12', '#e0a92e', '#ffe98a'],
  call: ['#3a2566', '#8052c4', '#d2aaff'], special: ['#1d4a3a', '#2f9568', '#a5ecb4'], guard: ['#1c3d63', '#3a86b8', '#a5e3f0'],
  paw: ['#4d3a1c', '#97743a', '#e8cf8e'], sound: ['#3a2566', '#8052c4', '#d2aaff'], soundoff: ['#3a2b56', '#5a4875', '#b9a6c9'], music: ['#3a2566', '#8052c4', '#d2aaff'], musicoff: ['#3a2b56', '#5a4875', '#b9a6c9'], helix: ['#1d4a3a', '#2f9568', '#a5ecb4'],
  eye: ['#3a2566', '#8052c4', '#d2aaff'], lock: ['#3a2b56', '#5a4875', '#b9a6c9'], play: ['#1d4a3a', '#2f9568', '#a5ecb4'], back: ['#3a2b56', '#5a4875', '#b9a6c9'], skip: ['#3a2b56', '#5a4875', '#b9a6c9'],
  pencil: ['#33415c', '#5b7394', '#c8d8ee'], bin: ['#5c1631', '#c22f4a', '#ff8f86'],
  bone: ['#6b5a48', '#b39a7c', '#f3e6cb'], skull: ['#6b5a48', '#b39a7c', '#f3e6cb'], again: ['#1d4a3a', '#2f9568', '#a5ecb4'], trophy: ['#6d4a12', '#e0a92e', '#ffe98a'], compare: ['#3a2b56', '#5a4875', '#b9a6c9'], gear: ['#3a2b56', '#5a4875', '#b9a6c9'],
  woods: ['#1d4a3a', '#2f7d58', '#a5ecb4'], mountains: ['#33415c', '#5b7394', '#c8d8ee'], jungle: ['#2f5a1c', '#5b9a34', '#c6ee9a'], savanna: ['#7a4a12', '#d88a2b', '#ffd98a'], tundra: ['#1c3d63', '#4d92c4', '#d3f0ff'], delta: ['#134a55', '#22899a', '#a5e8ee'],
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
