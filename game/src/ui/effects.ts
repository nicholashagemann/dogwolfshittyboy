import type { Brush } from './brush.ts';
import { FIELD, toScreen } from './camera.ts';
import type { Pen } from './pen.ts';
import { INK, TINTS } from './brush.ts';
import type { Gesture } from './motions.ts';
import { paintBurst } from './moods.ts';
import { MOODS } from './pill.ts';
import type { Side } from '../rules/fight.ts';
import type { Tone } from './letters.ts';
import type { Status } from '../rules/moves.ts';

type Spot = { readonly x: number; readonly y: number; readonly d: number; readonly size?: number }; // where, and which way it faces
type Words = { readonly on: Side; readonly words: string; readonly x: number; readonly y: number; readonly life: number }; // on: whose it is
export type Mark = Exclude<Gesture, 'bite'>; // a bite needs no mark: the mouth is there
export type Effect =
  | (Spot & { readonly kind: Mark | 'spark' | 'dust' | 'whiff' | 'crack'; readonly life: number })
  | { readonly kind: 'mood'; readonly status: Status; readonly x: number; readonly y: number; readonly life: number }
  | (Words & { readonly kind: 'number' })
  | (Words & { readonly kind: 'said'; readonly wide?: boolean; readonly tone: Tone; readonly span: readonly [from: number, to: number] }); // this one is placed on the screen, not in the world
export const LIFE: Readonly<Record<Mark | 'whiff' | 'crack', number>> = { crack: 18, whiff: 5, claw: 7, slam: 8, howl: 11, guard: 10 };
type Rects = Pick<Brush, 'rect'>;

const claw = (brush: Rects, { x, y, d }: Spot, life: number): void => {
  for (let slash = 0; slash < 3; slash++)
    for (let i = 0; i < 34; i++) {
      const t = i / 34;
      if (t > (8.6 - life) / 3 || t < (3.4 - life) / 4) continue; // half of it is there the moment it lands
      const w = Math.floor(1 + Math.sin(t * Math.PI) * 3);
      brush.rect(x + (slash * 11 - 20 + t * 24) * d, y - 24 + t * 46, w, 2, w > 2 ? '#fff1ea' : TINTS.leg[2]);
    }
};

const slam = (brush: Rects, { x, y }: Spot, life: number): void => {
  for (let ray = 0; ray < 12; ray++) {
    const angle = (ray / 12) * Math.PI * 2 + 0.2;
    const length = ((ray % 2 === 1 ? 7 : 13) * life) / 8;
    for (let q = 0; q < length; q++) {
      const [r, size] = [8 + (8 - life) * 4 + q, q < length / 2 ? 2 : 1];
      brush.rect(x + Math.cos(angle) * r, y + Math.sin(angle) * r * 0.9, size, size, ray % 2 === 1 ? TINTS.body[1] : '#fff7cf');
    }
  }
};

const howl = (brush: Rects, { x, y, d }: Spot, life: number): void => {
  for (const delay of [0, 2, 4]) {
    const r = (12 - life - delay) * 11;
    for (let i = 0; i < r * 1.5; i++) {
      const u = i / (r * 1.5) - 0.5;
      const thick = Math.abs(u) < 0.3;
      brush.rect(x + Math.cos(u * 1.5) * r * d, y + Math.sin(u * 1.5) * r, thick ? 2 : 1, 1, TINTS.call[thick ? 2 : 1]);
    }
  }
};

const guard = (brush: Rects, { x, y, d }: Spot, life: number): void => {
  for (let i = 0; i < 80; i++) {
    const angle = (i / 80 - 0.5) * 2.7;
    brush.rect(x + Math.cos(angle) * 44 * d, y + Math.sin(angle) * 52, 3, 2, (i + life * 5) % 26 < 7 ? '#f0ffff' : TINTS.guard[2]);
    if (i % 3 === 0) brush.rect(x + Math.cos(angle) * 39 * d, y + Math.sin(angle) * 47, 1, 1, TINTS.guard[1]);
  }
};

const spark = (brush: Rects, { x, y }: Spot, life: number): void => {
  for (let i = 0; i < 18; i++) {
    const [angle, speed] = [i * 2.4, 2 + ((i * 7) % 5)];
    const age = 9 - life;
    brush.rect(x + Math.cos(angle) * speed * age, y + Math.sin(angle) * speed * age + age * age * 0.25, 1 + (i % 2), 1 + (i % 2), i % 2 === 1 ? '#fff1ea' : '#ffb45a');
  }
};

// Kicked up when an animal hits the ground. It waits until the fall is over.
export const DUST = 9;
const dust = (brush: Rects, { x, y }: Spot, life: number): void => {
  if (life > DUST) return;
  const age = DUST - life;
  for (let i = 0; i < 14; i++) {
    const side = i % 2 === 0 ? 1 : -1;
    const size = Math.max(1, 5 - Math.floor(age / 2) - (i % 3));
    brush.rect(x + side * (14 + (i >> 1) * 5 + age * (2 + (i % 3))), y - age * (0.6 + (i % 4) * 0.4), size, size, i % 3 === 0 ? '#e8dcc4' : '#b9a68c');
  }
};

// Cut air: three thin streaks where the blow should have landed.
const whiff = (brush: Rects, { x, y, d }: Spot, life: number): void => {
  for (const [row, long] of [[-13, 20], [0, 30], [12, 22]] as const) brush.rect(x + (d > 0 ? 0 : -1) * long * (life / 5) + (5 - life) * 7 * d, y + row, long * (life / 5), life > 3 ? 2 : 1, row === 0 ? '#ffffff' : '#d9e2ea');
};
// The same mark, drawn larger around its own middle.
const larger = (brush: Rects, { x, y, size = 1 }: Spot): Rects => (size === 1 ? brush : { rect: (left, top, w, h, colour) => { brush.rect(x + (left - x) * size, y + (top - y) * size, Math.ceil(w * size), Math.ceil(h * size), colour); } });

// The ground splits: jagged lines run away from the blow, and close again.
const crack = (brush: Rects, { x, y, size = 1 }: Spot, life: number): void => {
  const age = LIFE.crack - life;
  for (const [way, slope, long] of [[1, 0.1, 62], [-1, 0.16, 50], [1, 0.42, 34], [-1, 0.5, 30], [1, -0.06, 40]] as const) {
    const [from, to] = [Math.max(0, age - 9) * 7, Math.min(long * size, 8 + age * 16)];
    for (let q = from; q < to; q += 2) {
      const [jag, wide] = [[0, 2, 3, 1, -2, -3, -1][Math.floor(q / 4) % 7] ?? 0, q < to * 0.45 ? 3 : 2];
      brush.rect(x + way * q, y + 2 + q * slope + jag, 2, wide, '#1f2c4a');
      brush.rect(x + way * q, y + 2 + q * slope + jag + wide, 2, 1, '#e6f6ff');
    }
  }
};

const PAINTERS = { crack, whiff, claw, slam, howl, guard, spark, dust } as const;

export const paintEffect = (brush: Brush, effect: Effect): void => {
  if ('words' in effect) return; // letters belong to the sharp layer on top
  if (effect.kind === 'mood') paintBurst(brush, effect.status, effect.x, effect.y, effect.life);
  else PAINTERS[effect.kind](effect.kind === 'crack' ? brush : larger(brush, effect), effect, effect.life);
};
// Letters: how long there is to read them, and one colour for each kind of news.
export const SAID = 24; // two seconds
export const INSIDE = 9; // how far they stay from the edge of the picture
export const STAND = 26;
export const TONES: Readonly<Record<Tone, string>> = {
  up: '#a5ecb4', down: '#ff9a8c', status: '#dcb3ff', guard: '#a5e3f0', dodge: '#ffffff', part: '#ffb056', focus: '#ffe98a', charge: '#ff9fd6', over: '#cbc3d8', stand: '#ffd35c', bleed: MOODS.bleed,
};
const paintSaid = (pen: Pen, { words, tone, x, y, life, span: [from, to] }: Extract<Effect, { kind: 'said' }>): void => {
  const grown = tone === 'stand' ? 2.3 + Math.max(0, 3 - (STAND - life)) * 0.5 : 1.25; // a Last Stand lands big, and settles
  const room = to - from - 6;
  const half = Math.min(room, pen.width(words, { size: grown })) / 2 + 3;
  pen.text(words, Math.max(from + half, Math.min(to - half, x)), y, TONES[tone], { size: grown, align: 'middle', edge: INK, room });
};
export const paintLetters = (pen: Pen, effect: Effect, zoom: number): void => {
  if (effect.kind === 'said') paintSaid(pen, effect);
  if (effect.kind !== 'number') return;
  const [x, y] = toScreen([effect.x, effect.y], zoom);
  const half = pen.width(effect.words, { size: 1.8 }) / 2 + 4;
  pen.text(effect.words, Math.max(FIELD.x + INSIDE + half, Math.min(FIELD.x + FIELD.w - INSIDE - half, x)), y - Math.min(4, 13 - effect.life) * 3, '#fff6d8', { size: 1.8, align: 'middle', edge: INK });
};
