export type IconId = 'bite' | 'leg' | 'kick' | 'stomp' | 'punch' | 'body' | 'call' | 'special' | 'guard' | 'skull' | 'ribs' | 'shank' | 'tail' | 'brain' | 'tracks' | 'tongue' | 'meat' | 'eyes' | 'helix' | 'heart' | 'union' | 'lock' | 'back' | 'next' | 'again' | 'trophy' | 'gear' | 'versus' | 'sound' | 'woods' | 'mountains' | 'jungle' | 'savanna' | 'tundra' | 'delta';
export const ICON: number;
export const ICON_NAMES: readonly IconId[];
export function paintIcon(id: IconId): Uint8ClampedArray<ArrayBuffer>;
export function printIcon(id: IconId): Uint8ClampedArray<ArrayBuffer>;
export function pictureOf(id: IconId, kind?: 'icon' | 'print'): HTMLCanvasElement;
