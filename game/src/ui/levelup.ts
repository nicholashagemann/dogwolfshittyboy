import { motionOf, lengthOf } from './motions.ts';
import type { Doing } from './motion.ts';
import { moveIcon } from './menu.ts';
import { BEATS } from './news.ts';
import type { News, Ticker } from './news.ts';
import { CREAM, GOLD, INK, STAGE, TINTS } from './brush.ts';
import type { Pen } from './pen.ts';
import { paint } from './widgets.ts';
import type { VoiceName } from '../sound/voices.ts';

// Showing what was just learned: a card that fills up and turns over, or a number that lands with a thump.
type MoveNews = Extract<News, { kind: 'move' }>;
export type Spot = { readonly x: number; readonly y: number };
const CARD = { w: 97, h: 23 };

// Seen edge-on halfway through: 1 is flat towards you, 0 is a line.
const flatness = (t: number): number => {
  if (t < BEATS.flip || t >= BEATS.turned + 3) return 1;
  return t < BEATS.turned ? 1 - (t - BEATS.flip + 1) / 4 : (t - BEATS.turned + 1) / 4;
};
export const faceAt = ({ from, to, up, level, pips: [had, has, all] }: MoveNews, t: number): { readonly title: string; readonly pips: readonly [number, number] } => {
  if (up && t >= BEATS.turned) return { title: from === to ? `${to} level ${level}` : to, pips: [0, 0] };
  return { title: from, pips: [t < BEATS.pip ? had : has, all] };
};

const burst = (pen: Pen, { x, y }: Spot, age: number, colours: readonly string[]): void => {
  if (age < 0 || age > 9) return;
  for (let i = 0; i < 26; i++) {
    const angle = i * 2.4;
    const reach = 1 - (1 - age / 10) ** 2;
    const size = Math.max(1, 4 - Math.floor(age / 3) - (i % 2));
    pen.rect(x + Math.cos(angle) * (30 + reach * (24 + (i % 5) * 8)), y + Math.sin(angle) * (12 + reach * (20 + (i % 4) * 7)), size, size, colours[i % colours.length] ?? GOLD);
  }
};

const paintMove = (pen: Pen, news: MoveNews, t: number, { x, y }: Spot): void => {
  const { context } = pen;
  const { title, pips } = faceAt(news, t);
  const late = news.up ? 0 : Math.max(0, t - 11);
  const slide = Math.max(0, 3 - t) * -14;
  if (news.up) burst(pen, { x, y }, t - BEATS.turned, TINTS[news.id]);
  context.save();
  context.globalAlpha = 1 - late * 0.3;
  context.translate(x, y + slide);
  context.scale(news.up ? flatness(t) : 1, 1);
  paint(pen, { kind: 'card', box: [-(CARD.w >> 1), -(CARD.h >> 1), CARD.w, CARD.h], icon: moveIcon(news.creature, news.id), marks: null, title, note: '', effect: { word: '', status: null, needs: 0 }, level: news.up && t >= BEATS.turned ? news.level : 0, pips, label: title, hint: '', press: { kind: 'skip' }, dim: false, on: false });
  context.restore();
};

const paintAnimal = (pen: Pen, level: number, t: number, { y }: Spot): void => {
  const age = t - BEATS.stamp;
  if (age < -2) return;
  burst(pen, { x: STAGE.w / 2, y }, age, [GOLD, CREAM, '#ff8f86']);
  pen.text(`level ${level}`, STAGE.w / 2, y - 12, GOLD, { size: age < 0 ? 4 : 2.4, align: 'middle', edge: INK, face: 'bold' });
};

export const paintNews = (pen: Pen, { list: [news], t }: Ticker, spot: Spot): void => {
  if (news?.kind === 'move') paintMove(pen, news, t, spot);
  if (news?.kind === 'animal') paintAnimal(pen, news.level, t, spot);
};

// It shows off: the attack it has just got better at, or its call when the whole animal has grown.
export const showOff = ({ list: [news], t }: Ticker): Doing => {
  if (news === undefined || news.kind === 'words' || (news.kind === 'move' && !news.up)) return { kind: 'waiting' };
  const motion = motionOf(news.creature, news.kind === 'move' ? news.id : 'call');
  const at = t - (news.kind === 'move' ? BEATS.turned : 2);
  return at >= 0 && at < lengthOf(motion) ? { kind: 'acting', motion, t: at } : { kind: 'waiting' };
};
export const chimeFor = ({ list: [news], t }: Ticker): VoiceName | null => {
  if (news?.kind === 'animal') return t === BEATS.stamp ? 'fanfare' : null;
  if (news?.kind !== 'move') return null;
  if (t === BEATS.pip) return 'tick';
  return news.up && t === BEATS.turned ? 'rise' : null;
};
export const thumps = ({ list: [news], t }: Ticker): boolean => news?.kind === 'animal' && t === BEATS.stamp;
