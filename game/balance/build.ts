import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { historyOf } from './history.ts';
import { pageOf } from './page.ts';
import { results } from './results.ts';

// `npm run balance-page` writes the balance page from the rules as they are now.
const FILE = new URL('dist/index.html', import.meta.url);
mkdirSync(new URL('.', FILE), { recursive: true });
writeFileSync(FILE, pageOf(results, historyOf()));
process.stdout.write(`${fileURLToPath(FILE)}\n`);
