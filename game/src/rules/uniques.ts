import type { Genome } from './creature.ts';
import type { MutationId } from './moves.ts';
import type { SpeciesId } from './species.ts';

// One animal takes each mutation further than any other. Only the look changes, never the rules; drawn in `prototype5/unique.js`.
type Unique = { readonly name: string; readonly title: string; readonly mutation: MutationId; readonly part: 'head' | 'body' | 'legs' | 'tail'; readonly animals: readonly SpeciesId[]; readonly how: string };
const UNIQUES = {
  spikes: { name: 'acupuncture', title: 'I heard you like spikes, bro', mutation: 'spines', part: 'body', animals: ['porcupine'], how: 'spines on a porcupine body' },
  rack: { name: 'eye rack', title: 'my eyes are up here', mutation: 'third', part: 'head', animals: ['moose', 'irishelk'], how: 'a third eye on a moose or Irish elk head' },
  dutch: { name: 'double dutch', title: 'watch me whip', mutation: 'whip', part: 'tail', animals: ['spidermonkey'], how: 'a whip on a spider monkey tail' },
  dish: { name: 'satellite dish', title: 'can you hear me now?', mutation: 'echo', part: 'head', animals: ['hare'], how: 'echolocation on an Arctic hare head' },
  metal: { name: 'full metal armadillo', title: 'tanks a lot', mutation: 'plates', part: 'body', animals: ['armadillo'], how: 'plates on an armadillo body' },
  beams: { name: 'high beams', title: 'lights, camel, action', mutation: 'glow', part: 'body', animals: ['camel'], how: 'flash organs on a camel body' },
  bolt: { name: 'bull lightning', title: 'mess with the bull, get the volts', mutation: 'shock', part: 'head', animals: ['bull'], how: 'shock pads with a longhorn head' },
  neck: { name: 'turtleneck', title: 'needs ironing', mutation: 'skin', part: 'head', animals: ['giraffe'], how: 'loose skin with a giraffe head' },
  kiss: { name: 'kiss of death', title: "I licked it, it's mine", mutation: 'venom', part: 'head', animals: ['anteater'], how: 'venom on an anteater head' },
  sawsage: { name: 'tusksaw massacre', title: 'this little piggy went brrr', mutation: 'saw', part: 'head', animals: ['boar'], how: 'saw teeth on a boar head' },
  mane: { name: 'mane event', title: 'bad hair day', mutation: 'dread', part: 'head', animals: ['lion'], how: 'a dread throat with a lion head' },
  pogo: { name: 'pogoat', title: 'boing', mutation: 'tendons', part: 'legs', animals: ['goat'], how: 'spring tendons on goat legs' },
  zoom: { name: 'zoomies', title: "it's 3 a.m.", mutation: 'adrenal', part: 'head', animals: ['cat'], how: 'adrenal glands with a cat head' },
  chem: { name: 'chemical weapon', title: 'banned in Geneva', mutation: 'stinger', part: 'tail', animals: ['skunk'], how: 'a stinger on a skunk tail' },
  brick: { name: 'brick shithouse', title: 'shitting bricks', mutation: 'club', part: 'tail', animals: ['wombat'], how: 'a club on a wombat tail' },
  vac: { name: 'shop vac', title: 'nose goes', mutation: 'hound', part: 'head', animals: ['elephant'], how: 'bloodhound on an elephant head' },
  bed: { name: 'bed head', title: 'who rubbed the balloon?', mutation: 'trigger', part: 'body', animals: ['muskox'], how: 'a hair trigger on a musk ox body' },
  teddy: { name: 'teddy', title: 'bear with me', mutation: 'ragdoll', part: 'head', animals: ['grizzly'], how: 'ragdoll with a grizzly head' },
} satisfies Record<string, Unique>;

export type UniqueId = keyof typeof UNIQUES;
export const UNIQUE_IDS: readonly UniqueId[] = ['spikes', 'rack', 'dutch', 'dish', 'metal', 'beams', 'bolt', 'neck', 'kiss', 'sawsage', 'mane', 'pogo', 'zoom', 'chem', 'brick', 'vac', 'bed', 'teddy'];
export const unique = (id: UniqueId): Unique => UNIQUES[id];
export const uniqueFor = (genome: Genome, id: MutationId): UniqueId | null =>
  UNIQUE_IDS.find((each) => unique(each).mutation === id && unique(each).animals.includes(genome[unique(each).part])) ?? null;
