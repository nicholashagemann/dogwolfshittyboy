// Writes abilities-who.js: which animals have which call and leg attack, read from the game's rules. Run it again when they change.
import { writeFileSync } from 'node:fs';
const { AREA_IDS, STARTERS, area, species } = await import('../../game/src/rules/species.ts');
const ids = [...STARTERS, ...AREA_IDS.flatMap((id) => [...area(id).prey, area(id).boss])], by = (key) => ids.reduce((all, id) => { (all[species(id)[key]] ??= []).push(id); return all; }, {});
const name = (n) => n[0].toUpperCase() + n.slice(1);
writeFileSync(new URL('abilities-who.js', import.meta.url), `// Made by abilities-who.mjs from the game's rules.\nexport const NAMES = ${JSON.stringify(Object.fromEntries(ids.map((id) => [id, name(species(id).name)])))};\nexport const CALLS = ${JSON.stringify(by('call'))};\nexport const LEGS = ${JSON.stringify(by('legs'))};\n`);
