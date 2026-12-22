import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createMp3Encoder } from 'wasm-media-encoders';
import { AREA_IDS } from '../src/rules/species.ts';
import type { AreaId } from '../src/rules/species.ts';
import type { Tape } from './band.ts';
import { lengthOf, perform } from './arrange.ts';
import { RATE } from './samples.ts';
import type { Library, Region } from './samples.ts';
import { SCORES, VERSIONS } from './scores.ts';
import type { Version } from './scores.ts';

// Plays every tune and writes it to `public/music`. Needs the folder of samples as its first argument; more arguments pick areas.
// Compressed sound always gains a little silence at the front, so each file starts before the loop and runs on after it.
const MARGIN = 0.25;
const [folder = '', ...only] = process.argv.slice(2);
const OUT = new URL('../public/music/', import.meta.url).pathname;

const isLibrary = (value: unknown): value is Record<string, Region[]> => typeof value === 'object' && value !== null;
const readLibrary = (): Library => {
  const found: unknown = JSON.parse(readFileSync(`${folder}/regions.json`, 'utf8'));
  if (!isLibrary(found)) throw new Error('no instruments');
  return Object.fromEntries(Object.entries(found).map(([name, regions]) => [name, regions.map((region) => ({ ...region, file: `${folder}/${region.file.replace(/^music\//, '')}` }))]));
};
// MP3, because every browser plays it and a shared page may carry it.
const encoder = await createMp3Encoder();
const mp3 = ({ left, right }: Tape): Uint8Array => {
  const margin = Math.round(MARGIN * RATE);
  const around = (side: Float32Array): Float32Array => Float32Array.from({ length: side.length + margin * 2 }, (_, i) => side[(i - margin + side.length) % side.length] ?? 0);
  encoder.configure({ sampleRate: RATE, channels: 2, vbrQuality: 4 });
  const body = Uint8Array.from(encoder.encode([around(left), around(right)])); // copied, because the encoder uses its memory again
  return Buffer.concat([body, encoder.finalize()]);
};

const nameOf = (id: AreaId, version: Version): string => {
  const [when = '', boss] = version.split(' ');
  return [when, id, ...(boss === undefined ? [] : [boss])].join(' ');
};
const lengths = VERSIONS.flatMap((version) => AREA_IDS.map((id) => `  '${nameOf(id, version)}': ${(lengthOf(SCORES[id], version) / RATE).toFixed(6)},`));
const LIST = new URL('../src/sound/loops.ts', import.meta.url);
const list = `// Written by music/render.ts: how long each tune is before it starts again, in seconds, and how much of the file comes before that.\nexport const MARGIN = ${MARGIN};\nexport const LOOPS = {\n${lengths.join('\n')}\n} as const;\n`;
if (readFileSync(LIST, 'utf8') !== list) writeFileSync(LIST, list); // a file that did not change should not reload the game

mkdirSync(OUT, { recursive: true });
const library = readLibrary();
for (const id of AREA_IDS.filter((each) => only.length === 0 || only.includes(each))) for (const version of VERSIONS) {
  const name = nameOf(id, version).replaceAll(' ', '-');
  const start = performance.now();
  const tape = perform(SCORES[id], version, library);
  writeFileSync(`${OUT}${name}.mp3`, mp3(tape));
  const peak = tape.left.reduce((most, value, i) => Math.max(most, Math.abs(value), Math.abs(tape.right[i] ?? 0)), 0);
  console.log(name.padEnd(24), `${(lengthOf(SCORES[id], version) / RATE).toFixed(2)} s, peak ${peak.toFixed(2)}, made in ${((performance.now() - start) / 1000).toFixed(1)} s`);
}
