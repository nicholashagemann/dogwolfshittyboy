import { SECRET_IDS, secret } from './secrets.ts';
import type { SecretId } from './secrets.ts';
import { species } from './species.ts';
import { unique, UNIQUE_IDS } from './uniques.ts';
import type { UniqueId } from './uniques.ts';

// Things worth bragging about: one for each special mutation, one for each animal that takes a mutation too far, and three silly deeds.
type Achievement = { readonly title: string; readonly how: string };
const DEEDS = {
  chair: { title: "nature's chair", how: 'befriend a capybara' },
  resting: { title: 'tricked ya!', how: 'it was only resting' },
  poacher: { title: 'tusk, tusk', how: "break an elephant's jaw" },
} satisfies Record<string, Achievement>;

const BRAGS: Readonly<Record<SecretId, string>> = {
  dogwolf: 'dogwolfshittyboy', stink: 'whoever smelt it', blur: "that's no ordinary rabbit", undying: "I'm not dead yet", phantom: 'stripe show', zen: 'inner peas',
  fortress: 'emotionally unavailable', ghost: 'boo, with teeth', bone: 'bone appetit', eyes: '360 no scope', minotaur: 'a-maze-ing', reaper: 'death by sloth',
  evergreen: 'I got better', juggernaut: "'tis but a scratch", devil: 'speak of the devil', ego: 'main character energy', headbanger: 'never skip neck day',
  highhorse: 'why the long neck?', loudmouth: "you're not on mute", ninetails: 'believe it!', unbreakable: 'does not care', hogzilla: 'the whole hog',
  awakening: 'not a morning person', stampede: 'no brakes',
};

export type AchievementId = SecretId | UniqueId | keyof typeof DEEDS;
export const ACHIEVEMENT_IDS: readonly AchievementId[] = [...SECRET_IDS, ...UNIQUE_IDS, 'chair', 'resting', 'poacher'];

const isDeed = (id: AchievementId): id is keyof typeof DEEDS => id in DEEDS;
const isUnique = (id: AchievementId): id is UniqueId => UNIQUE_IDS.some((each) => each === id);
export const achievement = (id: AchievementId): Achievement => {
  if (isDeed(id)) return DEEDS[id];
  if (isUnique(id)) return { title: unique(id).title, how: `${unique(id).name}: ${unique(id).how}` };
  const { name, pair: [a, b] } = secret(id);
  return { title: BRAGS[id], how: `${name}: ${species(a).name} and ${species(b).name}` };
};
