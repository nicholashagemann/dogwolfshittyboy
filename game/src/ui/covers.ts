import { dull, pictureOf } from './dots.ts';

// The pictures on the buttons that are not attacks or areas (Nick's choices, rounds four and five). `from`: where the name starts, if something else stands in the middle.
type Look = { readonly colours: readonly [face: string, ledge: string]; readonly from?: number };
const COVERS = {
  begin: { colours: ['#c2701f', '#74390a'] }, union: { colours: ['#3a2f6e', '#1f1844'] }, brags: { colours: ['#8a5f16', '#513506'] }, record: { colours: ['#4c5468', '#292e3c'] },
  play: { colours: ['#3f93b8', '#1c5230'], from: 16 }, howto: { colours: ['#2f4f4a', '#1a2e2c'] },
  lick: { colours: ['#1f6e46', '#103f27'], from: 9 }, feast: { colours: ['#8f2f2a', '#521512'] }, stalk: { colours: ['#1a3a1c', '#173316'] },
  back: { colours: ['#4a5a6e', '#28323f'], from: 50 }, heal: { colours: ['#1f6e46', '#103f27'] },
} as const satisfies Record<string, Look>;
export type CoverId = keyof typeof COVERS;
export const COVER_IDS = ['begin', 'union', 'brags', 'record', 'play', 'howto', 'lick', 'feast', 'stalk', 'back', 'heal'] as const satisfies readonly CoverId[];
const lookOf = (id: CoverId): Look => COVERS[id];
export const coloursOf = (id: CoverId): readonly [string, string] => lookOf(id).colours;
export const startOf = (id: CoverId): number | null => lookOf(id).from ?? null;

export const coverOf = (id: CoverId, high: number, shut: boolean): HTMLCanvasElement => (shut ? pictureOf(id, high, dull, 'shut') : pictureOf(id, high));
