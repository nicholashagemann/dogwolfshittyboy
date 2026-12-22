import assert from 'node:assert/strict';
import { RULES } from '../src/rules/balance.ts';
import { born, builds, levelOf, purebred, statOf, trained } from '../src/rules/creature.ts';
import type { Fighter } from '../src/rules/fight.ts';
import { begin, fighter, takeTurn } from '../src/rules/fight.ts';
import { secret, SECRET_IDS } from '../src/rules/secrets.ts';
import type { SecretId } from '../src/rules/secrets.ts';
import { newGame } from '../src/rules/game.ts';
import { bossesOf, lastBossOf } from '../src/rules/pack.ts';
import { breakable } from '../src/rules/wounds.ts';
import { area, AREA_IDS, STATS } from '../src/rules/species.ts';
import type { SpeciesId, Stat } from '../src/rules/species.ts';
import type { MoveId } from '../src/rules/moves.ts';
import { at, check, choose, finish, hunting, landed, SEEDS, strikes, turn } from './arena.ts';
import type { Setup } from './arena.ts';

const close = (actual: number, expected: number): void => { assert.ok(Math.abs(actual - expected) < 1e-9, `${actual} is not ${expected}`); };
// The same turn with a secret and without.
const both = <T>(id: SecretId, setup: Setup, read: (outcome: ReturnType<typeof landed>) => T): [T, T] => [read(landed({ ...setup, secret: id })), read(landed(setup))];
const give = (them: Fighter, id: SecretId | null): void => { Object.assign(them, { creature: { ...them.creature, secret: id } }); };
const guarding = (id: SecretId | null) => SEEDS.map((seed) => turn({
  you: 'bison', foe: 'dog', move: 'guard', foeMove: 'bite', prepare: (fight) => { fight.you.hp = 0.5; fight.you.charge.guard = RULES.full; }, ...(id === null ? {} : { secret: id }),
}, seed)).find(({ theirs }) => theirs?.result === 'guarded');
const afterDodge = (id: SecretId) => SEEDS.map((seed) => turn({ you: 'cheetah', foe: 'bison', move: 'guard', foeMove: 'bite', secret: id, prepare: ({ you }) => { you.charge.guard = RULES.full; } }, seed)).find(({ theirs }) => theirs?.result === 'dodged');
const taught = (id: SecretId | null) => {
  const game = hunting();
  const { fight } = at(game, 'fight');
  give(fight.you, id);
  return at(finish(game), 'spoils').self.creature.xp.bite;
};
const nose = (move: MoveId, you: SpeciesId = 'dog') => landed({ you, move, prepare: (fight) => { give(fight.foe, 'stink'); } }).fight.you.status.blind > 0;
const blows = (now: number) => strikes(turn({ you: 'dog', move: 'bite', secret: 'blur', prepare: (fight) => { fight.turn = now; } }).events).filter(({ by }) => by === 'you').length;
const eat = (legs: number) => both('bone', { you: 'dog', move: 'bite', aim: 'legs', prepare: (fight) => { fight.you.hp = 0.5; fight.foe.parts.legs = legs; } }, ({ fight }) => fight.you.hp);
const rush = (id: SecretId | null) => {
  const { fight } = turn({ you: 'dog', move: 'guard' });
  give(fight.you, id);
  fight.you.charge.bite = 1;
  fight.intent = { move: 'call', shown: 'call', aim: 'body', focus: false };
  const full = strikes(takeTurn({ seed: 3 }, fight, { move: 'bite', aim: 'body', focus: true })).find(({ by }) => by === 'you');
  return { damage: full?.damage ?? 0, hp: fight.you.hp };
};
const biteWith = (id: SecretId | null, head: number) => landed({ you: 'dog', move: 'bite', prepare: ({ you }) => { give(you, id); you.parts.head = head; } }).yours.damage;
const cut = (charge: number) => landed({ you: 'dog', move: 'bite', foeMove: 'guard', secret: 'reaper', prepare: ({ you, foe }) => { you.charge.bite = charge; foe.charge.guard = RULES.full; } }).yours.result;

check('every split of a secret pair is born with it, and nothing else is', () => {
  for (const id of SECRET_IDS) for (const genome of builds(...secret(id).pair)) assert.equal(born(genome).secret, id);
  for (const genome of [...builds('dog', 'cat'), purebred('dog'), purebred('mammoth')]) assert.equal(born(genome).secret, null);
  assert.equal(new Set(SECRET_IDS.flatMap((id) => secret(id).pair)).size, 2 * SECRET_IDS.length);
});
check('a secret is written down the first time it is made', () => {
  assert.deepEqual(newGame(1).found, []);
  const known = { ...newGame(1), mixing: true, scene: { at: 'lab' as const, parents: ['dog' as const, 'wolf' as const] } };
  const made = choose(known, (action) => action.do === 'born' && action.genome.head === 'dog' && action.genome.body === 'wolf');
  assert.deepEqual(made.found, ['dogwolf']);
});
check('dogwolf: born knowing its moves, and a kill teaches twice', () => {
  assert.deepEqual([taught(null), taught('dogwolf')], [1, 2]);
  const [pup, mutt] = [builds('dog', 'wolf'), builds('dog', 'cat')].map(([genome]) => born(genome ?? purebred('dog')));
  assert.ok(pup !== undefined && mutt !== undefined);
  assert.deepEqual([levelOf(pup, 'bite'), levelOf(pup, 'leg'), levelOf(mutt, 'bite')], [4, 4, 1]);
});
check('stink bomb: whatever touches it is blinded, a call or a spray is not', () => {
  assert.deepEqual([nose('bite'), nose('leg'), nose('body'), nose('special', 'grizzly')], [true, true, true, true]);
  assert.deepEqual([nose('call'), nose('special', 'skunk'), nose('special', 'lion')], [false, false, false]);
});
check('blur: two blows on the third turn only', () => {
  assert.deepEqual([0, 1, 2, 3, 4, 5].map(blows), [1, 1, 2, 1, 1, 2]);
});
check('undying: two Last Stands for a player, one for prey', () => {
  const beast = { ...born(purebred('dog')), secret: 'undying' as const };
  assert.deepEqual([fighter(beast, 'player').last, fighter(beast, 'prey').last, fighter(born(purebred('dog')), 'player').last], [2, 1, 1]);
});
check('phantom stripes: a dodge makes the next blow sure', () => {
  const dodged = afterDodge('phantom');
  assert.ok(dodged !== undefined);
  for (const seed of SEEDS) {
    const fight = structuredClone(dodged.fight);
    fight.intent = { move: 'call', shown: 'call', aim: 'body', focus: false };
    fight.you.status.blind = 2;
    assert.notEqual(strikes(takeTurn({ seed }, fight, { move: 'bite', aim: 'body', focus: false })).find(({ by }) => by === 'you')?.result, 'dodged');
  }
  assert.equal(afterDodge('zen')?.fight.you.sneak, 1);
});
const misses = (id: SecretId | null) => SEEDS.filter((seed) => turn({ you: 'tiger', move: 'call', foeMove: 'bite', prepare: ({ you }) => { give(you, id); } }, seed).theirs?.result === 'dodged').length;
check('phantom stripes: blows miss it more often', () => {
  assert.ok(misses('phantom') > misses(null) + 5);
});
check('zen: a blocked blow heals', () => {
  const [calm, plain] = [guarding('zen'), guarding(null)];
  close((calm?.fight.you.hp ?? 0) - (plain?.fight.you.hp ?? 0), RULES.zen);
});
check('fortress: its guard only falls part of the way when used, and it goes last', () => {
  assert.deepEqual([guarding('fortress'), guarding(null)].map((outcome) => outcome?.fight.you.charge.guard), [RULES.fortress, 1]);
  assert.deepEqual(both('fortress', { you: 'cheetah', foe: 'bison', move: 'bite' }, ({ events }) => strikes(events)[0]?.by), ['foe', 'you']);
});
check('ghost saber: the first bite bleeds', () => {
  assert.deepEqual(both('ghost', { you: 'dog', move: 'bite' }, ({ fight }) => fight.foe.status.bleed > 0), [true, false]);
});
check('bone eater: breaking a part heals, once a part', () => {
  const [fed, hungry] = eat(0.01);
  close(fed - hungry, RULES.boneMeal);
  assert.equal(eat(1)[0], 0.5);
  assert.equal(eat(0)[0], 0.5);
});
check('minotaur: a paid blow hits harder and costs blood, not focus', () => {
  assert.ok(rush('minotaur').damage > rush(null).damage);
  close(rush(null).hp - rush('minotaur').hp, RULES.blood);
});
check('reaper: only a full charge goes through a guard', () => {
  assert.deepEqual([cut(RULES.full), cut(RULES.full - 1)], ['hit', 'guarded']);
});

// ---------- the second nine ----------
const legsAfter = (now: number, id: SecretId | null) => turn({ you: 'dog', move: 'call', prepare: (fight) => { give(fight.you, id); fight.turn = now; fight.you.parts.legs = 0; } }).fight.you.parts.legs;
const crippled = (id: SecretId | null) => SEEDS.map((seed) => turn({ you: 'bison', foe: 'cheetah', move: 'bite', foeMove: 'bite', prepare: (fight) => {
  give(fight.you, id);
  fight.intent = { ...fight.intent, aim: 'head' };
  fight.you.parts.head = 0.001;
} }, seed)).find(({ theirs }) => theirs?.result === 'hit')?.yours?.result;
const scared = (id: SecretId | null, foe: 'bison' | 'honeybadger') => begin({ seed: 1 }, fighter({ ...born(purebred('dog')), secret: id }, 'player'), fighter(born(purebred(foe)), 'prey')).foe.status.fear;
const boast = (mine: number, id: SecretId | null) => landed({ you: 'dog', move: 'bite', prepare: ({ you }) => { give(you, id); you.hp = mine; } }).yours.damage;
const rung = (id: SecretId | null) => guarding(id)?.fight.you.ringing;
const shut = (legs: number, id: SecretId | null) => breakable(turn({ you: 'horse', move: 'call', prepare: ({ you }) => { give(you, id); you.parts.legs = legs; } }).fight.you, 'head');
const quieted = (id: SecretId | null) => turn({ you: 'dog', move: 'call', prepare: ({ you }) => { give(you, id); } }).fight.foe.mods.attack;

check('evergreen: broken parts are half whole again after every third turn', () => {
  assert.deepEqual([legsAfter(1, 'evergreen'), legsAfter(2, 'evergreen'), legsAfter(2, null)], [0, RULES.regrow, 0]);
});
check('juggernaut: a head broken this turn still bites', () => {
  assert.equal(crippled(null), 'broken');
  assert.ok(['hit', 'dodged'].includes(crippled('juggernaut') ?? ''));
});
check('juggernaut: a broken head weakens its bite half as much', () => {
  close(biteWith('juggernaut', 0.01), biteWith(null, RULES.regrow));
  assert.ok(biteWith(null, 0.2) < biteWith(null, 1));
});
check('devil horns: the enemy starts scared, unless nothing scares it', () => {
  assert.deepEqual([scared('devil', 'bison'), scared('devil', 'honeybadger'), scared(null, 'bison')], [RULES.horned, 0, 0]);
});
check('big ego: harder hits until it is badly hurt', () => {
  close(boast(1, 'ego') / boast(1, null), 1 + RULES.ego);
  close(boast(0.5, 'ego') / boast(0.5, null), 1 + RULES.ego); // even with less health than the enemy
  close(boast(RULES.humbled, 'ego'), boast(RULES.humbled, null));
});
check('headbanger: a guarded hit loads a stun, and the next clean hit spends it', () => {
  assert.deepEqual([rung('headbanger'), rung(null)], ['now', 'not yet']);
  const { fight, events } = landed({ you: 'dog', move: 'bite', prepare: ({ you }) => { you.ringing = 'now'; } });
  assert.equal(fight.you.ringing, 'spent');
  assert.ok(events.some((event) => event.kind === 'status' && event.status === 'stun'));
});
const missesHorse = (legs: number, id: SecretId | null) => SEEDS.filter((seed) => turn({ you: 'horse', foe: 'bison', move: 'call', foeMove: 'bite', prepare: ({ you }) => { give(you, id); you.parts.legs = legs; } }, seed).theirs?.result === 'dodged').length;
check('high horse: bites miss it and its head cannot break, until its legs do', () => {
  assert.ok(missesHorse(1, 'highhorse') > missesHorse(1, null) + 10);
  assert.equal(missesHorse(0, 'highhorse'), missesHorse(0, null));
  assert.deepEqual([shut(1, 'highhorse'), shut(0, 'highhorse'), shut(1, null)], [false, true, true]);
});
check('loudmouth: a call shifts twice as far', () => { assert.deepEqual([quieted(null), quieted('loudmouth')], [-2, -4]); });
check('nine tails: a clean hit moves one charge across', () => {
  const [thief, plain] = both('ninetails', { you: 'dog', move: 'bite' }, ({ fight }) => [fight.you.charge.leg, fight.foe.charge.bite]);
  assert.deepEqual(thief.map((value, i) => value - (plain[i] ?? 0)), [1, -1]);
});
check('unbreakable: no part of it breaks', () => {
  const tough = fighter({ ...born(purebred('dog')), secret: 'unbreakable' }, 'player');
  assert.deepEqual((['head', 'legs', 'tail'] as const).map((part) => breakable(tough, part)), [false, false, false]);
});

// ---------- the last three ----------
const asleep = (id: SecretId | null, hp: number) => {
  const { fight } = landed({ you: 'dog', move: 'bite', prepare: ({ foe }) => { give(foe, id); foe.hp = hp; } });
  return [fight.foe.awake, fight.foe.charge.leg === RULES.full];
};
const rolling = (streak: number, id: SecretId | null) => landed({ you: 'dog', move: 'bite', prepare: ({ you }) => { give(you, id); you.streak = streak; } });

check('hogzilla: every feast adds to its health and attack', () => {
  const hog = { ...born(purebred('dog')), secret: 'hogzilla' as const, meals: 10 };
  const gained = (['health', 'attack', 'defense'] as const).map((stat) => statOf(hog, stat) - statOf({ ...hog, secret: null }, stat));
  assert.deepEqual(gained.map((each) => Math.round(each * 100) / 100), [10 * RULES.hog, 10 * RULES.hog, 0].map((each) => Math.round(each * 100) / 100));
  const fed = choose(finish(hunting()), ({ do: verb }) => verb === 'feast');
  const hungry = choose(finish(hunting()), ({ do: verb }) => verb === 'stalk');
  assert.deepEqual([fed, hungry].map((game) => at(game, 'fight').fight.you.creature.meals), [1, 0]);
});
check('rude awakening: full charge on falling to half health, and only once', () => {
  assert.deepEqual([asleep('awakening', 0.51), asleep('awakening', 1), asleep(null, 0.51)], [[true, true], [false, false], [false, false]]);
  const again = landed({ you: 'dog', move: 'bite', prepare: ({ foe }) => { give(foe, 'awakening'); foe.hp = 0.4; foe.awake = true; } });
  assert.notEqual(again.fight.foe.charge.leg, RULES.full);
});
check('stampede: each attack in a row hits harder, and anything else starts it over', () => {
  close(rolling(3, 'stampede').yours.damage / rolling(0, 'stampede').yours.damage, 1 + 3 * RULES.herd);
  close(rolling(3, null).yours.damage, rolling(0, null).yours.damage);
  assert.equal(rolling(3, 'stampede').fight.you.streak, 4);
  assert.equal(turn({ you: 'dog', move: 'guard', prepare: ({ you }) => { you.streak = 3; } }).fight.you.streak, 0);
});
check('every animal has exactly one secret', () => { assert.equal(new Set(SECRET_IDS.flatMap((id) => secret(id).pair)).size, 48); });

// ---------- the animals you meet ----------
check('an enemy has one attack at the level of its area, and the rest about half as high', () => {
  for (const [level, rest] of [[1, 1], [2, 1], [3, 2], [6, 3]] as const) {
    const beast = trained({ seed: level }, purebred('wolf'), level);
    assert.deepEqual((['bite', 'leg', 'body'] as const).map((id) => levelOf(beast, id)).toSorted((a, b) => b - a), [level, rest, rest]);
  }
});
check('every area has a choice of good round-two bosses with the body of its extinct animal: not slow, not overpowered, and only the last one special', () => {
  for (const id of AREA_IDS) {
    const { boss, prey } = area(id);
    const all = bossesOf(id);
    assert.ok(all.length >= 3 && all.flat().length >= 6, `${id} ${all.length} ${all.flat().length}`);
    for (const some of all) assert.equal(new Set(some.flatMap((genome) => Object.values(genome)).filter((each) => each !== boss && prey.includes(each))).size, 1);
    for (const beast of all.flat().map((genome) => born(genome))) {
      const points = STATS.reduce((sum, stat) => sum + statOf(beast, stat), 0);
      assert.deepEqual([beast.genome.body, beast.secret], [boss, null]);
      assert.ok(points >= 17 && points <= RULES.cap.cross + 0.001 && statOf(beast, 'speed') >= 2, `${id} ${points} ${statOf(beast, 'speed')}`);
    }
  }
  assert.deepEqual(AREA_IDS.map((id) => born(lastBossOf(id)).secret), ['evergreen', 'ghost', 'minotaur', 'bone', 'fortress', 'reaper']);
});
check('four hybrids are born with a 6, however their parts are split, and mutations still add to it', () => {
  const sixes: Partial<Record<SecretId, readonly Stat[]>> = { fortress: ['defense'], blur: ['speed', 'dodge'], phantom: ['dodge'], eyes: ['senses'] };
  for (const id of SECRET_IDS) {
    const six = sixes[id] ?? [];
    for (const genome of builds(...secret(id).pair)) for (const stat of six) assert.equal(statOf(born(genome), stat), 6, `${id} ${stat}`);
    assert.deepEqual(secret(id).six ?? [], six);
  }
  const [genome] = builds(...secret('fortress').pair);
  assert.ok(genome !== undefined);
  assert.equal(statOf(born(genome, 0, ['plates']), 'defense'), 8);
});
