import { WORLD } from '../places/plot.ts';
import type { Brush } from './brush.ts';
import type { Stage } from './motion.ts';

// An animal that sinks into the ground brings its own: a hippo a puddle, a fox a heap of snow.
type In = Pick<Stage, 'wet' | 'sink' | 'tick'>;
const WATER = { deep: '#2f6f9e', top: '#4f9cc4', light: '#c9f1ff' };
const SNOW = { deep: '#8eabc9', top: '#eef6ff', light: '#ffffff' };
const GONE = 0.55; // how wide the heap still is once it is all the way under
const wideOf = (half: number, { sink, wet }: In): number => (wet ? Math.round(half) : Math.round(half * Math.min(1, 0.4 + sink) * (sink < 1.5 ? 1 : GONE)));

export const hole = (brush: Brush, x: number, half: number, inside: In): void => {
  const [colours, wide] = [inside.wet ? WATER : SNOW, wideOf(half, inside)];
  for (let k = -5; k <= 7; k++) {
    const w = Math.floor(wide * Math.sqrt(1 - ((k - 1) / 7) ** 2));
    brush.rect(x - w, WORLD.floor + k, w * 2, 1, k < -2 ? colours.top : colours.deep);
  }
};
// In front of it: ripples that run outward, or lumps of snow and what flies off them.
const ripples = (brush: Brush, x: number, wide: number, tick: number): void => {
  for (const late of [0, 5]) {
    const out = ((tick + late) % 10) / 10;
    const w = Math.round(wide * (0.45 + out * 0.5));
    brush.rect(x - w, WORLD.floor + 2, Math.round(w * 0.5), 1, WATER.light);
    brush.rect(x + Math.round(w * 0.5), WORLD.floor + 2, Math.round(w * 0.5), 1, WATER.light);
    brush.rect(x - Math.round(w * 0.35), WORLD.floor + 5, Math.round(w * 0.7), 1, WATER.top);
  }
};
const lumps = (brush: Brush, x: number, wide: number, tick: number): void => {
  for (let i = -4; i <= 4; i++) {
    const high = Math.round((1 - (i / 5) ** 2) * 9) + ((i * 5 + tick) % 3);
    const [left, w] = [Math.round(x + (i * wide) / 5 - wide / 9), Math.ceil(wide / 4)];
    brush.rect(left, WORLD.floor + 3 - high, w, 1, SNOW.deep); // white on white needs an edge
    brush.rect(left, WORLD.floor + 4 - high, w, high, SNOW.top);
    brush.rect(left, WORLD.floor + 4, w, 2, SNOW.deep);
  }
};
export const crumbs = (brush: Brush, x: number, half: number, inside: In): void => {
  const { wet, tick } = inside;
  const wide = wideOf(half, inside);
  (wet ? ripples : lumps)(brush, x, wide, tick);
  for (let i = 0; i < 9; i++) {
    const age = (tick * 2 + i * 5) % 9;
    const [side, size] = [i % 2 === 0 ? 1 : -1, age < 5 ? 2 : 1];
    brush.rect(x + side * (wide * 0.35 + (i * 3) + age * 2), WORLD.floor - 3 - age * (3 + (i % 3)) + age * age * 0.45, size, size, wet ? WATER.light : SNOW.light);
  }
};
