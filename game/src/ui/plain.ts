import { CREAM, INK } from './brush.ts';
import { DOT, dull, pictureOf } from './dots.ts';
import type { PictureId } from './dots.ts';
import type { Pen } from './pen.ts';
import { paintPill, PICKED, skin, STONE } from './pill.ts';
import type { Box, Skin, Touch } from './pill.ts';
import { PARTS } from '../rules/moves.ts';
import type { Kin, Of } from './widgets.ts';

// The small buttons that have a look of their own. Whatever goes to another page is wood, like the signpost of the way back.
export type OwnKin = Exclude<Kin, 'plain' | 'heal' | 'buy' | 'label'>;
type Look = { readonly skin: Skin; readonly art: PictureId; readonly mute?: true }; // mute: the picture says it all
const WOOD = skin('#9a6636', '#4e3017');
export const LOOKS: Readonly<Record<OwnKin, Look>> = {
  'way back': { skin: WOOD, art: 'plain way back', mute: true }, 'way on': { skin: WOOD, art: 'plain way on', mute: true },
  'leaf back': { skin: WOOD, art: 'plain leaf back', mute: true }, 'leaf on': { skin: WOOD, art: 'plain leaf on', mute: true },
  done: { skin: WOOD, art: 'plain done' }, focus: { skin: skin('#173a56', '#0a1d2d'), art: 'plain focus' }, compare: { skin: skin('#1f5f6b', '#0f3640'), art: 'compare', mute: true },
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
