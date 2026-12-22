import { capital, round } from './words.ts';

// The few shapes the page is made of. Everything that is text goes through `text`, so nothing in the data can break the page.
export type Tone = 'good' | 'warn' | 'bad' | 'quiet';
export type Cell = { readonly html: string; readonly by?: number | string }; // by: what the column sorts on
export type Row = { readonly id?: string; readonly cells: readonly Cell[]; readonly tone?: Tone | undefined; readonly kind?: string };
export type Column = { readonly title: string; readonly number?: boolean; readonly words?: boolean };

const MARKS: Readonly<Record<string, string>> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const text = (words: string): string => words.replaceAll(/[&<>"']/g, (mark) => MARKS[mark] ?? mark);
export const pill = (words: string, tone: Tone): string => `<span class="pill ${tone}">${text(words)}</span>`;
export const said = (words: string): Cell => ({ html: text(words), by: words.toLowerCase() });
export const counted = (value: number | null, unit = ''): Cell => (value === null ? { html: '<span class="none">not measured</span>', by: -Infinity } : { html: `${round(value)}${unit}`, by: value });
export const sentence = (items: readonly string[]): string => text(`${capital(items.join('; '))}.`);

const head = ({ title, number = false }: Column, sorts: boolean): string =>
  `<th scope="col"${number ? ' class="number"' : ''}>${sorts ? `<button type="button">${text(title)}</button>` : text(title)}</th>`;
const row = (columns: readonly Column[], { id, cells, tone, kind }: Row): string => {
  const given = [id === undefined ? '' : ` id="${text(id)}"`, tone === undefined ? '' : ` class="${tone}"`, kind === undefined ? '' : ` data-kind="${text(kind)}"`].join('');
  const shown = cells.map(({ html, by }, i) => {
    const look = [columns[i]?.number === true ? 'number' : '', columns[i]?.words === true ? 'words' : ''].filter((name) => name !== '').join(' ');
    const tag = i === 0 ? 'th scope="row"' : 'td';
    return `<${tag}${look === '' ? '' : ` class="${look}"`}${by === undefined ? '' : ` data-by="${text(String(by))}"`}>${html}</${i === 0 ? 'th' : 'td'}>`;
  });
  return `<tr${given}>${shown.join('')}</tr>`;
};
export const table = (name: string, columns: readonly Column[], rows: readonly Row[], sorts = false): string =>
  `<div class="scroll" tabindex="0" role="region" aria-label="${text(name)}"><table${sorts ? ' class="sorts"' : ''}><thead><tr>${columns.map((column) => head(column, sorts)).join('')}</tr></thead><tbody>
${rows.map((each) => row(columns, each)).join('\n')}
</tbody></table></div>`;
export const section = (id: string, title: string, parts: readonly string[]): string => `<section id="${id}"><h2>${text(title)}</h2>\n${parts.join('\n')}</section>`;
export const sub = (title: string): string => `<h3>${text(title)}</h3>`;
export const facts = (pairs: readonly (readonly [string, string])[]): string => `<dl>${pairs.map(([name, words]) => `<div><dt>${text(name)}</dt><dd>${text(words)}</dd></div>`).join('')}</dl>`;
