// node make.mjs: the game's font. Big sizes come from Fredoka as dots (../sizes/glyphs50/62.json), small ones and the mended letters from small.txt. Writes font.json: { sizes: { name: { cap, glyphs: { A: [top, rows] } } } }.
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
const here = import.meta.dirname, old = JSON.parse(readFileSync(join(here, '../sizes/glyphs50/62.json'), 'utf8')), hand = {};
let part; for (const line of readFileSync(join(here, 'small.txt'), 'utf8').split('\n')) {
  if (!line || line.startsWith('# ')) continue; const head = line.match(/^\[(\w+)\]$/); if (head) { part = hand[head[1]] = {}; continue; }
  const [, letter, top, art] = line.match(/^(\S) (\d+) (\S+)$/), rows = art.split('/').flatMap((row) => { const [, dots, times = 1] = row.match(/^([#.]+?)(?:x(\d+))?$/); return Array(+times).fill(dots); });
  if (letter in part) throw new Error(`${letter} twice`); part[letter] = [+top, rows.map((row) => { if (row.length > Math.max(...rows.map((r) => r.length))) throw new Error(letter); return row.padEnd(Math.max(...rows.map((r) => r.length)), '.'); })];
}
const sizes = {}; for (const role of ['tiny', 'small', 'name', 'head', 'title', 'big']) {
  const made = structuredClone(old.dots[old.roles[`50 ${role}`]]);
  if (role in { head: 1, title: 1, big: 1 }) { const [top, rows] = made['3']; made['3'] = [top, rows.map((row, i) => (i < rows.length / 2 ? rows[rows.length - 1 - i] : row))]; } // its top was droopy: now the bottom, mirrored
  const glyphs = role === 'small' || role === 'tiny' ? hand[role] : { ...made, ...hand[role] }; sizes[role] = { cap: glyphs.H[1].length, glyphs };
}
{ const glyphs = JSON.parse(readFileSync(join(here, 'huge.json'), 'utf8')); sizes.huge = { cap: glyphs.E[1].length, glyphs }; } // only what Extinct and Apex need, see huge.py
writeFileSync(join(here, 'font.json'), JSON.stringify({ sizes })); console.log(Object.entries(sizes).map(([k, { cap, glyphs }]) => `${k}: capitals ${cap} dots, ${Object.keys(glyphs).length} letters`).join('\n'));
