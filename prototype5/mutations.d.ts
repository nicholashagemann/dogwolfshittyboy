import type { Gene } from './beast.js';
export const MUTANTS: Readonly<Record<string, unknown>>;
export function mutate(gene: Gene, ids: readonly string[]): Gene;
