import { RULES } from './balance.ts';
import { isPure, levelOf, moveOf, perk, SOURCE, statOf } from './creature.ts';
import type { Blow, Fight, Fighter, Plan, Side } from './fight.ts';
import { concentrate } from './focus.ts';
import type { FullMove, MoveId, Part } from './moves.ts';
import type { Stat } from './species.ts';
import { other } from './wounds.ts';

// How hard a blow lands: the numbers behind every attack, and behind what its card promises.
const injury = (me: Fighter, part: Part | 'senses'): number => RULES.broken + (1 - RULES.broken) * Math.max(me.parts[part], RULES.regrow * perk(me.creature, 'unstoppable'));
export const stat = (me: Fighter, name: Stat): number => (name === 'dodge' && me.held > 0 ? 0 : Math.max(0, (statOf(me.creature, name) + me.mods[name]) * injury(me, SOURCE[name])));

// Bosses hit harder as the game goes on: purebreds first, then the crossed ones, and the very last one hardest.
const fury = ({ rank, creature }: Fighter): keyof typeof RULES.fierce => {
  if (rank !== 'boss') return rank;
  if (creature.secret !== null) return 'last';
  return isPure(creature.genome) ? 'boss' : 'mutant';
};

// How hard it hits: everything that is up to the attacker, and nothing about the enemy.
export const might = (me: Fighter, id: MoveId, move: FullMove): number => {
  const charge = me.charge[id];
  const ready = (RULES.chargeBase + RULES.chargeStep * charge) * (1 + RULES.reaper * perk(me.creature, 'reaper') * Number(charge === RULES.full));
  const proud = RULES.ego * perk(me.creature, 'big ego') * Number(me.hp > RULES.humbled);
  const stilts = 1 + RULES.stilts * perk(me.creature, 'high horse') * Number(id === 'leg');
  const steps = RULES.sore.below.filter((share) => me.hp < share).length;
  const sore = 1 + perk(me.creature, 'sore') * (RULES.sore.step * steps);
  const eager = 1 + RULES.patience * perk(me.creature, 'patient') * me.waited;
  const grit = 1 + RULES.grit * perk(me.creature, 'grit') * (1 - me.hp);
  const mood = (1 + proud) * stilts * eager * sore * grit * (1 + move.healthy * me.hp);
  const skill = (1 + RULES.level * (levelOf(me.creature, id) - 1)) * injury(me, move.part) * (me.status.rage > 0 ? RULES.rage : 1);
  return (RULES.hit * RULES.fierce[fury(me)] * move.power * ready * mood * skill * (RULES.base + stat(me, 'attack')));
};

// Damage to a body with nothing in the way: share of the target's health.
export const strength = (me: Fighter, them: Fighter, id: MoveId, move: FullMove): number => {
  const armor = RULES.base + stat(them, 'defense') * (1 - move.raw) + RULES.hide * perk(them.creature, 'thick hide');
  const bulk = ((RULES.base + stat(them, 'health')) / (RULES.base + 3)) * RULES.tough[them.rank];
  return (might(me, id, move) * (1 + move.finish * (1 - them.hp)) * (1 + move.easy * Number(them.hp < 0.5))) / armor / bulk;
};

const haste = (me: Fighter, id: MoveId): number => (moveOf(me.creature, id)?.haste ?? 0) * 100 + stat(me, 'speed');
export const goesFirst = ({ you, foe }: Fight, yours: MoveId, theirs: MoveId): Side => (haste(you, yours) >= haste(foe, theirs) ? 'you' : 'foe');

// Bonuses that depend on the moment rather than on the two animals' numbers.
const moment = (fight: Fight, { by, plan: { aim }, move }: Blow): number => {
  const [{ creature: me, sneak, streak }, them] = [fight[by], fight[other(by)]];
  const opening = 1 + move.opening * (1 - them.parts[aim]);
  const ambush = 1 + Number(fight.turn === 0) * RULES.ambush * perk(me, 'ambush');
  const underdog = 1 + RULES.underdog * perk(me, 'underdog') * Number(statOf(them.creature, 'health') > statOf(me, 'health'));
  const herd = 1 + RULES.herd * streak * perk(me, 'stampede');
  const bolt = 1 + RULES.bolt * perk(me, 'bolt') * Number(fight.first === by);
  return opening * ambush * sneak * herd * bolt * underdog;
};

// What a blow does if it lands and `through` of it gets past a guard: the force of it, and the health it takes.
export const weight = (fight: Fight, blow: Blow, through = 1): { force: number; damage: number } => {
  const { by, plan: { move: id, aim }, move } = blow;
  const me = fight[by];
  const force = strength(me, fight[other(by)], id, move) * moment(fight, blow) * through;
  return { force, damage: aim === 'body' ? force : force * (RULES.aimed + (1 - RULES.aimed) * perk(me.creature, 'true aim')) };
};

// The share of the enemy's health a plan takes if it lands on an open enemy, focus and all.
export const forecast = (fight: Fight, plan: Plan): number => {
  const move = moveOf(fight.you.creature, plan.move);
  if (move === null || move.power === 0) return 0;
  const dream = structuredClone(fight);
  if (plan.focus) concentrate(dream.you, plan.move);
  dream.first = goesFirst(dream, plan.move, fight.intent.shown); // no more than its stance gives away
  return weight(dream, { by: 'you', plan, move }).damage;
};
