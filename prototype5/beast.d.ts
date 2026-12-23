// What the game may use of the art engine. The engine itself stays plain JavaScript, shared with the test pages.
export type Gene = { readonly name: string; readonly size?: number };
export type Anchors = { eye?: readonly [number, number]; mouth?: readonly [number, number]; head?: readonly [number, number]; body?: readonly [number, number]; legs?: readonly [number, number]; tail?: readonly [number, number] };
// shed: antlers on their way down, 0 to 1. stay, about, lift: where they lie while the animal itself moves.
export type Pose = {
  readonly tick?: number; readonly dy?: number; readonly tilt?: number; readonly head?: number; readonly hx?: number; readonly hy?: number; readonly jaw?: number; readonly tail?: number;
  readonly paw?: readonly number[]; readonly far?: readonly number[]; readonly rear?: readonly number[]; readonly rearFar?: readonly number[];
  readonly turn?: number; readonly lick?: number; readonly blink?: boolean; readonly ball?: boolean; readonly trunk?: number; readonly swell?: number; readonly glare?: boolean; readonly flip?: boolean; readonly shift?: number; readonly drop?: number; readonly fallen?: boolean;
  readonly shed?: number; readonly stay?: number; readonly about?: number; readonly lift?: number; readonly out?: Anchors;
};
export const W: number;
export const H: number;
export const GX: number;
export const GY: number;
export const BEASTS: Readonly<Record<string, Gene>>;
export function handsOf(gene: Gene, pose?: Pose): readonly [number, number];
type Point = readonly [ahead: number, up: number];
export type Points = { readonly size: number; readonly step: number; readonly long: number } & Readonly<Record<'neck' | 'nape' | 'mouth' | 'chin' | 'low' | 'jaws' | 'lip' | 'skull' | 'chest' | 'rump' | 'paw' | 'hip' | 'hind' | 'toes' | 'shoulder' | 'arm', Point>>;
export function pointsOf(gene: Gene, pose?: Pose): Points;
export function draw(gene: Gene, pose?: Pose): Uint8ClampedArray<ArrayBuffer>;
