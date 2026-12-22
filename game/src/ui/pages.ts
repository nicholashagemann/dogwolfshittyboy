import { achievement, ACHIEVEMENT_IDS } from '../rules/achievements.ts';
import type { AchievementId } from '../rules/achievements.ts';
import { RULES } from '../rules/balance.ts';
import { born, builds, nameOf, perk, purebred, titleOf } from '../rules/creature.ts';
import type { Creature, Genome } from '../rules/creature.ts';
import type { Fighter } from '../rules/fight.ts';
import { levelIn, mutationCost, options, roundOf } from '../rules/game.ts';
import type { Action, Game } from '../rules/game.ts';
import { mutation, PARTS } from '../rules/moves.ts';
import { secret, SECRET_IDS } from '../rules/secrets.ts';
import { unique, UNIQUE_IDS } from '../rules/uniques.ts';
import { area, AREA_IDS, species, STARTERS } from '../rules/species.ts';
import type { SpeciesId } from '../rules/species.ts';
import { fightPage } from './duel.ts';
import type { Beast } from './beast.ts';
import { deskPage } from './desk.ts';
import { howtoCard } from './howto.ts';
import { CROSSING } from './news.ts';
import { act, anOf, asItIs, cards, chip, FIELD_BOX, FIELDWIDE, picking, resting, SIDE, placeName, whereabouts } from './page.ts';
import type { At, CardText, Choice, Page, Showing } from './page.ts';
import { points } from './points.ts';
import type { Origin, Press, Widget } from './widgets.ts';
import { spoken } from './pen.ts';
import { chartAt } from './chart.ts';
import { winPage, wonAt } from './win.ts';

// ---------- lab ----------
const wanted = ({ parents: [a, b], build }: Choice): Genome => builds(a, b)[a === b ? 0 : build] ?? purebred(a);
const sameGenome = (a: Genome, b: Genome): boolean => [...PARTS, 'senses' as const, 'special' as const].every((gene) => a[gene] === b[gene]);
const specialText = (id: SpeciesId): string => {
  const { special } = species(id);
  return `${special.kind === 'move' ? special.move.name : special.name} - ${special.text}`;
};

// A secret pair only hints at itself until it has been made once.
const rumor = ({ found }: Game, { secret: hidden }: Creature): string => {
  if (hidden === null) return '';
  return found.includes(hidden) ? ` - ${secret(hidden).name}: ${secret(hidden).text}` : ' - ???';
};

// Tame animals come from the farm; everyone else from the area they live in, or were the last of.
const originOf = (id: SpeciesId): Origin => {
  const home = AREA_IDS.find((each) => area(each).boss === id || area(each).prey.includes(id)) ?? 'farm';
  return { home, extinct: home !== 'farm' && area(home).boss === id };
};

// A few animals at a time, opening where the chosen one is. The arrows on both sides go round and round.
const LEAF = 8;
const parentChips = (unlocked: readonly SpeciesId[], { parents, leaf }: Choice): Widget[] => {
  const ids = [...unlocked.filter((id) => !STARTERS.includes(id)), ...STARTERS]; // what you beat comes first
  const page = leaf ?? Math.max(0, Math.floor(ids.indexOf(parents[1]) / LEAF));
  const pages = Math.ceil(ids.length / LEAF);
  const turn = (x: number, title: '<' | '>', by: number): Widget =>
    chip([x, 18, 16, 44], { title, label: `${by < 0 ? 'previous' : 'next'} animals`, press: { kind: 'leaf', page: (page + by + pages) % pages } });
  const [from, pitch] = pages > 1 ? [127, 82] : [110, 91]; // the arrows need room
  return [
    ...(pages > 1 ? [turn(108, '<', -1)] : []),
    ...ids.slice(page * LEAF, (page + 1) * LEAF).map((id, i) =>
      chip([from + (i % 4) * pitch, 18 + Math.floor(i / 4) * 24, pitch - 2, 20], { title: species(id).name, on: parents.includes(id), hint: specialText(id), press: { kind: 'parent', id }, origin: originOf(id) })),
    ...(pages > 1 ? [turn(458, '>', 1)] : []),
  ];
};

// The animal under the pointer is shown too, but dimmed: only a click picks it.
const GHOST = { colour: [22, 14, 40], amount: 0.5 } as const;
const onShow = (creature: Creature, picked: Genome, showing: Showing): Pick<Page, 'zoom' | 'beasts'> => {
  const { zoom, beasts } = resting({ creature }, SIDE, showing);
  const shade = sameGenome(creature.genome, picked) ? null : GHOST;
  return { zoom, beasts: beasts.map((beast): Beast => Object.assign(beast, { shade })) };
};
// What is under the pointer, or what is picked.
const tried = (choice: Choice, { over }: Showing, mixing: boolean): Choice =>
  (over?.kind === 'parent' && !choice.parents.includes(over.id) ? picking(choice, over.id, mixing) : choice);

const labCards = (game: Game, choice: Choice, genome: Genome): CardText[] => {
  const pure = choice.parents[0] === choice.parents[1];
  const ready = options(game).find((action) => action.do === 'born' && sameGenome(action.genome, genome));
  const turnTo = (index: number): Press | null => (pure ? null : { kind: 'build', index });
  return [
    { icon: 'paw', cover: 'begin', title: 'begin', press: act(ready), hint: 'one life' },
    game.mixing
      ? { icon: 'helix', cover: 'union', title: CROSSING, press: turnTo((choice.build + 2) % 12), pips: [pure ? 0 : (choice.build >> 1) + 1, 6], hint: 'which two parts from each' }
      : { icon: 'lock', cover: 'union', title: CROSSING, press: null, hint: 'beat a mutant boss first' },
    ...(game.mixing ? [{ icon: 'eye', title: 'senses', press: turnTo(choice.build % 2 === 0 ? choice.build + 1 : choice.build - 1), hint: `senses ${species(genome.senses).name} - special ${species(genome.special).name}` } as const] : []),
    { icon: 'trophy', cover: 'brags', title: 'brags', note: String(game.found.length), hint: `${game.found.length} of ${ACHIEVEMENT_IDS.length} achievements`, press: { kind: 'brag', page: 1 } },
    { icon: 'bone', cover: 'record', title: 'record', hint: 'your best run, and what kills you', press: { kind: 'desk', to: 'record' } },
    { ...howtoCard, cover: 'howto' },
  ];
};
const labPage = (game: Game, { parents }: At<'lab'>, choice: Choice, showing: Showing): Page => {
  const genome = wanted(choice);
  const pure = choice.parents[0] === choice.parents[1];
  const { home = 'farm' } = showing;
  const place = pure ? home : 'lab'; // den and lab (P)
  const leaning = tried(choice, showing, game.mixing);
  const shown = wanted(leaning);
  const creature = born(shown);
  const words = game.mixing && pure && showing.over?.kind !== 'parent' ? 'begin, or add a second animal' : `${specialText(shown.special)}${rumor(game, creature)}`;
  return {
    place, step: 0, scene: pure ? home : 'laboratory', ...onShow(creature, genome, showing), alt: `${place}, ${nameOf(shown)}, ${words}`,
    widgets: [
      ...cards(labCards(game, choice, genome)),
      ...parentChips(parents, choice),
      ...chartAt(198, 170, { creature }),
      { kind: 'words', x: 292, y: 68, words: `${[...new Set(leaning.parents)].map((id) => species(id).name).join(' + ')}${leaning === choice ? '' : '? Not picked yet'}` },
      { kind: 'words', x: 292, y: 228, words: showing.caption === '' ? words : showing.caption },
      ...PARTS.map((part, i) => chip([110 + i * 91, 246, 89, 22], { title: part, note: species(shown[part]).name, press: null })),
    ],
  };
};

// Half the answer, for what is not earned yet.
const halfOf = (id: AchievementId): string => {
  const [pair] = SECRET_IDS.filter((each) => each === id).map((each) => species(secret(each).pair[0]).name);
  const [animal] = UNIQUE_IDS.filter((each) => each === id).flatMap((each) => unique(each).animals).map((each) => species(each).name);
  if (pair !== undefined) return `${pair} + ???`;
  if (id === 'resting') return `something about ${anOf(species('opossum').name)}`;
  return animal === undefined ? '???' : `something about ${anOf(animal)}`;
};

// Every title shows; how to earn it stays half a mystery. The special mutations fill the first page, everything else the second.
const BRAG_ROWS = 24;
const bragPage = ({ found }: Game, page: number, showing: Showing): Page => {
  const pages = Math.ceil(ACHIEVEMENT_IDS.length / BRAG_ROWS);
  return {
    place: 'achievements', step: 0, scene: showing.home ?? 'farm', zoom: 1, beasts: [], alt: `${found.length} of ${ACHIEVEMENT_IDS.length} achievements, page ${page} of ${pages}`,
    widgets: [
      ...cards([
        { icon: 'back', title: 'back', press: { kind: 'brag', page: 0 } },
        { icon: 'trophy', title: 'more', pips: [page, pages], press: { kind: 'brag', page: page % pages + 1 } },
      ]),
      ...ACHIEVEMENT_IDS.slice((page - 1) * BRAG_ROWS, page * BRAG_ROWS).map((id, i): Widget => {
        const { title, how } = achievement(id);
        const earned = found.includes(id);
        return chip([112 + (i % 2) * 182, 18 + (i >> 1) * 18, 178, 14], { title, on: earned, hint: earned ? how : halfOf(id), press: null });
      }),
      { kind: 'words', x: 292, y: 249, words: showing.caption },
    ],
  };
};

// ---------- who is playing ----------
const SHOWN = 32; // names that fit; anyone else can still type theirs
type Asking = { readonly names: readonly string[]; readonly name: string | null; readonly typed: string };
export const whoPage = ({ names, name, typed }: Asking, { tick }: Pick<Showing, 'tick'>): Page => ({
  place: 'who are you?', step: 0, alt: 'type your name', scene: 'farm', zoom: 1, beasts: [],
  widgets: [
    ...cards([
      { icon: 'play', cover: 'play', title: 'play', press: typed === '' ? null : { kind: 'enter' } },
      ...(name === null ? [] : [{ icon: 'back', title: 'back', press: { kind: 'who' } } as const]),
    ]),
    { kind: 'field', box: FIELD_BOX, words: typed, blink: tick % 12 < 7 },
    ...names.slice(0, SHOWN).map((each, i) => chip([110 + (i % 4) * 91, 100 + Math.floor(i / 4) * 17, 89, 15], { title: each, on: each === name, press: { kind: 'player', name: each } })),
  ],
});

// ---------- map ----------
const HEAL = [254, 24, 62, 24] as const; // beside the health it fills
const priceOf = (cost: number, { dna }: At<'map'>['run']): string => `${dna < cost ? `${dna} of ` : ''}${cost} DNA`;
// One for every part that is hurt, broken or not, and how much of it is left.
const mendChips = ({ run, self }: At<'map'>, open: readonly Action[]): Widget[] =>
  PARTS.filter((part) => self.parts[part] < 1).map((part, i) => chip([110 + i * 91, 54, 89, 32], {
    wound: { self, part }, title: `mend: ${spoken(part)}`, note: priceOf(RULES.mend.cost, run), meter: self.parts[part], press: act(open.find((action) => action.do === 'mend' && action.part === part)),
  }));
const mapPage = (game: Game, scene: At<'map'>, showing: Showing): Page => {
  const { run, self } = scene;
  const open = options(game);
  const cost = mutationCost(self);
  return {
    place: 'hunt', step: 0, scene: showing.home ?? 'farm', ...resting(asItIs(self), SIDE, showing), alt: `${titleOf(self.creature)}, ${points(self.hp)} health, ${run.dna} dna`,
    widgets: [
      ...cards(AREA_IDS.map((id): CardText => ({
        icon: game.grave?.area === id ? 'bone' : id, title: placeName(id, roundOf(run) > 0), place: `${roundOf(run) > 0 ? 'mutated' : 'wild'} ${id}`,
        hint: game.grave?.area === id ? 'your last body lies here' : '', press: act(open.find((action) => action.do === 'hunt' && action.area === id)),
      }))),
      { kind: 'plate', x: 118, fighter: self, level: levelIn(run) },
      ...chartAt(198, 150, self),
      { kind: 'icon', x: 420, y: 26, icon: 'helix' },
      { kind: 'words', x: 448, y: 24, words: String(run.dna) },
      { kind: 'words', x: 330, y: 201, words: showing.caption },
      chip(HEAL, { kin: 'heal', title: 'heal', note: `${RULES.heal.cost} DNA`, press: act(open.find((action) => action.do === 'heal')) }),
      ...mendChips(scene, open),
      ...(run.offer.length === 0 ? [] : [{ kind: 'words', x: 142, y: 201, words: 'mutations' } as const]),
      ...run.offer.map((id, i) => chip([110 + i * 123, 219, 120, 47], {
        gene: { creature: self.creature, id }, title: `${mutation(id).part}: ${spoken(mutation(id).name)}`, note: mutation(id).text, price: priceOf(cost, run), press: act(open.find((action) => action.do === 'mutate' && action.id === id)),
      })),
    ],
  };
};

// ---------- after a kill ----------
// Where you have eaten before there is no feast on offer. Its card stays in its place, grey, so the others do not move.
const withPicked = (list: readonly Action[]): (Action | null)[] => {
  const clean = !list.some(({ do: verb }) => verb === 'feast' || verb === 'inherit');
  return list.flatMap((action): (Action | null)[] => (clean && action.do === 'stalk' ? [null, action] : [action]));
};
const missedFeast = ({ tricked }: At<'spoils'>): Pick<CardText, 'note' | 'hint'> =>
  (tricked ? { note: 'it got away', hint: 'it was playing dead' } : { note: 'picked clean', hint: 'you ate here before' });
const lickHint = ({ creature, last }: Fighter): string => `heals you and your injuries${perk(creature, 'nine lives') > last ? ', brings back your last stand' : ''}`;
const spoilsPage = (game: Game, scene: At<'spoils'>, showing: Showing): Page => {
  const { run, self } = scene;
  const list = withPicked(options(game)).flatMap((action): CardText[] => {
    if (action === null) return [{ icon: 'helix', cover: 'feast', title: 'feast', press: null, ...missedFeast(scene) }];
    const press = act(action);
    if (action.do === 'lick') return [{ icon: 'helix', cover: 'lick', title: 'lick wounds', press, hint: lickHint(self) }];
    if (action.do === 'feast') return [{ icon: 'helix', cover: 'feast', title: 'feast', press, hint: 'more DNA' }];
    if (action.do === 'stalk') return [{ icon: 'eye', cover: 'stalk', title: 'stalk', press, hint: 'start the next fight charged' }];
    if (action.do === 'leave') return [{ icon: 'back', cover: { leaving: self }, title: 'retreat', press, hint: 'go home, this area starts over' }];
    return action.do === 'inherit' ? [{ icon: 'bone', title: mutation(action.id).name, press, hint: 'from your last body' }] : [];
  });
  return {
    ...whereabouts(scene), ...resting(asItIs(self), FIELDWIDE, showing), alt: `${titleOf(self.creature)} won, ${points(self.hp)} health left`,
    widgets: [
      ...cards(list), { kind: 'plate', x: 226, fighter: self, level: levelIn(run) },
      { kind: 'icon', x: 420, y: 26, icon: 'helix' }, { kind: 'words', x: 448, y: 24, words: String(run.dna) }, { kind: 'words', x: 292, y: 230, words: showing.caption },
    ],
  };
};

// While it eats there is only one thing to press.
export const mealPage = (scene: At<'spoils'>, zoom: number): Page => ({
  ...whereabouts(scene), zoom, beasts: [], alt: `${titleOf(scene.self.creature)} is eating`, widgets: cards([{ icon: 'skip', title: 'skip', press: { kind: 'skip' } }]),
});

export const pageFor = (game: Game, choice: Choice, showing: Showing): Page => {
  const { scene } = game;
  if (choice.desk !== 'shut' && choice.desk !== 'record') return deskPage(choice.desk, showing);
  switch (scene.at) {
    case 'lab': return choice.bragging > 0 ? bragPage(game, choice.bragging, showing) : labPage(game, scene, choice, showing);
    case 'map': return mapPage(game, scene, showing);
    case 'fight': return fightPage(game, scene, choice, showing);
    case 'spoils': return spoilsPage(game, scene, showing);
    case 'won': return winPage(wonAt(scene, showing.home ?? 'farm'), showing);
  }
};
