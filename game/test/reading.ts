import assert from 'node:assert/strict';
import type { History } from '../balance/history.ts';
import { area, AREA_IDS, STARTERS } from '../src/rules/species.ts';

// Reads the balance page the way a person does: as words, not as markup.
export const NOW: History = { changes: [{ commit: 'abc1234', when: '2026-12-22 14:14', title: 'A <b>batch</b>' }], unsaved: false, isOld: () => false };
export const EVERYONE = [...STARTERS, ...AREA_IDS.map(area).flatMap(({ prey, boss }) => prey.concat(boss))];
export const plain = (html: string): string => html.replaceAll(/<[^>]+>/g, '|').replaceAll(/\s*\|[\s|]*/g, '|').replaceAll('&#39;', "'").replaceAll('&lt;', '<').replaceAll('&gt;', '>');
// One row of a table, as its cells of text.
export const rowIn = (html: string, id: string): string => {
  const [, found] = new RegExp(`<tbody id="${id}"[^>]*>(.*?)</tbody>`, 's').exec(html) ?? [];
  assert.ok(found !== undefined, `no row for ${id}`);
  return plain(found);
};
export const partOf = (html: string, id: string): string => plain(html.split('<details class="block"').find((each) => each.startsWith(` id="${id}"`)) ?? '');
export const look = (html: string): string => /<section class="look".*?<\/section>/s.exec(html)?.[0] ?? '';
export const has = (row: string, ...parts: readonly (string | number)[]): void => { for (const part of parts) assert.ok(row.toLowerCase().includes(String(part).toLowerCase()), `"${part}" is missing in ${row}`); };
export const tidy = (value: number): string => String(Math.round(value * 10) / 10);
export const LINE = { health: 6, attack: 5, defense: 4, speed: 3, dodge: 1.5, senses: 1 };
