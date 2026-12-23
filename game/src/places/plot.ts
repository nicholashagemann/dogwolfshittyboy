// A plain grid of pixels to paint a place on. It is wider and taller than the screen, so the camera can pull back.
export type Bounds = Readonly<Record<'left' | 'right' | 'top' | 'bottom', number>>;
// What is always painted, the same on every screen. A wider or a taller screen gets more of it on every side.
export const WORLD: Bounds & Readonly<Record<'w' | 'h' | 'floor' | 'middle' | 'horizon', number>> = { left: -40, right: 680, top: 0, bottom: 450, w: 720, h: 450, floor: 357, middle: 320, horizon: 317 };
export type Tones = readonly string[]; // dark to light
export type Random = () => number;

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
export const bayer = (x: number, y: number): number => (BAYER[(y & 3) * 4 + (x & 3)] ?? 0) / 16;
export const hash = (x: number, y = 0): number => {
  const value = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return value - Math.floor(value);
};

const RGB = new Map<string, readonly number[]>();
const rgb = (code: string): readonly number[] => {
  const known = RGB.get(code);
  if (known !== undefined) return known;
  const made = [1, 3, 5].map((i) => Number.parseInt(code.slice(i, i + 2), 16));
  RGB.set(code, made);
  return made;
};

export class Plot {
  readonly left: number;
  readonly right: number;
  readonly top: number;
  readonly bottom: number;
  readonly w: number;
  readonly h: number;
  readonly pixels: Uint8ClampedArray<ArrayBuffer>;

  constructor({ left, right, top, bottom }: Bounds = WORLD) {
    [this.left, this.right, this.top, this.bottom] = [left, right, top, bottom];
    [this.w, this.h] = [right - left, bottom - top];
    this.pixels = new Uint8ClampedArray(this.w * this.h * 4);
  }

  dot(x: number, y: number, colour: string | undefined): void {
    const [left, top] = [Math.floor(x) - this.left, Math.floor(y) - this.top];
    if (colour === undefined || left < 0 || top < 0 || left >= this.w || top >= this.h) return;
    this.pixels.set(rgb(colour), (top * this.w + left) * 4);
    this.pixels[(top * this.w + left) * 4 + 3] = 255;
  }

  rect(x: number, y: number, w: number, h: number, colour: string | undefined): void {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.dot(x + i, y + j, colour);
  }

  // Bands of colour that melt into each other. The sky goes on above the top of the world, and the ground below its foot.
  fade(colours: Tones, top: number, bottom: number): void {
    for (let y = top; y < bottom; y++)
      for (let x = this.left; x < this.right; x++) {
        const value = ((y - top) / (bottom - top)) * (colours.length - 1);
        this.dot(x, y, colours[Math.floor(value) + Number(value % 1 > bayer(x, y))]);
      }
    if (top === WORLD.top) this.rect(this.left, this.top, this.w, WORLD.top - this.top, colours[0]);
    if (bottom === WORLD.bottom) this.rect(this.left, WORLD.bottom, this.w, this.bottom - WORLD.bottom, colours.at(-1));
  }

  // Round masses lit from the upper left: leaves, clouds, bushes and boulders are all made of these.
  clump(balls: readonly (readonly [number, number, number])[], colours: Tones, { rough = 0.35, flat = 1 } = {}): void {
    const [xs, ys] = [balls.flatMap(([x, , r]) => [x - r, x + r]), balls.flatMap(([, y, r]) => [y - r * flat, y + r * flat])];
    for (let y = Math.floor(Math.min(...ys)); y <= Math.max(...ys); y++)
      for (let x = Math.floor(Math.min(...xs)); x <= Math.max(...xs); x++) {
        const light = this.lit(balls, x, y, flat);
        if (light === null) continue;
        const tone = (light + (hash(x >> 1, y >> 1) - 0.5) * rough + 0.75) * 0.56 * colours.length;
        this.dot(x, y, colours[Math.max(0, Math.min(colours.length - 1, Math.floor(tone)))]);
      }
  }

  private lit(balls: readonly (readonly [number, number, number])[], x: number, y: number, flat: number): number | null {
    let [front, light] = [0, 0];
    for (const [cx, cy, r] of balls) {
      const [u, v] = [(x + 0.5 - cx) / r, (y + 0.5 - cy) / (r * flat)];
      const edge = 1 - u * u - v * v;
      if (edge <= 0 || Math.sqrt(edge) * r <= front) continue;
      front = Math.sqrt(edge) * r;
      light = -0.4 * u - 0.7 * v + 0.35 * Math.sqrt(edge);
    }
    return front === 0 ? null : light;
  }

  // A branch, a crack or a vine: a line that can thin out.
  line([x0, y0]: readonly [number, number], [x1, y1]: readonly [number, number], [from, to]: readonly [number, number], colour: string): void {
    const steps = Math.ceil(Math.hypot(x1 - x0, y1 - y0)) + 1;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const w = Math.max(1, Math.round(from + (to - from) * t));
      this.rect(x0 + (x1 - x0) * t - w / 2, y0 + (y1 - y0) * t, w, w > 2 ? 2 : 1, colour);
    }
  }
}
