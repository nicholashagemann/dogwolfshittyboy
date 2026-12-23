import { GOLD, INK } from './brush.ts';
import { mix } from './dots.ts';
import type { MoveId, MutationId } from '../rules/moves.ts';
import { mutation } from '../rules/moves.ts';
import type { AreaPlace } from '../places/places.ts';
import type { Pen } from './pen.ts';
import type { Mood } from './tags.ts';

// Every button in the game: one solid colour, very round, on a small ledge that it sinks onto when pressed (Nick's choice, style B).
export type Touch = 'none' | 'over' | 'down';
export type Box = readonly [number, number, number, number];
export type Skin = { readonly face: string; readonly ledge: string; readonly ink: string; readonly rim: number };
const LEDGE = 2;
const RIM = 1;
export const LINE: number = 1; // the dark line around every button, inside its box, so buttons in a row stay apart: it stands on snow, sand and night alike
const ROUND = 9;
const LIT = 0.26; // how far the bright line inside the dark one goes towards white; further on the upper half, where the light falls
const WHITE = '#ffffff';
export const skin = (face: string, ledge: string): Skin => ({ face, ledge, ink: WHITE, rim: LIT });

// The dark line around letters and pictures on a button. Dark letters, on gold, need none: it would only smudge them.
const DARK = '#2b1d3f';
export const edgeOf = ({ ledge, ink }: Pick<Skin, 'ledge' | 'ink'>): string => (ink === DARK ? '' : mix(ledge, '#000000', 0.25));

export const MOVES: Readonly<Record<MoveId, Skin>> = {
  bite: skin('#c04e1e', '#6e2712'), leg: skin('#c22f4a', '#6d1730'), body: skin('#96690f', '#573b08'),
  call: skin('#8052c4', '#472a7a'), special: skin('#25845a', '#134a33'), guard: skin('#2f78a8', '#184362'),
};
// Each area has a colour of its own (Nick), and another once it has gone wrong.
export const AREAS: Readonly<Record<AreaPlace, Skin>> = {
  'wild woods': skin('#2b6e4b', '#163f2a'), 'wild mountains': skin('#566a8a', '#333f55'), 'wild jungle': skin('#4a7a26', '#2a4715'),
  'wild savanna': skin('#a8600f', '#613607'), 'wild tundra': skin('#3579ab', '#1c4463'), 'wild delta': skin('#1c7583', '#0f434b'),
  'mutated woods': skin('#1c4a4c', '#0c2627'), 'mutated mountains': skin('#6e2a35', '#3c131b'), 'mutated jungle': skin('#7a2f68', '#46173a'),
  'mutated savanna': skin('#8a1f22', '#4c0c11'), 'mutated tundra': skin('#28406f', '#131f3b'), 'mutated delta': skin('#3a5648', '#1e2f27'),
};
// So has each part of the body that can mutate. Head, body and legs match the attacks they make.
export const GROWTHS: Readonly<Record<ReturnType<typeof mutation>['part'], Skin>> = {
  head: MOVES.bite, body: MOVES.body, legs: MOVES.leg, tail: skin('#4a7a26', '#2a4715'), senses: skin('#8052c4', '#472a7a'), reflexes: skin('#2f78a8', '#184362'),
};
export const growthOf = (id: MutationId): Skin => GROWTHS[mutation(id).part];
// Healing is green.
export const KINS: Readonly<Record<'plain' | 'heal', Skin>> = { plain: skin('#54418a', '#33265c'), heal: skin('#23804a', '#14502d') };
export const PICKED: Skin = { face: GOLD, ledge: '#a87a1c', ink: DARK, rim: 0.4 };
// Out of reach, a button turns to stone. Of healing, the edge stays green.
const shut = (face: string, ledge: string, ink = '#b4bcc9'): Skin => ({ face, ledge, ink, rim: LIT });
export const STONE = shut('#3a414e', '#252a34'); // no button can be pressed that looks like this
export const SHUT: Readonly<Record<'plain' | 'heal', Skin>> = { plain: shut('#3d3355', '#2a2240', '#b3a6c9'), heal: shut('#1b4233', '#102b20') }; // plain: where you aim, and what you have not achieved, until they get a look of their own

const veil = (touch: Touch): string => ({ none: 'rgba(0,0,0,0)', over: 'rgba(255,255,255,.07)', down: 'rgba(16,8,34,.22)' })[touch];
// A colour of its own, so a dark picture on the button cannot darken it.
export const rimOf = ({ face, rim }: Pick<Skin, 'face' | 'rim'>): readonly [low: string, high: string] => [mix(face, WHITE, rim), mix(face, WHITE, 1 - (1 - rim) ** 2)];
// The dark line again, and the white one of a button you point at, over whatever it wears around its face.
export const outline = (pen: Pen, [x, y, w, h]: Box, round: number, touch: Touch): void => {
  pen.ring([x, y, w, h], INK, round, LINE);
  if (touch !== 'none') pen.ring([x + LINE, y + LINE, w - LINE * 2, h - LINE * 2], WHITE, round - LINE, RIM);
};
// Draws the button and says where its face is now: pressed, it is lower.
export const paintPill = (pen: Pen, [x, y, w, h]: Box, { face: colour, ledge, rim }: Skin, touch: Touch, cover?: (box: Box) => void): Box => { // cover: what lies on its face, under the rim
  const round = Math.min(ROUND, (h - LEDGE) / 2);
  const top = touch === 'down' ? y + LEDGE : y;
  const tall = h - LEDGE;
  const face: Box = [x + LINE, top + LINE, w - LINE * 2, tall - LINE * 2];
  const inner = round - LINE;
  pen.slab([x, top, w, touch === 'down' ? tall : h], INK, round);
  if (touch !== 'down') pen.slab([x + LINE, y + LEDGE + LINE, w - LINE * 2, tall - LINE * 2], ledge, inner);
  pen.slab(face, colour, inner);
  if (cover !== undefined) pen.inside(face, inner, () => { cover([x, top, w, tall]); });
  const [low, high] = touch === 'none' ? rimOf({ face: colour, rim }) : [WHITE, WHITE]; // white beside the dark line, or it would be lost on snow
  pen.ring(face, low, inner, RIM);
  pen.inside([x, top, w, tall * 0.55], 0, () => { pen.ring(face, high, inner, RIM); });
  pen.slab(face, veil(touch), inner);
  return [x, top, w, tall];
};

// Every status has a colour of its own, on its label and on the attack that causes it.
export const MOODS: Readonly<Record<Mood, string>> = { bleed: '#ff9db0', poison: '#a6e05a', stun: '#ffd84f', blind: '#c9bce8', fear: '#86cdf5', rage: '#ff4a3d', up: '#a5ecb4', down: '#ff9a8c', used: '#b7aacb' };
export const EMPTY = 'rgba(16,10,32,.42)';
