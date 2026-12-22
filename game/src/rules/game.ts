import type { AchievementId } from './achievements.ts';
import { RULES } from './balance.ts';
import { born, builds, drawMutations, moveOf, perk, purebred } from './creature.ts';
import type { Genome } from './creature.ts';
import { begin, fighter, freshCharge, isCalm, parley, partingHit, rusesOf, standsOf, takeTurn, usable } from './fight.ts';
import type { Fight, FightEvent, Fighter, Plan } from './fight.ts';
import { canFocus } from './focus.ts';
import { canFeast, clear, isTrick } from './larder.ts';
import { MOVES, mutation, PARTS } from './moves.ts';
import type { MutationId, Part } from './moves.ts';
import { packOf } from './pack.ts';
import type { Dice } from './rng.ts';
import { AREA_IDS, STARTERS } from './species.ts';
import type { AreaId, SpeciesId } from './species.ts';
import { uniqueFor } from './uniques.ts';

export type Run = { dna: number; readonly beaten: Record<AreaId, number>; readonly trophies: SpeciesId[]; offer: MutationId[]; readonly eaten: Partial<Record<AreaId, number[]>> }; // eaten: the fights in an unfinished area you have feasted on
export type Hunt = { readonly area: AreaId; step: number; readonly foes: readonly Fighter[] }; // three animals, then the boss
type Grave = { readonly area: AreaId; readonly step: number; readonly killer: SpeciesId; readonly mutations: readonly MutationId[] }; // only ever your latest body

// Where you are. Each place holds only what exists there; during a fight your animal lives inside the fight.
export type Scene =
  | { readonly at: 'lab'; readonly parents: readonly SpeciesId[] }
  | { readonly at: 'map'; readonly run: Run; readonly self: Fighter }
  | { readonly at: 'fight'; readonly run: Run; readonly hunt: Hunt; readonly fight: Fight }
  | { readonly at: 'spoils'; readonly run: Run; readonly hunt: Hunt; readonly self: Fighter; readonly gifts: readonly MutationId[]; tricked: boolean } // gifts: what your old body offers, one to pick; tricked: you tried to eat an opossum
  | { readonly at: 'won'; readonly self: Fighter; readonly parents: readonly SpeciesId[] };
type At<Place extends Scene['at']> = Extract<Scene, { at: Place }>;

export type Action =
  | { readonly do: 'born'; readonly genome: Genome }
  | { readonly do: 'hunt'; readonly area: AreaId }
  | { readonly do: 'heal' }
  | { readonly do: 'mend'; readonly part: Part }
  | { readonly do: 'mutate'; readonly id: MutationId }
  | { readonly do: 'turn'; readonly plan: Plan }
  | { readonly do: 'flee' }
  | { readonly do: 'lick' }
  | { readonly do: 'feast' }
  | { readonly do: 'stalk' }
  | { readonly do: 'leave' }
  | { readonly do: 'inherit'; readonly id: MutationId }
  | { readonly do: 'again' };

export type Game = Dice & { scene: Scene; grave: Grave | null; mixing: boolean; found: AchievementId[]; events: readonly FightEvent[] };

// Unholy Union, crossing two animals, is locked until you have beaten a mutant boss once. After that it stays open for good.
export const newGame = (seed: number): Game => ({ seed, scene: { at: 'lab', parents: STARTERS }, grave: null, mixing: false, found: [], events: [] });

const wins = (run: Run): number[] => AREA_IDS.map((id) => run.beaten[id]);
export const roundOf = (run: Run): number => Math.min(...wins(run));
export const levelIn = (run: Run): number => Math.min(6, 1 + areasBeaten(run));
const isBoss = (hunt: Hunt): boolean => hunt.step === hunt.foes.length - 1;
export const mutationCost = (self: Fighter): number => RULES.mutate[self.creature.mutations.length] ?? Infinity;

// ---------- what you can do ----------
const labOptions = (parents: readonly SpeciesId[], mixing: boolean): Action[] => [
  ...parents.map(purebred),
  ...(mixing ? parents : []).flatMap((a, i) => parents.slice(i + 1).flatMap((b) => builds(a, b))),
].map((genome) => ({ do: 'born', genome }));

const mapOptions = ({ run, self }: At<'map'>): Action[] => {
  const open = AREA_IDS.filter((id) => run.beaten[id] === roundOf(run));
  const hurt = run.dna >= RULES.mend.cost ? PARTS.filter((part) => self.parts[part] < 1) : [];
  return [
    ...open.map((id): Action => ({ do: 'hunt', area: id })),
    ...(self.hp < 1 && run.dna >= RULES.heal.cost ? [{ do: 'heal' } as const] : []),
    ...(run.dna >= mutationCost(self) ? run.offer : []).map((id): Action => ({ do: 'mutate', id })),
    ...hurt.map((part): Action => ({ do: 'mend', part })),
  ];
};

export const fightPlans = ({ you }: Fight): Plan[] => {
  const aims = you.status.blind > 0 ? (['body'] as const) : PARTS;
  return usable(you).flatMap((move) =>
    ((moveOf(you.creature, move)?.power ?? 0) === 0 ? (['body'] as const) : aims).flatMap((aim) => [
      { move, aim, focus: false },
      { move, aim, focus: true },
    ])).filter(({ focus }) => !focus || canFocus(you));
};
const fightOptions = (fight: Fight): Action[] => [...fightPlans(fight).map((plan): Action => ({ do: 'turn', plan })), { do: 'flee' }];

// Leaving comes last: saves remember the place of each pick in this list. After a boss there is nothing left to leave.
const spoilsOptions = (scene: At<'spoils'>): Action[] => {
  const { gifts, hunt } = scene;
  if (gifts.length > 0) return gifts.map((id) => ({ do: 'inherit', id }));
  return [{ do: 'lick' }, ...(canFeast(scene) ? [{ do: 'feast' } as const] : []), { do: 'stalk' }, ...(isBoss(hunt) ? [] : [{ do: 'leave' } as const])];
};

export const options = (game: Game): readonly Action[] => {
  const { scene } = game;
  switch (scene.at) {
    case 'lab': return labOptions(scene.parents, game.mixing);
    case 'map': return mapOptions(scene);
    case 'fight': return fightOptions(scene.fight);
    case 'spoils': return spoilsOptions(scene);
    case 'won': return [{ do: 'again' }];
  }
};

// ---------- what happens ----------
// What the next life can start as, whether this one ended in death or (P) in winning everything.
const parentsAfter = (run: Run): readonly SpeciesId[] => [...STARTERS, ...run.trophies];
const areasBeaten = (run: Run): number => wins(run).reduce((a, b) => a + b, 0);
const isFinale = (run: Run): boolean => areasBeaten(run) === 2 * AREA_IDS.length - 1;
// Round two adds a mutation every other area, to keep pace with what a player usually carries by then.
const mutantsIn = (run: Run, rank: 'prey' | 'boss'): number => (roundOf(run) > 0 ? RULES.mutants[rank] + Math.ceil((areasBeaten(run) - AREA_IDS.length) / 2) : 0);

const startHunt = (game: Game, { run, self }: At<'map'>, id: AreaId): Scene => {
  const wild = { level: levelIn(run), crossed: roundOf(run) > 0, finale: isFinale(run), mutants: { prey: mutantsIn(run, 'prey'), boss: mutantsIn(run, 'boss') } };
  const foes = packOf(game, id, wild, game.grave?.area === id ? game.grave : null);
  return stalkOn(game, run, { area: id, step: 0, foes }, { ...self, focus: RULES.focus });
};

const stalkOn = (game: Game, run: Run, hunt: Hunt, self: Fighter): Scene => {
  const foe = hunt.foes[hunt.step];
  return foe === undefined ? { at: 'map', run, self } : { at: 'fight', run, hunt, fight: begin(game, self, foe) };
};

// Wounds, Last Stand and what is left of your focus stay with you; charge and moods do not. A good boy never runs low for long.
const settle = ({ creature, hp, parts, last, ruse, focus }: Fighter): Fighter => ({ ...fighter(creature, 'player'), hp, parts, last, ruse, focus: perk(creature, 'good boy') > 0 ? RULES.focus : focus });

const die = (game: Game, { run, hunt, fight }: At<'fight'>): Scene => {
  game.grave = { area: hunt.area, step: hunt.step, killer: fight.foe.creature.genome.body, mutations: [...fight.you.creature.mutations] };
  return { at: 'lab', parents: parentsAfter(run) };
};

// It was not dead at all: home it goes, as if it had fled, and the area starts over. It works once before the areas mutate and once after.
const playDead = (game: Game, { run, fight }: At<'fight'>): Scene => {
  Object.assign(fight.you, { hp: RULES.playDead, ruse: 0 });
  game.events = [...game.events, { kind: 'ruse', on: 'you', after: structuredClone(fight) }];
  return { at: 'map', run, self: settle(fight.you) };
};

const unlock = (run: Run, beast: SpeciesId): void => {
  if (roundOf(run) === 0 && !run.trophies.includes(beast)) run.trophies.push(beast);
};

// Beating the killer at your last body: DNA, and one mutation it wore. If only one fits you it is yours at once; otherwise you pick.
const recover = (game: Game, run: Run, hunt: Hunt, self: Fighter): readonly MutationId[] => {
  const { grave } = game;
  if (grave?.area !== hunt.area || grave.step !== hunt.step) return [];
  game.grave = null;
  run.dna += RULES.body;
  const taken = new Set(self.creature.mutations.map((id) => mutation(id).part));
  const gifts = grave.mutations.filter((id) => !taken.has(mutation(id).part));
  const [only] = gifts;
  if (only === undefined || gifts.length > 1) return gifts;
  mutate(game, run, self, only);
  return [];
};

const win = (game: Game, { run, hunt, fight }: At<'fight'>): Scene => {
  const self = settle(fight.you);
  self.creature.xp[fight.blow] += 1 + perk(self.creature, 'quick study');
  self.hp = Math.min(1, self.hp + RULES.hump * perk(self.creature, 'hump'));
  if (!isCalm(fight.foe)) unlock(run, fight.foe.creature.genome.body);
  const gifts = recover(game, run, hunt, self);
  if (!isBoss(hunt)) return { at: 'spoils', run, hunt, self, gifts, tricked: false };
  game.mixing ||= fight.foe.creature.mutations.length > 0;
  run.beaten[hunt.area] += 1;
  delete run.eaten[hunt.area];
  run.dna += RULES.bossDna;
  self.last = standsOf(self.creature, 'player');
  if (areasBeaten(run) === AREA_IDS.length) self.ruse = rusesOf(self.creature, 'player'); // round two begins
  return roundOf(run) === 2 ? { at: 'won', self, parents: parentsAfter(run) } : { at: 'spoils', run, hunt, self, gifts, tricked: false };
};

const recuperate = (self: Fighter, amount: number): void => {
  self.hp = Math.min(1, self.hp + amount);
  for (const part of PARTS) self.parts[part] = Math.min(1, self.parts[part] + amount);
};

const earn = ({ found }: Game, id: AchievementId): void => { if (!found.includes(id)) found.push(id); };

const mutate = (game: Game, run: Run, self: Fighter, id: MutationId): void => {
  self.creature.mutations.push(id);
  const special = uniqueFor(self.creature.genome, id);
  if (special !== null) earn(game, special);
  run.offer = drawMutations(game, self.creature, 3);
};

const inLab = (game: Game, action: Action): Scene => {
  if (action.do !== 'born') return refuse(action);
  const self = fighter(born(action.genome), 'player');
  const { secret } = self.creature;
  if (secret !== null) earn(game, secret);
  const beaten = { woods: 0, mountains: 0, jungle: 0, savanna: 0, tundra: 0, delta: 0 };
  return { at: 'map', self, run: { dna: 0, beaten, trophies: [], eaten: {}, offer: drawMutations(game, self.creature, 3) } };
};

const onMap = (game: Game, scene: At<'map'>, action: Action): Scene => {
  const { run, self } = scene;
  if (action.do === 'hunt') return startHunt(game, scene, action.area);
  if (action.do === 'heal') {
    run.dna -= RULES.heal.cost;
    self.hp = Math.min(1, self.hp + RULES.heal.amount);
    return scene;
  }
  if (action.do === 'mend') {
    run.dna -= RULES.mend.cost;
    self.parts[action.part] = 1;
    return scene;
  }
  if (action.do !== 'mutate') return refuse(action);
  run.dna -= mutationCost(self);
  mutate(game, run, self, action.id);
  return scene;
};

// A calm animal leaves without a fight, so there is nothing to feast on: on to the next one.
const meet = (game: Game, scene: At<'fight'>, plan: Plan): Scene => {
  const { run, hunt, fight } = scene;
  game.events = parley(game, fight, plan);
  const last = game.events.at(-1);
  if (fight.foe.hp <= 0) return win(game, scene);
  if (last?.kind !== 'left') return scene;
  if (last.friend) {
    unlock(run, fight.foe.creature.genome.body);
    earn(game, 'chair');
  }
  hunt.step += 1;
  return stalkOn(game, run, hunt, settle(fight.you));
};

const poach = (game: Game, { creature, parts }: Fighter): void => { if (creature.genome.head === 'elephant' && parts.head === 0) earn(game, 'poacher'); };

const inFight = (game: Game, scene: At<'fight'>, action: Action): Scene => {
  const { run, fight } = scene;
  if (action.do !== 'turn' && action.do !== 'flee') return refuse(action);
  if (action.do === 'turn' && isCalm(fight.foe)) return meet(game, scene, action.plan);
  game.events = action.do === 'turn' ? takeTurn(game, fight, action.plan) : partingHit(game, fight);
  poach(game, fight.foe);
  if (fight.you.hp <= 0) return fight.you.ruse > 0 ? playDead(game, scene) : die(game, scene);
  if (action.do === 'flee') return { at: 'map', run, self: settle(fight.you) };
  return fight.foe.hp <= 0 ? win(game, scene) : scene;
};

// An opossum you beat was only playing dead: try to eat it and it runs off, and you choose again.
const isTricked = (game: Game, scene: At<'spoils'>, action: Action): boolean => {
  if (action.do !== 'feast' || !isTrick(scene)) return false;
  earn(game, 'resting');
  scene.tricked = true;
  return true;
};

// What each choice after a win gives you.
const SPOILS = {
  lick: ({ self }: At<'spoils'>): void => { recuperate(self, RULES.lick + perk(self.creature, 'lick')); self.last = Math.max(self.last, perk(self.creature, 'nine lives')); },
  feast: (scene: At<'spoils'>): void => {
    const { run, hunt, self: { creature } } = scene;
    if (!canFeast(scene)) refuse({ do: 'feast' });
    if (!isBoss(hunt)) clear(run, hunt);
    run.dna += RULES.feast + perk(creature, 'feast');
    creature.meals += 1;
  },
  stalk: ({ self }: At<'spoils'>): void => { for (const id of MOVES) self.charge[id] = Math.min(RULES.full, freshCharge()[id] + RULES.stalk); },
};
const afterKill = (game: Game, scene: At<'spoils'>, action: Action): Scene => {
  const { run, hunt, self, gifts } = scene;
  if (gifts.length > 0) {
    if (action.do !== 'inherit' || !gifts.includes(action.id)) return refuse(action);
    mutate(game, run, self, action.id);
    return { ...scene, gifts: [] };
  }
  if (action.do === 'leave' && !isBoss(hunt)) return { at: 'map', run, self };
  if (action.do !== 'lick' && action.do !== 'feast' && action.do !== 'stalk') return refuse(action);
  if (isTricked(game, scene, action)) return scene;
  SPOILS[action.do](scene);
  hunt.step += 1;
  return stalkOn(game, run, hunt, self);
};

const refuse = (action: Action): never => { throw new Error(`cannot ${action.do} here`); };

const follow = (game: Game, action: Action): Scene => {
  const { scene } = game;
  switch (scene.at) {
    case 'lab': return inLab(game, action);
    case 'map': return onMap(game, scene, action);
    case 'fight': return inFight(game, scene, action);
    case 'spoils': return afterKill(game, scene, action);
    case 'won': return action.do === 'again' ? { at: 'lab', parents: scene.parents } : refuse(action);
  }
};

export const act = (game: Game, action: Action): Game => {
  const next = { ...structuredClone(game), events: [] };
  next.scene = follow(next, action);
  return next;
};

export const replay = (seed: number, picks: readonly number[]): Game =>
  picks.reduce((game, index) => {
    const action = options(game)[index];
    return action === undefined ? game : act(game, action);
  }, newGame(seed));
