// The viewer: a fight scene from the game itself, with its drawings, its motions, its places and its letters. Only what is asked for is played.
import { born, moveOf, purebred, titleOf } from '../t2/game/src/rules/creature.ts';
import type { Creature } from '../t2/game/src/rules/creature.ts';
import { fighter } from '../t2/game/src/rules/fight.ts';
import type { Fight, FightEvent, Fighter } from '../t2/game/src/rules/fight.ts';
import { newGame } from '../t2/game/src/rules/game.ts';
import type { Game, Run } from '../t2/game/src/rules/game.ts';
import type { MoveId } from '../t2/game/src/rules/moves.ts';
import type { SpeciesId } from '../t2/game/src/rules/species.ts';
import type { PlaceId } from '../t2/game/src/places/places.ts';
import { paintBeast } from '../t2/game/src/ui/beast.ts';
import { STAGE } from '../t2/game/src/ui/brush.ts';
import { dotsFor, jolt } from '../t2/game/src/ui/camera.ts';
import { fightPage } from '../t2/game/src/ui/duel.ts';
import { paintEffect, paintLetters } from '../t2/game/src/ui/effects.ts';
import type { Effect } from '../t2/game/src/ui/effects.ts';
import { UNDECIDED } from '../t2/game/src/ui/page.ts';
import { Pen } from '../t2/game/src/ui/pen.ts';
import { advance, show as shown } from '../t2/game/src/ui/playback.ts';
import type { Playback } from '../t2/game/src/ui/playback.ts';
import { appearing } from '../t2/game/src/ui/stack.ts';
import { Window } from '../t2/game/src/ui/view.ts';

export type Play = MoveId | 'hurt' | 'fall' | 'shed';
type Wound = 'head' | 'legs' | 'tail';
const $ = <E extends HTMLElement>(id: string): E => document.getElementById(id) as E;
const box = $('stage'), scene = $<HTMLCanvasElement>('scene'), letters = $<HTMLCanvasElement>('letters'), calm = matchMedia('(prefers-reduced-motion: reduce)');
const pen = new Pen(letters, STAGE.w, STAGE.h), view = new Window(scene);
const run = { dna: 0, beaten: { woods: 0, mountains: 0, jungle: 0, savanna: 0, tundra: 0, delta: 0 }, trophies: [], bosses: [], offer: [], eaten: {} } as unknown as Run, SPARE = { x: 0, y: 0 };
export const how: { full: boolean; slow: boolean; foe: SpeciesId; wounds: Set<Wound> } = { full: true, slow: false, foe: 'wolf', wounds: new Set() };
let who: Creature | null = null, place: PlaceId = 'farm', fight: Fight | null = null, playback: Playback | null = null, effects: Effect[] = [], tick = 0, shake = 0, dots = 3, rest = 0, seen = true;

const gameWith = (now: Fight): Game => ({ ...newGame(1), scene: { at: 'fight', run, hunt: { area: 'woods', step: 3, foes: [now.foe, now.foe, now.foe, now.foe] }, fight: now } });
const make = (creature: Creature, rank: Fighter['rank']): Fighter => ({ ...fighter(creature, rank), last: 0, ruse: 0 });
const reset = (): void => {
  if (who === null) return;
  const you = make(who, 'player'), foe = make(born(purebred(how.foe)), 'prey');
  for (const part of how.wounds) you.parts[part] = 0;
  fight = { you, foe, intent: { move: 'bite', shown: 'guard', aim: 'body', focus: false }, turn: 3, first: 'you', blow: 'bite' } as Fight;
  playback = null; effects = []; rest = 0;
};
const strike = (now: Fight, by: 'you' | 'foe', id: MoveId, change: (after: Fight) => void, more: Partial<Extract<FightEvent, { kind: 'move' }>> = {}): FightEvent => {
  const plain = moveOf(now[by].creature, id)!, full = by === 'you' && how.full, move = full && plain.peak !== undefined ? { ...plain, ...plain.peak } : plain, after = structuredClone(now), them = by === 'you' ? 'foe' : 'you';
  const hits = move.power > 0, damage = hits ? (full ? 0.3 : 0.15) : 0;
  after[by].charge[id] = 1; after[by].stance = move.stance; if (hits && more.result !== 'guarded') { after[them].hp -= damage; if (move.inflict !== undefined) after[them].status[move.inflict] = 2; } change(after);
  return { kind: 'move', by, id, move, aim: 'body', result: hits ? 'hit' : 'done', critical: false, full, after, ...more, damage: more.result === 'guarded' ? 0 : damage };
};
export const play = (what: Play): void => {
  reset(); if (fight === null) return;
  const none = (): void => {}, now = fight; if (what !== 'hurt' && what !== 'fall' && what !== 'shed') now.you.charge[what] = how.full ? 6 : 3;
  const first = what === 'hurt' ? strike(now, 'foe', 'bite', none) : what === 'fall' ? strike(now, 'foe', 'bite', (after) => { after.you.hp = 0; }) : what === 'shed' ? strike(now, 'foe', 'bite', (after) => { after.you.shed = true; }, { aim: 'head' }) : strike(now, 'you', what, none);
  const guards = what === 'guard' || (first.kind === 'move' && first.move.stance === 'rolled'); // whoever guards shows what that is good for
  playback = { game: gameWith(now), events: guards ? [first, strike(first.after, 'foe', 'bite', none, { result: 'guarded' })] : [first], t: 0 };
};
const render = (): void => {
  if (fight === null) return;
  const now = playback?.game ?? gameWith(fight); if (now.scene.at !== 'fight') return;
  const still = { tick, dots, doing: { you: { kind: 'waiting' }, foe: { kind: 'waiting' } }, flash: null, caption: '', calm: calm.matches } as const;
  const page = fightPage(now, now.scene, { ...UNDECIDED }, playback === null ? still : { ...still, ...shown(playback, tick) }), quakes = !calm.matches && page.beasts.some(({ stage }) => stage.quake >= 0.5);
  view.paint({ place, zoom: page.zoom, tick, jolt: jolt(shake, quakes, tick), calm: calm.matches, spare: SPARE }, (inside) => { for (const beast of page.beasts) paintBeast(inside, { ...beast, mark: null }, { zoom: page.zoom, spare: SPARE }); for (const effect of effects) paintEffect(inside, effect); });
  pen.clear(); for (const effect of effects) paintLetters(pen, effect, page.zoom);
};
const frame = (): void => {
  if (fight === null) return;
  tick += 1; effects = effects.map((each) => ({ ...each, life: each.life - 1 })).filter(({ life }) => life > 0); shake = Math.max(0, shake - 1);
  if (playback !== null) {
    const playing = playback, last = playing.events.at(-1)!.after, { playback: next, landed, shake: hard } = advance(playing);
    effects = appearing(effects, { playing, playback: next, landed, game: gameWith(playing.events[0]!.after), dots });
    if (!calm.matches) shake = Math.max(shake, hard);
    playback = next; if (next === null) { fight = structuredClone(last); fight.you.stance = 'open'; rest = last.you.hp <= 0 ? 22 : 16; if (last.you.hp <= 0) playback = null; }
  } else if (rest > 0 && --rest === 0) reset();
  render();
};
const fit = (): void => { const { width } = box.getBoundingClientRect(), ratio = devicePixelRatio, k = width / 376; dots = dotsFor(480 * k * ratio, 270 * k * ratio); letters.style.cssText = `width:${480 * k}px;height:${270 * k}px;left:${-104 * k}px`; pen.fit(k * ratio); render(); };
new ResizeObserver(fit).observe(box);
new IntersectionObserver(([entry]) => { seen = entry?.isIntersecting ?? true; }).observe(box);

// Puts an animal on the stage and lets it do one thing at once.
export const show = (creature: Creature, where: PlaceId, first: Play | null): void => { who = creature; place = where; scene.setAttribute('aria-label', titleOf(creature)); if (first === null || calm.matches) reset(); else play(first); render(); };
export const again = (): void => { reset(); render(); };
let last = 0; const loop = (t: number): void => { if (seen && !document.hidden && t - last >= (how.slow ? 250 : 1000 / 12) - 4) { last = t; frame(); } requestAnimationFrame(loop); }; requestAnimationFrame(loop);
export const demo = { frame, at: (): number => playback?.t ?? -1 };
