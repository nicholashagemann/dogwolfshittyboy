import type { Fight, Side } from '../rules/fight.ts';
import type { Game } from '../rules/game.ts';
import { FIELD, standFor, toScreen, zoomFor } from './camera.ts';
import { SAID, STAND } from './effects.ts';
import type { Effect } from './effects.ts';
import { endLetters, focusLetters, lettersFor } from './letters.ts';
import type { Letter } from './letters.ts';
import { effectsOf, fightIn, lastEffects, spotOn } from './playback.ts';
import type { Frame, Playback } from './playback.ts';

// Where letters go: over the head of the animal they belong to, each on a row of its own, clear of the damage numbers and of the other animal's letters.
const CEILING = 76; // the plates and their labels are above this
const LOWEST = 190;
const ROW = 13;
const HEIGHT = { stand: 24, plain: 11 };
type Rows = readonly [top: number, bottom: number];
const RISE = 12; // a damage number climbs this far
export const rowsOf = (effect: Effect, zoom: number): Rows | null => {
  if (effect.kind === 'said') return [effect.y, effect.y + (effect.tone === 'stand' ? HEIGHT.stand : HEIGHT.plain)];
  if (effect.kind !== 'number') return null;
  const [, y] = toScreen([effect.x, effect.y], zoom);
  return [y - RISE - 1, y + 13];
};

// First over the head, then higher and higher, and under it when there is no more room above.
const tallOf = (tone: Letter['tone']): number => (tone === 'stand' ? HEIGHT.stand : HEIGHT.plain);
const rowsOn = (effects: readonly Effect[], side: Side, zoom: number): Rows[] =>
  effects.flatMap((effect) => ('on' in effect && effect.on === side ? [rowsOf(effect, zoom)] : [])).filter((rows) => rows !== null);
const freeRow = (over: number, height: number, taken: readonly Rows[]): number => {
  const start = Math.max(CEILING, over);
  const above = Array.from({ length: Math.floor((start - CEILING) / ROW) + 1 }, (_, i) => start - i * ROW);
  const below = Array.from({ length: Math.floor((LOWEST - start) / ROW) }, (_, i) => start + (i + 1) * ROW);
  return [...above, ...below].find((y) => taken.every(([top, bottom]) => y >= bottom || y + height <= top)) ?? start;
};

// A damage number lands where the blow did, so letters that hang there make room for it.
const makeRoom = (effects: readonly Effect[], zoom: number): Effect[] => {
  const all = effects.filter(({ kind }) => kind !== 'said');
  for (const effect of effects) if (effect.kind === 'said') all.push({ ...effect, y: freeRow(effect.y, tallOf(effect.tone), rowsOn(all, effect.on, zoom)) });
  return all;
};

// Each animal has its own side of the gap between their noses.
const NARROWEST = 44;
const sidesOf = (fight: Fight, zoom: number): Readonly<Record<Side, readonly [number, number]>> => {
  const { you, foe } = standFor(fight);
  const theirs = foe.x - foe.reach.front;
  const mine = Math.min(theirs - NARROWEST, you.x + you.reach.front * you.growth);
  const [split] = toScreen([(mine + theirs) / 2, 0], zoom);
  return { you: [FIELD.x + 3, split - 2], foe: [split + 2, FIELD.x + FIELD.w - 3] };
};
export const stack = (effects: readonly Effect[], letters: readonly Letter[], fight: Fight, zoom: number): Effect[] => {
  const sides = sidesOf(fight, zoom);
  const stand = standFor(fight);
  const all = [...effects];
  for (const { on, words, tone } of letters) {
    const spot = spotOn(stand[on], on === 'you' ? 1 : -1, 'head');
    const [x, head] = toScreen([spot.x, spot.y], zoom);
    const height = tallOf(tone);
    const y = freeRow(head - 34 / zoom - (height - HEIGHT.plain), height, rowsOn(all, on, zoom));
    all.push({ kind: 'said', on, words, tone, x, y, span: sides[on], life: tone === 'stand' ? STAND : SAID });
  }
  return all;
};

// Everything that appears at this step of a turn, on top of what is still there.
type Moment = Frame & { readonly playing: Playback; readonly game: Game; readonly dots: number }; // game: how it stands once the turn is over
export const appearing = (effects: readonly Effect[], { playing, landed, playback, game, dots }: Moment): Effect[] => {
  const was = fightIn(playing.game);
  const end = fightIn(game);
  if (was === null) return [...effects];
  const zoom = zoomFor(standFor(was), dots);
  const begun = playing.focused === true && playing.t === 0 ? stack(effects, focusLetters(was), was, zoom) : [...effects];
  const shown = landed === null ? begun : stack(makeRoom([...begun, ...effectsOf(landed, was)], zoom), lettersFor(landed, was, playing.events[1]?.after ?? end), was, zoom);
  if (playback !== null) return shown;
  return end === null ? [] : stack([...shown, ...lastEffects(game)], endLetters(game), end, zoom); // the fight is over: nothing of it hangs over the next page
};
