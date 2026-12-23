import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { creditsFor, picksAfter, readChoices, withCredits } from '../music/choices.ts';
import { AS_IT_IS, NONE, ROWS } from '../music/rows.ts';
import { AREA_IDS, area, STARTERS } from '../src/rules/species.ts';
import type { SpeciesId } from '../src/rules/species.ts';
import type { FightEvent } from '../src/rules/fight.ts';
import { PICKED } from '../src/sound/picked.ts';
import { MOVE_SOUNDS, picked, pickedTunes, soundFile } from '../src/sound/picks.ts';
import { cuesFor, VOICE_NAMES } from '../src/sound/voices.ts';
import { creditsIn } from '../src/ui/licences.ts';
import { ICON_CREDITS } from '../src/ui/icons.ts';
import { tuneOn } from '../src/ui/tunes.ts';
import { at, check, hunting, landed, onMap, setPicksAside } from './arena.ts';
import type { Setup } from './arena.ts';

// The sounds Nick picks by ear: from his words on the listening page to the game and its credits.
const HERE = new URL('../', import.meta.url).pathname;
const read = (path: string): string => readFileSync(HERE + path, 'utf8');
const ANIMALS = [...STARTERS, ...AREA_IDS.flatMap((id) => area(id).prey.concat(area(id).boss))];
const SLOTS: ReadonlySet<string> = new Set([...VOICE_NAMES, ...MOVE_SOUNDS.map((id) => `move-${id}`), ...ANIMALS.flatMap((id) => ['voice', 'hurt', 'die'].map((kind) => `${kind}-${id}`)), 'home-farm', 'home-den', 'home-lab', 'home-glacier']);
const NOTHING = { sounds: {}, tunes: {} };

check('every row of the listening page decides sounds the game has, each option brings a file for each, and no two rows share a name', () => {
  assert.equal(new Set(ROWS.map(({ name }) => name)).size, ROWS.length);
  for (const { name, slots, options } of ROWS) {
    assert.deepEqual(slots.filter((slot) => !SLOTS.has(slot)), [], name);
    for (const { words, files } of options) assert.ok(files.length === slots.length && files.every((file) => existsSync(`${HERE}music/${file}`)), `${name}: ${words}`);
  }
  assert.deepEqual([...SLOTS].filter((slot) => !ROWS.some(({ slots }) => slots.includes(slot))), []);
});
check('whatever the page can write down is read back, word for word', () => {
  for (const row of ROWS) {
    for (const { words, files } of row.options) assert.deepEqual([...readChoices(`${row.name}: ${words}`).files], row.slots.map((slot, i) => [slot, files[i]]));
    assert.deepEqual(readChoices(`${row.name}: ${AS_IT_IS}`), { files: new Map(), kept: [row.name], wanted: [], wrong: [] });
    assert.deepEqual(readChoices(`  ${row.name}: ${NONE}\n\n`).wanted, [row.name]);
  }
});
check('a line it does not know, or a second one about the same row, is pointed out', () => {
  assert.deepEqual(readChoices('Dog, new sound: new 1 (growling and barking)\nDog, new sound: new 9 (a cat)').wrong, ['Dog, new sound: new 9 (a cat)']);
  assert.deepEqual(readChoices(`Dog, new sound: ${NONE}\nDog, new sound: ${AS_IT_IS}`).wrong, ['Dog, new sound: chosen twice']);
});
check('a new pick takes the place of an old one, and the others stay', () => {
  const first = picksAfter(NOTHING, new Map([['voice-dog', 'finds/voice-dog-1.mp3'], ['voice-cat', 'finds/voice-cat-1.mp3'], ['home-farm', 'others/home-farm-1.mp3']]));
  const { sounds, tunes } = picksAfter(first, new Map([['voice-dog', 'finds/voice-dog-2.mp3']]));
  assert.deepEqual(sounds, { 'voice-cat': 'finds/voice-cat-1.mp3', 'voice-dog': 'finds/voice-dog-2.mp3' });
  assert.equal(tunes.farm?.seconds.toFixed(3), '65.455'); // 16 bars of 6 at 88, twice
});

check('every sound picked is in the game, exactly as it was heard, and nothing else is', () => {
  const folder = `${HERE}public/sounds/picked/`;
  for (const [slot, from] of Object.entries(PICKED.sounds)) assert.ok(SLOTS.has(slot) && readFileSync(`${folder}${slot}.mp3`).equals(readFileSync(`${HERE}music/${from}`)), slot);
  for (const [id, { from }] of Object.entries(PICKED.tunes)) assert.ok(readFileSync(`${HERE}public/music/home-${id}.mp3`).equals(readFileSync(`${HERE}music/${from}`)), id);
  assert.deepEqual(existsSync(folder) ? readdirSync(folder).toSorted() : [], Object.keys(PICKED.sounds).map((slot) => `${slot}.mp3`).toSorted());
});

const FINDS_CREDITS = read('music/finds/CREDITS.md');
const missing = (licences: string, sounds: Readonly<Record<string, string>>): string[] => {
  const shown = creditsIn(licences).map(({ title, words }) => `${title}\n${words}`).join('\n');
  const lines = FINDS_CREDITS.split('\n').filter((line) => line.includes('| CC BY ') && Object.values(sounds).some((from) => line.startsWith(`| \`${from.replace('finds/', '')}\` |`)));
  return lines.filter((line) => line.split(' | ').slice(1).some((part) => !shown.includes(part.replace(/ \|$/, ''))));
};
check('whatever in the game is CC BY is in the credits: its name, its maker, its licence and where it is from', () => {
  const licences = read('public/licences.txt');
  assert.deepEqual(missing(licences, PICKED.sounds), []);
  const icons = creditsIn(licences).find(({ words }) => words.includes(ICON_CREDITS.source));
  for (const words of [ICON_CREDITS.licence, ...Object.values(ICON_CREDITS.by)]) assert.equal(icons?.words.includes(words), true, words);
});
check('the credits follow the picks: all of them if all are picked, none twice, and none once they are gone', () => {
  const licences = withCredits(read('public/licences.txt'), '');
  const all = picksAfter(NOTHING, new Map(ROWS.flatMap(({ slots, options: [first] }) => (first === undefined ? [] : slots.map((slot, i) => [slot, first.files[i] ?? ''] as const)))));
  const section = creditsFor(all, FINDS_CREDITS);
  const full = withCredits(licences, section);
  assert.ok(missing(licences, all.sounds).length > 40);
  assert.deepEqual(missing(full, all.sounds), []);
  assert.equal(new Set(section.split('\n\n')).size, section.split('\n\n').length);
  assert.equal(withCredits(full, section), full);
  assert.equal(withCredits(full, ''), licences);
});
check('the credits show each part by its title, and fold a whole licence away', () => {
  const parts = creditsIn(read('public/licences.txt'));
  const [letters, icons] = parts;
  assert.match(letters?.title ?? '', /^Fredoka/);
  assert.match(letters?.words ?? '', /SIL Open Font License/);
  assert.match(letters?.licence ?? '', /PERMISSION & CONDITIONS/);
  assert.match(icons?.licence ?? '', /Copyright \(c\) 2023 Phosphor Icons/);
  assert.ok(parts.every(({ title, words, licence }) => title !== '' && words + licence !== ''));
});

const heard = (setup: Setup, change: (event: Extract<FightEvent, { kind: 'move' }>) => FightEvent = (event) => event): string[] => {
  const { yours, fight } = landed(setup);
  const before = structuredClone(fight);
  for (const side of [before.you, before.foe]) Object.assign(side, { hp: 1, parts: { ...yours.after.foe.parts } });
  return cuesFor(change(yours), before).map(({ voice }) => voice);
};
const whenPicked = (names: readonly string[], body: () => void): void => {
  const [sounds, tunes] = [[...picked], [...pickedTunes]];
  setPicksAside();
  for (const name of names) picked.add(name);
  body();
  picked.clear();
  for (const name of sounds) picked.add(name);
  for (const [id, tune] of tunes) pickedTunes.set(id, tune);
};
const bite = (you: SpeciesId): Setup => ({ you, move: 'bite' });
check('a picked sound is heard in the place of the old one, for that animal and that move only', () => {
  whenPicked(['voice-wolf', 'move-bite', 'move-hit1', 'move-hit2', 'move-hit3', 'hurt-bison', 'die-bison', 'move-roar'], () => {
    assert.deepEqual(heard({ you: 'wolf', move: 'call' }), ['voice-wolf']);
    assert.deepEqual(heard({ you: 'lion', move: 'call' }), ['lion', 'move-roar']); // under its own voice
    assert.deepEqual([0.1, 0.2, 0.4].map((damage) => heard(bite('wolf'), (event) => ({ ...event, damage }))[1]), ['move-hit1', 'move-hit2', 'move-hit3']);
    const dead = heard(bite('wolf'), (event) => ({ ...event, after: { ...event.after, foe: { ...event.after.foe, hp: 0 } } }));
    assert.deepEqual([dead[0], dead.at(-1)], ['move-bite', 'die-bison']);
    assert.equal(heard({ you: 'horse', move: 'leg' })[0], 'kick');
    assert.deepEqual([soundFile('voice-wolf'), soundFile('kick')], ['sounds/picked/voice-wolf.mp3', 'sounds/kick.mp3']);
  });
});
const lab = (home: 'farm' | 'den', asking = false) => tuneOn({ scene: { at: 'lab', parents: [] }, home, ending: null, asking, meal: null })?.file;
check('a tune picked for a home plays there and nowhere else', () => {
  whenPicked([], () => {
    const scene = { ...at(onMap(), 'map') };
    pickedTunes.set('farm', { from: '', seconds: 60 });
    assert.deepEqual([lab('farm'), lab('farm', true), lab('den')], ['music/home-farm.mp3', 'music/home-farm.mp3', 'music/wild-delta.mp3']);
    assert.equal(tuneOn({ scene, home: 'farm', ending: null, asking: false, meal: null })?.file, 'music/wild-mountains.mp3');
    assert.equal(tuneOn({ scene: at(hunting(), 'fight'), home: 'farm', ending: null, asking: false, meal: null })?.file.startsWith('music/wild-'), true);
  });
});
