import { achievement } from '../rules/achievements.ts';
import type { AchievementId } from '../rules/achievements.ts';
import { LINES, starOf } from './award.ts';
import { CREAM, GOLD, INK } from './brush.ts';
import { pictureOf } from './dots.ts';
import { originOf } from './home.ts';
import { linesIn } from './pen.ts';
import type { Pen } from './pen.ts';
import type { Box } from './pill.ts';
import { layFace, layLand } from './seated.ts';
import type { Widget } from './widgets.ts';

// Earned just now: a cup drops in at the bottom of the screen, opens into a bar with the animal's face, stays long enough to read, and sinks away. Frames, twelve a second.
export const TOAST = { drop: 6, open: 13, look: 19, read: 58, end: 66 } as const;
export type Toasts = { readonly list: readonly AchievementId[]; readonly t: number };
export const NO_TOAST: Toasts = { list: [], t: 0 };
// One after the other. It waits for the blows to be over, but once it is there nothing sends it away but a press on it.
export const toasting = ({ list, t }: Toasts, busy: boolean): Toasts => {
  if (list.length === 0 || (t === 0 && busy)) return { list, t };
  return t + 1 >= TOAST.end ? { list: list.slice(1), t: 0 } : { list, t: t + 1 };
};
export const cheered = ({ list, t }: Toasts): Toasts => ({ list, t: Math.max(t, TOAST.read) });

const BAR = { x: 110, y: 219, w: 260, h: 42, cup: 34, face: 74 } as const;
// It lies over other buttons, so it is one itself: nobody presses what they cannot see. It also says aloud what you got.
export const toastSpot = ({ list: [id], t }: Toasts): Widget[] =>
  (id === undefined || t === 0 || t >= TOAST.read ? [] : [{ kind: 'spot', box: [BAR.x, BAR.y, BAR.w, BAR.h], label: `achievement: ${achievement(id).title}. ${LINES[id]}`, hint: '', press: { kind: 'cheers' }, on: false }]);

const span = (t: number, from: number, to: number): number => Math.max(0, Math.min(1, (t - from) / (to - from)));
const ease = (u: number): number => 1 - (1 - u) ** 3;
// How wide it is, and how far above its place, or below it.
const shapeAt = (t: number): { readonly w: number; readonly dy: number } => {
  const bounce = t < TOAST.drop ? -(1 - span(t, 0, TOAST.drop) ** 2) * 70 : -Math.sin(span(t, TOAST.drop, TOAST.drop + 4) * Math.PI) * 7;
  return { w: BAR.cup + (BAR.w - BAR.cup) * ease(span(t, TOAST.drop + 3, TOAST.open)), dy: bounce + span(t, TOAST.read, TOAST.end) ** 2 * 56 };
};
const paintGround = (pen: Pen, id: AchievementId, t: number, [x, y, w, h]: Box): void => {
  const { creature, gone } = starOf(id);
  const { home } = originOf(creature.genome.body);
  const peek = (1 - ease(span(t, TOAST.open - 1, TOAST.look))) * 60; // the face slides in once there is room for it
  layLand(pen, home === 'farm' ? null : `wild ${home}`, [x, y, w, h]);
  layFace(pen, creature, [x + peek, y, w, h], gone);
  pen.rect(x, y, w - BAR.face, h, 'rgba(27,16,48,.62)'); // darker where the words are
  for (let k = 0; k < 6; k++) pen.rect(x + w - BAR.face + k * 3, y, 3, h, `rgba(27,16,48,${(0.54 - k * 0.09).toFixed(2)})`);
};
const paintShine = (pen: Pen, much: number, [x, y, w, h]: Box): void => {
  if (much <= 0 || much >= 1) return;
  for (let k = 0; k < h; k++) pen.rect(x + much * (w + 30) - k * 0.6, y + k, 7, 1, 'rgba(255,255,255,.3)');
};
const paintSparks = (pen: Pen, age: number): void => {
  if (age < 0 || age >= 8) return;
  for (let k = 0; k < 10; k++) {
    const [angle, far] = [Math.PI * (1.08 + k * 0.093), 14 + age * (3.6 + (k % 3))];
    pen.rect(240 + Math.cos(angle) * far * 1.5, BAR.y + 10 + Math.sin(angle) * far + age ** 2 * 0.35, 2, 2, k % 3 === 0 ? '#fff6d8' : GOLD);
  }
};
const SMALL = { size: 0.8 } as const;
const paintWords = (pen: Pen, id: AchievementId, x: number, y: number): void => {
  const room = BAR.w - BAR.cup - 66;
  const lines = linesIn(LINES[id], room, (each) => pen.width(each, SMALL));
  const [title, first] = lines.length > 1 ? [6.5, 18] : [10.5, 23];
  pen.text(achievement(id).title, x, y + title, GOLD, { room, edge: INK });
  for (const [i, line] of lines.entries()) pen.text(line, x, y + first + i * 9, CREAM, { ...SMALL, room, raw: i > 0, edge: INK });
};
export const paintToast = (pen: Pen, { list: [id], t }: Toasts, calm: boolean): void => {
  if (id === undefined || t === 0 || (calm && t >= TOAST.read)) return;
  const at = calm ? TOAST.read : t; // with less motion it is simply there, and then gone
  const { w, dy } = shapeAt(at);
  const [x, y, h] = [240 - w / 2, BAR.y + dy, BAR.h];
  pen.slab([x, y, w, h + 2], INK, 12);
  pen.slab([x + 1, y + 1, w - 2, h - 2], GOLD, 11);
  const inner: Box = [x + 3, y + 3, w - 6, h - 6];
  pen.inside(inner, 9, () => {
    pen.rect(...inner, '#33264d');
    if (w > BAR.cup + 8) paintGround(pen, id, at, inner);
    paintShine(pen, span(at, TOAST.look, TOAST.look + 9), inner);
  });
  const cup = pictureOf('plain cup won');
  pen.picture(cup, [Math.round(x + BAR.cup / 2 - cup.width / 2), Math.round(y + h / 2 - cup.height / 2), cup.width, cup.height]); // twice as large as on a plaque: it is the prize
  paintSparks(pen, at - TOAST.drop);
  if (at >= TOAST.open) paintWords(pen, id, x + BAR.cup, y);
};
