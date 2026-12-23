import { test } from 'node:test';
import { RULES } from '../src/rules/balance.ts';
import { born, purebred } from '../src/rules/creature.ts';
import { begin, fighter, takeTurn } from '../src/rules/fight.ts';
import { isCalm } from '../src/rules/mind.ts';
import type { Fight, FightEvent, Plan } from '../src/rules/fight.ts';
import { act, newGame, options } from '../src/rules/game.ts';
import type { Action, Game, Scene } from '../src/rules/game.ts';
import type { MoveId } from '../src/rules/moves.ts';
import type { SecretId } from '../src/rules/secrets.ts';
import type { SpeciesId } from '../src/rules/species.ts';
import { picked, pickedTunes } from '../src/sound/picks.ts';

// node:test runs these by itself; nothing needs to wait for one.
export const check = (name: string, body: () => void): void => { void test(name, body); };

export const SEEDS = Array.from({ length: 80 }, (_, i) => i + 1);

export type Setup = { readonly you: SpeciesId; readonly foe?: SpeciesId; readonly move: MoveId; readonly aim?: Plan['aim']; readonly foeMove?: MoveId; readonly prepare?: (fight: Fight) => void; readonly secret?: SecretId };
type Strike = Extract<FightEvent, { kind: 'move' }>;
type Outcome = { readonly fight: Fight; readonly events: readonly FightEvent[]; readonly yours: Strike | undefined; readonly theirs: Strike | undefined };

// Every blow does exactly its average here, so that sums about damage can be checked to the last digit.
export const evenly = (body: () => void) => (): void => {
  const { least, most } = RULES.spread;
  Object.assign(RULES.spread, { least: 1, most: 1 });
  try { body(); } finally { Object.assign(RULES.spread, { least, most }); }
};

// Every attack as ready as the others: for sums that start from the usual charge.
export const levelled = (fight: Fight): Fight => {
  for (const { charge } of [fight.you, fight.foe]) Object.assign(charge, { bite: RULES.start, leg: RULES.start, body: RULES.start });
  return fight;
};

export const strikes = (events: readonly FightEvent[]): Strike[] => events.filter((event) => event.kind === 'move');

// One turn between two purebreds, with the enemy's move chosen for it.
export const turn = ({ you, foe = 'bison', move, aim = 'body', foeMove = 'call', prepare, secret }: Setup, seed = 1): Outcome => {
  const dice = { seed };
  const fight = levelled(begin(dice, fighter({ ...born(purebred(you)), secret: secret ?? null }, 'player'), fighter(born(purebred(foe)), 'prey')));
  fight.intent = { move: foeMove, shown: foeMove, aim: 'body', focus: false };
  prepare?.(fight);
  const events = takeTurn(dice, fight, { move, aim, focus: false });
  return { fight, events, yours: strikes(events).find(({ by }) => by === 'you'), theirs: strikes(events).find(({ by }) => by === 'foe') };
};

// The same turn, on the first seed where your blow connects, without luck.
export const landed = (setup: Setup): Outcome & { readonly yours: Strike } => {
  for (const seed of SEEDS) {
    const outcome = turn(setup, seed);
    if (outcome.yours?.critical === false && ['hit', 'guarded', 'done'].includes(outcome.yours.result)) return { ...outcome, yours: outcome.yours };
  }
  throw new Error(`${setup.you} never landed ${setup.move}`);
};

export const at = <Place extends Scene['at']>(game: Game, place: Place): Extract<Scene, { at: Place }> => {
  const { scene } = game;
  const here = (candidate: Scene): candidate is Extract<Scene, { at: Place }> => candidate.at === place;
  if (!here(scene)) throw new Error(`expected ${place}, found ${scene.at}`);
  return scene;
};

export const choose = (game: Game, wanted: (action: Action) => boolean): Game => {
  const action = options(game).find(wanted);
  if (action === undefined) throw new Error(`not offered in ${game.scene.at}`);
  return act(game, action);
};

export const onMap = (seed = 1, id: SpeciesId = 'dog'): Game => choose(newGame(seed), (action) => action.do === 'born' && action.genome.head === id);
// The enemy always plans a bite: many tests put another animal in its place, which may have no special to use.
export const hunting = (seed = 1, id: SpeciesId = 'dog'): Game => {
  const game = choose(onMap(seed, id), ({ do: verb }) => verb === 'hunt');
  at(game, 'fight').fight.intent = { move: 'bite', shown: 'bite', aim: 'body', focus: false };
  return game;
};

// Win the current fight with one blow of the chosen kind, whatever the odds.
export const finish = (game: Game, move: MoveId = 'bite'): Game => {
  if (isCalm(at(game, 'fight').fight.foe)) return finish(choose(game, (action) => action.do === 'turn' && action.plan.move === 'bite'), move);
  for (const seed of SEEDS) {
    const ready = { ...structuredClone(game), seed };
    const { fight } = at(ready, 'fight');
    fight.foe.last = 0;
    fight.foe.hp = 0.0001;
    fight.foe.status.stun = 1;
    fight.you.status.blind = 0;
    const next = choose(ready, (action) => action.do === 'turn' && action.plan.move === move && action.plan.aim === 'body');
    if (next.scene.at !== 'fight') return next;
  }
  throw new Error('could not finish the fight');
};

// Sounds picked by ear have other names. A test about when a sound is heard sets them aside first; test/picks.test.ts is about the picks.
export const setPicksAside = (): void => {
  picked.clear();
  pickedTunes.clear();
};

// The same rules with one of them changed, for as long as `body` takes.
export const ruled = (changed: object, body: () => void): void => {
  const before = structuredClone(RULES);
  try {
    Object.assign(RULES, changed);
    body();
  } finally { Object.assign(RULES, before); }
};
