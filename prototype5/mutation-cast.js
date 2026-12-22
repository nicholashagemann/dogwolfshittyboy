// Six ordinary animals for every mutation, picked for their differences: every living animal in the game appears at least once.
export const SLOTS = [
  ['Head', [['venom', 'Venom fangs', 'bite poisons'], ['saw', 'Saw teeth', 'bite bleeds'], ['dread', 'Dread throat', 'call scares: charge drains']]],
  ['Body', [['spines', 'Spines', 'biting it or using a leg attack on it hurts'], ['plates', 'Plates', 'more defense'], ['glow', 'Flash organs', 'call blinds']]],
  ['Legs', [['shock', 'Shock pads', 'leg attack stuns, less speed'], ['tendons', 'Spring tendons', 'more speed'], ['adrenal', 'Adrenal glands', 'hits harder when hurt']]],
  ['Tail', [['stinger', 'Stinger', 'body attack poisons'], ['club', 'Club tail', 'body attack stuns, less speed'], ['whip', 'Whip tail', 'more dodge']]],
  ['Senses', [['third', 'Third eye', 'sees through boss feints'], ['echo', 'Echolocation', 'cannot be blinded'], ['hound', 'Bloodhound', 'rarely misses']]],
  ['Reflexes', [['skin', 'Loose skin', 'bites often miss it'], ['trigger', 'Hair trigger', 'leg attacks often miss it'], ['ragdoll', 'Ragdoll', 'body attacks often miss it']]],
];
export const CAST = {
  venom: ['wolf', 'cat', 'horse', 'hippo', 'gorilla', 'skunk'], saw: ['dog', 'cougar', 'boar', 'elephant', 'capybara', 'giraffe'], dread: ['lion', 'goat', 'polarbear', 'camel', 'armadillo', 'arcticfox'],
  spines: ['tiger', 'pig', 'camel', 'gorilla', 'hare', 'buffalo'], plates: ['cheetah', 'zebra', 'bison', 'wombat', 'armadillo', 'giraffe'], glow: ['lion', 'moose', 'rhino', 'skunk', 'honeybadger', 'spidermonkey'],
  shock: ['dog', 'horse', 'grizzly', 'elephant', 'hare', 'spidermonkey'], tendons: ['cheetah', 'goat', 'cat', 'gorilla', 'sable', 'polarbear'], adrenal: ['wolverine', 'bull', 'tiger', 'capybara', 'hyena', 'zebra'],
  stinger: ['snowleopard', 'boar', 'porcupine', 'giraffe', 'grizzly', 'arcticfox'], club: ['wolf', 'rhino', 'lynx', 'moose', 'opossum', 'capybara'], whip: ['lion', 'pig', 'hippo', 'skunk', 'camel', 'wombat'],
  third: ['cat', 'hyena', 'bighorn', 'muskox', 'elephant', 'spidermonkey'], echo: ['tiger', 'horse', 'goat', 'hippo', 'armadillo', 'anteater'], hound: ['polarbear', 'cheetah', 'pig', 'bison', 'zebra', 'anteater'],
  skin: ['dog', 'cougar', 'rhino', 'giraffe', 'wolverine', 'honeybadger'], trigger: ['snowleopard', 'boar', 'sable', 'elephant', 'opossum', 'bighorn'], ragdoll: ['cat', 'lynx', 'gorilla', 'buffalo', 'grizzly', 'anteater'],
};
// The empty rows above each group of six, cut off on the page.
export const TOP = {venom: 159, saw: 58, dread: 154, spines: 140, plates: 58, glow: 114, shock: 126, tendons: 139, adrenal: 172, stinger: 58, club: 114, whip: 126, third: 100, echo: 124, hound: 170, skin: 58, trigger: 117, ragdoll: 171, 'broken head': 129, 'broken legs': 131, 'broken tail': 159, Unique: 58, Overlaps: 71, Typical: 119, Full: 74};
// Pairs that share the most space, normal and fully grown builds, and what the wounds and the feast look like.
export const CLASH = ['dread+hound/camel', 'venom+hound/bison', 'dread+echo/elephant', 'glow+ragdoll/gorilla', 'dread+adrenal/bull', 'glow+adrenal/hare'];
export const TYPICAL = ['saw+spines+club/wolf', 'glow+tendons+echo/zebra', 'plates+shock+stinger/hippo', 'venom+third+ragdoll/cat', 'dread+whip+skin/gorilla', 'adrenal+hound+trigger/boar'];
export const FULL = ['saw+spines+shock+club+third+ragdoll/wolf', 'dread+glow+adrenal+stinger+echo+trigger/lion', 'venom+plates+tendons+whip+hound+skin/horse', 'saw+plates+shock+stinger+echo+ragdoll/elephant', 'dread+spines+tendons+whip+third+skin/gorilla', 'venom+spines+adrenal+club+echo+trigger/boar'];
export const BROKEN = [['head', 'Broken jaw', ['wolf', 'horse', 'gorilla', 'elephant', 'boar', 'hippo']], ['legs', 'Broken legs', ['wolf', 'elephant', 'horse', 'cat', 'polarbear', 'goat']], ['tail', 'Broken tail', ['wolf', 'skunk', 'hare', 'spidermonkey', 'lion', 'horse']]];
export const FEASTS = [['wolf', 'moose'], ['hare', 'elephant'], ['giraffe', 'capybara'], ['lion', 'zebra'], ['pig', 'bison'], ['gorilla', 'armadillo']];
// The animal that takes each mutation too far.
export const TWISTS = [['Acupuncture', 'spines/porcupine'], ['Eye Rack', 'third/moose'], ['Eye Rack', 'third/irishelk'], ['Double Dutch', 'whip/spidermonkey'], ['Satellite Dish', 'echo/hare'], ['Full Metal Armadillo', 'plates/armadillo'], ['High Beams', 'glow/camel'], ['Bull Lightning', 'shock/bull'], ['Turtleneck', 'skin/giraffe'], ['Kiss of Death', 'venom/anteater'],
  ['Tusksaw Massacre', 'saw/boar'], ['Mane Event', 'dread/lion'], ['Pogoat', 'tendons/goat'], ['Zoomies', 'adrenal/cat'], ['Chemical Weapon', 'stinger/skunk'], ['Brick Shithouse', 'club/wombat'], ['Shop Vac', 'hound/elephant'], ['Bed Head', 'trigger/muskox'], ['Teddy', 'ragdoll/grizzly']];
