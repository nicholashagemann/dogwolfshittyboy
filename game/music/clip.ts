import { RATE } from './samples.ts';

// Cuts one sound out of recordings: each layer starts where it is first heard, and the whole fades out before its end.
type Layer = { readonly file: string; readonly from?: number; readonly rate?: number; readonly loud?: number; readonly at?: number };
export type Clip = { readonly seconds: number; readonly layers: readonly Layer[] };
export type Recording = { readonly data: Float32Array; readonly rate: number };

const peakOf = (data: Float32Array): number => data.reduce((most, value) => Math.max(most, Math.abs(value)), 0);

// Wind and handling rumble sit below anything an animal says.
const withoutRumble = (data: Float32Array, rate: number): Float32Array => {
  const keep = 1 - (2 * Math.PI * 45) / rate;
  let [last, out] = [0, 0];
  return data.map((value) => {
    out = keep * (out + value - last);
    last = value;
    return out;
  });
};

const layer = ({ data, rate }: Recording, { from = 0, rate: speed = 1, loud = 1 }: Layer, seconds: number): Float32Array => {
  const step = (rate * speed) / RATE;
  const start = Math.floor(from * rate);
  const piece = withoutRumble(data.subarray(start, start + Math.ceil((seconds + 0.6) * RATE * step) + 2), rate);
  const top = peakOf(piece.subarray(0, Math.floor(seconds * rate * speed)));
  const onset = Math.max(0, piece.findIndex((value) => Math.abs(value) > top * 0.15) - Math.floor(rate * 0.004));
  return Float32Array.from({ length: Math.floor(seconds * RATE) }, (_, i) => {
    const place = onset + i * step;
    const [k, part] = [Math.floor(place), place % 1];
    return (((piece[k] ?? 0) * (1 - part) + (piece[k + 1] ?? 0) * part) / top) * loud;
  });
};

// Equally loud to the ear, but never so loud that it crackles.
const LOUD = 0.2;
const leveled = (data: Float32Array): Float32Array => {
  const windows = Array.from({ length: Math.ceil(data.length / 2205) }, (_, i) => {
    const part = data.subarray(i * 2205, (i + 1) * 2205);
    return Math.sqrt(part.reduce((sum, value) => sum + value * value, 0) / part.length);
  });
  const gain = Math.min(LOUD / Math.max(...windows), 2.2 / peakOf(data));
  return data.map((value) => 0.95 * Math.tanh((value * gain) / 0.95)); // the sharpest peaks are rounded, not cut
};

export const clip = ({ seconds, layers }: Clip, open: (file: string) => Recording): Float32Array => {
  const out = new Float32Array(Math.floor(seconds * RATE));
  for (const each of layers) {
    const late = Math.floor((each.at ?? 0) * RATE);
    layer(open(each.file), each, seconds).forEach((value, i) => { if (i + late < out.length) out[i + late] = (out[i + late] ?? 0) + value; });
  }
  const tail = Math.min(0.35, seconds * 0.35) * RATE;
  return leveled(out).map((value, i) => value * Math.min(1, i / 90) * Math.min(1, (out.length - i) / tail) ** 1.5);
};
