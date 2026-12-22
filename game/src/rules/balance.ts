// Every number worth tuning, in one place.
export const RULES = {
  hit: 0.2, // share of health an even hit takes
  base: 5, // added to every stat, so one point matters less the higher this is
  chargeBase: 0.5, // damage at no charge
  chargeStep: 0.15, // and for each point of it
  full: 6, // a move this charged cannot be dodged
  start: 3, // charge at the start of a fight
  specialCharge: 3, // charge a special needs before it can be used
  ripe: { bleed: 5, poison: 5, stun: 6, blind: 5, fear: 5, rage: 3 }, // charge needed before a status takes hold
  level: 0.1, // damage gained per move level
  kills: [1, 3, 6, 10, 15], // kills with a move to reach level 2, 3, 4, 5, 6
  aimed: 0.6, // damage to health when not hitting the body
  part: 2, // how fast a part breaks compared with health
  broken: 0.5, // strength left in a broken part
  focusGuard: 1, // charge that focus adds to a guard; every other move gets focusCharge
  through: 0.5, // share of a stronger blow that breaks through it
  fortress: 5, // the lowest a fortress's guard falls to when used
  counter: 1, // charge every move gains from blocking a real hit
  tired: 0.5, // chance to stay hidden kept each time it is repeated
  focus: 3, // for a whole area, boss included; the dog gets it back every fight
  focusCharge: 2,
  lastsFor: { bleed: 3, poison: 1, stun: 1, blind: 2, fear: 3, rage: 3 }, // turns; poison never wears off, and a stun waits for the turn it takes
  bleed: 0.03, // health lost at the end of each turn
  poison: 0.015, // the same, but for the whole fight
  rage: 1.35,
  thorns: 0.04,
  aimChance: 0.93, // hit chance when senses equal dodge
  aimStep: 0.07,
  resize: 0.5, // stat lost per size step a part is stretched or shrunk
  cap: { cross: 20, special: 22 }, // points a cross can hold in all, before mutations; what is over is lost, in stats that depend on its size
  hump: 0.08,
  tough: { player: 1, prey: 0.5, boss: 0.8 }, // how much punishment each can take
  mutants: { prey: 1, boss: 2 }, // mutations carried in the first area of round two; it grows about as fast as yours do
  fierce: { player: 1, prey: 0.7, boss: 0.8 }, // how hard each hits
  shift: 3, // furthest a howl or growl can move a stat
  ambush: 0.5,
  grit: 0.25,
  dazzle: 0.25, // hit chance lost against stripes
  slip: 0.38, // hit chance lost against someone who slips that kind of blow
  trust: 3, // guards in a row before a calm animal leaves you alone
  phantom: 1.8, // damage of the blow after a phantom's dodge
  stripes: 0.18, // hit chance lost against its stripes
  zen: 0.03, // healed by blocking a real hit
  boneMeal: 0.15, // healed by breaking a part
  blood: 0.04, // health a minotaur pays to fill a move's charge
  sap: 0.03, // health an evergreen grows back every third turn
  tall: 0.55, // how often a high horse's head is out of reach
  stilts: 0.4, // extra damage of its kicks, from so high up
  hide: 1.2, // armor of an unbreakable
  hog: 0.05, // health and attack a hogzilla gains with every feast; a whole run has room for 47
  herd: 0.12, // extra damage for each attack in a row before this one
  ring: 0.75, // damage of a headbanger's stunning blow
  rude: 1.2, // damage of a rude awakening's first blow, which cannot miss
  ego: 0.6, // extra damage while its health is above the next number
  humbled: 0.3,
  prodigy: 3, // kills with every move a dogwolf is born knowing: level 3
  fury: 1.7, // damage of the blow it pays for
  reaper: 0.2, // extra at full charge
  deep: 1, // extra bleeding from a ghost saber's bites
  zigzag: 1, // charge gained by a dodge
  playDead: 0.25, // health an opossum gets home with
  lick: 0.35,
  stalk: 2,
  feast: 3,
  body: 3, // DNA for beating the killer at your last body
  bossDna: 3, // always more than a full heal costs
  heal: { cost: 1, amount: 0.5 }, // health only
  mend: { cost: 2 }, // makes one injured part whole
  mutate: [6, 12, 19, 27, 36, 45], // most runs end with two to four; all six takes feasting after most fights
  wary: 3, // how much more a boss likes to guard than other enemies: about two guards a fight
  feint: 0.25,
} as const;
