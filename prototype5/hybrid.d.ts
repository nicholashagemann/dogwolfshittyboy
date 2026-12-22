import type { Gene } from './beast.js';
// How far a hybrid's body coat moves toward its other parent's. Pass it as `mixed`, or leave it out for the body's own coat.
export const MIXED: number;
export function hybrid(parts: { readonly head: string; readonly body: string; readonly legs: string; readonly tail: string }, mixed?: number): Gene | null;
