import assert from 'node:assert/strict';
import { RULES } from '../src/rules/balance.ts';
import { act, newGame } from '../src/rules/game.ts';
import type { Action, Game } from '../src/rules/game.ts';
import { deathOf } from '../src/ui/death.ts';
import { UNDECIDED } from '../src/ui/page.ts';
import { pageFor } from '../src/ui/pages.ts';
import { advance, show } from '../src/ui/playback.ts';
import type { Playback } from '../src/ui/playback.ts';
import { appearing } from '../src/ui/stack.ts';
import type { Effect } from '../src/ui/effects.ts';
import { at, check, hunting, SEEDS } from './arena.ts';

// An animal that can play dead, hit when it has nothing left.
const fooled = (action: Action): { readonly before: Game; readonly after: Game } => {
  for (const seed of SEEDS) {
    const before = { ...hunting(1, 'dog'), seed };
    const { you } = at(before, 'fight').fight;
    Object.assign(you, { hp: 0.0001, last: 0, ruse: 1 }); // as an opossum has
    const after = act(before, action);
    if (after.events.at(-1)?.kind === 'ruse') return { before, after };
  }
  throw new Error('it never had to');
};
const TRIES: readonly Action[] = [{ do: 'flee' }, { do: 'turn', plan: { move: 'call', aim: 'body', focus: false } }];

type Step = { readonly kind: string; readonly ruse: boolean; readonly caption: string };
const stepsOf = ({ before, after }: ReturnType<typeof fooled>): Step[] => {
  const steps: Step[] = [];
  let playback: Playback | null = { game: before, events: after.events, t: 0 };
  while (playback !== null) {
    const { doing: both, caption } = show(playback, 0);
    const doing = both?.you;
    const running = doing?.kind === 'leaving' && doing.turned === true;
    steps.push({ kind: running ? 'running' : String(doing?.kind), ruse: playback.events[0]?.kind === 'ruse', caption });
    playback = advance(playback).playback;
  }
  return steps;
};
check('playing dead is seen: it drops, lies still for a second, then turns and runs, and never drops twice', () => {
  for (const action of TRIES) {
    const steps = stepsOf(fooled(action));
    const kinds = steps.map(({ kind }) => kind);
    const [drops, runs] = [kinds.indexOf('fallen'), kinds.indexOf('running')];
    assert.ok(drops > 0 && kinds.slice(drops, runs).every((kind) => kind === 'fallen') && kinds.slice(runs).every((kind) => kind === 'running'), kinds.join(' '));
    assert.ok(steps.filter(({ kind, ruse }) => ruse && kind === 'fallen').length >= 12, 'too short to be fooled by');
    for (const { kind, caption } of steps) assert.equal(caption === 'played dead', kind === 'running');
  }
});
check('its health bar is empty until it gets up, then "played dead" is said over it, and it is no death', () => {
  const { before, after } = fooled({ do: 'flee' });
  assert.equal(deathOf(before, after), null);
  assert.equal(at(after, 'map').self.hp, RULES.playDead);
  let effects: Effect[] = [];
  let playing: Playback | null = { game: before, events: after.events, t: 0 };
  const health: number[] = [];
  while (playing !== null) {
    const frame = advance(playing);
    effects = appearing(effects, { ...frame, playing, game: after, dots: 3 });
    if (effects.some((effect) => effect.kind === 'said' && effect.words === 'played dead')) health.push(at(playing.game, 'fight').fight.you.hp);
    playing = frame.playback;
  }
  assert.deepEqual([health[0], health.at(-1)], [0, RULES.playDead]);
  assert.deepEqual(effects, []);
});
check('the opossum achievement gives half its answer away', () => {
  const page = pageFor(newGame(1), { ...UNDECIDED, bragging: 2 }, { tick: 0, dots: 3, calm: true, caption: '', doing: null, flash: null });
  const chip = page.widgets.find((widget) => widget.kind === 'chip' && widget.title === 'tricked ya!');
  assert.ok(chip !== undefined && 'hint' in chip);
  assert.equal(chip.hint, 'something about an opossum');
});
