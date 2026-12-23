import { blank, bow, drum, level, play, room } from './band.ts';
import type { Drum, Tape } from './band.ts';
import { RATE } from './samples.ts';
import type { Library } from './samples.ts';
import { chordsOf, tuneOf } from './scores.ts';
import type { Note, Score, Version } from './scores.ts';

// One melody, four ways, none of them kind. Mutated: a crueller scale, slower, lower and sour. A boss: faster and heavier. A mutated boss: both.
type Manner = { readonly dark: boolean; readonly boss: boolean; readonly speed: number };
const MANNERS: Readonly<Record<Version, Manner>> = {
  wild: { dark: false, boss: false, speed: 0.96 }, mutated: { dark: true, boss: false, speed: 0.9 },
  'wild boss': { dark: false, boss: true, speed: 1.22 }, 'mutated boss': { dark: true, boss: true, speed: 1.15 },
};
const RANGE: Readonly<Record<string, readonly [number, number]>> = { flute: [60, 96], violins: [55, 86], clarinet: [50, 90], trumpet: [54, 84], horn: [48, 77], cellos: [36, 77], harp: [28, 101] };
export const within = (instrument: string, key: number): number => {
  const [low, high] = RANGE[instrument] ?? [0, 127];
  if (key < low) return within(instrument, key + 12);
  return key > high ? within(instrument, key - 12) : key;
};
// Moving a whole phrase by octaves keeps its shape; moving single notes would break the tune.
export const settle = (instrument: string, notes: readonly Note[], wish: number): Note[] => {
  const [low, high] = RANGE[instrument] ?? [0, 127];
  const [bottom, top] = [Math.min(...notes.map(({ key }) => key)), Math.max(...notes.map(({ key }) => key))];
  const shift = [wish, wish + 12, wish - 12, wish + 24, wish - 24].find((each) => bottom + each >= low && top + each <= high);
  if (shift === undefined) throw new Error(`${instrument} cannot reach from ${bottom} to ${top}`);
  return notes.map((note) => ({ ...note, key: note.key + shift }));
};

type Session = { readonly tape: Tape; readonly library: Library; readonly score: Score; readonly manner: Manner; readonly eighth: number; readonly start: number; readonly pass: number };
const secondsIn = (score: Score, { speed }: Manner): number => 30 / (score.speed * speed);

type Seat = { readonly player: string; readonly wish: number; readonly loud: number; readonly pan: number };
// The tune itself, low, and whoever plays along an octave below: a clarinet in the dark, brass for a boss.
const seatsFor = (own: string, { dark, boss }: Manner): Seat[] => [
  { player: own, wish: dark || boss ? -12 : 0, loud: boss ? 1.5 : 1.05, pan: 0.08 },
  ...[...(dark ? ['clarinet'] : []), ...(boss ? [own === 'trumpet' ? 'horn' : 'trumpet'] : [])].map((player) => ({ player, wish: -12, loud: boss ? 0.8 : 0.6, pan: -0.3 })),
];
const melody = ({ tape, library, score, manner, eighth, start, pass }: Session): void => {
  const half = 8 * score.bar;
  const notes = tuneOf(score, manner.dark);
  const [short, force] = manner.boss ? [0.8, 100] : [0.94, 75];
  for (const [i, part] of [notes.filter(({ at }) => at < half), notes.filter(({ at }) => at >= half)].entries())
    for (const { player, wish, loud, pan } of seatsFor(score.lead[(i + pass) % 2] ?? 'flute', manner))
      for (const { key, at, length } of settle(player, part, wish))
        bow(tape, library, player, { key, at: start + at * eighth, length: length * eighth * short, force, loud, pan, sour: manner.dark ? 0.6 : 0.12 });
};

// Long chords underneath, and the figure that ripples through them.
const chordsUnder = ({ tape, library, score, manner: { dark, boss }, eighth, start }: Session): void => {
  const length = score.bar * eighth;
  const [loud, sour] = [boss ? 0.32 : 0.26, dark ? 0.8 : 0];
  for (const [bar, chord] of chordsOf(score, dark).entries())
    for (const [i, key] of chord.entries()) bow(tape, library, score.pad, { key: within(score.pad, key - 12), at: start + bar * length, length: length * 0.98, loud, pan: i * 0.4 - 0.4, sour });
};
// The home note, too low to sing. In the dark a tritone hangs over it, and high strings lean on the note beside home.
const dread = ({ tape, library, score, manner: { dark }, eighth, start }: Session): void => {
  const length = score.bar * eighth;
  for (let bar = 0; bar < 16; bar++) {
    const long = { at: start + bar * length, length: length * 1.05, pan: 0 };
    play(tape, 'drone', { ...long, key: score.root - 24, loud: dark ? 0.55 : 0.38 });
    if (!dark) continue;
    if (bar % 2 === 1) play(tape, 'drone', { ...long, key: score.root - 18, loud: 0.3 });
    if (bar % 4 > 1) for (const step of [0, 1]) bow(tape, library, 'violins', { key: within('violins', score.root + step + 12), at: long.at, length: length * 0.98, loud: 0.13, pan: step - 0.5, sour: 1 });
  }
};
type Pluck = { readonly step: number; readonly i: number; readonly pan: number };
const plucksOf = ({ figure: { steps } }: Score): Pluck[] => steps.flatMap((step, i) => (step === null ? [] : [{ step, i, pan: i % 2 === 0 ? -0.45 : 0.45 }]));
const figure = ({ tape, library, score, manner: { dark }, eighth, start }: Session): void => {
  const { on, octave } = score.figure;
  for (const [bar, chord] of chordsOf(score, dark).entries())
    for (const { step, i, pan } of plucksOf(score)) {
      const key = (chord[step % 3] ?? 60) + 12 * (Math.floor(step / 3) + octave - 1);
      const strike = { at: start + (bar * score.bar + i) * eighth, loud: 0.36, pan };
      if (on === 'harp') bow(tape, library, on, { ...strike, key: within(on, key), length: eighth * 3, sour: dark ? 0.4 : 0 });
      else play(tape, on, { ...strike, key, length: on === 'bell' ? 1.6 : 0.5 });
    }
};

// Two long notes a bar, or for a boss one on every eighth that jumps an octave on each fourth.
const bassFor = (bar: number, boss: boolean): { readonly i: number; readonly jump: number; readonly long: number }[] =>
  boss ? Array.from({ length: bar }, (_, i) => ({ i, jump: i % 4 === 3 ? 12 : 0, long: 0.9 })) : [0, Math.ceil(bar / 2)].map((i) => ({ i, jump: 0, long: bar / 2.2 }));
const bassline = ({ tape, score, manner: { dark, boss }, eighth, start }: Session): void => {
  const [voice, loud] = [dark || boss ? 'growl' : 'bass', boss ? 0.62 : 0.55] as const;
  for (const [bar, chord] of chordsOf(score, dark).entries())
    for (const { i, jump, long } of bassFor(score.bar, boss))
      play(tape, voice, { key: 33 + (((chord[0] ?? 60) - 33) % 12) + jump, at: start + (bar * score.bar + i) * eighth, length: eighth * long, loud, pan: 0 });
};

// Low strings sawing under everything. At the end of each fourth bar they lean on the note just above, which wants to fall.
type Saw = { readonly i: number; readonly lean: number; readonly accent: number };
const sawsFor = (length: number, bar: number, boss: boolean): Saw[] =>
  Array.from({ length }, (_, i) => ({ i, lean: Number(bar % 4 === 3 && i >= length - 2), accent: i % 4 === 0 ? 1 : 0.7 })).filter(({ i }) => boss || i % 2 === 0);
const strings = ({ tape, library, score, manner: { dark, boss }, eighth, start }: Session): void => {
  const [loud, force, sour] = [boss ? 0.75 : 0.4, boss ? 100 : 75, dark ? 0.5 : 0];
  for (const [bar, chord] of chordsOf(score, dark).entries())
    for (const { i, lean, accent } of sawsFor(score.bar, bar, boss))
      bow(tape, library, 'cellos', { key: 36 + (((chord[0] ?? 60) - 36) % 12) + lean, at: start + (bar * score.bar + i) * eighth, length: eighth * 0.55, force, loud: loud * accent, pan: 0.25, sour });
};
// Brass that swells up out of the floor every fourth bar of a boss: home, and the tritone over it.
const brass = ({ tape, library, score, manner: { boss }, eighth, start }: Session): void => {
  if (!boss) return;
  for (let bar = 0; bar < 16; bar += 4)
    for (const step of [0, 6]) bow(tape, library, 'horn', { key: within('horn', score.root - 12 + step), at: start + bar * score.bar * eighth, length: score.bar * eighth * 0.6, force: 100, loud: 0.5, pan: step === 0 ? -0.2 : 0.3, sour: 0.4 });
};

const FAST: Readonly<Record<number, Readonly<Partial<Record<Drum, string>>>>> = {
  8: { kick: 'x..x..x.x..x..x.', snare: '....x.......x..x', hat: 'x.x.x.x.x.x.x.x.', tom: '..........x..xx.' },
  6: { kick: 'x..x..x..x..', snare: '......x....x', hat: 'x.x.x.x.x.x.', tom: '....x.....xx' },
};
const LOUD: Readonly<Record<Drum, number>> = { kick: 0.95, snare: 0.58, hat: 0.2, tom: 0.72, shaker: 0.26, boom: 1 };
const SIDE: Readonly<Record<Drum, number>> = { kick: 0, snare: 0.1, hat: 0.35, tom: -0.35, shaker: -0.5, boom: 0 };
const patternsFor = ({ drums, bar }: Score, { dark, boss }: Manner): Readonly<Partial<Record<Drum, string>>> => {
  if (boss) return { ...drums, ...FAST[bar] };
  return dark ? { ...drums, hat: '' } : drums;
};
const drums = ({ tape, score, manner, eighth, start }: Session): void => {
  const patterns = patternsFor(score, manner);
  const [force, every, boom] = manner.boss ? [1, 2, 0.95] : [0.62, 4, 0.6]; // the great drum opens every second bar of a boss, or every fourth
  const hits = (['kick', 'snare', 'hat', 'tom', 'shaker'] as const).flatMap((name) => (patterns[name] ?? '').split('').flatMap((mark, i) => (mark === 'x' ? [{ name, i }] : [])));
  for (let bar = 0; bar < 16; bar++) {
    const at = start + bar * score.bar * eighth;
    if (bar % every === 0) drum(tape, 'boom', { at, loud: LOUD.boom * boom, pan: SIDE.boom });
    for (const { name, i } of hits) drum(tape, name, { at: at + (i / 2) * eighth, loud: LOUD[name] * force * (i % 4 === 0 ? 1 : 0.72), pan: SIDE[name] });
  }
};

export const lengthOf = (score: Score, version: Version): number => Math.round(16 * score.bar * score.passes * secondsIn(score, MANNERS[version]) * RATE);
export const perform = (score: Score, version: Version, library: Library): Tape => {
  const manner = MANNERS[version];
  const eighth = secondsIn(score, manner);
  const tape = blank(lengthOf(score, version));
  for (let pass = 0; pass < score.passes; pass++) {
    const session: Session = { tape, library, score, manner, eighth, pass, start: pass * 16 * score.bar * eighth };
    for (const section of [melody, chordsUnder, dread, figure, bassline, strings, brass, drums]) section(session);
  }
  return level(room(tape, manner.dark ? 0.88 : 0.82, manner.boss ? 0.16 : 0.3));
};
