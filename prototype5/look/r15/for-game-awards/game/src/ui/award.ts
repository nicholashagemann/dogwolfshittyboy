import { draw, geneOf, reachOf, SHEET } from '../art/animal.ts';
import type { Gone, Reach } from '../art/animal.ts';
import { achievement } from '../rules/achievements.ts';
import type { AchievementId } from '../rules/achievements.ts';
import { born, purebred } from '../rules/creature.ts';
import type { Creature } from '../rules/creature.ts';
import { SECRET_IDS, secret } from '../rules/secrets.ts';
import type { SecretId } from '../rules/secrets.ts';
import type { AreaId } from '../rules/species.ts';
import { unique, UNIQUE_IDS } from '../rules/uniques.ts';
import { CREAM, GOLD, INK, makeCanvas } from './brush.ts';
import { DOT, pictureOf } from './dots.ts';
import { originOf } from './home.ts';
import { homeSkin, homeStrip } from './homes.ts';
import { linesIn } from './pen.ts';
import type { Pen } from './pen.ts';
import type { Box } from './pill.ts';
import { sceneryOf } from './scenery.ts';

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
  rack: 'A moose with eyes on its antlers. It still walks into trees.',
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

// The animal that earned it, as it looked then.
type Star = { readonly creature: Creature; readonly gone: readonly Gone[]; readonly pose: { readonly fallen?: boolean } };
// Which of the two animals each part of a special cross comes from: head, body, legs, tail. The rest are the first one with the body and legs of the second.
type Split = readonly [0 | 1, 0 | 1, 0 | 1, 0 | 1];
const USUAL: Split = [0, 1, 1, 0];
const FRONT: Split = [0, 0, 1, 1];
const SPLITS: Readonly<Partial<Record<SecretId, Split>>> = { unbreakable: FRONT, juggernaut: FRONT, stampede: FRONT, ninetails: FRONT, devil: FRONT, headbanger: FRONT, eyes: FRONT, ghost: [0, 1, 0, 1] };
const crossed = (id: SecretId): Creature => {
  const { pair } = secret(id);
  const [head, body, legs, tail] = (SPLITS[id] ?? USUAL).map((which) => pair[which]);
  const [first] = pair;
  return born({ head: head ?? first, body: body ?? first, legs: legs ?? first, tail: tail ?? first, senses: first, special: first });
};
const plain = (creature: Creature): Star => ({ creature, gone: [], pose: {} });
const DEEDS: Readonly<Partial<Record<AchievementId, Star>>> = {
  chair: plain(born(purebred('capybara'))),
  resting: { ...plain(born(purebred('opossum'))), pose: { fallen: true } }, // as you found it
  poacher: { ...plain(born(purebred('elephant'))), gone: ['head'] }, // its jaw hangs broken
};
export const starOf = (id: AchievementId): Star => {
  const special = SECRET_IDS.find((each) => each === id);
  if (special !== undefined) return plain(crossed(special));
  const rare = UNIQUE_IDS.find((each) => each === id);
  if (rare !== undefined) return plain(born(purebred(unique(rare).animals[0] ?? 'dog'), 0, [unique(rare).mutation]));
  return DEEDS[id] ?? plain(born(purebred('dog')));
};

type Portrait = { readonly picture: HTMLCanvasElement; readonly reach: Reach; readonly home: AreaId | 'farm' };
const PORTRAITS = new Map<AchievementId, Portrait>();
const TICK = 10; // its eyes are open, and sparks fly
const portraitFor = (id: AchievementId): Portrait => {
  const known = PORTRAITS.get(id);
  if (known !== undefined) return known;
  const { creature, gone, pose } = starOf(id);
  const gene = geneOf(creature, gone);
  const picture = makeCanvas(SHEET.w, SHEET.h);
  picture.getContext('2d')?.putImageData(new ImageData(new Uint8ClampedArray(draw(gene, { tick: TICK, ...pose })), SHEET.w, SHEET.h), 0, 0);
  const made = { picture, reach: reachOf(gene), home: originOf(creature.genome.body).home };
  PORTRAITS.set(id, made);
  return made;
};

// Where it lives. The farm goes on from barn to barn; everything else goes on to the left as in a mirror, with only one sun.
const RIGHT = 25; // how far in the picture itself begins
const paintLand = (pen: Pen, home: AreaId | 'farm', [x, y, w, h]: Box): void => {
  const land = home === 'farm' ? null : sceneryOf(`wild ${home}`, false, h / DOT);
  if (land === null) {
    const farm = homeStrip({ home: 'farm', extinct: false });
    pen.rect(x, y, w, h, homeSkin({ home: 'farm', extinct: false }).face);
    for (let at = x; at < x + w; at += farm.width * DOT) pen.dots(farm, at, y + h - farm.height * DOT);
    return;
  }
  pen.context.save();
  pen.context.translate(x + RIGHT, y);
  pen.context.scale(-1, 1);
  pen.dots(land, 0, 0);
  pen.context.restore();
  pen.dots(land, x + RIGHT, y);
};
// One dot for each of its pixels, like everything else. Too long for the frame, it keeps its face; too tall, it keeps its head and horns.
const GROUND = 7; // from the bottom of the frame
const paintStar = (pen: Pen, id: AchievementId, [x, y, w, h]: Box): void => {
  const { picture, reach: { front, back, top }, home } = portraitFor(id);
  const middle = Math.min(x + w / 2 - ((front - back) / 2) * DOT, x + w - 4 - front * DOT);
  const feet = Math.max(y + h - GROUND, y + 5 + top * DOT);
  pen.inside([x, y, w, h], 6, () => {
    paintLand(pen, home, [x, y, w, h]);
    pen.dots(picture, middle - SHEET.x * DOT, feet - SHEET.y * DOT);
  });
  pen.ring([x, y, w, h], INK, 6, 1);
};

export const AWARD: Box = [156, 78, 272, 104];
const VIEW = { w: 118, h: 92 } as const;
const DARK = '#2b1d3f';
// One achievement, close up: the animal, the title, and a joke.
export const paintAward = (pen: Pen, id: AchievementId): void => {
  const [x, y, w, h] = AWARD;
  pen.rect(-480, -270, 1440, 810, 'rgba(16,8,34,.5)'); // the page behind it, also where the screen is wider than the stage
  pen.slab([x, y, w, h], INK, 9);
  pen.slab([x + 1, y + 1, w - 2, h - 2], GOLD, 8);
  pen.slab([x + 3, y + 3, w - 6, h - 6], CREAM, 7);
  paintStar(pen, id, [x + 6, y + 6, VIEW.w, VIEW.h]);
  const left = x + VIEW.w + 14;
  const room = x + w - left - 8;
  let at = y + 10;
  const write = (words: string, size: number, step: number): void => {
    for (const [i, line] of linesIn(words, room, (each) => pen.width(each, { size })).entries()) {
      pen.text(line, left, at, DARK, { size, room, raw: i > 0 });
      at += step;
    }
    at += 4;
  };
  write(achievement(id).title, 1, 10);
  write(LINES[id], 0.85, 8.6);
  pen.dots(pictureOf('plain cup won'), x + w - 14, y + h - 14);
};
