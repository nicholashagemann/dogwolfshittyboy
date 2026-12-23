import assert from 'node:assert/strict';
import { RULES } from '../src/rules/balance.ts';
import { born, purebred } from '../src/rules/creature.ts';
import { fighter } from '../src/rules/fight.ts';
import type { Fight } from '../src/rules/fight.ts';
import { newGame } from '../src/rules/game.ts';
import { AREA_IDS, area, STARTERS } from '../src/rules/species.ts';
import { corners, dnaOn, paintFight } from '../src/ui/header.ts';
import { middleOf, spotOn } from '../src/ui/blow.ts';
import { FIELD, standFor, toScreen, zoomFor } from '../src/ui/camera.ts';
import { INSIDE } from '../src/ui/effects.ts';
import type { Letter } from '../src/ui/letters.ts';
import { stack } from '../src/ui/stack.ts';
import { WORLD } from '../src/places/plot.ts';
import { at, check, choose, finish, hunting, onMap } from './arena.ts';

// The strip along the top, and the words over an animal.
type Drawn = { readonly how: 'slab' | 'ring'; readonly box: readonly number[]; readonly colour: string };
const boxes = (now: number) => [0, 1, 2, 3].map((k) => {
  const drawn: Drawn[] = [];
  paintFight({ slab: (box, colour) => { drawn.push({ how: 'slab', box, colour }); }, ring: (box, colour) => { drawn.push({ how: 'ring', box, colour }); } }, k, now);
  return drawn;
});
const light = (colour: string): number => {
  const [r = 0, g = 0, b = 0] = [1, 3, 5].map((from) => Number.parseInt(colour.slice(from, from + 2), 16) / 255).map((part) => (part <= 0.04045 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4));
  return r * 0.2126 + g * 0.7152 + b * 0.0722;
};
const contrast = (one = '#000000', other = '#000000'): number => (Math.max(light(one), light(other)) + 0.05) / (Math.min(light(one), light(other)) + 0.05);
const shapeOf = (k: number, now: number): string => {
  if (k === now) return 'slab+slab';
  return k < now ? 'slab' : 'ring';
};
const placed = (now: number) => boxes(now).map(([outer]) => ({ x: outer?.box[0] ?? 0, w: outer?.box[2] ?? 0 }));
check('the fight you are in, those behind you and those to come differ in shape and light, not only in colour', () => {
  for (const now of [0, 1, 2, 3]) assert.deepEqual(boxes(now).map((drawn) => drawn.map(({ how }) => how).join('+')), [0, 1, 2, 3].map((k) => shapeOf(k, now)));
  const [done, current] = boxes(1);
  assert.ok(contrast(current?.[1]?.colour, done?.[0]?.colour) > 3);
});
check('the fight you are in has the larger box, the boss has a larger one still, and none touches another', () => {
  for (const now of [0, 1, 2, 3]) {
    const all = placed(now);
    const plain = all.map(({ w }, k) => w - (k === 3 ? 2 : 0));
    assert.deepEqual(plain.map((w) => w > Math.min(...plain)), [0, 1, 2, 3].map((k) => k === now));
    for (const [k, { x, w }] of all.entries()) assert.ok(x + w + 0.5 <= (all[k + 1]?.x ?? 457.5), `${now}: ${k} touches what comes after it`); // the gear begins at 458
  }
});

const labels = (dna: number | null): string[] => corners(false, { sound: false, music: false }, 0, dna).flatMap((widget) => ('label' in widget ? [widget.label] : []));
check('the DNA at the top goes with what is on the screen, on every screen of a hunt and on no other', () => {
  const quiet = { asking: false, playback: null, meal: null };
  const won = finish(hunting(1, 'dog'));
  const spoils = at(won, 'spoils');
  const fed = choose(won, ({ do: verb }) => verb === 'feast');
  assert.equal(dnaOn({ ...quiet, game: onMap(1, 'dog') }), 0);
  const eating = (frame: number) => ({ scene: spoils, gain: { dna: RULES.feast, at: 81 }, frame });
  assert.deepEqual([0, 80, 81, 95].map((frame) => dnaOn({ ...quiet, meal: eating(frame), game: fed })), [0, 0, RULES.feast, RULES.feast].map((more) => spoils.run.dna + more)); // it grows at the burp
  assert.equal(dnaOn({ ...quiet, game: fed }), spoils.run.dna + RULES.feast);
  assert.equal(dnaOn({ ...quiet, playback: { game: won }, game: fed }), spoils.run.dna);
  assert.equal(dnaOn({ ...quiet, game: newGame(1) }), null);
  assert.equal(dnaOn({ ...quiet, asking: true, game: fed }), null);
  assert.deepEqual([labels(7).includes('7 DNA'), labels(null).some((label) => label.includes('DNA'))], [true, false]);
});

const EVERYONE = STARTERS.concat(AREA_IDS.flatMap((id) => area(id).prey.concat(area(id).boss)));
check('words over an animal hang over its middle, and only words about a part hang at that part', () => {
  const { fight } = at(hunting(1, 'dog'), 'fight');
  for (const id of EVERYONE) for (const them of ['hare', 'mammoth'] as const) for (const on of ['you', 'foe'] as const) {
    const [you, foe] = on === 'you' ? [id, them] : [them, id];
    const met: Fight = Object.assign(structuredClone(fight), { you: fighter(born(purebred(you)), 'player'), foe: fighter(born(purebred(foe)), 'prey') });
    const stand = standFor(met);
    const zoom = zoomFor(stand, 3);
    const d = on === 'you' ? 1 : -1;
    const said = (letter: Omit<Letter, 'on'>): number => stack([], [{ on, ...letter }], met, zoom).flatMap((effect) => (effect.kind === 'said' ? [effect.x] : []))[0] ?? 0;
    const [middle] = toScreen([middleOf(stand[on], d), 0], zoom);
    const { x, growth, reach } = stand[on];
    const [nose, end] = [x + d * reach.front * growth, x - d * reach.back * growth];
    assert.ok(Math.abs(middle - toScreen([(nose + end) / 2, 0], zoom)[0]) < 0.01, `${id}, ${on}`);
    assert.equal(said({ words: 'Last Stand', tone: 'stand' }), middle, `${id}, ${on}`);
    assert.equal(said({ words: 'bleeding', tone: 'bleed' }), middle, `${id}, ${on}`);
    assert.equal(said({ words: 'tail broken', tone: 'part', part: 'tail' }), toScreen([spotOn(stand[on], d, 'tail').x, 0], zoom)[0], `${id}, ${on}`);
    const lowest = stack([], [{ on, words: 'dodged', tone: 'dodge' }], met, zoom).flatMap((effect) => (effect.kind === 'said' ? [effect.y + 11] : []))[0] ?? 0;
    const [, crown] = toScreen([0, WORLD.floor - reach.top * growth], zoom);
    assert.ok(lowest <= Math.max(crown, 88), `${id}, ${on}: ${lowest} hangs into it from ${crown}`); // 88: under the labels there is no more room
    const half = 57; // of the widest: Last Stand, once it has settled
    const moved = Math.max(0, FIELD.x + INSIDE + half - middle, middle + half - (FIELD.x + FIELD.w - INSIDE));
    assert.ok(moved < 24, `${id}, ${on}: pushed ${Math.round(moved)} aside by the edge of the picture`);
  }
});
