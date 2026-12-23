import { GOLD, INK, TINTS } from './brush.ts';
import type { Channel, Quiet } from '../sound/speaker.ts';
import type { Pen } from './pen.ts';
import type { Widget } from './widgets.ts';

// The strip along the top: the game, sound and music, where you are, how far the hunt has come and the settings.
const SWITCHES = { sound: [98, 0, 21, 14], music: [119, 0, 21, 14] } as const;
const GEAR = [458, 0, 18, 14] as const;
const paintSwitch = (pen: Pen, channel: Channel, off: boolean): void => {
  const [x, y] = SWITCHES[channel];
  pen.icon(off ? `${channel}off` : channel, x + 3.5, y, TINTS[channel][2], 14);
};

type Heading = { readonly place: string; readonly step: number; readonly quiet: Quiet; readonly settings: boolean };
const paintNames = (pen: Pen, { place, step, quiet, settings }: Heading): void => {
  pen.text('dogwolfshittyboy', 6, 3.5, GOLD, { room: 90 });
  paintSwitch(pen, 'sound', quiet.sound);
  paintSwitch(pen, 'music', quiet.music);
  pen.text(place, 292, 3.5, '#b9a6c9', { align: 'middle' });
  if (settings) pen.icon('gear', GEAR[0] + 3, 1, TINTS.gear[2], 12);
  if (step === 0) return;
  for (let k = 0; k < 4; k++) {
    const size = k === 3 ? 5.5 : 4;
    pen.slab([426 + k * 7, 7 - size / 2, size, size], k < step ? GOLD : '#5d4a72', 1.5);
  }
};
export const paintHeader = (pen: Pen, heading: Heading): void => {
  pen.flood(INK, 14);
  pen.atTop(() => { paintNames(pen, heading); });
};

// Sound and music can be turned off from anywhere. The settings need somebody to be playing: open or shut, or null if nobody is. up: how far the top of the window is above the stage.
export const corners = (open: boolean | null, quiet: Quiet, up = 0): Widget[] => {
  const at = ([x, y, w, h]: readonly [number, number, number, number]) => [x, y - up, w, h] as const;
  return [
    { kind: 'spot', box: at(SWITCHES.sound), label: 'sound', hint: '', press: { kind: 'sound' }, on: !quiet.sound },
    { kind: 'spot', box: at(SWITCHES.music), label: 'music', hint: '', press: { kind: 'music' }, on: !quiet.music },
    ...(open === null ? [] : [{ kind: 'spot', box: at(GEAR), label: 'settings', hint: '', press: { kind: 'desk', to: open ? 'shut' : 'open' }, on: open } as const]),
  ];
};
