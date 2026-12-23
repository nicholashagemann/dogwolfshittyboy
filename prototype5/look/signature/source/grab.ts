import { born, moveOf, purebred } from '../src/rules/creature.ts';
import type { Creature, Genome } from '../src/rules/creature.ts';
import { fighter } from '../src/rules/fight.ts';
import type { Fight, FightEvent, Fighter } from '../src/rules/fight.ts';
import { newGame } from '../src/rules/game.ts';
import type { Game, Run } from '../src/rules/game.ts';
import type { SpeciesId } from '../src/rules/species.ts';
import { paintBeast } from '../src/ui/beast.ts';
import { STAGE } from '../src/ui/brush.ts';
import { dotsFor, jolt } from '../src/ui/camera.ts';
import { fightPage } from '../src/ui/duel.ts';
import { paintEffect, paintLetters } from '../src/ui/effects.ts';
import type { Effect } from '../src/ui/effects.ts';
import { UNDECIDED } from '../src/ui/page.ts';
import { Pen } from '../src/ui/pen.ts';
import { advance, show } from '../src/ui/playback.ts';
import type { Playback } from '../src/ui/playback.ts';
import { appearing } from '../src/ui/stack.ts';
import { Window } from '../src/ui/view.ts';
import { paint } from '../src/ui/widgets.ts';

type End = 'full' | 'half' | 'guarded' | 'dodged' | 'kills' | 'feint';
const $ = (id: string): HTMLElement => { const e = document.getElementById(id); if (e === null) throw new Error(id); return e; };
const canvas = $('game') as HTMLCanvasElement, world = $('scene') as HTMLCanvasElement;
const cross = (head: SpeciesId, body: SpeciesId, legs: SpeciesId, tail: SpeciesId): Genome => ({ head, body, legs, tail, senses: tail, special: 'gigantopithecus' });
const WHO: Record<string, Genome> = { ape: purebred('gigantopithecus'), tiger: cross('tiger', 'gigantopithecus', 'gigantopithecus', 'tiger'), hoofs: cross('gigantopithecus', 'gigantopithecus', 'capybara', 'capybara'), last: cross('bull', 'gigantopithecus', 'gigantopithecus', 'bull') };
const pick: { who: string; them: SpeciesId; end: End } = { who: 'ape', them: 'wolf', end: 'full' };
const pen = new Pen(canvas, STAGE.w, STAGE.h), view = new Window(world), calm = matchMedia('(prefers-reduced-motion: reduce)');
const run: Run = { dna: 0, beaten: { woods: 0, mountains: 0, jungle: 0, savanna: 0, tundra: 0, delta: 0 }, trophies: [], bosses: [], offer: [], eaten: {} } as Run;
let fight: Fight, tick = 0, wait = 0, playback: Playback | null = null, effects: Effect[] = [], shake = 0, dots = 3, slow = false, beat = 0;
const gameWith = (now: Fight): Game => ({ ...newGame(1), scene: { at: 'fight', run, hunt: { area: 'jungle', step: 3, foes: [now.foe, now.foe, now.foe, now.foe] }, fight: now } });
const make = (creature: Creature, rank: Fighter['rank'], hp: number): Fighter => ({ ...fighter(creature, rank), hp });
const start = (): void => {
  const special = { full: 3, kills: 3, guarded: 3, dodged: 2, half: 2, feint: 3 }[pick.end];
  const [you, foe] = [make(born(purebred(pick.them)), 'player' as Fighter['rank'], pick.end === 'kills' ? 0.2 : 0.9), make(born(WHO[pick.who]!), 'boss', 0.8)];
  Object.assign(foe.charge, { special }); if (pick.end === 'kills') you.last = 0;
  fight = { you, foe, intent: { move: 'bite', shown: 'guard', aim: 'body', focus: false }, turn: 3, first: 'foe', blow: 'bite' };
  playback = null; effects = []; wait = 12; beat = 0;
};
const step = (): void => {
  const goal = pick.end === 'half' || pick.end === 'dodged' ? 4 : 6;
  if (wait-- > 0) return;
  if (beat > 0) { start(); return; }
  if (fight.foe.charge.special < goal) { fight = structuredClone(fight); fight.foe.charge.special += 1; wait = 9; if (fight.foe.charge.special === goal) { fight.intent = { move: 'special', shown: pick.end === 'feint' ? 'guard' : 'special', aim: 'body', focus: false }; wait = 26; } return; }
  const after = structuredClone(fight), result = pick.end === 'guarded' || pick.end === 'dodged' ? pick.end : 'hit', damage = result === 'hit' ? (pick.end === 'full' || pick.end === 'feint' ? 0.34 : pick.end === 'half' ? 0.2 : 0.2) : 0;
  after.you.hp = pick.end === 'kills' ? 0 : after.you.hp - damage; after.foe.charge.special = 1; after.intent = { move: 'bite', shown: 'guard', aim: 'body', focus: false };
  const move = moveOf(after.foe.creature, 'special')!;
  const event: FightEvent = { kind: 'move', by: 'foe', id: 'special', move, aim: 'body', result, damage, critical: false, full: goal === 6, after };
  playback = { game: gameWith(fight), events: [event], t: 0 };
};
const frame = (): void => {
  tick += 1; effects = effects.map((each) => ({ ...each, life: each.life - 1 })).filter(({ life }) => life > 0); shake = Math.max(0, shake - 1);
  if (playback === null) step(); else {
    const playing = playback, last = playing.events[0]!.after, { playback: next, landed } = advance(playing);
    effects = appearing(effects, { playing, playback: next, landed, game: gameWith(last), dots });
    if (landed?.kind === 'move' && landed.damage > 0 && !calm.matches) shake = 4;
    playback = next; if (next === null) { fight = last; wait = pick.end === 'kills' ? 4 : 16; beat = 1; }
  }
  render();
};
const render = (): void => {
  const now = playback?.game ?? gameWith(fight), { scene } = now; if (scene.at !== 'fight') return;
  const still = { tick, dots, doing: null, flash: null, caption: '', calm: calm.matches };
  const page = fightPage(now, scene, { ...UNDECIDED }, playback === null ? still : { ...still, ...show(playback, tick) });
  const quakes = !calm.matches && page.beasts.some(({ stage }) => stage.quake >= 0.5);
  view.paint({ place: page.scene, zoom: page.zoom, tick, jolt: jolt(shake, quakes, tick), calm: calm.matches }, (inside) => { for (const beast of page.beasts) paintBeast(inside, { ...beast, mark: null }, page.zoom); for (const effect of effects) paintEffect(inside, effect); });
  pen.clear();
  for (const widget of page.widgets) if (widget.kind === 'plate' || widget.kind === 'brew') paint(pen, widget);
  for (const effect of effects) paintLetters(pen, effect, page.zoom);
};
const fit = (): void => { const box = $('stage').getBoundingClientRect(), ratio = devicePixelRatio; dots = dotsFor(box.width * 480 / 376 * ratio, box.width * 480 / 376 * 0.5625 * ratio); const k = box.width / 376; canvas.style.cssText = `width:${480 * k}px;height:${270 * k}px;left:${-104 * k}px;top:0`; pen.fit(k * ratio); };
for (const group of document.querySelectorAll<HTMLElement>('[data-of]')) for (const button of group.querySelectorAll('button')) button.addEventListener('click', () => { const key = group.dataset['of']!; if (key === 'speed') slow = button.value === 'slow'; else { Object.assign(pick, { [key]: button.value }); start(); } for (const each of group.querySelectorAll('button')) each.setAttribute('aria-pressed', String(each === button)); });
Object.assign(window, { demo: { frame, render, pick, start, at: () => playback?.t ?? -1, charge: () => fight.foe.charge.special, halt: () => { halted = true; } } }); let halted = false;
fit(); addEventListener('resize', fit); start(); document.body.dataset['ready'] = '1';
let last = 0; const loop = (t: number): void => { if (!halted && t - last >= (slow ? 250 : 83)) { last = t; frame(); } requestAnimationFrame(loop); }; requestAnimationFrame(loop);
