import { RATE, toneFor } from './samples.ts';
import type { Library } from './samples.ts';

// The mixer. The tape is a ring as long as the loop: whatever rings on past the end comes round again at the start, so there is no join to hear.
export type Tape = { readonly left: Float32Array; readonly right: Float32Array };
export const blank = (length: number): Tape => ({ left: new Float32Array(length), right: new Float32Array(length) });
type Strike = { readonly at: number; readonly loud: number; readonly pan: number }; // at: seconds; pan: -1 left to 1 right

const lay = ({ left, right }: Tape, sound: Float32Array, { at, loud, pan }: Strike): void => {
  const [from, l, r] = [Math.round(at * RATE), loud * Math.sqrt((1 - pan) / 2), loud * Math.sqrt((1 + pan) / 2)];
  for (let i = 0; i < sound.length; i++) {
    const k = (from + i) % left.length;
    const value = sound[i] ?? 0;
    left[k] = (left[k] ?? 0) + value * l;
    right[k] = (right[k] ?? 0) + value * r;
  }
};

const rateFor = (key: number): number => 440 * 2 ** ((key - 69) / 12);
export type Played = Strike & { readonly key: number; readonly length: number; readonly force?: number; readonly sour?: number }; // sour: how far it wavers out of tune
export const bow = (tape: Tape, library: Library, instrument: string, { key, length, force = 70, sour = 0, ...strike }: Played): void => {
  const tone = toneFor(library, instrument, key, force);
  const release = instrument === 'harp' ? 1.2 : 0.22;
  const step = (2 ** ((key - tone.key) / 12) * tone.rate) / RATE;
  const whole = Math.floor((length + release) * RATE);
  if (instrument !== 'harp' && whole * step > tone.data.length) throw new Error(`${instrument} runs out of breath on ${key} after ${(tone.data.length / step / RATE).toFixed(1)} s`);
  const out = new Float32Array(Math.min(whole, Math.floor((tone.data.length - 2) / step)));
  let place = 0;
  for (let i = 0; i < out.length; i++) {
    const [k, part] = [Math.floor(place), place % 1];
    const fade = Math.min(1, (out.length - i) / (release * RATE));
    out[i] = ((tone.data[k] ?? 0) * (1 - part) + (tone.data[k + 1] ?? 0) * part) * fade * fade;
    place += step * (1 + sour * Math.sin((i / RATE) * 5.2) * 0.012);
  }
  lay(tape, out, strike);
};

// ---------- what the orchestra has not got ----------
type Voice = (t: number, cycle: number, noise: number) => number; // t in seconds, cycle in turns
const make = (seconds: number, key: number, voice: Voice, slide = 1): Float32Array => {
  let [cycle, seed] = [0, 9871];
  return Float32Array.from({ length: Math.floor(seconds * RATE) }, (_, i) => {
    const t = i / RATE;
    seed = (seed * 16807) % 2147483647;
    cycle += (rateFor(key) * (1 + (slide - 1) * Math.exp(-t * 28))) / RATE;
    return voice(t, cycle, seed / 1073741823.5 - 1) * Math.min(1, (seconds - t) * 60) * Math.min(1, t * 900);
  });
};
const sine = (cycle: number): number => Math.sin(cycle * Math.PI * 2);
const triangle = (cycle: number): number => 1 - 4 * Math.abs((cycle % 1) - 0.5);
export type Drum = 'kick' | 'snare' | 'hat' | 'tom' | 'shaker' | 'boom';
const bright = (sound: Float32Array): Float32Array => sound.map((value, i) => (value - (sound[i - 1] ?? 0)) * 0.6);
const DRUMS: Readonly<Record<Drum, Float32Array>> = {
  kick: make(0.3, 31, (t, cycle, noise) => sine(cycle) * Math.exp(-t * 11) + noise * 0.25 * Math.exp(-t * 180), 4),
  tom: make(0.3, 43, (t, cycle) => sine(cycle) * Math.exp(-t * 13) * 0.8, 1.7),
  boom: make(1.1, 26, (t, cycle, noise) => Math.tanh(sine(cycle) * 1.8) * 0.7 * Math.exp(-t * 4.2) + noise * 0.2 * Math.exp(-t * 60), 2.6), // a great drum, hit rarely
  snare: make(0.22, 55, (t, cycle, noise) => sine(cycle) * 0.35 * Math.exp(-t * 24) + noise * 0.55 * Math.exp(-t * 19), 1.5),
  hat: bright(make(0.06, 60, (t, _, noise) => noise * 0.5 * Math.exp(-t * 75))),
  shaker: bright(make(0.12, 60, (t, _, noise) => noise * 0.35 * Math.sin(Math.min(1, t / 0.09) * Math.PI))),
};
export const drum = (tape: Tape, name: Drum, strike: Strike): void => { lay(tape, DRUMS[name], strike); };

const VOICES = {
  bass: (t, cycle) => triangle(cycle) * 0.55 * Math.exp(-t * 1.6) + (cycle % 1 < 0.25 ? 0.12 : -0.04),
  growl: (t, cycle) => Math.tanh(((cycle % 1) * 2 - 1 + ((cycle * 1.007) % 1) * 2 - 1) * 1.6) * 0.34 * Math.exp(-t * 1.2),
  pluck: (t, cycle) => sine(cycle) * 0.5 * Math.exp(-t * 7) + sine(cycle * 4) * 0.16 * Math.exp(-t * 26),
  bell: (t, cycle) => sine(cycle + 0.35 * sine(cycle * 3.5) * Math.exp(-t * 3)) * 0.3 * Math.exp(-t * 2.2),
  drone: (t, cycle) => (sine(cycle) + sine(cycle * 1.004) + 0.4 * triangle(cycle * 2.003)) * 0.2 * Math.min(1, t * 2),
} as const satisfies Record<string, Voice>;
const MADE = new Map<string, Float32Array>();
export const play = (tape: Tape, voice: keyof typeof VOICES, { key, length, ...strike }: Played): void => {
  const name = `${voice} ${key} ${length.toFixed(3)}`;
  const sound = MADE.get(name) ?? make(length, key, VOICES[voice]);
  MADE.set(name, sound);
  lay(tape, sound, strike);
};

// ---------- the room, and the level ----------
const COMBS = [1557, 1617, 1491, 1422] as const;
const echo = (dry: Float32Array, offset: number, size: number): Float32Array => {
  const wet = new Float32Array(dry.length);
  for (const comb of COMBS) {
    const ring = new Float32Array(comb + offset);
    let dull = 0;
    // Round twice: by the second time the room is already full of the end of the loop.
    for (let i = 0; i < dry.length * 2; i++) {
      const old = ring[i % ring.length] ?? 0;
      dull = old * 0.6 + dull * 0.4;
      ring[i % ring.length] = (dry[i % dry.length] ?? 0) + dull * size;
      if (i >= dry.length) wet[i - dry.length] = (wet[i - dry.length] ?? 0) + old * 0.25;
    }
  }
  return wet;
};
export const room = ({ left, right }: Tape, size: number, amount: number): Tape => {
  const [wetLeft, wetRight] = [echo(left, 0, size), echo(right, 23, size)];
  return { left: left.map((value, i) => value + (wetLeft[i] ?? 0) * amount), right: right.map((value, i) => value + (wetRight[i] ?? 0) * amount) };
};

const LOUDNESS = 0.13;
const bend = (value: number): number => Math.tanh(value * 1.1) / 1.1; // rounds off the peaks instead of clipping them
export const level = ({ left, right }: Tape): Tape => {
  const loud = Math.sqrt(left.reduce((sum, value, i) => sum + (value * value + (right[i] ?? 0) ** 2) / 2, 0) / left.length);
  const once = (gain: number): Tape => ({ left: left.map((value) => bend(value * gain)), right: right.map((value) => bend(value * gain)) });
  const { left: l, right: r } = once(LOUDNESS / loud);
  const now = Math.sqrt(l.reduce((sum, value, i) => sum + (value * value + (r[i] ?? 0) ** 2) / 2, 0) / l.length);
  return once((LOUDNESS / loud) * (LOUDNESS / now)); // rounding off takes a little away, so put it back
};
