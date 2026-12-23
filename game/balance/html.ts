import { capital, round } from './words.ts';

// The few shapes the page is made of. Everything that is text goes through `text`, so nothing in the data can break the page.
export type Tone = 'good' | 'warn' | 'bad' | 'quiet';
export type Cell = { readonly html: string; readonly by?: number | string }; // by: what the column sorts on
// more: what a press on the name shows. group: the small heading it stands under until the table is sorted.
export type Row = { readonly id?: string; readonly cells: readonly Cell[]; readonly tone?: Tone | undefined; readonly kind?: string; readonly group?: string; readonly more?: readonly string[] };
export type Column = { readonly title: string; readonly number?: boolean; readonly words?: boolean; readonly list?: boolean; readonly about?: string }; // about: small, under the title. words: sentences, list: a few names; both keep some width

const MARKS: Readonly<Record<string, string>> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const text = (words: string): string => words.replaceAll(/[&<>"']/g, (mark) => MARKS[mark] ?? mark);
export const pill = (words: string, tone: Tone): string => `<span class="pill ${tone}">${text(words)}</span>`;
export const said = (words: string): Cell => ({ html: text(words), by: words.toLowerCase() });
export const counted = (value: number | null, unit = ''): Cell => (value === null ? { html: '<span class="none">not measured</span>', by: -Infinity } : { html: `${round(value)}${unit}`, by: value });
export const sentence = (items: readonly string[]): string => text(`${capital(items.join('; '))}.`);

// A name, with a word about it that is always there, and where it belongs, which shows once the groups are gone.
export const named = (name: string, about = '', from = ''): Cell =>
  ({ html: `${text(name)}${about === '' ? '' : ` <small>${text(about)}</small>`}${from === '' ? '' : ` <small class="from">${text(from)}</small>`}`, by: name.toLowerCase() });
// A picture with words beside it: a name, or a whole line about it. Both stand on the same ground.
export const pictured = (image: string, html: string): string => `<span class="beast">${image}<span>${html}</span></span>`;
export const illustrated = (image: string, cell: Cell): Cell => ({ ...cell, html: pictured(image, cell.html) });
export const detail = (name: string, html: string): string => `<p><b>${text(name)}</b> ${html}</p>`;

const head = ({ title, number = false, about = '' }: Column, sorts: boolean): string =>
  `<th scope="col"${number ? ' class="number"' : ''}>${sorts ? `<button type="button">${text(title)}</button>` : text(title)}${about === '' ? '' : `<small>${text(about)}</small>`}</th>`;
const cellOf = ({ html, by }: Cell, { number = false, words = false, list = false }: Column): string => {
  const look = [number ? 'number' : '', words ? 'words' : '', list ? 'list' : ''].filter((name) => name !== '').join(' ');
  return `${look === '' ? '' : ` class="${look}"`}${by === undefined ? '' : ` data-by="${text(String(by))}"`}>${html}`;
};
// Every row is a body of its own, so that what it unfolds stays with it when the table is sorted.
const row = (columns: readonly Column[], { id, cells: [first, ...rest], tone, kind, more }: Row): string => {
  const given = [id === undefined ? '' : ` id="${text(id)}"`, tone === undefined ? '' : ` class="${tone}"`, kind === undefined ? '' : ` data-kind="${text(kind)}"`].join('');
  const name = first === undefined || more === undefined ? first : { ...first, html: `<button type="button" class="name" aria-expanded="false">${first.html}</button>` };
  const shown = [name === undefined ? '' : `<th scope="row"${cellOf(name, { title: '' })}</th>`, ...rest.map((cell, i) => `<td${cellOf(cell, columns[i + 1] ?? { title: '' })}</td>`)].join('');
  const folded = more === undefined ? '' : `<tr class="more" hidden><td colspan="${columns.length}"><div>${more.join('')}</div></td></tr>`;
  return `<tbody${given}><tr>${shown}</tr>${folded}</tbody>`;
};
export const table = (name: string, columns: readonly Column[], rows: readonly Row[], sorts = false): string => {
  const bodies = rows.map((each, i) =>
    `${each.group === undefined || each.group === rows[i - 1]?.group ? '' : `<tbody class="group"><tr><th scope="rowgroup" colspan="${columns.length}"><span>${text(each.group)}</span></th></tr></tbody>\n`}${row(columns, each)}`);
  const all = rows.some(({ more }) => more !== undefined) ? '<button type="button" class="every" aria-pressed="false">Show all details</button>' : '';
  return `${all}<div class="scroll" tabindex="0" role="region" aria-label="${text(name)}"><table${sorts ? ' class="sorts"' : ''}><thead><tr>${columns.map((column) => head(column, sorts)).join('')}</tr></thead>
${bodies.join('\n')}
</table></div>`;
};

// A part of the page that folds. Closed, its heading still says the one thing to know.
export type Block = { readonly id: string; readonly title: string; readonly gist: string; readonly flags?: readonly string[]; readonly open?: boolean; readonly parts: readonly string[] };
export const block = ({ id, title, gist, flags = [], open = false, parts }: Block): string =>
  `<details class="block" id="${id}"${open ? ' open' : ''}><summary><h2>${text(title)}</h2><span class="gist">${text(gist)}</span>${flags.join('')}</summary>
<div class="inside">${parts.join('\n')}</div></details>`;
export const sub = (title: string): string => `<h3>${text(title)}</h3>`;
export const facts = (pairs: readonly (readonly [string, string])[]): string => `<dl>${pairs.map(([name, words]) => `<div><dt>${text(name)}</dt><dd>${text(words)}</dd></div>`).join('')}</dl>`;
