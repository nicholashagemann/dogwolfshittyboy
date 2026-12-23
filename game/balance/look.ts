import { secret, SECRET_IDS } from '../src/rules/secrets.ts';
import type { History } from './history.ts';
import { pictured, pill, text } from './html.ts';
import type { Block } from './html.ts';
import { EVERYONE, kindOf, KINDS, nameOf } from './measured.ts';
import { animalImage, crossImage } from './pictures.ts';
import { alone, highOnes, isOff, judge, judgedRows, staleWords } from './players.ts';
import type { Band, Both, Dated, Rate, Results } from './results.ts';
import { capital, round } from './words.ts';

// Whatever is off, in one place, each with a link to where it stands. Only the strong player's numbers on the rules as they are now are judged.
const link = (id: string, words: string): string => `<a href="#${id}">${text(words)}</a>`;
type Place = { readonly id: string; readonly name: string; readonly image?: string };
const flagged = ({ id, name, image }: Place, rate: Rate | undefined, band: Band | undefined, limit: number): string[] => {
  if (rate === undefined) return [];
  const verdict = judge(rate, band, limit);
  const words = `${link(id, name)} ${round(rate.percent ?? 0)}% ${pill(...verdict)}`;
  return isOff(verdict) ? [image === undefined ? words : pictured(image, words)] : [];
};
const offTarget = (results: Results, history: History): string[] => {
  const { winRates: kinds, animals, crosses, targets, limit } = results;
  const [some, others, high] = [judgedRows(animals.strong, history), judgedRows(crosses.strong, history), highOnes(results, history)];
  return [
    ...judgedRows(kinds.strong, history).flatMap((row) => flagged({ id: 'wins', name: KINDS[row.kind] ?? row.kind }, row, targets[row.kind]?.all, limit)),
    ...(high === null || high.count <= high.most ? [] : [`${link('crosses', 'Special crosses')} ${pill(`${high.count} above ${high.over}%, at most ${high.most} wanted`, 'warn')}`]),
    ...SECRET_IDS.flatMap((id) => flagged({ id: `cross-${id}`, name: capital(secret(id).name), image: crossImage(id) }, others.find((row) => row.id === id), targets['specials']?.each, limit)),
    ...EVERYONE.flatMap((id) => flagged({ id: `animal-${id}`, name: nameOf(id), image: animalImage(id) }, some.find((row) => row.id === id), targets[kindOf(id)]?.each, limit)),
  ];
};
export const wrongs = (results: Results, blocks: readonly Block[], history: History): string[] => {
  const { winRates: kinds, animals, crosses, starters, mutations, stats, waiting } = results;
  const both: readonly (readonly [string, Both<Dated>])[] = [['wins', kinds], ['animals', animals], ['crosses', crosses]];
  const all: typeof both = [...both, ['starters', alone(starters)], ['mutations', alone(mutations)], ['stats', alone(stats)]];
  const linkTo = (id: string): string => link(id, blocks.find((each) => each.id === id)?.title ?? id);
  const old = all.flatMap(([id, tables]) => { const whose = staleWords(tables, history); return whose === null ? [] : [`${linkTo(id)}${whose}`]; });
  const missing = both.flatMap(([id, { strong }]) => (strong === undefined ? [linkTo(id)] : []));
  return [
    ...waiting.map(({ question }) => `${link('waiting', question)} ${pill('Your answer', 'warn')}`),
    ...offTarget(results, history),
    ...(old.length === 0 ? [] : [`Measured on older rules: ${old.join(', ')}`]),
    ...(missing.length === 0 ? [] : [`Not measured with the strong player yet: ${missing.join(', ')}`]),
    ...(history.unsaved ? ['Shows rules that are not saved yet'] : []),
  ];
};
