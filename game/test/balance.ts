// Plays the game with scripted players and prints what happened: `npm run sim -- duels`, `splices`, `builds`, `abilities`, `mutants`, `secrets`, `best`, `hog`, `runs` or `lives`.
// Some take details after a colon: `secrets:ego,stink:1` tests two specials at full health, `best:evergreen` each build of a special, `one:cat/dog/cat/dog/dog/cat` one exact animal, `hog:0,8,24:3` one build of hogzilla after so many meals, `runs:hogzilla` whole lives with a special and without, `lives:careful` one kind of player.
import { execFile } from 'node:child_process';
import { availableParallelism } from 'node:os';
import { promisify } from 'node:util';
import { born, builds, perk, purebred } from '../src/rules/creature.ts';
import type { Creature, Genome } from '../src/rules/creature.ts';
import { begin, fighter, takeTurn } from '../src/rules/fight.ts';
import { act, fightPlans, newGame, options } from '../src/rules/game.ts';
import type { Action, Game } from '../src/rules/game.ts';
import { MOVES, mutation, MUTATION_IDS, PARTS } from '../src/rules/moves.ts';
import type { MoveId, MutationId } from '../src/rules/moves.ts';
import { secret, SECRET_IDS } from '../src/rules/secrets.ts';
import type { SecretId } from '../src/rules/secrets.ts';
import { pick, sample } from '../src/rules/rng.ts';
import type { Dice } from '../src/rules/rng.ts';
import { area, AREA_IDS, species, STARTERS } from '../src/rules/species.ts';
import type { SpeciesId } from '../src/rules/species.ts';
import { BOTS, decide } from './bots.ts';
import type { Bot } from './bots.ts';

const EVERYONE: readonly SpeciesId[] = [...STARTERS, ...AREA_IDS.flatMap((id) => area(id).prey.concat(area(id).boss))];
const WILD = EVERYONE.slice(STARTERS.length);
const LIVES = 5;
const LIMIT = 60; // turns before a duel counts as a draw

// Score, turns, how often each move was used, then for whole lives the meals eaten and the mutations worn at the end.
type Row = { readonly who: string; readonly numbers: readonly number[] };
const row = (who: string, score: number, turns: number, used: readonly MoveId[] = [], body: Body = { meals: 0, mutations: 0 }): Row =>
  ({ who, numbers: [score, turns, ...MOVES.map((id) => used.filter((each) => each === id).length), body.meals, body.mutations] });
type Body = { readonly meals: number; readonly mutations: number };

// Two animals on equal terms: same toughness, both with a Last Stand.
const bout = (dice: Dice, you: Creature, foe: Creature, health = 1): { readonly won: boolean; readonly lost: boolean; readonly turns: number; readonly used: readonly MoveId[] } => {
  const fight = begin(dice, { ...fighter(you, 'player'), hp: health }, fighter(foe, 'player'));
  const used: MoveId[] = [];
  while (fight.you.hp > 0 && fight.foe.hp > 0 && fight.turn < LIMIT) {
    const plan = decide(BOTS.careful, dice, fight, fightPlans(fight));
    used.push(plan.move);
    takeTurn(dice, fight, plan);
  }
  return { won: fight.foe.hp <= 0, lost: fight.you.hp <= 0, turns: fight.turn, used };
};

// Counted for both sides, so playing well favors neither.
const duel = (dice: Dice, a: SpeciesId, b: SpeciesId): Row[] => {
  const { won, lost, turns, used } = bout(dice, born(purebred(a)), born(purebred(b)));
  return [row(a, Number(won), turns, used), row(b, Number(lost), turns)];
};

// A random splice against a random wild animal, counted for whichever species gave each piece.
const splice = (dice: Dice): Row[] => {
  const [a = 'dog', b = 'cat'] = sample(dice, EVERYONE, 2);
  const genome = pick(dice, builds(a, b));
  const { won, turns, used } = bout(dice, born(genome), born(purebred(pick(dice, WILD))), HANDICAP);
  return Object.entries(genome).map(([piece, id]) => row(`${piece} ${id}`, Number(won), turns, piece === 'special' ? used : []));
};

// An animal with one mutation against a random wild one. Never its own twin: turn order only asks who is faster, so any speed change would settle every fight.
// The bot outplays the enemy, so it starts hurt; compare each mutation with 'none'.
const HANDICAP = 0.5;
const mutant = (dice: Dice, id: MutationId | null, body: SpeciesId): Row[] => {
  const { won, turns, used } = bout(dice, born(purebred(body), 0, id === null ? [] : [id]), born(purebred(pick(dice, WILD))), HANDICAP);
  return [row(id === null ? 'none' : mutation(id).name, Number(won), turns, used)];
};

// One body with a borrowed ability against its ordinary self: what the ability alone is worth.
const graft = (dice: Dice, id: SpeciesId, body: SpeciesId): Row[] => {
  const { won, turns, used } = bout(dice, born({ ...purebred(body), special: id }), born(purebred(body)), HANDICAP);
  return [row(`${id}: ${species(id).special.kind}`, Number(won), turns, used)];
};

// A hybrid with its secret, and the same hybrid without. Every split of the parts, against the wild.
// Losing the secret also loses what it was born knowing, or a dogwolf would be compared with itself.
const without = (beast: Creature): Creature => ({ ...beast, secret: null, xp: born(purebred('dog')).xp });
const hidden = (dice: Dice, id: SecretId, kept: boolean, health: number): Row[] => {
  const beast = born(pick(dice, builds(...secret(id).pair)));
  const { won, turns, used } = bout(dice, kept ? beast : without(beast), born(purebred(pick(dice, WILD))), health);
  return [row(`${secret(id).name} ${kept ? 'with' : 'without'}`, Number(won), turns, used)];
};

// One build of hogzilla after so many meals, against the wild.
const HOGS = builds(...secret('hogzilla').pair);
const fed = (dice: Dice, build: number, meals: number): Row[] => {
  const genome = HOGS[build] ?? purebred('pig');
  const { won, turns, used } = bout(dice, { ...born(genome), meals }, born(purebred(pick(dice, WILD))), HANDICAP);
  return [row(`hogzilla ${String(build)} ${nameParts(genome)} after ${String(meals)} meals`, Number(won), turns, used)];
};

const wanted = (game: Game): readonly Action['do'][] => {
  const { scene } = game;
  if (scene.at === 'map') return [...(scene.self.hp < 0.6 ? ['heal'] as const : []), ...(PARTS.some((part) => scene.self.parts[part] < 0.5) ? ['mend'] as const : []), 'mutate', 'heal', 'hunt'];
  if (scene.at === 'spoils') return scene.self.hp < 0.65 || (scene.self.last === 0 && perk(scene.self.creature, 'nine lives') > 0) ? ['inherit', 'lick'] : ['inherit', 'feast', 'lick'];
  return ['born'];
};

const choice = (bot: Bot, dice: Dice, game: Game): Action => {
  const { scene } = game;
  if (scene.at === 'fight') return { do: 'turn', plan: decide(bot, dice, scene.fight, fightPlans(scene.fight)) };
  const open = options(game);
  const kind = wanted(game).find((verb) => open.some((action) => action.do === verb));
  return pick(dice, open.filter((action) => action.do === kind));
};

const clearedIn = ({ scene }: Game): number => ('run' in scene ? Object.values(scene.run.beaten).reduce((sum, wins) => sum + wins, 0) : 0);

const bodyIn = ({ scene }: Game): Body | null => {
  if (scene.at === 'lab') return null;
  const { meals, mutations } = (scene.at === 'fight' ? scene.fight.you : scene.self).creature;
  return { meals, mutations: mutations.length };
};

// One life, from its birth to a death or a win.
type Life = { readonly game: Game; readonly score: number; readonly used: readonly MoveId[]; readonly body: Body };
const live = (bot: Bot, dice: Dice, newborn: Game): Life => {
  const used: MoveId[] = [];
  let [game, score, body]: [Game, number, Body] = [newborn, 0, { meals: 0, mutations: 0 }];
  while (game.scene.at !== 'lab' && game.scene.at !== 'won') {
    const action = choice(bot, dice, game);
    if (action.do === 'turn') used.push(action.plan.move);
    game = act(game, action);
    score = Math.max(score, clearedIn(game));
    body = bodyIn(game) ?? body;
  }
  return { game, used, body, score: game.scene.at === 'won' ? 12 : score };
};

// One player's first few lives, carrying what each death teaches the lab.
const career = (bot: Bot, seed: number): Row[] => {
  const dice = { seed: seed * 7919 };
  const rows: Row[] = [];
  let game = newGame(seed);
  for (let life = 1; life <= LIVES && game.scene.at === 'lab'; life++) {
    const lived = live(bot, dice, act(game, choice(bot, dice, game)));
    rows.push(row(`${bot.name} life ${life}`, lived.score, lived.used.length, lived.used, lived.body));
    ({ game } = lived);
  }
  return rows;
};

// A whole life with a special mutation, and the same life without it.
const journey = (seed: number, id: SecretId, kept: boolean): Row[] => {
  const dice = { seed: seed * 7919 };
  const lab = { ...newGame(seed), mixing: true, scene: { at: 'lab' as const, parents: secret(id).pair } };
  const game = act(lab, { do: 'born', genome: pick(dice, builds(...secret(id).pair)) });
  if (game.scene.at !== 'map') throw new Error('not born');
  const { self } = game.scene;
  const start = kept ? game : { ...game, scene: { ...game.scene, self: { ...self, last: 1, creature: without(self.creature) } } };
  const { score, used, body } = live(BOTS.careful, dice, start);
  return [row(`${secret(id).name} ${kept ? 'with' : 'without'}`, score, used.length, used, body)];
};

const duels = (rounds: number): (() => Row[])[] =>
  EVERYONE.flatMap((a, i) => EVERYONE.filter((b) => b !== a).flatMap((b, j) =>
    Array.from({ length: rounds }, (_, r) => () => duel({ seed: i * 100_003 + j * 1009 + r }, a, b))));
const each = <T>(count: number, make: (seed: number) => T): T[] => Array.from({ length: count }, (_, i) => make(i + 1));

// A hunt for overpowered splices: try many against the wild and the bosses, keep the best few, then test those afresh.
const nameParts = ({ head, body, legs, tail, senses, special }: Genome): string => (new Set([head, body, legs, tail]).size === 1 ? `pure ${head}` : [head, body, legs, tail, senses, special].join('/'));
const trial = (dice: Dice, genome: Genome, fights: number): Row[] =>
  each(fights, () => {
    const { won, turns, used } = bout(dice, born(genome), born(purebred(pick(dice, WILD))), HANDICAP);
    return row(nameParts(genome), Number(won), turns, used);
  });
const winsIn = (rows: readonly Row[]): number => rows.reduce((sum, { numbers: [score = 0] }) => sum + score, 0);
const keepBest = (dice: Dice, genomes: readonly Genome[], fights: number, keep: number): Genome[] =>
  genomes.map((genome) => ({ genome, wins: winsIn(trial(dice, genome, fights)) })).toSorted((a, b) => b.wins - a.wins).slice(0, keep).map(({ genome }) => genome);
const contest = (seed: number): Row[] => {
  const dice = { seed: seed * 7919 };
  const random = each(60, () => {
    const [a = 'dog', b = 'cat'] = sample(dice, EVERYONE, 2);
    return pick(dice, builds(a, b));
  });
  const finalists = keepBest(dice, keepBest(dice, random, 2, 12), 6, 2);
  return [...finalists, purebred(pick(dice, EVERYONE.filter((id) => AREA_IDS.some((place) => area(place).boss === id))))].flatMap((genome) => trial(dice, genome, 30));
};

// Every build of a special pair against the wild: the average can hide one that is too strong.
const built = (dice: Dice, id: SecretId, build: number): Row[] => {
  const genome = builds(...secret(id).pair)[build];
  if (genome === undefined) return [];
  const { won, turns, used } = bout(dice, born(genome), born(purebred(pick(dice, WILD))), HANDICAP);
  return [row(`${secret(id).name} ${String(build)} ${nameParts(genome)}`, Number(won), turns, used)];
};

// One exact animal, written the way `builds` prints it: head/body/legs/tail/senses/special.
const spelled = (words: string): Genome => {
  const [head, body, legs, tail, senses, special] = words.split('/').map((word) => EVERYONE.find((id) => id === word));
  if (head === undefined || body === undefined || legs === undefined || tail === undefined || senses === undefined || special === undefined) throw new Error(`no such animal: ${words}`);
  return { head, body, legs, tail, senses, special };
};

const chosen = (names: string): SecretId[] => SECRET_IDS.filter((id) => names === '' || names.split(',').includes(id));
const JOBS: Readonly<Record<string, (rounds: number, first: string, second: string) => (() => Row[])[]>> = {
  duels,
  lives: (rounds, names) => each(rounds, (seed) => Object.values(BOTS).filter(({ name }) => names === '' || names.split(',').includes(name)).map((bot) => () => career(bot, seed))).flat(),
  splices: (rounds) => each(rounds * 1500, (seed) => () => splice({ seed: seed * 7919 })),
  builds: (rounds) => each(rounds * 8, (seed) => () => contest(seed)),
  abilities: (rounds) => each(rounds, (seed) => EVERYONE.flatMap((id, i) => WILD.map((body, j) => () => graft({ seed: seed * 1009 + i * 97 + j * 7919 }, id, body)))).flat(),
  secrets: (rounds, names, health) => each(rounds * 100, (seed) => chosen(names).flatMap((id, i) => [true, false].map((kept) => () => hidden({ seed: seed * 7919 + i }, id, kept, health === '' ? HANDICAP : Number(health))))).flat(),
  best: (rounds, names, which) => each(rounds * 10, (seed) => chosen(names).flatMap((id, i) => Array.from({ length: 12 }, (_, build) => build).filter((build) => which === '' || which.split(',').includes(String(build))).map((build) => () => built({ seed: seed * 7919 + i * 101 + build }, id, build)))).flat(),
  one: (rounds, animals) => each(rounds * 10, (seed) => animals.split(',').map((words, i) => () => trial({ seed: seed * 7919 + i * 101 }, spelled(words), 10))).flat(),
  runs: (rounds, names) => each(rounds * 10, (seed) => chosen(names).flatMap((id) => [true, false].map((kept) => () => journey(seed, id, kept)))).flat(),
  hog: (rounds, meals, which) => each(rounds * 100, (seed) => HOGS.flatMap((_, i) => (which === '' || which.split(',').includes(String(i)) ? meals.split(',').map((eaten) => () => fed({ seed: seed * 7919 + i }, i, Number(eaten))) : []))).flat(),
  mutants: (rounds) => each(rounds, (seed) => [null, ...MUTATION_IDS].flatMap((id, i) => WILD.map((body, j) => () => mutant({ seed: seed * 1009 + i * 97 + j * 7919 }, id, body)))).flat(),
};

const report = (rows: readonly Row[]): void => {
  const lines = [...Map.groupBy(rows, ({ who }) => who)].map(([who, all]) => {
    const mean = (column: number): number => all.reduce((sum, { numbers }) => sum + (numbers[column] ?? 0), 0) / all.length;
    const uses = MOVES.map((_, i) => mean(i + 2));
    const total = Math.max(0.01, uses.reduce((a, b) => a + b, 0));
    const won = all.filter(({ numbers: [score = 0] }) => score === AREA_IDS.length * 2).length / all.length;
    const any = all.filter(({ numbers: [score = 0] }) => score > 0).length / all.length;
    const most = Math.max(...all.map(({ numbers }) => numbers[MOVES.length + 2] ?? 0));
    const body = most === 0 ? '' : `  meals ${mean(MOVES.length + 2).toFixed(1)} (most ${String(most)})  mutations ${mean(MOVES.length + 3).toFixed(1)}`;
    return { who, fights: all.length, body, score: mean(0), any, won, turns: mean(1), moves: MOVES.map((id, i) => `${id} ${Math.round((100 * (uses[i] ?? 0)) / total)}%`).join(' ') };
  });
  for (const { who, fights, body, score, any, won, turns, moves } of lines.toSorted((a, b) => b.score - a.score))
    process.stdout.write(`${who.padEnd(66)} ${score.toFixed(3)}  of ${String(fights).padStart(5)}  any ${(100 * any).toFixed(0).padStart(3)}%  won ${(100 * won).toFixed(0).padStart(3)}%  turns ${turns.toFixed(1).padStart(5)}${body}  ${moves}\n`);
};

const parse = (line: string): Row => {
  const [who = '', ...numbers] = line.split(',');
  return { who, numbers: numbers.map(Number) };
};

const [mode = 'duels', rounds = '1', shard] = process.argv.slice(2);
const shards = Math.max(1, availableParallelism() - 2);
if (shard === undefined) {
  const run = promisify(execFile);
  const parts = await Promise.all(Array.from({ length: shards }, (_, i) => run(process.execPath, [import.meta.filename, mode, rounds, String(i)], { maxBuffer: 1 << 28 })));
  report(parts.flatMap(({ stdout }) => stdout.trim().split('\n').map(parse)));
} else {
  const [name = '', first = '', second = ''] = mode.split(':');
  const jobs = JOBS[name]?.(Number(rounds), first, second) ?? [];
  for (const { who, numbers } of jobs.filter((_, i) => i % shards === Number(shard)).flatMap((job) => job())) process.stdout.write(`${[who, ...numbers].join(',')}\n`);
}
