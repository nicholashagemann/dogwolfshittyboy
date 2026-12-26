import { RULES } from '../rules/balance.ts';
import { CARRIES } from '../rules/crossing.ts';
import { PARTS } from '../rules/moves.ts';
import { CROSSING } from './news.ts';
import { born, moveOf, perk, purebred, statOf } from '../rules/creature.ts';
import { fighter } from '../rules/fight.ts';
import { strength } from '../rules/force.ts';
import { BASICS } from '../rules/moves.ts';
import type { Stat } from '../rules/species.ts';
import { chip } from './page.ts';
import type { CardText, Page, Showing } from './page.ts';
import { points } from './points.ts';
import type { Widget } from './widgets.ts';

// How to play, on a few sheets. A new player sees them once by themselves; after that they wait on the start screen and in the settings.
export type Lesson = Stat | 'turn' | 'charge' | 'guard' | 'watch' | 'card' | 'aim' | 'focus' | 'level' | 'lick' | 'feast' | 'stalk' | 'retreat' | 'dna' | 'death' | 'goal' | 'pods' | 'parts' | 'gift' | 'limit';
type Note = { readonly lesson: Lesson; readonly title: string; readonly words: string };
type Sheet = { readonly title: string; readonly notes: readonly Note[] };

const percent = (share: number): string => `${Math.round(share * 100)}%`;
const many = (count: number, word: string): string => `${count} ${word}${count === 1 ? '' : 's'}`;
const listed = (all: readonly number[]): string => `${all.slice(0, -1).join(', ')} and ${all.at(-1)}`;

// What a fourth point changes about a bite, worked out by the rules themselves.
const fourth = (name: 'health' | 'attack' | 'defense'): string => {
  const bite = (value: number): number => {
    const [me, them] = [fighter(born(purebred('dog')), 'player'), fighter(born(purebred('dog')), 'player')];
    const who = name === 'attack' ? me : them;
    who.mods[name] = value - statOf(who.creature, name);
    const move = moveOf(me.creature, 'bite');
    return move === null ? 0 : strength(me, them, 'bite', move);
  };
  return percent(Math.abs(bite(4) / bite(3) - 1));
};
// How much more an attack does at this charge than at the charge a fight starts with.
const fuller = (charge: number): string => percent((RULES.chargeBase + RULES.chargeStep * charge) / (RULES.chargeBase + RULES.chargeStep * RULES.start) - 1);

// Plain sentences for somebody who has never played. Every number in them comes from the rules, asked for again each time, so none can go stale.
const fight = (): Sheet => ({ title: 'A fight', notes: [
  { lesson: 'turn', title: 'Every turn', words: 'You and the enemy each pick one move. A guard always goes first. After that, the animal with more speed goes first, unless a move says it goes first or last.' },
  { lesson: 'charge', title: 'Charge', words: `The ${RULES.full} bars on a move are its charge. The move you use drops to 1, and the others gain 1. In a new fight your three basic attacks have ${RULES.start - RULES.apart}, ${RULES.start} and ${RULES.start + RULES.apart} charge, in random order. Other moves have ${RULES.start}. With ${RULES.full} bars, an attack does ${fuller(RULES.full)} more damage than with ${RULES.start}. Some attacks poison or stun once the bars reach the flag.` },
  { lesson: 'guard', title: 'Guard', words: `If your guard has at least as much charge as the attack, you take no damage. You also get 1 focus, and your other moves gain ${RULES.counter} extra charge. If your guard has less, you take ${percent(RULES.through)} of the damage. A few moves go through guards.` },
  { lesson: 'watch', title: 'Watch the enemy', words: `The way the enemy stands shows its next move. A low head with open jaws means it will bite. Leaning back means it will guard. A boss sometimes shows the wrong move to fool you. The enemy has charge too, but you can't see it: one of its attacks starts with ${RULES.start + RULES.apart}.` },
] });
const attacks = (): Sheet => {
  const focused = Math.min(RULES.full, RULES.start + RULES.focusCharge);
  const steps = RULES.kills.map((kills, i) => kills - (RULES.kills[i - 1] ?? 0));
  return { title: 'Your attacks', notes: [
    { lesson: 'card', title: 'The numbers on an attack', words: `The big number is the attack's power. It goes up with the attack's level, its bars and your focus. The percentage is your chance to hit this enemy, unless it hides. All ${RULES.full} bars add ${percent(RULES.fullAim)} to it. If you miss, the attack does nothing. Each hit does between ${percent(RULES.spread.least)} and ${percent(RULES.spread.most)} of its full damage.` },
    { lesson: 'aim', title: 'Where to hit', words: `Hitting the body takes the most health. Hitting another part takes only ${percent(RULES.aimed)} of that, but weakens the enemy: the head its attack and senses, the legs its speed, the tail its dodge. A broken part is ${percent(RULES.broken)} as strong. If you go first and break the part the enemy is about to use, its attack fails.` },
    { lesson: 'focus', title: 'Focus', words: `Focus gives the move you pick ${RULES.focusCharge} more charge, or ${RULES.focusGuard} for a guard. Going from ${RULES.start} bars to ${focused} is ${fuller(focused)} more damage. You get ${RULES.focus} focus for a whole area. Stopping an attack with a guard gives 1 back. A dog gets ${RULES.focusCharge + perk(born(purebred('dog')), 'good boy')} charge, but still ${RULES.focusGuard} for a guard. It also heals ${points(RULES.praise)} health, and starts every fight with all ${RULES.focus} focus.` },
    { lesson: 'level', title: 'Attacks level up', words: `When you win a fight, the last attack you hit with gets a skull. It needs ${many(steps[0] ?? 0, 'skull')} to reach level 2. The next levels need ${listed(steps.slice(1))} more. Each level adds ${percent(RULES.level)} damage, and most attacks get a new name. Level ${RULES.kills.length + 1} is the highest. An ability that is a move needs ${RULES.specialCharge} bars before you can use it.` },
  ] };
};
const stats = (): Sheet => ({ title: 'Your six stats', notes: [
  { lesson: 'health', title: 'Health', words: `Every animal has 100 health. The more of this stat you have, the less health each hit takes. With 4 instead of 3, a hit takes ${fourth('health')} less.` },
  { lesson: 'attack', title: 'Attack', words: `This is how hard your attacks hit. With 4 instead of 3, they do ${fourth('attack')} more damage.` },
  { lesson: 'defense', title: 'Defense', words: `This is how well you are protected. With 4 instead of 3, a hit does ${fourth('defense')} less damage. Claws ignore ${percent(BASICS.claw.raw)} of your defense.` },
  { lesson: 'speed', title: 'Speed', words: 'The animal with more speed goes first. If you both have the same speed, you go first.' },
  { lesson: 'dodge', title: 'Dodge', words: `This is how often attacks miss you. Each point takes ${percent(RULES.aimStep)} off the enemy's chance to hit you, but it never goes below ${percent(RULES.leastHit)} unless the enemy is blind.` },
  { lesson: 'senses', title: 'Senses', words: `If your senses equal the enemy's dodge, a bite hits ${percent(RULES.aim.bite)} of the time. Each point more adds ${percent(RULES.aimStep)}. Each point also adds ${percent(RULES.keen)} to your chance of a critical hit, up to ${percent(RULES.luckMost)}. A critical hit does ${RULES.critical} times the damage.` },
] });
const after = (): Sheet => ({ title: 'After you win a fight, pick one', notes: [
  { lesson: 'lick', title: 'Lick wounds', words: `You get ${percent(RULES.lick)} of your full health back. Every hurt part gets ${percent(RULES.lick)} back too. A broken part gets nothing: only mending it at home helps.` },
  { lesson: 'feast', title: 'Feast', words: `You eat the enemy and get ${RULES.feast} DNA. The next page says what DNA buys. Each fight in an area can feed you only once, even if you go home and start the area again.` },
  { lesson: 'stalk', title: 'Stalk', words: `You sneak up on the next enemy. All your moves start that fight with ${RULES.stalk} more charge than usual.` },
  { lesson: 'retreat', title: 'Retreat', words: 'You go home and keep your DNA. When you come back to this area, you start again at its first fight, against other animals but the same boss. You can also flee during a fight, but the enemy first uses its best attack that is ready, and it will still be there when you come back.' },
] });
const life = (): Sheet => ({ title: 'Between fights', notes: [
  { lesson: 'dna', title: 'What DNA buys', words: `At home, ${RULES.heal.cost} DNA gives you ${percent(RULES.heal.amount)} of your full health back. Each heal costs ${RULES.heal.more} more, until you beat a boss. Every hurt part gets ${percent(RULES.heal.amount)} back too. A broken part gets nothing: mending it costs ${RULES.mend.cost} DNA. Your first mutation costs ${RULES.mutate[0]} DNA, the second costs ${RULES.mutate[1]}, and each one after that costs more. Once the areas have mutated, ${RULES.rally.cost} DNA brings your last stand back if you have used it. You can buy that once in each life. Beating a boss gives you ${RULES.bossDna} DNA.` },
  { lesson: 'death', title: 'When you die', words: `The first time you would die, you keep 1 health instead. That is your last stand. Bosses have one too. When you die, you start again with a new animal and no DNA. You can now also choose any animal you beat in that life before the areas mutated. Your old body stays where you died. Beat the animal that killed you to get ${RULES.body} DNA, and one of your old mutations if you had any.` },
  { lesson: 'goal', title: 'How to win the game', words: 'Each area has three animals and then a boss. Beat the bosses of all six areas, in any order. The enemies get stronger as you go. Then every area mutates, and a new boss waits in each. One area gets the name of its boss and stays shut until you have beaten the other five. Beat that boss to win.' },
] });
// Which part brings which stats, out of the rules: "The head brings attack and senses, ...".
const carried = (): string => {
  const shares = PARTS.map((part, i) => `the ${part}${i === 0 ? ' brings' : ''} ${CARRIES[part].join(' and ')}`);
  return `T${shares.slice(1, -1).reduce((all, share) => `${all}, ${share}`, shares[0] ?? '').slice(1)} and ${shares.at(-1) ?? ''}.`;
};
const union = (): Sheet => ({ title: `The lab and the ${CROSSING}`, notes: [
  { lesson: 'pods', title: 'Two animals in one', words: `Once you have beaten the bosses of all six areas in one life, the ${CROSSING} button on the start page takes you to the lab. Put an animal in each pod. Then choose which one gives the head, the body, the legs and the tail. Each must give at least one part.` },
  { lesson: 'parts', title: 'What each part brings', words: `${carried()} The hexagon in the middle shows the numbers of the new animal.` },
  { lesson: 'gift', title: 'One ability', words: 'You choose the ability of one parent. If it is a move, the new animal needs the part that does it. A cat never passes on its nine lives. Some pairs make a special animal. It has its own numbers and its own ability, whichever parts you choose.' },
  { lesson: 'limit', title: 'Too many points', words: 'If the six numbers of the new animal add up to too much, it loses points from the highest ones. The loss is shown in red.' },
] });
export const sheets = (): readonly Sheet[] => [fight(), attacks(), stats(), after(), life(), union()];
const SHEETS = 6;

export const howtoCard: CardText = { icon: 'paw', title: 'how to play', press: { kind: 'desk', to: 'howto' } };
const SHUT = { kind: 'desk', to: 'shut' } as const;
// A click anywhere goes on to the next sheet, and the last one closes. The arrow keys turn the sheets, Escape closes them.
const turning = (at: number): Widget[] => {
  const last = at === SHEETS - 1;
  const arrow = (x: number, title: '<' | '>', to: number): Widget => chip([x, 248, 62, 19], { title, kin: to < at ? 'leaf back' : 'leaf on', label: `${to < at ? 'previous' : 'next'} page`, press: { kind: 'sheet', at: to } });
  return [
    { kind: 'spot', box: [0, 0, 480, 270], label: last ? 'done' : 'go on', hint: '', press: last ? SHUT : { kind: 'sheet', at: at + 1 }, on: false },
    ...(at === 0 ? [] : [arrow(10, '<', at - 1)]),
    last ? chip([408, 248, 62, 19], { title: 'done', kin: 'done', press: SHUT }) : arrow(408, '>', at + 1),
    chip([446, 3, 24, 16], { title: 'x', label: 'close', press: SHUT }),
  ];
};
// Everything on a sheet is read aloud too.
export const howtoPage = ({ home = 'farm' }: Showing, at: number): Page => {
  const { title, notes } = sheets()[at] ?? fight();
  return {
    place: 'how to play', step: 0, scene: home, zoom: 1, beasts: [],
    alt: [`How to play, ${at + 1} of ${SHEETS}. ${title}.`, ...notes.map((note) => `${note.title}: ${note.words}`)].join(' '),
    widgets: [{ kind: 'sheet', at }, ...turning(at)],
  };
};
