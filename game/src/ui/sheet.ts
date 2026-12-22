import { draw, geneOf, reachOf, SHEET } from '../art/animal.ts';
import { born, purebred } from '../rules/creature.ts';
import { RULES } from '../rules/balance.ts';
import { fighter } from '../rules/fight.ts';
import { AREA_IDS } from '../rules/species.ts';
import type { SpeciesId } from '../rules/species.ts';
import { CREAM, GOLD, INK, makeCanvas, STAGE } from './brush.ts';
import { coloursOf, coverOf } from './covers.ts';
import type { CoverId } from './covers.ts';
import { FINALE, LESSONS } from './howto.ts';
import type { Lesson } from './howto.ts';
import { poseFor } from './motion.ts';
import type { Doing } from './motion.ts';
import type { Pen } from './pen.ts';
import { AREAS, MOODS, paintPill, skin } from './pill.ts';
import { behind } from './portrait.ts';
import { sceneryOf } from './scenery.ts';

// Draws the sheet that explains the game: nine small pictures, made of the same animals, signs and buttons as the game itself.
type Box = readonly [number, number, number, number];
const PANEL = { x: 10, y: 22, w: 149, h: 71, across: 155.5, down: 74 } as const;
const SOFT = '#8a76b8';
const DARK = '#120d22';
const BLUE = '#6fc3e8';
const ORANGE = '#f0905a';

type Shot = { readonly doing?: Doing; readonly flip?: boolean; readonly dx?: number; readonly dy?: number };
const TAKEN = new Map<string, HTMLCanvasElement>();
// The head of an animal, close up.
const face = (id: SpeciesId, [w, h]: readonly [number, number], { doing = { kind: 'waiting' }, flip = false, dx = 0, dy = 0 }: Shot): HTMLCanvasElement => {
  const key = [id, w, h, doing.kind, flip, dx, dy].join(' ');
  const known = TAKEN.get(key);
  if (known !== undefined) return known;
  const gene = geneOf(born(purebred(id)));
  const [across, up] = reachOf(gene).spots.head;
  const whole = makeCanvas(SHEET.w, SHEET.h);
  whole.getContext('2d')?.putImageData(new ImageData(new Uint8ClampedArray(draw(gene, { ...poseFor(doing, 1, 10, 0) })), SHEET.w, SHEET.h), 0, 0);
  const canvas = makeCanvas(w, h);
  const context = canvas.getContext('2d');
  if (context !== null && flip) {
    context.translate(w, 0);
    context.scale(-1, 1);
  }
  context?.drawImage(whole, Math.round(w / 2 - SHEET.x - across + dx), Math.round(h / 2 - SHEET.y + up + dy));
  TAKEN.set(key, canvas);
  return canvas;
};
const frame = (pen: Pen, id: SpeciesId, [x, y, w, h]: Box, back: string, shot: Shot = {}): void => {
  pen.slab([x - 1, y - 1, w + 2, h + 2], DARK, 3);
  pen.slab([x, y, w, h], back, 2);
  pen.inside([x, y, w, h], 2, () => { pen.picture(face(id, [w, h], shot), [x, y, w, h]); });
};
const arrow = (pen: Pen, x: number, y: number, colour: string = SOFT): void => {
  pen.rect(x, y - 0.6, 6, 1.2, colour);
  stroke(pen, `M${x + 4} ${y - 2.6}l2.8 2.6l-2.8 2.6`, colour);
};
const stroke = (pen: Pen, path: string, colour: string): void => {
  Object.assign(pen.context, { strokeStyle: colour, lineWidth: 1.4, lineCap: 'round', lineJoin: 'round' });
  pen.context.stroke(new Path2D(path));
};
type Row = { readonly x: number; readonly y: number; readonly w: number; readonly full: number; readonly extra?: number; readonly colour?: string };
const pips = (pen: Pen, { x, y, w, full, extra = 0, colour = '#ffffff' }: Row): void => {
  const tint = (k: number): string => (k < full ? colour : GOLD);
  for (let k = 0; k < RULES.full; k++) pen.slab([x + k * (w + 1.5), y, w, 3.6], k < full + extra ? tint(k) : DARK, 1.8);
};

const guardRow = (pen: Pen, [x, y]: readonly [number, number], mine: number, theirs: number): void => {
  const held = mine >= theirs;
  pen.icon('guard', x + 8, y, BLUE, 12);
  pips(pen, { x: x + 24, y: y + 4.4, w: 4.5, full: mine, colour: BLUE });
  stroke(pen, held ? `M${x + 66} ${y + 6}l2.6 2.8l5 -5.6` : `M${x + 66.5} ${y + 3.4}l6 6m0 -6l-6 6`, held ? '#8fe8a0' : '#ff8b98');
  pen.icon('bite', x + 82, y, ORANGE, 12);
  pips(pen, { x: x + 98, y: y + 4.4, w: 4.5, full: theirs, colour: ORANGE });
};
const button = (pen: Pen, words: string, id: CoverId | null, [x, y]: readonly [number, number]): void => {
  const [w, h] = [66, 15];
  const look = id === null ? skin('#5d5470', '#352e44') : skin(...coloursOf(id));
  paintPill(pen, [x, y, w, h], look, 'none', () => {
    if (id === null) pen.picture(behind(fighter(born(purebred('dog')), 'player'), [48, 24], false), [x + w - 36, y - 2, 36, 18]);
    else pen.picture(coverOf(id, [93, 35], false), [x - 13, y - 14, 93, 35]);
  });
  pen.text(words, x + w / 2, y + 3.2, '#ffffff', { size: 0.85, align: 'middle', edge: look.ledge, room: w - 8 });
};

const PICTURES: Readonly<Record<Lesson, (pen: Pen, x: number, y: number) => void>> = {
  turn: (pen, x, y) => {
    pen.icon('guard', x + 9, y + 25, BLUE, 15);
    arrow(pen, x + 29, y + 33);
    frame(pen, 'cat', [x + 42, y + 17, 44, 31], '#4a7a5a');
    arrow(pen, x + 91, y + 33);
    frame(pen, 'pig', [x + 103, y + 17, 40, 31], '#7a4a5a', { flip: true, dx: -9 });
  },
  charge: (pen, x, y) => {
    pen.icon('bite', x + 21, y + 24, ORANGE, 11);
    pips(pen, { x: x + 8, y: y + 43, w: 5, full: 1 });
    arrow(pen, x + 53, y + 33);
    pen.icon('bite', x + 73, y + 17, '#ffb03c', 21);
    pips(pen, { x: x + 72, y: y + 43, w: 9.5, full: RULES.ripe.bleed });
    const flag = x + 72 + (RULES.ripe.bleed - 1) * 11 + 4.75;
    pen.slab([flag - 16, y + 29.5, 32, 9.5], MOODS.bleed, 3.2);
    pen.tip(flag, y + 39, 2, MOODS.bleed);
    pen.text('bleeds', flag, y + 30.6, INK, { size: 0.8, align: 'middle', face: 'bold' });
  },
  guard: (pen, x, y) => {
    guardRow(pen, [x, y + 17], 4, 3);
    guardRow(pen, [x, y + 34], 2, 5);
  },
  watch: (pen, x, y) => {
    frame(pen, 'wolf', [x + 38, y + 14, 58, 34], '#4a5a8a', { doing: { kind: 'threatening', motion: 'howl' }, flip: true, dy: 5 });
    arrow(pen, x + 102, y + 31);
    pen.icon('call', x + 118, y + 23, '#c9a8ff', 16);
  },
  miss: (pen, x, y) => {
    frame(pen, 'lynx', [x + 8, y + 17, 46, 31], '#566a8a');
    pen.icon('leg', x + 60, y + 25, ORANGE, 15);
    const box = [x + 82, y + 17, 59, 31] as const;
    frame(pen, 'hare', box, '#3579ab', { flip: true, dx: -6 });
    pen.inside(box, 2, () => { // where it was a moment ago, and where it is now
      pen.rect(...box, '#3579ab');
      for (const [dx, seen] of [[-20, 0.25], [-10, 0.5], [0, 1]] as const) {
        pen.context.globalAlpha = seen;
        pen.picture(face('hare', [59, 31], { flip: true, dx: -6 }), [box[0] + dx, box[1], box[2], box[3]]);
      }
      pen.context.globalAlpha = 1;
    });
  },
  aim: (pen, x, y) => {
    frame(pen, 'bull', [x + 48, y + 14, 90, 34], '#8a6a3a', { dy: 4 });
    const [cx, cy] = [x + 93, y + 31];
    for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]] as const) stroke(pen, `M${cx + sx * 7} ${cy + sy * 11}h${sx * 6}v${sy * -6}`, GOLD);
  },
  focus: (pen, x, y) => {
    for (let k = 0; k < RULES.focus; k++) pen.slab([x + 16 + k * 14, y + 28, 10, 10], k < RULES.focus - 1 ? GOLD : DARK, 5);
    arrow(pen, x + 22 + RULES.focus * 14, y + 33);
    pips(pen, { x: x + 84, y: y + 31.2, w: 7.5, full: RULES.start, extra: RULES.focusCharge });
  },
  win: (pen, x, y) => {
    for (const [i, [words, id]] of ([['lick wounds', 'lick'], ['feast', 'feast'], ['stalk', 'stalk'], ['retreat', null]] as const).entries()) button(pen, words, id, [x + 5 + (i % 2) * 72, y + 15 + (i >> 1) * 17]);
  },
  death: (pen, x, y) => {
    pen.icon('bone', x + 9, y + 25, CREAM, 17);
    arrow(pen, x + 31, y + 33);
    pen.icon('helix', x + 43, y + 24, '#8fd0ff', 19);
    for (const [i, [id, back, dx]] of ([['wolf', '#2b6e4b', 0], ['lion', '#a8600f', -3], ['grizzly', '#566a8a', -11]] as const).entries()) frame(pen, id, [x + 69 + i * 25, y + 19, 22, 28], back, { dx });
  },
};

const SMALL = { size: 0.86 } as const;
const ROOM = PANEL.w - 11;
// Fills the first line before it starts the second.
export const twoLines = (words: string, room: number, width: (words: string) => number): readonly [string, string] => {
  const each = words.split(' ');
  const fits = each.findLastIndex((_, i) => width(each.slice(0, i + 1).join(' ')) <= room) + 1;
  return [each.slice(0, fits).join(' '), each.slice(fits).join(' ')];
};
const paintLesson = (pen: Pen, i: number): void => {
  const note = LESSONS[i];
  if (note === undefined) return;
  const [x, y] = [PANEL.x + (i % 3) * PANEL.across, PANEL.y + Math.floor(i / 3) * PANEL.down];
  pen.slab([x, y, PANEL.w, PANEL.h], '#2a2046', 5);
  PICTURES[note.lesson](pen, x, y);
  pen.text(note.title, x + 6, y + 4, GOLD, { size: 1.05 });
  const lines = twoLines(note.words, ROOM, (words) => pen.width(words, SMALL));
  for (const [k, line] of lines.entries()) pen.text(line, x + 6, y + 51.4 + k * 8.4, CREAM, { ...SMALL, room: ROOM, raw: k > 0 });
};
const strip = (pen: Pen, x: number, mood: 'wild' | 'mutated'): void => {
  for (const [i, id] of AREA_IDS.entries()) {
    const box = [x + i * 24, 246, 22, 17] as const;
    const scenery = sceneryOf(`${mood} ${id}`, false);
    pen.slab(box, AREAS[`${mood} ${id}`].face, 3);
    if (scenery !== null) pen.inside(box, 3, () => { pen.picture(scenery, [box[0] - 8, 246 - 18, 93, 35]); });
  }
};
export const paintSheet = (pen: Pen): void => {
  pen.rect(0, 0, STAGE.w, STAGE.h, INK);
  pen.text('how to play', 10, 6.5, GOLD, { size: 1.4 });
  for (const i of LESSONS.keys()) paintLesson(pen, i);
  const [all, again] = FINALE;
  pen.text(all, 10, 251, CREAM);
  strip(pen, 58, 'wild');
  arrow(pen, 209, 254.5, GOLD);
  pen.text(again, 224, 251, '#ff9aa6');
  strip(pen, 320, 'mutated');
};
