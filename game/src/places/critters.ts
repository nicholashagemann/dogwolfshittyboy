import { hash } from './plot.ts';
import type { Plot } from './plot.ts';

// What crawls about in the Fever Jungle.
type Point = readonly [number, number];

// A flower that looks back at you.
const eye = (plot: Plot, [x, y]: Point, r: number): void => {
  for (let k = 0; k < 9; k++) { // petals
    const angle = (k / 9) * Math.PI * 2;
    plot.clump([[x + Math.cos(angle) * r * 1.15, y + Math.sin(angle) * r * 1.15, r * 0.52]], ['#5a1c62', '#8a2f9a', '#b858c4'], { rough: 0.1 });
  }
  plot.clump([[x, y, r]], ['#d8a8b0', '#f6e6dc', '#fffaf0'], { rough: 0 });
  plot.clump([[x + r * 0.28, y, r * 0.56]], ['#4a8a1c', '#8fd030', '#c8f05a'], { rough: 0 });
  plot.rect(x + r * 0.28 - 1, y - r * 0.4, 2, r * 0.8, '#1a1024');
};
export const lookout = (plot: Plot, [x, y]: Point, tall: number, lean: number): void => {
  for (let k = 0; k < tall; k++) plot.rect(x + Math.sin((k / tall) * Math.PI * 0.5) * lean - 1, y - k, 3, 1, k % 5 < 3 ? '#3f7a3c' : '#5fa04a');
  for (const side of [-1, 1]) for (let q = 0; q < tall * 0.42; q++) plot.rect(x + side * q, y - Math.sin((q / (tall * 0.42)) * Math.PI) * tall * 0.24, 1, 3, q % 4 < 2 ? '#3f7a3c' : '#6fb04c');
  eye(plot, [x + lean, y - tall], tall * 0.19);
};

// Something is about to hatch.
export const egg = (plot: Plot, [x, y]: Point, size: number): void => {
  plot.clump([[x, y - size, size]], ['#4a7a3c', '#7fb84c', '#b8e86a', '#eaffb0'], { rough: 0.1, flat: 1.25 });
  for (let i = 0; i < 5; i++) plot.rect(x + (hash(i, size) - 0.5) * size * 1.2, y - size * (0.5 + hash(i, 3)), 2, 2, '#3f6a34');
};

// One snake, two heads, one plan.
const skin = (k: number): string => (k % 12 < 6 ? '#f0c83c' : '#c23a5c');
export const snake = (plot: Plot, [x, y]: Point, long: number): void => {
  const at = (k: number): Point => [x + Math.sin(k * 0.11) * 7, y + k];
  for (let k = 0; k < long; k++) {
    const thick = 2 + Math.min(1, k / 20) * 4;
    plot.rect(at(k)[0] - thick / 2, at(k)[1], thick, 1, skin(k));
    plot.rect(at(k)[0] + thick / 2 - 1, at(k)[1], 1, 1, '#7a1c48');
  }
  for (const side of [-1, 1]) {
    const [from, low] = at(long - 1);
    for (let q = 0; q < 22; q++) plot.rect(from + side * Math.sin((q / 22) * Math.PI * 0.6) * 15 - 2, low + q * 0.8 - (q / 22) ** 3 * 8, 4, 2, skin(long + q));
    const [hx, hy] = [from + side * 17, low + 9];
    plot.clump([[hx, hy, 5], [hx + side * 6, hy + 1, 3.6]], ['#a8762c', '#f0c83c', '#ffe88a'], { rough: 0, flat: 0.75 });
    plot.rect(hx + side * 2 - 1, hy - 3, 2, 2, '#1a1024');
    plot.rect(side > 0 ? hx + 9 : hx - 14, hy + 2, 5, 1, '#ff5a7a');
    plot.rect(hx + side * 14, hy + 1, 1, 1, '#ff5a7a');
  }
};

// A fat toad with an eye to spare.
const HIDE = ['#2f2a74', '#4c449e', '#7068c8', '#a094ec'];
export const toad = (plot: Plot, [x, y]: Point): void => {
  for (const side of [-1, 1]) plot.clump([[x + side * 19, y - 8, 10], [x + side * 25, y - 2, 5]], HIDE, { rough: 0.1, flat: 0.8 }); // folded legs
  plot.clump([[x, y - 13, 20], [x, y - 20, 16]], HIDE, { rough: 0.1, flat: 0.72 });
  plot.clump([[x, y - 7, 14]], ['#c89a8c', '#f0c8a0', '#ffe8c0'], { rough: 0, flat: 0.5 });
  for (const side of [-1, 1]) for (const toe of [0, 4, 8]) plot.rect(x + side * (12 + toe) - 1, y - 2, 3, 3, '#a094ec');
  for (let i = -15; i <= 15; i++) plot.rect(x + i, y - 17 + (Math.abs(i) / 6) ** 2 * -0.6, 1, 1, '#1a1440'); // one long mouth
  for (const [dx, dy] of [[-12, -31], [0, -35], [12, -31]] as const) {
    plot.clump([[x + dx, y + dy, 6]], ['#4c449e', '#7068c8'], { rough: 0 });
    plot.clump([[x + dx, y + dy, 4.4]], ['#e8d060', '#fff6b0'], { rough: 0 });
    plot.rect(x + dx - 3, y + dy - 1, 6, 2, '#1a1024');
  }
  for (const [dx, dy] of [[-17, -14], [-8, -24], [9, -23], [18, -15]] as const) plot.rect(x + dx, y + dy, 2, 2, '#ff94c8');
};
