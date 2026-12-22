import { RULES } from './balance.ts';
import { inflicts, moveOf, movesOf, perk } from './creature.ts';
import type { Creature } from './creature.ts';
import { concentrate } from './focus.ts';
import { stat, strength, weight } from './force.ts';
import { PARTS, STATUSES } from './moves.ts';
import type { FullMove, MoveId, Part, Stance, Status } from './moves.ts';
import { pick, roll } from './rng.ts';
import type { Dice } from './rng.ts';
import { CALM } from './species.ts';
import type { Stat } from './species.ts';
import { addCharge, afflict, breakable, brokenParts, clamp, crack, harm, heal, lose, other, over, shift, snap, stand } from './wounds.ts';

export type Side = 'you' | 'foe';
export type Rank = keyof typeof RULES.tough;
export type Fighter = {
  readonly creature: Creature;
  readonly rank: Rank;
  hp: number; // 1 is full health
  readonly parts: Record<Part | 'senses', number>; // 1 is whole, 0 is broken
  readonly charge: Record<MoveId, number>;
  readonly status: Record<Status, number>; // turns left
  readonly mods: Record<Stat, number>;
  focus: number; // has to last a whole area
  stale: number; // turns spent guarding or hiding in a row
  ruse: number; // how often it can still play dead and get away
  last: number; // Last Stands still to come
  sneak: number; // how much harder the next blow lands, and it cannot miss; 1 is an ordinary blow
  ringing: 'not yet' | 'now' | 'spent'; // a headbanger's first guarded hit of the fight: the next blow stuns
  awake: boolean; // a rude awakening has had its once a fight
  streak: number; // attacks in a row
  wall: number; // the highest charge its guard stops this turn
  stance: Stance;
};
export type Plan = { readonly move: MoveId; readonly aim: Part; readonly focus: boolean };
type Intent = Plan & { readonly shown: MoveId }; // what its stance shows; a feint shows something else
export type Fight = { readonly you: Fighter; readonly foe: Fighter; intent: Intent; turn: number; blow: MoveId };

type Result = 'hit' | 'guarded' | 'dodged' | 'done' | 'broken' | 'stunned';
export type FightEvent = { readonly after: Fight } & (
  | { readonly kind: 'move'; readonly by: Side; readonly id: MoveId; readonly move: FullMove; readonly aim: Part; readonly result: Result; readonly damage: number }
  | { readonly kind: 'status'; readonly on: Side; readonly status: Status }
  | { readonly kind: 'harm'; readonly on: Side; readonly from: 'bleed' | 'poison' | 'thorns' }
  | { readonly kind: 'ruse'; readonly on: 'you' } // it only played dead, and gets away
  | { readonly kind: 'last'; readonly on: Side }
  | { readonly kind: 'left'; readonly on: 'foe'; readonly friend: boolean }
);
export type Blow = { readonly by: Side; readonly plan: Plan; readonly move: FullMove };
export type Table = { readonly dice: Dice; readonly fight: Fight; readonly events: FightEvent[] };

export const freshCharge = (): Record<MoveId, number> => ({ bite: RULES.start, leg: RULES.start, body: RULES.start, call: RULES.start, special: RULES.start, guard: RULES.start });

export const rusesOf = (creature: Creature, rank: Rank): number => Number(rank === 'player' && perk(creature, 'possum') > 0);
export const standsOf = (creature: Creature, rank: Rank): number => Number(rank !== 'prey') + perk(creature, 'undying'); // of the enemies, only bosses have one

export const fighter = (creature: Creature, rank: Rank): Fighter => ({
  creature, rank, hp: 1, stale: 0, stance: 'open', last: standsOf(creature, rank), ruse: rusesOf(creature, rank), sneak: 1, ringing: 'not yet', awake: false, streak: 0, wall: 0, charge: freshCharge(),
  parts: { head: 1, body: 1, legs: 1, tail: 1, senses: 1 },
  status: { bleed: 0, poison: 0, stun: 0, blind: 0, fear: 0, rage: 0 },
  mods: { health: 0, attack: 0, defense: 0, speed: 0, dodge: 0, senses: 0 },
  focus: RULES.focus,
});

export const usable = (me: Fighter): MoveId[] => movesOf(me.creature).filter((id) => {
  if (id === 'special') return me.charge.special >= RULES.specialCharge;
  return id !== 'guard' || me.status.rage === 0;
});

// Hiding again straight away works half as well each time.
const fresh = (me: Fighter): number => RULES.tired ** Math.max(0, me.stale - 1);

// A high horse holds its head out of reach for as long as its legs hold it up.
const tooTall = (them: Fighter, { part }: FullMove): number => (part === 'head' && them.parts.legs > 0 ? RULES.tall * perk(them.creature, 'high horse') : 0);
const slips = (them: Fighter, id: MoveId, move: FullMove): number => RULES.dazzle * perk(them.creature, 'dazzle') + RULES.stripes * perk(them.creature, 'phantom') + RULES.slip * perk(them.creature, `slip ${id}`) + tooTall(them, move);

const hits = ({ dice }: Table, me: Fighter, them: Fighter, { plan, move }: Blow): boolean => {
  if (them.stance === 'hidden' && roll(dice) < fresh(them)) return false;
  if (move.sure > 0 || me.sneak > 1 || me.charge[plan.move] === RULES.full) return true;
  const chance = RULES.aimChance + RULES.aimStep * (stat(me, 'senses') - stat(them, 'dodge')) - slips(them, plan.move, move);
  return roll(dice) < clamp(chance, 0.2, 1) * (me.status.blind > 0 ? 0.5 : 1);
};

// What a fighter gains from taking a blow on its guard.
const held = (them: Fighter): void => {
  them.focus = Math.min(RULES.focus, them.focus + 1);
  addCharge(them, RULES.counter);
  heal(them, RULES.zen * perk(them.creature, 'zen'));
  if (them.ringing !== 'not yet' || perk(them.creature, 'headbanger') === 0) return;
  them.ringing = 'now';
  them.sneak = RULES.ring;
};

// The share of a blow that gets past a guard: none if the guard is charged as high, half if not, all of it if there is no guard or the blow ignores one.
const passing = (me: Fighter, them: Fighter, { plan: { move: id }, move }: Blow): number => {
  const smashes = move.breach > 0 || (perk(me.creature, 'reaper') > 0 && me.charge[id] === RULES.full);
  if (them.stance !== 'covered' || smashes) return 1;
  return me.charge[id] <= them.wall ? 0 : RULES.through;
};

// A blow that connects: what it does to health, to the part, and to charge.
interface Struck { readonly result: Result; readonly damage: number; readonly saved: boolean }
const land = (table: Table, blow: Blow): Struck => {
  const { by, plan: { move: id, aim }, move } = blow;
  const [me, them] = [table.fight[by], table.fight[other(by)]];
  const through = passing(me, them, blow);
  const guarded = through === 0;
  const { force, damage } = weight(table.fight, blow, through);
  const saved = lose(table, other(by), damage);
  const whole = brokenParts(them);
  crack(them, aim, force * (1 + move.maim));
  if (move.splash !== undefined) crack(them, move.splash, force);
  heal(me, RULES.boneMeal * perk(me.creature, 'bone eater') * (brokenParts(them) - whole));
  if (!guarded) addCharge(them, -move.drain);
  if (guarded) held(them);
  if (by === 'you') table.fight.blow = id;
  return { result: guarded ? 'guarded' : 'hit', damage, saved };
};

// Guarding or rolling up, it stops blows charged no higher than the move itself.
const takeStance = (me: Fighter, { plan, move }: Blow): void => {
  me.stance = move.stance;
  me.stale = move.stance !== 'open' ? me.stale + 1 : 0;
  me.wall = me.charge[plan.move];
};

const stopped = (result: Result): Struck => ({ result, damage: 0, saved: false });
const attempt = (table: Table, blow: Blow, whole: Fighter['parts']): Struck => {
  const { by, move } = blow;
  const me = table.fight[by];
  if (me.status.stun > 0) return stopped('stunned');
  if (me.parts[move.part] === 0 && whole[move.part] > 0 && perk(me.creature, 'unstoppable') === 0) return stopped('broken');
  takeStance(me, blow);
  if (move.power === 0) {
    me.streak = 0;
    return stopped('done');
  }
  const them = table.fight[other(by)];
  const struck = hits(table, me, them, blow) ? land(table, blow) : stopped('dodged');
  if (struck.result === 'dodged') {
    addCharge(them, RULES.zigzag * perk(them.creature, 'zigzag'));
    if (perk(them.creature, 'phantom') > 0) them.sneak = RULES.phantom;
  }
  me.sneak = 1;
  me.streak += 1;
  return struck;
};

const perform = (table: Table, by: Side, plan: Plan, whole: Fighter['parts']): void => {
  const me = table.fight[by];
  const move = moveOf(me.creature, plan.move);
  if (move === null) throw new Error(`no ${plan.move} to use`);
  const { result, damage, saved } = attempt(table, { by, plan, move }, whole);
  if (result === 'stunned') me.status.stun = 0;
  table.events.push({ kind: 'move', by, id: plan.move, move, aim: plan.aim, result, damage, ...snap(table) });
  if (saved) stand(table, other(by));
  if (result === 'hit' || result === 'done') follow(table, by, plan.move, move);
};

// Secrets that wait for a clean hit.
const strike = (table: Table, by: Side): void => {
  const [me, them] = [table.fight[by], table.fight[other(by)]];
  if (me.ringing === 'now') {
    afflict(table, other(by), 'stun');
    me.ringing = 'spent';
  }
  const stolen = perk(me.creature, 'nine tails');
  if (stolen === 0) return;
  addCharge(them, -stolen);
  addCharge(me, stolen);
};

// Some hides hurt whoever bites or claws them.
const touch = (table: Table, by: Side): void => {
  const { creature } = table.fight[other(by)];
  harm(table, by, 'thorns', RULES.thorns * perk(creature, 'thorns'));
  if (perk(creature, 'stinks') > 0) afflict(table, by, 'blind');
};

// What comes after a clean hit or a call: weaker stats, thorns and statuses.
const follow = (table: Table, by: Side, id: MoveId, move: FullMove): void => {
  const [me, them] = [table.fight[by], table.fight[other(by)]];
  const loud = id === 'call' ? 1 + perk(me.creature, 'loudmouth') : 1;
  shift(them, move.sap, loud);
  shift(me, move.lift, loud);
  if (move.power > 0) strike(table, by);
  if (id === 'bite' || id === 'leg') touch(table, by);
  if (id === 'bite' && perk(me.creature, 'ghost saber') > 0) afflict(table, other(by), 'bleed');
  if (move.self !== undefined) afflict(table, by, move.self);
  for (const status of inflicts(me.creature, id)) if (me.charge[id] >= RULES.ripe[status]) afflict(table, other(by), status);
};

const haste = (me: Fighter, id: MoveId): number => (moveOf(me.creature, id)?.haste ?? 0) * 100 - 50 * perk(me.creature, 'ponderous') + stat(me, 'speed');
const goesFirst = (fight: Fight, move: MoveId): Side => (haste(fight.you, move) >= haste(fight.foe, fight.intent.move) ? 'you' : 'foe');

const rest = (table: Table, side: Side, used: MoveId): void => {
  const me = table.fight[side];
  harm(table, side, 'bleed', Number(me.status.bleed > 0) * RULES.bleed * (1 + RULES.deep * perk(table.fight[other(side)].creature, 'ghost saber')));
  harm(table, side, 'poison', Number(me.status.poison > 0) * RULES.poison);
  addCharge(me, me.status.fear > 0 ? -1 : 1);
  me.charge[used] = used === 'guard' && perk(me.creature, 'tireless') > 0 ? Math.min(me.charge.guard, RULES.fortress) : 1;
  me.stance = 'open';
  if (table.fight.turn % 3 === 2 && perk(me.creature, 'evergreen') > 0) {
    for (const part of PARTS) me.parts[part] = 1;
    heal(me, RULES.sap);
  }
  for (const status of STATUSES) if (status !== 'stun' && status !== 'poison') me.status[status] = Math.max(0, me.status[status] - 1);
};

const weigh = (me: Fighter, them: Fighter, id: MoveId): number => {
  const move = moveOf(me.creature, id);
  if (move === null) return 0;
  if (id === 'guard') return 0.017 * me.charge.guard * (me.rank === 'boss' ? RULES.wary : 1);
  return move.power > 0 ? strength(me, them, id, move) : 0.02 * me.charge[id];
};

const cunningAim = (me: Fighter, them: Fighter): Part => {
  const reasons: readonly (readonly [boolean, Part])[] = [
    [Math.max(them.charge.bite, them.charge.special) === RULES.full, 'head'],
    [stat(them, 'speed') > stat(me, 'speed'), 'legs'],
    [stat(them, 'dodge') >= 4, 'tail'],
  ];
  if (them.hp < 0.35) return 'body';
  return reasons.find(([applies, part]) => applies && breakable(them, part) && them.parts[part] > 0)?.[1] ?? 'body';
};

const chooseAim = (dice: Dice, me: Fighter, them: Fighter): Part => {
  if (me.status.blind > 0) return 'body';
  if (me.rank === 'boss' || me.creature.mutations.length > 0) return cunningAim(me, them);
  return roll(dice) < 0.75 ? 'body' : pick(dice, PARTS);
};

export const isCalm = ({ creature }: Fighter): boolean => creature.genome.body === CALM;

const scheme = (dice: Dice, me: Fighter, them: Fighter): Intent => {
  if (isCalm(me)) return { move: 'guard', shown: 'guard', aim: 'body', focus: false };
  const [move = 'bite', next = move] = usable(me)
    .map((id) => ({ id, score: weigh(me, them, id) ** 2 * roll(dice) }))
    .toSorted((a, b) => b.score - a.score)
    .map(({ id }) => id);
  const feints = me.rank === 'boss' && perk(them.creature, 'sees through') === 0 && roll(dice) < RULES.feint;
  return { move, focus: false, aim: chooseAim(dice, me, them), shown: feints ? next : move };
};

export const begin = (dice: Dice, you: Fighter, foe: Fighter): Fight => {
  if (perk(you.creature, 'unseen') > 0) foe.status.stun = 1;
  if (perk(you.creature, 'devil horns') > 0 && perk(foe.creature, 'no fear') === 0) foe.status.fear = RULES.lastsFor.fear;
  return { you, foe, turn: 0, blow: 'bite', intent: scheme(dice, foe, you) };
};

export const takeTurn = (dice: Dice, fight: Fight, plan: Plan): FightEvent[] => {
  const table: Table = { dice, fight, events: [] };
  const { you, foe, intent } = fight;
  const whole = { you: { ...you.parts }, foe: { ...foe.parts } };
  if (plan.focus) concentrate(you, plan.move);
  const plans = { you: plan, foe: intent };
  const first = goesFirst(fight, plan.move);
  const again = (['you', 'foe'] as const).filter((side) => fight.turn % 3 === 2 && perk(fight[side].creature, 'blur') > 0);
  for (const by of [first, other(first), ...again]) if (!over(fight) && !(by === 'foe' && isCalm(foe))) perform(table, by, plans[by], whole[by]);
  for (const side of ['you', 'foe'] as const) if (!over(fight)) rest(table, side, plans[side].move);
  fight.intent = scheme(dice, foe, you);
  fight.turn += 1;
  return table.events;
};

// Turning your back: the blow it was already planning lands, unless your legs were made for this.
export const partingHit = (dice: Dice, fight: Fight): FightEvent[] => {
  const table: Table = { dice, fight, events: [] };
  if (perk(fight.you.creature, 'bolt') === 0) perform(table, 'foe', fight.intent, { ...fight.foe.parts });
  return table.events;
};

// Whether this blow would finish the enemy this turn: the same dice, played out on a copy.
const kills = (dice: Dice, fight: Fight, plan: Plan): boolean => {
  const dream = structuredClone(fight);
  takeTurn({ seed: dice.seed }, dream, plan);
  return dream.foe.hp <= 0;
};

// A calm animal: hit it and it is gone before the blow lands, unless that blow would kill it. Guard long enough and it trusts you.
export const parley = (dice: Dice, fight: Fight, plan: Plan): FightEvent[] => {
  const power = moveOf(fight.you.creature, plan.move)?.power ?? 0;
  if (power > 0 && !kills(dice, fight, plan)) return [{ kind: 'left', on: 'foe', friend: false, after: structuredClone(fight) }];
  const events = takeTurn(dice, fight, plan);
  return fight.you.stale < RULES.trust ? events : [...events, { kind: 'left', on: 'foe', friend: true, after: structuredClone(fight) }];
};
