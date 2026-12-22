import { LADDERS } from '../rules/moves.ts';
import type { MoveId } from '../rules/moves.ts';
import { mix, pictureOf } from './dots.ts';
import type { PictureId } from './dots.ts';
import type { Skin } from './pill.ts';

// What a blow leaves behind, large, coming up at the right of its card: teeth, cuts, a hoofprint, a crack (Nick's choice, 9e). The same whatever animal you are.
type MarkId = Extract<PictureId, `mark ${string}`>;
const OTHERS: Readonly<Record<Exclude<MoveId, 'leg'>, MarkId>> = { bite: 'mark bite', body: 'mark body', call: 'mark call', special: 'mark special', guard: 'mark guard' };
type LegKind = 'claw' | 'kick' | 'stomp' | 'punch';
const LEGS: Readonly<Record<LegKind, MarkId>> = { claw: 'mark claw', kick: 'mark kick', stomp: 'mark body', punch: 'mark punch' }; // a stomp cracks the ground, as a body does
export const legKindOf = (title: string): LegKind | null => (['claw', 'kick', 'stomp', 'punch'] as const).find((kind) => LADDERS[kind].includes(title)) ?? null;
export const markFor = (move: MoveId, title: string): MarkId => (move === 'leg' ? LEGS[legKindOf(title) ?? 'claw'] : OTHERS[move]);

// In shades of the button itself, so it stays quiet on gold and out of reach too.
export const markOn = (id: MarkId, { face, ledge }: Skin, high: number): HTMLCanvasElement => {
  const deep = mix(face, ledge, 0.75);
  const tones: Readonly<Record<string, string>> = { '#010101': deep, '#020202': mix(face, '#ffffff', 0.13), '#030303': mix(deep, '#000000', 0.45) };
  return pictureOf(id, high, (colour) => tones[colour] ?? colour, face);
};
