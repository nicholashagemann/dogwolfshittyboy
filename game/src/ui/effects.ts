import type { Brush } from './brush.ts';
import { FIELD, toScreen } from './camera.ts';
import type { Pen } from './pen.ts';
import { INK, TINTS } from './brush.ts';
import type { Gesture } from './motions.ts';
import { paintBurst } from './moods.ts';
import type { Side } from '../rules/fight.ts';
import type { Tone } from './letters.ts';
import type { Status } from '../rules/moves.ts';

type Spot = { readonly x: number; readonly y: number; readonly d: number }; // where, and which way it faces
type Words = { readonly on: Side; readonly words: string; readonly x: number; readonly y: number; readonly life: number }; // on: whose it is
export type Effect =
  | (Spot & { readonly kind: Gesture | 'spark' | 'dust'; readonly life: number })
  | { readonly kind: 'mood'; readonly status: Status; readonly x: number; readonly y: number; readonly life: number }
  | (Words & { readonly kind: 'number' })
  | (Words & { readonly kind: 'said'; readonly tone: Tone; readonly span: readonly [from: number, to: number] }); // this one is placed on the screen, not in the world
export const LIFE: Readonly<Record<Gesture, number>> = { bite: 6, claw: 7, slam: 8, howl: 11, guard: 10 };
const FANGS = [[-15, 15, 5], [-7, 6, 3], [-1, 6, 3], [5, 6, 3], [13, 15, 5]] as const;

// Two rows of curved fangs snap shut, long canines at the ends.
const bite = (brush: Brush, { x, y }: Spot, life: number): void => {
  const open = Math.max(0, life - 3) * 6;
  for (const [u, length, width] of FANGS)
    for (let q = 0; q < length; q++) {
      const w = Math.max(1, Math.round(width * (1 - q / length)));
      const curve = Math.round(((q * q) / length) * 0.25) * (u < 0 ? 1 : -1);
      for (const side of [-1, 1]) {
        const [left, top] = [x + u * (side < 0 ? 1 : 0.8) + curve - w / 2, y + side * (13 + open - q)];
        brush.rect(left - 1, top, w + 2, 1, INK);
        brush.rect(left, top, w, 1, q < 2 ? '#e8cfae' : '#fffbee');
      }
    }
};

const claw = (brush: Brush, { x, y, d }: Spot, life: number): void => {
  for (let slash = 0; slash < 3; slash++)
    for (let i = 0; i < 34; i++) {
      const t = i / 34;
      if (t > (7 - life) / 3.2 || t < (3.4 - life) / 4) continue;
      const w = Math.floor(1 + Math.sin(t * Math.PI) * 3);
      brush.rect(x + (slash * 11 - 20 + t * 24) * d, y - 24 + t * 46, w, 2, w > 2 ? '#fff1ea' : TINTS.leg[2]);
    }
};

const slam = (brush: Brush, { x, y }: Spot, life: number): void => {
  for (let ray = 0; ray < 12; ray++) {
    const angle = (ray / 12) * Math.PI * 2 + 0.2;
    const length = ((ray % 2 === 1 ? 7 : 13) * life) / 8;
    for (let q = 0; q < length; q++) {
      const [r, size] = [8 + (8 - life) * 4 + q, q < length / 2 ? 2 : 1];
      brush.rect(x + Math.cos(angle) * r, y + Math.sin(angle) * r * 0.9, size, size, ray % 2 === 1 ? TINTS.body[1] : '#fff7cf');
    }
  }
};

const howl = (brush: Brush, { x, y, d }: Spot, life: number): void => {
  for (const delay of [0, 2, 4]) {
    const r = (12 - life - delay) * 11;
    for (let i = 0; i < r * 1.5; i++) {
      const u = i / (r * 1.5) - 0.5;
      const thick = Math.abs(u) < 0.3;
      brush.rect(x + Math.cos(u * 1.5) * r * d, y + Math.sin(u * 1.5) * r, thick ? 2 : 1, 1, TINTS.call[thick ? 2 : 1]);
    }
  }
};

const guard = (brush: Brush, { x, y, d }: Spot, life: number): void => {
  for (let i = 0; i < 80; i++) {
    const angle = (i / 80 - 0.5) * 2.7;
    brush.rect(x + Math.cos(angle) * 44 * d, y + Math.sin(angle) * 52, 3, 2, (i + life * 5) % 26 < 7 ? '#f0ffff' : TINTS.guard[2]);
    if (i % 3 === 0) brush.rect(x + Math.cos(angle) * 39 * d, y + Math.sin(angle) * 47, 1, 1, TINTS.guard[1]);
  }
};

const spark = (brush: Brush, { x, y }: Spot, life: number): void => {
  for (let i = 0; i < 18; i++) {
    const [angle, speed] = [i * 2.4, 2 + ((i * 7) % 5)];
    const age = 9 - life;
    brush.rect(x + Math.cos(angle) * speed * age, y + Math.sin(angle) * speed * age + age * age * 0.25, 1 + (i % 2), 1 + (i % 2), i % 2 === 1 ? '#fff1ea' : '#ffb45a');
  }
};

// Kicked up when an animal hits the ground. It waits until the fall is over.
export const DUST = 9;
const dust = (brush: Brush, { x, y }: Spot, life: number): void => {
  if (life > DUST) return;
  const age = DUST - life;
  for (let i = 0; i < 14; i++) {
    const side = i % 2 === 0 ? 1 : -1;
    const size = Math.max(1, 5 - Math.floor(age / 2) - (i % 3));
    brush.rect(x + side * (14 + (i >> 1) * 5 + age * (2 + (i % 3))), y - age * (0.6 + (i % 4) * 0.4), size, size, i % 3 === 0 ? '#e8dcc4' : '#b9a68c');
  }
};

const PAINTERS = { bite, claw, slam, howl, guard, spark, dust } as const;

export const paintEffect = (brush: Brush, effect: Effect): void => {
  if ('words' in effect) return; // letters belong to the sharp layer on top
  if (effect.kind === 'mood') paintBurst(brush, effect.status, effect.x, effect.y, effect.life);
  else PAINTERS[effect.kind](brush, effect, effect.life);
};
// Letters: how long there is to read them, and one colour for each kind of news.
export const SAID = 24; // two seconds
export const STAND = 26;
export const TONES: Readonly<Record<Tone, string>> = {
  up: '#a5ecb4', down: '#ff9a8c', status: '#dcb3ff', guard: '#a5e3f0', dodge: '#ffffff', part: '#ffb056', focus: '#ffe98a', charge: '#ff9fd6', over: '#cbc3d8', stand: '#ffd35c',
};
const paintSaid = (pen: Pen, { words, tone, x, y, life, span: [from, to] }: Extract<Effect, { kind: 'said' }>): void => {
  const grown = tone === 'stand' ? 2.3 + Math.max(0, 3 - (STAND - life)) * 0.5 : 1.25; // a Last Stand lands big, and settles
  const room = to - from - 6;
  const half = Math.min(room, pen.width(words, { size: grown, face: 'bold' })) / 2 + 3;
  pen.text(words, Math.max(from + half, Math.min(to - half, x)), y, TONES[tone], { size: grown, align: 'middle', edge: INK, face: 'bold', room });
};
export const paintLetters = (pen: Pen, effect: Effect, zoom: number): void => {
  if (effect.kind === 'said') paintSaid(pen, effect);
  if (effect.kind !== 'number') return;
  const [x, y] = toScreen([effect.x, effect.y], zoom);
  const half = pen.width(effect.words, { size: 1.8, face: 'bold' }) / 2 + 4;
  pen.text(effect.words, Math.max(FIELD.x + half, Math.min(FIELD.x + FIELD.w - half, x)), y - Math.min(4, 13 - effect.life) * 3, '#fff6d8', { size: 1.8, align: 'middle', edge: INK, face: 'bold' });
};
