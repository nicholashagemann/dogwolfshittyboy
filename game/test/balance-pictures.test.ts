import assert from 'node:assert/strict';
import { inflateSync } from 'node:zlib';
import type { History } from '../balance/history.ts';
import { pageOf } from '../balance/page.ts';
import { results } from '../balance/results.ts';
import { SECRET_IDS } from '../src/rules/secrets.ts';
import { area, AREA_IDS, STARTERS } from '../src/rules/species.ts';
import { check } from './arena.ts';

const NOW: History = { changes: [], unsaved: false, isOld: () => false };
const page = pageOf(results, NOW);
const EVERYONE = [...STARTERS, ...AREA_IDS.map(area).flatMap(({ prey, boss }) => prey.concat(boss))];
const ANIMALS = EVERYONE.map((id) => `animal-${id}`);
const CROSSES = SECRET_IDS.map((id) => `cross-${id}`);
const FARM = STARTERS.map((id) => `starter-${id}`);

// The one picture in the row of this name, before the name itself.
const IMAGE = /<img alt="" width="(\d+)" height="(\d+)" src="data:image\/png;base64,([\w+/=]+)">/g;
type Shown = { readonly w: number; readonly h: number; readonly data: string };
const shownIn = (html: string, name: string): Shown => {
  const [found, ...more] = html.matchAll(IMAGE);
  const [, w, h, data] = found ?? [];
  assert.ok(data !== undefined && more.length === 0, `not one picture for ${name}`);
  return { w: Number(w), h: Number(h), data };
};
const shownFor = (id: string, html = page): Shown => {
  const [, head] = new RegExp(`<tbody id="${id}"[^>]*><tr><th scope="row"[^>]*>(.*?)</th>`, 's').exec(html) ?? [];
  assert.ok(head !== undefined, `no row for ${id}`);
  return shownIn(head, id);
};
// How solid each dot is, row by row, read back out of the PNG file.
const solidIn = ({ w, h, data }: Shown): number[][] => {
  const file = Buffer.from(data, 'base64');
  assert.equal(file.toString('latin1', 1, 4), 'PNG');
  assert.deepEqual([file.readUInt32BE(16), file.readUInt32BE(20)], [w, h]); // shown dot for dot
  const at = file.indexOf('IDAT');
  const rows = inflateSync(file.subarray(at + 4, at + 4 + file.readUInt32BE(at - 4)));
  assert.equal(rows.length, (w * 4 + 1) * h);
  return Array.from({ length: h }, (_, y) => Array.from({ length: w }, (_unused, x) => rows[y * (w * 4 + 1) + x * 4 + 4] ?? 0));
};

check('every animal and every special cross has its picture beside its name, wherever it has a row', () => {
  for (const id of [...ANIMALS, ...CROSSES, ...FARM]) {
    const solid = solidIn(shownFor(id)).flat();
    const ink = solid.filter((value) => value > 0).length;
    assert.ok(ink > 300 && ink < solid.length * 0.9, `${id}: ${ink} of ${solid.length} dots`); // something is there, and what is around it is see-through
  }
  for (const id of STARTERS) assert.equal(shownFor(`starter-${id}`).data, shownFor(`animal-${id}`).data, id);
});
check('no two of them have the same picture', () => {
  const owners = new Map<string, string>();
  for (const id of [...ANIMALS, ...CROSSES]) {
    const { data } = shownFor(id);
    assert.equal(owners.get(data), undefined, `${id} looks like ${owners.get(data) ?? ''}`);
    owners.set(data, id);
  }
});
const PHONE = 130; // how wide the column of names is on a phone, without its edges
const isEmpty = (line: readonly (number | undefined)[]): boolean => line.every((value) => value === 0);
check('they all stand on the same ground, fit beside a name, and nothing around them is wasted', () => {
  for (const id of [...ANIMALS, ...CROSSES]) {
    const rows = solidIn(shownFor(id));
    assert.ok(!isEmpty(rows.slice(-3).flat()), `${id} floats`);
    assert.ok(![rows[0] ?? [], rows.map((row) => row[0]), rows.map((row) => row.at(-1))].some(isEmpty), `${id} has an empty edge`);
    assert.ok((rows[0]?.length ?? 0) <= PHONE && rows.length <= PHONE, `${id} is ${rows[0]?.length ?? 0} by ${rows.length}`);
  }
});
check('an animal or a cross that needs a look has its picture there too', () => {
  const [animal, cross] = [EVERYONE[0], SECRET_IDS[0]];
  assert.ok(animal !== undefined && cross !== undefined);
  const rate = { percent: 97, plusMinus: 1, lives: 480 };
  const BLANK = { date: '2026-12-22', commit: 'abc1234', note: '' };
  const LINE = { health: 6, attack: 5, defense: 4, speed: 3, dodge: 1, senses: 1 };
  const html = pageOf({ ...results, animals: { strong: { ...BLANK, rows: [{ id: animal, ...rate }] } }, crosses: { strong: { ...BLANK, rows: [{ id: cross, stats: LINE, ...rate }] } }, trial: undefined }, NOW);
  const items = [.../<section class="look".*?<\/section>/s.exec(html)?.[0].matchAll(/<li>.*?<\/li>/gs) ?? []].map(([item]) => item);
  for (const id of [`animal-${animal}`, `cross-${cross}`]) assert.equal(shownIn(items.find((item) => item.includes(`href="#${id}"`)) ?? '', id).data, shownFor(id, html).data);
});
// Everything in the page that could fetch something: only places in the page itself, and pictures that are already in it.
check('no picture and no link leads out of the page', () => {
  const addresses = [...page.matchAll(/\s(?:src|srcset|href|poster|data|action)\s*=\s*["']?([^"'>]*)/g), ...page.matchAll(/url\(\s*["']?([^"')]*)/g)].map(([, address = '']) => address);
  assert.ok(addresses.length > ANIMALS.length + CROSSES.length);
  for (const address of addresses) assert.match(address, /^(?:#[\w-]+|data:image\/png;base64,[\w+/=]+)$/);
});
