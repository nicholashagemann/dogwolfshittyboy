import { draw, geneOf, reachOf, SHEET } from '../art/animal.ts';
import { bayer, WORLD } from '../places/plot.ts';
import type { Anchors, Gone, Pose, Reach } from '../art/animal.ts';
import type { Creature } from '../rules/creature.ts';
import type { Part, Status } from '../rules/moves.ts';
import { makeCanvas } from './brush.ts';
import type { Brush } from './brush.ts';
import { besideButtons, pivot, seen } from './camera.ts';
import type { Spare } from './camera.ts';
import { crumbs, hole } from './burrow.ts';
import type { Around } from './moods.ts';
import type { Stage } from './motion.ts';

// One animal standing in the world.
export type Beast = {
  readonly x: number; readonly flip: boolean; readonly creature: Creature; readonly broken: readonly Gone[]; readonly growth: number; readonly lunge: number;
  readonly stage: Stage; readonly flash: boolean; readonly mark: Part | null; readonly glint: boolean;
  readonly arrow?: readonly [number, number] | null; // where the arrow stands, if not right over what it marks
  readonly down: boolean; readonly moods: readonly Status[]; readonly shade: Shade | null;
};
type Shade = { readonly colour: readonly [number, number, number]; readonly amount: number }; // how far it has sunk into the dark

// A blow brightens it for a moment; an animal that vanishes breaks up into scattered pixels.
const mix = (pixels: Uint8ClampedArray, i: number, { colour, amount }: Shade): void => {
  for (const [c, value] of colour.entries()) pixels[i + c] = (pixels[i + c] ?? 0) * (1 - amount) + value * amount;
};
const FLASH: Shade = { colour: [255, 255, 255], amount: 0.45 };
const treat = (pixels: Uint8ClampedArray, shade: Shade | null, fade: number): void => {
  for (let i = 0; i < pixels.length; i += 4) {
    if (pixels[i + 3] === 0) continue;
    const at = i / 4;
    if (fade > 0 && bayer(at % SHEET.w, Math.floor(at / SHEET.w)) < fade) pixels[i + 3] = 0;
    if (shade !== null) mix(pixels, i, shade);
  }
};

const shadow = (brush: Brush, x: number, half: number, nearer: number): void => {
  for (let k = -5; k <= 5; k++) {
    const wide = Math.floor(half * Math.sqrt(1 - (k / 5.6) ** 2));
    brush.rect(x - wide, WORLD.floor + nearer + k, wide * 2, 1, 'rgba(30,18,44,.4)');
  }
};

const pointer = (brush: Brush, x: number, y: number): void => {
  for (let k = 0; k < 6; k++) brush.rect(x - 5 + k, y - 1 + k, 11 - k * 2, 1, '#1a1430');
  for (let k = 0; k < 4; k++) brush.rect(x - 3 + k, y + k, 7 - k * 2, 1, '#ff8f86');
};

// A giant is bigger than the sheet it is drawn on, so it is drawn on several: beside and above each other, starting where the screen does.
type Sheet = { readonly shift: number; readonly drop: number };
type Lens = { readonly zoom: number; readonly spare: Spare }; // how much of the world shows
const SEAM = 3; // where a sheet cuts a giant off, the engine draws an outline that is not really there
const STEP = { across: SHEET.w - 8, up: SHEET.y + 4 }; // a multiple of 4, so the shading lines up
const sheetsFor = ({ front, back, top }: Reach, growth: number, at: number, facing: number, { zoom, spare }: Lens): Sheet[] => {
  if (growth === 1) return [{ shift: 0, drop: 0 }];
  const [behind, ahead] = facing > 0 ? [back, front] : [front, back];
  const { left: edge, right, top: sky } = seen(zoom, spare);
  const from = Math.max(edge - 4, at - behind * growth - 40);
  const to = Math.min(right, at + ahead * growth + 40);
  const high = Math.min(WORLD.floor - sky, top * growth + 20);
  const columns = Array.from({ length: Math.max(1, Math.ceil((to - from) / STEP.across)) }, (_, i) => from + i * STEP.across);
  const rows = Array.from({ length: Math.max(1, Math.ceil((high + SEAM) / STEP.up)) }, (_, i) => i * STEP.up);
  return columns.flatMap((column) => rows.map((drop) => ({ drop, shift: Math.round(facing > 0 ? at - SHEET.x - column : column + SHEET.w - SHEET.x - at) })));
};

const sparkle = (brush: Brush, x: number, y: number): void => {
  brush.rect(x - 3, y, 7, 1, '#ffffff');
  brush.rect(x, y - 3, 1, 7, '#ffffff');
};

// Every animal goes through this one sheet. Kept off the graphics chip, or Safari mixes up one animal with the next.
const sheet = makeCanvas(SHEET.w, SHEET.h);
const onSheet = sheet.getContext('2d', { willReadFrequently: true });
// Shed antlers stay where they fell while the animal lunges, jumps or turns around.
const left = ({ x, flip, stage }: Beast, at: number, facing: number): Pick<Pose, 'stay' | 'about' | 'lift'> => ({ stay: (x - at) * facing, about: facing * (flip ? -1 : 1), lift: Math.round(stage.rise) });
// What is in the ground is not seen.
const hideBelow = (context: Brush['context'], at: number, { sink }: Stage): void => {
  if (sink <= 0) return;
  context.beginPath();
  context.rect(at - SHEET.w, WORLD.floor - SHEET.h * 2, SHEET.w * 2, SHEET.h * 2 + 1);
  context.clip();
};
const stamp = ({ context }: Brush, beast: Beast, at: number, facing: number, { shift, drop }: Sheet): Anchors => {
  const { creature, broken, growth, stage, flash, down, shade } = beast;
  const out: Anchors = {};
  const gene = geneOf(creature, broken);
  const pixels = draw({ ...gene, size: (gene.size ?? 1) * growth }, { ...(down ? { fallen: true } : { ...stage, ...left(beast, at, facing) }), flip: facing < 0, shift, drop, out });
  const tint = flash ? FLASH : shade;
  if (tint !== null || stage.fade > 0) treat(pixels, tint, stage.fade);
  onSheet?.putImageData(new ImageData(pixels, SHEET.w, SHEET.h), 0, 0);
  const trim = growth === 1 ? 0 : SEAM;
  const [w, h] = [SHEET.w - trim * 2, SHEET.h - trim * 2];
  context.save();
  const up = SHEET.y + drop;
  const ground = WORLD.floor - Math.round(stage.rise);
  hideBelow(context, at, stage);
  context.translate(at - (SHEET.x + shift) * facing, stage.over ? ground + up - Math.round(reachOf(gene).top * growth) : ground - up);
  context.scale(facing, stage.over ? -1 : 1);
  context.drawImage(sheet, trim, trim, w, h, trim, trim, w, h);
  context.restore();
  return out;
};

// Where it is this frame, and which way it faces: a lunge moves it, and a kick turns it around.
const pose = ({ x, flip, growth, lunge, stage }: Beast, reach: Reach): { readonly at: number; readonly facing: number } => {
  const ahead = stage.off * (stage.off > 0 ? lunge : 1) + (stage.turned ? pivot(reach, growth) : 0);
  return { at: Math.round(x + ahead * (flip ? -1 : 1)), facing: flip === stage.turned ? 1 : -1 };
};

// Paints it and says where its head and body ended up, for whatever hangs around it.
export const paintBeast = (brush: Brush, beast: Beast, lens: Lens): Around => {
  const { zoom } = lens;
  const { creature, growth, stage, mark, glint } = beast;
  const reach = reachOf(geneOf(creature));
  const { front, back, spots } = reach;
  const { at, facing } = pose(beast, reach);
  const middle = at + ((front - back) / 2) * growth * facing;
  if (stage.sink > 0) hole(brush, middle, (front + back) * 0.52 * growth, stage);
  else if (stage.fade < 0.9) shadow(brush, at, (front + back) * 0.36 * growth, Math.max(0, -Math.round(stage.rise)));
  const sheets = sheetsFor(reach, growth, at, facing, lens);
  const [found] = sheets.map((each) => ({ each, out: stamp(brush, beast, at, facing, each) }));
  if (stage.sink > 0) crumbs(brush, middle, (front + back) * 0.52 * growth, stage);
  const where = (part: 'eye' | 'head' | 'body'): readonly [number, number] => {
    const [x, y] = found?.out[part] ?? [SHEET.x, SHEET.y - 40];
    const { shift, drop } = found?.each ?? { shift: 0, drop: 0 };
    return [Math.max(besideButtons(zoom) + 14, at + (x - SHEET.x - shift) * facing), Math.max(WORLD.floor - 150, WORLD.floor + y - SHEET.y - drop - stage.rise)];
  };
  // The head moves with every stance, so what points at it follows it.
  const spotOf = (part: Part): readonly [number, number] => part === 'head' ? where('head') : [Math.max(besideButtons(zoom) + 14, at + spots[part][0] * growth * facing), WORLD.floor - Math.min(150, spots[part][1] * growth)];
  if (mark !== null) {
    const [x, y] = beast.arrow ?? [spotOf(mark)[0], spotOf(mark)[1] - 26];
    pointer(brush, x, y + ((stage.tick >> 2) % 2));
  }
  if (glint && stage.tick % 12 < 4) sparkle(brush, ...where('eye'));
  return { head: where('head'), body: where('body'), floor: WORLD.floor, facing, size: Math.min(1.7, Math.max(1, ((front + back) * growth) / 110)) };
};
