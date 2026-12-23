import { settle, within } from './arrange.ts';
import { blank, bow, drum, level, play, room } from './band.ts';
import type { Drum, Tape } from './band.ts';
import type { Home } from './homes.ts';
import { RATE } from './samples.ts';
import type { Library } from './samples.ts';
import { chordsOf, tuneOf } from './scores.ts';

// The home tunes, by a small band: one player at a time over a rippling figure, and as little else as the tune asks for.
type Evening = { readonly tape: Tape; readonly library: Library; readonly home: Home; readonly eighth: number; readonly start: number; readonly pass: number };
const asScore = (home: Home) => ({ ...home, dark: home.scale });
const chordsIn = (home: Home): number[][] => chordsOf(asScore(home), false);

const melody = ({ tape, library, home, eighth, start, pass }: Evening): void => {
  const half = 8 * home.bar;
  const notes = tuneOf(asScore(home), false);
  for (const [i, part] of [notes.filter(({ at }) => at < half), notes.filter(({ at }) => at >= half)].entries()) {
    const player = home.lead[(i + pass) % 2] ?? 'flute';
    for (const { key, at, length } of settle(player, part, 0)) bow(tape, library, player, { key, at: start + at * eighth, length: length * eighth * 0.96, force: 60, loud: 0.85, pan: 0.08, sour: 0.08 + home.sour });
  }
};
const chordsUnder = ({ tape, library, home, eighth, start }: Evening): void => {
  if (home.pads === 0) return;
  const length = home.bar * eighth;
  for (const [bar, chord] of chordsIn(home).entries())
    for (const [i, key] of chord.entries()) bow(tape, library, home.pad, { key: within(home.pad, key - 12), at: start + bar * length, length: length * 0.98, force: 50, loud: home.pads, pan: i * 0.4 - 0.4, sour: home.sour });
};
const figure = ({ tape, library, home, eighth, start }: Evening): void => {
  const { on, octave, steps } = home.figure;
  for (const [bar, chord] of chordsIn(home).entries()) for (const [i, step] of steps.entries()) {
    if (step === null) continue;
    const key = (chord[step % 3] ?? home.root) + 12 * (Math.floor(step / 3) + octave - 1);
    const strike = { at: start + (bar * home.bar + i) * eighth, loud: (i === 0 ? 0.36 : 0.28) * (on === 'bell' ? 1.5 : 1), pan: i % 2 === 0 ? -0.4 : 0.4 };
    if (on === 'harp') bow(tape, library, on, { ...strike, key: within(on, key), length: eighth * 4, sour: home.sour / 2 });
    else play(tape, on, { ...strike, key, length: on === 'bell' ? 2 : 0.5 });
  }
};
// One soft note at the start of each bar, and the home note held so low that it is more felt than heard.
const floor = ({ tape, home, eighth, start }: Evening): void => {
  const length = home.bar * eighth;
  for (const [bar, chord] of chordsIn(home).entries()) {
    const at = start + bar * length;
    if (home.bass > 0) play(tape, 'bass', { key: 33 + (((chord[0] ?? 60) - 33) % 12), at, length: length * 0.8, loud: home.bass, pan: 0 });
    if (home.drone > 0) play(tape, 'drone', { key: home.root - 24, at, length: length * 1.05, loud: home.drone, pan: 0 });
  }
};
const LOUD: Readonly<Record<Drum, number>> = { kick: 0.7, snare: 0.4, hat: 0.18, tom: 0.6, shaker: 0.24, boom: 1 };
const beat = ({ tape, home, eighth, start }: Evening): void => {
  for (const name of ['kick', 'snare', 'hat', 'tom', 'shaker'] as const) for (const [i, mark] of (home.drums[name] ?? '').split('').entries()) {
    if (mark !== 'x') continue;
    for (let bar = 0; bar < 16; bar++) drum(tape, name, { at: start + (bar * home.bar + i / 2) * eighth, loud: LOUD[name] * home.beat, pan: name === 'shaker' ? -0.4 : 0.15 });
  }
};

export const playHome = (home: Home, library: Library): Tape => {
  const eighth = 30 / home.speed;
  const once = 16 * home.bar * eighth;
  const tape = blank(Math.round(once * home.passes * RATE));
  for (let pass = 0; pass < home.passes; pass++) {
    const evening: Evening = { tape, library, home, eighth, pass, start: pass * once };
    for (const section of [melody, chordsUnder, figure, floor, beat]) section(evening);
  }
  return level(room(tape, 0.86, home.hall));
};
