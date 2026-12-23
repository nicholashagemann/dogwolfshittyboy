import { achievement, ACHIEVEMENT_IDS } from '../rules/achievements.ts';
import type { AchievementId } from '../rules/achievements.ts';
import { RULES } from '../rules/balance.ts';
import { born, nameOf, titleOf } from '../rules/creature.ts';
import type { Creature, Genome } from '../rules/creature.ts';
import { levelIn, mutationCost, options, roundOf } from '../rules/game.ts';
import type { Action, Game } from '../rules/game.ts';
import { mutation, PARTS } from '../rules/moves.ts';
import { secret, SECRET_IDS } from '../rules/secrets.ts';
import { unique, UNIQUE_IDS } from '../rules/uniques.ts';
import { AREA_IDS, species, STARTERS } from '../rules/species.ts';
import type { SpeciesId } from '../rules/species.ts';
import { abilityOf, bornWith } from './ability.ts';
import { fightPage } from './duel.ts';
import type { Beast } from './beast.ts';
import { deskPage } from './desk.ts';
import { crossingOf, homeName, homeOf, originOf, sameGenome, wanted } from './home.ts';
import type { Crossing } from './home.ts';
import { howtoCard } from './howto.ts';
import { gainOf, healing, priceOf } from './spoils.ts';
import { standsOf } from '../rules/lives.ts';
import { canRally } from '../rules/shop.ts';
import { CROSSING } from './news.ts';
import { act, anOf, asItIs, cards, chip, FIELD_BOX, FIELDWIDE, picking, resting, SIDE, placeName, whereabouts } from './page.ts';
import type { At, CardText, Choice, Page, Showing } from './page.ts';
import { points } from './points.ts';
import type { Press, Widget } from './widgets.ts';
import { spoken } from './pen.ts';
import { chartAt } from './chart.ts';
import { livesSpots } from './lives.ts';
import { winPage, wonAt } from './win.ts';

// ---------- lab ----------
// The animals in it, and what a special pair is called once it has been made.
const calledIn = ({ found }: Game, parents: Choice['parents'], { secret: hidden }: Creature): string =>
  `${[...new Set(parents)].map((id) => species(id).name).join(' + ')}${hidden !== null && found.includes(hidden) ? ` = ${secret(hidden).name}` : ''}`;

// A few animals at a time, opening where the chosen one is. The arrows on both sides go round and round.
const LEAF = 8;
const parentChips = (unlocked: readonly SpeciesId[], { parents, leaf }: Choice): Widget[] => {
  const ids = [...unlocked.filter((id) => !STARTERS.includes(id)), ...STARTERS]; // what you beat comes first
  const page = leaf ?? Math.max(0, Math.floor(ids.indexOf(parents[1]) / LEAF));
  const pages = Math.ceil(ids.length / LEAF);
  const turn = (x: number, title: '<' | '>', by: number): Widget =>
    chip([x, 18, 16, 44], { title, kin: by < 0 ? 'way back' : 'way on', label: `${by < 0 ? 'previous' : 'next'} animals`, press: { kind: 'leaf', page: (page + by + pages) % pages } });
  const [from, pitch] = pages > 1 ? [127, 82] : [110, 91]; // the arrows need room
  return [
    ...(pages > 1 ? [turn(108, '<', -1)] : []),
    ...ids.slice(page * LEAF, (page + 1) * LEAF).map((id, i) =>
      chip([from + (i % 4) * pitch, 18 + Math.floor(i / 4) * 24, pitch - 2, 20], { title: species(id).name, on: parents.includes(id), hint: bornWith(id), press: { kind: 'parent', id }, origin: originOf(id) })),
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

// Why the other animal's ability is not there to pick: an ability that is a move needs the part it is made with.
const missing = (id: SpeciesId): string => {
  const { name, special } = species(id);
  return special.kind === 'move' ? `needs ${name} ${special.move.part}` : '';
};
const sensesCard = ({ senses, special }: Genome, swapped: Crossing['swapped'], turnTo: (index: number) => Press | null): CardText => ({
  icon: 'eye', cover: 'senses', title: 'senses', ...(typeof swapped === 'number'
    ? { press: turnTo(swapped), hint: `senses ${species(senses).name} - ability ${species(special).name}` }
    : { press: null, hint: missing(swapped.lacks) }),
});
const labCards = (game: Game, choice: Choice, genome: Genome): CardText[] => {
  const pure = choice.parents[0] === choice.parents[1];
  const ready = options(game).find((action) => action.do === 'born' && sameGenome(action.genome, genome));
  const { split, next, swapped } = crossingOf(choice);
  const turnTo = (index: number): Press | null => (pure ? null : { kind: 'build', index });
  return [
    { icon: 'paw', cover: 'begin', title: 'begin', press: act(ready), hint: pure && choice.parents[0] === 'cat' ? 'nine lives' : 'one life' },
    game.mixing
      ? { icon: 'helix', cover: 'union', title: CROSSING, press: turnTo(next), pips: pure ? [0, 6] : split, hint: 'which two parts from each' }
      : { icon: 'lock', cover: 'union', title: CROSSING, press: null, hint: 'beat a mutant boss first' },
    ...(game.mixing && born(genome).secret === null ? [sensesCard(genome, swapped, turnTo)] : []),
    { icon: 'trophy', cover: 'brags', title: 'brags', note: String(game.found.length), hint: `${game.found.length} of ${ACHIEVEMENT_IDS.length} achievements`, press: { kind: 'brag', page: 1 } },
    { icon: 'bone', cover: 'record', title: 'record', hint: 'your best run, and what kills you', press: { kind: 'desk', to: 'record' } },
    { ...howtoCard, cover: 'howto' },
  ];
};
const labPage = (game: Game, lab: At<'lab'>, choice: Choice, showing: Showing): Page => {
  const genome = wanted(choice);
  const pure = choice.parents[0] === choice.parents[1];
  const home = homeOf(lab, choice);
  const place = homeName(home);
  const leaning = tried(choice, showing, game.mixing);
  const shown = wanted(leaning);
  const creature = born(shown);
  const words = game.mixing && pure && showing.over?.kind !== 'parent' ? 'begin, or add a second animal' : abilityOf(creature, game.found);
  return {
    place, step: 0, scene: home, ...onShow(creature, genome, showing), alt: `${place}, ${nameOf(shown)}, ${words}`,
    widgets: [
      ...cards(labCards(game, choice, genome)),
      ...parentChips(lab.parents, choice),
      ...chartAt(198, 170, { creature }),
      { kind: 'words', x: 292, y: 68, words: `${calledIn(game, leaning.parents, creature)}${leaning === choice ? '' : '? Not picked yet'}` },
      { kind: 'words', x: 292, y: 228, words: showing.caption === '' ? words : showing.caption },
      ...PARTS.map((part, i) => chip([110 + i * 91, 246, 89, 22], { title: part, kin: 'label', note: species(shown[part]).name, press: null })),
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
        { icon: 'trophy', cover: 'more', title: 'more', pips: [page, pages], press: { kind: 'brag', page: page % pages + 1 } },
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
const HEAL = [254, 24, 124, 24] as const; // beside the health it fills
// One for every broken part. A part that is only hurt gets better when you heal.
const mendChips = ({ run, self }: At<'map'>, open: readonly Action[]): Widget[] =>
  PARTS.filter((part) => self.parts[part] === 0).map((part, i) => chip([110 + i * 91, 54, 89, 32], {
    wound: { self, part }, title: `mend: ${spoken(part)}`, note: priceOf(RULES.mend.cost, run), meter: self.parts[part], hint: `${RULES.mend.cost} DNA makes your broken ${part} whole again`, press: act(open.find((action) => action.do === 'mend' && action.part === part)),
  }));
// Beside the heal button, once it can be had: grey while the DNA is short, and gone when it is bought.
const RALLY = [382, 24, 92, 24] as const;
const rallyChip = (scene: At<'map'>, open: readonly Action[]): Widget[] => {
  if (!canRally(scene)) return [];
  const words = standsOf(scene.self.creature, 'player') > 1 ? 'last stands' : 'last stand';
  return [chip(RALLY, { kin: 'buy', title: words, note: priceOf(RULES.rally.cost, scene.run), hint: `brings your ${words} back. You can buy this once in each life`, press: act(open.find((action) => action.do === 'rally')) })];
};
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
      { kind: 'plate', x: 118, fighter: self, level: levelIn(run) }, ...livesSpots(self, 118),
      ...chartAt(198, 150, self),
      { kind: 'words', x: 330, y: 201, words: showing.caption },
      chip(HEAL, { kin: 'heal', ...healing(scene), press: act(open.find((action) => action.do === 'heal')) }),
      ...rallyChip(scene, open), ...mendChips(scene, open),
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
const spoilsPage = (game: Game, scene: At<'spoils'>, showing: Showing): Page => {
  const { run, self } = scene;
  const list = withPicked(options(game)).flatMap((action): CardText[] => {
    if (action === null) return [{ icon: 'helix', cover: 'feast', title: 'feast', press: null, ...missedFeast(scene) }];
    const press = act(action);
    if (action.do === 'lick') return [{ icon: 'helix', cover: 'lick', title: 'lick wounds', press, ...gainOf.lick(scene) }];
    if (action.do === 'feast') return [{ icon: 'helix', cover: 'feast', title: 'feast', press, ...gainOf.feast(scene) }];
    if (action.do === 'stalk') return [{ icon: 'eye', cover: 'stalk', title: 'stalk', press, ...gainOf.stalk() }];
    if (action.do === 'leave') return [{ icon: 'back', cover: { leaving: self }, title: 'retreat', press, hint: 'go home, this area starts over' }];
    return action.do === 'inherit' ? [{ icon: 'bone', title: mutation(action.id).name, press, hint: 'from your last body' }] : [];
  });
  return {
    ...whereabouts(scene), ...resting(asItIs(self), FIELDWIDE, showing), alt: `${titleOf(self.creature)} won, ${points(self.hp)} health left`,
    widgets: [
      ...cards(list), { kind: 'plate', x: 226, fighter: self, level: levelIn(run) }, ...livesSpots(self, 226),
      { kind: 'words', x: 292, y: 230, words: showing.caption },
    ],
  };
};

// While it eats there is only one thing to press.
export const mealPage = (scene: At<'spoils'>, zoom: number): Page => ({
  ...whereabouts(scene), zoom, beasts: [], alt: `${titleOf(scene.self.creature)} is eating`, widgets: cards([{ icon: 'skip', title: 'skip', press: { kind: 'skip' } }]),
});

export const pageFor = (game: Game, choice: Choice, showing: Showing): Page => {
  const { scene } = game;
  if (choice.desk !== 'shut' && choice.desk !== 'record') return deskPage(choice.desk, showing, choice.sheet);
  switch (scene.at) {
    case 'lab': return choice.bragging > 0 ? bragPage(game, choice.bragging, showing) : labPage(game, scene, choice, showing);
    case 'map': return mapPage(game, scene, showing);
    case 'fight': return fightPage(game, scene, choice, showing);
    case 'spoils': return spoilsPage(game, scene, showing);
    case 'won': return winPage(wonAt(scene, showing.home ?? 'farm'), showing);
  }
};
