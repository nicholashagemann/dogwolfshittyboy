import { RULES } from './balance.js';
import { BASICS, CALLS, complete, GUARD, LADDERS, MOVES, mutation, MUTATION_IDS, PARTS, SLOTS } from './moves.js';


import { pick, sample } from './rng.js';
import { secret, secretBetween } from './secrets.js';

import { species, STATS } from './species.js';


// An animal is which species each piece came from. A purebred is one species six times.

                                                                                                                                                                                                       // signature: a boss, which keeps its extinct parent's move even as a special cross

const ATTACKS = ['bite', 'leg', 'body']         ;
export const SOURCE                                          = { health: 'body', attack: 'head', defense: 'body', speed: 'legs', dodge: 'tail', senses: 'senses' };

export const purebred = (id           )         => ({ head: id, body: id, legs: id, tail: id, senses: id, special: id });

const SPLITS                               = PARTS.flatMap((a, i) => PARTS.slice(i + 1).map((b) => [a, b]));

// An ability that is a move needs the part it is made with: no giant claws on a zebra's legs. A trait can come from either parent.
export const canUse = (genome                    , id           )          => {
  const { special } = species(id);
  return special.kind === 'trait' || genome[special.move.part] === id;
};
// Two parts from each parent, then one gives its senses and the other its ability: twelve ways a pair. Nine lives are for a pure cat only, so a cat never gives its ability.
export const ways = (a           , b           )           =>
  SPLITS.flatMap((mine) => {
    const from = (part      )            => (mine.includes(part) ? a : b);
    const body = { head: from('head'), body: from('body'), legs: from('legs'), tail: from('tail') };
    return [{ ...body, senses: a, special: b === 'cat' ? a : b }, { ...body, senses: b, special: a === 'cat' ? b : a }];
  });
// The ways that are allowed. A special cross can have them all, as it has an ability of its own.
export const builds = (a           , b           )           => ways(a, b).filter((genome) => secretBetween(a, b) !== null || canUse(genome, genome.special));

export const nameOf = (genome        )         => {
  const [head, body] = [species(genome.head).name, species(genome.body).name];
  return head === body ? head : `${head} ${body}`;
};

// What to call it: a secret has a name of its own.
export const titleOf = ({ genome, secret: hidden }          )         => (hidden === null ? nameOf(genome) : secret(hidden).name);

const secretOf = (genome        )                  => {
  const [a, b] = new Set(PARTS.map((part) => genome[part]));
  return a === undefined || b === undefined ? null : secretBetween(a, b);
};

export const born = (genome        , kills = 0, mutations               = [])           => {
  return { genome, mutations, meals: 0, secret: secretOf(genome), xp: { bite: kills, leg: kills, body: kills, call: kills, special: kills, guard: kills } };
};

// An enemy is trained like a player: one favorite attack at the area's level, everything else about half as far along.
const killsFor = (level        )         => RULES.kills[level - 2] ?? 0;
export const trained = (dice      , genome        , level        )           => {
  const beast = born(genome, killsFor(Math.ceil(level / 2)));
  beast.xp[pick(dice, ATTACKS)] = killsFor(level);
  return beast;
};

// The finished animal is as big as its body and legs, with the body counting twice.
const sizeOf = ({ body, legs }        )         => (2 * species(body).size + species(legs).size) / 3;

// Resizing a part to fit costs it something. Shrinking takes strength, stretching takes finesse, and a head minds either.
const costOf = (genome        , stat      )         => {
  const shrunk = species(genome[SOURCE[stat]]).size - sizeOf(genome);
  const costs                                 = {
    health: Math.max(0, shrunk), defense: Math.max(0, shrunk), attack: Math.abs(shrunk), speed: Math.max(0, -shrunk), dodge: Math.max(0, -shrunk), senses: 0,
  };
  return costs[stat] * RULES.resize;
};

const inherited = (genome        , stat      )         => Math.max(0.5, species(genome[SOURCE[stat]]).stats[stat] - costOf(genome, stat));

export const perk = ({ genome, mutations, secret: hidden }          , name             )         => {
  const { special } = species(genome.special);
  const own = special.kind === 'trait' ? special.perks : {};
  const inborn = (hidden === null ? own : secret(hidden).perks)[name] ?? 0; // an animal has one ability: a special cross its own
  return mutations.reduce((sum, id) => sum + (mutation(id).perks?.[name] ?? 0), inborn);
};

const LEAST = 0.5;
export const isPure = (genome        )          => new Set(PARTS.map((part) => genome[part])).size === 1;

// A body can only carry so many points, senses aside. All the rest give up what is over: a big body mostly speed and dodge, a small one mostly strength.
const tilt = (stat      , size        )         => {
  if (stat === 'senses') return 0;
  const big = (size - 3) / 4;
  return stat === 'speed' || stat === 'dodge' ? 1 + big : 1 - big;
};
// A special cross is always the same animal, whichever parts it got.
const lineOf = (hidden          )                                 => {
  const at = (i        )         => Number(secret(hidden).line[i]);
  return { health: at(0), attack: at(1), defense: at(2), speed: at(3), dodge: at(4), senses: at(5) };
};
const carried = (genome        , hidden                 )                                 => {
  if (hidden !== null) return lineOf(hidden);
  const at = (stat      )         => inherited(genome, stat);
  const stats = { health: at('health'), attack: at('attack'), defense: at('defense'), speed: at('speed'), dodge: at('dodge'), senses: at('senses') };
  const over = STATS.reduce((sum, stat) => sum + stats[stat], 0) - RULES.cap;
  if (isPure(genome) || over <= 0) return stats;
  const room = (stat      )         => (stats[stat] - LEAST) * tilt(stat, sizeOf(genome));
  const share = over / STATS.reduce((sum, stat) => sum + room(stat), 0);
  const lost = STATS.map((stat) => [stat, room(stat) * share]         );
  for (const [stat, points] of lost) stats[stat] -= points;
  return stats;
};
export const statOf = (creature          , stat      )         => {
  const { genome, mutations, meals, secret: hidden } = creature;
  const feasts = { health: Math.ceil(meals / 2), attack: Math.floor(meals / 2), defense: 0, speed: 0, dodge: 0, senses: 0 }; // they feed one, then the other
  const fed = RULES.hog * feasts[stat] * perk(creature, 'hogzilla');
  const grown = mutations.reduce((sum, id) => sum + (mutation(id).stats?.[stat] ?? 0), 0);
  const inborn = carried(genome, hidden)[stat];
  return inborn + grown + fed;
};

// The kills it takes to reach each level from the second on.
export const goalsOf = (creature          )                    => (perk(creature, 'quick study') > 0 ? [...RULES.kills, RULES.seventh] : RULES.kills);
export const levelOf = (creature          , id        )         => 1 + goalsOf(creature).filter((kills) => kills <= creature.xp[id]).length;

const basic = (creature          , id        , kind                     )           =>
  complete({ ...BASICS[kind], name: LADDERS[kind][levelOf(creature, id) - 1] ?? kind });

const slam = (creature          )           => {
  const plain = basic(creature, 'body', 'body');
  return perk(creature, 'batter') > 0 ? { ...plain, name: 'body slam', breach: 1 } : plain;
};

export const moveOf = (creature          , id        )                  => {
  const { genome } = creature;
  const { special } = species(genome.special);
  switch (id) {
    case 'bite': return basic(creature, id, 'bite');
    case 'leg': return basic(creature, id, species(genome.legs).legs);
    case 'body': return slam(creature);
    case 'call': return complete(CALLS[species(genome.head).call]);
    case 'special': return special.kind === 'move' && (creature.secret === null || creature.signature === true) ? complete(special.move) : null;
    case 'guard': return complete(GUARD);
  }
};

// The move as it is at this charge: a signature move has something extra when it is full.
export const moveAt = ({ creature, charge }                                                                                    , id        )                  => {
  const move = moveOf(creature, id);
  return move?.peak === undefined || charge[id] < RULES.full ? move : { ...move, ...move.peak };
};

export const movesOf = (creature          )           => MOVES.filter((id) => moveOf(creature, id) !== null);

export const inflicts = (creature          , id        )           =>
  [moveOf(creature, id)?.inflict, ...creature.mutations.map((each) => mutation(each).inflict?.[id])].filter((status) => status !== undefined);

// The charge a status needs on this move: some mutations are quicker about it.
export const ripeOf = (creature          , id        , status        )         => {
  const early = creature.mutations.map((each) => mutation(each)).filter(({ inflict }) => inflict?.[id] === status).map(({ ripe }) => ripe ?? RULES.ripe[status]);
  const move = moveOf(creature, id);
  return Math.min(...(move?.inflict === status ? [move.ripe ?? RULES.ripe[status], ...early] : early));
};

// One mutation each for some of the parts that have not mutated yet.
export const drawMutations = (dice      , { mutations }          , count        )               => {
  const free = SLOTS.filter((part) => !mutations.some((id) => mutation(id).part === part));
  return sample(dice, free, count).flatMap((part) => sample(dice, MUTATION_IDS.filter((id) => mutation(id).part === part), 1));
};
// How big hogzilla has grown, on the screen as well as in its stats.
export const growthOf = (creature          )         => (perk(creature, 'hogzilla') === 0 ? 1 : Math.min(9, 1 + creature.meals * 0.16));
