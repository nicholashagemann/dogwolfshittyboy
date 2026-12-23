import { bayer, hash } from './plot.ts';
import type { Plot } from './plot.ts';

// The laboratory from inside: two big pods, and the plate where what comes out of them stands. Everything is measured in steps of the stage; the world lies a little further.
export type PodSide = 0 | 1; // left, right
export const PODS = { x: [66, 414], half: 58, top: 30, foot: 134, base: 19 } as const; // x: their middles
export const PLATE = { x: 240, lamp: 33, floor: 136, half: 78 } as const;
const AWAY = { x: 28, y: 143 } as const; // from the stage to the world
const GROUND = 128; // where the wall ends
const SAG = 10; // how far a hose hangs down

type Spot = readonly [x: number, y: number];
// A hose runs from the lid of each pod to the lamp over the plate. t: how far along, from 0 to 1.
export const hoseAt = (side: PodSide, t: number): Spot => {
  const way = side === 0 ? 1 : -1;
  const [from, to] = [PODS.x[side] + 30 * way, PLATE.x - 14 * way];
  return [from + (to - from) * t, PODS.top - 3 + (PLATE.lamp - PODS.top + 3) * t + Math.sin(t * Math.PI) * SAG];
};

const box = (plot: Plot, [x, y]: Spot, [w, h]: Spot, colour: string): void => { plot.rect(x + AWAY.x, y + AWAY.y, w, h, colour); };
const wallAt = (x: number, y: number): string => {
  const light = 0.55 - Math.max(0, y) / 420 + (bayer(x, y) - 0.5) * 0.12;
  if (light > 0.42) return '#34465a';
  return light > 0.3 ? '#2c3c4d' : '#263443';
};
const TILE = { w: 34, h: 22 } as const;
const wall = (plot: Plot): void => {
  const foot = GROUND + AWAY.y;
  for (let y = plot.top; y < foot; y++) for (let x = plot.left; x < plot.right; x++) plot.dot(x, y, wallAt(x, y - AWAY.y));
  const first = Math.floor(plot.top / TILE.h);
  for (let row = first; row * TILE.h + 3 < foot; row++) {
    const y = row * TILE.h + 3;
    plot.rect(plot.left, y, plot.w, 1, '#1a232e');
    for (let column = Math.floor(plot.left / TILE.w) - 1; column * TILE.w < plot.right; column++) {
      const x = column * TILE.w + (Math.abs(row) % 2) * (TILE.w / 2);
      const high = Math.min(TILE.h, foot - y);
      plot.rect(x, y, 1, high, '#1a232e');
      plot.rect(x + 1, y + 1, TILE.w - 1, 1, '#46596a');
      if (hash(column, row) < 0.05) plot.rect(x + 1, y + 1, TILE.w - 1, high - 1, '#18212b'); // some have come off
    }
  }
};
const floorAt = (x: number, y: number, near: number): string => {
  const light = 0.3 + near * 0.35 + (bayer(x, y) - 0.5) * 0.3;
  if (light > 0.5) return '#53616c';
  return light > 0.3 ? '#475460' : '#3a4651';
};
const floor = (plot: Plot): void => {
  const [from, deep, middle] = [GROUND + AWAY.y, 142, PLATE.x + AWAY.x];
  for (let y = from; y < plot.bottom; y++) for (let x = plot.left; x < plot.right; x++) plot.dot(x, y, floorAt(x, y, Math.min(1, (y - from) / deep)));
  plot.rect(plot.left, from, plot.w, 1, '#1a232e');
  for (let k = 1; from + k * k * 5 < plot.bottom; k++) plot.rect(plot.left, from + k * k * 5, plot.w, 1, '#2f3a45');
  const down = plot.bottom - from;
  const far = Math.ceil(plot.w / 26 / 2) + 6;
  for (let k = -far; k <= far; k++) plot.line([middle + k * 26, from], [middle + k * (26 + (38 * down) / deep), plot.bottom], [1, 1], '#2f3a45');
};

const shelf = (plot: Plot, [x, y]: Spot): void => {
  box(plot, [x, y], [58, 4], '#8b98a6');
  box(plot, [x, y + 4], [58, 2], '#4a5563');
  for (const [dx, tall, colour] of [[4, 15, '#b8e04c'], [15, 10, '#e2483a'], [25, 18, '#6fd0c8'], [44, 12, '#c58cf0']] as const) {
    box(plot, [x + dx, y - tall], [7, tall], '#c9dbe0');
    box(plot, [x + dx + 1, y - tall * 0.6], [5, tall * 0.6], colour);
  }
};
const beam = (plot: Plot): void => {
  const { x, lamp, floor: foot, half } = PLATE;
  for (let y = lamp + 8; y < foot + 5; y++) {
    const wide = 18 + ((y - lamp) * (half - 18)) / (foot - lamp);
    for (let at = Math.floor(x - wide); at < x + wide; at++) if (bayer(at, y) < 0.3) box(plot, [at, y], [1, 1], y < GROUND ? '#5b7285' : '#8496a0');
  }
};
const plate = (plot: Plot): void => {
  const { x, floor: foot, half } = PLATE;
  for (let i = -half; i <= half; i++) {
    const up = Math.sqrt(1 - (i / half) ** 2) * 9;
    box(plot, [x + i, foot + up], [1, 7], '#27313c');
    box(plot, [x + i, foot - up], [1, up * 2], Math.abs(i) > half - 6 || up < 2 ? '#8d9dab' : '#66788a');
  }
};
const lamp = (plot: Plot, lit: boolean): void => {
  const { x, lamp: y } = PLATE;
  box(plot, [x - 20, y - 8], [40, 10], '#3f4c5a');
  box(plot, [x - 20, y - 8], [40, 2], '#8d9dab');
  box(plot, [x - 14, y + 2], [28, 5], '#27313c');
  box(plot, [x - 11, y + 5], [22, 2], lit ? '#fff3b8' : '#46535f');
};
const hose = (plot: Plot, side: PodSide, lit: boolean): void => {
  for (const [thick, up, colour] of [[6, 0, '#1b232d'], [2, 1, lit ? '#6b7d8d' : '#45535f']] as const) {
    for (let i = 0; i < 60; i++) {
      const [[x, y], [nextX, nextY]] = [hoseAt(side, i / 60), hoseAt(side, (i + 1) / 60)];
      plot.line([x + AWAY.x, y - up + AWAY.y], [nextX + AWAY.x, nextY - up + AWAY.y], [thick, thick], colour);
    }
  }
};
const metal = (plot: Plot, [x, y]: Spot, [w, h]: Spot): void => {
  box(plot, [x, y], [w, h], '#3f4c5a');
  box(plot, [x, y], [w, 2], '#8d9dab');
  box(plot, [x, y + h - 2], [w, 2], '#27313c');
  for (let i = x + 5; i < x + w - 3; i += 14) box(plot, [i, y + (h >> 1)], [2, 2], '#75869a');
};
const podFrame = (plot: Plot, x: number): void => {
  const { half, top, foot, base } = PODS;
  box(plot, [x - half - 1, top], [half * 2 + 3, foot - top], '#1b232d');
  metal(plot, [x - half - 5, top - 10], [half * 2 + 11, 11]);
  metal(plot, [x - half - 7, foot], [half * 2 + 15, base]);
};

// lit: whether there is power for the second pod, and so for a cross. What is in the pods is drawn over this, see ui/pods.ts.
export const podRoom = (lit: boolean) => (plot: Plot): void => {
  wall(plot);
  floor(plot);
  shelf(plot, [150, 62]);
  if (lit) beam(plot);
  plate(plot);
  for (const side of [0, 1] as const) hose(plot, side, lit);
  lamp(plot, lit);
  for (const x of PODS.x) podFrame(plot, x);
};
