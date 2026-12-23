// The room itself: wall, floor, two pods and what runs between them. One pixel is one step of the stage, as in every other place of the game.
import { bayer, hash, Plot } from '../game-lab/src/places/plot.ts';
import { makeCanvas } from '../game-lab/src/ui/brush.ts';

export const LIQUID = { a: { on: ['#9cf5b8', '#2f8a62', '#1f6a4e'], flat: 'rgba(80,220,150,.20)', glow: '#a8ffc8' }, b: { on: ['#8cf0e8', '#2a7f93', '#1c5f74'], flat: 'rgba(90,200,235,.20)', glow: '#b4f6ff' }, off: ['#3b4a56', '#1c2731', '#161f28'] };
export const GLASS = 58; // half the width of a pod, inside
const metal = (plot, x, y, w, h) => { plot.rect(x, y, w, h, '#3f4c5a'); plot.rect(x, y, w, 2, '#8d9dab'); plot.rect(x, y + h - 2, w, 2, '#27313c'); for (let i = x + 5; i < x + w - 3; i += 14) { plot.rect(i, y + (h >> 1), 2, 2, '#75869a'); plot.dot(i + 1, y + (h >> 1) + 1, '#27313c'); } };
const wall = (plot, w, ground) => {
  for (let y = 0; y < ground; y++) for (let x = 0; x < w; x++) { const lit = .55 - y / 420 + (bayer(x, y) - .5) * .12; plot.dot(x, y, lit > .42 ? '#34465a' : lit > .3 ? '#2c3c4d' : '#263443'); }
  for (let row = 0, y = 14; y < ground; y += 22, row++) { plot.rect(0, y, w, 1, '#1a232e'); for (let x = -17 + (row % 2) * 17; x < w; x += 34) { plot.rect(x, y, 1, 22, '#1a232e'); plot.rect(x + 1, y + 1, 33, 1, '#46596a'); if (hash(x, y) < .05) plot.rect(x + 1, y + 1, 33, 21, '#18212b'); } }
};
const floor = (plot, w, h, ground) => {
  for (let y = ground; y < h; y++) for (let x = 0; x < w; x++) { const near = (y - ground) / (h - ground), v = .3 + near * .35 + (bayer(x, y) - .5) * .3; plot.dot(x, y, v > .5 ? '#53616c' : v > .3 ? '#475460' : '#3a4651'); }
  plot.rect(0, ground, w, 1, '#1a232e');
  for (let k = 1, y = ground; y < h; k++) { y = ground + k * k * 5; if (y < h) plot.rect(0, y, w, 1, '#2f3a45'); } for (let k = -14; k <= 14; k++) plot.line([w / 2 + k * 26, ground], [w / 2 + k * 64, h], [1, 1], '#2f3a45');
};
const hose = (plot, from, to, sag, tones) => { let last = null; for (let i = 0; i <= 60; i++) { const t = i / 60, p = [from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t + Math.sin(t * Math.PI) * sag]; if (last) { plot.line(last, p, [6, 6], tones[0]); } last = p; } last = null; for (let i = 0; i <= 60; i++) { const t = i / 60, p = [from[0] + (to[0] - from[0]) * t, from[1] - 1 + (to[1] - from[1]) * t + Math.sin(t * Math.PI) * sag]; if (last) plot.line(last, p, [2, 2], tones[1]); last = p; } };
const bottles = (plot, x, y) => { plot.rect(x, y, 58, 4, '#8b98a6'); plot.rect(x, y + 4, 58, 2, '#4a5563'); [[4, 15, '#b8e04c'], [15, 10, '#e2483a'], [25, 18, '#6fd0c8'], [44, 12, '#c58cf0']].forEach(([dx, tall, colour]) => { plot.rect(x + dx, y - tall, 7, tall, '#c9dbe0'); plot.rect(x + dx + 1, y - tall * .6, 5, tall * .6, colour); }); };
export const hoseAt = ({ pods, mid }, side, t) => { const x = pods[side].x + (side === 'a' ? 30 : -30), y = pods[side].top - 3, to = [mid.x + (side === 'a' ? -14 : 14), mid.top]; return [x + (to[0] - x) * t, y + (to[1] - y) * t + Math.sin(t * Math.PI) * mid.sag]; };

export const roomOf = (plan, lit) => {
  const { w, h, ground, pods, mid } = plan, plot = new Plot({ left: 0, right: w, top: 0, bottom: h });
  wall(plot, w, ground); floor(plot, w, h, ground); if (plan.shelf) bottles(plot, ...plan.shelf);
  // the round plate the new animal stands on, and light from the lamp over it
  if (lit) for (let y = mid.top + 8; y < mid.floor + 5; y++) { const half = 18 + (y - mid.top) * (mid.half - 18) / (mid.floor - mid.top); for (let x = Math.floor(mid.x - half); x < mid.x + half; x++) if (bayer(x, y) < .3) plot.dot(x, y, y < ground ? '#5b7285' : '#8496a0'); }
  for (let k = 7; k >= 0; k--) { const half = mid.half; for (let x = -half; x <= half; x++) { const up = Math.sqrt(1 - (x / half) ** 2) * 9; plot.rect(mid.x + x, mid.floor - up + k, 1, k ? 2 : up * 2, k ? '#27313c' : Math.abs(x) > half - 6 || up < 2 ? '#8d9dab' : '#66788a'); } }
  for (const side of ['a', 'b']) { const [x0, y0] = hoseAt(plan, side, 0), [x1, y1] = hoseAt(plan, side, 1); hose(plot, [x0, y0], [x1, y1], mid.sag, ['#1b232d', lit ? '#6b7d8d' : '#45535f']); }
  plot.rect(mid.x - 20, mid.top - 8, 40, 10, '#3f4c5a'); plot.rect(mid.x - 20, mid.top - 8, 40, 2, '#8d9dab'); plot.rect(mid.x - 14, mid.top + 2, 28, 5, '#27313c'); plot.rect(mid.x - 11, mid.top + 5, 22, 2, lit ? '#fff3b8' : '#46535f');
  for (const side of ['a', 'b']) {
    const { x, top, foot } = pods[side], tones = lit === true || lit === side ? LIQUID[side].on : LIQUID.off;
    for (let y = top; y < foot; y++) for (let i = -GLASS; i <= GLASS; i++) { const edge = (Math.abs(i) / GLASS) ** 7; plot.dot(x + i, y, Math.abs(i) > GLASS - 2 || (edge > .3 && edge > bayer(x + i, y)) ? tones[0] : (y - top) / (foot - top) * 1.5 - .6 > bayer(x + i, y) ? tones[2] : tones[1]); }
    metal(plot, x - GLASS - 5, top - 10, GLASS * 2 + 11, 11); metal(plot, x - GLASS - 7, foot, GLASS * 2 + 15, plan.base);
    plot.rect(x - GLASS - 1, top, 1, foot - top, '#1b232d'); plot.rect(x + GLASS + 1, top, 1, foot - top, '#1b232d');
    if (lit === false) { plot.line([x + 12, top + 1], [x + 24, top + 22], [1, 1], '#7b8d9a'); plot.line([x + 24, top + 22], [x + 15, top + 38], [1, 1], '#7b8d9a'); plot.line([x + 24, top + 22], [x + 38, top + 30], [1, 1], '#7b8d9a'); }
  }
  const canvas = makeCanvas(w, h); canvas.getContext('2d').putImageData(new ImageData(plot.pixels, w, h), 0, 0); return canvas;
};
