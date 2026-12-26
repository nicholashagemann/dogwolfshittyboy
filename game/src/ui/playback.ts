import type { Fight, FightEvent, Side } from '../rules/fight.ts';
import type { Action, Game } from '../rules/game.ts';
import { livesOf } from '../rules/lives.ts';
import { WORLD } from '../places/plot.ts';
import { standFor } from './camera.ts';
import { geneOf } from '../art/animal.ts';
import { DUST } from './effects.ts';
import type { Effect } from './effects.ts';
import { blowEffects, FACING, motionIn, spotOn, strikeOf } from './blow.ts';
import { frameAt, shakeOf, timingOf } from './impact.ts';
import type { Moved } from './impact.ts';
import { livesLeft } from './lives.ts';
import type { Doing } from './motion.ts';
import { lengthOf, motion } from './motions.ts';
import type { MotionName } from './motions.ts';
import { anchorOf, BURST, burstsFor, fearAfter } from './moods.ts';
import type { Burst } from './moods.ts';
import type { Choice, Showing } from './page.ts';
import { answerAt, FLINCH } from './reaction.ts';

// Playing back a turn. `game` is what the screen shows: it catches up with each event as that event lands.
export type Playback = { readonly game: Game; readonly events: readonly FightEvent[]; readonly t: number; readonly focused?: boolean; readonly refused?: boolean; readonly shed?: Side | null }; // focused: you spent focus on this turn, refused: you tried to on a guard. Both show when it begins
export type Frame = { readonly playback: Playback | null; readonly landed: FightEvent | null; readonly shake: number }; // shake: how hard what landed shakes the screen

// What a step of the game leaves to be played, if anything happened in it.
export const playbackOf = (before: Game, after: Game, action: Action, { focus }: Pick<Choice, 'focus'>): Playback | null => {
  const plan = action.do === 'turn' ? action.plan : null;
  return after.events.length === 0 ? null : { game: before, events: after.events, t: 0, focused: plan?.focus === true, refused: focus && plan?.move === 'guard' };
};

const NOTE = 9; // frames spent on anything that is not an attack
const PAUSE = 5;
const LAST_PAUSE = 14; // long enough to see it fall
const FALL = 3; // frames between the last blow and lying flat
const STANDING = { length: 18, hit: 1 }; // time to read it
const LEAVING = { length: 16, hit: 1 };
const DROP = 11; // frames for antlers to fall and settle
const RUSE = { length: 30, hit: 13 }; // it lies still for a second, then it is up and away
const beats = (event: FightEvent): { length: number; hit: number } => {
  if (event.kind === 'left') return LEAVING;
  if (event.kind === 'ruse' || event.kind === 'life') return RUSE;
  if (event.kind === 'last') return STANDING;
  if (event.kind !== 'move' || event.result === 'stunned' || event.result === 'broken') return { length: NOTE, hit: 1 };
  const name = motionIn(event);
  const { wind, hold } = timingOf(event, name);
  return { length: lengthOf(name) + wind + hold, hit: motion(name).hit + wind };
};

export const fightIn = ({ scene }: Game): Fight | null => (scene.at === 'fight' ? scene.fight : null);
const SIDES = ['you', 'foe'] as const;
const other = (side: Side): Side => (side === 'you' ? 'foe' : 'you');
const isDown = ({ after }: FightEvent, side: Side): boolean => after[side].hp <= 0;
const showAfter = (game: Game, { after }: FightEvent): Game => (game.scene.at === 'fight' ? { ...game, scene: { ...game.scene, fight: after } } : game);

// A blow that also hurts a second part hits that one first, in its own moment, and shows nothing else yet.
const partFirst = (game: Game, event: FightEvent, frame: number): Game => {
  const was = fightIn(game);
  if (was === null || event.kind !== 'move' || event.result !== 'hit' || event.move.splash === undefined || motion(motionIn(event)).first !== frame) return game;
  const them = other(event.by);
  return showAfter(game, { ...event, after: { ...was, [them]: { ...was[them], parts: { ...was[them].parts, [event.move.splash]: event.after[them].parts[event.move.splash] } } } });
};
const shedBy = ({ after }: FightEvent, was: Fight | null): Side | null => SIDES.find((side) => after[side].shed && was?.[side].shed === false) ?? null;
const dropEnds = (shed: Side | null, hit: number): number => (shed === null ? 0 : hit + DROP);
const shakenBy = (landed: FightEvent | null): number => (landed?.kind === 'move' ? shakeOf(landed) : 0);
export const advance = (playback: Playback): Frame => {
  const { game, events, t } = playback;
  const [event, ...rest] = events;
  if (event === undefined) return { playback: null, landed: null, shake: 0 };
  const { length, hit } = beats(event);
  const landed = t + 1 === hit ? event : null;
  const shake = shakenBy(landed);
  const shown = landed === null ? partFirst(game, event, t + 1) : showAfter(game, landed);
  const fell = SIDES.some((side) => isDown(event, side));
  const shed = landed === null ? playback.shed ?? null : shedBy(landed, fightIn(game));
  const done = t + 1 >= Math.max(length + (fell ? LAST_PAUSE : PAUSE), dropEnds(shed, hit));
  if (done && rest.length === 0) return { landed, shake, playback: null }; // one more frame with nothing to play would stand the dead up again
  return { landed, shake, playback: done ? { game: shown, events: rest, t: 0 } : { game: shown, events, t: t + 1, shed } };
};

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
const HURT: Doing = { kind: 'hurt', keys: FLINCH, t: 0 };
const FALLEN: Doing = { kind: 'fallen' };
const pair = (side: Side, one: Doing, two: Doing): Record<Side, Doing> => (side === 'you' ? { you: one, foe: two } : { you: two, foe: one });

// A signature move that lands has the enemy in its grip.
const takenBy = ({ result }: Moved, acting: Doing): Doing | null =>
  (acting.kind === 'acting' && result === 'hit' && motion(acting.motion).them !== undefined ? { ...acting, kind: 'taking' } : null);

type Pair = { readonly doing: Record<Side, Doing> };
const answerTo = (event: Moved, name: MotionName, t: number): Doing =>
  (event.result === 'stunned' || event.result === 'broken' ? WAITING : answerAt(event, name, geneOf(event.after[other(event.by)].creature), t) ?? WAITING);
const showMove = (event: Moved, t: number): Pick<Showing, 'flash'> & Pair => {
  const { hit, length } = beats(event);
  const name = motionIn(event);
  const acting: Doing = length > NOTE && t < length ? { kind: 'acting', motion: name, t: frameAt(timingOf(event, name), name, t), blow: strikeOf(event, name, t) } : WAITING;
  return { flash: event.damage > 0 && t === hit ? other(event.by) : null, doing: pair(event.by, acting, takenBy(event, acting) ?? answerTo(event, name, t)) };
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
