import { GOLD, INK, STAGE, TINTS } from './brush.ts';
import type { Pen } from './pen.ts';
import type { Widget } from './widgets.ts';

// The strip along the top: the game, the sound, where you are, how far the hunt has come and the settings.
const SPEAKER = [106, 0, 17, 14] as const;
const GEAR = [458, 0, 18, 14] as const;
const paintSpeaker = (pen: Pen, muted: boolean): void => {
  const [x, y] = SPEAKER;
  pen.icon('sound', x + 3, y + 1, muted ? '#5d4a72' : TINTS.sound[2], 12);
  if (!muted) return;
  Object.assign(pen.context, { strokeStyle: TINTS.leg[1], lineWidth: 1.6, lineCap: 'round' });
  pen.context.stroke(new Path2D(`M${x + 4} ${y + 2}l10 10`));
};

type Heading = { readonly place: string; readonly step: number; readonly muted: boolean; readonly settings: boolean };
export const paintHeader = (pen: Pen, { place, step, muted, settings }: Heading): void => {
  pen.rect(0, 0, STAGE.w, 14, INK);
  pen.text('dogwolfshittyboy', 6, 3.5, GOLD, { room: 96 });
  paintSpeaker(pen, muted);
  pen.text(place, 292, 3.5, '#b9a6c9', { align: 'middle' });
  if (settings) pen.icon('gear', GEAR[0] + 3, 1, TINTS.gear[2], 12);
  if (step === 0) return;
  for (let k = 0; k < 4; k++) {
    const size = k === 3 ? 5.5 : 4;
    pen.slab([426 + k * 7, 7 - size / 2, size, size], k < step ? GOLD : '#5d4a72', 1.5);
  }
};

// Sound can be turned off from anywhere. The settings need somebody to be playing: open or shut, or null if nobody is.
export const corners = (open: boolean | null, muted: boolean): Widget[] => [
  { kind: 'spot', box: SPEAKER, label: 'sound', hint: '', press: { kind: 'sound' }, on: !muted },
  ...(open === null ? [] : [{ kind: 'spot', box: GEAR, label: 'settings', hint: '', press: { kind: 'desk', to: open ? 'shut' : 'open' }, on: open } as const]),
];
