import type { Fight, FightEvent, Side } from '../rules/fight.ts';
import type { Game } from '../rules/game.ts';
import { livesOf } from '../rules/lives.ts';
import type { Part } from '../rules/moves.ts';
import { WORLD } from '../places/plot.ts';
import { standFor } from './camera.ts';
import type { Standing } from './camera.ts';
import { DUST, LIFE } from './effects.ts';
import type { Effect } from './effects.ts';
import { livesLeft } from './lives.ts';
import type { Doing } from './motion.ts';
import { lengthOf, motion, motionOf } from './motions.ts';
import type { MotionName } from './motions.ts';
import { anchorOf, BURST, burstsFor, fearAfter } from './moods.ts';
import type { Burst } from './moods.ts';
import type { Showing } from './page.ts';
import { pointsLost } from './points.ts';

// Playing back a turn. `game` is what the screen shows: it catches up with each event as that event lands.
export type Playback = { readonly game: Game; readonly events: readonly FightEvent[]; readonly t: number; readonly focused?: boolean; readonly shed?: Side | null }; // focused: you spent focus on this turn, which shows when it begins
export type Frame = { readonly playback: Playback | null; readonly landed: FightEvent | null };

const NOTE = 9; // frames spent on anything that is not an attack
const PAUSE = 5;
const LAST_PAUSE = 14; // long enough to see it fall
const FALL = 3; // frames between the last blow and lying flat
const STANDING = { length: 18, hit: 1 }; // time to read it
const LEAVING = { length: 16, hit: 1 };
const DROP = 11; // frames for antlers to fall and settle
const RUSE = { length: 30, hit: 13 }; // it lies still for a second, then it is up and away
type Moved = Extract<FightEvent, { kind: 'move' }>;
const motionIn = ({ after, by, id }: Moved): MotionName => motionOf(after[by].creature, id);
const beats = (event: FightEvent): { length: number; hit: number } => {
  if (event.kind === 'left') return LEAVING;
  if (event.kind === 'ruse' || event.kind === 'life') return RUSE;
  if (event.kind === 'last') return STANDING;
  return event.kind === 'move' && event.result !== 'stunned' && event.result !== 'broken' ? { length: lengthOf(motionIn(event)), hit: motion(motionIn(event)).hit } : { length: NOTE, hit: 1 };
};

export const fightIn = ({ scene }: Game): Fight | null => (scene.at === 'fight' ? scene.fight : null);
const SIDES = ['you', 'foe'] as const;
const isDown = ({ after }: FightEvent, side: Side): boolean => after[side].hp <= 0;
const showAfter = (game: Game, { after }: FightEvent): Game => (game.scene.at === 'fight' ? { ...game, scene: { ...game.scene, fight: after } } : game);

const shedBy = ({ after }: FightEvent, was: Fight | null): Side | null => SIDES.find((side) => after[side].shed && was?.[side].shed === false) ?? null;
const dropEnds = (shed: Side | null, hit: number): number => (shed === null ? 0 : hit + DROP);
export const advance = (playback: Playback): Frame => {
  const { game, events, t } = playback;
  const [event, ...rest] = events;
  if (event === undefined) return { playback: null, landed: null };
  const { length, hit } = beats(event);
  const landed = t + 1 === hit ? event : null;
  const shown = landed === null ? game : showAfter(game, landed);
  const fell = SIDES.some((side) => isDown(event, side));
  const shed = landed === null ? playback.shed ?? null : shedBy(landed, fightIn(game));
  const done = t + 1 >= Math.max(length + (fell ? LAST_PAUSE : PAUSE), dropEnds(shed, hit));
  if (done && rest.length === 0) return { landed, playback: null }; // one more frame with nothing to play would stand the dead up again
  return { landed, playback: done ? { game: shown, events: rest, t: 0 } : { game: shown, events, t: t + 1, shed } };
};

const other = (side: Side): Side => (side === 'you' ? 'foe' : 'you');
const captionFor = (event: FightEvent): string => {
  switch (event.kind) {
    case 'move': return { hit: event.move.name, guarded: 'guarded', dodged: 'dodged', done: event.move.name, broken: 'too hurt to strike', stunned: 'stunned' }[event.result];
    case 'status': return event.status;
    case 'harm': return event.from;
    case 'last': return 'last stand';
    case 'ruse': return 'played dead';
    case 'life': return livesLeft(livesOf(event.after.you));
    case 'left': return event.friend ? 'a new friend' : 'it ran away';
  }
};

const WAITING: Doing = { kind: 'waiting' };
const HURT: Doing = { kind: 'hurt' };
const FALLEN: Doing = { kind: 'fallen' };
const pair = (side: Side, one: Doing, two: Doing): Record<Side, Doing> => (side === 'you' ? { you: one, foe: two } : { you: two, foe: one });

type Pair = { readonly doing: Record<Side, Doing> };
const showMove = (event: Moved, t: number): Pick<Showing, 'flash'> & Pair => {
  const { hit, length } = beats(event);
  const hurts = event.damage > 0 && t >= hit && t < hit + 5;
  const acting: Doing = length > NOTE && t < length ? { kind: 'acting', motion: motionIn(event), t } : WAITING;
  return { flash: hurts && t === hit ? other(event.by) : null, doing: pair(event.by, acting, hurts ? HURT : WAITING) };
};

type Shown = Pick<Showing, 'tick' | 'doing' | 'flash' | 'caption' | 'shed'>;
const showEvent = (event: FightEvent, t: number, tick: number): Shown & Pair => {
  const caption = captionFor(event);
  if (event.kind === 'move') return { tick, caption, ...showMove(event, t) };
  if (event.kind === 'left') return { tick, caption, flash: null, doing: { you: WAITING, foe: { kind: 'leaving', t } } };
  if (event.kind === 'ruse' || event.kind === 'life') {
    const lying = t < RUSE.hit; // and nothing gives it away yet
    return { tick, caption: lying ? '' : caption, flash: null, doing: pair(event.on, lying ? FALLEN : { kind: 'leaving', t: t - RUSE.hit, turned: true }, WAITING) };
  }
  return { tick, caption, flash: null, doing: pair(event.on, event.kind === 'harm' && t < 5 ? HURT : WAITING, WAITING) };
};
export const show = ({ events: [event], t, shed = null }: Playback, tick: number): Shown => {
  if (event === undefined) return { tick, doing: pair('you', WAITING, WAITING), flash: null, caption: '' };
  const shown = showEvent(event, t, tick);
  const lies = (side: Side): Doing => (isDown(event, side) && t >= beats(event).hit + FALL ? FALLEN : shown.doing[side]);
  return { ...shown, doing: { you: lies('you'), foe: lies('foe') }, shed: shed === null ? {} : { [shed]: Math.min(1, (t + 1 - beats(event).hit) / DROP) } };
};

// Where a part of someone is in the world. The parts of a giant that are off the screen are hit at its edge.
export const spotOn = ({ x, reach: { spots }, growth }: Standing, d: number, part: Part): { readonly x: number; readonly y: number } => {
  const [along, up] = spots[part];
  return { x: Math.min(WORLD.middle + 175, Math.max(WORLD.middle - 165, x + along * growth * d)), y: WORLD.floor - Math.min(140, up * growth) };
};
const FACING: Readonly<Record<Side, number>> = { you: 1, foe: -1 };
const blowEffects = (event: FightEvent, before: Fight): Effect[] => {
  if (event.kind !== 'move' || event.result === 'stunned' || event.result === 'broken') return [];
  const { gesture: kind } = motion(motionIn(event));
  const stand = standFor(event.after);
  const [me, them, d] = [stand[event.by], stand[other(event.by)], FACING[event.by]];
  const life = LIFE[kind];
  const [chest, head] = [spotOn(me, d, 'body'), spotOn(me, d, 'head')];
  if (kind === 'guard') return [{ kind, x: chest.x + 26 * d, y: chest.y, d, life }];
  if (kind === 'howl') return [{ kind, x: head.x + 12 * d, y: head.y, d, life }];
  if (event.result === 'dodged') return [];
  const spot = { ...spotOn(them, -d, event.aim), d };
  const front = spotOn(them, -d, 'body');
  const shield: Effect[] = event.result === 'guarded' ? [{ kind: 'guard', x: front.x - 26 * d, y: front.y, d: -d, life: 7 }] : [];
  return [...shield, { ...spot, kind, life }, { ...spot, kind: 'spark', life: 9 }, ...(event.result === 'guarded' ? [] : [{ kind: 'number' as const, on: other(event.by), x: spot.x, y: Math.max(WORLD.floor - 150, spot.y - 30), life: 13, words: String(pointsLost(before[other(event.by)].hp, event.damage)) }])];
};

// Statuses burst when they do something, and whoever falls raises the dust.
const burstOn = (after: Fight, { on, status }: Burst): Effect => ({ kind: 'mood', status, life: BURST, ...spotOn(standFor(after)[on], FACING[on], anchorOf(status)) });
export const effectsOf = (event: FightEvent, before: Fight): Effect[] => [
  ...blowEffects(event, before), ...burstsFor(event).map((burst) => burstOn(event.after, burst)),
  ...SIDES.filter((side) => isDown(event, side)).map((side): Effect => ({ kind: 'dust', x: spotOn(standFor(event.after)[side], FACING[side], 'body').x, y: WORLD.floor, d: 1, life: DUST + FALL })),
];
export const lastEffects = (game: Game): Effect[] => {
  const { scene } = game;
  return scene.at === 'fight' ? fearAfter(game).map((burst) => burstOn(scene.fight, burst)) : [];
};
