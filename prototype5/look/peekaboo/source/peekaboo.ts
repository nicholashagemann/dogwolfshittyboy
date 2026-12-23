import { born, moveOf, purebred } from '../src/rules/creature.ts';
import type { Creature, Genome } from '../src/rules/creature.ts';
import { fighter } from '../src/rules/fight.ts';
import type { Fight, FightEvent, Fighter } from '../src/rules/fight.ts';
import { lastBossOf } from '../src/rules/pack.ts';
import { newGame } from '../src/rules/game.ts';
import type { Game, Run } from '../src/rules/game.ts';
import type { AreaId, SpeciesId } from '../src/rules/species.ts';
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

type End = 'full' | 'half' | 'guarded' | 'dodged' | 'kills';
const $ = (id: string): HTMLElement => { const e = document.getElementById(id); if (e === null) throw new Error(id); return e; };
const canvas = $('game') as HTMLCanvasElement, world = $('scene') as HTMLCanvasElement;
const cross = (head: SpeciesId, body: SpeciesId, legs: SpeciesId, tail: SpeciesId): Genome => ({ head, body, legs, tail, senses: tail, special: body });
const monkey = (other: SpeciesId): Genome => ({ ...cross(other, other, 'spidermonkey', 'spidermonkey'), special: 'spidermonkey' });
const WHO: readonly (readonly [string, Genome])[] = [['Spider monkey', purebred('spidermonkey')], ['With a capybara', monkey('capybara')], ['With a tiger', monkey('tiger')], ['With an elephant', monkey('elephant')]];
const pick: { who: number; them: SpeciesId; end: End; side: 'you' | 'foe' } = { who: 0, them: 'wolf', end: 'full', side: 'foe' };
const pen = new Pen(canvas, STAGE.w, STAGE.h), view = new Window(world), calm = matchMedia('(prefers-reduced-motion: reduce)');
const run: Run = { dna: 0, beaten: { woods: 0, mountains: 0, jungle: 0, savanna: 0, tundra: 0, delta: 0 }, trophies: [], bosses: [], offer: [], eaten: {} } as Run;
let fight: Fight, tick = 0, wait = 0, playback: Playback | null = null, effects: Effect[] = [], shake = 0, dots = 3, slow = false, beat = 0;
const gameWith = (now: Fight): Game => ({ ...newGame(1), scene: { at: 'fight', run, hunt: { area: 'jungle', step: 3, foes: [now.foe, now.foe, now.foe, now.foe] }, fight: now } });
const make = (creature: Creature, rank: Fighter['rank'], hp: number): Fighter => ({ ...fighter(creature, rank), hp });
const start = (): void => {
  const special = pick.end === 'half' ? 2 : 4, low = pick.end === 'kills', them = pick.side === 'foe' ? 'you' : 'foe';
  const doer = born((WHO[pick.who] ?? WHO[0]!)[1]), victim = born(purebred(pick.them)), rank = (side: 'you' | 'foe'): Fighter['rank'] => (side === 'you' ? 'player' : 'prey');
  const made = { [pick.side]: make(doer, rank(pick.side), 0.8), [them]: make(victim, rank(them), low ? 0.2 : 0.9) } as Record<'you' | 'foe', Fighter>;
  Object.assign(made[pick.side].charge, { special }); made[them].last = 0;
  fight = { ...made, intent: { move: 'bite', shown: 'guard', aim: 'body', focus: false }, turn: 3, first: pick.side, blow: 'bite' };
  playback = null; effects = []; wait = 14; beat = 0;
};
const step = (): void => {
  const goal = pick.end === 'half' ? 3 : 6, by = pick.side, them = by === 'foe' ? 'you' : 'foe';
  if (wait-- > 0) return;
  if (beat > 0) { start(); return; }
  if (fight[by].charge.special < goal) { fight = structuredClone(fight); fight[by].charge.special = goal; if (by === 'foe') fight.intent = { move: 'special', shown: 'special', aim: 'body', focus: false }; wait = by === 'foe' ? 26 : 2; return; }
  const result = pick.end === 'guarded' || pick.end === 'dodged' ? pick.end : 'hit', damage = result === 'hit' ? (goal === 6 ? 0.3 : 0.16) : 0, after = structuredClone(fight);
  after[them].hp = pick.end === 'kills' ? 0 : after[them].hp - damage; after[by].charge.special = 1; after.intent = { move: 'bite', shown: 'guard', aim: 'body', focus: false };
  const move = { ...moveOf(after[by].creature, 'special')!, name: 'peekaboo', part: 'legs' as const, grip: 0, sap: {} };
  const blow: FightEvent = { kind: 'move', by, id: 'special', move, aim: 'body', result, damage, critical: false, full: goal === 6, after };
  const dark = structuredClone(after); dark[them].status.blind = 2;
  playback = { game: gameWith(fight), events: result === 'hit' && goal === 6 && pick.end !== 'kills' ? [blow, { kind: 'status', on: them, status: 'blind', after: dark } as FightEvent] : [blow], t: 0 };
};
const frame = (): void => {
  tick += 1; effects = effects.map((each) => ({ ...each, life: each.life - 1 })).filter(({ life }) => life > 0); shake = Math.max(0, shake - 1);
  if (playback === null) step(); else {
    const playing = playback, last = playing.events.at(-1)!.after, { playback: next, landed } = advance(playing);
    effects = appearing(effects, { playing, playback: next, landed, game: gameWith(playing.events[0]!.after), dots });
    if (landed?.kind === 'move' && landed.damage > 0 && !calm.matches) shake = 4;
    playback = next; if (next === null) { fight = last; wait = pick.end === 'kills' ? 6 : 22; beat = 1; }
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
const press = (group: HTMLElement, value: string): void => { for (const each of group.querySelectorAll('button')) each.setAttribute('aria-pressed', String(each.value === value)); };
$('who').replaceChildren(...WHO.map(([name], i) => Object.assign(document.createElement('button'), { value: String(i), textContent: name }))); press($('who'), '0');
const choose = (key: string, value: string): void => { if (key === 'speed') { slow = value === 'slow'; return; } Object.assign(pick, { [key]: key === 'who' ? Number(value) : value }); start(); };
for (const group of document.querySelectorAll<HTMLElement>('[data-of]')) group.addEventListener('click', ({ target }) => { if (!(target instanceof HTMLButtonElement)) return; choose(group.dataset['of']!, target.value); press(group, target.value); });
Object.assign(window, { demo: { frame, render, pick, start, at: () => playback?.t ?? -1, charge: () => fight[pick.side].charge.special, halt: () => { halted = true; } } }); let halted = false;
fit(); addEventListener('resize', fit); start(); document.body.dataset['ready'] = '1';
let last = 0; const loop = (t: number): void => { if (!halted && t - last >= (slow ? 250 : 83)) { last = t; frame(); } requestAnimationFrame(loop); }; requestAnimationFrame(loop);
