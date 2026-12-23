import { MARGIN } from './loops.ts';
import type { Tune } from './tracks.ts';
import { VOICE_NAMES } from './voices.ts';
import type { Cue } from './voices.ts';
import { picked, soundFile } from './picks.ts';

// The only part that touches the browser's sound. Browsers stay silent until the first press, so it wakes up then.
const LOUDNESS = { sounds: 0.45, music: 0.35 };
const FADE = 0.8; // seconds for one tune to give way to the next

// What can be turned off on its own.
export type Channel = 'sound' | 'music';
export type Quiet = Readonly<Record<Channel, boolean>>;
type Sound = { readonly buffer: AudioBuffer; readonly from: number }; // from: where it really starts, in seconds
// Compressed sound begins with a moment of silence, which would make every blow land late.
const startOf = (buffer: AudioBuffer): number => Math.max(0, buffer.getChannelData(0).findIndex((value) => Math.abs(value) > 0.02) / buffer.sampleRate - 0.003);

export class Speaker {
  private context: AudioContext | null = null;
  private taps: Readonly<Record<Channel, GainNode>> | null = null; // everything heard runs through one of the two
  private readonly sounds = new Map<string, Sound>();
  private playing: (Tune & { readonly source: AudioBufferSourceNode; readonly gain: GainNode }) | null = null;
  private wanted: Tune | null = null;
  private loading = '';
  private readonly base: string;
  private hushed: Quiet;

  constructor(quiet: Quiet = { sound: false, music: false }, base = '/') {
    this.hushed = quiet;
    this.base = base;
  }

  get quiet(): Quiet {
    return this.hushed;
  }

  wake(): void {
    if (this.context === null) {
      this.context = new AudioContext();
      this.taps = { sound: this.tap(this.context, 'sound'), music: this.tap(this.context, 'music') };
      void this.fetchSounds(this.context);
    }
    if (this.context.state !== 'running') void this.context.resume();
    this.music(this.wanted);
  }

  // On if it was off, off if it was on. A tune plays on unheard, so it is still in its place when it comes back.
  flip(channel: Channel): void {
    this.hushed = { ...this.hushed, [channel]: !this.hushed[channel] };
    if (this.context !== null) this.taps?.[channel].gain.setTargetAtTime(this.hushed[channel] ? 0 : 1, this.context.currentTime, 0.02);
  }

  private tap(context: AudioContext, channel: Channel): GainNode {
    const tap = context.createGain();
    tap.gain.value = this.hushed[channel] ? 0 : 1;
    tap.connect(context.destination);
    return tap;
  }

  play(cues: readonly Cue[]): void {
    const { context, taps } = this;
    if (context === null || taps === null || this.hushed.sound) return;
    for (const { voice, pitch, late = 0, loud = 1 } of cues) {
      const sound = this.sounds.get(voice);
      if (sound === undefined) continue; // not here yet
      const source = context.createBufferSource();
      const gain = context.createGain();
      gain.gain.value = LOUDNESS.sounds * loud;
      source.buffer = sound.buffer;
      source.playbackRate.value = pitch;
      source.connect(gain).connect(taps.sound);
      source.start(context.currentTime + late, sound.from);
    }
  }

  private read(context: AudioContext, file: string): Promise<AudioBuffer | null> {
    return fetch(`${this.base}${file}`).then((answer) => answer.arrayBuffer()).then((bytes) => context.decodeAudioData(bytes)).catch(() => null);
  }

  private async fetchSounds(context: AudioContext): Promise<void> {
    await Promise.all([...new Set([...VOICE_NAMES, ...picked])].map(async (voice) => {
      const buffer = await this.read(context, soundFile(voice));
      if (buffer !== null) this.sounds.set(voice, { buffer, from: startOf(buffer) });
    }));
  }

  // Asking for the tune that is already playing changes nothing, so this can be called all the time.
  music(tune: Tune | null): void {
    this.wanted = tune;
    const { context } = this;
    if (context === null) return;
    if (tune === null) {
      this.fadeOut(context);
      return;
    }
    if (this.playing?.file === tune.file) {
      this.level(context, tune);
      return;
    }
    if (this.loading === tune.file) return;
    this.loading = tune.file;
    void this.start(context, tune);
  }

  // The same tune goes on where it is, only softer or louder.
  private level({ currentTime }: AudioContext, { loud = 1 }: Tune): void {
    if (this.playing === null || this.playing.loud === loud) return;
    const { gain } = this.playing;
    this.playing = { ...this.playing, loud };
    gain.gain.cancelScheduledValues(currentTime);
    gain.gain.setTargetAtTime(LOUDNESS.music * loud, currentTime, FADE / 4);
  }

  // The music draws back for a moment under a great blow.
  dip(): void {
    if (this.context === null || this.playing === null) return;
    const { currentTime } = this.context;
    const { gain: { gain }, loud = 1 } = this.playing;
    gain.setTargetAtTime(LOUDNESS.music * loud * 0.25, currentTime, 0.02);
    gain.setTargetAtTime(LOUDNESS.music * loud, currentTime + 0.5, 0.3);
  }

  // The last tune plays until the next one is here. A missing or broken file is silence. It is not asked for again until another tune has been.
  private async start(context: AudioContext, tune: Tune): Promise<void> {
    const buffer = await this.read(context, tune.file);
    if (buffer !== null && this.loading === tune.file) this.loading = '';
    // By now another tune may be wanted, or this one may have been asked for twice and be playing already.
    if (this.wanted?.file !== tune.file || this.playing?.file === tune.file) return;
    this.fadeOut(context);
    if (buffer !== null) this.loop(context, buffer, this.wanted, 0);
  }

  // For the listening page: hear the moment where the tune starts again without waiting for it.
  nearEnd(seconds: number): void {
    const { context, playing } = this;
    const buffer = playing?.source.buffer ?? null;
    if (context === null || playing === null || buffer === null) return;
    this.fadeOut(context);
    this.loop(context, buffer, playing, playing.seconds - seconds);
  }

  private loop(context: AudioContext, buffer: AudioBuffer, { file, seconds, loud = 1 }: Tune, from: number): void {
    if (this.taps === null) return;
    const source = context.createBufferSource();
    const gain = context.createGain();
    Object.assign(source, { buffer, loop: true, loopStart: MARGIN, loopEnd: MARGIN + seconds });
    gain.gain.value = 0;
    gain.gain.setTargetAtTime(LOUDNESS.music * loud, context.currentTime, FADE / 4); // unlike a ramp, this can be turned round halfway without a jump
    source.connect(gain).connect(this.taps.music);
    source.start(0, MARGIN + from);
    this.playing = { file, seconds, loud, source, gain };
  }

  private fadeOut({ currentTime }: AudioContext): void {
    if (this.playing === null) return;
    const { source, gain } = this.playing;
    this.playing = null;
    gain.gain.cancelScheduledValues(currentTime);
    gain.gain.setTargetAtTime(0, currentTime, FADE / 4);
    source.stop(currentTime + FADE * 2);
  }
}
