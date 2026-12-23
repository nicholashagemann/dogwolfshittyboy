import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { AREA_IDS } from '../src/rules/species.ts';
import type { AreaId } from '../src/rules/species.ts';
import { lengthOf, perform } from './arrange.ts';
import { playHome } from './calm.ts';
import { fileOf, HOME_IDS, HOMES } from './homes.ts';
import { MARGIN, mp3, peakOf, readLibrary } from './press.ts';
import { RATE } from './samples.ts';
import { SCORES, VERSIONS } from './scores.ts';
import type { Version } from './scores.ts';

// Plays every tune and writes it to `public/music`. Needs the folder of samples as its first argument; more arguments pick areas. `homes` plays the candidates for the homes into `music/others` instead.
const [folder = '', ...only] = process.argv.slice(2);
const OUT = new URL('../public/music/', import.meta.url).pathname;

const nameOf = (id: AreaId, version: Version): string => {
  const [when = '', boss] = version.split(' ');
  return [when, id, ...(boss === undefined ? [] : [boss])].join(' ');
};
const lengths = VERSIONS.flatMap((version) => AREA_IDS.map((id) => `  '${nameOf(id, version)}': ${(lengthOf(SCORES[id], version) / RATE).toFixed(6)},`));
const LIST = new URL('../src/sound/loops.ts', import.meta.url);
const list = `// Written by music/render.ts: how long each tune is before it starts again, in seconds, and how much of the file comes before that.\nexport const MARGIN = ${MARGIN};\nexport const LOOPS = {\n${lengths.join('\n')}\n} as const;\n`;
if (readFileSync(LIST, 'utf8') !== list) writeFileSync(LIST, list); // a file that did not change should not reload the game

mkdirSync(OUT, { recursive: true });
const library = readLibrary(folder);
for (const id of AREA_IDS.filter((each) => only.length === 0 || only.includes(each))) for (const version of VERSIONS) {
  const name = nameOf(id, version).replaceAll(' ', '-');
  const start = performance.now();
  const tape = perform(SCORES[id], version, library);
  writeFileSync(`${OUT}${name}.mp3`, mp3(tape));
  console.log(name.padEnd(24), `${(lengthOf(SCORES[id], version) / RATE).toFixed(2)} s, peak ${peakOf(tape).toFixed(2)}, made in ${((performance.now() - start) / 1000).toFixed(1)} s`);
}

const OTHERS = new URL('others/', import.meta.url).pathname;
if (only.includes('homes')) for (const id of HOME_IDS) for (const [i, home] of HOMES[id].entries()) {
  const tape = playHome(home, library);
  writeFileSync(`${OTHERS}${fileOf(id, i)}`, mp3(tape));
  console.log(fileOf(id, i).padEnd(24), `${(tape.left.length / RATE).toFixed(2)} s, peak ${peakOf(tape).toFixed(2)}`);
}
