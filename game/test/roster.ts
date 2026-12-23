// Writes ANIMALS.md from the game's own data: `npm run roster`. Everything from the achievements down is written by hand, and kept.
import { readFileSync, writeFileSync } from 'node:fs';
import { mutation, MUTATION_IDS } from '../src/rules/moves.ts';
import { secret, SECRET_IDS } from '../src/rules/secrets.ts';
import { area, AREA_IDS, species, STARTERS, STATS } from '../src/rules/species.ts';
import type { SecretId } from '../src/rules/secrets.ts';
import type { SpeciesId } from '../src/rules/species.ts';

const GRADES = ['none', 'VL', 'L', 'M', 'H', 'VH', 'MAX'];
const titled = (words: string): string => words.charAt(0).toUpperCase() + words.slice(1);
const table = (head: readonly string[], rows: readonly (readonly string[])[]): string =>
  [head, head.map(() => '---'), ...rows].map((cells) => `| ${cells.join(' | ')} |`).join('\n');

const animalRow = (id: SpeciesId, boss: SpeciesId | null): string[] => {
  const { name, stats, legs, special } = species(id);
  const ability = special.kind === 'move' ? special.move.name : `${special.name}*`;
  return [id === boss ? `**${titled(name)}** (boss)` : titled(name), ...STATS.map((stat) => GRADES[stats[stat]] ?? '?'), legs, `${titled(ability)}: ${special.text}`];
};
const animals = (ids: readonly SpeciesId[], boss: SpeciesId | null = null): string =>
  table(['Animal', ...STATS.map(titled), 'Leg attack', 'Ability'], ids.map((id) => animalRow(id, boss)));

const secretRow = (id: SecretId): string[] => {
  const { pair, name, line, ability, text } = secret(id);
  return [pair.map((each) => titled(species(each).name)).join(' + '), titled(name), ...STATS.map((_, i) => GRADES[Number(line[i])] ?? '?'), `${titled(ability)}: ${text}`];
};

const FILE = new URL('../../ANIMALS.md', import.meta.url);
const HAND = '## Achievements';
const old = readFileSync(FILE, 'utf8');
if (!old.includes(HAND)) throw new Error(`ANIMALS.md has no "${HAND}", so there is nothing to keep`);

writeFileSync(FILE, `${[
  '# Animals and mutations',
  'Made from the game by `npm run roster`; change `game/src/rules/`, not this file. The roster is locked at 48.',
  'VL very low, L low, M medium, H high, VH very high, MAX the most of any animal. * = always on, no button. Special moves need at least 3 charge.',
  '## Starters', animals(STARTERS),
  ...AREA_IDS.map(area).flatMap(({ name, mutated, prey, boss }) => [`## ${titled(name)} (${mutated.split(' ').map(titled).join(' ')} when mutated)`, animals([...prey, boss], boss)]),
  '## Mutations', 'One for each part, plus the senses and the reflexes.',
  table(['Grows on', 'Mutation', 'Effect'], MUTATION_IDS.map(mutation).map(({ part, name, text }) => [titled(part), titled(name), text])),
  '## Secrets', 'Every cross of the pair is one. It has its own ability and fixed stats, in place of its parents\'. The lab shows ??? until one has been made.',
  table(['Pair', 'Secret', ...STATS.map(titled), 'Ability'], SECRET_IDS.map(secretRow)),
  old.slice(old.indexOf(HAND)).trimEnd(),
].join('\n\n')}\n`);
