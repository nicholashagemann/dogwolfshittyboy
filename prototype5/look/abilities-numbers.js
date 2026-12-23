// Made by abilities-numbers.mjs from the game's rules. Do not edit.
export const NAMES = {
 "dog": "Dog",
 "cat": "Cat",
 "horse": "Horse",
 "bull": "Longhorn",
 "goat": "Goat",
 "pig": "Pig",
 "wolf": "Wolf",
 "moose": "Moose",
 "skunk": "Skunk",
 "porcupine": "Porcupine",
 "boar": "Boar",
 "opossum": "Opossum",
 "irishelk": "Irish elk",
 "grizzly": "Grizzly",
 "cougar": "Cougar",
 "bighorn": "Bighorn ram",
 "lynx": "Lynx",
 "bison": "Bison",
 "wombat": "Wombat",
 "smilodon": "Sabertooth",
 "tiger": "Tiger",
 "gorilla": "Gorilla",
 "anteater": "Anteater",
 "armadillo": "Armadillo",
 "spidermonkey": "Spider monkey",
 "capybara": "Capybara",
 "gigantopithecus": "Giant ape",
 "lion": "Lion",
 "hyena": "Hyena",
 "giraffe": "Giraffe",
 "cheetah": "Cheetah",
 "camel": "Camel",
 "elephant": "Elephant",
 "daeodon": "Hell pig",
 "polarbear": "Polar bear",
 "muskox": "Musk ox",
 "wolverine": "Wolverine",
 "hare": "Arctic hare",
 "arcticfox": "Arctic fox",
 "snowleopard": "Snow leopard",
 "mammoth": "Woolly mammoth",
 "hippo": "Hippo",
 "rhino": "Rhino",
 "buffalo": "Cape buffalo",
 "honeybadger": "Honey badger",
 "sable": "Sable antelope",
 "zebra": "Zebra",
 "megatherium": "Giant sloth"
};
export const CALLERS = {
 "growl": [
  "dog",
  "bull",
  "pig",
  "moose",
  "boar",
  "cougar",
  "bison",
  "wombat",
  "cheetah",
  "camel",
  "daeodon",
  "muskox",
  "wolverine",
  "snowleopard",
  "rhino",
  "honeybadger"
 ],
 "glare": [
  "cat",
  "horse",
  "goat",
  "skunk",
  "porcupine",
  "opossum",
  "bighorn",
  "lynx",
  "anteater",
  "armadillo",
  "capybara",
  "giraffe",
  "hare",
  "buffalo",
  "sable",
  "zebra"
 ],
 "howl": [
  "wolf",
  "spidermonkey",
  "hyena",
  "arcticfox"
 ],
 "roar": [
  "irishelk",
  "grizzly",
  "smilodon",
  "tiger",
  "gorilla",
  "gigantopithecus",
  "lion",
  "elephant",
  "polarbear",
  "mammoth",
  "hippo",
  "megatherium"
 ]
};
export const LEGS = {
 "claw": [
  "dog",
  "cat",
  "wolf",
  "skunk",
  "porcupine",
  "opossum",
  "grizzly",
  "cougar",
  "lynx",
  "wombat",
  "smilodon",
  "tiger",
  "anteater",
  "armadillo",
  "spidermonkey",
  "lion",
  "hyena",
  "cheetah",
  "polarbear",
  "wolverine",
  "arcticfox",
  "snowleopard",
  "honeybadger",
  "megatherium"
 ],
 "kick": [
  "horse",
  "goat",
  "pig",
  "moose",
  "boar",
  "irishelk",
  "bighorn",
  "capybara",
  "giraffe",
  "camel",
  "hare",
  "sable",
  "zebra"
 ],
 "stomp": [
  "bull",
  "bison",
  "elephant",
  "daeodon",
  "muskox",
  "mammoth",
  "hippo",
  "rhino",
  "buffalo"
 ],
 "punch": [
  "gorilla",
  "gigantopithecus"
 ]
};
export const ABILITIES = {
 "dog": {
  "name": "Good boy",
  "text": "refills its focus every fight, and focus adds 3 charge",
  "details": [
   "focus adds 3 charge instead of 2, and is full again every fight"
  ]
 },
 "cat": {
  "name": "Nine lives",
  "text": "dying costs it a life and sends it home healed; only for a pure cat",
  "details": [
   "9 lives for the whole run: dying costs one and sends it home with full health and all parts healed; it has no last stand"
  ]
 },
 "horse": {
  "name": "Bolt",
  "text": "flees without a parting hit, and hits harder when it goes first",
  "details": [
   "20% more damage when it goes first; no parting hit when it flees"
  ]
 },
 "bull": {
  "name": "Hook ’em",
  "text": "hits, then flies into a rage",
  "details": [
   "90% of a bite’s damage",
   "then it is enraged"
  ]
 },
 "goat": {
  "name": "Eats anything",
  "text": "more DNA from every feast",
  "details": [
   "4 DNA from a feast instead of 3"
  ]
 },
 "pig": {
  "name": "Tough gut",
  "text": "licking wounds heals more",
  "details": [
   "licking wounds heals 50% instead of 35%"
  ]
 },
 "wolf": {
  "name": "Hamstring",
  "text": "breaks parts fast, lowers speed",
  "details": [
   "90% of a bite’s damage",
   "breaks parts 100% faster",
   "enemy −1 speed"
  ]
 },
 "moose": {
  "name": "Shed",
  "text": "once a fight, its antlers break instead of another part",
  "details": [
   "once a fight, a blow that would break a part breaks its antlers instead, and the part stays as it was"
  ]
 },
 "skunk": {
  "name": "Spray",
  "text": "blinds, ignores dodge",
  "details": [
   "60% of a bite’s damage",
   "ignores dodge: always hits",
   "blinds from 5 charge"
  ]
 },
 "porcupine": {
  "name": "Quills",
  "text": "whoever hits its guard gets hurt",
  "details": [
   "an attack stopped by its guard costs the attacker 10% health"
  ]
 },
 "boar": {
  "name": "Tusk rip",
  "text": "hits harder on a hurt part",
  "details": [
   "90% of a bite’s damage",
   "up to 100% more damage on a hurt part"
  ]
 },
 "opossum": {
  "name": "Play dead",
  "text": "plays dead and gets away, once; again when the areas mutate",
  "details": [
   "a deadly blow sends it home with 25% health; once, and once more in round two"
  ]
 },
 "irishelk": {
  "name": "Great antlers",
  "text": "full charge blinds",
  "details": [
   "85% of a bite’s damage",
   "blinds from 6 charge"
  ]
 },
 "grizzly": {
  "name": "Maul",
  "text": "a heavy blow that makes the enemy bleed",
  "details": [
   "100% of a bite’s damage",
   "causes bleeding from 5 charge"
  ]
 },
 "cougar": {
  "name": "Patient hunter",
  "text": "every turn without an attack makes its next one stronger",
  "details": [
   "every turn it does not attack makes its next attack 20% stronger, up to 60%"
  ]
 },
 "bighorn": {
  "name": "Skull ram",
  "text": "stuns",
  "details": [
   "75% of a bite’s damage",
   "stuns from 6 charge"
  ]
 },
 "lynx": {
  "name": "Vanish",
  "text": "strikes and cannot be hit this turn; once a fight",
  "details": [
   "100% of a bite’s damage",
   "goes first",
   "then cannot be hit that turn",
   "works once per fight"
  ]
 },
 "bison": {
  "name": "Stampede",
  "text": "stronger while healthy",
  "details": [
   "100% of a bite’s damage",
   "up to 30% more damage while healthy"
  ]
 },
 "wombat": {
  "name": "Armored rump",
  "text": "its tail never breaks; its body slams ignore guard and hit harder",
  "details": [
   "its tail never breaks",
   "body attacks ignore guard",
   "body attacks do 15% more damage"
  ]
 },
 "smilodon": {
  "name": "Saber stab",
  "text": "full charge makes the enemy bleed",
  "details": [
   "110% of a bite’s damage",
   "causes bleeding from 6 charge"
  ]
 },
 "tiger": {
  "name": "Ambush",
  "text": "hits half again as hard on the first turn",
  "details": [
   "50% more damage on the first turn"
  ]
 },
 "gorilla": {
  "name": "Chest beat",
  "text": "more attack and defense",
  "details": [
   "does no damage",
   "+1 attack",
   "+1 defense"
  ]
 },
 "anteater": {
  "name": "Ant snack",
  "text": "snacks on ants after every fight, healing it",
  "details": [
   "heals 10% after every fight"
  ]
 },
 "armadillo": {
  "name": "Roll up",
  "text": "strikes while guarding, but blocking earns it nothing",
  "details": [
   "35% of a bite’s damage",
   "goes first, like a guard",
   "guards at the same time, but earns no focus and no charge that turn"
  ]
 },
 "spidermonkey": {
  "name": "Tail grab",
  "text": "lowers speed; the enemy cannot dodge this turn or the next",
  "details": [
   "90% of a bite’s damage",
   "the enemy has no dodge until the end of the next turn",
   "enemy −1 speed"
  ]
 },
 "capybara": {
  "name": "Unsuspecting",
  "text": "the enemy misses its first turn",
  "details": [
   "the enemy loses its first turn"
  ]
 },
 "gigantopithecus": {
  "name": "Grab",
  "text": "full charge ignores dodge",
  "details": [
   "90% of a bite’s damage",
   "at full charge ignores dodge: always hits"
  ]
 },
 "lion": {
  "name": "Mighty roar",
  "text": "scares: charge drains every turn",
  "details": [
   "30% of a bite’s damage",
   "ignores dodge: always hits",
   "scares from 5 charge"
  ]
 },
 "hyena": {
  "name": "Easy pickings",
  "text": "hits harder when the enemy is below half health",
  "details": [
   "90% of a bite’s damage",
   "50% more damage on an enemy below half health"
  ]
 },
 "giraffe": {
  "name": "Neck swing",
  "text": "slows",
  "details": [
   "90% of a bite’s damage",
   "enemy −2 speed"
  ]
 },
 "cheetah": {
  "name": "Outrun",
  "text": "the faster it is than the enemy, the harder it is to hit",
  "details": [
   "enemies hit it 10 points less often for each point of speed it has over them, up to 30 points"
  ]
 },
 "camel": {
  "name": "Hump",
  "text": "heals while below half health",
  "details": [
   "heals 2.5% at the end of every turn below half health"
  ]
 },
 "elephant": {
  "name": "Trunk throw",
  "text": "they lose their charge",
  "details": [
   "80% of a bite’s damage",
   "takes 3 charge from every enemy move"
  ]
 },
 "daeodon": {
  "name": "Bone crusher",
  "text": "full charge breaks parts twice as fast",
  "details": [
   "100% of a bite’s damage",
   "at full charge breaks parts 100% faster"
  ]
 },
 "polarbear": {
  "name": "Ice breaker",
  "text": "ignores defense",
  "details": [
   "100% of a bite’s damage",
   "ignores 100% of defense"
  ]
 },
 "muskox": {
  "name": "Iron skull",
  "text": "its head never breaks, and its bites hit harder",
  "details": [
   "its head never breaks",
   "bites do 15% more damage"
  ]
 },
 "wolverine": {
  "name": "Sore loser",
  "text": "the worse it is hurt, the harder it hits",
  "details": [
   "10%, 20%, 30% more damage below 75%, 50%, 25% health"
  ]
 },
 "hare": {
  "name": "Zigzag",
  "text": "harder to hit, and every dodge fully charges its moves",
  "details": [
   "enemies hit it 15 points less often",
   "every dodge fully charges all its moves"
  ]
 },
 "arcticfox": {
  "name": "Snow dive",
  "text": "strikes and cannot be hit this turn",
  "details": [
   "50% of a bite’s damage",
   "goes first",
   "then cannot be hit that turn; hiding again at once works 50% as well"
  ]
 },
 "snowleopard": {
  "name": "Cliff pounce",
  "text": "ignores defense",
  "details": [
   "95% of a bite’s damage",
   "ignores 100% of defense"
  ]
 },
 "mammoth": {
  "name": "Tusk charge",
  "text": "hits the body; full charge also hurts the legs",
  "details": [
   "85% of a bite’s damage",
   "always hits the body",
   "at full charge also hurts the legs"
  ]
 },
 "hippo": {
  "name": "River jaws",
  "text": "heals it by a small part of the damage",
  "details": [
   "100% of a bite’s damage",
   "heals it by 20% of the damage"
  ]
 },
 "rhino": {
  "name": "Horn charge",
  "text": "the heaviest blow, but goes last",
  "details": [
   "160% of a bite’s damage",
   "goes last"
  ]
 },
 "buffalo": {
  "name": "Surefooted giant",
  "text": "its legs never break, and its stomps hit harder",
  "details": [
   "its legs never break",
   "leg attacks do 15% more damage"
  ]
 },
 "honeybadger": {
  "name": "Fearless",
  "text": "no fear, stun or poison",
  "details": [
   "cannot be scared",
   "cannot be stunned",
   "cannot be poisoned"
  ]
 },
 "sable": {
  "name": "Lion killer",
  "text": "hits harder when the enemy has more health than it",
  "details": [
   "30% more damage to an enemy with a higher health number"
  ]
 },
 "zebra": {
  "name": "Dazzle",
  "text": "the enemy cannot aim or land a critical hit",
  "details": [
   "enemies cannot aim at its parts or land a critical hit"
  ]
 },
 "megatherium": {
  "name": "Giant claws",
  "text": "full charge goes through guards",
  "details": [
   "100% of a bite’s damage",
   "at full charge goes through guards"
  ]
 }
};
export const STATUSES = [
 {
  "status": "bleed",
  "name": "Bleeding",
  "does": "loses 3% health at the end of each turn",
  "lasts": "3 turns",
  "animals": [
   {
    "id": "grizzly",
    "self": false,
    "from": 5
   },
   {
    "id": "smilodon",
    "self": false,
    "from": 6
   }
  ],
  "mutations": [
   "Saw teeth (bite, from 4 charge)"
  ]
 },
 {
  "status": "poison",
  "name": "Poison",
  "does": "loses 1.5% health at the end of each turn",
  "lasts": "the whole fight",
  "animals": [],
  "mutations": [
   "Venom fangs (bite, from 5 charge)",
   "Stinger (body attack, from 5 charge)"
  ]
 },
 {
  "status": "stun",
  "name": "Stun",
  "does": "loses its next turn, but keeps the charge",
  "lasts": "1 turn",
  "animals": [
   {
    "id": "bighorn",
    "self": false,
    "from": 6
   }
  ],
  "mutations": [
   "Shock pads (leg attack, from 6 charge)",
   "Club tail (body attack, from 6 charge)"
  ]
 },
 {
  "status": "blind",
  "name": "Blindness",
  "does": "hits half as often, only at the body, and never critically",
  "lasts": "2 turns",
  "animals": [
   {
    "id": "skunk",
    "self": false,
    "from": 5
   },
   {
    "id": "irishelk",
    "self": false,
    "from": 6
   }
  ],
  "mutations": [
   "Lantern skin (call, from 2 charge)"
  ]
 },
 {
  "status": "fear",
  "name": "Fear",
  "does": "every move loses 1 charge a turn instead of gaining 1",
  "lasts": "4 turns",
  "animals": [
   {
    "id": "lion",
    "self": false,
    "from": 5
   }
  ],
  "mutations": [
   "Dread throat (call, from 2 charge)"
  ]
 },
 {
  "status": "rage",
  "name": "Rage",
  "does": "does 35% more damage, but cannot guard",
  "lasts": "3 turns",
  "animals": [
   {
    "id": "bull",
    "self": true,
    "from": 3
   }
  ],
  "mutations": []
 }
];
export const CROSSES = {
 "dogwolf": {
  "name": "Dogwolf",
  "details": [
   "each kill counts twice"
  ]
 },
 "stink": {
  "name": "Stink bomb",
  "details": [
   "every attack that touches it blinds the attacker"
  ]
 },
 "blur": {
  "name": "Blur",
  "details": [
   "acts twice every third turn"
  ]
 },
 "undying": {
  "name": "Undying",
  "details": [
   "2 last stands instead of 1"
  ]
 },
 "phantom": {
  "name": "Phantom stripes",
  "details": [
   "every dodge gives it 1 focus, and makes its next hit critical"
  ]
 },
 "zen": {
  "name": "Zen",
  "details": [
   "heals 5% when it blocks a hit completely"
  ]
 },
 "fortress": {
  "name": "Fortress",
  "details": [
   "guarding costs its guard 2 charge; others fall to 1"
  ]
 },
 "ghost": {
  "name": "Ghost saber",
  "details": [
   "every bite causes bleeding, and it takes 6% a turn instead of 3%"
  ]
 },
 "bone": {
  "name": "Bone eater",
  "details": [
   "heals 10% for every part it breaks"
  ]
 },
 "eyes": {
  "name": "Dead eye",
  "details": [
   "aimed at the head, legs or tail it keeps all its damage; others keep 60%"
  ]
 },
 "minotaur": {
  "name": "Minotaur",
  "details": [
   "focus works on attacks only and costs 10% health; it fills the charge and enrages it"
  ]
 },
 "reaper": {
  "name": "Reaper",
  "details": [
   "at full charge, 10% more damage, straight through a guard"
  ]
 },
 "evergreen": {
  "name": "Evergreen",
  "details": [
   "every third turn, hurt parts grow back to 50% and it heals 3%"
  ]
 },
 "juggernaut": {
  "name": "Juggernaut",
  "details": [
   "a broken part never stops a move, and still works at 75%; others at 50%",
   "cannot be stunned"
  ]
 },
 "devil": {
  "name": "Devil horns",
  "details": [
   "the enemy starts every fight scared, for 1 turn"
  ]
 },
 "ego": {
  "name": "Big ego",
  "details": [
   "40% more damage while above 30% health"
  ]
 },
 "headbanger": {
  "name": "Headbanger",
  "details": [
   "the first hit it blocks each fight loads a blow that stuns, at 75% of the damage"
  ]
 },
 "highhorse": {
  "name": "High horse",
  "details": [
   "leg attacks do 40% more damage; its head cannot break until its legs do"
  ]
 },
 "loudmouth": {
  "name": "Loudmouth",
  "details": [
   "its calls are twice as strong"
  ]
 },
 "ninetails": {
  "name": "Nine tails",
  "details": [
   "every clean hit steals 1 charge from each enemy move"
  ]
 },
 "unbreakable": {
  "name": "Unbreakable",
  "details": [
   "its head never breaks",
   "its legs never break",
   "its tail never breaks",
   "takes damage as if it had 1.2 more defense"
  ]
 },
 "hogzilla": {
  "name": "Hogzilla",
  "details": [
   "+0.1 health from one feast, +0.1 attack from the next, and so on"
  ]
 },
 "awakening": {
  "name": "Rude awakening",
  "details": [
   "once a fight, at half health, every move fills up, and the next blow cannot miss and does 1.2 times the damage"
  ]
 },
 "stampede": {
  "name": "Stampede",
  "details": [
   "12% more damage for each attack in a row before this one"
  ]
 }
};
export const ATTACKS = {
 "bite": [
  "100% of a bite’s damage"
 ],
 "claw": [
  "90% of a bite’s damage",
  "up to 50% more damage on a hurt part"
 ],
 "kick": [
  "95% of a bite’s damage",
  "breaks parts 50% faster"
 ],
 "stomp": [
  "90% of a bite’s damage",
  "ignores 40% of defense"
 ],
 "punch": [
  "95% of a bite’s damage",
  "up to 40% more damage on a weak enemy"
 ],
 "body": [
  "80% of a bite’s damage",
  "takes 1 charge from every enemy move"
 ]
};
export const CALLS = {
 "howl": [
  "+2 attack"
 ],
 "growl": [
  "enemy −2 attack"
 ],
 "glare": [
  "enemy −2 speed",
  "enemy −2 dodge"
 ],
 "roar": [
  "enemy −2 defense"
 ]
};
export const SHIFT = 3;
