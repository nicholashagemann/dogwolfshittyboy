import assert from 'node:assert/strict';
import { RULES } from '../src/rules/balance.ts';
import type { Game } from '../src/rules/game.ts';
import { AREA_IDS } from '../src/rules/species.ts';
import type { AreaId } from '../src/rules/species.ts';
import { UNDECIDED, whereabouts } from '../src/ui/page.ts';
import type { Showing } from '../src/ui/page.ts';
import { pageFor } from '../src/ui/pages.ts';
import { healing } from '../src/ui/spoils.ts';
import { at, check, choose, onMap } from './arena.ts';

const STILL: Showing = { tick: 0, dots: 3, calm: false, doing: null, flash: null, caption: '' };
// The map with the last boss in one area, after so many wins in each.
const mapWith = (last: AreaId, beaten: (id: AreaId) => number, more: { readonly dna?: number; readonly heals?: number } = {}): Game => {
  const game = onMap();
  const { run, self } = at(game, 'map');
  const wins = { woods: beaten('woods'), mountains: beaten('mountains'), jungle: beaten('jungle'), savanna: beaten('savanna'), tundra: beaten('tundra'), delta: beaten('delta') };
  return { ...game, scene: { at: 'map', self: { ...self, hp: 0.5 }, run: { ...run, last, beaten: wins, ...more } } };
};
const cardsOf = (game: Game) => pageFor(game, UNDECIDED, STILL).widgets.flatMap((widget) => (widget.kind === 'card' ? [widget] : []));
const NAMED: Readonly<Record<AreaId, string>> = { woods: "Evergreen's Woods", mountains: "Ghost Saber's Peaks", jungle: "Minotaur's Jungle", savanna: "Bone Eater's Savanna", tundra: "Fortress' Tundra", delta: "Reaper's Delta" };

check('the last area is called after its boss once the areas have mutated, and nothing gives it away before', () => {
  for (const last of AREA_IDS) {
    const titles = (wins: number): string[] => cardsOf(mapWith(last, () => wins)).map(({ title }) => title);
    assert.ok(titles(1).includes(NAMED[last]), `${last}: ${titles(1).join(', ')}`);
    assert.equal(titles(1).filter((title) => title.includes("'")).length, 1);
    assert.deepEqual(titles(0), ['Woods', 'Mountains', 'Jungle', 'Savanna', 'Tundra', 'Delta']);
    assert.ok(cardsOf(mapWith(last, () => 0)).every(({ press, hint }) => press !== null && !hint.includes('last boss')));
  }
});
check('it is grey and says why until the other five are beaten, then it opens under the same name', () => {
  for (const last of AREA_IDS) {
    const shut = cardsOf(mapWith(last, () => 1)).filter(({ press }) => press === null);
    assert.deepEqual(shut.map(({ title, hint }) => [title, hint]), [[NAMED[last], 'the last boss waits here. Beat the other five areas first']]);
    const finale = mapWith(last, (id) => (id === last ? 1 : 2));
    const open = cardsOf(finale).filter(({ press }) => press !== null);
    assert.deepEqual(open.map(({ title }) => title), [NAMED[last]]);
    assert.equal(whereabouts(at(choose(finale, ({ do: verb }) => verb === 'hunt'), 'fight')).place, NAMED[last]);
  }
});
check('the heal button says what this heal costs and what the next one will', () => {
  for (const heals of [0, 1, 4]) {
    const cost = RULES.heal.cost + heals * RULES.heal.more;
    const { title, hint = '' } = healing(at(mapWith('delta', () => 0, { dna: 20, heals }), 'map'));
    assert.equal(title, `heal: ${cost} DNA`);
    assert.ok(hint.endsWith(`The next heal costs ${cost + RULES.heal.more} DNA`), hint);
  }
});
