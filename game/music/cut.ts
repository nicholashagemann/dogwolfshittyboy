import { mkdirSync, writeFileSync } from 'node:fs';
import { createMp3Encoder } from 'wasm-media-encoders';
import { clip } from './clip.ts';
import type { Recording } from './clip.ts';
import { RECIPES } from './recipes.ts';
import { RATE, readWav } from './samples.ts';

// Cuts every sound of the game from the takes and writes it to `public/sounds`. More arguments pick sounds.
const only = process.argv.slice(2);
const OUT = new URL('../public/sounds/', import.meta.url).pathname;
const TAKES = new URL('takes/', import.meta.url).pathname;
const encoder = await createMp3Encoder();
const known = new Map<string, Recording>();
const open = (file: string): Recording => {
  const take = known.get(file) ?? readWav(`${TAKES}${file}.wav`);
  known.set(file, take);
  return take;
};

mkdirSync(OUT, { recursive: true });
for (const [name, recipe] of Object.entries(RECIPES).filter(([each]) => only.length === 0 || only.includes(each))) {
  encoder.configure({ sampleRate: RATE, channels: 1, vbrQuality: 3 });
  const body = Uint8Array.from(encoder.encode([clip(recipe, open)])); // copied, because the encoder uses its memory again
  writeFileSync(`${OUT}${name}.mp3`, Buffer.concat([body, encoder.finalize()]));
}
