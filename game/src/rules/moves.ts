import type { Stat } from './species.ts';

export const PARTS = ['head', 'body', 'legs', 'tail'] as const;
export type Part = (typeof PARTS)[number];
// Where a mutation can grow: each part once, plus the senses and the reflexes.
export const SLOTS = [...PARTS, 'senses', 'reflexes'] as const;
type Slot = (typeof SLOTS)[number];
export const MOVES = ['bite', 'leg', 'body', 'call', 'special', 'guard'] as const;
export type MoveId = (typeof MOVES)[number];
export const STATUSES = ['bleed', 'poison', 'stun', 'blind', 'fear', 'rage'] as const;
export type Status = (typeof STATUSES)[number];
export type Stance = 'open' | 'covered' | 'hidden';

type Shift = Readonly<Partial<Record<Stat, number>>>;

// Every action in the game is one of these: a bite, a howl, a guard and a special differ only in numbers.
export type Move = {
  readonly name: string;
  readonly power: number; // 0 never strikes
  readonly part: Part; // the part that does it; break that part and the move fails
  readonly haste?: number; // 2 guards, 1 goes first, -1 goes last
  readonly stance?: Stance;
  readonly sure?: number; // cannot be dodged
  readonly breach?: number; // ignores guard
  readonly raw?: number; // ignores defense
  readonly maim?: number; // extra damage to the part
  readonly splash?: Part; // also hurts this part
  readonly opening?: number; // extra on a hurt part
  readonly healthy?: number; // extra while healthy
  readonly finish?: number; // extra on a weak enemy
  readonly surge?: number; // extra at full charge
  readonly drain?: number; // enemy charge lost
  readonly far?: number; // it never touches the enemy
  readonly once?: number; // works once per fight
  readonly sap?: Shift; // changes the enemy's stats
  readonly lift?: Shift; // changes your own
  readonly inflict?: Status;
  readonly self?: Status;
};

type Perk = 'good boy' | 'nine lives' | 'bolt' | 'feast' | 'lick' | 'thorns' | 'ambush' | 'grit' | 'hump' | 'batter' | 'dazzle' | 'zigzag' | 'possum' | 'unseen' | 'sees through' | 'true aim' | 'quick study' | 'stinks' | 'blur' | 'undying' | 'phantom' | 'zen' | 'tireless' | 'ponderous' | 'ghost saber' | 'bone eater' | 'blood focus' | 'reaper' | 'evergreen' | 'unstoppable' | 'devil horns' | 'big ego' | 'headbanger' | 'high horse' | 'loudmouth' | 'nine tails' | 'thick hide' | 'hogzilla' | 'finds' | 'trail' | 'lucky' | 'gentle' | 'rude awakening' | 'stampede' | `slip ${MoveId}` | `no ${Status}` | `firm ${Part}`;
export type Perks = Readonly<Partial<Record<Perk, number>>>;

export type Special =
  | { readonly kind: 'move'; readonly text: string; readonly move: Move }
  | { readonly kind: 'trait'; readonly name: string; readonly text: string; readonly perks: Perks };

// Every knob at rest, so the fight never asks whether one is missing.
const PLAIN = {
  haste: 0, stance: 'open', sure: 0, breach: 0, raw: 0, maim: 0, opening: 0, healthy: 0, finish: 0, surge: 0, drain: 0, far: 0, once: 0, sap: {}, lift: {},
} satisfies Omit<Move, 'name' | 'power' | 'part'>;
export type FullMove = Move & Required<Pick<Move, keyof typeof PLAIN>>;
export const complete = (move: Move): FullMove => ({ ...PLAIN, ...move });

export const CALLS = {
  howl: { name: 'howl', power: 0, part: 'head', lift: { attack: 2 } },
  growl: { name: 'growl', power: 0, part: 'head', sap: { attack: -2 } },
  glare: { name: 'glare', power: 0, part: 'head', sap: { dodge: -2, speed: -2 } },
  roar: { name: 'roar', power: 0, part: 'head', sap: { defense: -2 } },
} satisfies Record<string, Move>;

export const GUARD: Move = { name: 'guard', power: 0, part: 'body', haste: 2, stance: 'covered' };

// What each basic attack is good at, before its name for the level is added.
export const BASICS = {
  bite: { power: 1, part: 'head' },
  claw: { power: 0.9, part: 'legs', opening: 0.5 },
  kick: { power: 0.95, part: 'legs', maim: 0.5 },
  stomp: { power: 0.9, part: 'legs', raw: 0.4 },
  punch: { power: 0.95, part: 'legs', finish: 0.4 },
  body: { power: 0.8, part: 'body', drain: 1 },
} satisfies Record<string, Omit<Move, 'name'>>;

// How an animal gives away its next move.
export const TELLS: Readonly<Record<MoveId, string>> = {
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
} satisfies Record<keyof typeof BASICS, readonly string[]>;

type Mutation = {
  readonly name: string;
  readonly text: string;
  readonly part: Slot;
  readonly perks?: Perks;
  readonly stats?: Shift;
  readonly inflict?: Readonly<Partial<Record<MoveId, Status>>>;
  readonly ripe?: number; // charge its status needs, when that is not the usual
};
const MUTATIONS = {
  venom: { name: 'venom fangs', text: 'bite poisons', part: 'head', inflict: { bite: 'poison' } },
  saw: { name: 'saw teeth', text: 'bite bleeds', part: 'head', inflict: { bite: 'bleed' }, ripe: 4 },
  dread: { name: 'dread throat', text: 'call scares: charge drains', part: 'head', inflict: { call: 'fear' }, ripe: 2 },
  spines: { name: 'spines', text: 'biting it or using a leg attack on it hurts', part: 'body', perks: { thorns: 1 } },
  plates: { name: 'plates', text: 'more defense, less speed', part: 'body', stats: { defense: 2, speed: -0.5 } },
  glow: { name: 'flash organs', text: 'call blinds, a little more dodge', part: 'body', inflict: { call: 'blind' }, ripe: 2, stats: { dodge: 0.5 } },
  shock: { name: 'shock pads', text: 'leg attack stuns, less speed', part: 'legs', inflict: { leg: 'stun' }, stats: { speed: -0.5 } },
  tendons: { name: 'spring tendons', text: 'more speed', part: 'legs', stats: { speed: 2 } },
  adrenal: { name: 'adrenal glands', text: 'hits harder when hurt', part: 'legs', perks: { grit: 0.7 } },
  stinger: { name: 'stinger', text: 'body attack poisons, drains only at full charge', part: 'tail', inflict: { body: 'poison' }, perks: { gentle: 1 } },
  club: { name: 'club tail', text: 'body attack stuns, less speed', part: 'tail', inflict: { body: 'stun' }, stats: { speed: -0.5 } },
  whip: { name: 'whip tail', text: 'more dodge, less speed', part: 'tail', stats: { dodge: 2, speed: -0.5 } },
  third: { name: 'third eye', text: 'sees through boss feints, more critical hits', part: 'senses', perks: { 'sees through': 1, lucky: 1 }, stats: { senses: 1 } },
  echo: { name: 'echolocation', text: 'cannot be blinded, finds the hidden', part: 'senses', perks: { 'no blind': 1, finds: 1 }, stats: { senses: 1 } },
  hound: { name: 'bloodhound', text: 'more senses, the bleeding cannot dodge', part: 'senses', perks: { trail: 1 }, stats: { senses: 2 } },
  skin: { name: 'loose skin', text: 'bites often miss it, a little more dodge', part: 'reflexes', perks: { 'slip bite': 1 }, stats: { dodge: 0.5 } },
  trigger: { name: 'hair trigger', text: 'leg attacks often miss it, a little more dodge', part: 'reflexes', perks: { 'slip leg': 1.4 }, stats: { dodge: 0.5 } },
  ragdoll: { name: 'ragdoll', text: 'body attacks often miss it, a little more dodge', part: 'reflexes', perks: { 'slip body': 1.2 }, stats: { dodge: 0.5 } },
} satisfies Record<string, Mutation>;
export type MutationId = keyof typeof MUTATIONS;
export const mutation = (id: MutationId): Mutation => MUTATIONS[id];
export const MUTATION_IDS: readonly MutationId[] = ['venom', 'saw', 'dread', 'spines', 'plates', 'glow', 'shock', 'tendons', 'adrenal', 'stinger', 'club', 'whip', 'third', 'echo', 'hound', 'skin', 'trigger', 'ragdoll'];
