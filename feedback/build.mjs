// Builds the feedback page into feedback/site: the page itself, the sprites from prototype5, and the game's real rules with their types stripped.
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';
const root = new URL('..', import.meta.url), site = new URL('./site/', import.meta.url);
rmSync(site, { recursive: true, force: true });
for (const dir of ['', 'rules', 'art']) mkdirSync(new URL(`${dir}/`, site), { recursive: true });
const strip = (from, to) => writeFileSync(new URL(to, site), stripTypeScriptTypes(readFileSync(new URL(from, root), 'utf8')).replace(/(from '[^']+)\.ts'/g, "$1.js'").replace(/[ \t]+$/gm, ''));
for (const name of ['balance', 'creature', 'moves', 'rng', 'secrets', 'species']) strip(`game/src/rules/${name}.ts`, `rules/${name}.js`);
for (const name of ['motion', 'motions']) strip(`game/src/ui/${name}.ts`, `art/${name}.js`);
for (const name of ['beast', 'animals', 'animals-b', 'hybrid', 'looks', 'mutations', 'unique', 'unique-b', 'lick']) cpSync(new URL(`prototype5/${name}.js`, root), new URL(`art/${name}.js`, site));
for (const name of ['index.html', 'app.js', 'notes.js', 'stage.js', 'content.js', 'style.css']) cpSync(new URL(`src/${name}`, import.meta.url), new URL(name, site));
cpSync(new URL('src/pictures/', import.meta.url), new URL('pictures/', site), { recursive: true }); // before and after, drawn once by older and finer versions of the engine
