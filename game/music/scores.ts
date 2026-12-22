import type { AreaId } from '../src/rules/species.ts';

// Six melodies, one for each area. Notes are steps of the scale, so the same tune can be played in a darker scale.
// "5:3" is the fifth step for three eighths; ' is an octave up, a comma an octave down, # and b bend it, r is silence. | ends a bar.
export type Score = {
  readonly mood: string;
  readonly root: number; readonly scale: readonly number[]; readonly dark: readonly number[];
  readonly speed: number; // quarter notes a minute
  readonly bar: number; // eighths in a bar
  readonly passes: 1 | 2; // how often the tune goes round before the loop starts again
  readonly lead: readonly [first: string, second: string]; // who plays the first half and the second
  readonly pad: string;
  readonly figure: { readonly on: 'harp' | 'pluck' | 'bell'; readonly steps: readonly (number | null)[]; readonly octave: number }; // which note of the chord on each eighth
  readonly drums: Readonly<Partial<Record<'kick' | 'snare' | 'hat' | 'tom' | 'shaker', string>>>; // a bar in sixteenths
  readonly chords: string; readonly tune: string;
};
const MINOR = [0, 2, 3, 5, 7, 8, 10] as const;
const PHRYGIAN = [0, 1, 3, 5, 7, 8, 10] as const;
const LOCRIAN = [0, 1, 3, 5, 6, 8, 10] as const; // even its home chord is a tritone
const NEAPOLITAN = [0, 1, 3, 5, 7, 8, 11] as const; // squeezes the home note from both sides
const HUNGARIAN = [0, 2, 3, 6, 7, 8, 11] as const;

export const SCORES: Readonly<Record<AreaId, Score>> = {
  woods: {
    mood: 'something is behind the trees', root: 65, scale: MINOR, dark: NEAPOLITAN, speed: 116, bar: 8, passes: 2, lead: ['flute', 'cellos'], pad: 'cellos',
    figure: { on: 'harp', steps: [0, 2, 3, 4, 5, 4, 3, 2], octave: -1 }, drums: { kick: 'x.........x.....', hat: '....x.......x...', shaker: 'x.x.x.x.x.x.x.x.' },
    chords: '1 3 5 | 6 1 3 | 4 6 1 | 5 #7 2 | 1 3 5 | b2 4 6 | 5 #7 2 | 1 3 5 | 1 3 5 | 2 4 6 | 6 1 3 | 5 #7 2 | 1 3 5 | b2 4 6 | 5 #7 2 | 1 3 5',
    tune: `5:3 4:1 3:2 2:2 | 3:3 1:1 6,:4 | 4:3 3:1 2:2 4:2 | 3:2 2:2 #7,:4 | 5:3 6:1 5:2 3:2 | b2':3 1':1 6:2 4:2 | 5:2 #7:2 2':3 1':1 | 1':6 r:2 |
      3':3 2':1 1':2 7:2 | 2':3 7:1 4:4 | 1':3 7:1 6:2 1':2 | 2':2 1':1 2':1 #7:4 | 5:3 4:1 3:2 2:2 | b2:3 1:1 b2:2 4:2 | 3:2 2:2 #7,:2 2:2 | 1:6 r:2`,
  },
  mountains: {
    mood: 'alone, and hunted', root: 58, scale: MINOR, dark: HUNGARIAN, speed: 126, bar: 8, passes: 2, lead: ['horn', 'cellos'], pad: 'cellos',
    figure: { on: 'harp', steps: [0, 1, 2, 3, 2, 1, 2, 1], octave: 0 }, drums: { kick: 'x.....x.x.......', snare: '....x.......x.xx', hat: 'x.x.x.x.x.x.x.x.' },
    chords: "1 3 5 | 7 2 4 | 4 6 1 | 1 3 5 | 6 1 3 | 4 6 1 | 1 3 5 | 5 #7 2 | 6 1 3 | 7 2 4 | 4 6 1 | 1 3 5 | 6 1 3 | 7 2 4 | 4 6 1 | 5 #7 2",
    tune: `1:3 5:1 5:4 | 7:3 6:1 4:4 | 4:3 5:1 6:2 1':2 | 5:6 r:2 | 1:3 5:1 5:2 6:2 | 1':3 7:1 6:4 | 5:3 3:1 2:2 3:2 | 2:6 r:2 |
      1':2 2':2 3':4 | 2':3 1':1 7:4 | 1':2 7:2 6:2 1':2 | 5:6 r:2 | 6:2 1':2 3':4 | 4':3 3':1 2':4 | 1':3 2':1 1':2 6:2 | 2':4 #7:2 r:2`,
  },
  jungle: {
    mood: 'teeth in the leaves', root: 60, scale: PHRYGIAN, dark: LOCRIAN, speed: 152, bar: 8, passes: 2, lead: ['clarinet', 'horn'], pad: 'cellos',
    figure: { on: 'pluck', steps: [0, null, 2, 3, null, 2, 3, null], octave: 0 }, drums: { kick: 'x..x..x...x..x..', tom: '..x..x..xx....xx', hat: 'x.xxx.xxx.xxx.xx', shaker: '..x...x...x...x.' },
    chords: '1 3 5 | 1 3 5 | 4 6 1 | 1 3 5 | 1 3 5 | 7 2 4 | 1 3 5 | 1 3 5 | 4 6 1 | 1 3 5 | 4 6 1 | 7 2 4 | 1 3 5 | 1 3 5 | 7 2 4 | 1 3 5',
    tune: `r:1 1:1 r:1 1:1 3:1 4:1 5:2 | 7:1 5:1 r:1 4:1 5:2 3:2 | r:1 1:1 r:1 1:1 3:1 4:1 5:2 | 4:1 3:1 1:1 7,:1 1:4 | r:1 5:1 r:1 5:1 7:1 1':1 2':2 | 3':1 2':1 1':1 7:1 5:2 7:2 | 1':1 7:1 5:1 4:1 5:1 4:1 3:1 1:1 | 7,:1 1:3 r:4 |
      6:2 r:1 6:1 1':2 6:2 | 5:2 r:1 5:1 7:2 5:2 | 6:1 1':1 3':1 1':1 2':1 1':1 6:2 | 7:4 r:1 7:1 2':2 | 1':1 r:1 1':1 r:1 1':1 2':1 3':2 | 4':1 3':1 1':1 7:1 1':2 5:2 | 3':1 2':1 7:1 6:1 5:1 6:1 7:2 | 1':2 r:1 1':1 r:4`,
  },
  savanna: {
    mood: 'circling, in the heat', root: 62, scale: MINOR, dark: PHRYGIAN, speed: 118, bar: 6, passes: 2, lead: ['clarinet', 'trumpet'], pad: 'cellos',
    figure: { on: 'pluck', steps: [0, 2, 1, 3, 2, 1], octave: 0 }, drums: { kick: 'x.....x...x.', tom: '....x.....x.', shaker: 'x.xxx.x.xxx.' },
    chords: '1 3 5 | 1 3 5 | 7 2 4 | 7 2 4 | 4 6 1 | 4 6 1 | 7 2 4 | 1 3 5 | 4 6 1 | 4 6 1 | 1 3 5 | 1 3 5 | 2 4 6 | 2 4 6 | 7 2 4 | 1 3 5',
    tune: `5:2 6:1 5:3 | 3:2 2:1 1:3 | 1:2 2:1 4:2 2:1 | 2:5 r:1 | 5:2 6:1 1':3 | 6:2 5:1 4:3 | 3:2 4:1 2:2 7,:1 | 1:5 r:1 |
      1':2 7:1 6:2 5:1 | 6:4 4:2 | 5:2 4:1 3:2 2:1 | 3:4 1:2 | 4:1 5:1 6:1 1':2 2':1 | 1':2 6:1 4:3 | 7:2 6:1 4:2 2:1 | 1:5 r:1`,
  },
  tundra: {
    mood: 'cold, slow and starving', root: 66, scale: MINOR, dark: PHRYGIAN, speed: 80, bar: 8, passes: 1, lead: ['violins', 'cellos'], pad: 'cellos',
    figure: { on: 'bell', steps: [3, null, 5, null, 4, null, 2, null], octave: 0 }, drums: { kick: 'x...............', shaker: '....x.......x...' },
    chords: '1 3 5 | 1 3 5 | 6 1 3 | 6 1 3 | 4 6 1 | 4 6 1 | 5 #7 2 | 1 3 5 | 1 3 5 | 1 3 5 | 6 1 3 | 2 4 6 | 6 1 3 | 1 3 5 | 5 #7 2 | 1 3 5',
    tune: `5:6 4:2 | 3:8 | 6:6 5:2 | 3:4 1:4 | 4:6 3:2 | 1:4 2:2 3:2 | 2:4 #7,:4 | 1:6 r:2 |
      1':6 7:2 | 5:8 | 6:4 7:2 1':2 | 2':6 r:2 | 3':6 2':2 | 1':4 5:4 | 4:3 3:1 2:2 #7,:2 | 1:8`,
  },
  delta: {
    mood: 'still water, with eyes in it', root: 61, scale: MINOR, dark: HUNGARIAN, speed: 104, bar: 6, passes: 2, lead: ['clarinet', 'cellos'], pad: 'cellos',
    figure: { on: 'harp', steps: [0, 2, 3, 5, 4, 3], octave: 0 }, drums: { kick: 'x...........', shaker: '....x...x...', hat: '........x...' },
    chords: '1 3 5 | 1 3 5 | 5 7 2 | 5 7 2 | 6 1 3 | 4 6 1 | 1 3 5 | 1 3 5 | 4 6 1 | 6 1 3 | 4 6 1 | 1 3 5 | 2 4 6 | 5 7 2 | 1 3 5 | 1 3 5',
    tune: `3:3 5:1 6:2 | 5:4 3:2 | 2:3 3:1 5:2 | 2:5 r:1 | 3:3 5:1 6:2 | 1':4 6:2 | 5:2 3:2 2:2 | 1:5 r:1 |
      6:2 1':2 2':2 | 3':4 1':2 | 2':3 1':1 6:2 | 5:5 r:1 | 6:2 1':2 3':2 | 2':3 6:1 7:2 | 1':2 5:2 3:2 | 1:5 r:1`,
  },
};

export type Version = 'wild' | 'wild boss' | 'mutated' | 'mutated boss';
export const VERSIONS: readonly Version[] = ['wild', 'mutated', 'wild boss', 'mutated boss'];
const NOTE = /^([#b]?)(\d)([',]*)$/;
// A step of the scale as a key on the piano. The bends belong to the bright scale, so a dark one leaves them out.
export const keyOf = (word: string, { root, scale, dark }: Pick<Score, 'root' | 'scale' | 'dark'>, isDark: boolean): number => {
  const [, bend, step = '1', octaves = ''] = NOTE.exec(word) ?? [];
  const shift = isDark ? 0 : { '#': 1, b: -1 }[bend ?? ''] ?? 0;
  const high = octaves.split('').reduce((sum, mark) => sum + (mark === '\'' ? 12 : -12), 0);
  const height = (isDark ? dark : scale)[Number(step) - 1];
  if (height === undefined || !NOTE.test(word)) throw new Error(`not a note: ${word}`);
  return root + height + shift + high;
};

export type Note = { readonly key: number; readonly at: number; readonly length: number }; // in eighths
export const tuneOf = (score: Score, isDark: boolean): Note[] => {
  const notes: Note[] = [];
  for (const [bar, words] of score.tune.split('|').entries()) {
    let at = bar * score.bar;
    for (const word of words.trim().split(/\s+/)) {
      const [name = '', length = '1'] = word.split(':');
      if (name !== 'r') notes.push({ key: keyOf(name, score, isDark), at, length: Number(length) });
      at += Number(length);
    }
    if (at !== (bar + 1) * score.bar) throw new Error(`bar ${bar + 1} is ${at - bar * score.bar} eighths long`);
  }
  return notes;
};
export const chordsOf = (score: Score, isDark: boolean): number[][] => score.chords.split('|').map((bar) => {
  const keys = bar.trim().split(/\s+/).map((word) => keyOf(word, score, isDark));
  return keys.map((key, i) => (i > 0 && key < (keys[0] ?? 0) ? key + 12 : key)); // stacked upwards from its first note
});
