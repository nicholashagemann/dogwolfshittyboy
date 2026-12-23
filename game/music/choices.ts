import type { HomeTune, Picks, PickedTune } from '../src/sound/picks.ts';
import { fileOf, HOME_IDS, HOMES } from './homes.ts';
import { AS_IT_IS, NONE, ROWS } from './rows.ts';
import type { Row } from './rows.ts';

// Reads what the listening page wrote down, and works out what the game should play then.
type Choices = { readonly files: ReadonlyMap<string, string>; readonly kept: readonly string[]; readonly wanted: readonly string[]; readonly wrong: readonly string[] };
const LINES = new Map<string, { readonly row: Row; readonly words: string; readonly files: readonly string[] }>(ROWS.flatMap((row) =>
  [...row.options, { words: AS_IT_IS, files: [] }, { words: NONE, files: [] }].map(({ words, files }) => [`${row.name}: ${words}`, { row, words, files }] as const)));
// A line that is not word for word one of the page's own is wrong, and so is a second one about the same row.
export const readChoices = (text: string): Choices => {
  const lines = text.split('\n').map((line) => line.trim()).filter((line) => line !== '');
  const read = lines.map((line) => ({ line, choice: LINES.get(line) }));
  const names = read.flatMap(({ choice }) => (choice === undefined ? [] : [choice.row.name]));
  const twice = names.filter((name, i) => names.indexOf(name) !== i);
  const said = (words: string): string[] => read.flatMap(({ choice }) => (choice?.words === words ? [choice.row.name] : []));
  return {
    files: new Map(read.flatMap(({ choice }) => (choice === undefined ? [] : choice.files.map((file, i) => [choice.row.slots[i] ?? '', file] as const)))),
    kept: said(AS_IT_IS), wanted: said(NONE),
    wrong: [...read.flatMap(({ line, choice }) => (choice === undefined ? [line] : [])), ...twice.map((name) => `${name}: chosen twice`)],
  };
};

const lengthOf = (from: string): number => {
  const home = HOME_IDS.flatMap((id) => HOMES[id].map((each, i) => ({ each, file: `others/${fileOf(id, i)}` }))).find(({ file }) => file === from)?.each;
  if (home === undefined) throw new Error(`no such tune: ${from}`);
  return (16 * home.bar * 30 * home.passes) / home.speed;
};
// What was picked before stays, unless there is something new for it.
export const picksAfter = (before: Picks, files: ReadonlyMap<string, string>): Picks => {
  const tunes: Partial<Record<HomeTune, PickedTune>> = { ...before.tunes };
  for (const id of HOME_IDS) {
    const from = files.get(`home-${id}`);
    if (from !== undefined) tunes[id] = { from, seconds: lengthOf(from) };
  }
  const fresh = [...files].filter(([slot]) => !slot.startsWith('home-'));
  return { sounds: Object.fromEntries([...Object.entries(before.sounds), ...fresh].toSorted(([a], [b]) => a.localeCompare(b))), tunes };
};

// The CC BY recordings among them, as the credits of the game must name them: title, maker, licence, source, and that they were changed.
const TITLE = 'Recordings of animals and blows';
export const creditsFor = ({ sounds }: Picks, credits: string): string => {
  const used = new Set(Object.values(sounds));
  const entries = credits.split('\n').flatMap((line) => {
    const [, file = '', what = '', by = '', licence = '', source = ''] = line.split(/^\| `|` \| | \| | \|$/);
    const version = /^CC BY (\d\.\d)$/.exec(licence)?.[1];
    return version === undefined || !used.has(`finds/${file}`) ? [] : [`"${what}", by ${by}\n${source}\nCC BY ${version}: https://creativecommons.org/licenses/by/${version}/`];
  });
  return entries.length === 0 ? '' : `== ${TITLE} ==\n\nChanged: cut out, cleaned and made equally loud.\n\n${[...new Set(entries)].join('\n\n')}\n`;
};
export const withCredits = (licences: string, section: string): string => {
  const others = licences.split(/^(?=== )/m).filter((each) => !each.startsWith(`== ${TITLE} ==`)).map((each) => each.trimEnd());
  return `${[...others, ...(section === '' ? [] : [section.trimEnd()])].join('\n\n')}\n`;
};
