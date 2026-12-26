import assert from 'node:assert/strict';
import { achievement, ACHIEVEMENT_IDS } from '../src/rules/achievements.ts';
import type { AchievementId } from '../src/rules/achievements.ts';
import { newGame } from '../src/rules/game.ts';
import { AWARD, LINES, starOf } from '../src/ui/award.ts';
import { corners } from '../src/ui/header.ts';
import { lean } from '../src/ui/lean.ts';
import { UNDECIDED } from '../src/ui/page.ts';
import type { Choice, Page } from '../src/ui/page.ts';
import { pageFor } from '../src/ui/pages.ts';
import { pressables } from '../src/ui/pressable.ts';
import { NO_TOAST } from '../src/ui/toast.ts';
import { isLean, paint } from '../src/ui/widgets.ts';
import { check } from './arena.ts';
import { recorder } from './recorder.ts';

// Your achievements, and one of them close up.
const STILL = { tick: 0, dots: 3, doing: null, flash: null, caption: '', calm: true } as const;
const QUIET = { sound: false, music: false };
const FOUND: AchievementId[] = ['dogwolf', 'poacher'];
const brags = (choice: Partial<Choice>): Page => pageFor({ ...newGame(1), found: FOUND }, { ...UNDECIDED, bragging: 1, ...choice }, STILL);
const chipFor = (id: AchievementId) => [1, 2].flatMap((page) => brags({ bragging: page }).widgets).find((widget) => widget.kind === 'chip' && widget.title === achievement(id).title);
const presses = (page: Page) => pressables(page, { toasts: NO_TOAST, corners: corners(false, QUIET) });

check('only an achievement you have can be opened', () => {
  for (const id of ACHIEVEMENT_IDS) {
    const chip = chipFor(id);
    assert.ok(chip?.kind === 'chip', id);
    assert.deepEqual([chip.press, chip.on], FOUND.includes(id) ? [{ kind: 'award', id }, true] : [null, false], id);
  }
});
check('close up nothing behind it can be pressed, and a press anywhere puts it away', () => {
  const open = lean({ kind: 'award', id: 'poacher' }, { ...UNDECIDED, bragging: 2 });
  const page = brags(open);
  const [close, ...more] = presses(page);
  assert.ok(close && isLean({ kind: 'award', id: null }));
  assert.deepEqual([close.box, close.press, more], [[0, 0, 480, 270], { kind: 'award', id: null }, []]);
  assert.ok(presses(brags({})).length > 20);
  assert.deepEqual([lean({ kind: 'award', id: null }, open).award, lean({ kind: 'brag', page: 0 }, open).award], [null, null]);
});
check('its button has the name of the one behind it, so the keyboard comes back to it', () => {
  const chip = chipFor('poacher');
  const [close] = presses(brags({ bragging: 2, award: 'poacher' }));
  assert.ok(chip?.kind === 'chip' && close);
  assert.deepEqual([close.label, close.hint], [chip.label, chip.hint]);
});
check('it is told to a screen reader too', () => {
  assert.ok(brags({ award: 'poacher' }).alt.endsWith(`${achievement('poacher').title}: ${LINES.poacher}`));
  assert.ok(!brags({}).alt.includes(LINES.poacher));
});
const wordsUnder = (award: AchievementId | null): string[] => pageFor({ ...newGame(1), found: FOUND }, { ...UNDECIDED, bragging: 1, award }, { ...STILL, caption: 'dogwolf: dog and wolf' }).widgets.flatMap((widget) => (widget.kind === 'words' ? [widget.words] : []));
check('the card has its title and its joke, and no other words under it', () => {
  assert.deepEqual([wordsUnder('dogwolf'), wordsUnder(null)], [[''], ['dogwolf: dog and wolf']]);
});
check('every achievement has a joke of its own that stays on its card, and an animal', () => {
  assert.equal(new Set(Object.values(LINES)).size, ACHIEVEMENT_IDS.length);
  const [x, , w] = AWARD;
  for (const id of ACHIEVEMENT_IDS) {
    const pen = recorder();
    paint(pen, { kind: 'award', id });
    const words = pen.said.map((each) => each.words).join(' ').toLowerCase();
    assert.equal(words, `${achievement(id).title} ${LINES[id]}`.toLowerCase(), id);
    const text = pen.laid.slice(-1 - pen.said.length, -1);
    assert.ok(text.every(({ from, to }) => from > x + 124 && to < x + w - 5), id);
    assert.ok(pen.said.length <= 8, `${id} runs into the cup`);
  }
  assert.deepEqual([starOf('poacher').gone, starOf('resting').pose], [['head'], { fallen: true }]);
});
