import assert from 'node:assert/strict';
import { canAim, oddsOf } from '../src/rules/aim.ts';
import { RULES } from '../src/rules/balance.ts';
import { born, builds, moveAt, moveOf, purebred } from '../src/rules/creature.ts';
import type { Creature } from '../src/rules/creature.ts';
import { begin, fighter } from '../src/rules/fight.ts';
import type { Fight } from '../src/rules/fight.ts';
import { strength, weight } from '../src/rules/force.ts';
import { fightPlans } from '../src/rules/game.ts';
import { BASICS, PARTS } from '../src/rules/moves.ts';
import type { MoveId, MutationId, Status } from '../src/rules/moves.ts';
import { lastBossOf } from '../src/rules/pack.ts';
import { AREA_IDS, species } from '../src/rules/species.ts';
import type { SpeciesId } from '../src/rules/species.ts';
import { check, landed, SEEDS } from './arena.ts';

const close = (actual: number, expected: number): void => { assert.ok(Math.abs(actual - expected) < 1e-9, `${actual} is not ${expected}`); };
const met = (you: SpeciesId, foe: SpeciesId): Fight => begin({ seed: 1 }, fighter(born(purebred(you)), 'player'), fighter(born(purebred(foe)), 'prey'));
const aims = (fight: Fight, id: MoveId): string[] => [...new Set(fightPlans(fight).filter(({ move }) => move === id).map(({ aim }) => aim))];

const tusks = (charge: number) => landed({ you: 'mammoth', move: 'special', prepare: ({ you }) => { you.charge.special = charge; } });
const targets = (id: SpeciesId) => new Set(SEEDS.map((seed) => begin({ seed }, fighter(born(purebred(id)), 'player'), fighter(born(purebred('bison')), 'prey')).intent.aim));
const claws = (charge: number) => landed({ you: 'megatherium', move: 'special', foeMove: 'guard', prepare: ({ you, foe }) => { you.charge.special = charge; foe.charge.guard = RULES.full; } }).yours.result;
const jaws = (foeMove: MoveId, charge = 3) => landed({ you: 'hippo', move: 'special', foeMove, prepare: ({ you, foe }) => { you.hp = 0.5; you.charge.special = charge; foe.charge.guard = RULES.full; } });
const maul = (charge: number): boolean => landed({ you: 'grizzly', move: 'special', prepare: ({ you }) => { you.charge.special = charge; } }).fight.foe.status.bleed > 0;
// Whether its special, at this charge, gives the enemy a status.
const leaves = (you: SpeciesId, status: Status, charge: number, foe: SpeciesId = 'bison'): boolean =>
  landed({ you, foe, move: 'special', prepare: (fight) => { fight.you.charge.special = charge; } }).events.some((event) => event.kind === 'status' && event.on === 'foe' && event.status === status);
const share = (creature: Creature): number => {
  const [boss, player] = (['boss', 'player'] as const).map((rank) => fighter(creature, rank));
  const target = fighter(born(purebred('dog')), 'player');
  assert.ok(boss !== undefined && player !== undefined);
  const move = moveAt(boss, 'bite');
  assert.ok(move !== null);
  return strength(boss, target, 'bite', move) / strength(player, target, 'bite', move);
};

// ---------- a mammoth and a zebra: no aiming ----------
check('a tusk charge always hits the body, and at full charge the legs as well, with nothing extra for the body', () => {
  const fight = met('mammoth', 'bison');
  fight.you.charge.special = RULES.full;
  assert.deepEqual([aims(fight, 'special'), aims(fight, 'bite')], [['body'], [...PARTS]]);
  const [five, six] = [tusks(5), tusks(RULES.full)];
  assert.deepEqual([five.fight.foe.parts.legs, six.fight.foe.parts.legs < 1], [1, true]);
  const step = (RULES.chargeBase + RULES.chargeStep * RULES.full) / (RULES.chargeBase + RULES.chargeStep * 5);
  close(six.yours.damage / five.yours.damage, step);
});
check('nobody can aim at a zebra or land a critical hit on it, unless they hear where it is', () => {
  const fight = met('lynx', 'zebra');
  assert.deepEqual(aims(fight, 'bite'), ['body']);
  fight.you.edge = true;
  assert.equal(oddsOf(fight, 'you', { move: 'bite', aim: 'body', focus: false })?.critical, 0);
  fight.you.creature.mutations.push('echo');
  assert.deepEqual([canAim(fight.you, fight.foe, 'bite'), oddsOf(fight, 'you', { move: 'bite', aim: 'body', focus: false })?.critical], [true, 1]);
});
check('an enemy does not aim at a zebra either', () => {
  assert.deepEqual([[...targets('zebra')], targets('horse').size > 1], [['body'], true]);
});

// ---------- what a move does besides damage ----------
check('giant claws go through a guard at full charge only', () => {
  assert.deepEqual([claws(5), claws(RULES.full)], ['guarded', 'hit']);
});
check('river jaws heal by a share of the damage, and nothing through a guard', () => {
  const { fight, yours } = jaws('call');
  close(fight.you.hp - 0.5, 0.2 * yours.damage);
  close(jaws('guard').fight.you.hp, 0.5);
});
check('a maul makes the enemy bleed from the usual charge', () => {
  assert.deepEqual([maul(RULES.ripe.bleed - 1), maul(RULES.ripe.bleed)], [false, true]);
});
check('a neck swing can be dodged, slows, and stuns at full charge only', () => {
  const move = moveOf(born(purebred('giraffe')), 'special');
  assert.deepEqual([move?.sure, move?.sap], [0, { speed: -1 }]);
  assert.deepEqual([leaves('giraffe', 'stun', RULES.full - 1), leaves('giraffe', 'stun', RULES.full)], [false, true]);
});
check('a cliff pounce stuns at full charge, but only when it goes first, and defense counts', () => {
  assert.deepEqual([leaves('snowleopard', 'stun', RULES.full - 1), leaves('snowleopard', 'stun', RULES.full), leaves('snowleopard', 'stun', RULES.full, 'cheetah')], [false, true, false]);
  assert.equal(moveOf(born(purebred('snowleopard')), 'special')?.raw, 0);
});
check('a peekaboo is a punch that blinds, and takes the legs of a spider monkey', () => {
  const move = moveOf(born(purebred('spidermonkey')), 'special');
  assert.deepEqual([move?.power, move?.part], [BASICS.punch.power, BASICS.punch.part]);
  assert.deepEqual([leaves('spidermonkey', 'blind', 3), leaves('spidermonkey', 'blind', 4)], [false, true]);
});

// ---------- the hare ----------
check('a hare is harder to hit than its dodge alone makes it', () => {
  const [hare, plain] = [met('bison', 'hare'), met('bison', 'hare')];
  Object.assign(plain.foe, { creature: { ...plain.foe.creature, genome: { ...plain.foe.creature.genome, special: 'bison' } } });
  const hit = [plain, hare].map((fight) => oddsOf(fight, 'you', { move: 'body', aim: 'body', focus: false })?.hit ?? 0);
  close((hit[0] ?? 0) - (hit[1] ?? 0), 0.15);
});

// ---------- the sable antelope ----------
const hunts = (you: SpeciesId, foe: SpeciesId): number => {
  const fight = met(you, foe);
  const move = moveAt(fight.you, 'bite');
  assert.ok(move !== null);
  return weight(fight, { by: 'you', plan: { move: 'bite', aim: 'body', focus: false }, move }).damage / strength(fight.you, fight.foe, 'bite', move);
};
check('a sable antelope hits harder when the enemy has the higher health number, and only then', () => {
  assert.deepEqual([species('sable').stats.health, species('dog').stats.health], [3, 3]);
  close(hunts('sable', 'moose'), 1.2);
  for (const foe of ['dog', 'lynx'] as const) close(hunts('sable', foe), 1);
  close(hunts('cougar', 'moose'), 1);
});

// ---------- a part that never breaks ----------
check('a wombat slams from its first level, straight through a guard', () => {
  const slams = born(purebred('wombat'));
  assert.deepEqual([moveOf(slams, 'body')?.name, moveOf(slams, 'body')?.breach, moveOf(born(purebred('buffalo')), 'body')?.name], ['body slam', 1, 'shove']);
});

// ---------- claws ----------
// Damage to health and to the part, for the same leg attack aimed at the head and at the body.
const swipe = (id: SpeciesId, aim: 'head' | 'body') => {
  const fight = begin({ seed: 1 }, fighter(born(purebred(id)), 'player'), fighter(born(purebred('capybara')), 'player'));
  const move = moveOf(fight.you.creature, 'leg');
  assert.ok(move);
  return weight(fight, { by: 'you', plan: { move: 'leg', aim, focus: false }, move });
};
check('an aimed claw takes more health than any other aimed attack, hurts the part no faster, and does no more to a hurt part', () => {
  const kept = (id: SpeciesId): number => Math.round((swipe(id, 'head').damage / swipe(id, 'body').damage) * 100) / 100;
  assert.deepEqual([kept('wolf'), kept('zebra')], [BASICS.claw.rakes, RULES.aimed]);
  assert.ok(BASICS.claw.rakes > RULES.aimed && BASICS.claw.rakes < 1);
  assert.equal(swipe('wolf', 'head').force, swipe('wolf', 'body').force);
  assert.equal(moveOf(born(purebred('wolf')), 'leg')?.opening, 0);
});

// ---------- spines ----------
const pricks = (move: MoveId, aim: 'head' | 'body'): boolean =>
  landed({ you: 'bison', foe: 'dog', move, aim, prepare: ({ foe }) => { foe.creature.mutations.push('spines'); } }).events.some((event) => event.kind === 'harm' && event.from === 'thorns');
check('spines hurt whoever strikes the body, with any attack, and nobody who aims elsewhere', () => {
  assert.deepEqual([pricks('bite', 'body'), pricks('body', 'body'), pricks('bite', 'head')], [true, true, false]);
});

// ---------- adrenal glands ----------
const flares = (hp: number, raged = false, mutations: readonly MutationId[] = ['adrenal']) => {
  const { you } = landed({ you: 'wolf', foe: 'bison', move: 'call', foeMove: 'call', prepare: (fight) => { fight.you.creature.mutations.push(...mutations); fight.you.hp = hp; fight.you.raged = raged; } }).fight;
  return you.status.rage;
};
check('adrenal glands enrage it once a fight, for the full three turns, and only below half health', () => {
  assert.deepEqual([flares(0.4), flares(0.4, true), flares(0.6), flares(0.4, false, [])], [3, 0, 0, 0]);
});

// ---------- the camel ----------
const drinks = (hp: number, drank = false) => {
  const { you } = landed({ you: 'camel', foe: 'bison', move: 'call', foeMove: 'call', prepare: (fight) => { fight.you.hp = hp; fight.you.drank = drank; } }).fight;
  return { healed: Math.round((you.hp - hp) * 100), drank: you.drank };
};
check('a camel heals 10% once a fight, and only below half health', () => {
  assert.deepEqual([drinks(0.4), drinks(0.4, true), drinks(0.6)], [{ healed: 10, drank: true }, { healed: 0, drank: true }, { healed: 0, drank: false }]);
});

// ---------- the moose ----------
const shedding = (foe: SpeciesId, shed = false) => {
  const { foe: them } = landed({ you: 'bison', foe, move: 'bite', aim: 'legs', prepare: (fight) => { fight.foe.parts.legs = 0.05; fight.foe.shed = shed; } }).fight;
  return { legs: them.parts.legs, shed: them.shed, hurt: them.hp < 1 };
};
check('a moose loses its antlers instead of a part: the part stays as it was, the blow still hurts', () => {
  assert.deepEqual(shedding('moose'), { legs: 0.05, shed: true, hurt: true });
});
check('it sheds once a fight, and only an animal with the ability does', () => {
  assert.equal(shedding('moose', true).legs, 0);
  assert.deepEqual(shedding('bison'), { legs: 0, shed: false, hurt: true });
  assert.equal(fighter(born(purebred('moose')), 'player').shed, false);
});
check('a blow that breaks nothing leaves the antlers on', () => {
  const { foe } = landed({ you: 'bison', foe: 'moose', move: 'bite', aim: 'legs' }).fight;
  assert.ok(foe.parts.legs > 0 && foe.parts.legs < 1 && !foe.shed);
});

// ---------- bosses hit harder as the game goes on ----------
check('a mutant boss hits harder than a first one, and the last boss as hard as a player', () => {
  const [mutant] = builds('mammoth', 'camel');
  assert.ok(mutant !== undefined);
  close(share(born(purebred('mammoth'))), 0.85);
  close(share(born(mutant)), 0.9);
  for (const id of AREA_IDS) close(share(born(lastBossOf(id))), 1);
});
