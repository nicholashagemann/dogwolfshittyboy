import { species, STATS } from '../src/rules/species.ts';
import type { SpeciesId, Stat } from '../src/rules/species.ts';
import { counted, detail, pill, sentence } from './html.ts';
import type { Cell, Column, Tone } from './html.ts';
import { capVerdict } from './measured.ts';
import type { Rate, Results, Tried } from './results.ts';
import { abilityOf, capital, NOT_YET, round, SOON } from './words.ts';

// The second set of numbers: what was measured in the test version, with changes that are not in the game yet.
export const TRIAL_COLUMN: Column = { title: SOON, about: NOT_YET, number: true };
type Verdict = readonly [words: string, tone: Tone];

// The two limits come first, then the range this kind of animal should stay in. A miss smaller than the measurement can tell counts as inside.
export const rangeVerdict = ({ percent, plusMinus }: Rate, range: readonly number[] | undefined, caps: Results['caps']): Verdict | null => {
  const [low = 0, high = 100] = range ?? [];
  const slack = plusMinus ?? 0;
  if (percent === null) return ['Not measured', 'quiet'];
  if (percent > caps.soft) return capVerdict(percent, caps);
  if (percent - slack > high) return [`Over ${high}%`, 'warn'];
  return percent + slack < low ? [`Under ${low}%`, 'warn'] : null;
};
export const isOutside = (verdict: Verdict | null): boolean => verdict !== null && verdict[1] !== 'quiet';
export const trialCell = (tried: Tried | undefined, range: readonly number[] | undefined, caps: Results['caps']): Cell => {
  if (tried === undefined || tried.percent === null) return counted(null);
  const { percent, plusMinus, provisional = false } = tried;
  const verdict = rangeVerdict(tried, range, caps);
  const marks = [...(verdict === null ? [] : [pill(...verdict)]), ...(provisional ? [pill('Provisional', 'quiet')] : [])];
  return { html: `${marks.length === 0 ? '' : `<span class="marks">${marks.join('')}</span> `}${round(percent)}%${plusMinus === null ? '' : ` <small>±${round(plusMinus)}</small>`}`, by: percent };
};

type Line = Readonly<Record<Stat, number>>;
const sum = (line: Line): number => STATS.reduce((all, stat) => all + line[stat], 0);
const statChanges = (now: Line, coming: Line | undefined): string[] => {
  const changed = coming === undefined ? [] : STATS.filter((stat) => round(now[stat]) !== round(coming[stat])).map((stat) => `${stat} ${round(coming[stat])}, now ${round(now[stat])}`);
  return coming === undefined || changed.length === 0 ? [] : [...changed, `${round(sum(coming))} points, now ${round(sum(now))}`];
};
// The stripe beside a row: the worst of what is said in it.
export const worstOf = (verdicts: readonly (Verdict | null | undefined)[]): Tone | undefined => {
  const tones = new Set(verdicts.flatMap((each) => (each === null || each === undefined ? [] : [each[1]])));
  return (['bad', 'warn', 'quiet'] as const).find((tone) => tones.has(tone));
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
