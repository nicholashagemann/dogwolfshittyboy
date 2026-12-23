// @ts-nocheck: only takes pictures of the pages
import { born, purebred } from './src/rules/creature.ts';
import { act, newGame, options } from './src/rules/game.ts';
import { AREA_IDS, SPECIES_IDS } from './src/rules/species.ts';
import { species } from './src/rules/species.ts';
import * as SP from './src/rules/species.ts';
import { paintBeast } from './src/ui/beast.ts';
import { makeCanvas, STAGE } from './src/ui/brush.ts';
import { paintHeader } from './src/ui/header.ts';
import { UNDECIDED } from './src/ui/page.ts';
import { mealPage, pageFor, whoPage } from './src/ui/pages.ts';
import { chip } from './src/ui/page.ts';
import { Pen } from './src/ui/pen.ts';
import { recordPage } from './src/ui/record.ts';
import { Window } from './src/ui/view.ts';
import { paint } from './src/ui/widgets.ts';
import { ACHIEVEMENT_IDS } from './src/rules/achievements.ts';
import { cards } from './src/ui/page.ts';

const DOTS = 4, STILL = { tick: 3, dots: DOTS, calm: true, doing: null, flash: null, caption: '', player: 'Rex', names: ['Rex', 'Moss', 'Granny'], quiet: { sound: false, music: false }, home: 'farm', typed: 'Rex' };
const seed = newGame(1), pick = (g, f) => act(g, options(g).find(f));
const lab = (parents, mixing) => ({ ...newGame(1), mixing, found: ACHIEVEMENT_IDS.slice(0, 5), scene: { at: 'lab', parents } });
const BEATEN = ['dog', 'cat', 'horse', 'bull', 'goat', 'pig', 'wolf', 'opossum', 'cougar', 'gorilla', 'irishelk', 'hippo', 'mammoth', 'smilodon', 'tiger', 'lion', 'hyena', 'giraffe'];
const map = pick(newGame(1), (a) => a.do === 'born' && a.genome.head === 'dog');
const fight = pick(map, (a) => a.do === 'hunt'), f = fight.scene.fight; f.foe.parts = { ...f.foe.parts, head: 1, legs: 0.5, tail: 0 }; f.foe.hp = 0.8;
const fighting = (more = {}) => pageFor(fight, { ...UNDECIDED, ...more }, STILL);
const spoils = (gifts) => ({ at: 'spoils', run: fight.scene.run, hunt: fight.scene.hunt, self: f.you, gifts, tricked: false });
const settings = (desk, more = {}) => pageFor(seed, { ...UNDECIDED, desk }, { ...STILL, ...more });
const won = { scene: { at: 'won', self: { ...f.you }, parents: ['dog'], run: fight.scene.run }, frame: 9999, where: { place: 'Howling Tundra', step: 4, scene: 'mutated tundra' } };
const best = { genome: purebred('wolf'), mutations: ['plates'], areas: 7 };
const alone = (scene, widgets, place = 'Woods') => ({ place, step: 1, scene, zoom: 1, beasts: [], alt: '', widgets });
const PAGES = {
  settings: () => settings('open'), 'settings long': () => settings('open', { player: 'Bartholomew the Terrible' }), 'settings wide': () => settings('open', { player: 'WWWWWWWWWWWWWWWWWWWWWWWW' }), 'settings off': () => settings('open', { quiet: { sound: true, music: true } }),
  rename: () => settings('rename', { typed: 'Moss' }), 'rename new': () => settings('rename', { typed: 'Bella' }), sure: () => settings('sure'), forget: () => settings('forget'),
  who: () => whoPage({ names: STILL.names, name: 'Rex', typed: '' }, STILL),
  lab: () => pageFor(lab(BEATEN, true), { ...UNDECIDED, parents: ['wolf', 'hippo'] }, STILL),
  'lab senses': () => pageFor(lab(BEATEN, true), { ...UNDECIDED, parents: ['cougar', 'zebra'] }, STILL),
  'lab one': () => pageFor(lab(BEATEN.slice(0, 6), false), { ...UNDECIDED }, STILL),
  brags: () => pageFor(lab(BEATEN, true), { ...UNDECIDED, bragging: 1 }, STILL),
  record: () => recordPage({ lives: 12, fights: 61, wins: 2, best, killers: [{ id: 'grizzly', times: 3 }] }, STILL),
  fight: () => fighting(), 'fight focus': () => fighting({ focus: true, aim: 'legs' }), 'fight compare': () => fighting({ compare: true }),
  'fight shut': () => { const g = structuredClone(fight); g.scene.fight.you.status.stun = 1; const page = pageFor(g, UNDECIDED, STILL); return { ...page, widgets: page.widgets.map((w) => (w.kind === 'card' ? { ...w, press: null } : w)) }; },
  howto: () => pageFor(seed, { ...UNDECIDED, desk: 'howto', sheet: 1 }, STILL), 'howto end': () => pageFor(seed, { ...UNDECIDED, desk: 'howto', sheet: 4 }, STILL),
  meal: () => mealPage(spoils([]), 1),
  again: () => ({ ...alone('mutated tundra', cards([{ icon: 'again', ...(window.NEW ? { cover: 'restart' } : {}), title: 'again', press: { kind: 'skip' } }]), 'Howling Tundra'), step: 4 }),
  inherit: () => pageFor({ ...fight, scene: spoils(['shock', 'saw', 'club']) }, UNDECIDED, STILL),
  older: () => alone('wild woods', [chip([200, 120, 62, 19], { title: 'older', kin: window.NEW ? 'older' : 'plain', press: { kind: 'skip' } })]),
};
const shot = (page, { over = null, quiet = STILL.quiet, settings = true } = {}) => {
  const world = makeCanvas(8, 8), top = makeCanvas(8, 8), pen = new Pen(top, STAGE.w, STAGE.h), spare = { x: 0, y: 0 };
  new Window(world).paint({ place: page.scene, zoom: page.zoom, tick: 3, jolt: [0, 0], calm: true, spare }, (inside) => { for (const beast of page.beasts) paintBeast(inside, beast, { zoom: page.zoom, spare }); });
  pen.cover(DOTS, spare); pen.clear(); paintHeader(pen, { place: page.place, step: page.step, quiet, settings });
  for (const widget of page.widgets) paint(pen, widget, over !== null && (widget.title === over || widget.label === over) ? 'over' : 'none');
  const out = makeCanvas(top.width, top.height), g = out.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(world, 0, 0, out.width, out.height); g.drawImage(top, 0, 0); return out;
};
window.shot = (name, options) => { const page = PAGES[name](); return { url: shot(page, options).toDataURL('image/png'), boxes: page.widgets.filter((w) => w.box).map(({ kind, title, box, press, label }) => ({ kind, title, box, label, press: press?.kind ?? null })) }; };
window.crop = (parts) => { const cut = parts.map(([name, box, title]) => { const page = PAGES[name](), made = shot(page, name === 'settings off' ? { quiet: { sound: true, music: true } } : {}); let b = box; if (!b) { const [x, y, w, h] = page.widgets.find((w) => w.title === title).box; b = [Math.max(0, x - 5), y - 4, w + 8, h + 8]; } return [made, b.map((v) => Math.round(v * DOTS))]; });
  const gap = 12, out = makeCanvas(Math.max(...cut.map(([, b]) => b[2])), cut.reduce((n, [, b]) => n + b[3], gap * (cut.length - 1))), g = out.getContext('2d'); let y = 0; for (const [made, [bx, by, bw, bh]] of cut) { g.drawImage(made, bx, by, bw, bh, 0, y, bw, bh); y += bh + gap; } return out.toDataURL('image/png'); };
window.NAMES = Object.keys(PAGES); document.body.dataset.ready = 1;
