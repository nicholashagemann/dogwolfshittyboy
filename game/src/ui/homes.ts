import { hash } from '../places/plot.ts';
import { makeCanvas } from './brush.ts';
import { DOT } from './dots.ts';
import { AREAS, skin } from './pill.ts';
import type { Skin } from './pill.ts';
import { sceneryOf } from './scenery.ts';
import type { Origin } from './widgets.ts';

// Which button belongs to which animal: the colour and the scenery of its home, and a rim of stone if it is extinct (Nick's choices, L2 and M4).
const FARM = skin('#a03c34', '#5c1d18');
export const homeSkin = ({ home }: Origin): Skin => (home === 'farm' ? FARM : AREAS[`wild ${home}`]);

const STRIP = { w: 80, h: 19 } as const; // in steps of the stage: two dots each
const BARN = [[1, 9, 12, 8, '#c9564b'], [-1, 9, 16, 1, '#5c1d18'], [1, 8, 12, 1, '#5c1d18'], [2, 7, 9, 1, '#5c1d18'], [4, 6, 6, 1, '#5c1d18'], [5, 12, 4, 5, '#f3dcb0']] as const;
const paintFarm = (context: CanvasRenderingContext2D): void => {
  const put = (x: number, y: number, w: number, h: number, colour: string): void => {
    context.fillStyle = colour;
    context.fillRect(x, y, w, h);
  };
  put(0, 0, STRIP.w, STRIP.h, FARM.face);
  for (let x = 0; x < STRIP.w; x++) put(x, Math.round(STRIP.h - 3 - Math.sin(x / 9)), 1, 6, '#7b2822');
  put(16, 12, 46, 1, '#d98a7d'); // a fence from barn to barn
  for (let x = 18; x < 62; x += 7) put(x, 10, 2, 7, '#d98a7d');
  for (const left of [3, 63]) for (const [x, y, w, h, colour] of BARN) put(left + x, y - 1, w, h, colour);
};
const ROUND = 9;
// How deep a pixel lies inside the round edge of the button. Below zero it is outside.
export const depthAt = (x: number, y: number, [w, h]: readonly [number, number]): number => {
  const [dx, dy] = [Math.max(ROUND - x, x - (w - 1 - ROUND), 0), Math.max(ROUND - y, y - (h - 1 - ROUND), 0)];
  return dx > 0 && dy > 0 ? ROUND - Math.hypot(dx, dy) : Math.min(x, y, w - 1 - x, h - 1 - y);
};
const stoneAt = (x: number, y: number, deep: number): string => {
  if (hash(x >> 2, y >> 1) > 0.82) return '#5f5a66';
  if ((x + y) % 23 === 0) return '#46414f'; // cracks
  return deep < 0.9 ? '#e6e0ec' : '#a9a3b4';
};
const paintStone = (context: CanvasRenderingContext2D): void => {
  for (let y = 0; y < STRIP.h; y++) {
    for (let x = 0; x < STRIP.w; x++) {
      const deep = depthAt(x, y, [STRIP.w, STRIP.h]);
      if (deep < -1 || deep >= 2.7) continue;
      context.fillStyle = stoneAt(x, y, deep);
      context.fillRect(x, y, 1, 1);
    }
  }
};

const MADE = new Map<string, HTMLCanvasElement>();
const made = (key: string, paint: (context: CanvasRenderingContext2D) => void): HTMLCanvasElement => {
  const known = MADE.get(key);
  if (known !== undefined) return known;
  const canvas = makeCanvas(STRIP.w / DOT, STRIP.h / DOT);
  const context = canvas.getContext('2d');
  context?.scale(1 / DOT, 1 / DOT);
  if (context !== null) paint(context);
  MADE.set(key, canvas);
  return canvas;
};
export const homeStrip = ({ home }: Origin): HTMLCanvasElement => made(home, (context) => {
  const scenery = home === 'farm' ? null : sceneryOf(`wild ${home}`, false);
  if (scenery === null) paintFarm(context);
  else context.drawImage(scenery, -6, STRIP.h - scenery.height * DOT, scenery.width * DOT, scenery.height * DOT);
});
export const stoneRim = (): HTMLCanvasElement => made('stone', paintStone);
