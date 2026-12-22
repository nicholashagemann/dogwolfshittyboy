import { paintPicture } from '../art/buttons.ts';
import { GOLD, INK, STAGE } from './brush.ts';
import type { Pen } from './pen.ts';
import type { Widget } from './widgets.ts';

// The strip along the top: the game, the sound, where you are, how far the hunt has come, and the settings.
const SPEAKER = [84, 0, 17, 14] as const;
const GEAR = [458, 0, 18, 14] as const;
const paintSpeaker = (pen: Pen, muted: boolean): void => {
  const [x, y] = SPEAKER;
  pen.context.globalAlpha = muted ? 0.45 : 1;
  paintPicture(pen.context, 'sound', x + 8.5, y + 7, 11);
  pen.context.globalAlpha = 1;
  if (!muted) return;
  Object.assign(pen.context, { strokeStyle: '#ff5a4a', lineWidth: 1.6, lineCap: 'round' });
  pen.context.stroke(new Path2D(`M${x + 4} ${y + 2}l10 10`));
};

type Heading = { readonly place: string; readonly step: number; readonly muted: boolean; readonly settings: boolean };
export const paintHeader = (pen: Pen, { place, step, muted, settings }: Heading): void => {
  pen.rect(0, 0, STAGE.w, 14, INK);
  pen.text('dogwolfshittyboy', 8, 3.5, GOLD, { face: 'bold', room: 72 });
  paintSpeaker(pen, muted);
  pen.text(place, STAGE.w / 2, 3.5, '#cbbfe0', { align: 'middle' });
  if (settings) paintPicture(pen.context, 'gear', GEAR[0] + 9, GEAR[1] + 7, 11);
  if (step === 0) return;
  for (let k = 0; k < 4; k++) {
    const size = k === 3 ? 5.5 : 4;
    pen.slab([420 + k * 7, 7 - size / 2, size, size], k < step ? GOLD : '#5d4a72', 1.5);
  }
};

// Sound can be turned off from anywhere. The settings need somebody to be playing: open or shut, or null if nobody is.
export const corners = (open: boolean | null, muted: boolean): Widget[] => [
  { kind: 'spot', box: SPEAKER, label: 'sound', hint: '', press: { kind: 'sound' }, on: !muted },
  ...(open === null ? [] : [{ kind: 'spot', box: GEAR, label: 'settings', hint: '', press: { kind: 'desk', to: open ? 'shut' : 'open' }, on: open } as const]),
];
