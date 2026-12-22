import type { FightEvent, Side } from '../rules/fight.ts';
import type { Game } from '../rules/game.ts';
import { STATUSES } from '../rules/moves.ts';
import type { Status } from '../rules/moves.ts';
import { INK } from './brush.ts';
import type { Brush } from './brush.ts';

// A status is a few specks around the animal while it stands still, and a burst at the moment it does something.
type Point = readonly [number, number];
export type Around = { readonly head: Point; readonly body: Point; readonly floor: number; readonly facing: number; readonly size: number }; // size: 1 for a dog, more for a giant
type Mote = readonly [x: number, y: number, size: number, colour: 0 | 1];
type Look = { readonly on: 'head' | 'body'; readonly colours: readonly [string, string]; readonly fall: number; readonly motes: (tick: number, drop: number) => Mote[] };

const each = (count: number, make: (i: number) => Mote): Mote[] => Array.from({ length: count }, (_, i) => make(i));
const LOOKS: Readonly<Record<Status, Look>> = {
  // Fat drops from the middle of the body that splash on the ground. A broken part drips from the wound instead.
  bleed: { on: 'body', colours: ['#8e1f3a', '#e2434f'], fall: 1.2, motes: (tick, drop) => each(3, (i) => {
    const t = (tick + i * 5) % 15;
    return t < 11 ? [i * 7 - 9, 8 + (drop - 8) * (t / 11) ** 2, 3, 1] : [i * 7 - 9 + (t - 12) * 2, drop - 1, 2, 0];
  }) },
  poison: { on: 'body', colours: ['#2f9150', '#bdf06a'], fall: -0.8, motes: (tick) => each(4, (i) => {
    const t = (tick + i * 6) % 24;
    return [-10 - i * 8 + Math.sin(t * 0.6 + i) * 3, -6 - t * 2, t > 20 ? 1 : 2 + (i % 2), t % 5 < 2 ? 1 : 0];
  }) },
  stun: { on: 'head', colours: ['#ffd268', '#fff6d8'], fall: 0, motes: (tick) => each(4, (i) => {
    const angle = tick * 0.35 + (i * Math.PI) / 2;
    return [Math.cos(angle) * 19, -36 + Math.sin(angle) * 4, Math.sin(angle) > 0 ? 3 : 2, i % 2 === 0 ? 0 : 1];
  }) },
  // It goes round the head and never over the eyes, where a boss's glint gives a feint away.
  blind: { on: 'head', colours: ['#54407a', '#b9a0dc'], fall: 0, motes: (tick) => each(9, (i) => {
    const angle = i * 0.7 - tick * 0.22;
    return [Math.cos(angle) * (24 + (i % 3) * 3), Math.sin(angle) * (22 + (i % 3) * 2) - 2, 2 + (i % 2), i % 3 === 0 ? 1 : 0];
  }) },
  fear: { on: 'head', colours: ['#4f9fd6', '#d8f2ff'], fall: 0.4, motes: (tick) => each(3, (i) => {
    const t = (tick + i * 4) % 12;
    return [-14 - t * 1.6 - i * 2, -20 - i * 5 + (t * t) / 9, 2, t < 5 ? 1 : 0];
  }) },
  rage: { on: 'head', colours: ['#c22f2a', '#ff8a5a'], fall: -1.2, motes: (tick) => each(5, (i) => {
    const t = (tick + i * 3) % 15;
    return [-12 - i * 3 - t * 0.7 + Math.sin(t + i) * 2, -30 - t * 1.6, t < 9 ? 3 : 2, t < 5 ? 1 : 0];
  }) },
};
export const anchorOf = (status: Status): 'head' | 'body' => LOOKS[status].on;
export const motesOf = (status: Status, tick: number, drop = 40): Mote[] => LOOKS[status].motes(tick, drop);

// Two at once can share the space; three or more take turns.
const TURN = 18;
export const shownMoods = (status: Readonly<Record<Status, number>>, tick: number): Status[] => {
  const active = STATUSES.filter((name) => status[name] > 0);
  return active.length < 3 ? active : active.filter((_, i) => i === Math.floor(tick / TURN) % active.length);
};

export const paintMood = (brush: Brush, status: Status, { head, body, floor, facing, size }: Around, tick: number): void => {
  const { on, colours } = LOOKS[status];
  const [x, y] = on === 'head' ? head : body;
  for (const [mx, my, wide, colour] of motesOf(status, tick, (floor - y) / size)) {
    const [left, top, side] = [Math.round(x + mx * size * facing - wide / 2), Math.round(y + my * size - wide / 2), wide + 1];
    brush.rect(left - 1, top - 1, side + 2, side + 2, INK); // edged, so they show up on any animal and any backdrop
    brush.rect(left, top, side, side, colours[colour]);
  }
};

export const BURST = 10;
export const paintBurst = (brush: Brush, status: Status, x: number, y: number, life: number): void => {
  const { colours, fall } = LOOKS[status];
  const age = BURST - life;
  for (let i = 0; i < 16; i++) {
    const [angle, speed] = [i * 2.4, 2.2 + (i % 4) * 0.8];
    const size = Math.max(1, 4 - Math.floor(age / 3));
    brush.rect(x + Math.cos(angle) * (8 + speed * age), y + Math.sin(angle) * (8 + speed * age * 0.7) + (fall * age * age) / 4, size, size, colours[i % 2 === 0 ? 0 : 1]);
  }
};

// ---------- when it bursts ----------
export type Burst = { readonly on: Side; readonly status: Status };
const fromMove = ({ by, result, damage, after }: Extract<FightEvent, { kind: 'move' }>): Burst[] => {
  const { status } = after[by];
  if (result === 'stunned') return [{ on: by, status: 'stun' }];
  if (result === 'dodged' && status.blind > 0) return [{ on: by, status: 'blind' }];
  return damage > 0 && status.rage > 0 ? [{ on: by, status: 'rage' }] : [];
};
export const burstsFor = (event: FightEvent): Burst[] => {
  if (event.kind === 'move') return fromMove(event);
  if (event.kind === 'status') return [{ on: event.on, status: event.status }];
  return event.kind === 'harm' && event.from !== 'thorns' ? [{ on: event.on, status: event.from }] : [];
};
// The end of a turn starts when bleeding or poison takes its share, or else after the last event.
export const partsOf = (events: readonly FightEvent[]): { readonly blows: readonly FightEvent[]; readonly end: readonly FightEvent[] } => {
  const blow = events.findLastIndex(({ kind }) => kind === 'move');
  const drain = events.findIndex((event, i) => i > blow && event.kind === 'harm' && event.from !== 'thorns');
  return drain < 0 ? { blows: events, end: [] } : { blows: events.slice(0, drain), end: events.slice(drain) };
};
// Fear takes charge away at that end, without an event of its own, so look at the last thing before it.
export const fearAfter = ({ events, scene }: Game): Burst[] => {
  const last = partsOf(events).blows.at(-1);
  if (last === undefined || scene.at !== 'fight' || events.at(-1)?.kind === 'left') return [];
  return (['you', 'foe'] as const).filter((side) => last.after[side].status.fear > 0).map((on) => ({ on, status: 'fear' }));
};
