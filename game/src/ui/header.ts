import { CREAM, GOLD, INK, TINTS } from './brush.ts';
import type { Scene } from '../rules/game.ts';
import type { Channel, Quiet } from '../sound/speaker.ts';
import { burpedUp } from './meal.ts';
import type { Fed } from './meal.ts';
import type { Pen } from './pen.ts';
import type { Widget } from './widgets.ts';

// The strip along the top: the game, sound and music, where you are, how far the hunt has come and the settings.
const SWITCHES = { sound: [98, 0, 21, 14], music: [119, 0, 21, 14] } as const;
const GEAR = [458, 0, 18, 14] as const;
const paintSwitch = (pen: Pen, channel: Channel, off: boolean): void => {
  const [x, y] = SWITCHES[channel];
  pen.icon(off ? `${channel}off` : channel, x + 3.5, y, TINTS[channel][2], 14);
};

type Heading = { readonly place: string; readonly step: number; readonly dna: number | null; readonly quiet: Quiet; readonly settings: boolean };
// One box for each animal of the hunt, and a larger one for the boss. What is done is flat, what is now has a light frame, and what is to come is hollow: they differ without their colours too.
const FIGHTS = 4;
export const paintFight = (pen: Pick<Pen, 'slab' | 'ring'>, k: number, now: number): void => {
  const size = (k === now ? 6 : 5) + (k === FIGHTS - 1 ? 2 : 0);
  const box = [427 + k * 7.5 - size / 2 + (k === FIGHTS - 1 ? 1 : 0), 7 - size / 2, size, size] as const;
  if (k < now) pen.slab(box, '#a83a44', 1);
  if (k > now) pen.ring(box, '#8a74a3', 1, 1);
  if (k !== now) return;
  pen.slab(box, CREAM, 1.5);
  pen.slab([box[0] + 1, box[1] + 1, size - 2, size - 2], '#6fdc86', 0.5);
};
// What you have goes with what the screen shows, not with what is already decided: it grows once the fight is over, or at the burp.
type Sight = { readonly scene: Scene };
export const dnaOn = ({ asking, playback, meal, game }: { readonly asking: boolean; readonly playback: { readonly game: Sight } | null; readonly meal: (Sight & Fed) | null; readonly game: Sight }): number | null => {
  const { scene } = playback?.game ?? meal ?? game;
  return asking || !('run' in scene) ? null : scene.run.dna + (playback === null && meal !== null ? burpedUp(meal) : 0);
};
// How much there is to spend at home. It stays in the same place on every screen of a hunt.
const DNA = [382, 0, 36, 14] as const;
const paintDna = (pen: Pen, dna: number): void => {
  const right = DNA[0] + DNA[2];
  pen.text(String(dna), right, 3.5, CREAM, { align: 'right' });
  pen.icon('helix', right - pen.width(String(dna)) - 13, 1.5, GOLD, 11);
};
const paintNames = (pen: Pen, { place, step, dna, quiet, settings }: Heading): void => {
  pen.text('dogwolfshittyboy', 6, 3.5, GOLD, { room: 90 });
  paintSwitch(pen, 'sound', quiet.sound);
  paintSwitch(pen, 'music', quiet.music);
  pen.text(place, 292, 3.5, '#b9a6c9', { align: 'middle' });
  if (settings) pen.icon('gear', GEAR[0] + 3, 1, TINTS.gear[2], 12);
  if (dna !== null) paintDna(pen, dna);
  if (step === 0) return;
  for (let k = 0; k < FIGHTS; k++) paintFight(pen, k, step - 1);
};
export const paintHeader = (pen: Pen, heading: Heading): void => {
  pen.flood(INK, 14);
  pen.atTop(() => { paintNames(pen, heading); });
};

// Sound and music can be turned off from anywhere. The settings need somebody to be playing: open or shut, or null if nobody is. up: how far the top of the window is above the stage.
export const corners = (open: boolean | null, quiet: Quiet, up = 0, dna: number | null = null): Widget[] => {
  const at = ([x, y, w, h]: readonly [number, number, number, number]) => [x, y - up, w, h] as const;
  return [
    { kind: 'spot', box: at(SWITCHES.sound), label: 'sound', hint: '', press: { kind: 'sound' }, on: !quiet.sound },
    { kind: 'spot', box: at(SWITCHES.music), label: 'music', hint: '', press: { kind: 'music' }, on: !quiet.music },
    ...(dna === null ? [] : [{ kind: 'spot', box: at(DNA), label: `${dna} DNA`, hint: `you have ${dna} DNA to spend at home`, press: null, on: false } as const]),
    ...(open === null ? [] : [{ kind: 'spot', box: at(GEAR), label: 'settings', hint: '', press: { kind: 'desk', to: open ? 'shut' : 'open' }, on: open } as const]),
  ];
};
