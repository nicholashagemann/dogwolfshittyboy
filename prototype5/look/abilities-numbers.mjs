// Writes abilities-numbers.js: every ability, attack, call and status in figures, read from the game's rules and the balance page's words.
// node abilities-numbers.mjs [another copy of game/]. Run it again whenever a rule changes; nothing in its output is typed by hand.
import { writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
const game = process.argv[2] ? pathToFileURL(`${process.argv[2]}/`) : new URL('../../game/', import.meta.url), at = (path) => import(new URL(path, game));
const [{ AREA_IDS, STARTERS, area, species }, { BASICS, CALLS, MUTATION_IDS, STATUSES, mutation }, { RULES }, { SECRET_IDS, secret }, words] = await Promise.all(['src/rules/species.ts', 'src/rules/moves.ts', 'src/rules/balance.ts', 'src/rules/secrets.ts', 'balance/words.ts'].map(at));
const ids = [...STARTERS, ...AREA_IDS.flatMap((id) => [...area(id).prey, area(id).boss])], big = (n) => n[0].toUpperCase() + n.slice(1).replaceAll("'", '’');
const by = (key) => ids.reduce((all, id) => { (all[species(id)[key]] ??= []).push(id); return all; }, {});
const abilities = Object.fromEntries(ids.map((id) => { const { special } = species(id), { name, details } = words.abilityOf(special); return [id, { name: big(name), text: special.text, details }]; }));
const plain = (move) => words.abilityOf({ kind: 'move', text: '', move: { name: '', ...move } }).details;
const statuses = STATUSES.map((status) => ({ status, name: big(words.STATUS_WORDS[status][0]), does: words.STATUS_WORDS[status][1], lasts: words.lastsWords(status),
  animals: ids.filter((id) => { const { special } = species(id); return special.kind === 'move' && [special.move.inflict, special.move.self].includes(status); }).map((id) => { const { move } = species(id).special; return { id, self: move.self === status, from: move.ripe ?? RULES.ripe[status] }; }),
  mutations: MUTATION_IDS.map(mutation).flatMap(({ name, inflict = {}, ripe }) => Object.entries(inflict).filter(([, ill]) => ill === status).map(([move]) => `${big(name)} (${words.MOVE_NAMES[move]}, from ${ripe ?? RULES.ripe[status]} charge)`)) }));
const crosses = Object.fromEntries((SECRET_IDS ?? []).map((id) => { const { name, perks } = secret(id); return [id, { name: big(name), details: words.perksWords(perks) }]; }));
const out = { NAMES: Object.fromEntries(ids.map((id) => [id, big(species(id).name)])), CALLERS: by('call'), LEGS: by('legs'), ABILITIES: abilities, STATUSES: statuses, CROSSES: crosses,
  ATTACKS: Object.fromEntries(Object.entries(BASICS).map(([id, move]) => [id, plain(move)])), CALLS: Object.fromEntries(Object.entries(CALLS).map(([id, move]) => [id, plain(move).slice(1)])), SHIFT: RULES.shift };
writeFileSync(new URL('abilities-numbers.js', import.meta.url), `// Made by abilities-numbers.mjs from the game's rules. Do not edit.\n${Object.entries(out).map(([name, value]) => `export const ${name} = ${JSON.stringify(value, null, 1)};`).join('\n')}\n`);
