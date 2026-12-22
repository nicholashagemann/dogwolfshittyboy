import assert from 'node:assert/strict';
import { Speaker } from '../src/sound/speaker.ts';
import { tuneFor } from '../src/sound/tracks.ts';
import { recallQuiet, rememberQuiet } from '../src/ui/hush.ts';
import { corners } from '../src/ui/header.ts';
import { remember } from '../src/ui/store.ts';
import { check } from './arena.ts';

check('one switch became two: whoever had it off hears neither, until they turn one on', () => {
  assert.deepEqual(recallQuiet(), { sound: false, music: false });
  remember('dogwolfshittyboy-muted', 'yes');
  assert.deepEqual(recallQuiet(), { sound: true, music: true });
  rememberQuiet({ sound: false, music: true });
  assert.deepEqual(recallQuiet(), { sound: false, music: true });
  rememberQuiet({ sound: true, music: false });
  assert.deepEqual(recallQuiet(), { sound: true, music: false });
});
check('the corner has a button for each, side by side, lit while it is on', () => {
  const [sound, music] = corners(null, { sound: true, music: false });
  assert.ok(sound?.kind === 'spot' && music?.kind === 'spot');
  assert.deepEqual([[sound.label, sound.on, sound.press], [music.label, music.on, music.press]], [['sound', false, { kind: 'sound' }], ['music', true, { kind: 'music' }]]);
  assert.ok(sound.box[0] + sound.box[2] <= music.box[0]);
});

// Stands in for the browser's sound: each gain knows what it feeds, and how loud it was last told to be.
type Node = { feeds: Node | null; readonly gain: { value: number } & Record<string, unknown>; connect: (to: Node) => Node };
const OUT = 'out';
const gains: Node[] = [];
const nodeOf = (): Node => {
  const gain: Node['gain'] = { value: 1, setTargetAtTime: (value: number) => { gain.value = value; }, setValueAtTime: () => null, linearRampToValueAtTime: () => null, cancelScheduledValues: () => null };
  const node: Node = { feeds: null, gain, connect: (to) => { node.feeds = to; return to; } };
  return node;
};
class Fake {
  readonly currentTime = 0;
  readonly state = 'running';
  readonly destination = OUT;
  createGain(): Node { const node = nodeOf(); gains.push(node); return node; }
  createBufferSource(): object { return { ...nodeOf(), playbackRate: { value: 1 }, start: () => null, stop: () => null }; }
  decodeAudioData(): Promise<object> { return Promise.resolve({ sampleRate: 1, getChannelData: () => [1] }); }
}
const settle = (): Promise<void> => new Promise((done) => { setTimeout(done, 20); });
check('turning one off leaves the other as loud as it was', async () => {
  Object.defineProperty(globalThis, 'AudioContext', { configurable: true, value: Fake });
  Object.defineProperty(globalThis, 'fetch', { configurable: true, value: () => Promise.resolve({ arrayBuffer: () => Promise.resolve(null) }) });
  const speaker = new Speaker({ sound: false, music: true });
  speaker.wake();
  const [sound, music] = gains;
  assert.ok(sound !== undefined && music !== undefined);
  assert.deepEqual([sound.gain.value, music.gain.value], [1, 0]);
  speaker.music(tuneFor('wild woods'));
  await settle();
  assert.equal(gains.at(-1)?.feeds, music); // it plays on, unheard
  speaker.play([{ voice: 'bite', pitch: 1 }]);
  assert.equal(gains.at(-1)?.feeds, sound);
  speaker.flip('music');
  assert.deepEqual([sound.gain.value, music.gain.value], [1, 1]);
  speaker.flip('sound');
  assert.deepEqual([sound.gain.value, music.gain.value, speaker.quiet], [0, 1, { sound: true, music: false }]);
  const before = gains.length;
  speaker.play([{ voice: 'bite', pitch: 1 }]);
  assert.equal(gains.length, before);
});
