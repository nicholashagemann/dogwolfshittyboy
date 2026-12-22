import { achievement, ACHIEVEMENT_IDS } from '../rules/achievements.ts';
import type { AchievementId } from '../rules/achievements.ts';
import { RULES } from '../rules/balance.ts';
import { born, builds, nameOf, purebred, titleOf } from '../rules/creature.ts';
import type { Creature, Genome } from '../rules/creature.ts';
import { levelIn, mutationCost, options, roundOf } from '../rules/game.ts';
import type { Game } from '../rules/game.ts';
import { mutation, PARTS } from '../rules/moves.ts';
import { secret, SECRET_IDS } from '../rules/secrets.ts';
import { unique, UNIQUE_IDS } from '../rules/uniques.ts';
import { AREA_IDS, species, STARTERS } from '../rules/species.ts';
import type { SpeciesId } from '../rules/species.ts';
import { fightPage } from './duel.ts';
import { deskPage } from './desk.ts';
import { CROSSING } from './news.ts';
import { block, choices, LEFT, legIcon, LOW, place, RIGHT, TOP } from './menu.ts';
import type { CardText } from './menu.ts';
import { say } from './facts.ts';
import { act, asItIs, chip, FIELDWIDE, picking, resting, SIDE, placeName, whereabouts } from './page.ts';
import type { At, Choice, Page, Showing } from './page.ts';
import { points } from './points.ts';
import type { Press, Widget } from './widgets.ts';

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

// A few animals at a time, opening where the chosen one is. The arrow goes round and round.
const LEAF = 8;
const parentChips = (unlocked: readonly SpeciesId[], { parents, leaf }: Choice): Widget[] => {
  const ids = [...unlocked.filter((id) => !STARTERS.includes(id)), ...STARTERS]; // what you beat comes first
  const page = leaf ?? Math.max(0, Math.floor(ids.indexOf(parents[1]) / LEAF));
  const shown = ids.slice(page * LEAF, (page + 1) * LEAF);
  const animals = shown.map((id): CardText => ({ icon: legIcon(born(purebred(id))), title: species(id).name, on: parents.includes(id), hint: specialText(id), press: { kind: 'parent', id } }));
  const next = chip([9, 188, 56, 21], { title: 'more', icon: 'next', label: 'more animals', press: { kind: 'leaf', page: (page + 1) % Math.ceil(ids.length / LEAF) } });
  return [...pets(animals), ...(ids.length > LEAF ? [next] : [])];
};
// Always the same eight places, so that nobody moves when you turn the page.
const pets = (list: readonly CardText[]): Widget[] => [TOP, LOW].flatMap((y, line) =>
  place(LEAF / 2, LEFT, y).flatMap((box, i) => list.slice(line * (LEAF / 2) + i, line * (LEAF / 2) + i + 1).map(({ icon, title, on = false, hint = '', press }) => chip(box, { icon, title, on, hint, press }))));

// The animal under the pointer is shown as if it had been picked.
const tried = (choice: Choice, { over }: Showing, mixing: boolean): Choice =>
  (over?.kind === 'parent' && !choice.parents.includes(over.id) ? picking(choice, over.id, mixing) : choice);

const labCards = ({ mixing, found }: Game, choice: Choice, begin: Press | null): Widget[] => {
  const { parents: [a, b], build } = choice;
  const { senses, special } = wanted(choice);
  const turnTo = (index: number): Press | null => (a === b ? null : { kind: 'build', index });
  const first: CardText = { icon: 'leg', title: 'begin', press: begin, hint: 'one life' };
  const brags: CardText = { icon: 'trophy', title: 'brags', effect: say(`${found.length} of ${ACHIEVEMENT_IDS.length}`), hint: `${found.length} of ${ACHIEVEMENT_IDS.length} achievements`, press: { kind: 'brag', page: 1 } };
  if (!mixing) return block([first, { icon: 'lock', title: CROSSING, press: null, hint: 'beat a mutant boss first' }, brags], RIGHT, 1);
  return block([
    first, { icon: 'union', title: CROSSING, press: turnTo((build + 2) % 12), marks: [a === b ? 0 : (build >> 1) + 1, 6], hint: 'which two parts from each' },
    { icon: 'special', title: 'senses', press: turnTo(build % 2 === 0 ? build + 1 : build - 1), hint: `senses ${species(senses).name} - special ${species(special).name}` }, brags,
  ], RIGHT, 2);
};

const labPage = (game: Game, { parents }: At<'lab'>, choice: Choice, showing: Showing): Page => {
  const genome = wanted(choice);
  const pure = choice.parents[0] === choice.parents[1];
  const shown = wanted(tried(choice, showing, game.mixing));
  const creature = born(shown);
  const words = game.mixing && pure && showing.over?.kind !== 'parent' ? 'pick a second animal' : `${specialText(shown.special)}${rumor(game, creature)}`;
  const ready = options(game).find((action) => action.do === 'born' && sameGenome(action.genome, genome));
  return {
    place: 'lab', step: 0, scene: 'farm', ...resting({ creature }, SIDE, showing), alt: `lab, ${nameOf(shown)}, ${words}`,
    widgets: [
      ...labCards(game, choice, act(ready)),
      ...parentChips(parents, choice),
      { kind: 'chart', x: 100, y: 72, creatures: [creature] },
      { kind: 'words', x: 240, y: 201, words: showing.caption === '' ? words : showing.caption },
      ...(pure ? [] : PARTS.map((part, i) => chip([12 + (i % 2) * 89, 121 + (i >> 1) * 17, 87, 14], { title: part, note: species(shown[part]).name, press: null }))),
    ],
  };
};

// Half the answer, for what is not earned yet.
const halfOf = (id: AchievementId): string => {
  const [pair] = SECRET_IDS.filter((each) => each === id).map((each) => species(secret(each).pair[0]).name);
  const [animal] = UNIQUE_IDS.filter((each) => each === id).flatMap((each) => unique(each).animals).map((each) => species(each).name);
  if (pair !== undefined) return `${pair} + ???`;
  return animal === undefined ? '???' : `something about ${/^[aeiou]/i.test(animal) ? 'an' : 'a'} ${animal}`;
};

// Every title shows; how to earn it stays half a mystery. The special mutations fill the first page, everything else the second.
const BRAG_ROWS = 24;
const bragPage = ({ found }: Game, page: number, showing: Showing): Page => {
  const pages = Math.ceil(ACHIEVEMENT_IDS.length / BRAG_ROWS);
  return {
    place: 'achievements', step: 0, scene: 'farm', zoom: 1, beasts: [], alt: `${found.length} of ${ACHIEVEMENT_IDS.length} achievements, page ${page} of ${pages}`,
    widgets: [
      ...block([
        { icon: 'back', title: 'back', press: { kind: 'brag', page: 0 } },
        { icon: 'next', title: 'more', marks: [page, pages], press: { kind: 'brag', page: page % pages + 1 } },
      ], RIGHT, 1),
      ...ACHIEVEMENT_IDS.slice((page - 1) * BRAG_ROWS, page * BRAG_ROWS).map((id, i): Widget => {
        const { title, how } = achievement(id);
        const earned = found.includes(id);
        return chip([12 + (i % 2) * 230, 20 + (i >> 1) * 16.2, 226, 13], { title, on: earned, hint: earned ? how : halfOf(id), press: null });
      }),
      { kind: 'words', x: 160, y: 237, words: showing.caption },
    ],
  };
};

// ---------- who is playing ----------
export const FIELD_BOX = [140, 48, 200, 28] as const;
const SHOWN = 28; // names that fit; anyone else can still type theirs
type Asking = { readonly names: readonly string[]; readonly name: string | null; readonly typed: string };
export const whoPage = ({ names, name, typed }: Asking, { tick }: Pick<Showing, 'tick'>): Page => ({
  place: 'who are you?', step: 0, alt: 'type your name', scene: 'farm', zoom: 1, beasts: [],
  widgets: [
    ...block([
      { icon: 'leg', title: 'play', press: typed === '' ? null : { kind: 'enter' } },
      ...(name === null ? [] : [{ icon: 'back', title: 'back', press: { kind: 'who' } } as const]),
    ], RIGHT, 1),
    { kind: 'field', box: FIELD_BOX, words: typed, blink: tick % 12 < 7 },
    ...names.slice(0, SHOWN).map((each, i) => chip([60 + (i % 4) * 91, 94 + Math.floor(i / 4) * 17, 87, 14], { title: each, on: each === name, press: { kind: 'player', name: each } })),
  ],
});

// ---------- map ----------
const mapPage = (game: Game, { run, self }: At<'map'>, showing: Showing): Page => {
  const open = options(game);
  const cost = mutationCost(self);
  return {
    place: 'hunt', step: 0, scene: 'farm', ...resting(asItIs(self), SIDE, showing), alt: `${titleOf(self.creature)}, ${points(self.hp)} health, ${run.dna} dna`,
    widgets: [
      ...block(AREA_IDS.map((id): CardText => ({
        icon: game.grave?.area === id ? 'ribs' : id, title: placeName(id, roundOf(run) > 0), marks: [run.beaten[id], 2],
        hint: game.grave?.area === id ? 'your last body lies here' : '', press: act(open.find((action) => action.do === 'hunt' && action.area === id)),
      })), LEFT, 3),
      { kind: 'plate', x: 12, fighter: self, level: levelIn(run), threat: null },
      { kind: 'chart', x: 100, y: 112, creatures: [self.creature] },
      { kind: 'icon', x: 436, y: 30, icon: 'helix' },
      { kind: 'words', x: 456, y: 24, words: String(run.dna) },
      { kind: 'words', x: 240, y: 201, words: showing.caption },
      ...block([
        { icon: 'heart', title: 'heal', effect: say(`${RULES.heal.cost} DNA`), press: act(open.find((action) => action.do === 'heal')) },
        ...run.offer.map((id): CardText => ({
          icon: 'helix', title: mutation(id).name, effect: say(`${cost} DNA`), hint: `${mutation(id).part} - ${mutation(id).text}`, press: act(open.find((action) => action.do === 'mutate' && action.id === id)),
        })),
      ], RIGHT, 2),
    ],
  };
};

// ---------- after a kill ----------
const spoilsPage = (game: Game, scene: At<'spoils'>, showing: Showing): Page => {
  const { run, self } = scene;
  const list = options(game).flatMap((action): CardText[] => {
    const press = act(action);
    if (action.do === 'lick') return [{ icon: 'tongue', title: 'lick wounds', press, effect: say('heal') }];
    if (action.do === 'feast') return [{ icon: 'meat', title: 'feast', press, effect: say('more DNA') }];
    if (action.do === 'stalk') return [{ icon: 'eyes', title: 'stalk', press, effect: say('start charged'), hint: 'start the next fight charged' }];
    return action.do === 'inherit' ? [{ icon: 'ribs', title: mutation(action.id).name, press, hint: 'from your last body' }] : [];
  });
  return {
    ...whereabouts(scene), ...resting(asItIs(self), FIELDWIDE, showing), alt: `${titleOf(self.creature)} won, ${points(self.hp)} health left`,
    widgets: [
      ...choices(list), { kind: 'plate', x: 12, fighter: self, level: levelIn(run), threat: null },
      { kind: 'icon', x: 436, y: 30, icon: 'helix' }, { kind: 'words', x: 456, y: 24, words: String(run.dna) }, { kind: 'words', x: 240, y: 201, words: showing.caption },
    ],
  };
};

// While it eats there is only one thing to press.
export const mealPage = (scene: At<'spoils'>, zoom: number): Page => ({
  ...whereabouts(scene), zoom, beasts: [], alt: `${titleOf(scene.self.creature)} is eating`, widgets: block([{ icon: 'next', title: 'skip', press: { kind: 'skip' } }], RIGHT, 0),
});

export const pageFor = (game: Game, choice: Choice, showing: Showing): Page => {
  const { scene } = game;
  if (choice.desk !== 'shut') return deskPage(choice.desk, showing);
  switch (scene.at) {
    case 'lab': return choice.bragging > 0 ? bragPage(game, choice.bragging, showing) : labPage(game, scene, choice, showing);
    case 'map': return mapPage(game, scene, showing);
    case 'fight': return fightPage(game, scene, choice, showing);
    case 'spoils': return spoilsPage(game, scene, showing);
    case 'won': return {
      place: 'won', step: 4, scene: 'farm', ...resting(asItIs(scene.self), FIELDWIDE, showing), alt: 'every area beaten twice',
      widgets: [...choices([{ icon: 'again', title: 'again', press: act({ do: 'again' }) }]), { kind: 'words', x: 240, y: 60, words: 'king of everything' }],
    };
  }
};
