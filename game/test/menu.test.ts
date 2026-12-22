import assert from 'node:assert/strict';
import { born, purebred } from '../src/rules/creature.ts';
import { newGame, options } from '../src/rules/game.ts';
import type { Game } from '../src/rules/game.ts';
import { area, AREA_IDS, STARTERS } from '../src/rules/species.ts';
import { legIcon } from '../src/ui/menu.ts';
import { mealPage, pageFor, whoPage } from '../src/ui/pages.ts';
import { UNDECIDED } from '../src/ui/page.ts';
import type { Choice, Page, Showing } from '../src/ui/page.ts';
import { titled } from '../src/ui/pen.ts';
import { spread } from '../src/ui/touch.ts';
import type { Widget } from '../src/ui/widgets.ts';
import { at, check, finish, hunting, onMap } from './arena.ts';

const STILL: Showing = { tick: 0, dots: 3, calm: false, doing: null, flash: null, caption: '' };
const EVERYONE = [...STARTERS, ...AREA_IDS.flatMap((id) => area(id).prey.concat(area(id).boss))];
const lab = (mixing: boolean): Game => ({ ...newGame(1), mixing, scene: { at: 'lab', parents: EVERYONE } });
const see = (game: Game, choice: Partial<Choice> = {}, showing: Partial<Showing> = {}): Page => pageFor(game, { ...UNDECIDED, ...choice }, { ...STILL, ...showing });
const feasted = finish(hunting(1, 'dog'));
const PAGES: Readonly<Record<string, Page>> = {
  fight: see(hunting(1, 'dog')), 'fight with a special': see(hunting(1, 'pig')), map: see(onMap()), 'after a fight': see(feasted), meal: mealPage(at(feasted, 'spoils'), 1),
  lab: see(lab(false)), 'lab with crossing': see(lab(true), { parents: ['dog', 'cat'] }), achievements: see(lab(false), { bragging: 1 }), 'more achievements': see(lab(false), { bragging: 2 }),
  settings: see(onMap(), { desk: 'open' }), 'really restart': see(onMap(), { desk: 'sure' }), who: whoPage({ names: Array.from({ length: 40 }, (_, i) => `n${i}`), name: 'n1', typed: 'n' }, STILL),
};
type Button = Extract<Widget, { kind: 'card' | 'chip' }>;
const buttonsOn = ({ widgets }: Page): Button[] => widgets.filter((widget) => widget.kind === 'card' || widget.kind === 'chip');
type Box = Button['box'];
const EDGE = 1.3; // the dark line round a button
const clash = ([ax, ay, aw, ah]: Box, [bx, by, bw, bh]: Box): boolean => ax < bx + bw + EDGE && bx < ax + aw + EDGE && ay < by + bh + EDGE && by < ay + ah + EDGE;

check('on every page the buttons are on the screen, under the header, and never touch', () => {
  for (const [name, page] of Object.entries(PAGES)) {
    const boxes = buttonsOn(page).map(({ box }) => box);
    assert.ok(boxes.length > 0, name);
    for (const [i, box] of boxes.entries()) {
      const [x, y, w, h] = box;
      assert.ok(x >= 2 && y >= 15 && x + w <= 478 && y + h <= 269.5, `${name}: ${box.join(' ')}`);
      for (const other of boxes.slice(i + 1)) assert.ok(!clash(box, other), `${name}: ${box.join(' ')} on ${other.join(' ')}`);
    }
  }
});
check('every button in the menu is big enough for a finger in a 900 by 560 window', () => {
  const scale = 900 / 480;
  for (const [name, page] of Object.entries(PAGES)) {
    const all = page.widgets.filter((widget) => 'press' in widget); // they all share the space around them
    const grown = spread(all.map(({ box }) => box), Math.ceil(44 / scale), [0, 0, 480, 270 + 9]);
    for (const [, , w, h] of grown.filter((_, i) => (all[i]?.box[1] ?? 0) > 217 && all[i]?.press !== null)) assert.ok(w * scale >= 44 && h * scale >= 44, `${name}: ${w} by ${h}`);
  }
});
check('a leg attack shows the leg that does it', () => {
  assert.deepEqual(['cat', 'horse', 'elephant', 'gorilla'].map((id) => EVERYONE.filter((each) => each === id).map((each) => legIcon(born(purebred(each))))), [['leg'], ['kick'], ['stomp'], ['punch']]);
});
check('while a turn plays nothing can be pressed, and nothing changes its looks', () => {
  const [idle, busy] = [see(hunting(1, 'dog')), see(hunting(1, 'dog'), {}, { doing: { you: { kind: 'waiting' }, foe: { kind: 'waiting' } } })].map((page) => buttonsOn(page).filter(({ box }) => box[1] > 217));
  assert.ok(idle !== undefined && busy !== undefined && idle.some(({ press }) => press !== null));
  assert.deepEqual(busy.map(({ box, dim }) => [box, dim]), idle.map(({ box, dim }) => [box, dim]));
  assert.ok(busy.every(({ press }) => press === null));
});
check('a move you cannot use looks that way', () => {
  const game = hunting(1, 'dog');
  at(game, 'fight').fight.you.status.rage = 2;
  assert.deepEqual(buttonsOn(see(game)).filter(({ icon }) => icon === 'guard').map(({ dim, press }) => [dim, press]), [[true, null]]);
  assert.ok(!options(game).some((action) => action.do === 'turn' && action.plan.move === 'guard'));
});
const restarts = (desk: 'open' | 'sure'): unknown[] => buttonsOn(see(onMap(), { desk })).filter(({ title }) => title === 'restart').map(({ press }) => press);
check('starting over asks twice', () => {
  assert.deepEqual([restarts('open'), restarts('sure')], [[{ kind: 'desk', to: 'sure' }], [{ kind: 'restart' }]]);
});
check('names get a capital for every word, and only there', () => {
  assert.deepEqual(['lick wounds', "hook 'em", 'bighorn-wolf', 'Irish elk'].map(titled), ['Lick Wounds', "Hook 'em", 'Bighorn-Wolf', 'Irish Elk']);
});
