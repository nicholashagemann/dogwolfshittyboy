import { draw, geneOf, reachOf, SHEET, woundsOf } from '../art/animal.ts';
import { legsOf } from '../rules/creature.ts';
import type { Fighter } from '../rules/fight.ts';
import type { SpeciesId } from '../rules/species.ts';
import { drawPicture, dull, keep, mix } from './dots.ts';
import type { PictureId } from './dots.ts';

// Retreat and Flee: your own animal's behind, looking back and sweating (Nick's choice, 28i). Its parts say which tail, feet and ears it has, and its picture says which colours.
type Head = 'horns' | 'antlers' | 'spikes' | 'ears' | 'rounds' | 'flaps' | 'long';
type Tail = 'tassel' | 'bush' | 'plume' | 'rope' | 'curl' | 'stub';
type Feet = 'hoof' | 'paw' | 'sole';
type Build = readonly [Head, Tail, Feet];
const BUILDS: Readonly<Record<SpeciesId, Build>> = {
  dog: ['flaps', 'bush', 'paw'], cat: ['ears', 'rope', 'paw'], horse: ['ears', 'bush', 'hoof'], bull: ['horns', 'tassel', 'hoof'], goat: ['spikes', 'stub', 'hoof'], pig: ['ears', 'curl', 'hoof'],
  wolf: ['ears', 'bush', 'paw'], moose: ['antlers', 'stub', 'hoof'], skunk: ['rounds', 'plume', 'paw'], porcupine: ['rounds', 'stub', 'paw'], boar: ['ears', 'tassel', 'hoof'], opossum: ['rounds', 'rope', 'paw'], irishelk: ['antlers', 'stub', 'hoof'],
  grizzly: ['rounds', 'stub', 'paw'], cougar: ['ears', 'rope', 'paw'], bighorn: ['spikes', 'stub', 'hoof'], lynx: ['ears', 'stub', 'paw'], bison: ['horns', 'tassel', 'hoof'], wombat: ['rounds', 'stub', 'paw'], smilodon: ['rounds', 'stub', 'paw'],
  tiger: ['rounds', 'rope', 'paw'], gorilla: ['rounds', 'stub', 'paw'], anteater: ['rounds', 'plume', 'paw'], armadillo: ['long', 'rope', 'paw'], spidermonkey: ['rounds', 'rope', 'paw'], capybara: ['rounds', 'stub', 'paw'], gigantopithecus: ['rounds', 'stub', 'paw'],
  lion: ['rounds', 'tassel', 'paw'], hyena: ['rounds', 'bush', 'paw'], giraffe: ['spikes', 'tassel', 'hoof'], cheetah: ['rounds', 'rope', 'paw'], camel: ['ears', 'tassel', 'hoof'], elephant: ['flaps', 'tassel', 'sole'], daeodon: ['ears', 'tassel', 'hoof'],
  polarbear: ['rounds', 'stub', 'paw'], muskox: ['horns', 'stub', 'hoof'], wolverine: ['rounds', 'bush', 'paw'], hare: ['long', 'stub', 'paw'], arcticfox: ['ears', 'bush', 'paw'], snowleopard: ['rounds', 'rope', 'paw'], mammoth: ['flaps', 'tassel', 'sole'],
  hippo: ['rounds', 'stub', 'sole'], rhino: ['ears', 'tassel', 'sole'], buffalo: ['horns', 'tassel', 'hoof'], honeybadger: ['rounds', 'bush', 'paw'], sable: ['spikes', 'tassel', 'hoof'], zebra: ['ears', 'tassel', 'hoof'], megatherium: ['rounds', 'bush', 'paw'],
};

// The colour there is most of around a point of the animal, leaving out its dark outline.
const DARK = 34;
const REACH = 11;
const colourAt = (pixels: Uint8ClampedArray, i: number): string | null => {
  const [r = 0, g = 0, b = 0, there = 0] = pixels.subarray(i * 4, i * 4 + 4);
  return there === 0 || r * 0.3 + g * 0.59 + b * 0.11 < DARK ? null : `#${[r, g, b].map((value) => value.toString(16).padStart(2, '0')).join('')}`;
};
const commonest = (pixels: Uint8ClampedArray, [cx, cy]: readonly [number, number]): string => {
  const seen = new Map<string, number>();
  for (let y = Math.max(0, cy - REACH); y <= Math.min(SHEET.h - 1, cy + REACH); y++) {
    for (let x = Math.max(0, cx - REACH); x <= Math.min(SHEET.w - 1, cx + REACH); x++) {
      const colour = colourAt(pixels, y * SHEET.w + x);
      if (colour !== null) seen.set(colour, (seen.get(colour) ?? 0) + 1);
    }
  }
  return [...seen].toSorted((a, b) => b[1] - a[1])[0]?.[0] ?? '#6a5a5e';
};
type Coat = Readonly<Record<string, string>>;
// The markers in the layers, and what they stand for: coat, its shade, its light, the outline, a foot, its pads and a stripe.
const coatOf = (c: string, feet: Feet): Coat => ({
  '#010101': c, '#020202': mix(c, '#1a0a1e', 0.34), '#030303': mix(c, '#ffe8c8', 0.26), '#040404': mix(c, '#120810', 0.82),
  '#050505': { hoof: '#3a2a24', paw: mix(c, '#f4dcd0', 0.55), sole: mix(c, '#1a0a1e', 0.2) }[feet], '#060606': '#4a3040', '#070707': mix(c, '#fff8ea', 0.3),
});
const WHITE_STRIPE: ReadonlySet<SpeciesId> = new Set(['skunk', 'honeybadger']);
const onSheet = ([across, up]: readonly [number, number]): readonly [number, number] => [Math.round(SHEET.x + across), Math.round(SHEET.y - up)];
export const coloursFrom = (self: Fighter): { readonly coat: string; readonly tail: string } => {
  const gene = geneOf(self.creature, woundsOf(self));
  const pixels = draw(gene, { tick: 0 });
  const { spots } = reachOf(gene);
  return { coat: commonest(pixels, onSheet(spots.body)), tail: commonest(pixels, onSheet(spots.tail)) };
};
const SKY = '#8a6a3c';
export const LEAVING = [SKY, '#523c1e'] as const;
export const rearOf = (self: Fighter, [w, h]: readonly [number, number], shut: boolean): HTMLCanvasElement => {
  const { genome: { head, body, legs, tail }, mutations, secret } = self.creature;
  const size = w > 150 ? 'big' : 'small';
  return keep(['rear', head, body, legs, tail, secret, ...mutations, '-', ...woundsOf(self), w, h, shut].join(' '), [w, h], (context) => {
    const colours = coloursFrom(self);
    const feet = BUILDS[legsOf(self.creature).hind][2];
    const paint = (id: PictureId, coat: Coat): void => {
      const from = h - (size === 'big' ? 82 : 48);
      drawPicture(id, (x, y, long, colour) => {
        const real = coat[colour] ?? colour;
        context.fillStyle = shut ? dull(real) : real;
        context.fillRect(x, y + from, long, 1);
      });
    };
    const own = coatOf(colours.coat, feet);
    context.fillStyle = shut ? dull(SKY) : SKY;
    context.fillRect(0, 0, w, h);
    paint(`dust ${size}`, own);
    paint(`head ${BUILDS[head][0]} ${size}`, own);
    paint(`tail ${BUILDS[tail][1]} ${size}`, { ...coatOf(colours.tail, feet), ...(WHITE_STRIPE.has(tail) ? { '#070707': '#f4efe2' } : {}) });
    paint(`feet ${feet} ${size}`, own);
    paint(`rump ${size}`, own);
  });
};
