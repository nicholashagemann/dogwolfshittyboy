import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { createMp3Encoder } from 'wasm-media-encoders';
import { clip } from './clip.ts';
import type { Clip, Recording } from './clip.ts';
import { RECIPES } from './recipes.ts';
import { RATE, readWav } from './samples.ts';
import { SPARES } from './spares.ts';

// Cuts every sound of the game from the takes and writes it to `public/sounds`. More arguments pick sounds.
// `spares` cuts the recordings that stand by instead, for the listening page only.
const only = process.argv.slice(2);
const folder = (path: string): string => new URL(path, import.meta.url).pathname;
const OUT = folder('../public/sounds/');
const encoder = await createMp3Encoder();
const known = new Map<string, Recording>();
const open = (file: string): Recording => {
  const take = known.get(file) ?? readWav([folder(`takes/${file}.wav`), folder(`spares/${file}.wav`)].find(existsSync) ?? file);
  known.set(file, take);
  return take;
};

const cut = (recipe: Clip, file: string): void => {
  encoder.configure({ sampleRate: RATE, channels: 1, vbrQuality: 3 });
  const body = Uint8Array.from(encoder.encode([clip(recipe, open)])); // copied, because the encoder uses its memory again
  writeFileSync(file, Buffer.concat([body, encoder.finalize()]));
};

mkdirSync(OUT, { recursive: true });
if (only[0] === 'spares') for (const [name, spares] of Object.entries(SPARES)) for (const [i, spare] of spares.entries()) cut(spare, folder(`others/${name}-spare-${i + 1}.mp3`));
else for (const [name, recipe] of Object.entries(RECIPES)) if (only.length === 0 || only.includes(name)) cut(recipe, `${OUT}${name}.mp3`);
