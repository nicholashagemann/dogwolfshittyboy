import type { VoiceName } from '../src/sound/voices.ts';
import { VOICE_NAMES } from '../src/sound/voices.ts';
import { FINDS } from './finds/finds.ts';
import { fileOf, HOME_IDS, HOMES } from './homes.ts';
import { SPARES } from './spares.ts';

// Every row of the listening page, in the words it writes a choice down in. The page and `npm run pick` both read them here.
type Option = { readonly words: string; readonly files: readonly string[] }; // files: in the folder `music`, one for each slot
export type Row = { readonly name: string; readonly slots: readonly string[]; readonly options: readonly Option[] }; // slots: the sounds of the game it decides
export const AS_IT_IS = 'as it is now';
export const NONE = 'none of these, find others';
const capital = (words: string): string => words.slice(0, 1).toUpperCase() + words.slice(1);

const NAMES: Readonly<Partial<Record<VoiceName, string>>> = {
  chew: 'A feast bite', burp: 'The burp after a feast', mutate: 'Buying a mutation', beat: 'Win: one drum beat', apex: 'Win: the fanfare', yip: 'Fox', bark: 'Dog', howl: 'Wolf', yowl: 'Cat', hiss: 'Hiss (skunk, opossum, porcupine)', badger: 'Badger', snarl: 'Cougar', bellow: 'Bull', bugle: 'Elk',
  laugh: 'Hyena', screech: 'Monkey', trumpet: 'Elephant', ape: 'Gorilla', bleat: 'Goat', neigh: 'Horse', grunt: 'Boar', squeal: 'Pig', snort: 'Snort (giraffe, rhino, hare)', drum: 'Chest drumming',
  hurtcat: 'Hurt: cat', hurtdog: 'Hurt: dog', hurtgoat: 'Hurt: goat', hurtpig: 'Hurt: pig', hurthorse: 'Hurt: horse', hurtbig: 'Hurt: giant', diecat: 'Death: cat', diedog: 'Death: dog', diegoat: 'Death: goat', diepig: 'Death: pig', diebig: 'Death: giant',
};
const nameOf = (voice: VoiceName): string => NAMES[voice] ?? capital(voice);
// How many other takes there are in music/others. They are numbered from 2.
const TAKES: Readonly<Partial<Record<VoiceName, number>>> = { bark: 3, bison: 1, bleat: 2, bugle: 2, claw: 2, diebig: 2, diedog: 2, grunt: 2, hippo: 2, hiss: 2, howl: 4, hurtbig: 2, snarl: 2, yip: 2, zebra: 2 };
const takesOf = (voice: VoiceName): readonly number[] => Array.from({ length: TAKES[voice] ?? 0 }, (_, i) => i + 2);

const findName = (kind: string, name: string): string => `${name}, new ${kind === 'cries' ? 'cries' : 'sound'}`;
const newWords = (i: number, what: string): string => `new ${i + 1} (${what})`;
const spareWords = (i: number, what: string): string => `recording ${i + 1} (${what})`;
const takeWords = (n: number): string => `take ${n}`;
const tuneName = (id: string): string => `${capital(id)} tune`;

const slotOf = (file: string): string => file.replace(/^(?!voice-|hurt-|die-)/, 'move-').replace(/-\d+\.mp3$/, ''); // voice-dog-1.mp3 is for voice-dog, bite-2.mp3 for move-bite
const finds = Object.entries(FINDS).flatMap(([kind, list]) => list.map(({ name, options }): Row => ({
  name: findName(kind, name), slots: options[0].files.map(slotOf), options: options.map(({ what, files }, i) => ({ words: newWords(i, what), files: files.map((file) => `finds/${file}`) })),
})));
const homes = HOME_IDS.map((id): Row => ({ name: tuneName(id), slots: [`home-${id}`], options: HOMES[id].map(({ mood }, i) => ({ words: newWords(i, mood), files: [`others/${fileOf(id, i)}`] })) }));
const older = VOICE_NAMES.map((voice): Row => ({ name: nameOf(voice), slots: [voice], options: [
  ...(SPARES[voice] ?? []).map(({ what }, i) => ({ words: spareWords(i, what), files: [`others/${voice}-spare-${i + 1}.mp3`] })),
  ...takesOf(voice).map((n) => ({ words: takeWords(n), files: [`others/${voice}-${n}.mp3`] })),
] }));
export const ROWS: readonly Row[] = [...finds, ...homes, ...older];
/** @public What the listening page (sounds.html) calls everything. */
export const WORDS = { capital, nameOf, takesOf, findName, newWords, spareWords, takeWords, tuneName };
