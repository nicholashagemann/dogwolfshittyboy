import type { Gene } from './beast.js';
export const FEAST: { readonly width: number; readonly height: number; readonly frames: number };
export function feast(eater: Gene, eaten: Gene): (context: CanvasRenderingContext2D, frame: number) => readonly [number, number] | null; // where the DNA is: its middle and its top
export function remains(eaten: Gene): Uint8ClampedArray<ArrayBuffer>;
