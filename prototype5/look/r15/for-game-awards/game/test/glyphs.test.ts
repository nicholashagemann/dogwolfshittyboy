import assert from 'node:assert/strict';
import { born, purebred } from '../src/rules/creature.ts';
import { fighter } from '../src/rules/fight.ts';
import { LADDERS, MUTATION_IDS, mutation, PARTS } from '../src/rules/moves.ts';
import { area, AREA_IDS, species, STARTERS } from '../src/rules/species.ts';
import type { AreaId } from '../src/rules/species.ts';
import { noteIn, noteOn, pictureFor } from '../src/ui/attack.ts';
import { COVER_IDS, coloursOf } from '../src/ui/covers.ts';
import data from '../src/ui/dots.json' with { type: 'json' };
import { drawPicture, rgbOf, sizeOf } from '../src/ui/dots.ts';
import type { PictureId } from '../src/ui/dots.ts';
import { effectsFor } from '../src/ui/facts.ts';
import { MARGINS } from '../src/ui/controls.ts';
import { fitting, hasLetter, roleFor, wideIn } from '../src/ui/glyphs.ts';
import type { Role } from '../src/ui/glyphs.ts';
import { homeSkin } from '../src/ui/homes.ts';
import { placeName } from '../src/ui/page.ts';
import { spoken } from '../src/ui/pen.ts';
import { INK } from '../src/ui/brush.ts';
import { AREAS, edgeOf, GROWTHS, KINS, LINE, MOVES, PICKED, rimOf, SHUT, skin, STONE } from '../src/ui/pill.ts';
import { coloursFrom, LEAVING } from '../src/ui/rear.ts';
import { BROKEN, LOOKS, PARTS_AS, PLAQUE } from '../src/ui/plain.ts';
import { check } from './arena.ts';

// The game's own letters and pictures: is everything there, does it fit, and can it be read?
const ROLES = ['tiny', 'small', 'name', 'head', 'title', 'big', 'huge'] as const satisfies readonly Role[];
const reads = (words: string, roles: readonly Role[] = ['tiny', 'small', 'name']): void => {
  for (const role of roles) for (const letter of words) assert.ok(hasLetter(role, letter), `no ${letter} at ${role}, for ${words}`);
};
const fits = (words: string, size: number, room: number, least: Role): void => {
  const role = fitting(roleFor(size), spoken(words), room * 2);
  assert.ok(wideIn(role, spoken(words)) <= room * 2, `${words} is too long`);
  assert.ok(ROLES.indexOf(role) >= ROLES.indexOf(least), `${words} is shrunk to ${role}`);
};
const ANIMALS = [...STARTERS, ...AREA_IDS.flatMap((id) => area(id).prey.concat(area(id).boss))];
const TITLES = [...Object.values(LADDERS).flat(), ...ANIMALS.flatMap((id) => { const { special } = species(id); return special.kind === 'move' ? [special.move.name] : []; }), 'howl', 'growl', 'glare', 'roar', 'guard'];
// Wild, mutated, and with the last boss in it.
const namesOf = (id: AreaId): string[] => [placeName(id, false, { last: id }), placeName(id, true, { last: id === 'delta' ? 'woods' : 'delta' }), placeName(id, true, { last: id })];

check('every name in the game has its letters', () => {
  for (const words of [...TITLES, ...ANIMALS.map((id) => species(id).name), ...MUTATION_IDS.flatMap((id) => [mutation(id).name, mutation(id).text])]) reads(spoken(words));
  for (const id of AREA_IDS) for (const place of namesOf(id)) reads(place);
  reads('abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789+-%/.,:!?\''); // the names players type are made of these
  reads('Lv. 0123456789!', ['head', 'title', 'big']);
  reads('ExtinctApex', ['huge']); // the only two words of that size
});
check('every attack fits its card beside a power of three digits, and stays readable', () => {
  for (const title of TITLES) fits(title, 1, 62 - wideIn('name', '188') / 2 - 3, 'small');
});
check('the title ends before the buttons of the header, and every area fits on its button', () => {
  assert.ok(6 + wideIn('name', 'dogwolfshittyboy') / 2 <= 102);
  for (const id of AREA_IDS) for (const place of namesOf(id)) fits(place, 1, 93 - MARGINS, 'name'); // a card is 93 wide
});
const width = (words: string, size: number): number => wideIn(roleFor(size), words) / 2;
check('a note leaves out what does not fit, and never cuts a word', () => {
  const words = ['breaks parts', '-1 speed', 'ignores dodge'];
  assert.equal(noteIn(words, 999, width).said, 'Breaks parts, -1 speed, ignores dodge');
  const { said, size } = noteIn(words, 62, width);
  assert.ok(said.startsWith('Breaks parts') && !said.includes('ignores') && width(said, size) <= 62, said);
  assert.equal(noteIn(words, 3, width).said, '');
});
check('every picture has all its dots', () => {
  for (const [name, { w, h, colours, dots }] of Object.entries(data.pictures)) {
    assert.ok(colours.length > 0, `${name} is empty`);
    const all = [...dots.matchAll(/\D(\d*)/g)].reduce((sum, [, times]) => sum + (times === undefined || times === '' ? 1 : Number(times)), 0);
    assert.equal(all, w * h, `${name} has ${all} dots for ${w} by ${h}`);
  }
});
check('each call has a sign of its own, and so do the special, the shove and the guard', () => {
  for (const title of LADDERS.bite) assert.equal(pictureFor({ icon: 'bite', title }), 'sign bite');
  for (const title of LADDERS.body) assert.equal(pictureFor({ icon: 'body', title }), 'sign shove');
  for (const kind of ['claw', 'kick', 'punch'] as const) for (const title of LADDERS[kind]) assert.equal(pictureFor({ icon: 'leg', title }), `sign ${kind}`);
  const calls = ['howl', 'growl', 'glare', 'roar'].map((title) => pictureFor({ icon: 'call', title }));
  assert.ok(!calls.includes(null) && new Set(calls).size === 4);
  assert.deepEqual([pictureFor({ icon: 'special', title: 'chest beat' }), pictureFor({ icon: 'special', title: 'grab' }), pictureFor({ icon: 'guard', title: 'guard' })], ['sign beat', 'sign special', 'sign guard']);
});
check('the four parts you can aim at look different', () => {
  const drawn = PARTS.map((part) => {
    const id: PictureId = `aim ${part}`;
    const runs: string[] = [];
    drawPicture(id, (...run) => { runs.push(run.join(' ')); });
    assert.deepEqual(sizeOf(id), [18, 14]);
    assert.ok(runs.length > 8, `${id} is nearly empty`);
    return runs.join();
  });
  assert.equal(new Set(drawn).size, PARTS.length);
});
const part = (value: number): number => (value <= 10 ? value / 3294.6 : ((value / 255 + 0.055) / 1.055) ** 2.4);
const luminance = (colour: string): number => {
  const [r, g, b] = rgbOf(colour);
  return part(r) * 0.2126 + part(g) * 0.7152 + part(b) * 0.0722;
};
const OWN = Object.values(LOOKS).map((look) => look.skin);
check('the line around white letters is dark enough on every button', () => {
  const ledges = [...[MOVES, AREAS, GROWTHS, KINS].flatMap((skins) => Object.values(skins)), homeSkin({ home: 'farm', extinct: false }), ...AREA_IDS.map((home) => homeSkin({ home, extinct: false }))].map(({ ledge }) => ledge);
  for (const ledge of [...ledges, ...[...Object.values(PARTS_AS), BROKEN].map((look) => look.ledge), ...OWN.map((look) => look.ledge), LEAVING[1], ...COVER_IDS.map((id) => coloursOf(id)[1])]) {
    const contrast = 1.05 / (luminance(edgeOf({ ledge, ink: '#ffffff' })) + 0.05);
    assert.ok(contrast >= 7, `white on the edge of ${ledge} is only ${contrast.toFixed(1)}`);
  }
  for (const { ledge, ink } of [...Object.values(SHUT), STONE, PLAQUE]) assert.ok((luminance(ink) + 0.05) / (luminance(edgeOf({ ledge, ink })) + 0.05) >= 4.5, `${ink} on ${ledge}`);
});
// The buttons stand on the place itself: snow, sand or night. A bright rim right beside a dark line shows on all of them.
check('every button has an edge that can be seen on any ground', () => {
  const covers = [...COVER_IDS.map(coloursOf), LEAVING].map(([face, ledge]) => skin(face, ledge));
  assert.ok(LINE >= 1);
  const looks = [...[MOVES, AREAS, GROWTHS, KINS, SHUT].flatMap((skins) => Object.values(skins)), PICKED, STONE, ...Object.values(PARTS_AS), BROKEN, PLAQUE, ...OWN, homeSkin({ home: 'farm', extinct: false }), ...covers];
  for (const look of looks) for (const rim of rimOf(look)) {
    const contrast = (luminance(rim) + 0.05) / (luminance(INK) + 0.05);
    assert.ok(contrast >= 3, `the rim of ${look.face} is only ${contrast.toFixed(2)} against its line`);
  }
});
check('dark letters on gold can be read as they are, without a line that would smudge them', () => {
  assert.equal(edgeOf(PICKED), '');
  assert.ok((luminance(PICKED.face) + 0.05) / (luminance(PICKED.ink) + 0.05) >= 7);
});
check('the animal that walks away has the colours of the one you play', () => {
  const coats = (['cat', 'skunk', 'pig', 'elephant'] as const).map((id) => coloursFrom(fighter(born(purebred(id)), 'player')));
  for (const { coat, tail } of coats) assert.match(coat + tail, /^(#[\da-f]{6}){2}$/);
  assert.equal(new Set(coats.map(({ coat }) => coat)).size, coats.length);
});
check('a bone crusher says on its card that it breaks parts, beside what a full charge adds', () => {
  const effects = effectsFor({ you: fighter(born(purebred('daeodon')), 'player'), foe: fighter(born(purebred('wolf')), 'prey') }, 'special');
  assert.ok(effects.some(({ needs }) => needs > 0)); // there is a flag it has to share the line with
  assert.equal(noteOn({ effects, level: 3 }, (words, size) => width(spoken(words), size)).said, 'Breaks parts');
});
