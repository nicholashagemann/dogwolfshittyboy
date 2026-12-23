import { RULES } from '../src/rules/balance.ts';
import { complete, mutation, MUTATION_IDS } from '../src/rules/moves.ts';
import type { Move, MoveId, MutationId, Perks, Special, Status } from '../src/rules/moves.ts';
import { species, STATS } from '../src/rules/species.ts';
import type { SpeciesId, Stat } from '../src/rules/species.ts';

// What each rule does, in plain words around its live number. A new ability has no words yet, and `npm run check` says so.
// The two sets of numbers: the game as it is, and the version in which the next changes are tested.
export const NOW = 'In the game now';
export const SOON = 'With today’s changes';
export const NOT_YET = 'not in the game yet';
export const round = (value: number): string => String(Math.round(value * 10) / 10);
export const share = (value: number): string => `${round(value * 100)}%`;
const points = (value: number): string => `${round(value * 100)} points`;
const times = (value: number): string => (value === 2 ? 'twice' : `${round(value)} times`);
const signed = (value: number): string => `${value < 0 ? '−' : '+'}${round(Math.abs(value))}`;
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const dayOf = (iso: string): string => { // "2026-12-22 14:14" becomes "22 Dec 2026, 14:14"
  const [day = '', time] = iso.split(' ');
  const [year = '', month, date] = day.split('-');
  return `${Number(date)} ${MONTHS[Number(month) - 1] ?? '?'} ${year}${time === undefined ? '' : `, ${time}`}`;
};
export const capital = (words: string): string => words.charAt(0).toUpperCase() + words.slice(1);

export const MOVE_NAMES: Readonly<Record<MoveId, string>> = { bite: 'bite', leg: 'leg attack', body: 'body attack', call: 'call', special: 'special', guard: 'guard' };
const PASSIVE: Readonly<Record<Status, string>> = { bleed: 'made to bleed', poison: 'poisoned', stun: 'stunned', blind: 'blinded', fear: 'scared', rage: 'enraged' };
const DOES: Readonly<Record<Status, string>> = { bleed: 'causes bleeding', poison: 'poisons', stun: 'stuns', blind: 'blinds', fear: 'scares', rage: 'enrages' };

type Plain = Exclude<keyof Perks, `slip ${string}` | `no ${string}` | `firm ${string}`>;
const PERKS: Readonly<Record<Plain, (n: number) => string>> = {
  'good boy': (n) => `focus adds ${round(RULES.focusCharge + n)} charge instead of ${RULES.focusCharge}, and is full again every fight`,
  'nine lives': () => `${RULES.lives} lives for the whole run: dying costs one and sends it home with full health and all parts healed; it has no last stand`,
  bolt: (n) => `${share(RULES.bolt * n)} more damage when it goes first; no parting hit when it flees`,
  feast: (n) => `${round(RULES.feast + n)} DNA from a feast instead of ${RULES.feast}`,
  lick: (n) => `licking wounds heals ${share(RULES.lick + n)} instead of ${share(RULES.lick)}`,
  thorns: (n) => `each bite or leg attack that hits it costs the attacker ${share(RULES.thorns * n)} health`,
  ambush: (n) => `${share(RULES.ambush * n)} more damage on the first turn`,
  grit: (n) => `more damage the more health it has lost, up to ${share(RULES.grit * n)}`,
  hump: (n) => `heals ${share(RULES.hump * n)} after every fight`,
  batter: () => 'body attacks ignore guard',
  dazzle: (n) => `enemies hit it ${points(RULES.dazzle * n)} less often`,
  zigzag: (n) => `every dodge adds ${round(RULES.zigzag * n)} charge to all its moves`,
  possum: () => `a deadly blow sends it home with ${share(RULES.playDead)} health; once, and once more in round two`,
  unseen: () => 'the enemy loses its first turn',
  'sees through': () => `bosses cannot trick it with a false stance (others are tricked ${share(RULES.feint)} of the time)`,
  'true aim': () => `aimed at the head, legs or tail it keeps all its damage; others keep ${share(RULES.aimed)}`,
  'quick study': (n) => `every move is born with ${RULES.prodigy} kills, and each kill counts ${times(1 + n)}`,
  stinks: () => 'every attack that touches it blinds the attacker',
  blur: () => 'acts twice every third turn',
  undying: (n) => `${round(1 + n)} last stands instead of 1`,
  phantom: (n) => `enemies hit it ${points(RULES.stripes * n)} less often; after a dodge its next blow cannot miss and does ${round(RULES.phantom)} times the damage`,
  zen: (n) => `heals ${share(RULES.zen * n)} when it blocks a hit completely`,
  tireless: () => `after a guard it keeps up to ${RULES.fortress} guard charge; others fall to 1`,
  ponderous: () => 'goes last, except with moves that always go first',
  'ghost saber': (n) => `every bite causes bleeding, and it takes ${share(RULES.bleed * (1 + RULES.deep * n))} a turn instead of ${share(RULES.bleed)}`,
  'bone eater': (n) => `heals ${share(RULES.boneMeal * n)} for every part it breaks`,
  'blood focus': () => `focus costs ${share(RULES.blood)} health; it fills the charge, and an attack then cannot miss and does ${round(RULES.fury)} times the damage`,
  reaper: (n) => `at full charge, ${share(RULES.reaper * n)} more damage, straight through a guard`,
  evergreen: () => `every third turn, hurt parts grow back to ${share(RULES.regrow)} and it heals ${share(RULES.sap)}`,
  unstoppable: (n) => `a broken part never stops a move, and still works at ${share(RULES.broken + (1 - RULES.broken) * RULES.regrow * n)}; others at ${share(RULES.broken)}`,
  'devil horns': () => `the enemy starts every fight scared, for ${RULES.horned} turn`,
  'big ego': (n) => `${share(RULES.ego * n)} more damage while above ${share(RULES.humbled)} health`,
  headbanger: () => `the first hit it blocks each fight loads a blow that stuns, at ${share(RULES.ring)} of the damage`,
  'high horse': (n) => `leg attacks do ${share(RULES.stilts * n)} more damage; until its legs break, attacks with the head hit it ${points(RULES.tall * n)} less often and its head is safe`,
  loudmouth: (n) => `its calls are ${times(1 + n)} as strong`,
  'nine tails': (n) => `every clean hit steals ${round(n)} charge from each enemy move`,
  'thick hide': (n) => `takes damage as if it had ${round(RULES.hide * n)} more defense`,
  hogzilla: (n) => `${signed(RULES.hog * n * 10)} health and attack for every 10 feasts`,
  finds: () => 'finds hidden animals, and stripes do not fool it',
  trail: () => `hits a bleeding enemy ${share(RULES.aimHigh)} of the time`,
  lucky: (n) => `${points(RULES.insight * n)} more chance of a critical hit`,
  gentle: () => 'its body attack drains charge only at full charge',
  'rude awakening': () => `once a fight, at half health, every move fills up, and the next blow cannot miss and does ${round(RULES.rude)} times the damage`,
  stampede: (n) => `${share(RULES.herd * n)} more damage for each attack in a row before this one`,
};
const isPlain = (name: string): name is Plain => name in PERKS;
const isStatus = (name: string): name is Status => name in PASSIVE;
const isMove = (name: string): name is MoveId => name in MOVE_NAMES;
const perkWords = (name: string, n: number): string => {
  if (isPlain(name)) return PERKS[name](n);
  const [kind = '', what = ''] = name.split(' ');
  if (kind === 'slip' && isMove(what)) return `${MOVE_NAMES[what]}s hit it ${points(RULES.slip * n)} less often`;
  if (kind === 'no' && isStatus(what)) return `cannot be ${PASSIVE[what]}`;
  if (kind === 'firm') return `its ${what} never break${what === 'legs' ? '' : 's'}`;
  throw new Error(`no words for "${name}"`);
};
export const perksWords = (perks: Perks): string[] => Object.entries(perks).map(([name, n]) => perkWords(name, n));

type Shifts = Readonly<Partial<Record<Stat, number>>>;
const shiftWords = (shifts: Shifts): string[] => STATS.flatMap((stat) => { const by = shifts[stat]; return by === undefined ? [] : [`${signed(by)} ${stat}`]; });
const inflictWords = (status: Status, ripe: number): string => `${DOES[status]} from ${ripe} charge`;

// A special move, knob by knob.
const HASTE: Readonly<Record<number, string>> = { 2: 'goes first, like a guard', 1: 'goes first', [-1]: 'goes last' };
const STANCE = { open: '', covered: 'guards at the same time', hidden: `then cannot be hit that turn; hiding again at once works ${share(RULES.tired)} as well` } as const;
const moveWords = (given: Move): string[] => {
  const move = complete(given);
  const knobs: readonly (readonly [number, string])[] = [
    [move.sure, `ignores dodge: hits ${share(RULES.aimHigh)}`],
    [move.raw, `ignores ${share(move.raw)} of defense`],
    [move.maim, `breaks parts ${share(move.maim)} faster`],
    [move.opening, `up to ${share(move.opening)} more damage on a hurt part`],
    [move.healthy, `up to ${share(move.healthy)} more damage while healthy`],
    [move.finish, `up to ${share(move.finish)} more damage on a weak enemy`],
    [move.surge, `${share(move.surge)} more damage at full charge`],
    [move.once, 'works once per fight'],
    [move.drain, `takes ${move.drain} charge from every enemy move`],
  ];
  return [
    move.power > 0 ? `${share(move.power)} of a bite’s damage` : 'does no damage', HASTE[move.haste] ?? '', move.once > 0 && move.stance === 'hidden' ? 'then cannot be hit that turn' : STANCE[move.stance],
    ...knobs.flatMap(([n, words]) => (n === 0 ? [] : [words])),
    move.splash === undefined ? '' : `also hurts the ${move.splash}`,
    ...shiftWords(move.sap).map((words) => `enemy ${words}`), ...shiftWords(move.lift),
    move.inflict === undefined ? '' : inflictWords(move.inflict, RULES.ripe[move.inflict]),
    move.self === undefined ? '' : `then it is ${PASSIVE[move.self]}`,
  ].filter((words) => words !== '');
};
export const abilityOf = (special: Special): { readonly name: string; readonly details: string[] } =>
  (special.kind === 'move' ? { name: special.move.name, details: moveWords(special.move) } : { name: special.name, details: perksWords(special.perks) });

export const mutationWords = (id: MutationId): string[] => {
  const { inflict = {}, ripe, perks = {}, stats = {} } = mutation(id);
  const ills = Object.entries(inflict).map(([move, status]) => `${isMove(move) ? MOVE_NAMES[move] : move} ${inflictWords(status, ripe ?? RULES.ripe[status])}`);
  return [...ills, ...shiftWords(stats), ...perksWords(perks)];
};

// Every status: what it does, and who can cause it.
export const STATUS_WORDS: Readonly<Record<Status, readonly [name: string, does: string]>> = {
  bleed: ['bleeding', `loses ${share(RULES.bleed)} health at the end of each turn`],
  poison: ['poison', `loses ${share(RULES.poison)} health at the end of each turn`],
  stun: ['stun', 'loses its next turn, but keeps the charge'],
  blind: ['blindness', 'hits half as often, only at the body, and never critically'],
  fear: ['fear', 'every move loses 1 charge a turn instead of gaining 1'],
  rage: ['rage', `does ${share(RULES.rage - 1)} more damage, but cannot guard`],
};
export const lastsWords = (status: Status): string => {
  if (status === 'poison') return 'the whole fight';
  return RULES.lastsFor[status] === 1 ? '1 turn' : `${RULES.lastsFor[status]} turns`;
};
export const causesOf = (status: Status, everyone: readonly SpeciesId[]): string[] => [
  ...everyone.map((id) => species(id).special).flatMap((special) => (special.kind === 'move' && [special.move.inflict, special.move.self].includes(status) ? [special.move.name] : [])),
  ...MUTATION_IDS.map(mutation).flatMap(({ name, inflict = {}, ripe }) => (Object.values(inflict).includes(status) ? [`${name}${ripe === undefined ? '' : ` (from ${ripe})`}`] : [])),
];
