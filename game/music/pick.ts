import { copyFileSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { PICKED } from '../src/sound/picked.ts';
import type { Picks } from '../src/sound/picks.ts';
import { creditsFor, picksAfter, readChoices, withCredits } from './choices.ts';

// Puts what was chosen on the listening page into the game: `pbpaste | npm run pick`. A line it does not know stops it before anything changes.
const at = (path: string): string => new URL(path, import.meta.url).pathname;
const [LIST, LICENCES, SOUNDS, MUSIC] = [at('../src/sound/picked.ts'), at('../public/licences.txt'), at('../public/sounds/picked/'), at('../public/music/')];
const { files, kept, wanted, wrong } = readChoices(readFileSync(0, 'utf8'));
if (wrong.length > 0 || files.size + kept.length + wanted.length === 0) {
  console.error(['Nothing was changed. These lines are not from the listening page:', ...wrong.map((line) => `  ${line}`)].join('\n'));
  process.exit(1);
}

const quoted = (words: string): string => `'${words}'`;
const block = (name: string, lines: readonly string[]): string => (lines.length === 0 ? `  ${name}: {},` : `  ${name}: {\n${lines.map((line) => `    ${line},\n`).join('')}  },`);
const listed = ({ sounds, tunes }: Picks): string => [
  block('sounds', Object.entries(sounds).map(([slot, from]) => `${quoted(slot)}: ${quoted(from)}`)),
  block('tunes', Object.entries(tunes).map(([id, { from, seconds }]) => `${id}: { from: ${quoted(from)}, seconds: ${seconds.toFixed(6)} }`)),
].join('\n');
const picks = picksAfter(PICKED, files);
rmSync(SOUNDS, { recursive: true, force: true });
if (Object.keys(picks.sounds).length > 0) mkdirSync(SOUNDS, { recursive: true });
for (const [slot, from] of Object.entries(picks.sounds)) copyFileSync(at(from), `${SOUNDS}${slot}.mp3`);
for (const old of readdirSync(MUSIC).filter((file) => file.startsWith('home-'))) rmSync(MUSIC + old);
for (const [id, { from }] of Object.entries(picks.tunes)) copyFileSync(at(from), `${MUSIC}home-${id}.mp3`);
const [head = ''] = readFileSync(LIST, 'utf8').split(/^ {2}sounds: /m);
writeFileSync(LIST, `${head}${listed(picks)}\n};\n`);
const credits = creditsFor(picks, readFileSync(at('finds/CREDITS.md'), 'utf8'));
writeFileSync(LICENCES, withCredits(readFileSync(LICENCES, 'utf8'), credits));

const count = (all: readonly unknown[], one: string, more = `${one}s`): string => `${all.length} ${all.length === 1 ? one : more}`;
console.log(`${count([...files], 'new file')} in the game, ${count(kept, 'row')} left as they were, ${count(credits.match(/^CC BY/gm) ?? [], 'credit')} shown.`);
if (wanted.length > 0) console.log(['Still to find:', ...wanted.map((name) => `  ${name}`)].join('\n'));
