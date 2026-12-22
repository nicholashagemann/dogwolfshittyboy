import type { PlaceId } from '../places/places.ts';
import type { Creature } from '../rules/creature.ts';
import type { Fighter, Side } from '../rules/fight.ts';
import type { Action, Scene } from '../rules/game.ts';
import type { Part } from '../rules/moves.ts';
import { area } from '../rules/species.ts';
import type { AreaId, SpeciesId } from '../rules/species.ts';
import { woundsOf } from '../art/animal.ts';
import type { Beast } from './beast.ts';
import type { IconId } from '../art/buttons.ts';
import { standAlone } from './camera.ts';
import type { Doing } from './motion.ts';
import { poseFor } from './motion.ts';
import { titled } from './pen.ts';
import type { Press, Widget } from './widgets.ts';

// What every page is made of.

// What you are leaning toward before you commit. None of it changes the game.
export type Desk = 'shut' | 'open' | 'sure'; // the settings, and whether you really mean to start over
export type Choice = { readonly aim: Part; readonly focus: boolean; readonly compare: boolean; readonly bragging: number; readonly parents: readonly [SpeciesId, SpeciesId]; readonly build: number; readonly leaf: number | null; readonly desk: Desk };
export const UNDECIDED: Choice = { aim: 'body', focus: false, compare: false, bragging: 0, parents: ['dog', 'dog'], build: 0, leaf: null, desk: 'shut' };

// You keep aiming where you aimed last, until that part breaks. Every fight starts on the body.
export const aimAfter = (before: Scene, after: Scene, aim: Part): Part =>
  (before.at === 'fight' && after.at === 'fight' && after.fight.foe.parts[aim] > 0 ? aim : 'body');

// Picking an animal: on its own, or as the newest of two parents.
export const picking = (choice: Choice, id: SpeciesId, mixing: boolean): Choice => ({ ...choice, parents: [mixing ? choice.parents[1] : id, id] });

// A new life may not have the animals of the last one to choose from.
export const afresh = (choice: Choice, scene: Scene): Choice => {
  if (scene.at !== 'lab') return { ...choice, leaf: null };
  return { ...choice, leaf: 0, ...(choice.parents.every((id) => scene.parents.includes(id)) ? {} : { parents: UNDECIDED.parents, build: 0 }) };
};

// The controls, and under them the world: where it is, who is in it and how far back the camera stands.
type World = { readonly scene: PlaceId; readonly zoom: number; readonly beasts: readonly Beast[] };
export type Page = World & { readonly place: string; readonly step: number; readonly alt: string; readonly widgets: readonly Widget[] };
export type At<Place extends Scene['at']> = Extract<Scene, { at: Place }>;
export type Showing = {
  readonly tick: number; readonly dots: number; // screen pixels for each pixel of the picture
  readonly doing: Readonly<Record<Side, Doing>> | null; readonly flash: Side | null; readonly caption: string; readonly calm: boolean;
  readonly player?: string; readonly muted?: boolean;
  readonly over?: Press | null; // what the pointer or the keyboard is on
};

export const act = (action: Action | undefined): Press | null => (action === undefined ? null : { kind: 'act', action });

type ChipText = { readonly title: string; readonly icon?: IconId; readonly label?: string; // read aloud, when the title is only a sign
  readonly note?: string; readonly on?: boolean; readonly meter?: number; readonly hint?: string; readonly press: Press | null; readonly dim?: boolean };
export const chip = (box: readonly [number, number, number, number], { title, icon, note = '', label = [title, note].filter((words) => words !== '').join(', '), on = false, meter = -1, hint = '', press, dim = press === null }: ChipText): Widget =>
  ({ kind: 'chip', box, icon: icon ?? null, title, note, on, meter, hint, press, dim, label });

// Places have names, so every word gets a capital.
export const placeName = (id: AreaId, mutated: boolean): string => titled(mutated ? area(id).mutated : area(id).name);
// The second time round, every place has gone wrong and has a new name. An area you have just beaten stays as it was until you leave it.
const isMutated = ({ at, run, hunt }: At<'fight'> | At<'spoils'>): boolean => run.beaten[hunt.area] - Number(at === 'spoils' && hunt.step === hunt.foes.length - 1) > 0;
export const whereabouts = (scene: At<'fight'> | At<'spoils'>): Pick<Page, 'place' | 'scene' | 'step'> => {
  const { hunt } = scene;
  const bad = isMutated(scene);
  return { step: hunt.step + 1, place: placeName(hunt.area, bad), scene: `${bad ? 'mutated' : 'wild'} ${hunt.area}` };
};

// One animal with nothing to do, somewhere between two edges of the screen.
type Resting = { readonly creature: Creature; readonly hp?: number; readonly broken?: readonly Part[] };
export const resting = ({ creature, hp = 1, broken = [] }: Resting, room: readonly [number, number], { tick, dots, doing }: Showing): Pick<Page, 'zoom' | 'beasts'> => {
  const { x, zoom, growth } = standAlone(creature, room, dots);
  return { zoom, beasts: [{ x, growth, creature, broken, flip: false, lunge: 0, stage: poseFor(doing?.you ?? { kind: 'waiting' }, hp, tick, 3), flash: false, mark: null, glint: false, down: false, moods: [], shade: null }] };
};
export const asItIs = (self: Fighter): Resting => ({ creature: self.creature, hp: self.hp, broken: woundsOf(self) });
export const SIDE = [200, 474] as const;
export const FIELDWIDE = [6, 474] as const;
