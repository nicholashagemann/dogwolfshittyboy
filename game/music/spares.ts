import type { VoiceName } from '../src/sound/voices.ts';
import type { Clip } from './clip.ts';

// Recordings anyone may use, standing by for every sound that was made with Stable Audio, or that is not good enough yet, or not chosen yet. None is in the game.
// To take one: choose it on the listening page, then `pbpaste | npm run pick`.
export type Spare = Clip & { readonly what: string }; // what: what you are really hearing
export const SPARES: Readonly<Partial<Record<VoiceName, readonly Spare[]>>> = {
  nip: [{ what: 'a stick snapping', seconds: 0.4, layers: [{ file: 'crunch2-4' }] }],
  claw: [{ what: 'paper ripping', seconds: 0.5, layers: [{ file: 'rip-7' }] }],
  kick: [{ what: 'a boxing punch', seconds: 0.4, layers: [{ file: 'punch4-3' }] }],
  stomp: [{ what: 'a giant footstep and falling sandbags', seconds: 0.8, layers: [{ file: 'giant-22' }, { file: 'fall3-9', loud: 0.5 }] }],
  slam: [{ what: 'a body falling on dirt', seconds: 0.6, layers: [{ file: 'fall2-10' }, { file: 'thump1-3', loud: 0.6 }] }],
  butt: [{ what: 'a thump on hollow wood', seconds: 0.4, layers: [{ file: 'thump1-12', rate: 0.8 }, { file: 'punch5-19', loud: 0.6 }] }],
  gore: [{ what: 'a stab and wet chewing', seconds: 0.8, layers: [{ file: 'stab-4' }, { file: 'squish', at: 0.1 }] }],
  pounce: [{ what: 'a big sword swing, then a body on dirt', seconds: 0.8, layers: [{ file: 'whoosh1-5' }, { file: 'fall2-8', at: 0.25 }] }],
  spray: [{ what: 'a burst of steam', seconds: 0.8, layers: [{ file: 'steam1-0' }] }],
  vanish: [{ what: 'a whip swishing', seconds: 0.7, layers: [{ file: 'whip1-25' }] }],
  guard: [{ what: 'a horse snort and a body fall', seconds: 0.6, layers: [{ file: 'snort1-0', loud: 0.8 }, { file: 'fall1-6' }] }],
  bark: [{ what: 'a large dog', seconds: 1.1, layers: [{ file: 'dog3-4' }] }],
  howl: [{ what: 'a hound', seconds: 1.8, layers: [{ file: 'hound-6' }] }, { what: 'wolves, with an echo', seconds: 1.8, layers: [{ file: 'wolf1-12' }] }],
  hiss: [{ what: 'an angry cat', seconds: 0.8, layers: [{ file: 'cathiss-1' }] }],
  snarl: [{ what: 'a panther fighting a boar', seconds: 1.2, layers: [{ file: 'boarfight-6' }] }, { what: 'a lion, sped up', seconds: 1.2, layers: [{ file: 'lion5-22', rate: 1.2 }] }],
  grunt: [{ what: 'a grown pig', seconds: 1.1, layers: [{ file: 'pigs1-12' }] }],
  hippo: [{ what: 'a pig, slowed to half', seconds: 1.4, layers: [{ file: 'pigs4-0', rate: 0.5 }] }, { what: 'an elephant, slowed', seconds: 1.4, layers: [{ file: 'elephant3-0' }] }],
  zebra: [{ what: 'a donkey, sped up', seconds: 1.3, layers: [{ file: 'donkey-3', rate: 1.2 }] }],
  hurtbig: [{ what: 'a real bull, slowed', seconds: 0.8, layers: [{ file: 'wild-bull3-37', rate: 0.8 }] }],
  diecat: [{ what: 'an alley cat', seconds: 1.4, layers: [{ file: 'cat2-11' }] }],
  diedog: [{ what: 'a dog whining, slowed', seconds: 1.8, layers: [{ file: 'dog6-18', rate: 0.7 }] }],
  diebig: [{ what: 'an elephant, slowed', seconds: 2, layers: [{ file: 'elephant3-18' }] }],
  crack: [{ what: 'a branch breaking and wet chewing', seconds: 0.5, layers: [{ file: 'crunch3-9' }, { file: 'squish', at: 0.1, loud: 0.5 }] }],
  bleed: [{ what: 'wet chewing, slowed', seconds: 0.7, layers: [{ file: 'squish', rate: 0.7 }] }],
  poison: [{ what: 'gurgling water', seconds: 1, layers: [{ file: 'gurgle-3' }] }],
  rage: [{ what: 'a growling dog', seconds: 1.1, layers: [{ file: 'dog2-25' }] }],
  toll: [{ what: 'a gong', seconds: 3.6, layers: [{ file: 'gong-0' }] }],
  mutate: [
    { what: 'blood sucking and bones cracking', seconds: 1.5, layers: [{ file: 'bloodsuck-4', rate: 0.8 }, { file: 'crunch3-9', at: 0.45, rate: 0.8 }, { file: 'crunch3-6', at: 0.85, rate: 0.7 }] },
    { what: 'a heartbeat, then ripping and wet chewing', seconds: 1.5, layers: [{ file: 'heart1-15', rate: 0.8 }, { file: 'rip-7', at: 0.5, rate: 0.6, loud: 0.8 }, { file: 'squish', at: 0.6, rate: 0.5 }] },
    { what: 'a person growling like a monster, and cracking', seconds: 1.5, layers: [{ file: 'ogre-1', rate: 0.75 }, { file: 'crunch3-9', at: 0.3, rate: 0.7, loud: 0.7 }] },
  ],
  burp: [
    { what: 'a big burp, short and sudden', seconds: 0.6, layers: [{ file: 'burp-big' }] },
    { what: 'a low belch that ends in clicks', seconds: 0.65, layers: [{ file: 'burp-low' }] },
    { what: 'a medium burp', seconds: 0.7, layers: [{ file: 'burp-medium' }] },
    { what: 'a belch that sinks at the end', seconds: 0.8, layers: [{ file: 'burp-ezwa' }] },
  ],
  beat: [
    { what: 'a huge drum', seconds: 0.9, layers: [{ file: 'giant-2', rate: 0.9 }] },
    { what: 'a deep thump on hollow wood, with a punch', seconds: 0.9, layers: [{ file: 'thump1-3', rate: 0.6 }, { file: 'punch3-5', rate: 0.8, loud: 0.5 }] },
    { what: 'a huge drum, slower, and a gong', seconds: 0.9, layers: [{ file: 'giant-3', rate: 0.7 }, { file: 'gong-0', loud: 0.4 }] },
  ],
};
