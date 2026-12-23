import { geneOf, reachOf, SHEET } from '../art/animal.ts';
import { hoseAt, PLATE } from '../places/lab.ts';
import { bayer, hash, Plot } from '../places/plot.ts';
import type { Creature } from '../rules/creature.ts';
import { statOf } from '../rules/creature.ts';
import { STATS } from '../rules/species.ts';
import type { Stat } from '../rules/species.ts';
import { CREAM, GOLD, INK, makeCanvas } from './brush.ts';
import type { Pen } from './pen.ts';
import { edgeOf, paintPill, skin } from './pill.ts';
import type { Box, Touch } from './pill.ts';
import { crisp, fitIn, glowOf, stillOf } from './pods.ts';

// The making of a cross nobody has seen yet. Belongs in game/src/ui/. Everything here is a picture of t, from 0 to 1, and keeps nothing.
// t = 0 and t = 1 are complete still pictures. In calm mode show t = 1 only.
export const TICKS = 36; // the length it is drawn for
const span = (f: number, from: number, to: number): number => Math.max(0, Math.min(1, (f - from) / (to - from)));
const soft = (t: number): number => t * t * (3 - 2 * t);
const canvasOf = (plot: Plot): HTMLCanvasElement => {
  const canvas = makeCanvas(plot.w, plot.h);
  canvas.getContext('2d')?.putImageData(new ImageData(plot.pixels, plot.w, plot.h), 0, 0);
  return canvas;
};

// ---------- the glass in the middle ----------
// frames: the glass comes down 0-5, the pods run dry 3-15, it fills 6-18, something grows in it 10-27, the glass cracks 21-27, it bursts 27-30, there it stands 30-36
const GLASS = { half: 52, top: PLATE.lamp + 8, foot: PLATE.floor + 3 } as const;
const [WIDE, HIGH] = [GLASS.half * 2 + 1, GLASS.foot - GLASS.top];
const BREW = [['#1f6a4e', '#2f8a62', '#7ff0b0'], ['#1c5f74', '#2a7f93', '#8cf0e8'], ['#5b2a6a', '#8a3f8f', '#f09ad8']] as const; // the left pod, the right pod, and both together
export const drainAt = (t: number): number => span(t * TICKS, 3, 15); // hand this to the pods

const brewIn = (plot: Plot, f: number): void => {
  const level = HIGH * (1 - 0.93 * soft(span(f, 6, 18)));
  const mixed = span(f, 11, 21);
  for (let y = Math.floor(level); y < HIGH; y++) {
    for (let x = 0; x < WIDE; x++) {
      const sway = Math.sin(y / 9 + f * 0.7) * 9 + Math.sin(y / 5 - f) * 4;
      const kind = bayer(x + 1, y + 2) < mixed ? 2 : Number(x + sway > GLASS.half);
      const deep = (y / HIGH) * 1.4 - 0.45 > bayer(x, y);
      const swirl = Math.sin(x / 7 + Math.sin(y / 8 + f * 0.5) * 2.4 - f * 0.9) > 0.86;
      const tones = BREW[kind as 0 | 1 | 2];
      plot.dot(x, y, tones[y < level + 2 || swirl ? 2 : deep ? 0 : 1]);
    }
  }
  for (let i = 0; i < 16; i++) { // bubbles
    const y = HIGH - ((f * (2 + hash(i) * 3) + hash(i, 4) * HIGH) % HIGH);
    if (y > level + 3) plot.rect(Math.round(7 + hash(i, 9) * (WIDE - 16)), Math.round(y), 1 + (i % 3), 1 + (i % 3), '#fbd8ff');
  }
};
// It could still become anything: a dark lump with a beating heart, more eyes than it needs, and legs that try themselves out.
const lump = (plot: Plot, f: number): void => {
  const size = 27 * soft(span(f, 10, 24)) * (1 + 0.07 * Math.sin(f * 1.9));
  if (size < 1) return;
  const [cx, cy] = [GLASS.half, HIGH * 0.57];
  const edge = (a: number): number => size * (1 + 0.2 * Math.sin(a * 3 + f * 0.6) + 0.14 * Math.sin(a * 5 - f * 0.9));
  for (let y = -44; y <= 40; y++) {
    for (let x = -44; x <= 44; x++) {
      const inside = edge(Math.atan2(y, x)) - Math.hypot(x, y * 1.15);
      if (inside > 0) plot.dot(cx + x, cy + y, inside < 1.6 ? '#150a20' : inside < 5 && x + y < 0 ? '#7a3f74' : '#3a1a40');
    }
  }
  for (const [i, turn] of [2.4, 1.9, 1.2, 0.7, -0.35].entries()) { // legs, or a neck, or a tail
    const long = size * (0.95 + 0.5 * Math.abs(Math.sin(f * 0.8 + i * 2.1)));
    for (let k = size * 0.6; k < size * 0.6 + long; k++) {
      const a = turn + Math.sin(f * 0.7 + i + k / 11) * 0.28;
      const thick = Math.max(2, Math.round(6 - (k / size) * 2));
      plot.rect(Math.round(cx + Math.cos(a) * k - thick / 2), Math.round(cy + Math.sin(a) * k - thick / 2), thick, thick, '#3a1a40');
    }
  }
  const beat = f % 5 < 2 ? '#ff5a6e' : '#a82a4c';
  plot.rect(cx - 3, cy + 2, 6, 5, beat);
  plot.rect(cx - 2, cy + 7, 4, 2, beat);
  for (const [i, [dx, dy, r]] of ([[9, -11, 4], [-8, -13, 3], [17, 1, 2], [-16, -2, 3]] as const).entries()) {
    if (f < 15 + i * 2.5) continue;
    const [x, y] = [Math.round(cx + (dx * size) / 27), Math.round(cy + (dy * size) / 27)];
    plot.rect(x - r, y - r + 1, r * 2, r * 2 - 2, CREAM);
    plot.rect(x - r + 1, y - r, r * 2 - 2, r * 2, CREAM);
    const look = Math.round(Math.sin(f * 0.5 + i) * (r - 1.5));
    plot.rect(x + look - 1, y - 1, 2, 3, INK);
  }
};
const CRACKS = [[[8, 20], [24, 34], [19, 52], [36, 66]], [[96, 12], [80, 30], [88, 47], [70, 62]], [[24, 34], [44, 28]], [[80, 30], [62, 22]], [[36, 66], [30, 84]], [[70, 62], [78, 82]]] as const;
const glassAt = (f: number): HTMLCanvasElement => {
  const plot = new Plot({ left: 0, right: WIDE, top: 0, bottom: HIGH });
  brewIn(plot, f);
  lump(plot, f);
  for (const [i, line] of CRACKS.entries()) if (f >= 21 + i) for (let k = 1; k < line.length; k++) {
    const [from, to] = [line[k - 1], line[k]];
    if (from !== undefined && to !== undefined) plot.line(from, to, [1, 1], '#fffbe0');
  }
  return canvasOf(plot);
};
const paintGlass = (pen: Pen, f: number): void => {
  const down = Math.round(HIGH * soft(span(f, 0, 5)));
  if (down === 0) return;
  const shake = f >= 20 ? Math.round(Math.sin(f * 2.6) * 1.4) : 0;
  const left = PLATE.x - GLASS.half + shake;
  const { context } = pen;
  context.save();
  context.beginPath();
  context.rect(left - 3, GLASS.top - 2, WIDE + 6, down + 4);
  context.clip();
  if (f >= 6) pen.picture(glassAt(f), [left, GLASS.top, WIDE, HIGH]);
  if (f >= 5 && f < 18) for (const side of [0, 1] as const) pen.rect(PLATE.x - 5 + side * 6 + (f % 2), GLASS.top, 4, HIGH * (1 - 0.93 * soft(span(f, 6, 18))) + 2, glowOf(side)); // it runs in from above
  pen.rect(left, GLASS.top, WIDE, HIGH, 'rgba(190,240,255,.10)');
  pen.rect(left - 1, GLASS.top, 2, HIGH, '#b9dfea');
  pen.rect(left + WIDE - 1, GLASS.top, 2, HIGH, '#b9dfea');
  pen.rect(left + 6, GLASS.top + 6, 3, HIGH - 18, 'rgba(230,255,250,.5)');
  pen.rect(left + 11, GLASS.top + 6, 1, HIGH - 34, 'rgba(230,255,250,.3)');
  pen.rect(left - 3, GLASS.top + down - 3, WIDE + 6, 4, '#27313c');
  pen.rect(left - 3, GLASS.top + down - 3, WIDE + 6, 1, '#8d9dab');
  context.restore();
};
const paintHoses = (pen: Pen, f: number): void => {
  if (f < 2 || f > 18) return;
  for (const side of [0, 1] as const) for (let k = 0; k < 40; k++) {
    const t = k / 39;
    if (t > span(f, 2, 6) || t < span(f, 14, 18)) continue;
    const [x, y] = hoseAt(side, t);
    const lumpy = Math.sin(t * 22 - f * 1.7) > 0.2 ? 2 : 0; // gulp after gulp
    pen.rect(Math.round(x) - 1, Math.round(y) - lumpy / 2, 5, 4 + lumpy, glowOf(side));
  }
};
const FLASHES = new Map<number, HTMLCanvasElement>();
const flashOf = (bright: number): HTMLCanvasElement => { // light in dots, thinner towards its edge
  const known = FLASHES.get(bright);
  if (known !== undefined) return known;
  const plot = new Plot({ left: -110, right: 110, top: -75, bottom: 75 });
  for (let y = -75; y < 75; y++) for (let x = -110; x < 110; x++) if (bayer(x + 200, y + 200) < (1 - Math.hypot(x / 110, y / 75)) * 2.6 * bright) plot.dot(x, y, '#fffbe0');
  const canvas = canvasOf(plot);
  FLASHES.set(bright, canvas);
  return canvas;
};
const SHARDS = Array.from({ length: 26 }, (_, i) => ({ a: hash(i) * Math.PI * 2, v: 3 + hash(i, 3) * 7, size: 1 + Math.floor(hash(i, 5) * 3), wet: i % 3 === 0 }));
const paintBurst = (pen: Pen, f: number): void => {
  const since = f - 27;
  if (since < 0) return;
  for (const { a, v, size, wet } of SHARDS) {
    const [x, y] = [PLATE.x + Math.cos(a) * (40 + v * since), GLASS.top + HIGH / 2 + Math.sin(a) * (30 + v * since * 0.6) + since * since * 1.3];
    if (y < PLATE.floor + 14 && f < TICKS) pen.rect(Math.round(x), Math.round(y), size, size + 1, wet ? '#f09ad8' : '#d9f4fb');
  }
  const left = 1 - span(f, 28, 36); // the rest runs off the plate
  if (left > 0) for (let i = -6; i <= 6; i++) pen.rect(PLATE.x + i * 11 - 4, PLATE.floor + 4 + (i * i) / -9, 9 * left, 2, i % 2 === 0 ? '#8a3f8f' : '#f09ad8');
  const bright = [0.95, 1, 0.75, 0.4, 0.15][Math.floor(since)];
  if (bright === undefined) return;
  pen.picture(flashOf(bright), [PLATE.x - 110, 14, 220, 150]);
};

const WHITE = new Map<HTMLCanvasElement, HTMLCanvasElement>();
const whiteOf = (still: HTMLCanvasElement): HTMLCanvasElement => {
  const known = WHITE.get(still);
  if (known !== undefined) return known;
  if (WHITE.size > 8) WHITE.clear();
  const canvas = makeCanvas(still.width, still.height);
  const context = canvas.getContext('2d');
  if (context !== null) {
    context.drawImage(still, 0, 0);
    Object.assign(context, { globalCompositeOperation: 'source-in', fillStyle: '#fffbe0' });
    context.fillRect(0, 0, canvas.width, canvas.height);
  }
  WHITE.set(still, canvas);
  return canvas;
};
type Placed = { readonly left: number; readonly top: number; readonly size: number };
const placeOf = (pen: Pen, creature: Creature): Placed => {
  const { x, lamp, floor, half } = PLATE;
  const reach = reachOf(geneOf(creature));
  const size = crisp(pen, fitIn(reach, [half * 2 + 40, floor - lamp - 12]));
  return { size, left: x + Math.round(((reach.back - reach.front) / 2) * size) - SHEET.x * size, top: floor - 1 - SHEET.y * size };
};
// rolled is not looked at before the glass bursts.
export type Making = { readonly t: number; readonly rolled: Creature | null; readonly tick: number };
export const paintMaking = (pen: Pen, { t, rolled, tick }: Making): void => {
  const f = Math.min(TICKS, Math.floor(t * TICKS + 0.001));
  paintHoses(pen, f);
  if (f < 27) paintGlass(pen, f);
  if (rolled !== null && f >= 28) {
    const still = stillOf(rolled, tick);
    const { left, top, size } = placeOf(pen, rolled);
    pen.picture(f < 31 ? whiteOf(still) : still, [left, top, SHEET.w * size, SHEET.h * size]);
  }
  paintBurst(pen, f);
};

// ---------- sent back: it melts, and the plate drinks it ----------
export const paintRejected = (pen: Pen, { t, rolled, tick }: Making): void => {
  if (rolled === null || t >= 1) return;
  const still = stillOf(rolled, t > 0 ? 3 : tick);
  const { left, top, size } = placeOf(pen, rolled);
  const { context } = pen;
  const floor = PLATE.floor;
  context.save();
  context.beginPath();
  context.rect(0, 0, 480, floor + 1);
  context.clip();
  context.imageSmoothingEnabled = false;
  for (let x = 0; x < SHEET.w; x += 2) { // strip by strip, each at its own speed
    const late = hash(x >> 1, 2) * 0.3 + 0.12 * Math.sin(x / 7);
    const sunk = soft(Math.max(0, Math.min(1, (t * 1.45 - late) / 1.25)));
    context.drawImage(still, x, 0, 2, SHEET.y, left + x * size, top + SHEET.y * size * sunk, 2 * size, SHEET.y * size * (1 - sunk * 0.35));
  }
  context.restore();
  const wide = Math.sin(Math.PI * Math.min(1, t * 1.15)) * 62;
  for (let i = -Math.round(wide); i < wide; i += 2) {
    const deep = Math.sqrt(1 - (i / wide) ** 2) * 5;
    pen.rect(PLATE.x + i, floor + 1 - deep, 2, deep * 2, (i + Math.round(t * 40)) % 14 < 3 ? '#f09ad8' : '#7a3f74');
  }
  for (let i = 0; i < 7; i++) if (wide > 12) pen.rect(Math.round(PLATE.x + (hash(i) - 0.5) * wide * 1.6), Math.round(floor - 2 - ((t * 60 + i * 9) % 22)), 2, 2, '#fbd8ff');
};

// ---------- what it will probably be ----------
export type Range = readonly [low: number, high: number];
export type Likely = Readonly<Record<Stat, Range>>;
export type Forecast = { readonly at: readonly [x: number, y: number]; readonly likely: Likely; readonly rolled: Creature | null; readonly chance?: ReadonlySet<Stat> }; // chance: stats the player left to luck
const STEP = 5.4;
const corner = ([x, y]: readonly [number, number], i: number, far: number): readonly [number, number] => [x + Math.sin((i / 6) * Math.PI * 2) * far * STEP, y - Math.cos((i / 6) * Math.PI * 2) * far * STEP];
const NAMES = [[0, -40, 'middle'], [33, -23, 'left'], [33, 11, 'left'], [0, 29, 'middle'], [-33, 11, 'right'], [-33, -23, 'right']] as const;
export const paintLikely = (pen: Pen, { at, likely, rolled, chance }: Forecast): void => {
  const { context } = pen;
  const [x, y] = at;
  const trace = (far: (stat: Stat) => number): void => {
    for (const [i, stat] of STATS.entries()) {
      const [px, py] = corner(at, i, far(stat));
      if (i === 0) context.moveTo(px, py); else context.lineTo(px, py);
    }
    context.closePath();
  };
  pen.slab([x - 87, y - 43, 174, 87], INK, 8);
  pen.ring([x - 87, y - 43, 174, 87], '#5a7f92', 8, 1);
  context.lineJoin = 'round';
  for (const [ring, colour] of [[6, '#4a5f78'], [4, '#33455c'], [2, '#33455c']] as const) {
    context.beginPath();
    trace(() => ring);
    Object.assign(context, { strokeStyle: colour, lineWidth: 1 });
    context.stroke();
  }
  const faint = rolled === null ? 1 : 0.35;
  context.save();
  context.globalAlpha = faint;
  context.beginPath(); // certain
  trace((stat) => likely[stat][0]);
  context.fillStyle = 'rgba(255,210,104,.42)';
  context.fill();
  context.beginPath(); // possible
  trace((stat) => likely[stat][1]);
  trace((stat) => likely[stat][0]);
  context.fillStyle = 'rgba(143,224,232,.38)';
  context.fill('evenodd');
  for (const [which, colour] of [[1, '#8fe0e8'], [0, GOLD]] as const) {
    context.beginPath();
    trace((stat) => likely[stat][which]);
    Object.assign(context, { strokeStyle: colour, lineWidth: 1 });
    context.stroke();
  }
  context.restore();
  if (rolled !== null) {
    context.beginPath();
    trace((stat) => Math.min(6.6, statOf(rolled, stat)));
    Object.assign(context, { fillStyle: 'rgba(111,220,134,.6)', strokeStyle: '#a5f5b4', lineWidth: 1.5 });
    context.fill();
    context.stroke();
  }
  for (const [i, stat] of STATS.entries()) {
    const [low, high] = likely[stat];
    if (rolled === null && low === high) {
      const [px, py] = corner(at, i, low);
      pen.rect(Math.round(px) - 1.5, Math.round(py) - 1.5, 3, 3, '#ffffff');
    }
    const [dx, dy, align] = NAMES[i] ?? [0, 0, 'middle'];
    const value = rolled === null ? (low === high ? `${low}` : `${low}-${high}`) : `${statOf(rolled, stat)}`;
    const name = `${stat} ${value}`;
    pen.text(name, x + dx, y + dy, rolled === null ? CREAM : '#a5f5b4', { align, size: 0.85 });
    if (rolled === null && chance?.has(stat)) { // luck decides
      const wide = pen.width(name, { size: 0.85 });
      const from = { left: 0, middle: wide / 2, right: wide }[align];
      paintDie(pen, x + dx - from + (align === 'right' ? -10 : wide + 3), y + dy + 1);
    }
  }
};
const paintDie = (pen: Pen, x: number, y: number): void => {
  pen.slab([x, y, 7, 7], GOLD, 1.5);
  for (const [dx, dy] of [[1.5, 1.5], [3, 3], [4.5, 4.5]] as const) pen.rect(x + dx, y + dy, 1, 1, INK);
};

// ---------- power: three makings, then none ----------
export type Power = { readonly power: 0 | 1 | 2 | 3; readonly using: number | null; readonly tick: number }; // using: from 0 to 1 while the last lit cell is being used up; power still counts it
const METER = [307, 58] as const;
export const paintPower = (pen: Pen, { power, using, tick }: Power): void => {
  const [x, y] = METER;
  pen.rect(x + 19, y - 24, 2, 22, '#1b232d'); // the cable to the hoses
  pen.slab([x - 1, y - 3, 42, 33], INK, 3);
  pen.slab([x, y - 2, 40, 31], '#3f4c5a', 3);
  pen.rect(x + 2, y - 2, 36, 1, '#8d9dab');
  for (let i = 0; i < 3; i++) {
    const left = x + 4 + i * 11.5;
    const lit = i < power;
    const going = lit && i === power - 1 && using !== null;
    const full = lit ? (going ? 1 - soft(using) : 1) : 0;
    pen.rect(left + 2, y + 1, 5, 2, '#8d9dab');
    pen.rect(left, y + 3, 9, 22, '#161f28');
    const high = Math.round(20 * full);
    if (high > 0) {
      const flicker = going && Math.floor(using * 12) % 3 === 1;
      pen.rect(left + 1, y + 24 - high, 7, high, flicker ? '#fffbe0' : '#2f8a62');
      pen.rect(left + 1, y + 24 - high, 7, 1, '#9cf5b8');
      pen.rect(left + 2, y + 24 - high + 2, 1.5, Math.max(0, high - 4), '#9cf5b8');
      const up = (tick * 0.8 + i * 5) % 18;
      if (up < high - 3) pen.rect(left + 5, Math.round(y + 22 - up), 1, 1, '#d6ffe2');
    } else pen.rect(left + 3.5, y + 13, 2, 2, i === 0 && power === 0 && tick % 12 < 6 ? '#ff5c66' : '#5a2430');
  }
  if (using !== null && using > 0 && using < 1) pen.rect(x + 18, y - 2 - Math.round(using * 20) % 22, 4, 4, '#9cf5b8'); // it goes up the cable
};

// Over the room 'pods without power': only the red lamp is left.
let gloom: HTMLCanvasElement | null = null;
const gloomOf = (): HTMLCanvasElement => {
  if (gloom !== null) return gloom;
  const plot = new Plot({ left: 0, right: 480, top: 0, bottom: 270 });
  for (let y = 16; y < 270; y++) for (let x = 0; x < 480; x++) {
    const far = Math.hypot(x - PLATE.x, (y - PLATE.lamp) * 1.15) / 150;
    if (far < 1 && bayer(x, y) < (1 - far) * 0.42) plot.dot(x, y, '#7a1f2c');
    else if (bayer(x + 2, y + 1) < Math.min(0.62, 0.2 + far * 0.3)) plot.dot(x, y, '#0d0a1c');
  }
  gloom = canvasOf(plot);
  return gloom;
};
export const paintNoPower = (pen: Pen, tick: number, calm: boolean): void => { // under the pods and the buttons
  pen.picture(gloomOf(), [0, 0, 480, 270]);
  const on = calm || tick % 24 < 14;
  pen.slab([PLATE.x - 7, PLATE.lamp - 1, 14, 9], INK, 4);
  pen.slab([PLATE.x - 6, PLATE.lamp, 12, 7], on ? '#ff5c66' : '#6a2230', 3.5);
  if (on) pen.rect(PLATE.x - 3, PLATE.lamp + 1, 4, 1.5, '#ffd0c8');
};

// ---------- sending it back ----------
const REJECT = skin('#8a3a6a', '#4a1a3a');
export const paintReject = (pen: Pen, box: Box, touch: Touch): void => { // the plate's own drain, and what goes down it
  const face = paintPill(pen, box, REJECT, touch, ([x, y, w, h]) => {
    const foot = y + h;
    for (let i = 0; i < w; i += 2) pen.rect(x + i, foot - 3 - Math.round(1.5 + 1.5 * Math.sin(i / 6)), 2, 9, '#6a2a52');
    for (const [dx, low] of [[9, 7], [14, 11], [w - 17, 9], [w - 11, 6]] as const) {
      pen.rect(x + dx, y, 3, low, '#f09ad8');
      pen.rect(x + dx - 0.5, y + low - 1, 4, 2.5, '#f09ad8');
      pen.rect(x + dx + 0.5, y, 1, low - 1, '#fbd8ff');
    }
  });
  pen.text('reject', face[0] + face[2] / 2, face[1] + face[3] / 2 - 3.6, REJECT.ink, { align: 'middle', edge: edgeOf(REJECT) });
};
