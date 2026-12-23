import { growthOf } from '../rules/creature.ts';
import type { Creature } from '../rules/creature.ts';
import type { Fight, FightEvent, Fighter, Side } from '../rules/fight.ts';
import { PARTS } from '../rules/moves.ts';
import type { MoveId } from '../rules/moves.ts';
import { species } from '../rules/species.ts';
import type { SpeciesId } from '../rules/species.ts';
import { motionOf } from '../ui/motions.ts';
import type { MotionName } from '../ui/motions.ts';

// Every sound is a file in public/sounds, cut by music/cut.ts.
export const VOICE_NAMES = [
  'bite', 'chomp', 'nip', 'claw', 'maul', 'kick', 'stomp', 'punch', 'slam', 'butt', 'gore', 'pounce', 'spray', 'vanish', 'drum', 'guard', // moves
  'bark', 'howl', 'yip', 'yowl', 'hiss', 'badger', 'snarl', 'lion', 'bear', 'bellow', 'bison', 'camel', 'snort', 'grunt', 'squeal', 'hippo', // the animals themselves
  'neigh', 'zebra', 'bleat', 'bugle', 'trumpet', 'ape', 'laugh', 'screech',
  'hit', 'block', 'dodge', 'miss', 'crack', 'hurtcat', 'hurtdog', 'hurtgoat', 'hurtpig', 'hurthorse', 'hurtbig', 'diecat', 'diedog', 'diegoat', 'diepig', 'diebig', // what came of them
  'stun', 'bleed', 'poison', 'blind', 'fear', 'rage', 'thorns', 'heart', 'lick', 'chew', 'mutate',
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

// Big animals sound deep and small ones high. A hogzilla goes on getting deeper. Real sounds bear only so much bending.
const LOWEST = 0.5;
const deeper = (creature: Creature, from: number): number => Math.max(LOWEST, 2 ** ((from - species(creature.genome.body).size) / 7) / Math.sqrt(growthOf(creature)));
export const pitchOf = (creature: Creature): number => deeper(creature, 3);
// A voice is already right for the size of the head it came from.
export const voiceOf = (creature: Creature): Cue => ({ voice: CALLS[creature.genome.head], pitch: deeper(creature, species(creature.genome.head).size) });
const moveCue = (creature: Creature, id: MoveId): Cue => {
  const voice = MADE_BY[motionOf(creature, id)];
  return voice === 'own' ? voiceOf(creature) : { voice, pitch: pitchOf(creature) };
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
  const small = species(now.creature.genome.head).size === 1 ? catty : heavy; // a hare or an anteater has no better cry
  return [{ ...voice, voice: (CRIES[voice.voice] ?? small)[Number(dead)] ?? 'hurtbig', late: CRY }];
};

export type Cue = { readonly voice: VoiceName; readonly pitch: number; readonly late?: number }; // late: seconds after the rest
const other = (side: Side): Side => (side === 'you' ? 'foe' : 'you');
const outcome = (event: Extract<FightEvent, { kind: 'move' }>, blinded: boolean): VoiceName | null => {
  if (event.move.power === 0) return null;
  if (event.result === 'dodged') return blinded ? 'miss' : 'dodge'; // it was too quick, or you could not see
  if (event.result === 'guarded') return 'block';
  return event.result === 'hit' ? 'hit' : null;
};

const feltAs = (event: Exclude<FightEvent, { kind: 'move' | 'left' }>): VoiceName => {
  if (event.kind === 'status') return event.status;
  return event.kind === 'harm' ? event.from : 'heart';
};

const broken = (was: Fighter, now: Fighter): boolean => PARTS.some((part) => part !== 'body' && was.parts[part] > 0 && now.parts[part] === 0);

const felt = (event: Exclude<FightEvent, { kind: 'move' | 'left' }>, before: Fight): Cue[] => {
  const [was, now] = [before[event.on], event.after[event.on]];
  return [{ voice: feltAs(event), pitch: pitchOf(now.creature) }, ...(event.kind === 'harm' ? criesOf(was, now, false) : [])];
};
const DEEP = 0.6; // a critical hit lands heavier
const moved = (event: Extract<FightEvent, { kind: 'move' }>, before: Fight): Cue[] => {
  const { after } = event;
  if (event.result === 'stunned' || event.result === 'broken') return [{ voice: event.result === 'stunned' ? 'stun' : 'miss', pitch: 1 }];
  const [me, them] = [after[event.by], other(event.by)];
  const came = outcome(event, before[event.by].status.blind > 0);
  const broke = broken(before[them], after[them]);
  const theirs = pitchOf(after[them].creature);
  return [
    moveCue(me.creature, event.id),
    ...(came === null ? [] : [{ voice: came, pitch: event.critical ? theirs * DEEP : theirs }]),
    ...(broke ? [{ voice: 'crack', pitch: theirs } as const] : []),
    ...(event.result === 'hit' ? criesOf(before[them], after[them], broke) : []),
  ];
};

// What to play at the moment something lands. `before` is the fight as it was until then, to hear a part break.
export const cuesFor = (event: FightEvent, before: Fight): Cue[] => {
  if (event.kind === 'left') return [event.friend ? voiceOf(event.after.foe.creature) : { voice: 'dodge', pitch: 1 }];
  return event.kind === 'move' ? moved(event, before) : felt(event, before);
};
