import assert from 'node:assert/strict';
import { achievement, ACHIEVEMENT_IDS } from '../src/rules/achievements.ts';
import type { AchievementId } from '../src/rules/achievements.ts';
import { LINES } from '../src/ui/award.ts';
import { earnedIn } from '../src/ui/news.ts';
import { cheered, NO_TOAST, paintToast, TOAST, toasting, toastSpot } from '../src/ui/toast.ts';
import type { Toasts } from '../src/ui/toast.ts';
import { check } from './arena.ts';
import { recorder } from './recorder.ts';

// What comes up at the bottom of the screen when you earn an achievement.
const two: Toasts = { list: ['poacher', 'chair'], t: 0 };
const film = (from: Toasts, frames: number, busy = (frame: number): boolean => frame < 0): Toasts[] => {
  const seen = [from];
  for (let i = 0; i < frames; i++) seen.push(toasting(seen.at(-1) ?? NO_TOAST, busy(i)));
  return seen;
};
const said = (toasts: Toasts, calm = false): string => {
  const pen = recorder();
  paintToast(pen, toasts, calm);
  return pen.said.map(({ words }) => words).join(' ').toLowerCase();
};

check('only what is new is told', () => {
  assert.deepEqual(earnedIn({ found: ['dogwolf'] }, { found: ['dogwolf', 'chair', 'poacher'] }), ['chair', 'poacher']);
  assert.deepEqual(earnedIn({ found: ['dogwolf'] }, { found: ['dogwolf'] }), []);
});
check('two at once come one after the other, each for as long as it takes to read, and then nothing', () => {
  const seen = film(two, TOAST.end * 2 + 4);
  const shown = (id: AchievementId): number => seen.filter(({ list, t }) => list[0] === id && t > 0).length;
  assert.deepEqual([shown('poacher'), shown('chair')], [TOAST.end - 1, TOAST.end - 1]);
  assert.ok(seen.findIndex(({ list }) => list[0] === 'chair') > TOAST.read);
  assert.deepEqual(seen.at(-1), NO_TOAST);
});
check('it waits until the blows are over, and once it is there the next blow does not send it away', () => {
  assert.equal(film(two, 30, () => true).at(-1)?.t, 0);
  assert.equal(film(two, 30, (i) => i > 0).at(-1)?.t, 30);
});
check('a press on it puts it away, and only then can what lies under it be pressed', () => {
  assert.deepEqual([toastSpot(two), toastSpot(NO_TOAST)], [[], []]);
  const [spot] = toastSpot({ ...two, t: 20 });
  assert.ok(spot?.kind === 'spot');
  assert.deepEqual([spot.press, spot.label], [{ kind: 'cheers' }, `achievement: ${achievement('poacher').title}. ${LINES.poacher}`]);
  const sent = cheered({ ...two, t: 20 });
  assert.deepEqual([sent, toastSpot(sent)], [{ ...two, t: TOAST.read }, []]);
  assert.equal(cheered({ ...two, t: TOAST.read + 3 }).t, TOAST.read + 3);
});
check('every one can be read whole, and with less motion from the first moment', () => {
  for (const id of ACHIEVEMENT_IDS) {
    const words = `${achievement(id).title} ${LINES[id]}`.toLowerCase();
    assert.deepEqual([said({ list: [id], t: TOAST.look }), said({ list: [id], t: 1 }, true), said({ list: [id], t: 1 }), said({ list: [id], t: TOAST.read }, true)], [words, words, '', ''], id);
    const pen = recorder();
    paintToast(pen, { list: [id], t: TOAST.look }, false);
    assert.ok(pen.said.length <= 3, `${id} takes more than two lines`);
    assert.ok(pen.laid.slice(-pen.said.length).every(({ from, to }) => from >= 143 && to < 310), `${id} runs over the face`);
  }
});
