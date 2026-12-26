import { CREAM, GOLD, INK } from './brush.ts';
import { mix, pictureOf, sizeOf } from './dots.ts';
import type { PictureId } from './dots.ts';
import type { Effect } from './facts.ts';
import type { Pen } from './pen.ts';
import { spoken } from './pen.ts';
import { legKindOf } from './marks.ts';
import { edgeOf, MOODS } from './pill.ts';
import type { Box, Skin } from './pill.ts';
import type { Of } from './widgets.ts';

// An attack: what it is, how hard it hits, how likely it is to land and what else it does. A flag stands on the charge where its status takes hold, and lights up once the charge is there (Nick's choices, 10b and 11c).
type Card = Of<'card'>;
const OFF = '#1d1532';
const HURT = '#ff6b78';
const PIP = { x: 8, y: 27, w: 11, h: 4, pitch: 13 };
const LEFT = 25; // where the words begin
const RIGHT = 87;
const TINY = 0.7;
const SMALL = 0.9;
const pipX = (k: number): number => PIP.x + k * PIP.pitch;
type Say = NonNullable<Parameters<Pen['text']>[4]>;
// Words by the middle of their capitals.
const say = (pen: Pen, words: string, [x, middle]: readonly [number, number], colour: string, how: Say = {}): void => { pen.text(words, x, middle - 3.5 * (how.size ?? 1), colour, how); };

// Charge it has, charge that focus would add, and room for more. Full is gold: it gets no stronger than this.
const pipTint = (k: number, [full, all, extra = 0]: Card['pips'], ink: string): string => {
  if (k >= full + extra) return OFF;
  if (full + extra === all) return GOLD;
  return k < full ? ink : 'rgba(255,255,255,.62)';
};
const paintPips = (pen: Pen, { pips }: Card, ink: string, [x, y]: Box): void => {
  for (let k = 0; k < pips[1]; k++) pen.slab([x + pipX(k), y + PIP.y, PIP.w, PIP.h], pipTint(k, pips, ink), 2);
};

// A skull for each kill the next level takes, filled in as you make them. At the top level there are none.
const paintKills = (pen: Pen, { kills: [made, all] }: Card, ink: string, [x, y]: Box): void => {
  for (let k = 0; k < all; k++) pen.dots(pictureOf('skull', undefined, () => (k < made ? ink : OFF), k < made ? ink : OFF), x + LEFT + 1 + k * 8, y + 12);
};
const LIKELY = [[0.85, '#8fe8a0'], [0.6, GOLD], [0, '#ff9aa6']] as const;
const paintOdds = (pen: Pen, { odds, press }: Card, edge: string, [x, y]: Box): void => {
  if (odds === null || press === null) return;
  const tint = LIKELY.find(([from]) => odds.hit >= from)?.[1] ?? GOLD;
  say(pen, `${Math.round(odds.hit * 100)}%`, [x + RIGHT, y + 15.4], tint, { size: SMALL, align: 'right', edge });
};

// Its picture, with its level under it.
const CALLS: ReadonlyMap<string, PictureId> = new Map([['howl', 'sign howl'], ['growl', 'sign growl'], ['glare', 'sign glare'], ['roar', 'sign roar']]);
const BLOWS: ReadonlyMap<string, PictureId> = new Map([['bite', 'sign bite'], ['body', 'sign shove'], ['chest beat', 'sign beat'], ['special', 'sign special'], ['guard', 'sign guard']]);
const LEGS: ReadonlyMap<string, PictureId> = new Map([['claw', 'sign claw'], ['kick', 'sign kick'], ['punch', 'sign punch']]);
export const pictureFor = ({ icon, title }: Pick<Card, 'icon' | 'title'>): PictureId | null => {
  if (icon === 'call') return CALLS.get(title) ?? null;
  return (icon === 'leg' ? LEGS.get(legKindOf(title) ?? '') : BLOWS.get(title) ?? BLOWS.get(icon)) ?? null;
};
const TOP = 3;
const paintSign = (pen: Pen, card: Card, { face, ledge, ink }: Skin, [x, y]: Box): void => {
  const levelled = card.level > 0;
  const id = pictureFor(card);
  if (id === null) {
    pen.icon(card.icon, x + 7, y + (levelled ? 3 : 6), ink, levelled ? 13 : 15);
    return;
  }
  const [w, h] = sizeOf(id);
  const at = [x + Math.min(10, 44 - w) / 2, y + (levelled ? TOP : Math.max(TOP, Math.round((48 - h) / 2))) / 2] as const;
  const shade = mix(ledge, '#000000', 0.35);
  const tones: Readonly<Record<string, string>> = { '#010101': ink, '#020202': mix(face, ink, 0.5), '#030303': mix(ledge, '#000000', 0.15), '#040404': mix(face, ink, 0.66) };
  if (edgeOf({ ledge, ink }) !== '') pen.dots(pictureOf(id, undefined, () => shade, shade), at[0] + 1, at[1] + 1);
  pen.dots(pictureOf(id, undefined, (colour) => tones[colour] ?? colour, face + ink), ...at);
};
const paintLevel = (pen: Pen, { level, kills }: Card, [x, y]: Box): void => {
  if (level === 0) return;
  const top = kills[1] === 0; // nothing left to learn
  pen.slab([x + 4.5, y + 17, 18.5, 5.5], top ? GOLD : INK, 2);
  say(pen, `Lv. ${level}`, [x + 14, y + 19.6], top ? INK : GOLD, { size: TINY, align: 'middle' });
};

// One flag for everything that takes hold at the same charge. Two words share it.
type Flag = { readonly needs: number; readonly words: readonly string[]; readonly tint: string };
export const flagsOf = (effects: readonly Effect[]): Flag[] => {
  const marked = effects.filter(({ needs }) => needs > 0);
  return [...new Set(marked.map(({ needs }) => needs))].map((needs) => {
    const here = marked.filter((each) => each.needs === needs);
    return { needs, words: here.map(({ word }) => word), tint: MOODS[here[0]?.status ?? 'up'] };
  });
};
const FLAG = { y: 19.5, h: 5.5, tip: 1.5, side: 4 };
type Stood = { readonly flag: Flag; readonly said: string; readonly left: number; readonly w: number };
// Each stands over its own mark. Next to a note, or to another flag, it moves aside as far as its point allows.
type Width = (words: string, size: number) => number;
const stand = (width: Width, flags: readonly Flag[], noted: boolean): Stood[] => {
  let end = RIGHT + 1;
  return flags.toSorted((a, b) => b.needs - a.needs).map((flag) => {
    const said = flag.words.join(', ');
    const w = width(said, TINY) + 4;
    const middle = pipX(flag.needs - 1) + PIP.w / 2;
    const left = Math.max(PIP.x - 2, Math.min(end - w, noted && flags.length === 1 ? middle - FLAG.side : middle - w / 2));
    end = left - 1;
    return { flag, said, left, w };
  });
};
const paintFlag = (pen: Pen, { flag: { needs, tint }, said, left, w }: Stood, lit: boolean, [x, y]: Box): void => {
  const [back, ink] = lit && tint !== MOODS.bleed ? [tint, INK] : [INK, tint]; // red would be lost on a red card, so bleeding stays on ink
  pen.slab([x + left, y + FLAG.y, w, FLAG.h], back, 2);
  if (lit && back === INK) pen.ring([x + left, y + FLAG.y, w, FLAG.h], CREAM, 2, 0.5);
  pen.tip(x + pipX(needs - 1) + PIP.w / 2, y + FLAG.y + FLAG.h, FLAG.tip, back);
  say(pen, said, [x + left + w / 2, y + 22.1], ink, { size: TINY, align: 'middle' });
};
// Whatever has no charge of its own to wait for. What does not fit is still told when you point at the button.
export const noteIn = (words: readonly string[], room: number, width: Width): { readonly said: string; readonly size: number } => {
  for (let many = words.length; many > 0; many--) {
    const said = words.slice(0, many).map((word, i) => (i === 0 ? spoken(word) : word)).join(', ');
    const size = [SMALL, TINY].find((each) => width(said, each) <= room);
    if (size !== undefined) return { said, size };
  }
  return { said: '', size: SMALL };
};
// What the card says beside its flags.
export const noteOn = ({ effects, level }: Pick<Card, 'effects' | 'level'>, width: Width): ReturnType<typeof noteIn> => {
  const now = effects.filter(({ needs }) => needs === 0).map(({ word }) => word);
  const flags = stand(width, flagsOf(effects), now.length > 0);
  const [from, end] = level > 0 ? [LEFT + 1, Math.min(RIGHT, ...flags.map(({ left }) => left - 2))] : [LEFT, RIGHT];
  return noteIn(now, end - from, width);
};
const paintNote = (pen: Pen, card: Card, width: Width, { ink, edge }: { readonly ink: string; readonly edge: string }, [x, y]: Box): void => {
  const { said, size } = noteOn(card, width);
  const high = card.effects.some(({ needs }) => needs > 0) ? 14.5 : 18.5; // a call has no level, so its note can make way for the flag
  say(pen, said, [x + (card.level > 0 ? LEFT + 1 : LEFT), y + (card.level > 0 ? 22 : high)], ink, { size, edge });
};

// With a broken part it is only half: red on ink, as red on a red card would be lost.
const paintPower = (pen: Pen, { note, broken }: Card, { ink, edge }: { readonly ink: string; readonly edge: string }, [x, y]: Box): void => {
  if (broken) {
    const wide = pen.width(note);
    pen.slab([x + RIGHT - wide - 2, y + 2.5, wide + 4, 9.5], INK, 2);
  }
  say(pen, note, [x + RIGHT, y + 7.3], broken ? HURT : ink, { align: 'right', edge: broken ? '' : edge });
};
export const paintAttack = (pen: Pen, card: Card, box: Box, look: Skin): void => {
  const [x, y] = box;
  const { ink } = look;
  const { title, note, effects, pips: [full, , extra = 0] } = card;
  const edge = edgeOf(look);
  const width: Width = (words, size) => pen.width(words, { size });
  const flags = stand(width, flagsOf(effects), effects.some(({ needs }) => needs === 0));
  paintSign(pen, card, look, box);
  paintLevel(pen, card, box);
  say(pen, title, [x + LEFT, y + 7.3], ink, { edge, room: RIGHT - LEFT - (note === '' ? 0 : pen.width(note) + 3) });
  paintPower(pen, card, { ink, edge }, box);
  paintKills(pen, card, ink, box);
  paintOdds(pen, card, edge, box);
  paintNote(pen, card, width, { ink, edge }, box);
  paintPips(pen, card, ink, box);
  for (const stood of flags) paintFlag(pen, stood, card.press !== null && full + extra >= stood.flag.needs, box);
};
