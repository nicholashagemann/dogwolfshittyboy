

export const PARTS = ['head', 'body', 'legs', 'tail']         ;

// Where a mutation can grow: each part once, plus the senses and the reflexes.
export const SLOTS = [...PARTS, 'senses', 'reflexes']         ;

export const MOVES = ['bite', 'leg', 'body', 'call', 'special', 'guard']         ;

export const STATUSES = ['bleed', 'poison', 'stun', 'blind', 'fear', 'rage']         ;

                                                               // rolled up it guards, but earns nothing by it



// Every action in the game is one of these: a bite, a howl, a guard and a special differ only in numbers.





































// Every knob at rest, so the fight never asks whether one is missing.
const PLAIN = {
  haste: 0, stance: 'open', sure: 0, breach: 0, raw: 0, maim: 0, opening: 0, rakes: 0, healthy: 0, finish: 0, easy: 0, drain: 0, feeds: 0, wide: 0, far: 0, once: 0, swift: 0, sap: {}, lift: {},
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
  claw: { power: 0.9, part: 'legs', rakes: 0.8 },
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

// A seventh name is for a dogwolf, the only one that gets that far.
export const LADDERS = {
  bite: ['nip', 'bite', 'snap', 'clamp', 'crunch', 'gnash', 'big bad bite'],
  claw: ['scratch', 'swipe', 'slash', 'gash', 'rend', 'shred', 'ribbons'],
  kick: ['kick', 'buck', 'hoof smash', 'rib breaker', 'jawbreaker', 'lights out'],
  stomp: ['stomp', 'crush', 'trample', 'flatten', 'quake', 'earthshaker'],
  punch: ['jab', 'punch', 'hook', 'uppercut', 'haymaker', 'knockout'],
  body: ['shove', 'bump', 'tackle', 'slam', 'wallop', 'bulldoze', 'wrecking ball'],
}                                                         ;










const MUTATIONS = {
  venom: { name: 'venom fangs', text: 'bite poisons', part: 'head', inflict: { bite: 'poison' } },
  saw: { name: 'saw teeth', text: 'bite bleeds', part: 'head', inflict: { bite: 'bleed' }, ripe: 4 },
  dread: { name: 'dread throat', text: 'call scares: charge drains', part: 'head', inflict: { call: 'fear' }, ripe: 2 },
  spines: { name: 'spines', text: 'whoever hits its body gets hurt', part: 'body', perks: { thorns: 1 } },
  plates: { name: 'plates', text: 'more defense, less speed', part: 'body', stats: { defense: 2, speed: -0.5 } },
  glow: { name: 'lantern skin', text: 'call blinds, a little more dodge', part: 'body', inflict: { call: 'blind' }, ripe: 2, stats: { dodge: 0.5 } },
  shock: { name: 'shock pads', text: 'leg attack stuns, less speed', part: 'legs', inflict: { leg: 'stun' }, stats: { speed: -0.5 } },
  tendons: { name: 'spring tendons', text: 'more speed, a little more dodge', part: 'legs', stats: { speed: 2, dodge: 0.5 } },
  adrenal: { name: 'adrenal glands', text: 'flies into a rage at half health, once a fight', part: 'legs', perks: { glands: 1 } },
  stinger: { name: 'stinger', text: 'a fully charged body attack poisons', part: 'tail', inflict: { body: 'poison' }, ripe: 6 },
  club: { name: 'club tail', text: 'body attack stuns, less speed', part: 'tail', inflict: { body: 'stun' }, stats: { speed: -0.5 } },
  whip: { name: 'whip tail', text: 'more dodge, less speed', part: 'tail', stats: { dodge: 2, speed: -0.5 } },
  third: { name: 'third eye', text: 'sees through boss feints, more critical hits', part: 'senses', perks: { 'sees through': 1, lucky: 1 }, stats: { senses: 1 } },
  echo: { name: 'echolocation', text: "more senses, can't be blinded or dazzled", part: 'senses', perks: { 'no blind': 1, finds: 1 }, stats: { senses: 1.5 } },
  hound: { name: 'bloodhound', text: 'more senses, the bleeding cannot dodge', part: 'senses', perks: { trail: 1 }, stats: { senses: 2 } },
  skin: { name: 'loose skin', text: 'bites often miss it, a little more dodge', part: 'reflexes', perks: { 'slip bite': 1 }, stats: { dodge: 0.5 } },
  trigger: { name: 'hair trigger', text: 'leg attacks often miss it, a little more dodge', part: 'reflexes', perks: { 'slip leg': 1 }, stats: { dodge: 0.5 } },
  ragdoll: { name: 'ragdoll', text: 'body attacks often miss it, a little more dodge', part: 'reflexes', perks: { 'slip body': 1 }, stats: { dodge: 0.5 } },
}                                   ;

export const mutation = (id            )           => MUTATIONS[id];
export const MUTATION_IDS                        = ['venom', 'saw', 'dread', 'spines', 'plates', 'glow', 'shock', 'tendons', 'adrenal', 'stinger', 'club', 'whip', 'third', 'echo', 'hound', 'skin', 'trigger', 'ragdoll'];
