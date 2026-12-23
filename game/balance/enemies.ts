import { RULES } from '../src/rules/balance.ts';
import { counted, said, table } from './html.ts';
import type { Block, Cell, Row } from './html.ts';
import { share, times } from './words.ts';

// How strong and how clever each kind of enemy is, in plain words around the live numbers of its level. Which numbers a kind has is up to force.ts, and what they do up to mind.ts and foresight.ts.
type Step = (typeof RULES.wits)[number];
type Enemy = { readonly kind: keyof typeof RULES.skill; readonly name: string; readonly hits: keyof typeof RULES.fierce; readonly takes: keyof typeof RULES.tough };
const ENEMIES: readonly Enemy[] = [
  { kind: 'wild', name: 'Animals', hits: 'prey', takes: 'prey' },
  { kind: 'mutated', name: 'Mutant animals', hits: 'prey', takes: 'prey' },
  { kind: 'boss', name: 'Bosses', hits: 'boss', takes: 'boss' },
  { kind: 'mutant', name: 'Mutant bosses', hits: 'mutant', takes: 'boss' },
  { kind: 'rare', name: 'Special crosses', hits: 'prey', takes: 'prey' },
  { kind: 'last', name: 'The very last boss', hits: 'last', takes: 'boss' },
];
const AIMS: Readonly<Record<Step['aims'], string>> = {
  anywhere: 'It mostly attacks the body, and sometimes a random part.',
  'where it helps': 'It aims at your head when your bite or special is fully charged, at your legs when you are faster, and at your tail when you dodge well. When you have little health left, it attacks the body.',
  'to cripple': 'It now aims at the part you use for your strongest attack, until you have little health left.',
};
const thinking = ({ dreams, depth }: Step): string =>
  `It thinks ahead. It imagines each of its moves ${dreams} times, for this turn and the next ${depth === 1 ? 'one' : depth}, and takes the one that ends best. It expects you to look at its stance and to guard against a strong attack. What the levels above look at still counts, but it no longer decides alone.`;
const traits = (step: Step): string[] => {
  const { sharp, sense, wary, patience, ripe, finish, timing, aims, feint, dreams, stock } = step;
  const known: readonly (readonly [boolean, string])[] = [
    [sharp > 0 && sharp < 3, 'It usually picks the move that looks best for this turn.'],
    [sharp >= 3, 'It picks the best move more often.'],
    [wary > 0, 'It guards more often when its guard has a lot of charge and would stop more of your three basic attacks.'],
    [sense, `It does not guard with less than ${RULES.start} charge if that would not stop your strongest attack. It does not use a call that changes nothing.`],
    [patience > 0, 'It prefers moves with a lot of charge.'],
    [ripe > 0, 'If a move can cause a status, such as bleeding, it prefers to wait until the move has enough charge for that.'],
    [finish > 0, `A move that should kill you counts ${times(1 + finish)} as much.`],
    [true, AIMS[aims]],
    [timing > 0, 'It guards more often when your strongest attack would hurt it a lot.'],
    [feint > 0, `It shows a false stance ${share(feint)} of the time.`],
    [feint > 0 && dreams === 0, `Only at this level: if your full guard would stop its full move, ${share(RULES.bait)} of the time it first uses or shows its signature move, so that you waste the guard.`],
    [dreams > 0, thinking(step)],
    [stock > 0, 'It also counts how much charge you both have left at the end.'],
  ];
  return known.flatMap(([has, words]) => (has ? [words] : []));
};
const stepOf = (enemy: Enemy | undefined): Step | undefined => (enemy === undefined ? undefined : RULES.wits[RULES.skill[enemy.kind]]);
const percent = (value: number): Cell => ({ html: share(value), by: value });
// Only what the row above does not say already.
const enemyRow = (enemy: Enemy, i: number): Row => {
  const { kind, name, hits, takes } = enemy;
  const [step, before] = [stepOf(enemy), stepOf(ENEMIES[i - 1])];
  const known = before === undefined ? [] : traits(before);
  const fresh = step === undefined ? [] : traits(step).filter((words) => !known.includes(words));
  return { id: `enemy-${kind}`, cells: [said(name), percent(RULES.fierce[hits]), percent(RULES.tough[takes]), counted(RULES.skill[kind]), said(fresh.length === 0 ? 'The same as the row above.' : fresh.join(' '))] };
};
export const enemies = (): Block => ({
  id: 'enemies', title: 'How clever the enemies are', gist: `from level ${RULES.skill.wild} for animals to level ${RULES.skill.last} for the very last boss`, parts: [
    `<p>The first two numbers compare an enemy with you, if you both had the same stats. Animals hit ${share(RULES.fierce.prey)} as hard as you, and can take ${share(RULES.tough.prey)} of the damage that you can take.</p>`,
    '<p class="key">Each level also does what the levels above it in the table do, unless its text says something else. An enemy with the body of a capybara only guards.</p>',
    table('How clever the enemies are', [{ title: 'Enemy' }, { title: 'Hits', number: true }, { title: 'Can take', number: true }, { title: 'Level', number: true }, { title: 'What is new at this level', words: true }], ENEMIES.map(enemyRow)),
  ],
});
