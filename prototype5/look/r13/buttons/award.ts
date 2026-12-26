import { draw, geneOf, reachOf, SHEET } from '../art/animal.ts';
import type { Gone } from '../art/animal.ts';
import { achievement } from '../rules/achievements.ts';
import type { AchievementId } from '../rules/achievements.ts';
import { born, purebred } from '../rules/creature.ts';
import type { Creature } from '../rules/creature.ts';
import { SECRET_IDS, secret } from '../rules/secrets.ts';
import type { SpeciesId } from '../rules/species.ts';
import { unique, UNIQUE_IDS } from '../rules/uniques.ts';
import { CREAM, GOLD, INK, makeCanvas } from './brush.ts';
import { DOT, pictureOf } from './dots.ts';
import { originOf } from './home.ts';
import { homeStrip } from './homes.ts';
import { linesIn } from './pen.ts';
import type { Pen } from './pen.ts';
import { sceneryOf } from './scenery.ts';
import { laySeat } from './seated.ts';

// What it says under each title: what you did, and a joke about it. Nothing else is written on the card (Nick).
export const LINES: Readonly<Record<AchievementId, string>> = {
  dogwolf: 'Half dog, half wolf. Fully house-trained? No.',
  stink: 'A skunk with quills. Nobody came to its party.',
  blur: 'Part hare, part cheetah. Still late for work.',
  undying: 'Opossum and wolverine. Good at playing dead, too angry to do it.',
  phantom: 'Tiger and zebra. It used to be its own lunch.',
  zen: 'Capybara and camel. It has never had a bad day.',
  fortress: 'An armadillo as big as a mammoth. Do not ask how it feels.',
  ghost: 'Sabertooth and snow leopard. The sheet did not fit over the teeth.',
  bone: 'Hell pig and hyena. It ate the menu too.',
  eyes: 'Lynx and cougar. It saw you last week.',
  minotaur: 'Longhorn and giant ape. It still cannot find the exit.',
  reaper: 'Anteater and giant sloth. It is coming for you. Give it an hour.',
  evergreen: 'Irish elk and moose. Please water it.',
  juggernaut: 'Elephant and rhino. It did not notice the door.',
  devil: 'Goat and sable antelope. It wants your soul, and your lawn.',
  ego: 'House cat and lion. It would like a bigger mirror.',
  headbanger: 'Bighorn and musk ox. It had a fight with a wall. The wall lost.',
  highhorse: 'Horse and giraffe. It cannot hear you from up there.',
  loudmouth: 'Gorilla and hippo. The neighbors have moved away.',
  ninetails: 'Arctic fox and spider monkey. Nine tails, no pants that fit.',
  unbreakable: 'Honey badger and wombat. We told it the rules. It left.',
  hogzilla: 'Pig and polar bear. This time breakfast eats you.',
  awakening: 'Grizzly and buffalo. You should have brought coffee.',
  stampede: 'Bison and boar. It has never once gone around.',
  spikes: 'You put spines on a porcupine. It already had some.',
  rack: 'A third eye under all those antlers. It still walks into trees.',
  dutch: 'A whip on a spider monkey. Nobody hugs it now.',
  dish: 'Echolocation on a hare. It can hear you chewing.',
  metal: 'Plates on an armadillo. Airports hate it.',
  beams: 'A camel that glows. The other camels cannot sleep.',
  bolt: 'Shock pads on a longhorn. Do not milk.',
  neck: 'Loose skin on a giraffe. That is a lot of neck to fold.',
  kiss: 'Venom on an anteater. No more goodnight kisses.',
  sawsage: 'Saw teeth on a boar. It slices its own bacon.',
  mane: 'A dread throat on a lion. It used all the hair spray.',
  pogo: 'Spring tendons on a goat. It has not come down yet.',
  zoom: 'Adrenal glands in a cat. Your curtains are gone.',
  chem: 'A stinger on a skunk. There is no good end to stand at.',
  brick: 'A club on a wombat. And yes, wombats really poop cubes.',
  vac: 'Bloodhound on an elephant. It can smell what you ate on Tuesday.',
  bed: 'A hair trigger on a musk ox. Do not touch the hair.',
  teddy: 'Ragdoll on a grizzly. Hug it at your own risk.',
  chair: 'You befriended a capybara. Everybody does. Have a seat.',
  resting: 'The opossum was only resting. And you had already said a few nice words.',
  poacher: "You broke an elephant's jaw. It will remember this.",
};
// An achievement, close up: the animal that earned it, and as it looked then.
type Award = { readonly creature: Creature; readonly gone: readonly Gone[] };
const DEEDS = { chair: 'capybara', resting: 'opossum', poacher: 'elephant' } as const satisfies Record<string, SpeciesId>;
const awardFor = (id: AchievementId): Award => {
  const special = SECRET_IDS.find((each) => each === id);
  if (special !== undefined) { const [a, b] = secret(special).pair; return { creature: born({ head: a, body: b, legs: b, tail: a, senses: a, special: a }), gone: [] }; }
  const rare = UNIQUE_IDS.find((each) => each === id);
  if (rare !== undefined) { const { animals: [animal], mutation } = unique(rare); return { creature: born(purebred(animal ?? 'dog'), 0, [mutation]), gone: [] }; }
  const deed = id === 'chair' || id === 'resting' || id === 'poacher' ? id : 'chair';
  return { creature: born(purebred(DEEDS[deed])), gone: deed === 'poacher' ? ['head'] : [] }; // the elephant's jaw hangs broken
};

const BOX = { x: 156, y: 78, w: 272, h: 104 } as const;
const VIEW = { x: BOX.x + 6, y: BOX.y + 6, w: 118, h: 92 } as const;
const DARK = '#2b1d3f';
const paintView = (pen: Pen, { creature: { genome, ...rest }, gone }: Award): void => {
  const { x, y, w, h } = VIEW;
  const { home } = originOf(genome.body);
  const land = home === 'farm' ? null : sceneryOf(`wild ${home}`, false, h / DOT);
  const gene = geneOf({ genome, ...rest }, gone);
  const { front, back, top } = reachOf(gene);
  const canvas = makeCanvas(SHEET.w, SHEET.h);
  canvas.getContext('2d')?.putImageData(new ImageData(new Uint8ClampedArray(draw(gene, { tick: 10 })), SHEET.w, SHEET.h), 0, 0);
  const fits = top + 12 < h && front + back + 6 < w ? 1 : DOT; // one or two dots for each of its pixels
  const middle = Math.min(x + w / 2 - ((front - back) / 2) * fits, x + w - 4 - front * fits); // too long for the frame, it keeps its face
  pen.inside([x, y, w, h], 6, () => {
    if (land === null) { pen.rect(x, y, w, h, '#a03c34'); const farm = homeStrip({ home: 'farm', extinct: false }); pen.dots(farm, x, y + h - farm.height * DOT); pen.dots(farm, x + 80, y + h - farm.height * DOT); }
    else { pen.context.save(); pen.context.translate(x + land.width * DOT * 2 - 10, y); pen.context.scale(-1, 1); pen.dots(land, 0, 0); pen.context.restore(); pen.dots(land, x - 10, y); }
    pen.picture(canvas, [middle - SHEET.x * fits, y + h - 7 - SHEET.y * fits, SHEET.w * fits, SHEET.h * fits]);
  });
  pen.ring([x, y, w, h], INK, 6, 1);
};
export const paintAward = (pen: Pen, id: AchievementId): void => {
  const { x, y, w, h } = BOX;
  pen.rect(0, 0, 480, 270, 'rgba(16,8,34,.5)');
  pen.slab([x, y, w, h], INK, 9);
  pen.slab([x + 1, y + 1, w - 2, h - 2], GOLD, 8);
  pen.slab([x + 3, y + 3, w - 6, h - 6], CREAM, 7);
  paintView(pen, awardFor(id));
  const left = VIEW.x + VIEW.w + 8;
  const room = x + w - left - 8;
  let at = y + 10;
  const write = (words: string, colour: string, size: number, step: number): void => {
    for (const [i, line] of linesIn(words, room, (each) => pen.width(each, { size })).entries()) { pen.text(line, left, at, colour, { size, room, raw: i > 0 }); at += step; }
    at += 4;
  };
  write(achievement(id).title, DARK, 1, 10);
  write(LINES[id], DARK, 0.85, 8.6);
  pen.dots(pictureOf('plain cup won'), x + w - 14, y + h - 14);
};

// Earned just now: a cup drops in at the bottom of the screen, opens into a bar with the animal's face, stays long enough to read, and sinks away. Frames, twelve a second.
export const TOAST = { drop: 6, open: 13, look: 19, read: 58, end: 66 } as const;
const BAR = { x: 110, y: 219, w: 260, h: 42, cup: 34 } as const;
const span = (t: number, from: number, to: number): number => Math.max(0, Math.min(1, (t - from) / (to - from)));
const ease = (u: number): number => 1 - (1 - u) ** 3;
export const paintToast = (pen: Pen, id: AchievementId, t: number): void => {
  if (t < 0 || t >= TOAST.end) return;
  const { creature, gone } = awardFor(id), { home } = originOf(creature.genome.body);
  const fall = span(t, 0, TOAST.drop), sunk = span(t, TOAST.read, TOAST.end) ** 2;
  const bounce = t < TOAST.drop ? -(1 - fall * fall) * 70 : -Math.sin(span(t, TOAST.drop, TOAST.drop + 4) * Math.PI) * 7;
  const w = BAR.cup + (BAR.w - BAR.cup) * ease(span(t, TOAST.drop + 3, TOAST.open));
  const [x, y] = [240 - w / 2, BAR.y + bounce + sunk * 56], h = BAR.h;
  pen.slab([x, y, w, h + 2], INK, 12);
  pen.slab([x + 1, y + 1, w - 2, h - 2], GOLD, 11);
  const inner = [x + 3, y + 3, w - 6, h - 6] as const;
  const peek = (1 - ease(span(t, TOAST.open - 1, TOAST.look))) * 60; // the face slides in once there is room for it
  pen.inside([...inner], 9, () => {
    pen.rect(...inner, '#33264d');
    if (w > BAR.cup + 8) { laySeat(pen, { creature: null, place: home === 'farm' ? null : `wild ${home}` }, [...inner]); laySeat(pen, { creature, gone, place: 'none' }, [inner[0] + peek, inner[1], inner[2], inner[3]]); pen.rect(inner[0], inner[1], inner[2] - 74, inner[3], 'rgba(27,16,48,.62)'); for (let k = 0; k < 6; k++) pen.rect(inner[0] + inner[2] - 74 + k * 3, inner[1], 3, inner[3], `rgba(27,16,48,${(0.54 - k * 0.09).toFixed(2)})`); }
    const shine = span(t, TOAST.look, TOAST.look + 9); if (shine > 0 && shine < 1) for (let k = 0; k < inner[3]; k += 1) pen.rect(inner[0] + shine * (inner[2] + 30) - k * 0.6, inner[1] + k, 7, 1, 'rgba(255,255,255,.3)');
  });
  pen.picture(cup(), [x + BAR.cup / 2 - 7.5, y + h / 2 - 8, 15, 15]);
  if (t >= TOAST.drop && t < TOAST.drop + 8) for (let k = 0; k < 10; k++) { const a = Math.PI * (1.08 + k * 0.093), far = 14 + (t - TOAST.drop) * (3.6 + k % 3); pen.rect(240 + Math.cos(a) * far * 1.5, BAR.y + 10 + Math.sin(a) * far + (t - TOAST.drop) ** 2 * 0.35, 2, 2, k % 3 === 0 ? '#fff6d8' : GOLD); } // sparks where it lands
  if (t < TOAST.open) return;
  const left = x + BAR.cup, room = w - BAR.cup - 66, lines = linesIn(LINES[id], room, (each) => pen.width(each, { size: 0.8 }));
  pen.text(achievement(id).title, left, y + (lines.length > 1 ? 6.5 : 10.5), GOLD, { room, edge: INK });
  for (const [i, line] of lines.entries()) pen.text(line, left, y + (lines.length > 1 ? 18 : 23) + i * 9, CREAM, { size: 0.8, room, raw: i > 0, edge: INK });
};
const cup = (): HTMLCanvasElement => pictureOf('plain cup won');
