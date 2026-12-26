import { CREAM, INK } from './brush.ts';
import { DOT, dull, mix, pictureOf } from './dots.ts';
import type { PictureId } from './dots.ts';
import type { Pen } from './pen.ts';
import { edgeOf, GROWTHS, paintPill, PICKED, skin, STONE } from './pill.ts';
import type { Box, Skin, Touch } from './pill.ts';
import { PARTS } from '../rules/moves.ts';
import type { Part } from '../rules/moves.ts';
import type { Kin, Of } from './widgets.ts';

// The small buttons that have a look of their own. Whatever goes to another page is wood, like the signpost of the way back.
export type OwnKin = Exclude<Kin, 'plain' | 'heal' | 'buy' | 'go' | 'label' | 'aim' | 'brag'>;
type Look = { readonly skin: Skin; readonly art: PictureId; readonly mute?: true }; // mute: the picture says it all
const WOOD = skin('#9a6636', '#4e3017');
export const LOOKS: Readonly<Record<OwnKin, Look>> = {
  'leaf back': { skin: WOOD, art: 'plain leaf back', mute: true }, 'leaf on': { skin: WOOD, art: 'plain leaf on', mute: true },
  done: { skin: WOOD, art: 'plain done' }, close: { skin: skin('#7a2f2a', '#431512'), art: 'plain close', mute: true }, focus: { skin: skin('#173a56', '#0a1d2d'), art: 'plain focus' }, compare: { skin: skin('#1f5f6b', '#0f3640'), art: 'compare', mute: true },
};

export const hasOwn = (kin: Kin): kin is OwnKin => kin in LOOKS;
const skinOf = ({ press, on }: Of<'chip'>, { skin: own, mute }: Look): Skin => {
  if (on) return mute === true ? { ...PICKED, face: own.face } : PICKED; // gold all over, unless the picture is all there is
  return press === null ? STONE : own;
};
// Draws all but the words. Says where its face is now and what it looks like.
export const paintOwn = (pen: Pen, chip: Of<'chip'>, kin: OwnKin, touch: Touch): readonly [face: Box, look: Skin] => {
  const { box, press, on } = chip;
  const { art, mute } = LOOKS[kin];
  const shut = press === null;
  const look = skinOf(chip, LOOKS[kin]);
  const face = paintPill(pen, box, look, shut ? 'none' : touch, ([x, y, , h]) => {
    const high = Math.round(h / DOT);
    if (!on || mute === true) pen.dots(shut ? pictureOf(art, high, dull, 'shut') : pictureOf(art, high), x, y);
  });
  return [face, look];
};

// The four parts you can aim at, each with a colour and a trace of itself behind its name (Nick's choice, B, with the olive tail of A). Broken, it is still a button.
export const BROKEN = skin('#59616e', '#343a44');
export const PARTS_AS: Readonly<Record<Part, Skin>> = { head: skin('#3b5d86', '#20344e'), body: GROWTHS.body, legs: skin('#3f6b35', '#21391b'), tail: skin('#6d6a2c', '#3c3a16') };
export const partSkin = (part: Part, { press, on, meter }: Pick<Of<'chip'>, 'press' | 'on' | 'meter'>): Skin => {
  if (press === null) return STONE;
  if (on) return PICKED;
  return meter > 0 ? PARTS_AS[part] : BROKEN;
};
export const layPart = (pen: Pen, part: Part, [x, y, , h]: Box, { face, ledge }: Skin): void => {
  pen.dots(pictureOf(`plain part ${part}`, Math.round(h / DOT), () => mix(face, ledge, 0.42), face), x, y);
};
// An achievement: a cup on a plaque, gold once it is yours.
export const PLAQUE: Skin = { ...skin('#39465a', '#212a38'), ink: '#c3cedd' };
export const paintBrag = (pen: Pen, { box, title, on, press }: Of<'chip'>, touch: Touch): void => {
  const look = on ? PICKED : PLAQUE;
  const [x, y, w, h] = paintPill(pen, box, look, press === null ? 'none' : touch);
  for (const left of [x + 6, x + w - 13]) pen.dots(pictureOf(on ? 'plain cup won' : 'plain cup lost'), left, y + h / 2 - 3.5);
  pen.text(title, x + w / 2, y + h / 2 - 3.5, look.ink, { align: 'middle', room: w - 38, edge: edgeOf(look) });
};

// Nothing to press, so it does not look like a button: cream, like the plate with your health.
const DARK = '#2b1d3f';
export const paintLabel = (pen: Pen, { box: [x, y, w, h], title, note }: Of<'chip'>): void => {
  pen.slab([x, y, w, h], INK, 5);
  pen.slab([x + 1, y + 1, w - 2, h - 2], CREAM, 4);
  const part = PARTS.find((each) => each === title);
  if (part !== undefined) pen.dots(pictureOf(`aim ${part}`, undefined, (colour) => (colour === '#010101' ? DARK : CREAM), 'label'), x + 5, y + h / 2 - 3.5);
  const [middle, room] = part === undefined ? [x + w / 2, w - 12] : [x + w / 2 + 5, w - 24];
  pen.text(title, middle, y + h / 2 - 8.2, DARK, { align: 'middle', room });
  pen.text(note, middle, y + h / 2 + 0.6, '#8f5710', { align: 'middle', room, size: 0.88 });
};
