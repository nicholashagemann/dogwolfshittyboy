import { draw, SHEET } from '../art/animal.ts';
import type { Anchors, Gene } from '../art/animal.ts';
import { makeCanvas } from './brush.ts';

// A feast that goes wrong: it bends down to eat, and what it beat jumps up and runs.
const WALK = 12; // frames until it stands over its dinner
export const TRICK = { width: 1000, height: 250, frames: 50, lean: 18, up: 22 } as const; // lean: bent down as far as it goes; up: the joke
const DIP = 0.6;
const ABOVE = 34; // its mouth stops this high above the ground
const MIDDLE = TRICK.width / 2;
const DOWN = TRICK.height - 14 - SHEET.y;
const ease = (t: number, from: number, to: number): number => {
  const u = Math.max(0, Math.min(1, (t - from) / (to - from)));
  return u * u * (3 - 2 * u);
};
type Pose = NonNullable<Parameters<typeof draw>[1]>;

// reach: how far its head has to come down to its dinner
const eaterAt = (frame: number, reach: number): Pose => {
  const shock = frame < TRICK.up ? 0 : 1 - ease(frame, TRICK.up + 8, TRICK.up + 16);
  const dip = frame < TRICK.up ? DIP * ease(frame, 4, TRICK.lean) : 0;
  return { tick: frame, tail: Math.sin(frame * 0.5) * 0.3, head: 0.62 * dip - 0.22 * shock, tilt: 0.07 * dip, dy: 3 * dip, hy: reach * dip, hx: 5 * dip - 6 * shock, jaw: Math.max(0.5 * shock, frame < TRICK.up ? 0.4 * ease(frame, WALK, TRICK.lean) : 0) };
};
const slyAt = (frame: number): Pose => (frame < TRICK.up ? { fallen: true } : { tick: frame, dy: -3 * (frame % 2), tail: Math.sin(frame) * 0.3, jaw: 0.3, paw: [6 * Math.sin(frame * 1.6), 0], rear: [6 * Math.cos(frame * 1.6), 0] });

const stamp = (context: CanvasRenderingContext2D, sheet: HTMLCanvasElement, pixels: ReturnType<typeof draw>, x: number): void => {
  sheet.getContext('2d')?.putImageData(new ImageData(pixels, SHEET.w, SHEET.h), 0, 0);
  context.drawImage(sheet, Math.round(x) - SHEET.x, DOWN);
};

export const trick = (eater: Gene, sly: Gene): ((context: CanvasRenderingContext2D, frame: number) => void) => {
  const [table, own] = [makeCanvas(SHEET.w, SHEET.h), makeCanvas(SHEET.w, SHEET.h)];
  const lying: Anchors = {};
  draw(sly, { fallen: true, out: lying });
  const bent: Anchors = {};
  draw(eater, { ...eaterAt(TRICK.lean, 0), out: bent });
  const reach = Math.max(0, SHEET.y - ABOVE - (bent.mouth?.[1] ?? SHEET.y)) / (eater.size ?? 1) / DIP;
  draw(eater, { ...eaterAt(TRICK.lean, reach), out: bent });
  const hips = (lying.tail?.[0] ?? SHEET.x) - SHEET.x; // where it starts to eat
  const mouth = (bent.mouth?.[0] ?? SHEET.x) - SHEET.x;
  return (context, frame) => {
    const t = Math.min(frame, TRICK.frames - 1);
    const run = Math.max(0, t - TRICK.up - 2);
    context.clearRect(0, 0, TRICK.width, TRICK.height);
    stamp(context, table, draw(sly, slyAt(t)), MIDDLE - hips + Math.min(run, 6) * run * 3);
    const back = t < TRICK.up ? 0 : 8 * ease(t, TRICK.up - 1, TRICK.up + 2);
    stamp(context, own, draw(eater, eaterAt(t, reach)), MIDDLE + 4 - mouth - back - 30 * (1 - ease(t, 0, WALK)));
  };
};
