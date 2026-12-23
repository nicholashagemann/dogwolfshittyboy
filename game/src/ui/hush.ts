import type { Channel, Quiet, Speaker } from '../sound/speaker.ts';
import { recall, remember } from './store.ts';

// Whether sound and music are off, kept for next time. There was one switch for both once: whoever turned that off still hears neither.
const KEYS: Readonly<Record<Channel, string>> = { sound: 'dogwolfshittyboy-muted', music: 'dogwolfshittyboy-muted-music' };
export const recallQuiet = (): Quiet => ({ sound: recall(KEYS.sound) === 'yes', music: (recall(KEYS.music) ?? recall(KEYS.sound)) === 'yes' });
export const rememberQuiet = ({ sound, music }: Quiet): void => {
  remember(KEYS.sound, sound ? 'yes' : 'no');
  remember(KEYS.music, music ? 'yes' : 'no');
};
export const flip = (speaker: Speaker, channel: Channel): void => {
  speaker.flip(channel);
  rememberQuiet(speaker.quiet);
};
