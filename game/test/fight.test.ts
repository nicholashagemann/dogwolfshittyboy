import assert from 'node:assert/strict';
import { RULES } from '../src/rules/balance.ts';
import { born, moveOf, purebred } from '../src/rules/creature.ts';
import { begin, fighter, takeTurn, usable } from '../src/rules/fight.ts';
import type { Fight, FightEvent, Fighter } from '../src/rules/fight.ts';
import { forecast, strength } from '../src/rules/force.ts';
import type { MoveId, MutationId } from '../src/rules/moves.ts';
import { species } from '../src/rules/species.ts';
import type { SpeciesId } from '../src/rules/species.ts';
import { check, landed, SEEDS, strikes, turn } from './arena.ts';

const close = (actual: number, expected: number): void => { assert.ok(Math.abs(actual - expected) < 1e-9, `${actual} is not ${expected}`); };
const power = (id: SpeciesId, move: MoveId, prepare: (me: Fighter, them: Fighter) => void = () => {}): number => {
  const [me, them] = [fighter(born(purebred(id)), 'player'), fighter(born(purebred('bison')), 'prey')];
  prepare(me, them);
  const full = moveOf(me.creature, move);
  assert.ok(full !== null);
  return strength(me, them, move, full);
};
const firstMove = (you: SpeciesId, foe: SpeciesId, move: MoveId) => turn({ you, foe, move }).events.find(({ kind }) => kind === 'move');
const mover = (event: ReturnType<typeof firstMove>) => (event?.kind === 'move' ? event.by : null);
const armored = (_: Fighter, them: Fighter) => { them.mods.defense = 2; };
const headShare = landed({ you: 'dog', move: 'bite', aim: 'head' });
const torn = (move: MoveId) => {
  const { fight, yours } = landed({ you: 'hyena', move, aim: 'legs', prepare: ({ you }) => { you.charge[move] = 1; } });
  return (1 - fight.foe.parts.legs) / yours.damage;
};
const ripAt = (legs: number) => landed({ you: 'boar', move: 'special', aim: 'legs', prepare: ({ foe }) => { foe.parts.legs = legs; } }).yours.damage;
const half = (me: Fighter) => { me.hp = 0.5; };
const weak = (_: Fighter, them: Fighter) => { them.hp = 0.5; };
const charged = (charge: number) => (me: Fighter) => { me.charge.special = charge; };
const angry = (me: Fighter) => { me.status.rage = 2; };
const misses = (blind: number) => SEEDS.filter((seed) => turn({ you: 'dog', move: 'bite', prepare: ({ you }) => { you.status.blind = blind; } }, seed).yours?.result === 'dodged').length;
const aimsAt = (id: SpeciesId) => new Set(SEEDS.map((seed) => {
  const you = fighter(born(purebred(id)), 'player');
  const foe = fighter(born(purebred('mammoth')), 'boss');
  const fight: Fight = { you, foe, turn: 1, first: 'you', blow: 'bite', intent: { move: 'guard', shown: 'guard', aim: 'body', focus: false } };
  you.charge.bite = RULES.full;
  takeTurn({ seed }, fight, { move: 'guard', aim: 'body', focus: false });
  return fight.intent.aim;
}));
const answer = (head: number) => landed({ you: 'cougar', move: 'special', aim: 'head', foeMove: 'bite', prepare: ({ foe }) => { foe.parts.head = head; } }).theirs?.result;
const caught = (stale: number) => SEEDS.filter((seed) => turn({ you: 'arcticfox', foe: 'bison', move: 'special', foeMove: 'bite', prepare: ({ you }) => { you.stale = stale; } }, seed).theirs?.result === 'hit').length;
const pounce = (now: number) => landed({ you: 'tiger', move: 'bite', prepare: (fight) => { fight.turn = now; } }).yours.damage;
const missed = (foe: SpeciesId) => SEEDS.filter((seed) => turn({ you: 'wolf', foe, move: 'bite' }, seed).yours?.result === 'dodged').length;
const after = (result: string) => SEEDS.map((seed) => turn({ you: 'hare', foe: 'bison', move: 'guard', foeMove: 'bite', prepare: ({ you }) => { you.charge.guard = RULES.full; } }, seed)).find(({ theirs }) => theirs?.result === result)?.fight.you.charge.bite;
const blow = (sneak: number) => landed({ you: 'opossum', move: 'bite', prepare: ({ you }) => { you.sneak = sneak; } });
const grown = (id: MutationId, side: 'you' | 'foe') => (fight: Fight): void => { fight[side].creature.mutations.push(id); };
const interrupted = (foe: SpeciesId) => landed({ you: 'cougar', foe, move: 'special', aim: 'head', foeMove: 'bite', prepare: (fight) => { fight.foe.parts.head = 0.01; } });
const theirResult = (events: readonly FightEvent[]) => strikes(events).find(({ by }) => by === 'foe')?.result;
const slips = (move: MoveId, id: MutationId) => SEEDS.filter((seed) => turn({ you: 'bison', move, prepare: grown(id, 'foe') }, seed).yours?.result === 'dodged').length;
const aimed = (aim: 'head' | 'body') => landed({ you: 'dog', move: 'bite', aim, secret: 'eyes' }).yours.damage;
const feints = (mutations: MutationId[]) => SEEDS.filter((seed) => {
  const { intent } = begin({ seed }, fighter(born(purebred('dog'), 0, mutations), 'player'), fighter(born(purebred('mammoth')), 'boss'));
  return intent.shown !== intent.move;
}).length;
const hareDodges = (move: MoveId) => SEEDS.filter((seed) => turn({ you: 'anteater', foe: 'hare', move }, seed).yours?.result === 'dodged').length;

// ---------- knobs ----------
check('haste: a leap beats a hare, an ice breaker loses a tie', () => {
  assert.equal(mover(firstMove('cougar', 'hare', 'bite')), 'foe');
  assert.equal(mover(firstMove('cougar', 'hare', 'special')), 'you');
  assert.equal(mover(firstMove('polarbear', 'mammoth', 'bite')), 'you');
  assert.equal(mover(firstMove('polarbear', 'mammoth', 'special')), 'foe');
});
check('sure: a hooked hug ignores how well a hare dodges, a bite does not', () => {
  assert.ok(hareDodges('special') < SEEDS.length * 0.12 && hareDodges('bite') > SEEDS.length * 0.15, `${hareDodges('special')} and ${hareDodges('bite')}`);
});
// How often each side's bite is dodged by a hare, at a given charge.
const dodges = (charge: number) => (['yours', 'theirs'] as const).map((side) => SEEDS.filter((seed) => turn({
  you: side === 'yours' ? 'bison' : 'hare', foe: side === 'yours' ? 'hare' : 'bison', move: side === 'yours' ? 'bite' : 'call', foeMove: side === 'yours' ? 'call' : 'bite',
  prepare: ({ you, foe }) => { you.charge.bite = charge; foe.charge.bite = charge; },
}, seed)[side]?.result === 'dodged').length);
check('a fully charged move is dodged less often, yours or theirs, but it can be', () => {
  const [full, less] = [dodges(RULES.full), dodges(RULES.full - 1)];
  assert.ok(full.every((count, i) => count > 0 && count < (less[i] ?? 0) * 0.85), `${full.join()} and ${less.join()}`);
});
check('the forecast is exactly the damage a clean hit does: aim, focus, ambush, hurt parts and runs of attacks included', () => {
  const plans = [
    ['tiger', 'bite', 'body', false], ['tiger', 'bite', 'head', true], ['boar', 'special', 'legs', false], ['dog', 'leg', 'tail', true], ['hippo', 'special', 'body', true],
  ] as const;
  for (const [you, move, aim, focus] of plans) for (const first of [0, 4]) {
    const ready = (seed: number) => {
      const fight = begin({ seed }, fighter({ ...born(purebred(you)), secret: 'stampede' }, 'player'), fighter(born(purebred('moose')), 'player'));
      Object.assign(fight, { turn: first, intent: { move: 'call', shown: 'call', aim: 'body', focus: false } });
      Object.assign(fight.foe.parts, { head: 0.6, legs: 0.6 });
      fight.you.streak = first;
      fight.foe.status.stun = 1;
      return fight;
    };
    const clean = SEEDS.map((seed) => strikes(takeTurn({ seed }, ready(seed), { move, aim, focus })).find(({ by }) => by === 'you')).find((event) => event?.result === 'hit' && !event.critical);
    close(clean?.damage ?? 0, forecast(ready(1), { move, aim, focus }));
  }
  assert.equal(forecast(begin({ seed: 1 }, fighter(born(purebred('dog')), 'player'), fighter(born(purebred('moose')), 'prey')), { move: 'guard', aim: 'body', focus: false }), 0);
});
check('raw: a cliff pounce does not care about defense', () => {
  close(power('snowleopard', 'special', armored), power('snowleopard', 'special'));
  assert.ok(power('snowleopard', 'bite', armored) < power('snowleopard', 'bite'));
});
check('aiming at a part costs damage to health', () => { close(headShare.yours.damage / landed({ you: 'dog', move: 'bite' }).yours.damage, RULES.aimed); });
check('maim and splash: more harm to the part, or to a second one', () => {
  close(torn('special') / torn('bite'), 2);
  const { parts } = landed({ you: 'mammoth', move: 'special', aim: 'head' }).fight.foe;
  assert.ok(parts.head < 1 && parts.legs < 1 && parts.tail === 1);
});
check('opening: a tusk rip doubles down on a hurt part', () => {
  close(ripAt(0.5) / ripAt(1), 1.5);
});
check('healthy, finish, surge and grit each follow their own condition', () => {
  close(power('bison', 'special') / power('bison', 'special', half), 1.6 / 1.3);
  close(power('gorilla', 'leg', weak) / power('gorilla', 'leg'), 1.2);
  close(power('hippo', 'special', charged(6)) / power('hippo', 'special', charged(5)), (1.4 / 1.25) * 1.8);
  close(power('wolverine', 'bite', half) / power('wolverine', 'bite'), 1 + RULES.grit / 2);
});
check('drain: a trunk throw empties their charge', () => {
  assert.equal(landed({ you: 'elephant', move: 'special' }).yours.after.foe.charge.bite, 1);
});
check('dazzle: stripes make every blow likelier to miss', () => {
  assert.equal(species('zebra').stats.dodge, species('snowleopard').stats.dodge - 1);
  assert.ok(missed('zebra') > missed('cougar'));
});
check('zigzag: a hare that dodges charges its moves', () => {
  assert.equal(after('dodged'), RULES.start + 1 + 2 * RULES.zigzag);
  assert.equal(after('guarded'), RULES.start + 1 + RULES.counter);
});
const last = (id: SpeciesId, rank: 'player' | 'prey' | 'boss'): number => fighter(born(purebred(id)), rank).last;
check('of the enemies only bosses have a Last Stand, not even an opossum', () => {
  assert.deepEqual([last('opossum', 'player'), last('opossum', 'prey'), last('wolf', 'prey'), last('mammoth', 'boss')], [1, 0, 0, 1]);
});
check('a sharpened blow hits that much harder, cannot miss, and is spent', () => {
  close(blow(3).yours.damage / blow(1).yours.damage, 3);
  assert.equal(blow(3).fight.you.sneak, 1);
});
check('sap, lift and self: moods move and stop at the limit', () => {
  assert.equal(landed({ you: 'dog', move: 'call' }).fight.foe.mods.attack, -2);
  assert.deepEqual([landed({ you: 'gorilla', move: 'special', foeMove: 'guard' }).fight.you.mods].map(({ attack, defense }) => [attack, defense]), [[1, 1]]);
  assert.equal(landed({ you: 'wolf', move: 'call', foeMove: 'guard', prepare: ({ you }) => { you.mods.attack = RULES.shift; } }).fight.you.mods.attack, RULES.shift);
  assert.ok(landed({ you: 'bull', move: 'special' }).fight.you.status.rage > 0);
});

// ---------- statuses ----------
const inflicted = (charge: number, you: SpeciesId, foe: SpeciesId = 'bison') =>
  landed({ you, foe, move: 'special', prepare: (fight) => { fight.you.charge.special = charge; } }).events.filter(({ kind }) => kind === 'status').length;
const sick = (status: keyof Fighter['status'], turns: number, move: MoveId = 'bite') =>
  landed({ you: 'dog', move, prepare: ({ you }) => { you.status[status] = turns; } });

check('they need a ripe move', () => {
  assert.equal(inflicted(RULES.ripe.blind - 1, 'skunk'), 0);
  assert.equal(inflicted(RULES.ripe.blind, 'skunk'), 1);
});
check('some animals shrug them off', () => {
  assert.equal(inflicted(RULES.ripe.stun, 'bighorn'), 1);
  assert.equal(inflicted(RULES.ripe.stun, 'bighorn', 'honeybadger'), 0);
  assert.equal(inflicted(RULES.ripe.fear, 'lion', 'honeybadger'), 0);
});
check('a stun costs exactly one turn', () => {
  const { yours, fight } = turn({ you: 'dog', move: 'bite', prepare: ({ you }) => { you.status.stun = 1; } });
  assert.equal(yours?.result, 'stunned');
  assert.equal(fight.you.status.stun, 0);
  assert.deepEqual([fight.you.charge.bite, fight.you.charge.leg], [RULES.start, RULES.start + 1]); // it keeps the bite it had ready
});
check('fear drains charge instead of building it', () => { assert.equal(sick('fear', 2).fight.you.charge.body, RULES.start - 1); });
check('rage hits harder and cannot guard', () => {
  close(power('dog', 'bite', angry) / power('dog', 'bite'), RULES.rage);
  const me = fighter(born(purebred('dog')), 'player');
  assert.ok(usable(me).includes('guard'));
  angry(me);
  assert.ok(!usable(me).includes('guard'));
});
check('blindness halves your aim', () => {
  assert.ok(misses(2) > misses(0) + 20);
});

// ---------- parts ----------
const crush = (foe: SpeciesId, aim: 'head' | 'legs' | 'tail') => landed({ you: 'rhino', foe, move: 'bite', aim }).fight.foe.parts[aim];

check('one animal each has a head, legs or a tail that never breaks', () => {
  for (const [id, firm] of [['muskox', 'head'], ['buffalo', 'legs'], ['wombat', 'tail']] as const)
    for (const aim of ['head', 'legs', 'tail'] as const) assert.equal(crush(id, aim) === 1, aim === firm, `${id} ${aim}`);
});
check('a splash cannot break a firm part either', () => { assert.equal(landed({ you: 'mammoth', foe: 'buffalo', move: 'special', aim: 'head' }).fight.foe.parts.legs, 1); });
check('a cunning enemy does not waste blows on a firm part', () => {
  assert.ok(aimsAt('grizzly').has('head'));
  assert.ok(!aimsAt('muskox').has('head'));
});
check('breaking a part stops the move it was about to make, but only that turn', () => {
  assert.equal(answer(0.01), 'broken');
  assert.notEqual(answer(0), 'broken');
});
check('an attack stopped that way costs that one attack and does not stun', () => {
  const { fight, theirs } = interrupted('bison');
  assert.equal(theirs?.result, 'broken');
  assert.equal(fight.foe.status.stun, 0);
  fight.intent = { move: 'bite', shown: 'bite', aim: 'body', focus: false };
  fight.foe.charge.bite = RULES.full;
  assert.equal(theirResult(takeTurn({ seed: 1 }, fight, { move: 'call', aim: 'body', focus: false })), 'hit');
});
check('unsuspecting: the enemy loses the first turn and only the first', () => {
  const dice = { seed: 3 };
  const fight = begin(dice, fighter(born(purebred('capybara')), 'player'), fighter(born(purebred('bison')), 'boss'));
  assert.equal(theirResult(takeTurn(dice, fight, { move: 'bite', aim: 'body', focus: false })), 'stunned');
  assert.notEqual(theirResult(takeTurn(dice, fight, { move: 'bite', aim: 'body', focus: false })), 'stunned');
});

// ---------- senses and reflexes ----------
check('each reflex slips one kind of blow far more than any other', () => {
  for (const [id, slipped] of [['skin', 'bite'], ['trigger', 'leg'], ['ragdoll', 'body']] as const) {
    const extra = (move: 'bite' | 'leg' | 'body'): number => slips(move, id) - slips(move, 'spines'); // spines never make anything miss
    for (const move of ['bite', 'leg', 'body'] as const) assert.equal(extra(move) > SEEDS.length / 4, move === slipped, `${id} ${move} ${extra(move)}`);
  }
});
check('dead eye: aiming at a part costs nothing', () => {
  close(aimed('head'), aimed('body'));
});
check('third eye: a boss cannot feint; echolocation does not see through it', () => {
  assert.ok(feints([]) > 5);
  assert.equal(feints(['third']), 0);
  assert.ok(feints(['echo']) > 5);
});
check('the armored rump lends its owner slams that ignore guard', () => { assert.equal(landed({ you: 'wombat', move: 'body', foeMove: 'guard' }).yours.result, 'hit'); });

// ---------- nothing can be repeated forever ----------
check('a special needs three charge', () => {
  for (const id of ['arcticfox', 'armadillo', 'elephant', 'skunk'] as const) {
    const { fight } = turn({ you: id, move: 'special' });
    assert.ok(fight.you.charge.special < RULES.specialCharge, id);
    assert.ok(!usable(fight.you).includes('special'), id);
    fight.you.charge.special = RULES.specialCharge;
    assert.ok(usable(fight.you).includes('special'), id);
  }
});
const again = (id: SpeciesId): boolean => {
  const { fight } = turn({ you: id, move: 'special' });
  fight.you.charge.special = RULES.full;
  return usable(fight.you).includes('special');
};
check('a lynx vanishes once per fight, with the strength of a bite; an Arctic fox may dive again', () => {
  assert.deepEqual([again('lynx'), again('arcticfox')], [false, true]);
  const { fight } = turn({ you: 'lynx', move: 'special', prepare: ({ you }) => { you.status.stun = 1; } });
  fight.you.charge.special = RULES.full;
  assert.ok(usable(fight.you).includes('special'), 'a stunned lynx has not vanished yet');
  assert.equal(moveOf(born(purebred('lynx')), 'special')?.power, moveOf(born(purebred('lynx')), 'bite')?.power);
});
check('a fresh guard does not stop a call, or the status that comes with it', () => {
  const { fight } = turn({ you: 'dog', move: 'call', foeMove: 'guard', prepare: ({ you }) => { you.creature.mutations.push('dread'); you.charge.call = RULES.full; } });
  assert.deepEqual([fight.foe.mods.attack, fight.foe.status.fear > 0], [-2, true]);
});
check('blocking a real hit charges every move, guarding thin air does not', () => {
  const blocked = SEEDS.map((seed) => turn({ you: 'dog', foe: 'bison', move: 'guard', foeMove: 'bite', prepare: ({ you }) => { you.charge.guard = RULES.full; } }, seed)).find(({ theirs }) => theirs?.result === 'guarded');
  assert.equal(landed({ you: 'dog', move: 'guard' }).fight.you.charge.bite, RULES.start + 1);
  assert.equal(blocked?.fight.you.charge.bite, RULES.start + 1 + RULES.counter);
});
check('hiding works fully once, then only sometimes', () => {
  assert.equal(caught(0), 0);
  assert.ok(caught(1) > 10);
});
check('an ambush adds half, on the first turn only', () => {
  close(pounce(0) / pounce(1), 1.5);
});
