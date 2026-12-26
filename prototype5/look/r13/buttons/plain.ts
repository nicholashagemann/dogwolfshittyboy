import { CREAM, INK } from './brush.ts';
import { DOT, dull, mix, pictureOf } from './dots.ts';
import type { PictureId } from './dots.ts';
import type { Pen } from './pen.ts';
import { edgeOf, GROWTHS, KINS, paintPill, PICKED, SHUT, skin } from './pill.ts';
import type { Box, Skin, Touch } from './pill.ts';
import { PARTS } from '../rules/moves.ts';
import type { Part } from '../rules/moves.ts';
import type { Kin, Of } from './widgets.ts';

// The small buttons, each with a look of its own. Whatever goes to another page is wood, like the signpost of the way back.
const WOOD = skin('#9a6636', '#4e3017');
const COLLAR = skin('#a8362f', '#5a1512');
type Look = { readonly skin: Skin; readonly art: PictureId | null; readonly from?: number | null }; // from: where the name starts; null if the picture says it all
const LOOKS: Readonly<Record<Exclude<Kin, 'heal' | 'label' | 'brag'>, Look>> = {
  plain: { skin: KINS.plain, art: null },
  'way back': { skin: WOOD, art: 'plain way back', from: null }, 'way on': { skin: WOOD, art: 'plain way on', from: null },
  'leaf back': { skin: WOOD, art: 'plain leaf back', from: null }, 'leaf on': { skin: WOOD, art: 'plain leaf on', from: null },
  older: { skin: WOOD, art: 'plain older', from: 20 }, newer: { skin: WOOD, art: 'plain newer', from: 10 }, done: { skin: WOOD, art: 'plain done' }, close: { skin: skin('#7a2f2a', '#431512'), art: 'plain close', from: null },
  focus: { skin: skin('#173a56', '#0a1d2d'), art: 'plain focus' }, compare: { skin: skin('#1f5f6b', '#0f3640'), art: 'plain compare', from: null },
  player: { skin: COLLAR, art: 'plain strap', from: 15 }, log: { skin: skin('#7d3a24', '#43190c'), art: 'plain log', from: null },
};
export const lookOf = (kin: Exclude<Kin, 'heal' | 'label' | 'brag'>): Look => LOOKS[kin];

const lay = (pen: Pen, art: PictureId, [x, y, , h]: Box, shut: boolean): void => {
  const high = Math.round(h / DOT);
  pen.dots(shut ? pictureOf(art, high, dull, 'shut') : pictureOf(art, high), x, y);
};
const GILT: ReadonlyMap<string, string> = new Map([['#a8362f', PICKED.face], ['#84241f', '#e9b64a'], ['#f0b8a0', '#b98420']]);
// Picked, it is gold all over, except where the picture is all there is.
export const paintSmall = (pen: Pen, { box, press, on, title }: Of<'chip'>, { skin: own, art, from }: Look, touch: Touch): readonly [Box, Skin] => {
  const shut = press === null;
  const gold = on && from !== null;
  const worn = press?.kind === 'player';
  const look = on ? { ...PICKED, face: gold ? PICKED.face : own.face } : shut ? SHUT.plain : own;
  const face = paintPill(pen, box, look, shut ? 'none' : touch, art === null || (gold && !worn) ? undefined : (whole) => {
    if (gold) pen.dots(pictureOf(art, Math.round(whole[3] / DOT), (colour) => GILT.get(colour) ?? colour, 'gilt'), whole[0], whole[1]);
    else lay(pen, art, whole, shut);
  });
  const [x, y, w, h] = face;
  if (from === undefined) return [face, look];
  if (from !== null) pen.text(pen.short(title, w - from - 6), x + from, y + h / 2 - 3.5, look.ink, { room: w - from - 6, edge: edgeOf(look) });
  return [face, look];
};

const BROKEN: Skin = { face: '#59616e', ledge: '#343a44', ink: '#ffffff', rim: 0.26 }; // broken, but still a button
const PARTS_AS = { head: skin('#3b5d86', '#20344e'), body: GROWTHS.body, legs: skin('#3f6b35', '#21391b'), tail: skin('#6d6a2c', '#3c3a16') } as const;
// The part of the body has the colour of its mutations, and a trace of itself behind its name.
export const partSkin = (part: Part, on: boolean, gone: boolean): Skin => {
  if (on) return PICKED;
  return gone ? BROKEN : PARTS_AS[part];
};
export const layPart = (pen: Pen, part: Part, [x, y, , h]: Box, look: Skin): void => {
  pen.dots(pictureOf(`plain part ${part}`, Math.round(h / DOT), () => mix(look.face, look.ledge, 0.42), look.face), x, y);
};

// Nothing to press: a cream label, like the plate with your health.
const DARK = '#2b1d3f';
export const paintLabel = (pen: Pen, { box: [x, y, w, h], title, note }: Of<'chip'>): void => {
  pen.slab([x, y, w, h], INK, 5);
  pen.slab([x + 1, y + 1, w - 2, h - 2], CREAM, 4);
  const part = PARTS.find((each) => each === title);
  if (part !== undefined) pen.dots(pictureOf(`aim ${part}`, undefined, (colour) => (colour === '#010101' ? DARK : CREAM), 'label'), x + 5, y + h / 2 - 3.5);
  const middle = x + w / 2 + (part === undefined ? 0 : 5);
  const room = w - (part === undefined ? 12 : 24);
  pen.text(title, middle, y + h / 2 - 8.2, DARK, { align: 'middle', room });
  pen.text(note, middle, y + h / 2 + 0.6, '#8f5710', { align: 'middle', room, size: 0.88 });
};
// An achievement: a cup on a plaque, gold once it is yours.
const PLAQUE = skin('#39465a', '#212a38');
export const paintBrag = (pen: Pen, { box, title, on }: Of<'chip'>): void => {
  const look = on ? PICKED : { ...PLAQUE, ink: '#c3cedd' };
  const [x, y, w, h] = paintPill(pen, box, look, 'none');
  for (const left of [x + 6, x + w - 13]) pen.dots(pictureOf(on ? 'plain cup won' : 'plain cup lost'), left, y + h / 2 - 3.5);
  pen.text(title, x + w / 2, y + h / 2 - 3.5, look.ink, { align: 'middle', room: w - 38, edge: edgeOf(look) });
};
