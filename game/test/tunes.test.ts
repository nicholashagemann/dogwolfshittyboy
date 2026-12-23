import assert from 'node:assert/strict';
import { test } from 'node:test';
import { PLACE_IDS } from '../src/places/places.ts';
import { AREA_IDS } from '../src/rules/species.ts';
import { born, purebred } from '../src/rules/creature.ts';
import { newGame } from '../src/rules/game.ts';
import { Speaker } from '../src/sound/speaker.ts';
import { tuneFor } from '../src/sound/tracks.ts';
import type { Tune } from '../src/sound/tracks.ts';
import { tuneOn } from '../src/ui/tunes.ts';
import type { Heard } from '../src/ui/tunes.ts';
import { at, check, choose, finish, hunting, onMap, setPicksAside } from './arena.ts';

setPicksAside();

// Is there music on every screen, and does one tune hand over to the next without a gap or a second start?
const lab: Heard = { scene: newGame(1).scene, meal: null, home: 'farm', ending: null, asking: false };
const fight = at(hunting(1, 'dog'), 'fight');
const map = at(onMap(1, 'dog'), 'map');
const later = { ...map, run: { ...map.run, beaten: { ...map.run.beaten } } };
for (const id of AREA_IDS) later.run.beaten[id] = 1;
const heard = (changes: Partial<Heard>): string => {
  const tune = tuneOn({ ...lab, ...changes });
  return tune === null ? 'silence' : `${tune.file.slice(6, -4)}${tune.loud === undefined ? '' : ' softly'}`;
};
check('every screen has a tune', () => {
  assert.equal(heard({ asking: true }), 'wild-delta softly');
  assert.deepEqual((['farm', 'den', 'laboratory', 'glacier 1'] as const).map((home) => heard({ home })), ['wild-delta softly', 'wild-delta softly', 'mutated-delta softly', 'wild-tundra softly']);
  for (const home of PLACE_IDS) assert.notEqual(heard({ home }), 'silence', home);
  assert.deepEqual([map, later].map((scene) => heard({ scene })), ['wild-mountains softly', 'mutated-mountains softly']);
  assert.equal(heard({ scene: fight }), `wild-${fight.hunt.area}`);
  const dead = (frame: number): string => heard({ ending: { death: { scene: fight, grave: null, frame } } });
  assert.deepEqual([dead(0), dead(60)], ['silence', 'mutated-tundra softly']); // the bell first
});

check("a boss's tune waits for the boss: not while you choose, eat or lick your wounds before it", () => {
  for (const round of [0, 1]) for (const does of ['feast', 'lick'] as const) {
    let game = hunting(1, 'dog');
    const { run, hunt } = at(game, 'fight');
    run.beaten[hunt.area] = round;
    const boss = hunt.foes.length - 1;
    while (at(game, 'fight').hunt.step < boss - 1) game = choose(finish(game), ({ do: verb }) => verb === 'lick');
    const usual = `${round === 0 ? 'wild' : 'mutated'}-${hunt.area}`;
    const won = finish(game);
    const spoils = at(won, 'spoils');
    assert.equal(heard({ scene: spoils }), usual, 'choosing');
    Object.assign(spoils.hunt.foes[boss - 1] ?? {}, { creature: born(purebred('hare')) }); // no opossum: it would get away
    const next = choose(won, ({ do: verb }) => verb === does);
    assert.equal(at(next, 'fight').hunt.step, boss);
    assert.equal(heard({ scene: next.scene, meal: { scene: spoils } }), usual, does); // a meal is played over the scene it follows
    assert.equal(heard({ scene: next.scene }), `${usual}-boss`);
  }
});

// A browser's sound, as far as the music needs it. What each tune is told, in order.
type Told = { readonly file: string; readonly levels: number[]; stopped: boolean };
const listen = () => {
  const told: Told[] = [];
  const broken = new Set<string>();
  const context = {
    currentTime: 0, state: 'running', destination: {},
    createGain: () => {
      const levels: number[] = [];
      return { levels, gain: { value: 1, cancelScheduledValues: () => {}, setTargetAtTime: (to: number) => { levels.push(to); } }, connect: (to: unknown) => to };
    },
    createBufferSource: () => {
      const mine: Told = { file: '', levels: [], stopped: false };
      return {
        buffer: { file: '' }, start(): void { told.push(Object.assign(mine, { file: this.buffer.file })); }, stop: () => { mine.stopped = true; },
        connect: (to: { readonly levels: number[] }) => { Object.assign(mine, { levels: to.levels }); return to; },
      };
    },
    decodeAudioData: (file: string) => (broken.has(file) ? Promise.reject(new Error('broken')) : Promise.resolve({ file, sampleRate: 1, getChannelData: () => [] })),
  };
  Object.assign(globalThis, { AudioContext: function AudioContext() { return context; }, fetch: (file: string) => Promise.resolve({ arrayBuffer: () => Promise.resolve(file) }) });
  const speaker = new Speaker();
  speaker.wake();
  const ask = async (tune: Tune | null): Promise<void> => { speaker.music(tune); await new Promise((done) => { setTimeout(done, 5); }); };
  return { told, broken, speaker, ask };
};
const [first, second] = [tuneFor('wild woods'), tuneFor('wild delta')];
void test('a tune is started once, and only its loudness changes while it is wanted', async () => {
  const { told, ask } = listen();
  await ask({ ...first, loud: 0.5 });
  await ask({ ...first, loud: 0.5 });
  await ask(first);
  assert.equal(told.length, 1);
  const [soft = 0, full = 0] = told[0]?.levels ?? [];
  assert.deepEqual([told[0]?.levels.length, told[0]?.stopped, full > 0, full / soft], [2, false, true, 2]);
});
void test('under a great blow a tune draws back, and then is as loud as before', async () => {
  const { told, speaker, ask } = listen();
  await ask(first);
  speaker.dip();
  const [full = 0, soft = 0, again = 0] = told[0]?.levels ?? [];
  assert.ok(soft > 0 && soft < full / 2 && again === full);
});
void test('the last tune plays until the next one is here', async () => {
  const { told, broken, speaker, ask } = listen();
  await ask(first);
  speaker.music(second);
  assert.equal(told[0]?.stopped, false); // still loading
  await ask(second);
  assert.deepEqual(told.map(({ stopped }) => stopped), [true, false]);
  speaker.music(first);
  await ask(second); // changed its mind before it was here
  assert.deepEqual(told.map(({ stopped }) => stopped), [true, false]);
  broken.add(`/${first.file}`);
  await ask(first);
  assert.deepEqual(told.map(({ stopped }) => stopped), [true, true]); // a broken file is silence, not the wrong tune
  broken.clear();
  await ask(second);
  await ask(null);
  assert.deepEqual(told.map(({ stopped }) => stopped), [true, true, true]);
});
void test('a tune asked for twice before it is here starts once', async () => {
  const { told, speaker, ask } = listen();
  speaker.music(first);
  speaker.music(second);
  await ask(first);
  assert.deepEqual(told.map(({ file }) => file), [`/${first.file}`]);
});
