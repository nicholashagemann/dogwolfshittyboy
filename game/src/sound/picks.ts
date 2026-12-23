import type { SpeciesId } from '../rules/species.ts';
import { PICKED } from './picked.ts';

// Sounds chosen by ear. Whatever has none keeps the sound it always had.
export const MOVE_SOUNDS = [
  'bite', 'chomp', 'nip', 'claw', 'maul', 'kick', 'stomp', 'punch', 'body', 'butt', 'gore', 'charge', 'pounce', 'spray', 'guard', // each kind of attack
  'grab', 'saber', 'tusk', 'crusher', 'chest', 'quills', // moves only one animal has
  'howl', 'growl', 'roar', 'glare', // under the animal's own voice
  'hit1', 'hit2', 'hit3', 'block', 'dodge', 'miss', 'crack', // what came of it
] as const;
export type MoveSound = (typeof MOVE_SOUNDS)[number];
export type PickedName = `${'voice' | 'hurt' | 'die'}-${SpeciesId}` | `move-${MoveSound}`;

export type HomeTune = 'farm' | 'den' | 'lab' | 'glacier';
export type PickedTune = { readonly from: string; readonly seconds: number };
export type Picks = { readonly sounds: Readonly<Record<string, string>>; readonly tunes: Readonly<Partial<Record<HomeTune, PickedTune>>> };

export const picked = new Set(Object.keys(PICKED.sounds));
export const pickedTunes = new Map(Object.entries(PICKED.tunes));
export const orElse = <Usual extends string>(name: PickedName, usual: Usual): PickedName | Usual => (picked.has(name) ? name : usual);
export const soundFile = (name: string): string => `sounds/${picked.has(name) ? 'picked/' : ''}${name}.mp3`;
