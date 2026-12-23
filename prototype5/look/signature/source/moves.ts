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

type End = 'full' | 'half' | 'guarded' | 'dodged' | 'kills' | 'feint' | 'bluff';
const $ = (id: string): HTMLElement => { const e = document.getElementById(id); if (e === null) throw new Error(id); return e; };
const canvas = $('game') as HTMLCanvasElement, world = $('scene') as HTMLCanvasElement;
const cross = (head: SpeciesId, body: SpeciesId, legs: SpeciesId, tail: SpeciesId): Genome => ({ head, body, legs, tail, senses: tail, special: body });
type Boss = readonly [name: string, genome: Genome];
type Entry = { readonly name: string; readonly line: string; readonly area: AreaId; readonly bosses: readonly Boss[] };
const MOVES: Record<string, Entry> = {
  grab: { name: 'Grab', line: 'Giant ape. Full charge ignores dodge.', area: 'jungle', bosses: [['Giant ape', purebred('gigantopithecus')], ['Tiger’s head', cross('tiger', 'gigantopithecus', 'gigantopithecus', 'tiger')], ['Capybara’s legs', cross('gigantopithecus', 'gigantopithecus', 'capybara', 'capybara')], ['Minotaur', cross('bull', 'gigantopithecus', 'gigantopithecus', 'bull')]] },
  stab: { name: 'Saber stab', line: 'Sabertooth. Full charge makes the enemy bleed.', area: 'mountains', bosses: [['Sabertooth', purebred('smilodon')], ['Lynx’s head', cross('lynx', 'smilodon', 'smilodon', 'lynx')], ['Bighorn’s legs', cross('smilodon', 'smilodon', 'bighorn', 'bighorn')], ['Ghost saber', cross('smilodon', 'smilodon', 'snowleopard', 'snowleopard')]] },
  antlers: { name: 'Great antlers', line: 'Irish elk. Full charge blinds.', area: 'woods', bosses: [['Irish elk', purebred('irishelk')], ['Wolf’s head', cross('wolf', 'irishelk', 'irishelk', 'wolf')], ['Wolf’s legs', cross('irishelk', 'irishelk', 'wolf', 'wolf')], ['Evergreen', cross('irishelk', 'irishelk', 'moose', 'moose')]] },
  tusks: { name: 'Tusk charge', line: 'Woolly mammoth. Hits the body; full charge also hurts the legs.', area: 'tundra', bosses: [['Woolly mammoth', purebred('mammoth')], ['Snow leopard’s head', cross('snowleopard', 'mammoth', 'snowleopard', 'snowleopard')], ['Hare’s legs', cross('mammoth', 'mammoth', 'hare', 'hare')], ['Fortress', cross('mammoth', 'mammoth', 'armadillo', 'armadillo')]] },
  crusher: { name: 'Bone crusher', line: 'Hell pig. Full charge breaks parts twice as fast.', area: 'savanna', bosses: [['Hell pig', purebred('daeodon')], ['Giraffe’s head', cross('giraffe', 'daeodon', 'daeodon', 'giraffe')], ['Cheetah’s legs', cross('daeodon', 'daeodon', 'cheetah', 'cheetah')], ['Bone eater', cross('daeodon', 'daeodon', 'hyena', 'hyena')]] },
  claws: { name: 'Giant claws', line: 'Giant sloth. Full charge goes through guards.', area: 'delta', bosses: [['Giant sloth', purebred('megatherium')], ['Rhino’s head', cross('rhino', 'megatherium', 'rhino', 'rhino')], ['Zebra’s legs', cross('megatherium', 'megatherium', 'zebra', 'zebra')], ['Reaper', lastBossOf('delta')]] },
};
const chosen = (): Entry => MOVES[pick.move] ?? MOVES['grab']!;
const pick: { move: string; who: number; them: SpeciesId; end: End } = { move: 'grab', who: 0, them: 'wolf', end: 'full' };
const pen = new Pen(canvas, STAGE.w, STAGE.h), view = new Window(world), calm = matchMedia('(prefers-reduced-motion: reduce)');
const run: Run = { dna: 0, beaten: { woods: 0, mountains: 0, jungle: 0, savanna: 0, tundra: 0, delta: 0 }, trophies: [], bosses: [], offer: [], eaten: {} } as Run;
let fight: Fight, tick = 0, wait = 0, playback: Playback | null = null, effects: Effect[] = [], shake = 0, dots = 3, slow = false, beat = 0;
const gameWith = (now: Fight): Game => ({ ...newGame(1), scene: { at: 'fight', run, hunt: { area: chosen().area, step: 3, foes: [now.foe, now.foe, now.foe, now.foe] }, fight: now } });
const make = (creature: Creature, rank: Fighter['rank'], hp: number): Fighter => ({ ...fighter(creature, rank), hp });
const start = (): void => {
  const special = { full: 3, kills: 3, guarded: 3, dodged: 2, half: 2, feint: 3, bluff: 3 }[pick.end];
  const [you, foe] = [make(born(purebred(pick.them)), 'player' as Fighter['rank'], pick.end === 'kills' ? 0.2 : 0.9), make({ ...born((chosen().bosses[pick.who] ?? chosen().bosses[0]!)[1]), signature: true }, 'boss', 0.8)];
  Object.assign(foe.charge, { special }); if (pick.end === 'kills') you.last = 0;
  fight = { you, foe, intent: { move: 'bite', shown: 'guard', aim: 'body', focus: false }, turn: 3, first: 'foe', blow: 'bite' };
  playback = null; effects = []; wait = 12; beat = 0;
};
const step = (): void => {
  const goal = pick.end === 'half' || pick.end === 'dodged' ? 4 : 6;
  if (wait-- > 0) return;
  if (beat > 0) { start(); return; }
  if (fight.foe.charge.special < goal) { fight = structuredClone(fight); fight.foe.charge.special += 1; wait = 9; if (fight.foe.charge.special === goal) { fight.intent = { move: pick.end === 'bluff' ? 'bite' : 'special', shown: pick.end === 'feint' ? 'guard' : 'special', aim: 'body', focus: false }; wait = 26; } return; }
  const after = structuredClone(fight), id = pick.end === 'bluff' ? 'bite' : 'special', through = pick.move === 'claws' && pick.end === 'guarded', result = !through && (pick.end === 'guarded' || pick.end === 'dodged') ? pick.end : 'hit', damage = result === 'hit' ? (pick.end === 'full' || pick.end === 'feint' || through ? 0.34 : pick.end === 'half' ? 0.2 : 0.2) : 0;
  after.you.hp = pick.end === 'kills' ? 0 : after.you.hp - damage; after.foe.charge[id] = 1; after.intent = { move: 'bite', shown: 'guard', aim: 'body', focus: false };
  const plain = moveOf(after.foe.creature, id)!, move = goal === 6 && id === 'special' ? { ...plain, ...plain.peak } : plain;
  if (move.splash !== undefined && result === 'hit') after.you.parts[move.splash] = 0.35;
  const event: FightEvent = { kind: 'move', by: 'foe', id, move, aim: 'body', result, damage, critical: false, full: goal === 6 && id === 'special', after };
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
const press = (group: HTMLElement, value: string): void => { for (const each of group.querySelectorAll('button')) each.setAttribute('aria-pressed', String(each.value === value)); };
const bosses = (): void => { $('who').replaceChildren(...chosen().bosses.map(([name], i) => Object.assign(document.createElement('button'), { value: String(i), textContent: name }))); press($('who'), '0'); $('line').textContent = chosen().line; };
$('move').replaceChildren(...Object.entries(MOVES).map(([value, { name }]) => Object.assign(document.createElement('button'), { value, textContent: name })));
const choose = (key: string, value: string): void => { if (key === 'speed') { slow = value === 'slow'; return; } Object.assign(pick, { [key]: key === 'who' ? Number(value) : value }); if (key === 'move') { pick.who = 0; bosses(); history.replaceState(null, '', `#${value}`); } start(); };
for (const group of document.querySelectorAll<HTMLElement>('[data-of]')) group.addEventListener('click', ({ target }) => { if (!(target instanceof HTMLButtonElement)) return; choose(group.dataset['of']!, target.value); press(group, target.value); });
if (MOVES[location.hash.slice(1)] !== undefined) pick.move = location.hash.slice(1);
bosses(); press($('move'), pick.move);
Object.assign(window, { demo: { frame, render, pick, start, bosses, at: () => playback?.t ?? -1, charge: () => fight.foe.charge.special, halt: () => { halted = true; } } }); let halted = false;
fit(); addEventListener('resize', fit); start(); document.body.dataset['ready'] = '1';
let last = 0; const loop = (t: number): void => { if (!halted && t - last >= (slow ? 250 : 83)) { last = t; frame(); } requestAnimationFrame(loop); }; requestAnimationFrame(loop);
