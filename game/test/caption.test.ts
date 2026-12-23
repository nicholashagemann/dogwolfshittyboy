import assert from 'node:assert/strict';
import type { Game } from '../src/rules/game.ts';
import { AREA_IDS } from '../src/rules/species.ts';
import type { SpeciesId } from '../src/rules/species.ts';
import { STAGE } from '../src/ui/brush.ts';
import { DOT } from '../src/ui/dots.ts';
import { roleFor, wideIn } from '../src/ui/glyphs.ts';
import { UNDECIDED } from '../src/ui/page.ts';
import type { Showing } from '../src/ui/page.ts';
import { pageFor } from '../src/ui/pages.ts';
import { spoken } from '../src/ui/pen.ts';
import { layWords } from '../src/ui/widgets.ts';
import type { Widget } from '../src/ui/widgets.ts';
import { at, check, finish, hunting, onMap } from './arena.ts';

// The line that says what the button under the pointer does.
const widthOf = (words: string): number => wideIn(roleFor(1), words) * DOT;
const widgetsOf = (game: Game, more: Partial<Showing> = {}): readonly Widget[] => pageFor(game, UNDECIDED, { tick: 0, dots: 3, calm: false, doing: null, flash: null, caption: '', ...more }).widgets;
const hintsOn = (game: Game): string[] => [...new Set(widgetsOf(game).flatMap((widget) => ('hint' in widget && widget.hint !== '' ? [widget.hint] : [])))];
const laid = (game: Game, hint: string, more: Partial<Showing> = {}): ReturnType<typeof layWords> => {
  const words = spoken(hint);
  const [line] = widgetsOf(game, { ...more, caption: words }).flatMap((widget) => (widget.kind === 'words' && widget.words === words ? [widget] : []));
  assert.ok(line !== undefined, `not on the page: ${words}`);
  return layWords(line, widthOf);
};
// At home after so many heals, with these parts hurt and everything on offer.
const HURT = [[], ['head'], ['legs'], ['head', 'tail'], ['head', 'legs', 'tail']] as const;
const homes = (id: SpeciesId): Game[] => [0, 12].flatMap((heals) => HURT.map((hurt): Game => {
  const game = onMap(1, id);
  const { run, self } = at(game, 'map');
  for (const area of AREA_IDS) run.beaten[area] = 1;
  Object.assign(run, { dna: 20, heals });
  Object.assign(self, { hp: 0.4, last: 0 });
  for (const part of hurt) self.parts[part] = 0.7;
  return game;
}));

check('no hint at home, in a fight or after it runs off the screen or gets smaller letters', () => {
  for (const id of ['dog', 'cat'] as const) for (const game of [...homes(id), hunting(1, id), finish(hunting(1, id))]) for (const hint of hintsOn(game)) {
    const { lines, room, box: [x, , w] } = laid(game, hint);
    assert.ok(x >= 0 && x + w <= STAGE.w, `${x} to ${x + w}: ${hint}`);
    assert.ok(lines.every((line) => widthOf(line) <= room), `too long: ${lines.join(' / ')}`);
  }
});
