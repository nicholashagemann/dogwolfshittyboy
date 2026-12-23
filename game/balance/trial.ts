import { species, STATS } from '../src/rules/species.ts';
import type { SpeciesId, Stat } from '../src/rules/species.ts';
import { counted, detail, pill, sentence } from './html.ts';
import type { Cell, Column, Tone } from './html.ts';
import { isOff, judge } from './players.ts';
import type { Verdict } from './players.ts';
import type { Band, Tried } from './results.ts';
import { abilityOf, capital, NOT_YET, round, SOON } from './words.ts';

// The second set of numbers: what was measured in the test version, with changes that are not in the game yet.
export const TRIAL_COLUMN: Column = { title: SOON, about: NOT_YET, number: true };
export const trialCell = (tried: Tried | undefined, { player }: { readonly player: string }, band: Band | undefined, limit: number): Cell => {
  if (tried === undefined || tried.percent === null) return counted(null);
  const { percent, plusMinus, provisional = false } = tried;
  const verdict = judge(tried, band, limit);
  const marks = [...(player === 'strong' && isOff(verdict) ? [pill(...verdict)] : []), ...(provisional ? [pill('Provisional', 'quiet')] : [])];
  return { html: `${marks.length === 0 ? '' : `<span class="marks">${marks.join('')}</span> `}${round(percent)}%${plusMinus === null ? '' : ` <small>±${round(plusMinus)}</small>`}`, by: percent };
};

type Line = Readonly<Record<Stat, number>>;
const sum = (line: Line): number => STATS.reduce((all, stat) => all + line[stat], 0);
const statChanges = (now: Line, coming: Line | undefined): string[] => {
  const changed = coming === undefined ? [] : STATS.filter((stat) => round(now[stat]) !== round(coming[stat])).map((stat) => `${stat} ${round(coming[stat])}, now ${round(now[stat])}`);
  return coming === undefined || changed.length === 0 ? [] : [...changed, `${round(sum(coming))} points, now ${round(sum(now))}`];
};
// The stripe beside a row: the worst of what is said in it.
export const worstOf = (verdicts: readonly Verdict[]): Tone | undefined => {
  const tones = new Set(verdicts.map(([, tone]) => tone));
  return (['bad', 'warn'] as const).find((tone) => tones.has(tone));
};
// What is different about this animal in the test version. Empty once the game has it.
export const changesOf = (id: SpeciesId, now: Line, tried: Tried | undefined): string[] => {
  const stats = statChanges(now, tried?.stats);
  const { name } = abilityOf(species(id).special);
  const renamed = tried?.ability !== undefined && tried.ability.name.toLowerCase() !== name.toLowerCase();
  return [
    ...(tried?.ability === undefined ? [] : [detail(`${SOON}, ${renamed ? `${capital(tried.ability.name)} instead of ${name}` : name}:`, sentence([tried.ability.text.replace(/\.$/, '')]))]),
    ...(stats.length === 0 ? [] : [detail(`${SOON}, stats:`, sentence(stats))]),
  ];
};
