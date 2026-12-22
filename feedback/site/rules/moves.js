

export const PARTS = ['head', 'body', 'legs', 'tail']         ;

// Where a mutation can grow: each part once, plus the senses and the reflexes.
export const SLOTS = [...PARTS, 'senses', 'reflexes']         ;

export const MOVES = ['bite', 'leg', 'body', 'call', 'special', 'guard']         ;

export const STATUSES = ['bleed', 'poison', 'stun', 'blind', 'fear', 'rage']         ;





// Every action in the game is one of these: a bite, a howl, a guard and a special differ only in numbers.





























// Every knob at rest, so the fight never asks whether one is missing.
const PLAIN = {
  haste: 0, stance: 'open', sure: 0, breach: 0, raw: 0, maim: 0, opening: 0, healthy: 0, finish: 0, surge: 0, drain: 0, sap: {}, lift: {},
}                                                ;

export const complete = (move      )           => ({ ...PLAIN, ...move });

export const CALLS = {
  howl: { name: 'howl', power: 0, part: 'head', lift: { attack: 2 } },
  growl: { name: 'growl', power: 0, part: 'head', sap: { attack: -2 } },
  glare: { name: 'glare', power: 0, part: 'head', sap: { dodge: -2, speed: -2 } },
  roar: { name: 'roar', power: 0, part: 'head', sap: { defense: -2 } },
}                               ;

export const GUARD       = { name: 'guard', power: 0, part: 'body', haste: 2, stance: 'covered' };

// What each basic attack is good at, before its name for the level is added.
export const BASICS = {
  bite: { power: 1, part: 'head' },
  claw: { power: 0.9, part: 'legs', opening: 0.5 },
  kick: { power: 0.95, part: 'legs', maim: 0.5 },
  stomp: { power: 0.9, part: 'legs', raw: 0.4 },
  punch: { power: 0.95, part: 'legs', finish: 0.4 },
  body: { power: 0.8, part: 'body', drain: 1 },
}                                             ;

// How an animal gives away its next move.
export const TELLS                                   = {
  bite: 'head low, jaws parted',
  leg: 'one foot lifted',
  body: 'crouched, head tucked',
  call: 'head thrown back',
  special: 'reared, tail up',
  guard: 'leaning away',
};

export const LADDERS = {
  bite: ['nip', 'bite', 'snap', 'clamp', 'crunch', 'death grip'],
  claw: ['scratch', 'swipe', 'slash', 'gash', 'rend', 'shred'],
  kick: ['kick', 'buck', 'hoof smash', 'rib breaker', 'jawbreaker', 'stampede kick'],
  stomp: ['stomp', 'crush', 'trample', 'flatten', 'quake', 'earthshaker'],
  punch: ['jab', 'punch', 'hook', 'uppercut', 'haymaker', 'knockout'],
  body: ['shove', 'bump', 'tackle', 'slam', 'body check', 'bulldoze'],
}                                                         ;









const MUTATIONS = {
  venom: { name: 'venom fangs', text: 'bite poisons', part: 'head', inflict: { bite: 'poison' } },
  saw: { name: 'saw teeth', text: 'bite bleeds', part: 'head', inflict: { bite: 'bleed' } },
  dread: { name: 'dread throat', text: 'call frightens', part: 'head', inflict: { call: 'fear' } },
  spines: { name: 'spines', text: 'thorny to touch', part: 'body', perks: { thorns: 1 } },
  plates: { name: 'plates', text: 'more defense', part: 'body', stats: { defense: 1.5 } },
  glow: { name: 'flash organs', text: 'call blinds', part: 'body', inflict: { call: 'blind' } },
  shock: { name: 'shock pads', text: 'leg attack stuns, less speed', part: 'legs', inflict: { leg: 'stun' }, stats: { speed: -0.5 } },
  tendons: { name: 'spring tendons', text: 'more speed', part: 'legs', stats: { speed: 2.5 } },
  adrenal: { name: 'adrenal glands', text: 'strong when hurt', part: 'legs', perks: { grit: 0.7 } },
  stinger: { name: 'stinger', text: 'slam poisons', part: 'tail', inflict: { body: 'poison' } },
  club: { name: 'club tail', text: 'slam stuns, less speed', part: 'tail', inflict: { body: 'stun' }, stats: { speed: -0.5 } },
  whip: { name: 'whip tail', text: 'more dodge', part: 'tail', stats: { dodge: 3.5 } },
  third: { name: 'third eye', text: 'no boss can feint', part: 'senses', perks: { 'sees through': 1 }, stats: { senses: 1 } },
  echo: { name: 'echolocation', text: 'cannot be blinded', part: 'senses', perks: { 'no blind': 1 }, stats: { senses: 1 } },
  hound: { name: 'bloodhound', text: 'rarely misses', part: 'senses', stats: { senses: 2.5 } },
  skin: { name: 'loose skin', text: 'slips out of bites', part: 'reflexes', perks: { 'slip bite': 1 } },
  trigger: { name: 'hair trigger', text: 'hops over leg attacks', part: 'reflexes', perks: { 'slip leg': 1.4 } },
  ragdoll: { name: 'ragdoll', text: 'rolls with slams', part: 'reflexes', perks: { 'slip body': 1.2 } },
}                                   ;

export const mutation = (id            )           => MUTATIONS[id];
export const MUTATION_IDS                        = ['venom', 'saw', 'dread', 'spines', 'plates', 'glow', 'shock', 'tendons', 'adrenal', 'stinger', 'club', 'whip', 'third', 'echo', 'hound', 'skin', 'trigger', 'ragdoll'];
