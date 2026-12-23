import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { AREA_IDS, area, STARTERS } from '../src/rules/species.ts';
import { check } from './arena.ts';

const FOLDER = new URL('../music/finds/', import.meta.url).pathname;
const listed = [...readFileSync(`${FOLDER}finds.json`, 'utf8').matchAll(/"file": "([^"]+)"/g)].map(([, file = '']) => file);
const credits = readFileSync(`${FOLDER}CREDITS.md`, 'utf8').split('\n').filter((line) => line.startsWith('| `'));

check('every candidate on the listening page is there, and nothing lies around unlisted', () => {
  assert.ok(listed.length > 100);
  assert.deepEqual(listed.filter((file) => !existsSync(FOLDER + file)), []);
  assert.deepEqual(readdirSync(FOLDER).filter((file) => file.endsWith('.mp3')).toSorted(), listed.toSorted());
});
check('every candidate says who recorded it, where it is from, and is free to use here', () => {
  assert.deepEqual(listed.filter((file) => !credits.some((line) => line.startsWith(`| \`${file}\` |`))), []);
  for (const line of credits) assert.match(line, /\| (?:CC0(?: 1\.0)?|CC BY [2-4]\.\d|public domain(?: \(US government work\))?) \| https:\/\/\S+ \|$/);
});
check('every animal has voices and cries to choose from', () => {
  const animals = [...STARTERS, ...AREA_IDS.flatMap((id) => area(id).prey.concat(area(id).boss))];
  for (const id of animals) {
    assert.ok(listed.filter((file) => file.startsWith(`voice-${id}-`)).length >= 2, id);
    assert.ok(listed.includes(`cry-${id}-1.mp3`), id);
  }
});
