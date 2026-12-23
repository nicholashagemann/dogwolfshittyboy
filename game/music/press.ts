import { readFileSync } from 'node:fs';
import { createMp3Encoder } from 'wasm-media-encoders';
import type { Tape } from './band.ts';
import { RATE } from './samples.ts';
import type { Library, Region } from './samples.ts';

// Compressed sound always gains a little silence at the front, so each file starts before the loop and runs on after it.
export const MARGIN = 0.25;

const isLibrary = (value: unknown): value is Record<string, Region[]> => typeof value === 'object' && value !== null;
export const readLibrary = (folder: string): Library => {
  const found: unknown = JSON.parse(readFileSync(`${folder}/regions.json`, 'utf8'));
  if (!isLibrary(found)) throw new Error('no instruments');
  return Object.fromEntries(Object.entries(found).map(([name, regions]) => [name, regions.map((region) => ({ ...region, file: `${folder}/${region.file.replace(/^music\//, '')}` }))]));
};

// MP3, because every browser plays it and a shared page may carry it.
const encoder = await createMp3Encoder();
export const mp3 = ({ left, right }: Tape): Uint8Array => {
  const margin = Math.round(MARGIN * RATE);
  const around = (side: Float32Array): Float32Array => Float32Array.from({ length: side.length + margin * 2 }, (_, i) => side[(i - margin + side.length) % side.length] ?? 0);
  encoder.configure({ sampleRate: RATE, channels: 2, vbrQuality: 4 });
  const body = Uint8Array.from(encoder.encode([around(left), around(right)])); // copied, because the encoder uses its memory again
  return Buffer.concat([body, encoder.finalize()]);
};
export const peakOf = ({ left, right }: Tape): number => left.reduce((most, value, i) => Math.max(most, Math.abs(value), Math.abs(right[i] ?? 0)), 0);
