import type { Gene } from './beast.js';
export const LICK: { readonly width: number; readonly height: number; readonly frames: number; readonly lands: readonly number[] };
export function lick(gene: Gene): (context: CanvasRenderingContext2D, frame: number) => void;
