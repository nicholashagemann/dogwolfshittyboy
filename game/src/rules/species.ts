import type { Perks, Special } from './moves.ts';

export const STATS = ['health', 'attack', 'defense', 'speed', 'dodge', 'senses'] as const;
export type Stat = (typeof STATS)[number];
type LegMove = 'claw' | 'kick' | 'punch';
type Call = 'howl' | 'growl' | 'glare' | 'roar';

export type Species = {
  readonly name: string;
  readonly stats: Readonly<Record<Stat, number>>; // 1 very low to 5 very high; only the extinct reach 6
  readonly size: number; // 1 hare to 5 elephant
  readonly legs: LegMove;
  readonly call: Call;
  readonly special: Special;
};

const animal = (name: string, digits: string, size: number, [legs, call]: readonly [LegMove, Call], special: Special): Species => {
  const at = (i: number) => Number(digits[i]);
  return { name, size, legs, call, special, stats: { health: at(0), attack: at(1), defense: at(2), speed: at(3), dodge: at(4), senses: at(5) } };
};
const move = (name: string, text: string, knobs: Omit<Extract<Special, { kind: 'move' }>['move'], 'name'>): Special => ({ kind: 'move', text, move: { name, ...knobs } });
const trait = (name: string, text: string, perks: Perks): Special => ({ kind: 'trait', name, text, perks });

// Digits are health, attack, defense, speed, dodge, senses. Starters are weakest. Among the wild, the fragile have the best tricks and the extinct have the best numbers: one point more than the wild.
const SPECIES = {
  dog: animal('dog', '322324', 2, ['claw', 'growl'], trait('good boy', 'full focus in every fight; focus adds 3 charge and heals 2%', { 'good boy': 1 })),
  cat: animal('cat', '121354', 1, ['claw', 'glare'], trait('nine lives', 'dying costs it a life and all its DNA and sends it home healed; only for a pure cat', { 'nine lives': 1 })),
  horse: animal('horse', '322522', 4, ['kick', 'glare'], trait('bolt', '20% more damage when it goes first', { bolt: 1 })),
  bull: animal('longhorn', '443311', 4, ['kick', 'growl'], move("hook 'em", 'hits, then flies into a rage', { power: 0.9, part: 'body', self: 'rage' })),
  goat: animal('goat', '233332', 2, ['kick', 'glare'], trait('eats anything', '+1 DNA from every feast', { feast: 1 })),
  pig: animal('pig', '423214', 3, ['kick', 'growl'], trait('tough gut', 'licking wounds heals 50 health instead of 35', { lick: 0.15 })),

  wolf: animal('wolf', '342324', 2, ['claw', 'howl'], move('hamstring', 'breaks parts twice as fast, -1 speed for the enemy', { power: 0.9, part: 'head', maim: 1, sap: { speed: -1 } })),
  moose: animal('moose', '543312', 5, ['kick', 'growl'], trait('shed', 'once a fight, its antlers break instead of another part', { shed: 1 })),
  skunk: animal('skunk', '223245', 1, ['claw', 'glare'], move('spray', 'blinds, ignores dodge', { power: 1, part: 'tail', sure: 1, far: 1, inflict: 'blind', ripe: 4 })),
  porcupine: animal('porcupine', '325224', 1, ['claw', 'glare'], trait('quills', 'whoever hits its guard loses 10 health', { quills: 1 })),
  boar: animal('boar', '434313', 3, ['kick', 'growl'], move('tusk rip', 'up to 100% more damage on a hurt part', { power: 0.9, part: 'head', opening: 1 })),
  opossum: animal('opossum', '323325', 1, ['claw', 'glare'], trait('play dead', 'plays dead and gets away, once; again when the areas mutate', { possum: 1 })),
  irishelk: animal('Irish elk', '543313', 5, ['kick', 'roar'], move('great antlers', 'full charge blinds', { power: 0.85, part: 'head', inflict: 'blind', ripe: 6 })),
  smilodon: animal('sabertooth', '362323', 4, ['claw', 'roar'], move('saber stab', 'full charge makes the enemy bleed', { power: 1.1, part: 'head', inflict: 'bleed', ripe: 6 })),

  grizzly: animal('grizzly', '543213', 5, ['claw', 'roar'], move('maul', 'a heavy blow that makes the enemy bleed', { power: 1, part: 'legs', inflict: 'bleed' })),
  cougar: animal('cougar', '342432', 3, ['claw', 'growl'], trait('patient hunter', 'every turn without an attack adds 20% damage to its next one, up to 60%', { patient: 1 })),
  bighorn: animal('bighorn ram', '334332', 3, ['kick', 'glare'], move('skull ram', 'stuns', { power: 0.75, part: 'head', inflict: 'stun' })),
  bison: animal('bison', '544311', 5, ['kick', 'growl'], move('in its prime', 'up to 30% more damage, the healthier it is', { power: 1, part: 'body', healthy: 0.3 })),
  wombat: animal('wombat', '425214', 2, ['claw', 'growl'], trait('armored rump', 'its tail never breaks; its body slams ignore guard', { 'firm tail': 1, batter: 1 })),
  lynx: animal('lynx', '231444', 2, ['claw', 'glare'], move('vanish', 'strikes and cannot be hit this turn; once a fight', { power: 1, part: 'legs', haste: 1, stance: 'hidden', once: 1 })),

  tiger: animal('tiger', '442422', 4, ['claw', 'roar'], trait('ambush', '50% more damage on the first turn', { ambush: 1 })),
  gorilla: animal('gorilla', '542313', 4, ['punch', 'roar'], move('chest beat', '+1 attack, +1 defense', { power: 0, part: 'body', lift: { attack: 1, defense: 1 } })),
  anteater: animal('anteater', '342225', 3, ['claw', 'glare'], trait('ant snack', 'snacks on ants after every fight and heals 10 health', { snack: 1 })),
  spidermonkey: animal('spider monkey', '232443', 2, ['claw', 'howl'], move('peekaboo', 'a punch that blinds', { power: 0.95, part: 'legs', inflict: 'blind', ripe: 4 })),
  armadillo: animal('armadillo', '315234', 1, ['claw', 'glare'], move('roll up', 'strikes while guarding, but blocking earns it nothing', { power: 0.35, part: 'body', haste: 2, stance: 'rolled' })),
  capybara: animal('capybara', '413334', 2, ['kick', 'glare'], trait('unsuspecting', 'the enemy misses its first turn', { unseen: 1 })),
  gigantopithecus: animal('giant ape', '554212', 5, ['punch', 'roar'], move('grab', 'full charge ignores dodge', { power: 0.9, part: 'legs', peak: { sure: 1 } })),

  lion: animal('lion', '443322', 4, ['claw', 'roar'], move('mighty roar', 'scares: charge drains every turn', { power: 0.3, part: 'head', sure: 1, far: 1, inflict: 'fear' })),
  hyena: animal('hyena', '442314', 2, ['claw', 'howl'], move('easy pickings', '50% more damage when the enemy is below half health', { power: 0.9, part: 'head', easy: 0.5 })),
  daeodon: animal('hell pig', '453322', 5, ['kick', 'growl'], move('bone crusher', 'breaks parts twice as fast; 27% more damage at full charge', { power: 1.1, part: 'head', maim: 1, peak: { power: 1.4 } })),
  zebra: animal('zebra', '332532', 4, ['kick', 'glare'], trait('dizzying stripes', 'the enemy cannot aim or land a critical hit', { baffling: 1 })),
  giraffe: animal('giraffe', '432315', 5, ['kick', 'glare'], move('neck swing', 'slows; full charge stuns', { power: 0.55, part: 'head', sap: { speed: -1 }, inflict: 'stun' })),
  cheetah: animal('cheetah', '141543', 3, ['claw', 'growl'], trait('outrun', "for each point of speed it is ahead, the enemy's hit chance drops 15%, up to 45%", { outrun: 1 })),

  polarbear: animal('polar bear', '552213', 5, ['claw', 'roar'], move('ice breaker', 'ignores defense', { power: 0.8, part: 'legs', raw: 1 })),
  muskox: animal('musk ox', '535212', 4, ['kick', 'growl'], trait('iron skull', 'its head never breaks', { 'firm head': 1 })),
  wolverine: animal('wolverine', '254313', 1, ['claw', 'growl'], trait('sore loser', '8% more damage below 75 health, 16% below 50, 24% below 25', { sore: 1 })),
  hare: animal('Arctic hare', '121554', 1, ['kick', 'glare'], trait('zigzag', "the enemy's hit chance drops 15%, and every dodge fully charges its moves", { elusive: 1, zigzag: 5 })),
  arcticfox: animal('Arctic fox', '222345', 1, ['claw', 'howl'], move('snow dive', 'strikes and cannot be hit this turn', { power: 0.5, part: 'legs', haste: 1, stance: 'hidden' })),
  snowleopard: animal('snow leopard', '241443', 3, ['claw', 'growl'], move('cliff pounce', 'full charge stuns, if it goes first', { power: 1.3, part: 'legs', inflict: 'stun', swift: 1 })),
  camel: animal('camel', '523314', 4, ['kick', 'growl'], trait('hump', 'once a fight, heals 10 health when it falls below half', { hump: 1 })),
  mammoth: animal('woolly mammoth', '645112', 5, ['kick', 'roar'], move('tusk charge', 'hits the body; full charge also hurts the legs', { power: 0.85, part: 'head', wide: 1, peak: { splash: 'legs' } })),

  elephant: animal('elephant', '533214', 5, ['kick', 'roar'], move('trunk throw', 'they lose their charge', { power: 0.8, part: 'head', drain: 3 })),
  hippo: animal('hippo', '554211', 5, ['kick', 'roar'], move('river jaws', 'heals it by 20% of the damage', { power: 1, part: 'head', feeds: 0.2 })),
  rhino: animal('rhino', '445311', 5, ['kick', 'growl'], move('horn charge', 'the heaviest blow, but goes last', { power: 1.6, part: 'head', haste: -1 })),
  buffalo: animal('Cape buffalo', '534312', 5, ['kick', 'glare'], trait('surefooted giant', 'its legs never break', { 'firm legs': 1 })),
  honeybadger: animal('honey badger', '235224', 1, ['claw', 'growl'], trait('fearless', 'no fear, stun or poison', { 'no fear': 1, 'no stun': 1, 'no poison': 1 })),
  sable: animal('sable antelope', '342423', 4, ['kick', 'glare'], trait('underdog', "20% more damage when the enemy's health stat is higher than its own", { underdog: 1 })),
  megatherium: animal('giant sloth', '554113', 5, ['claw', 'roar'], move('giant claws', 'full charge goes through guards', { power: 1, part: 'legs', peak: { breach: 1 } })),
} satisfies Record<string, Species>;

export type SpeciesId = keyof typeof SPECIES;
export const species = (id: SpeciesId): Species => SPECIES[id];

// It never fights. Attack it and it runs off; only guard and it becomes a friend.
export const CALM: SpeciesId = 'capybara';
export const STARTERS: readonly SpeciesId[] = ['dog', 'cat', 'horse', 'bull', 'goat', 'pig'];

type Area = { readonly name: string; readonly mutated: string; readonly prey: readonly SpeciesId[]; readonly boss: SpeciesId };
const AREAS = {
  woods: { name: 'woods', mutated: 'ancient woods', prey: ['wolf', 'moose', 'skunk', 'porcupine', 'boar', 'opossum'], boss: 'irishelk' },
  mountains: { name: 'mountains', mutated: 'broken peaks', prey: ['grizzly', 'cougar', 'bighorn', 'lynx', 'bison', 'wombat'], boss: 'smilodon' },
  jungle: { name: 'jungle', mutated: 'fever jungle', prey: ['tiger', 'gorilla', 'anteater', 'armadillo', 'spidermonkey', 'capybara'], boss: 'gigantopithecus' },
  savanna: { name: 'savanna', mutated: 'blood savanna', prey: ['lion', 'hyena', 'giraffe', 'cheetah', 'camel', 'elephant'], boss: 'daeodon' },
  tundra: { name: 'tundra', mutated: 'howling tundra', prey: ['polarbear', 'muskox', 'wolverine', 'hare', 'arcticfox', 'snowleopard'], boss: 'mammoth' },
  delta: { name: 'delta', mutated: 'drowned delta', prey: ['hippo', 'rhino', 'buffalo', 'honeybadger', 'sable', 'zebra'], boss: 'megatherium' },
} satisfies Record<string, Area>;
export type AreaId = keyof typeof AREAS;
export const AREA_IDS: readonly AreaId[] = ['woods', 'mountains', 'jungle', 'savanna', 'tundra', 'delta'];
export const area = (id: AreaId): Area => AREAS[id];
