import { growthOf } from '../rules/creature.ts';
import type { Creature } from '../rules/creature.ts';
import type { Fight, FightEvent, Fighter, Side } from '../rules/fight.ts';
import { PARTS } from '../rules/moves.ts';
import type { MoveId } from '../rules/moves.ts';
import { species } from '../rules/species.ts';
import type { SpeciesId } from '../rules/species.ts';
import { weightOf } from '../ui/impact.ts';
import { motionOf } from '../ui/motions.ts';
import type { MotionName } from '../ui/motions.ts';
import { orElse, picked } from './picks.ts';
import type { MoveSound, PickedName } from './picks.ts';

// Every sound is a file in public/sounds, cut by music/cut.ts.
export const VOICE_NAMES = [
  'bite', 'chomp', 'nip', 'claw', 'maul', 'kick', 'stomp', 'punch', 'slam', 'butt', 'gore', 'pounce', 'spray', 'vanish', 'drum', 'guard', // moves
  'bark', 'howl', 'yip', 'yowl', 'hiss', 'badger', 'snarl', 'lion', 'bear', 'bellow', 'bison', 'camel', 'snort', 'grunt', 'squeal', 'hippo', // the animals themselves
  'neigh', 'zebra', 'bleat', 'bugle', 'trumpet', 'ape', 'laugh', 'screech',
  'hit', 'block', 'dodge', 'miss', 'crack', 'hurtcat', 'hurtdog', 'hurtgoat', 'hurtpig', 'hurthorse', 'hurtbig', 'diecat', 'diedog', 'diegoat', 'diepig', 'diebig', // what came of them
  'stun', 'bleed', 'poison', 'blind', 'fear', 'rage', 'thorns', 'heart', 'lick', 'chew', 'burp', 'mutate',
  'tick', 'rise', 'fanfare', 'toll', 'beat', 'apex', // learning something, and dying
] as const;
export type VoiceName = (typeof VOICE_NAMES)[number];

// Whatever a call does, each animal does it in its own voice, or in that of its nearest relative.
const CALLS: Readonly<Record<SpeciesId, VoiceName>> = {
  dog: 'bark', wolf: 'howl', arcticfox: 'yip', hyena: 'laugh', spidermonkey: 'screech', wolverine: 'badger', honeybadger: 'badger',
  cat: 'yowl', lynx: 'yowl', opossum: 'hiss', skunk: 'hiss', porcupine: 'hiss', armadillo: 'snort', anteater: 'snort', hare: 'snort', capybara: 'snort', wombat: 'grunt',
  cougar: 'snarl', cheetah: 'snarl', snowleopard: 'snarl', smilodon: 'lion', tiger: 'lion', lion: 'lion', grizzly: 'bear', polarbear: 'bear', megatherium: 'bear',
  bull: 'bellow', bison: 'bison', buffalo: 'bison', muskox: 'bison', camel: 'camel', moose: 'bellow', sable: 'snort', giraffe: 'snort', rhino: 'snort',
  pig: 'squeal', boar: 'grunt', daeodon: 'grunt', hippo: 'hippo', horse: 'neigh', zebra: 'zebra', goat: 'bleat', bighorn: 'bleat', irishelk: 'bugle',
  elephant: 'trumpet', mammoth: 'trumpet', gorilla: 'ape', gigantopithecus: 'ape',
};
const MADE_BY: Readonly<Record<MotionName, VoiceName | 'own'>> = {
  bite: 'bite', snap: 'bite', hamstring: 'bite', chomp: 'chomp', nip: 'nip', swipe: 'claw', flurry: 'claw', maul: 'maul', grabbed: 'maul', grab: 'maul', cleaved: 'maul', cleave: 'claw', stabbed: 'chomp', stab: 'bite', crushed: 'chomp', crush: 'chomp', raked: 'gore', rake: 'gore', tusked: 'gore', tusks: 'gore', rampage: 'maul', vanish: 'vanish',
  sweep: 'gore', swept: 'gore', jerk: 'gore', jerked: 'gore', leap: 'pounce', plunge: 'maul', ram: 'butt', rammed: 'butt', trample: 'slam', trampled: 'slam', drive: 'gore', driven: 'gore', roll: 'slam', bowled: 'slam', bellow: 'own', thunder: 'own', worry: 'bite', savage: 'chomp', flail: 'gore', windmill: 'gore', icebreak: 'stomp', shatter: 'stomp', dive: 'pounce', deepdive: 'pounce', surge: 'chomp', engulf: 'chomp', toss: 'slam', hurl: 'maul',
  punch: 'punch', peekaboo: 'punch', slap: 'punch', buck: 'kick', chop: 'kick', stomp: 'stomp', slam: 'slam', crash: 'slam', rump: 'slam', butt: 'butt', pounce: 'pounce', hook: 'gore', charge: 'gore',
  beat: 'drum', spray: 'spray', guard: 'guard', howl: 'own', moonsong: 'own', roar: 'own', growl: 'own', glare: 'own',
};

// Which of the sounds chosen by ear goes with it: by the usual sound, or by the move itself.
const CHOSEN: Readonly<Partial<Record<VoiceName, MoveSound>>> = {
  bite: 'bite', chomp: 'chomp', nip: 'nip', claw: 'claw', maul: 'maul', kick: 'kick', stomp: 'stomp', punch: 'punch', slam: 'body', butt: 'butt', gore: 'gore', pounce: 'pounce', spray: 'spray', guard: 'guard', drum: 'chest',
};
const CHOSEN_FOR: Readonly<Partial<Record<MotionName, MoveSound>>> = {
  charge: 'charge', drive: 'charge', driven: 'charge', grab: 'grab', grabbed: 'grab', stab: 'saber', stabbed: 'saber', tusks: 'tusk', tusked: 'tusk', crush: 'crusher', crushed: 'crusher',
  howl: 'howl', moonsong: 'howl', roar: 'roar', bellow: 'roar', thunder: 'roar', growl: 'growl', glare: 'glare',
};
const UNDER = 0.6; // how loud a sound is under a voice

// Big animals sound deep and small ones high. A hogzilla goes on getting deeper. Real sounds bear only so much bending.
const LOWEST = 0.5;
const deeper = (creature: Creature, from: number): number => Math.max(LOWEST, 2 ** ((from - species(creature.genome.body).size) / 7) / Math.sqrt(growthOf(creature)));
export const pitchOf = (creature: Creature): number => deeper(creature, 3);
// A voice is already right for the size of the head it came from.
export const voiceOf = (creature: Creature): Cue => ({ voice: orElse(`voice-${creature.genome.head}`, CALLS[creature.genome.head]), pitch: deeper(creature, species(creature.genome.head).size) });
const moveCues = (creature: Creature, id: MoveId): Cue[] => {
  const [name, pitch] = [motionOf(creature, id), pitchOf(creature)];
  const usual = MADE_BY[name];
  const chosen = CHOSEN_FOR[name] ?? (usual === 'own' ? undefined : CHOSEN[usual]);
  if (usual !== 'own') return [{ voice: chosen === undefined ? usual : orElse(`move-${chosen}`, usual), pitch }];
  const under: PickedName | null = chosen === undefined ? null : `move-${chosen}`;
  return [voiceOf(creature), ...(under !== null && picked.has(under) ? [{ voice: under, pitch, loud: UNDER }] : [])];
};

// A heavy blow hurts out loud, and dying is louder still.
type Cries = readonly [hurt: VoiceName, dying: VoiceName];
const HEAVY = 0.2; // share of its health
const CRY = 0.14; // seconds after the blow
const catty: Cries = ['hurtcat', 'diecat'];
const doggy: Cries = ['hurtdog', 'diedog'];
const heavy: Cries = ['hurtbig', 'diebig'];
const CRIES: Readonly<Partial<Record<VoiceName, Cries>>> = {
  yowl: catty, hiss: catty, snarl: catty, screech: catty, bark: doggy, howl: doggy, yip: doggy, laugh: doggy, badger: doggy,
  bleat: ['hurtgoat', 'diegoat'], squeal: ['hurtpig', 'diepig'], grunt: ['hurtpig', 'diepig'], neigh: ['hurthorse', 'diebig'], zebra: ['hurthorse', 'diebig'],
};
const criesOf = (was: Fighter, now: Fighter, broke: boolean): Cue[] => {
  const dead = now.hp <= 0;
  if (was.hp <= 0 || (!dead && !broke && was.hp - now.hp < HEAVY)) return [];
  const voice = voiceOf(now.creature);
  const { head } = now.creature.genome;
  const small = species(head).size === 1 ? catty : heavy; // a hare or an anteater has no better cry
  return [{ ...voice, voice: orElse(`${dead ? 'die' : 'hurt'}-${head}`, (CRIES[CALLS[head]] ?? small)[Number(dead)] ?? 'hurtbig'), late: CRY }];
};

export type SoundName = VoiceName | PickedName;
export type Cue = { readonly voice: SoundName; readonly pitch: number; readonly late?: number; readonly loud?: number }; // late: seconds after the rest
const other = (side: Side): Side => (side === 'you' ? 'foe' : 'you');
const outcome = (event: Extract<FightEvent, { kind: 'move' }>, blinded: boolean): SoundName | null => {
  if (event.move.power === 0) return null;
  if (event.result === 'dodged') return blinded ? orElse('move-miss', 'miss') : orElse('move-dodge', 'dodge'); // it was too quick, or you could not see
  if (event.result === 'guarded') return orElse('move-block', 'block');
  if (event.result !== 'hit') return null;
  const weight = weightOf(event);
  return weight === 0 ? 'hit' : orElse(`move-hit${weight}`, 'hit');
};

const feltAs = (event: Exclude<FightEvent, { kind: 'move' | 'left' }>): SoundName => {
  if (event.kind === 'status') return event.status;
  if (event.kind !== 'harm') return 'heart';
  return event.from === 'thorns' ? orElse('move-quills', 'thorns') : event.from;
};

const broken = (was: Fighter, now: Fighter): boolean => PARTS.some((part) => part !== 'body' && was.parts[part] > 0 && now.parts[part] === 0);

const felt = (event: Exclude<FightEvent, { kind: 'move' | 'left' }>, before: Fight): Cue[] => {
  const [was, now] = [before[event.on], event.after[event.on]];
  return [{ voice: feltAs(event), pitch: pitchOf(now.creature) }, ...(event.kind === 'harm' ? criesOf(was, now, false) : [])];
};
const DEEP = 0.6; // a critical hit lands heavier
const moved = (event: Extract<FightEvent, { kind: 'move' }>, before: Fight): Cue[] => {
  const { after } = event;
  if (event.result === 'stunned' || event.result === 'broken') return [{ voice: event.result === 'stunned' ? 'stun' : orElse('move-miss', 'miss'), pitch: 1 }];
  const [me, them] = [after[event.by], other(event.by)];
  const came = outcome(event, before[event.by].status.blind > 0);
  const broke = broken(before[them], after[them]);
  const theirs = pitchOf(after[them].creature);
  return [
    ...moveCues(me.creature, event.id),
    ...(came === null ? [] : [{ voice: came, pitch: event.critical ? theirs * DEEP : theirs }]),
    ...(broke ? [{ voice: orElse('move-crack', 'crack'), pitch: theirs }] : []),
    ...(event.result === 'hit' ? criesOf(before[them], after[them], broke) : []),
  ];
};

// What to play at the moment something lands. `before` is the fight as it was until then, to hear a part break.
export const cuesFor = (event: FightEvent, before: Fight): Cue[] => {
  if (event.kind === 'left') return [event.friend ? voiceOf(event.after.foe.creature) : { voice: orElse('move-dodge', 'dodge'), pitch: 1 }];
  return event.kind === 'move' ? moved(event, before) : felt(event, before);
};
