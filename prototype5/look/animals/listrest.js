// The ones that got only the shared necks and legs, and the giant sloth, redrawn: id, Wikipedia page, what the real animal looks like
export const ROUND = 'rest';
const OWN = {
  wolf: 'only the neck and the front legs; its hind legs are your choice, on the first page.',
  megatherium: 'a smaller head on a longer neck, bigger hips, claws turned in.',
};
export const ANIMALS = [
  ['wolf', 'Wolf', 'long straight legs, a level back.'],
  ['pig', 'Domestic_pig', 'a long barrel of a body on short legs, a flat snout.'],
  ['bull', 'Texas_Longhorn', 'a deep chest, very long horns out to the sides.'],
  ['moose', 'Moose', 'a high shoulder, very long legs, a drooping nose.'],
  ['skunk', 'Striped_skunk', 'a small pointed head, short legs, a huge plume of a tail.'],
  ['porcupine', 'North_American_porcupine', 'a round, low body under its quills, a blunt face.'],
  ['opossum', 'Virginia_opossum', 'a white pointed face, black ears, a bare tail.'],
  ['bison', 'American_bison', 'a big shaggy hump in front, a small light rump.'],
  ['wombat', 'Common_wombat', 'a round, low block on very short legs, no neck to see.'],
  ['gorilla', 'Gorilla', 'long arms, a high crown, a sloping silver back.'],
  ['armadillo', 'Nine-banded_armadillo', 'a banded shell over short legs, a long thin snout.'],
  ['spidermonkey', 'Spider_monkey', 'very long thin limbs, a small head, a long curling tail.'],
  ['capybara', 'Capybara', 'a heavy barrel, short legs, a deep blunt snout.'],
  ['gigantopithecus', 'Gigantopithecus', 'known only from teeth and jaws; drawn as a giant orangutan.'],
  ['elephant', 'African_bush_elephant', 'legs like pillars, big ears, a dip in the back.'],
  ['muskox', 'Muskox', 'a humped shoulder, a skirt of long hair, short pale legs.'],
  ['hare', 'Arctic_hare', 'long hind legs folded under a round body, black ear tips.'],
  ['mammoth', 'Woolly_mammoth', 'a high domed head, a back that slopes down behind, long curved tusks.'],
  ['honeybadger', 'Honey_badger', 'long and low, a pale back over a black belly, small ears.'],
  ['sable', 'Sable_antelope', 'long legs, a stiff mane, long horns swept back.'],
  ['megatherium', 'Megatherium', 'enormous hips and tail, a back sloping up to them, a small narrow head, walks on the sides of its front feet.'],
].map(([id, page, real]) => [id, page, real, OWN[id] ?? 'only the neck and the legs, as on all 48.']);
