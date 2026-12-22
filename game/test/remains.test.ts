import assert from 'node:assert/strict';
import { draw, geneOf, isDrawn, remains } from '../src/art/animal.ts';
import { born, purebred } from '../src/rules/creature.ts';
import type { Game } from '../src/rules/game.ts';
import { AREA_IDS, area, STARTERS } from '../src/rules/species.ts';
import { deathOf } from '../src/ui/death.ts';
import { deathPage } from '../src/ui/duel.ts';
import { DRIPPED, letterWidths, paintWord } from '../src/ui/extinct.ts';
import { UNDECIDED } from '../src/ui/page.ts';
import { pageFor } from '../src/ui/pages.ts';
import { at, check, choose, finish, hunting } from './arena.ts';

// What stays behind when you die: the word, and the body.
const count = (pixels: Uint8ClampedArray): number => pixels.filter((value, i) => i % 4 === 3 && value > 0).length;
const EVERY = [STARTERS, ...AREA_IDS.map((id) => area(id).prey), AREA_IDS.map((id) => area(id).boss)].flat();
check('every animal leaves a body that has been eaten, but not all of it', () => {
  for (const id of EVERY) {
    assert.ok(isDrawn(id));
    const gene = geneOf(born(purebred(id)));
    const [whole, left] = [count(draw(gene, { fallen: true })), count(remains(gene))];
    assert.ok(left < whole * 0.97 && left > whole * 0.35, `${id}: ${left} of ${whole}`);
  }
});
type Mark = { readonly x: number; readonly y: number };
const bled = (frame: number): Mark[] => {
  const marks: Mark[] = [];
  const spots = letterWidths.map((_, i) => i * 40);
  paintWord({ rect: (x, y) => { marks.push({ x, y }); } }, spots, 0, frame);
  return marks;
};
check('the word bleeds, further and further, and out of its own letters', () => {
  assert.equal(letterWidths.length, 'Extinct'.length);
  const lengths = [0, 30, 60, DRIPPED].map((frame) => bled(frame).length);
  assert.deepEqual(lengths, lengths.toSorted((a, b) => a - b));
  assert.equal(new Set(lengths).size, 4);
  const word = new Set(bled(0).map(({ x, y }) => `${x} ${y}`));
  const drops = bled(DRIPPED).filter(({ x, y }) => y >= 45 && !word.has(`${x} ${y}`));
  assert.ok(drops.length > 30 && drops.every(({ x }) => word.has(`${x} 40`)), 'blood hangs from nothing');
});

const STILL = { tick: 0, dots: 3, calm: false, doing: null, flash: null, caption: '' } as const;
const lying = (game: Game) => pageFor(game, UNDECIDED, STILL).remains ?? null;
const dies = (game: Game): { readonly before: Game; readonly after: Game } => {
  Object.assign(at(game, 'fight').fight.you, { hp: 0.0001, last: 0, ruse: 0 });
  let [before, after] = [game, game];
  while (after.scene.at === 'fight') [before, after] = [after, choose(after, (action) => action.do === 'turn' && action.plan.move === 'call')];
  return { before, after };
};
const comeBack = (game: Game, where: string): Game => choose(choose(game, ({ do: verb }) => verb === 'born'), (action) => action.do === 'hunt' && action.area === where);
check('your last body lies in the fight with its killer, as it was, and nowhere else', () => {
  const first = hunting(4);
  at(first, 'fight').fight.you.creature.mutations.push('venom');
  at(first, 'fight').fight.you.parts.tail = 0;
  assert.equal(lying(first), null);
  const { after } = dies(first);
  assert.equal(lying(after), null);
  const back = comeBack(after, 'woods');
  const { genome } = at(first, 'fight').fight.you.creature;
  assert.equal(lying(back)?.gene, geneOf({ genome, secret: null, mutations: ['venom'] }, ['tail']));
  const [mine = 0, theirs = 0] = pageFor(back, UNDECIDED, STILL).beasts.map(({ x }) => x);
  assert.ok((lying(back)?.x ?? 0) > mine && (lying(back)?.x ?? 999) < theirs);
  assert.equal(lying(comeBack(after, 'delta')), null);
  assert.equal(lying(finish(back)), null); // you won: it is yours again
});
check('dying at your own body leaves the old one lying there while the light goes', () => {
  const again = dies(comeBack(dies(hunting(4)).after, 'woods'));
  const death = deathOf(again.before, again.after);
  assert.ok(death !== null);
  assert.ok(deathPage(death, STILL).remains);
});
