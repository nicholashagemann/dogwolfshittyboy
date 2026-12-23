import assert from 'node:assert/strict';
import { geneOf, reachOf } from '../src/art/animal.ts';
import { paintPlace, PLACE_IDS } from '../src/places/places.ts';
import { WORLD } from '../src/places/plot.ts';
import type { Bounds } from '../src/places/plot.ts';
import { born, purebred } from '../src/rules/creature.ts';
import { begin, fighter } from '../src/rules/fight.ts';
import type { Fight, Side } from '../src/rules/fight.ts';
import { area, AREA_IDS, STARTERS } from '../src/rules/species.ts';
import type { SpeciesId } from '../src/rules/species.ts';
import { dotsFor, painted, pullBack, seen, spareIn, standAlone, standFor, zoomFor } from '../src/ui/camera.ts';
import type { MotionName } from '../src/ui/motions.ts';
import { placeOf } from '../src/ui/placing.ts';
import { check } from './arena.ts';

// The place fills the whole window, whatever its shape: nothing bare at any edge, and whoever leaves the picture leaves it there.
const WINDOWS = [[1440, 810], [844, 390], [932, 390], [1024, 768], [768, 1024], [1366, 700], [2560, 1080]] as const;
const SCREENS = WINDOWS.flatMap(([w, h]) => [1, 2, 3].map((ratio) => {
  const [wide, high] = [w * ratio, h * ratio];
  const dots = dotsFor(wide, high);
  return { name: `${w} x ${h} at ${ratio}`, wide, high, dots, spare: spareIn(wide, high, dots) };
}));
const EVERYONE = [...STARTERS, ...AREA_IDS.flatMap((id) => area(id).prey.concat(area(id).boss))];

check('stage and spare together fill the window, on every shape of screen', () => {
  for (const { name, wide, high, dots, spare } of SCREENS) {
    const [w, h] = [(480 + spare.x * 2) * dots, (270 + spare.y * 2) * dots];
    assert.ok(w > wide - 0.01 && h > high - 0.01 && w < wide + 3 && h < high + 3, `${name}: ${w} x ${h}`);
  }
});

// Alone at home, on the map, while crossing and after a win; two in a fight; and a meal, which pulls back as far as it likes.
// Every pure animal, and every one with the longest neck, the longest body and the largest horns in front.
const HEADS = ['giraffe', 'mammoth', 'irishelk'] as const;
const CROWD = EVERYONE.flatMap((id) => {
  const { body, legs, tail, senses, special } = purebred(id);
  return [id, ...HEADS].map((head) => born({ head, body, legs, tail, senses, special }));
});
const ROOMS = [[106, 478], [292, 478]] as const;
const mammoth = fighter(born(purebred('mammoth')), 'player');
const PAIRS = EVERYONE.map((id) => standFor({ you: mammoth, foe: fighter(born(purebred(id)), 'prey') }));
const zooms = (dots: number): number[] => [
  pullBack(99, dots), ...PAIRS.map((stand) => zoomFor(stand, dots)),
  ...CROWD.flatMap((creature) => ROOMS.map((room) => standAlone(creature, room, dots).zoom)),
];
check('enough is painted for the furthest that any screen of the game looks, and for the hardest shake', () => {
  for (const { name, dots, spare } of SCREENS) {
    const [paint, { left, right, top, bottom }] = [painted(spare), seen(Math.max(...zooms(dots)), spare)];
    assert.ok(paint.left <= left - 4 && paint.right >= right + 4 && paint.top <= top - 2 && paint.bottom >= bottom + 2, name);
  }
});
// Room for all of these screens at once.
const ALL = SCREENS.map(({ spare }) => painted(spare));
const BIG: Bounds = {
  left: Math.min(...ALL.map(({ left }) => left)), right: Math.max(...ALL.map(({ right }) => right)),
  top: Math.min(...ALL.map(({ top }) => top)), bottom: Math.max(...ALL.map(({ bottom }) => bottom)),
};
check('every place is painted to every edge', () => {
  for (const id of PLACE_IDS) {
    const { pixels, w } = paintPlace(id, BIG);
    const bare = pixels.findIndex((value, i) => i % 4 === 3 && value < 255) >> 2;
    assert.equal(bare, -1, `${id} at ${BIG.left + (bare % w)}, ${BIG.top + Math.floor(bare / w)}`);
  }
});
// Only the tips of grass rooted below the old foot of the world may reach up into its last few rows.
check('a wider window adds to a place and moves nothing behind the animals', () => {
  for (const id of ['wild woods', 'wild jungle', 'wild delta', 'mutated delta', 'mutated tundra', 'laboratory', 'glacier 2'] as const) {
    const [small, big] = [paintPlace(id), paintPlace(id, BIG)];
    for (let y = 20; y < 420; y += 3)
      for (let x = 140; x < 560; x += 3) {
        const [a, b] = [small, big].map((plot) => { const at = ((y - plot.top) * plot.w + x - plot.left) * 4; return plot.pixels.slice(at, at + 3).join(); });
        assert.equal(a, b, `${id} at ${x}, ${y}`);
      }
  }
});

// Who it is, and the first and the last frame in which it has to be out of sight.
type Leaver = { readonly name: MotionName; readonly who: SpeciesId; readonly frames: readonly number[] };
const LEAVERS: readonly Leaver[] = [{ name: 'trample', who: 'bison', frames: [14, 15] }, { name: 'trampled', who: 'bison', frames: [13, 14] }, { name: 'plunge', who: 'snowleopard', frames: [5, 9] }];
const boxAt = (fight: Fight, side: Side, name: MotionName, t: number): Bounds => {
  const [stand, still, acting] = [standFor(fight), { kind: 'waiting' } as const, { kind: 'acting', motion: name, t } as const];
  const { x, stage } = placeOf({ fight, stand, doing: side === 'you' ? { you: acting, foe: still } : { you: still, foe: acting }, tick: 0 }, side);
  const { front, back, top } = reachOf(geneOf(fight[side].creature));
  const at = x + stage.off * (stage.off > 0 ? stand.lunge : 1) * (side === 'you' ? 1 : -1);
  const feet = WORLD.floor - stage.rise;
  return { left: at - (side === 'you' ? back : front), right: at + (side === 'you' ? front : back), top: feet - top, bottom: feet + 12 };
};
const facing = (who: SpeciesId, them: SpeciesId, side: Side): Fight => {
  const [you, foe] = side === 'you' ? [who, them] : [them, who];
  return begin({ seed: 1 }, fighter(born(purebred(you)), 'player'), fighter(born(purebred(foe)), 'prey'));
};
const isOut = (box: Bounds, view: Bounds): boolean => box.right < view.left || box.left > view.right || box.bottom < view.top;
const CASES = LEAVERS.flatMap(({ name, who, frames }) => (['hare', 'wolf', 'giraffe', 'mammoth', 'hippo'] as const).flatMap((them) => (['you', 'foe'] as const).flatMap((side) => {
  const fight = facing(who, them, side);
  return frames.map((t) => ({ what: `${name} at ${t} as ${side} against ${them}`, stand: standFor(fight), box: boxAt(fight, side, name, t) }));
})));
check('whoever runs or climbs out of the picture is gone at the edge of the window', () => {
  for (const { what, stand, box } of CASES)
    for (const { name, dots, spare } of SCREENS) {
      const view = seen(zoomFor(stand, dots), spare);
      assert.ok(isOut(box, view), `${what}, ${name}: from ${Math.round(box.left)} to ${Math.round(box.right)}, and ${Math.round(view.left)} to ${Math.round(view.right)} shows`);
    }
});
check('a running bison is seen to cross the edge, going out and coming back at full charge', () => {
  for (const them of ['wolf', 'giraffe', 'mammoth', 'hippo'] as const) for (const [name, t] of [['trample', 13], ['trampled', 12]] as const) {
    const fight = facing('bison', them, 'you');
    const box = boxAt(fight, 'you', name, t);
    for (const { name: screen, dots, spare } of SCREENS) {
      const { left, right } = seen(zoomFor(standFor(fight), dots), spare);
      assert.ok(box.right > right - (right - left) * 0.06, `${name} against ${them}, ${screen}: up to ${Math.round(box.right)} of ${Math.round(right)}`);
    }
  }
  for (const them of ['wolf', 'giraffe', 'mammoth', 'hippo'] as const) {
    const fight = facing('bison', them, 'you');
    const box = boxAt(fight, 'you', 'trampled', 15);
    for (const { name, dots, spare } of SCREENS) {
      const { left, right } = seen(zoomFor(standFor(fight), dots), spare);
      assert.ok(box.left < left + (right - left) * 0.06, `back against ${them}, ${name}: from ${Math.round(box.left)}, and ${Math.round(left)} is the edge`);
    }
  }
});
