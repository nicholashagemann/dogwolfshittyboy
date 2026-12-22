import { readFileSync } from 'node:fs';

// Real instruments: public-domain recordings (VSCO 2 CE), one note at a time, as Mirli hands them out.
export const RATE = 44100;
export type Region = { readonly file: string; readonly lokey: number; readonly hikey: number; readonly pitchKeycenter: number; readonly lovel: number; readonly hivel: number; readonly tune: number };
export type Library = Readonly<Record<string, readonly Region[]>>;
export type Tone = { readonly data: Float32Array; readonly rate: number; readonly key: number }; // mono, starting where the note starts, all equally loud

export const readWav = (file: string): { data: Float32Array; rate: number } => {
  const bytes = readFileSync(file);
  let [at, channels, rate, bits] = [12, 2, RATE, 16];
  while (at < bytes.length) {
    const [name, size] = [bytes.toString('latin1', at, at + 4), bytes.readUInt32LE(at + 4)];
    if (name === 'fmt ') [channels, rate, bits] = [bytes.readUInt16LE(at + 10), bytes.readUInt32LE(at + 12), bytes.readUInt16LE(at + 22)];
    if (name === 'data') {
      const [wide, start] = [bits / 8, at + 8];
      const frames = Math.floor(Math.min(size, bytes.length - start) / (wide * channels));
      const one = (i: number): number => bytes.readIntLE(start + i * wide, wide) / 2 ** (bits - 1);
      return { rate, data: Float32Array.from({ length: frames }, (_, i) => (one(i * channels) + one(i * channels + channels - 1)) / 2) };
    }
    at += 8 + size + (size % 2);
  }
  throw new Error(`no sound in ${file}`);
};

// Players take a moment to speak. Cut the wait, or every note would come late, and make every recording equally loud.
const LEAD = 0.004;
const trim = (data: Float32Array, rate: number): Float32Array => {
  const top = data.reduce((most, value) => Math.max(most, Math.abs(value)), 0);
  const from = Math.max(0, data.findIndex((value) => Math.abs(value) > top * 0.2) - Math.floor(LEAD * rate));
  const body = data.subarray(from, from + Math.floor(rate * 0.8));
  const loud = Math.sqrt(body.reduce((sum, value) => sum + value * value, 0) / body.length);
  return data.slice(from).map((value) => (value * 0.12) / loud);
};

const TONES = new Map<string, Tone>();
export const toneFor = (library: Library, instrument: string, key: number, force: number): Tone => {
  const region = library[instrument]?.find(({ lokey, hikey, lovel, hivel }) => key >= lokey && key <= hikey && force >= lovel && force <= hivel);
  if (region === undefined) throw new Error(`${instrument} cannot play ${key}`);
  const known = TONES.get(region.file);
  if (known !== undefined) return known;
  const { data, rate } = readWav(region.file);
  const tone = { rate, data: trim(data, rate), key: region.pitchKeycenter - region.tune / 100 };
  TONES.set(region.file, tone);
  return tone;
};
