import { woundsOf } from '../art/animal.ts';
import { moveOf, movesOf, nameOf, perk, statOf } from '../rules/creature.ts';
import { isCalm, standsOf } from '../rules/fight.ts';
import type { Fight, Fighter, Plan, Side } from '../rules/fight.ts';
import { canFocus, concentrate } from '../rules/focus.ts';
import { forecast } from '../rules/force.ts';
import { levelIn, options } from '../rules/game.ts';
import type { Action, Game } from '../rules/game.ts';
import { RULES } from '../rules/balance.ts';
import { PARTS, TELLS } from '../rules/moves.ts';
import type { MoveId, Part } from '../rules/moves.ts';
import type { Beast } from './beast.ts';
import { FIELD, pivot, standFor, toScreen, zoomFor } from './camera.ts';
import type { Stand } from './camera.ts';
import { tagsOf } from './tags.ts';
import { WORLD } from '../places/plot.ts';
import { poseFor } from './motion.ts';
import type { Doing } from './motion.ts';
import { motionOf } from './motions.ts';
import { effectOf, hintFor, levelShown, say } from './facts.ts';
import type { Effect } from './facts.ts';
import { points, pointsLost } from './points.ts';
import { moodAt } from './death.ts';
import type { Death } from './death.ts';
import { shownMoods } from './moods.ts';
import { block, LEFT, moveIcon, place, RIGHT, TOP } from './menu.ts';
import type { CardText } from './menu.ts';
import { act, chip, whereabouts } from './page.ts';
import type { At, Choice, Page, Showing } from './page.ts';
import type { Press, Widget } from './widgets.ts';

// ---------- the fight ----------
const MOVE_ICONS: readonly MoveId[] = ['bite', 'leg', 'body', 'call', 'special', 'guard'];
const planFor = (id: MoveId, { aim, focus }: Choice, { you }: Fight): Plan => {
  const quiet = id === 'guard' || (moveOf(you.creature, id)?.power ?? 0) === 0;
  return { move: id, aim: quiet || you.status.blind > 0 ? 'body' : aim, focus: focus && canFocus(you) && (id !== 'guard' || RULES.focusGuard) };
};

// What the card promises: this blow, at this part, with or without focus, if it lands on an open enemy.
const promise = (fight: Fight, plan: Plan): string => {
  const harm = forecast(fight, plan);
  return harm === 0 ? '' : String(pointsLost(fight.foe.hp, harm));
};

const focused = (you: Fighter, id: MoveId): number => {
  const dream = structuredClone(you);
  concentrate(dream, id);
  return dream.charge[id];
};

// What guarding would do about the blow it is threatening with.
const guarding = ({ foe, intent: { shown }, you }: Fight, strength: number): Effect => {
  if (you.status.rage > 0) return say('raging');
  const coming = moveOf(foe.creature, shown);
  if (coming === null || coming.power === 0) return say('');
  if (coming.breach > 0) return say("can't stop it");
  return say(foe.charge[shown] <= strength ? 'blocks it' : 'halves it');
};

const moveCard = ({ allowed, idle }: { readonly allowed: readonly Action[]; readonly idle: boolean }, fight: Fight, choice: Choice, id: MoveId): CardText => {
  const { you } = fight;
  const move = moveOf(you.creature, id);
  const plan = planFor(id, choice, fight);
  const action = allowed.find((each) => each.do === 'turn' && each.plan.move === id && each.plan.aim === plan.aim && each.plan.focus === plan.focus);
  const charge = you.charge[id];
  const extra = plan.focus ? focused(you, id) - charge : 0; // what focus adds shows on the card before you spend it
  return {
    icon: moveIcon(you.creature, id), title: move?.name ?? id, note: promise(fight, plan), pips: [charge, RULES.full, extra], press: idle ? act(action) : null, dim: action === undefined,
    level: levelShown(you.creature, id), effect: id === 'guard' ? guarding(fight, charge + extra) : effectOf(you.creature, id), hint: hintFor(you.creature, id),
  };
};

const mannerOf = ({ foe, intent: { shown } }: Fight): { readonly doing: Doing; readonly words: string } =>
  (isCalm(foe) ? { doing: { kind: 'waiting' }, words: 'just sitting there' } : { doing: { kind: 'threatening', motion: motionOf(foe.creature, shown) }, words: TELLS[shown] });

// Each part of the enemy can be pressed where it is on the screen. Parts close together get smaller buttons, so none hides another.
type Point = readonly [number, number];
const ROOM = { least: 9, most: 26 };
export const aimBoxes = ({ foe: { x, reach } }: Pick<Stand, 'foe'>, zoom: number, turned: boolean): Readonly<Record<Part, readonly [number, number, number, number]>> => {
  const across = (part: Part): number => (turned ? x - pivot(reach, 1) + reach.spots[part][0] : x - reach.spots[part][0]);
  const at = (part: Part): Point => toScreen([across(part), WORLD.floor - reach.spots[part][1]], zoom);
  const box = (part: Part): readonly [number, number, number, number] => {
    const [cx, cy] = at(part);
    const nearest = Math.min(...PARTS.filter((other) => other !== part).map((other) => Math.max(Math.abs(at(other)[0] - cx), Math.abs(at(other)[1] - cy))));
    const half = Math.max(ROOM.least, Math.min(ROOM.most, nearest / 2));
    const left = Math.min(FIELD.x + FIELD.w - half * 2, Math.max(FIELD.x, cx - half));
    return [Math.round(left), Math.round(Math.max(62, cy - half)), Math.round(half * 2), Math.round(half * 2)];
  };
  return { head: box('head'), body: box('body'), legs: box('legs'), tail: box('tail') };
};

// Where to aim, with what is left of each part; under it, focus and the way out.
const AIMS = { head: 'skull', body: 'ribs', legs: 'shank', tail: 'tail' } as const;
const FLEE = 59;
const controls = ({ you, foe }: Fight, choice: Choice, flee: Press | null, idle: boolean): Widget[] => {
  const blood = perk(you.creature, 'blood focus') > 0;
  const focus: CardText = {
    icon: 'brain', title: 'focus', on: choice.focus && canFocus(you), hint: blood ? 'full charge, paid in blood' : 'two more charge', press: idle && canFocus(you) ? { kind: 'focus' } : null, dim: !canFocus(you),
    ...(blood ? {} : { marks: [you.focus, Math.max(you.focus, RULES.focus + perk(you.creature, 'focus'))] }), label: blood ? 'focus' : `focus ${you.focus}`,
  };
  return [
    ...block([focus], { ...RIGHT, w: RIGHT.w - FLEE - 5 }, 0),
    ...block([{ icon: 'tracks', title: 'flee', hint: 'it gets one free hit', press: idle ? flee : null, dim: flee === null }], { x: RIGHT.x + RIGHT.w - FLEE, w: FLEE }, 0),
    ...place(PARTS.length, RIGHT, TOP).flatMap((box, i) => PARTS.slice(i, i + 1).map((part) => chip(box, { title: part, icon: AIMS[part], on: choice.aim === part, meter: part === 'body' ? foe.hp : foe.parts[part], press: idle ? { kind: 'aim', part } : null, dim: false }))),
  ];
};

// Pointing at the heart on a plate, or at a label under it, says what it is.
const signs = (x: number, fighter: Fighter, threat: MoveId | null): Widget[] => [
  ...(standsOf(fighter.creature, fighter.rank) === 0 ? [] : [{ box: [x + 84, 22, 15, 13], hint: 'last stand: survives one killing blow' } as const]), ...tagsOf(fighter, x, threat),
].map(({ box, hint }) => ({ kind: 'spot', box, label: '', hint, press: null, on: false }));

type Cast = { readonly stand: Stand; readonly doing: Readonly<Record<Side, Doing>>; readonly marks: Readonly<Record<Side, Part | null>>; readonly glint: boolean; readonly dark?: number };
const STILL: ReadonlySet<Doing['kind']> = new Set(['waiting', 'threatening']);
// Killed, you sink into the dark red; the killer is only a black shape.
const NIGHT = { you: { colour: [70, 20, 26], amount: 0.55 }, foe: { colour: [12, 7, 16], amount: 0.96 } } as const;
// Fear shows as a tremble of one pixel, only while it stands waiting, so it is never mistaken for a stance.
const tremble = (fear: number, { doing, calm, tick }: Showing): number => Number(fear > 0 && doing === null && !calm && tick % 4 === 0);
const beastsIn = (fight: Fight, { stand, doing, marks, glint, dark = 0 }: Cast, showing: Showing): Beast[] =>
  (['you', 'foe'] as const).map((side) => {
    const { x, growth } = stand[side];
    const { tick, flash } = showing;
    const { creature, hp, status } = fight[side];
    return {
      x: x + tremble(status.fear, showing), growth, creature, broken: woundsOf(fight[side]), lunge: stand.lunge, flip: side === 'foe', flash: flash === side,
      stage: poseFor(doing[side], hp, tick, side === 'you' ? 3 : 8), mark: marks[side], glint: glint && side === 'foe',
      down: doing[side].kind === 'fallen', moods: dark === 0 && STILL.has(doing[side].kind) ? shownMoods(status, tick) : [], shade: dark > 0 ? { ...NIGHT[side], amount: NIGHT[side].amount * dark } : null,
    };
  });

const seesAim = ({ you, foe }: Fight): boolean => statOf(you.creature, 'senses') >= statOf(foe.creature, 'senses');
const threatOf = ({ foe, intent }: Fight, idle: boolean): MoveId | null => (idle && !isCalm(foe) ? intent.shown : null);
export const fightPage = (game: Game, scene: At<'fight'>, choice: Choice, showing: Showing): Page => {
  const { run, fight } = scene;
  const { you, foe, intent } = fight;
  const { caption } = showing;
  const idle = showing.doing === null;
  const threat = threatOf(fight, idle);
  const manner = mannerOf(fight);
  const stand = standFor(fight);
  const zoom = zoomFor(stand, showing.dots);
  const cast: Cast = {
    stand, doing: showing.doing ?? { you: { kind: 'waiting' }, foe: manner.doing },
    marks: { you: idle && seesAim(fight) ? intent.aim : null, foe: idle ? choice.aim : null }, glint: idle && intent.shown !== intent.move,
  };
  const list = MOVE_ICONS.filter((id) => movesOf(you.creature).includes(id)).map((id) => moveCard({ allowed: options(game), idle }, fight, choice, id));
  const boxes = aimBoxes(stand, zoom, poseFor(manner.doing, 1, 0, 0).turned);
  return {
    ...whereabouts(scene), zoom, beasts: beastsIn(fight, cast, showing),
    alt: `${nameOf(foe.creature.genome)}, ${manner.words}. You have ${points(you.hp)} health, it has ${points(foe.hp)}. ${caption}`,
    widgets: [
      ...block(list, LEFT, 3),
      { kind: 'plate', x: 12, fighter: you, level: levelIn(run), threat: null },
      { kind: 'plate', x: 336, fighter: foe, level: levelIn(run), threat },
      chip([227, 22, 26, 20], { title: '', icon: 'versus', label: '', hint: 'compare stats', on: choice.compare, press: { kind: 'compare' } }),
      ...signs(12, you, null), ...signs(336, foe, threat),
      ...(choice.compare && idle ? [{ kind: 'chart', x: 240, y: 101, creatures: [you.creature, foe.creature] } as const] : []),
      { kind: 'words', x: 240, y: 201, words: caption },
      ...controls(fight, choice, act(options(game).find((action) => action.do === 'flee')), idle),
      ...(idle ? PARTS.map((part): Widget => ({ kind: 'spot', box: boxes[part], label: `aim at its ${part}`, hint: '', press: { kind: 'aim', part }, on: choice.aim === part })) : []),
    ],
  };
};

// ---------- the end ----------
export const deathPage = ({ scene, frame }: Death, showing: Showing): Page => {
  const { fight } = scene;
  const stand = standFor(fight);
  const cast: Cast = { stand, doing: { you: { kind: 'fallen' }, foe: { kind: 'waiting' } }, marks: { you: null, foe: null }, glint: false, dark: moodAt(frame, showing.calm).dark };
  return {
    ...whereabouts(scene), zoom: zoomFor(stand, showing.dots), alt: `your ${nameOf(fight.you.creature.genome)} is dead, killed by a ${nameOf(fight.foe.creature.genome)}`,
    beasts: beastsIn(fight, cast, showing),
    widgets: [{ kind: 'spot', box: [0, 0, 480, 270], label: 'go on', hint: '', press: { kind: 'skip' }, on: false }],
  };
};
