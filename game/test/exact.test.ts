import assert from 'node:assert/strict';
import { RULES } from '../src/rules/balance.ts';
import { mutation, MUTATION_IDS } from '../src/rules/moves.ts';
import { secret, SECRET_IDS } from '../src/rules/secrets.ts';
import { area, AREA_IDS, species, STARTERS, STATS } from '../src/rules/species.ts';
import { DOT } from '../src/ui/dots.ts';
import { roleFor, wideIn } from '../src/ui/glyphs.ts';
import { linesIn } from '../src/ui/pen.ts';
import { check } from './arena.ts';

// ---------- a text that changes a stat says by how much ----------
const signed = (by: number): string => (by > 0 ? `+${by}` : String(by));
const statsIn = (text: string): string[] => [...text.matchAll(/[+-][\d.]+ (?:health|attack|defense|speed|dodge|senses)\b/g)].map(([found]) => found);
const changes = (by: Readonly<Partial<Record<(typeof STATS)[number], number>>> = {}): string[] => STATS.flatMap((stat) => (by[stat] === undefined ? [] : [`${signed(by[stat])} ${stat}`]));
check('every mutation names each stat it changes with the exact number, and no other', () => {
  for (const id of MUTATION_IDS) assert.deepEqual(statsIn(mutation(id).text).toSorted(), changes(mutation(id).stats).toSorted(), id);
  assert.ok(mutation('third').text.includes(`+${Math.round(RULES.insight * 100)}% critical`));
});
check('an ability that lifts your own stats says by how much', () => {
  const { special } = species('gorilla');
  assert.ok(special.kind === 'move');
  assert.deepEqual(statsIn(special.text), changes(special.move.lift));
});
check('no text says more or less of a stat without a number', () => {
  const animals = [...STARTERS, ...AREA_IDS.flatMap((id) => area(id).prey), ...AREA_IDS.map((id) => area(id).boss)];
  const texts = [...MUTATION_IDS.map((id) => mutation(id).text), ...animals.map((id) => species(id).special.text), ...SECRET_IDS.map((id) => secret(id).text)];
  for (const text of texts) assert.doesNotMatch(text, /\b(?:more|less|higher|lower) (?:health|attack|defense|speed|dodge|senses)\b(?! than)/, text);
});
const width = (words: string): number => wideIn(roleFor(0.79), words) * DOT;
check('the text of a mutation fits its button in two lines at full size', () => {
  for (const id of MUTATION_IDS) for (const line of linesIn(mutation(id).text, 78, width)) assert.ok(width(line) <= 78, `${id}: ${line} is ${width(line)} wide`);
});
