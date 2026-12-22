import type { IconId } from './icons.js';
type Box = readonly [x: number, y: number, w: number, h: number];
type Mood = 'bleed' | 'poison' | 'stun' | 'blind' | 'fear' | 'rage' | 'up' | 'down';
export type ButtonLook = {
  readonly box: Box; readonly icon: IconId; readonly title?: string; readonly colour?: string;
  readonly note?: string; readonly word?: string; readonly ready?: boolean; readonly level?: number;
  readonly pips?: readonly [has: number, most: number, focusAdds?: number]; readonly needs?: number;
  readonly meter?: number; readonly marks?: readonly [lit: number, all: number];
  readonly on?: boolean; readonly over?: boolean; readonly down?: boolean; readonly focus?: boolean; readonly off?: boolean;
};
export const FACE: string;
export const COLOURS: Readonly<Record<IconId, string>>;
export function paintButton(context: CanvasRenderingContext2D, look: ButtonLook): void;
export function paintPicture(context: CanvasRenderingContext2D, icon: IconId, x: number, y: number, size: number): void;
export function paintStrip(context: CanvasRenderingContext2D, words: string, box: Box, lit: boolean): void;
export function paintPlate(context: CanvasRenderingContext2D, who: { readonly x: number; readonly y?: number; readonly name: string; readonly level: number; readonly hp: number; readonly hearts?: readonly [left: number, all: number] }): void;
export function paintTag(context: CanvasRenderingContext2D, words: string, mood: Mood, box: Box): void;
export function paintThreat(context: CanvasRenderingContext2D, what: { readonly x: number; readonly y: number; readonly icon: IconId; readonly charge: number; readonly most?: number }): void;
export function paintHint(context: CanvasRenderingContext2D, words: string, x: number, y: number, align?: 'left' | 'center' | 'right'): void;
