import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import { RECIPES } from '../music/recipes.ts';
import { SPARES } from '../music/spares.ts';
import { RULES } from '../src/rules/balance.ts';
import { born, purebred } from '../src/rules/creature.ts';
import type { Fight, FightEvent } from '../src/rules/fight.ts';
import { area, AREA_IDS, STARTERS } from '../src/rules/species.ts';
import type { AreaId, SpeciesId } from '../src/rules/species.ts';
import { Speaker } from '../src/sound/speaker.ts';
import { TRACK_IDS, trackFor, tuneFor } from '../src/sound/tracks.ts';
import { cuesFor, pitchOf, VOICE_NAMES, voiceOf } from '../src/sound/voices.ts';
import type { SoundName } from '../src/sound/voices.ts';
import { at, check, hunting, landed, setPicksAside, turn } from './arena.ts';
import type { Setup } from './arena.ts';

setPicksAside();

const ALL = [...STARTERS, ...AREA_IDS.flatMap((id) => [...area(id).prey, area(id).boss])];
check('every sound the game asks for is there, and is short', () => {
  for (const name of VOICE_NAMES) {
    const size = statSync(new URL(`../public/sounds/${name}.mp3`, import.meta.url)).size;
    assert.ok(size > 2000 && size < 120_000, `${name}: ${size} bytes`);
  }
});
check('every animal has a voice, and those that sound nothing alike do not share one', () => {
  const calls = new Map(ALL.map((id) => [id, voiceOf(born(purebred(id)))] as const));
  assert.equal(calls.size, 48);
  const own = (['dog', 'wolf', 'cat', 'lion', 'bull', 'horse', 'goat', 'pig', 'elephant', 'gorilla', 'hyena', 'irishelk', 'bison', 'camel', 'hippo'] as const).map((id) => calls.get(id)?.voice);
  assert.equal(new Set(own).size, own.length);
});
check('every take used is credited', () => {
  const credits = readFileSync(new URL('../music/CREDITS.md', import.meta.url), 'utf8');
  for (const { layers } of Object.values(RECIPES)) for (const { file } of layers) assert.ok(credits.includes(`\`${file}\``), file);
});
check('every sound made with Stable Audio has a credited recording standing by, and none of those is itself from there', () => {
  const credits = readFileSync(new URL('../music/CREDITS.md', import.meta.url), 'utf8');
  const [, made = '', standing = ''] = credits.split(/^## (?:Made with Stable Audio|Standing by)/m);
  const isMade = (file: string): boolean => made.includes(`\`${file}\``);
  const bought = VOICE_NAMES.filter((name) => RECIPES[name].layers.some(({ file }) => isMade(file)));
  assert.ok(bought.length > 0);
  assert.deepEqual(bought.filter((name) => SPARES[name] === undefined), []);
  for (const [name, spares] of Object.entries(SPARES)) for (const [i, { layers }] of spares.entries()) {
    assert.ok(statSync(new URL(`../music/others/${name}-spare-${i + 1}.mp3`, import.meta.url)).size > 1500, name);
    for (const { file } of layers) assert.ok(!isMade(file) && (standing.includes(`\`${file}\``) || credits.includes(`\`${file}\``)), `${name}: ${file}`);
  }
});
check('bigger animals sound deeper', () => {
  const [cat, wolf, mammoth] = (['cat', 'wolf', 'mammoth'] as const).map((id) => pitchOf(born(purebred(id))));
  assert.ok(cat !== undefined && wolf !== undefined && mammoth !== undefined && cat > wolf && wolf > mammoth);
  const hog = { ...born({ ...purebred('pig'), body: 'polarbear', legs: 'polarbear' }), meals: 0 };
  assert.ok(pitchOf({ ...hog, meals: 20 }) < pitchOf(hog));
});

const start = (setup: Setup): Fight => {
  const [event] = turn({ ...setup, move: 'guard' }).events;
  if (event === undefined) throw new Error('nothing happened');
  const fight = structuredClone(event.after);
  for (const side of [fight.you, fight.foe]) Object.assign(side.parts, { head: 1, body: 1, legs: 1, tail: 1 });
  return fight;
};
const heard = (setup: Setup, change: (event: Extract<FightEvent, { kind: 'move' }>, before: Fight) => FightEvent = (event) => event): SoundName[] => {
  const before = start(setup);
  return cuesFor(change(landed(setup).yours, before), before).map(({ voice: name }) => name).filter((name) => !/^(hurt|die)/.test(name));
};
check('each leg attack has its own sound, a heavy kick too, then what came of it', () => {
  assert.deepEqual((['wolf', 'horse', 'elephant', 'gorilla'] as const).map((you) => heard({ you, move: 'leg' })[0]), ['claw', 'kick', 'stomp', 'punch']);
  assert.deepEqual(heard({ you: 'wolf', move: 'bite' }), ['bite', 'hit']);
  assert.deepEqual(heard({ you: 'wolf', move: 'bite', foeMove: 'guard', prepare: ({ foe }) => { foe.charge.guard = RULES.full; } }), ['bite', 'block']);
  assert.deepEqual(heard({ you: 'lion', move: 'call' }), ['lion']);
});
check('a dodge, a blind miss, a broken part and a stunned turn can all be heard', () => {
  const bite: Setup = { you: 'wolf', move: 'bite' };
  assert.deepEqual(heard(bite, (event) => ({ ...event, result: 'dodged', damage: 0 })), ['bite', 'dodge']);
  assert.deepEqual(heard(bite, (event, before) => {
    before.you.status.blind = 2;
    return { ...event, result: 'dodged', damage: 0 };
  }), ['bite', 'miss']);
  assert.deepEqual(heard(bite, (event) => {
    event.after.foe.parts.legs = 0;
    return event;
  }), ['bite', 'hit', 'crack']);
  assert.deepEqual(heard(bite, (event) => ({ ...event, result: 'stunned', damage: 0 })), ['stun']);
});

const cries = (foe: SpeciesId, from: number, to: number): SoundName[] => {
  const { fight } = at(hunting(), 'fight');
  const before: Fight = { ...fight, foe: { ...fight.foe, creature: born(purebred(foe)), hp: from } };
  const after: Fight = { ...before, foe: { ...before.foe, hp: to } };
  return cuesFor({ kind: 'harm', on: 'foe', from: 'bleed', after }, before).map(({ voice: name }) => name).slice(1);
};
check('a heavy blow hurts out loud, a scratch does not, and a death is heard at any size', () => {
  assert.deepEqual([cries('wolf', 1, 0.95), cries('wolf', 1, 0.7), cries('wolf', 0.1, 0)], [[], ['hurtdog'], ['diedog']]);
  assert.deepEqual([cries('hare', 0.1, 0), cries('elephant', 0.1, 0), cries('goat', 1, 0.5)], [['diecat'], ['diebig'], ['hurtgoat']]);
});

const playing = (id: AreaId, beaten: number, step: number): string | null => {
  const { run, fight, hunt } = at(hunting(), 'fight');
  return trackFor({ at: 'fight', fight, run: { ...run, beaten: { ...run.beaten, [id]: beaten } }, hunt: { ...hunt, area: id, step } });
};
check('twenty-four tunes: each area and its boss, before and after it mutates', () => {
  assert.equal(new Set(TRACK_IDS).size, 24);
  const heardIn = [0, 1].flatMap((beaten) => AREA_IDS.flatMap((id) => [playing(id, beaten, 0), playing(id, beaten, 3)]));
  assert.deepEqual(heardIn, TRACK_IDS);
  assert.equal(trackFor({ at: 'lab', parents: [] }), null);
  assert.equal(new Set(TRACK_IDS.map((id) => tuneFor(id).file)).size, 24);
});
check('the music does not change to the mutated tune while you choose what to do after the first boss', () => {
  const { run, hunt, fight } = at(hunting(), 'fight');
  const boss = { ...hunt, step: 3 };
  const during = trackFor({ at: 'fight', run, hunt: boss, fight });
  assert.equal(trackFor({ at: 'spoils', run: { ...run, beaten: { ...run.beaten, [hunt.area]: 1 } }, hunt: boss, self: fight.you, gifts: [], tricked: false }), during);
});
check('nothing plays before the first press, and what is off stays off', () => {
  const speaker = new Speaker({ sound: true, music: true });
  speaker.play([{ voice: 'bite', pitch: 1 }]);
  speaker.music(tuneFor('wild woods'));
  assert.deepEqual(speaker.quiet, { sound: true, music: true });
  speaker.flip('sound');
  assert.deepEqual(speaker.quiet, { sound: false, music: true });
});
