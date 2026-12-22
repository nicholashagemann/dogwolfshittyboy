import assert from 'node:assert/strict';
import type { Fighter } from '../src/rules/fight.ts';
import type { Game } from '../src/rules/game.ts';
import { AREA_IDS } from '../src/rules/species.ts';
import { endingOf, endingPage } from '../src/ui/ending.ts';
import { UNDECIDED } from '../src/ui/page.ts';
import type { Page, Showing } from '../src/ui/page.ts';
import { pageFor } from '../src/ui/pages.ts';
import { at, check, choose, finish, hunting } from './arena.ts';

const STILL: Showing = { tick: 0, dots: 3, calm: false, doing: null, flash: null, caption: '' };
const LOST = ['head', 'legs', 'tail'] as const;
const hurt = ({ parts }: Fighter): void => { for (const part of LOST) parts[part] = 0; };
const showsWounds = ({ beasts }: Page): void => { assert.deepEqual(beasts.find(({ flip }) => !flip)?.broken, LOST); };
const page = (game: Game): Page => pageFor(game, UNDECIDED, STILL);

const won = (): Game => {
  const game = finish(hunting());
  hurt(at(game, 'spoils').self);
  return game;
};
check('an animal keeps its wounds in the picture: after a win, at home and in the next fight', () => {
  showsWounds(page(won()));
  showsWounds(page(choose(won(), ({ do: verb }) => verb === 'leave')));
  showsWounds(page(choose(won(), ({ do: verb }) => verb === 'feast')));
});
check('and when it dies, and when it has beaten everything', () => {
  const dying = hunting();
  const { fight } = at(dying, 'fight');
  hurt(fight.you);
  fight.you.hp = 0.0001;
  Object.assign(fight.you, { last: 0 });
  const dead = choose(dying, (action) => action.do === 'turn');
  const death = endingOf(dying, dead, false);
  assert.ok(death !== null && 'death' in death, 'it lived');
  showsWounds(endingPage(death, STILL));

  const last = hunting(1, 'pig');
  const scene = at(last, 'fight');
  for (const id of AREA_IDS) scene.run.beaten[id] = id === scene.hunt.area ? 1 : 2;
  scene.hunt.step = 3;
  const over = finish(last);
  hurt(at(over, 'won').self);
  showsWounds(page(over));
  const win = endingOf(last, over, false);
  assert.ok(win !== null);
  showsWounds(endingPage(win, STILL));
});
