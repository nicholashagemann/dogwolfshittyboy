import type { Game } from '../src/rules/game.ts';
import type { Effect } from '../src/ui/effects.ts';
import { advance } from '../src/ui/playback.ts';
import type { Playback } from '../src/ui/playback.ts';
import { appearing } from '../src/ui/stack.ts';

// A whole turn as the screen plays it, with everything that hangs in the air at each step.
export const play = (before: Game, after: Game, begin: boolean | Playback, dots = 3): Effect[][] => {
  const steps: Effect[][] = [];
  let effects: Effect[] = [];
  let playing: Playback | null = typeof begin === 'boolean' ? { game: before, events: after.events, t: 0, focused: begin } : begin;
  while (playing !== null) {
    effects = effects.map((effect) => ({ ...effect, life: effect.life - 1 })).filter(({ life }) => life > 0);
    const frame = advance(playing);
    effects = appearing(effects, { ...frame, playing, game: after, dots });
    steps.push(effects);
    playing = frame.playback;
  }
  return steps;
};
export const wordsIn = (effects: readonly Effect[]): string[] => effects.flatMap((effect) => (effect.kind === 'said' ? [effect.words] : []));
