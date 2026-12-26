import { draw, geneOf, reachOf, SHEET } from '../art/animal.ts';
import type { Gone } from '../art/animal.ts';
import type { Creature } from '../rules/creature.ts';
import { CREAM, makeCanvas } from './brush.ts';
import { DOT } from './dots.ts';
import { homeSkin, homeStrip } from './homes.ts';
import type { Pen } from './pen.ts';
import { AREAS, edgeOf, GOLD_RING, outline, paintPill } from './pill.ts';
import type { Box, Skin, Touch } from './pill.ts';
import { sceneryOf } from './scenery.ts';
import type { Of, Seated } from './widgets.ts';

// Who plays: the area they are in, and their animal's face looking at their name.
const FARM = { home: 'farm', extinct: false } as const;
export const seatSkin = ({ place }: Seated): Skin => (place === null ? homeSkin(FARM) : AREAS[place]);

const FACES = new Map<string, HTMLCanvasElement>();
// The whole animal, turned around, one dot for each of its pixels.
const turned = (creature: Creature, gone: readonly Gone[] = []): HTMLCanvasElement => {
  const key = JSON.stringify([creature.genome, creature.mutations, gone]);
  const known = FACES.get(key);
  if (known !== undefined) return known;
  const canvas = makeCanvas(SHEET.w, SHEET.h);
  const context = canvas.getContext('2d');
  const flat = makeCanvas(SHEET.w, SHEET.h);
  flat.getContext('2d')?.putImageData(new ImageData(new Uint8ClampedArray(draw(geneOf(creature, gone), { tick: 10 })), SHEET.w, SHEET.h), 0, 0);
  context?.scale(-1, 1);
  context?.drawImage(flat, -SHEET.w, 0);
  FACES.set(key, canvas);
  return canvas;
};
const EYE = { x: 27, y: 0.46 }; // from the right edge in steps, and how far down
const layLand = (pen: Pen, { place }: Seated, [x, y, w, h]: Box): void => {
  const land = place === null ? null : sceneryOf(place, false, Math.round(h / DOT));
  if (land === null) { const farm = homeStrip(FARM); for (let at = x; at < x + w; at += farm.width * DOT) pen.dots(farm, at, y + h - farm.height * DOT); return; }
  const wide = land.width * DOT;
  for (let at = x + w - wide, k = 0; at > x - wide; at -= wide, k++) { // it goes on to the left as in a mirror
    if (k % 2 === 0) pen.dots(land, at, y);
    else { pen.context.save(); pen.context.translate(at + wide, y); pen.context.scale(-1, 1); pen.dots(land, 0, 0); pen.context.restore(); }
  }
};
const PAW = ['....##..##....', '...####.####..', '...####.####..', '##..##...##.##', '####.......###', '####.#####.###', '.##.#######.#.', '...#########..', '..###########.', '..###########.', '...####.####..'];
type Laid = { readonly creature: Creature | null; readonly place: Seated['place'] | 'none'; readonly gone?: readonly Gone[] }; // 'none': only the face
export const laySeat = (pen: Pen, seat: Laid, box: Box): void => {
  if (seat.place !== 'none') layLand(pen, { creature: seat.creature, place: seat.place }, box);
  const [x, y, w, h] = box;
  if (seat.creature === null) return;
  const [ex, ey] = reachOf(geneOf(seat.creature)).spots.eye; // from the middle of its feet
  pen.dots(turned(seat.creature, seat.gone), x + w - EYE.x - (SHEET.w - SHEET.x - ex) * DOT, y + h * EYE.y - (SHEET.y - ey) * DOT);
};
// No animal yet: a paw print keeps its place.
const layPaw = (pen: Pen, [x, y, w, h]: Box, shade: string): void => {
  for (const [ink, by] of [[shade, 1], [CREAM, 0]] as const) for (const [j, line] of PAW.entries()) for (const [i, dot] of [...line].entries()) if (dot === '#') pen.rect(x + w - 30 + i + by, y + h / 2 - 6 + j + by, 1, 1, ink);
};
export const paintSeat = (pen: Pen, { title, box, on }: Of<'chip'>, seat: Seated, touch: Touch): void => {
  const look = seatSkin(seat);
  const face = paintPill(pen, box, look, touch, (whole) => { laySeat(pen, seat, whole); if (seat.creature === null) layPaw(pen, whole, look.ledge); });
  const [x, y, w, h] = face;
  if (on) { pen.ring(face, GOLD_RING, 9, 3); outline(pen, face, 9, touch); }
  pen.text(pen.short(title, w - 58), x + 10, y + h / 2 - 3.5, look.ink, { room: w - 58, edge: edgeOf(look) });
};
