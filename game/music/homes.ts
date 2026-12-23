import type { HomeTune } from '../src/sound/picks.ts';
import type { Score } from './scores.ts';

// Where your animal lives: tunes to come back to. Written like the battle tunes, but played by fewer hands. Three to choose from for each home.
export type HomeId = HomeTune;
export type Home = Omit<Score, 'dark'> & {
  readonly bass: number; readonly drone: number; readonly pads: number; readonly beat: number; // how loud each of these is, 0 for none
  readonly sour: number; // how far the players waver out of tune
  readonly hall: number; // how much of the room is heard
};
const MAJOR = [0, 2, 4, 5, 7, 9, 11] as const;
const MINOR = [0, 2, 3, 5, 7, 8, 10] as const;
const DORIAN = [0, 2, 3, 5, 7, 9, 10] as const;
const SWOLLEN = [0, 2, 4, 6, 8, 9, 11] as const; // a bright scale stretched until its home chord has no home
const STAIRS = [0, 1, 3, 4, 6, 7, 9] as const; // every chord on it is the same broken one
const HUNGARIAN = [0, 2, 3, 6, 7, 8, 11] as const;

export const HOMES: Readonly<Record<HomeId, readonly Home[]>> = {
  farm: [{
    mood: 'morning, the gate open', root: 65, scale: MAJOR, speed: 88, bar: 6, passes: 2, lead: ['flute', 'clarinet'], pad: 'cellos',
    figure: { on: 'harp', steps: [0, 2, 3, 4, 3, 2], octave: 0 }, drums: {}, bass: 0.35, drone: 0, pads: 0.2, beat: 0, sour: 0, hall: 0.3,
    chords: '1 3 5 | 4 6 1 | 1 3 5 | 5 7 2 | 6 1 3 | 4 6 1 | 5 7 2 | 1 3 5 | 4 6 1 | 1 3 5 | 2 4 6 | 5 7 2 | 3 5 7 | 4 6 1 | 5 7 2 | 1 3 5',
    tune: `3:2 4:1 5:3 | 6:2 5:1 4:3 | 3:2 2:1 1:2 3:1 | 2:5 r:1 | 1':2 7:1 6:2 5:1 | 4:2 5:1 6:3 | 5:2 4:1 2:2 3:1 | 1:5 r:1 |
      6:2 1':1 6:2 4:1 | 5:4 3:2 | 4:2 3:1 2:2 4:1 | 5:5 r:1 | 5:2 7:1 5:2 3:1 | 6:2 1':1 2':2 1':1 | 7:2 5:1 2:2 7,:1 | 1:5 r:1`,
  }, {
    mood: 'once round the yard, no hurry', root: 67, scale: MAJOR, speed: 100, bar: 8, passes: 2, lead: ['clarinet', 'horn'], pad: 'cellos',
    figure: { on: 'pluck', steps: [0, null, 2, null, 1, null, 2, null], octave: 0 }, drums: { kick: 'x.......x.......', shaker: '....x.......x.x.' }, bass: 0.4, drone: 0, pads: 0.14, beat: 0.3, sour: 0, hall: 0.22,
    chords: '1 3 5 | 1 3 5 | 4 6 1 | 1 3 5 | 2 4 6 | 5 7 2 | 1 3 5 | 5 7 2 | 4 6 1 | 5 7 2 | 3 5 7 | 6 1 3 | 4 6 1 | 5 7 2 | 1 3 5 | 1 3 5',
    tune: `5,:1 1:1 2:1 3:3 2:1 1:1 | 5:3 3:1 3:2 r:2 | 4:1 3:1 4:1 6:3 5:1 4:1 | 3:5 r:3 | 2:1 3:1 4:1 6:3 5:1 4:1 | 5:2 4:1 3:1 2:4 | 3:2 1:1 3:1 5:2 3:2 | 2:5 r:3 |
      6:3 1':1 6:2 4:2 | 5:3 7:1 5:2 2:2 | 3:3 5:1 7:2 5:2 | 6:5 r:3 | 1':3 6:1 4:2 6:2 | 7:2 6:1 5:1 4:2 2:2 | 3:2 2:1 1:1 2:1 3:1 5,:2 | 1:5 r:3`,
  }, {
    mood: 'evening, everyone fed', root: 62, scale: MAJOR, speed: 72, bar: 8, passes: 1, lead: ['violins', 'clarinet'], pad: 'cellos',
    figure: { on: 'harp', steps: [0, null, 2, null, 3, null, 2, null], octave: 0 }, drums: {}, bass: 0.3, drone: 0, pads: 0.26, beat: 0, sour: 0, hall: 0.4,
    chords: '1 3 5 | 5 7 2 | 6 1 3 | 4 6 1 | 1 3 5 | 2 4 6 | 5 7 2 | 5 7 2 | 4 6 1 | 5 7 2 | 3 5 7 | 6 1 3 | 4 6 1 | 2 4 6 | 5 7 2 | 1 3 5',
    tune: `3:4 5:4 | 2:6 3:2 | 1:4 3:4 | 6,:6 r:2 | 3:4 5:2 6:2 | 6:4 4:4 | 5:3 4:1 3:2 2:2 | 2:6 r:2 |
      1':4 6:4 | 7:4 5:4 | 5:6 3:2 | 3:6 r:2 | 4:4 6:4 | 6:3 5:1 4:4 | 5:2 4:2 2:2 7,:2 | 1:6 r:2`,
  }],
  den: [{
    mood: 'breathing in the dark', root: 57, scale: MINOR, speed: 84, bar: 8, passes: 1, lead: ['cellos', 'horn'], pad: 'cellos',
    figure: { on: 'harp', steps: [0, null, 2, 3, null, 2, null, null], octave: 0 }, drums: { tom: 'x.x.............', shaker: '........x.......' }, bass: 0.4, drone: 0.25, pads: 0.12, beat: 0.6, sour: 0.05, hall: 0.35,
    chords: '1 3 5 | 1 3 5 | 7 2 4 | 1 3 5 | 6 1 3 | 7 2 4 | 5 7 2 | 1 3 5 | 4 6 1 | 1 3 5 | 6 1 3 | 7 2 4 | 4 6 1 | 5 7 2 | 1 3 5 | 1 3 5',
    tune: `1:3 3:1 5:4 | 4:2 3:2 1:4 | 2:3 4:1 7,:4 | 1:6 r:2 | 3:3 4:1 6:4 | 5:2 4:2 2:4 | 5:3 4:1 2:2 7,:2 | 1:6 r:2 |
      1':3 7:1 6:4 | 5:6 r:2 | 6:3 5:1 3:4 | 4:2 2:2 7,:4 | 6:2 5:2 4:4 | 5:2 4:2 2:4 | 3:2 2:2 1:4 | 1:6 r:2`,
  }, {
    mood: 'padding about, nose to the ground', root: 62, scale: DORIAN, speed: 104, bar: 6, passes: 2, lead: ['clarinet', 'flute'], pad: 'cellos',
    figure: { on: 'pluck', steps: [0, null, 2, 1, null, 2], octave: 0 }, drums: { tom: 'x.....x..x..', shaker: '..x.x...x.x.' }, bass: 0.45, drone: 0.12, pads: 0.1, beat: 0.45, sour: 0, hall: 0.25,
    chords: '1 3 5 | 1 3 5 | 4 6 1 | 1 3 5 | 7 2 4 | 4 6 1 | 7 2 4 | 1 3 5 | 3 5 7 | 4 6 1 | 1 3 5 | 7 2 4 | 3 5 7 | 4 6 1 | 7 2 4 | 1 3 5',
    tune: `1:1 r:1 3:1 4:2 3:1 | 5:3 r:3 | 4:1 r:1 6:1 5:2 4:1 | 3:2 1:1 1:2 r:1 | 2:1 r:1 4:1 5:2 4:1 | 6:3 4:3 | 2:2 3:1 4:2 2:1 | 1:4 r:2 |
      7:2 5:1 7:2 1':1 | 6:3 4:3 | 5:2 4:1 3:2 1:1 | 2:5 r:1 | 5:2 7:1 1':2 7:1 | 6:2 5:1 4:2 3:1 | 4:2 2:1 7,:2 2:1 | 1:4 r:2`,
  }, {
    mood: 'one calls, another answers', root: 55, scale: MINOR, speed: 96, bar: 8, passes: 2, lead: ['horn', 'flute'], pad: 'cellos',
    figure: { on: 'harp', steps: [0, null, null, 2, null, null, 3, null], octave: 0 }, drums: { tom: 'x.....x.........' }, bass: 0.35, drone: 0.3, pads: 0.16, beat: 0.5, sour: 0, hall: 0.5,
    chords: '1 3 5 | 1 3 5 | 1 3 5 | 4 6 1 | 6 1 3 | 7 2 4 | 1 3 5 | 1 3 5 | 6 1 3 | 7 2 4 | 5 7 2 | 1 3 5 | 4 6 1 | 6 1 3 | 7 2 4 | 1 3 5',
    tune: `1:2 5:6 | r:2 4:1 5:1 7:2 5:2 | 1:2 5:4 7:2 | 6:6 r:2 | 1':3 7:1 6:2 3:2 | 4:4 2:4 | 3:2 4:1 3:1 1:4 | 1:5 r:3 |
      3':3 2':1 1':4 | 2':3 1':1 7:4 | 7:2 5:2 2:2 4:2 | 5:6 r:2 | 6:2 1':2 4:4 | 3:3 4:1 6:4 | 5:2 4:2 2:2 7,:2 | 1:5 r:3`,
  }],
  lab: [{
    mood: 'a music box with a tooth missing', root: 60, scale: SWOLLEN, speed: 84, bar: 6, passes: 2, lead: ['violins', 'clarinet'], pad: 'cellos',
    figure: { on: 'bell', steps: [0, 2, 4, null, 3, 5], octave: 1 }, drums: {}, bass: 0, drone: 0.22, pads: 0.1, beat: 0, sour: 0.35, hall: 0.4,
    chords: '1 3 5 | 1 3 5 | 2 4 6 | 1 3 5 | 4 6 1 | 2 4 6 | 7 2 4 | 1 3 5 | 3 5 7 | 4 6 1 | 2 4 6 | 3 5 7 | 6 1 3 | 4 6 1 | 7 2 4 | 1 3 5',
    tune: `3:5 r:1 | 5:2 4:1 3:3 | 4:5 r:1 | 3:2 2:1 1:3 | 6:4 4:2 | 2:3 r:3 | 7:2 6:1 4:3 | 3:5 r:1 |
      5:4 7:2 | 6:3 4:3 | 2:2 4:1 6:3 | 5:5 r:1 | 1':2 6:1 3:3 | 4:4 r:2 | 2:2 4:1 7:3 | 5:5 r:1`,
  }, {
    mood: 'something ticks inside the wall', root: 62, scale: STAIRS, speed: 108, bar: 8, passes: 2, lead: ['clarinet', 'cellos'], pad: 'cellos',
    figure: { on: 'pluck', steps: [0, null, 1, 0, null, 2, 1, null], octave: 0 }, drums: { hat: 'x...x...x...x.x.' }, bass: 0.36, drone: 0.22, pads: 0, beat: 4, sour: 0.15, hall: 0.28,
    chords: '1 3 5 | 1 3 5 | 2 4 6 | 1 3 5 | 3 5 7 | 2 4 6 | 4 6 1 | 1 3 5 | 5 7 1 | 4 6 1 | 2 4 6 | 1 3 5 | 3 5 7 | 5 7 1 | 2 4 6 | 1 3 5',
    tune: `1:1 r:1 3:1 r:1 2:3 r:1 | 1:1 3:1 5:4 r:2 | 4:1 r:1 6:1 r:1 4:2 2:2 | 3:5 r:3 | 5:1 r:1 7:1 r:1 5:3 r:1 | 6:2 4:2 2:4 | 4:1 3:1 2:1 1:1 r:4 | 1:5 r:3 |
      7:4 5:4 | 6:2 4:2 1':4 | 4:3 6:1 2:4 | 1:3 3:1 5:2 r:2 | 7:2 5:2 3:4 | 1':3 7:1 5:4 | 4:2 2:2 6,:4 | 1:5 r:3`,
  }, {
    mood: 'humming glass', root: 66, scale: HUNGARIAN, speed: 66, bar: 8, passes: 1, lead: ['violins', 'flute'], pad: 'cellos',
    figure: { on: 'harp', steps: [0, null, null, 3, null, null, 2, null], octave: 0 }, drums: {}, bass: 0, drone: 0.25, pads: 0.12, beat: 0, sour: 0.5, hall: 0.5,
    chords: '1 3 5 | 1 3 5 | 6 1 3 | 5 7 2 | 1 3 5 | 4 6 1 | 6 1 3 | 5 7 2 | 6 1 3 | 1 3 5 | 4 6 1 | 5 7 2 | 1 3 5 | 6 1 3 | 5 7 2 | 1 3 5',
    tune: `5:6 4:2 | 3:8 | 6:5 5:1 3:2 | 2:6 r:2 | 5:4 1':4 | 1':3 6:1 4:4 | 3:4 1:4 | 7,:6 r:2 |
      3':4 1':4 | 5:6 r:2 | 6:4 4:4 | 5:3 4:1 2:4 | 3:4 5:4 | 6:3 5:1 3:4 | 2:4 7,:4 | 1:6 r:2`,
  }],
  glacier: [{
    mood: 'wind over old ice', root: 64, scale: DORIAN, speed: 60, bar: 8, passes: 1, lead: ['violins', 'flute'], pad: 'cellos',
    figure: { on: 'bell', steps: [3, null, null, null, 4, null, null, null], octave: 1 }, drums: {}, bass: 0, drone: 0.2, pads: 0.16, beat: 0, sour: 0.06, hall: 0.65,
    chords: '1 5 2 | 1 5 2 | 7 4 1 | 1 5 2 | 4 1 5 | 7 4 1 | 5 2 6 | 1 5 2 | 3 7 4 | 4 1 5 | 1 5 2 | 7 4 1 | 3 7 4 | 4 1 5 | 5 2 4 | 1 5 1',
    tune: `5:8 | 4:4 2:4 | 1:6 r:2 | r:8 | 4:4 5:4 | 7:6 4:2 | 2:6 r:2 | 1:5 r:3 |
      7:6 5:2 | 1':4 r:4 | 5:6 2:2 | 4:5 r:3 | 3:4 7:4 | 5:4 4:4 | 2:6 r:2 | 1:5 r:3`,
  }, {
    mood: 'a horn, a very long way off', root: 57, scale: MINOR, speed: 68, bar: 6, passes: 2, lead: ['horn', 'cellos'], pad: 'cellos',
    figure: { on: 'harp', steps: [0, null, null, 2, null, null], octave: 0 }, drums: {}, bass: 0.2, drone: 0.17, pads: 0.12, beat: 0, sour: 0, hall: 0.7,
    chords: '1 3 5 | 1 3 5 | 6 1 3 | 3 5 7 | 7 2 4 | 1 3 5 | 6 1 3 | 7 2 4 | 3 5 7 | 7 2 4 | 6 1 3 | 1 3 5 | 4 6 1 | 6 1 3 | 7 2 4 | 1 3 5',
    tune: `1:3 5:3 | 5:4 r:2 | 6:3 5:2 3:1 | 5:4 r:2 | 4:3 2:3 | 3:2 2:1 1:3 | 1:3 3:3 | 2:4 r:2 |
      7:3 5:3 | 4:4 r:2 | 3:2 4:1 6:3 | 5:4 r:2 | 1':3 6:3 | 6:2 5:1 3:3 | 4:2 2:1 7,:3 | 1:4 r:2`,
  }, {
    mood: 'dripping, for ten thousand years', root: 61, scale: MINOR, speed: 72, bar: 8, passes: 1, lead: ['flute', 'clarinet'], pad: 'cellos',
    figure: { on: 'harp', steps: [5, null, null, 4, null, null, null, 3], octave: 1 }, drums: {}, bass: 0, drone: 0.35, pads: 0.1, beat: 0, sour: 0, hall: 0.6,
    chords: '1 3 5 | 4 6 1 | 1 3 5 | 1 3 5 | 6 1 3 | 4 6 1 | 5 7 2 | 1 3 5 | 4 6 1 | 1 3 5 | 7 2 4 | 3 5 7 | 6 1 3 | 4 6 1 | 5 7 2 | 1 3 5',
    tune: `r:2 5:2 1':4 | 6:4 4:4 | 5:6 r:2 | r:8 | r:2 3:2 6:4 | 4:4 1':4 | 7:3 5:1 2:4 | 1:6 r:2 |
      r:2 1':2 6:4 | 5:5 r:3 | 4:2 2:2 7:4 | 5:6 r:2 | 3':4 1':4 | 6:3 5:1 4:4 | 2:6 r:2 | 1:5 r:3`,
  }],
};
// How a candidate is written to `music/others`, and heard on the listening page.
export const fileOf = (id: HomeId, i: number): string => `home-${id}-${i + 1}.mp3`;
export const HOME_IDS: readonly HomeId[] = ['farm', 'den', 'lab', 'glacier'];
