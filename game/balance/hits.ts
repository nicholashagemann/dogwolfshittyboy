import { oddsOf } from '../src/rules/aim.ts';
import { RULES } from '../src/rules/balance.ts';
import { born, purebred, statOf } from '../src/rules/creature.ts';
import { begin, fighter } from '../src/rules/fight.ts';
import type { Fight } from '../src/rules/fight.ts';
import type { MoveId } from '../src/rules/moves.ts';
import { species } from '../src/rules/species.ts';
import type { SpeciesId } from '../src/rules/species.ts';
import { facts, sub, table } from './html.ts';
import type { Block } from './html.ts';
import { capital, MOVE_NAMES, round, share } from './words.ts';

// How often a blow lands. The table and the examples come out of the game's own dice odds, not out of a formula written here.
const meet = (you: SpeciesId, foe: SpeciesId): Fight => begin({ seed: 1 }, fighter(born(purebred(you)), 'player'), fighter(born(purebred(foe)), 'prey'));
const odds = (fight: Fight, move: MoveId, charge: number): { readonly hit: number; readonly critical: number } => {
  fight.you.charge[move] = charge;
  return oddsOf(fight, 'you', { move, aim: 'body', focus: false }) ?? { hit: 0, critical: 0 };
};
// Two plain animals, their moods set so that senses are this far above dodge.
const apart = (by: number): Fight => {
  const fight = meet('wolf', 'grizzly');
  fight.you.mods.senses = 5 + by - statOf(fight.you.creature, 'senses');
  fight.foe.mods.dodge = 5 - statOf(fight.foe.creature, 'dodge');
  return fight;
};
const GAPS = [-4, -3, -2, -1, 0, 1, 2, 3, 4];
const ATTACKS = ['bite', 'leg', 'body', 'special'] as const;
const gapName = (gap: number): string => (gap > 0 ? `+${gap}` : String(gap).replace('-', '−'));
const chances = (): string => table('Chance to hit', [{ title: 'Senses minus dodge' }, ...GAPS.map((gap) => ({ title: gapName(gap), number: true }))], [
  ...ATTACKS.map((move) => ({ cells: [{ html: capital(MOVE_NAMES[move]) }, ...GAPS.map((gap) => ({ html: share(odds(apart(gap), move, RULES.start).hit) }))] })),
  ...ATTACKS.map((move) => ({ cells: [{ html: `${capital(MOVE_NAMES[move])}, full charge` }, ...GAPS.map((gap) => ({ html: share(odds(apart(gap), move, RULES.full).hit) }))] })),
  { cells: [{ html: 'Critical, bite' }, ...GAPS.map((gap) => ({ html: share(odds(apart(gap), 'bite', RULES.start).critical) }))] },
]);

const example = (you: SpeciesId, foe: SpeciesId): readonly [string, string] => {
  const fight = meet(you, foe);
  const [senses, dodge] = [statOf(fight.you.creature, 'senses'), statOf(fight.foe.creature, 'dodge')];
  const sum = RULES.aim.bite + RULES.aimStep * (senses - dodge);
  const { hit, critical } = odds(fight, 'bite', RULES.start);
  const steps = `Senses ${round(senses)} against dodge ${round(dodge)}: ${share(RULES.aim.bite)} ${senses < dodge ? '−' : '+'} ${round(Math.abs(senses - dodge))} × ${share(RULES.aimStep)} = ${share(sum)}`;
  const spare = sum > 1 ? '; what is over 100% becomes luck' : '';
  return [`${capital(species(you).name)} bites ${species(foe).name}`, `${steps}${spare}. It hits ${share(hit)} of the time, ${share(odds(fight, 'bite', RULES.full).hit)} at full charge, and ${share(critical)} of its hits are critical.`];
};

export const hitRules = (): Block => ({ id: 'hits', title: 'Chance to hit', gist: `a bite hits ${share(RULES.aim.bite)} when senses equal dodge, ${share(RULES.aimStep)} more or less for each point`, parts: [
  facts([
    ['Senses equal dodge', ATTACKS.map((move) => `${MOVE_NAMES[move]} ${share(RULES.aim[move])}`).join(', ')],
    ['Each point of senses over dodge', `+${share(RULES.aimStep)}, and −${share(RULES.aimStep)} for each point under`],
    ['Lowest and highest', `${share(RULES.leastHit)} and 100%, whatever dodges it`],
    ['Full charge', `+${share(RULES.fullAim)}, up to 100%`],
    ['Blinded', `half the chance after all that, so as little as ${share(RULES.leastHit / 2)}, and no critical hits`],
    ['Calls and guards', 'always work'],
  ]),
  sub('Charge'),
  facts([
    ['At the start of a fight', `bite, leg attack and body attack start with ${RULES.start - RULES.apart}, ${RULES.start} and ${RULES.start + RULES.apart} charge, in random order, and every other move starts with ${RULES.start}; this goes for you and for the enemy, each with an order of its own`],
    ['Damage', `an attack does ${share(RULES.chargeBase)} of its power with no charge, and ${share(RULES.chargeStep)} more for each charge; the most is ${RULES.full} charge`],
  ]),
  sub('Damage of a hit'),
  facts([['By luck', `anything from ${share(RULES.spread.least)} to ${share(RULES.spread.most)} of the most it can do; every number on this page is the average`]]),
  sub('Critical hits'),
  facts([
    ['Damage', `${RULES.critical} times as much`],
    ['Chance', `${share(RULES.luck)} for everyone, plus ${share(RULES.keen)} for each point of senses, plus whatever senses have left over above 100%`],
    ['Most', share(RULES.luckMost)],
  ]),
  sub('Every gap between senses and dodge'),
  chances(),
  sub('Two examples'),
  facts([example('wolf', 'cougar'), example('skunk', 'rhino')]),
] });
