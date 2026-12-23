import assert from 'node:assert/strict';
import { born, moveOf, purebred } from '../src/rules/creature.ts';
import { fighter } from '../src/rules/fight.ts';
import { RULES } from '../src/rules/balance.ts';
import { MOVES } from '../src/rules/moves.ts';
import { area, AREA_IDS } from '../src/rules/species.ts';
import { UNDECIDED } from '../src/ui/page.ts';
import { pageFor } from '../src/ui/pages.ts';
import { at, check, hunting } from './arena.ts';

const pageAt = (boss: ReturnType<typeof area>['boss'], charge: number, compare: boolean): string => {
  const game = hunting(1, 'dog');
  const { fight } = at(game, 'fight');
  Object.assign(fight, { foe: fighter(born(purebred(boss)), 'boss'), intent: { move: 'bite', shown: 'bite', aim: 'body', focus: false } });
  for (const id of MOVES) fight.foe.charge[id] = charge;
  const { widgets, alt } = pageFor(game, { ...UNDECIDED, compare }, { tick: 0, dots: 3, calm: false, doing: null, flash: null, caption: '' });
  // A plate and the chart are handed the whole animal, charge and all, and draw none of it. Everything else counts.
  return JSON.stringify([alt, widgets], (key, value: unknown) => (key === 'charge' && typeof value === 'object' ? undefined : value));
};
check("nothing written or drawn beside the animals tells a boss's charge: you have to count it", () => {
  for (const id of AREA_IDS) {
    const { boss } = area(id);
    assert.ok(moveOf(born(purebred(boss)), 'special') !== null, boss);
    for (const compare of [false, true]) for (let charge = 0; charge < RULES.full; charge++) assert.equal(pageAt(boss, charge, compare), pageAt(boss, RULES.full, compare), `${boss} at ${charge}`);
  }
});
