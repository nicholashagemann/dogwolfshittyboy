// Every number worth tuning, in one place.
export const RULES = {
  hit: 0.2, // share of health an even hit takes
  base: 6, // added to every stat, so one point matters less the higher this is
  chargeBase: 0.5, // damage at no charge
  chargeStep: 0.15, // and for each point of it
  full: 6, // as charged as a move gets: it is also harder to dodge, see fullAim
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
  focusCharge: 2, // a good boy adds one more
  lastsFor: { bleed: 3, poison: 1, stun: 1, blind: 2, fear: 4, rage: 3 }, // turns; poison never wears off, and a stun waits for the turn it takes
  bleed: 0.03, // health lost at the end of each turn
  poison: 0.015, // the same, but for the whole fight
  rage: 1.35,
  thorns: 0.04,
  aim: { bite: 0.8, leg: 0.85, body: 0.9, special: 0.8, call: 1, guard: 1 }, // hit chance when senses equal dodge: the heavier the blow, the less sure
  aimStep: 0.1, // hit chance for each point of senses over dodge
  aimLow: 0.3,
  aimHigh: 0.95, // nothing is surer than this but a full charge or a hit a hybrid has earned; what senses have to spare becomes luck
  fullAim: 0.2, // hit chance a full charge adds; it may pass aimHigh, all the way to certain
  luck: 0.05, // everyone's chance of a critical hit
  luckMost: 0.25, // the most that senses and luck can make of it: above this it would be chance, not skill
  insight: 0.06, // more of it for a third eye
  critical: 2, // force of a critical hit
  resize: 0.5, // stat lost per size step a part is stretched or shrunk
  floor: 20, // points a special cross holds at the least; one that would hold fewer grows, most where it is weakest
  fed: 5, // and no further than this in any stat
  cap: { cross: 20, special: 22 }, // points a cross can hold in all, before mutations; what is over is lost, in stats that depend on its size
  bolt: 0.2, // extra damage from a horse that goes first
  lives: 9, // a pure cat's lives, for the whole run: all but the last send it home with full health
  hump: 0.08,
  tough: { player: 1, prey: 0.5, boss: 0.8 }, // how much punishment each can take
  mutants: [1, 1, 2, 2, 3, 3], // mutations carried in each area of round two, boss included; the very last boss has one more
  crossed: { points: 17, speed: 2 }, // the least a round-two boss may have: good, and not slow. `cap` keeps it from being overpowered
  fierce: { player: 1, prey: 0.7, boss: 0.8 }, // how hard each hits
  shift: 3, // furthest a howl or growl can move a stat
  ambush: 0.5,
  grit: 0.25,
  dazzle: 0.15, // hit chance lost against stripes
  slip: 0.38, // hit chance lost against someone who slips that kind of blow
  trust: 3, // guards in a row before a calm animal leaves you alone
  phantom: 1.8, // damage of the blow after a phantom's dodge
  stripes: 0.12, // hit chance lost against its stripes
  zen: 0.05, // healed by blocking a real hit
  boneMeal: 0.15, // healed by breaking a part
  blood: 0.12, // health a minotaur pays to fill a move's charge
  regrow: 0.5, // how far an evergreen's hurt parts grow back; for a juggernaut, how well a broken part still works
  sap: 0.03, // health an evergreen grows back every third turn
  tall: 0.55, // how often a high horse's head is out of reach
  stilts: 0.4, // extra damage of its kicks, from so high up
  hide: 1.2, // armor of an unbreakable
  hog: 0.05, // health and attack a hogzilla gains with every feast; a whole run has room for 47
  herd: 0.12, // extra damage for each attack in a row before this one
  ring: 0.75, // damage of a headbanger's stunning blow
  rude: 1.2, // damage of a rude awakening's first blow, which cannot miss
  ego: 0.4, // extra damage while its health is above the next number
  humbled: 0.3,
  horned: 1, // turns the enemy of a devil starts scared
  prodigy: 6, // kills with every move a dogwolf is born knowing: level 4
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
}         ;
