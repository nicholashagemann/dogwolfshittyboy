import { RULES } from '../rules/balance.ts';
import { perk } from '../rules/creature.ts';
import type { Fighter } from '../rules/fight.ts';
import { freshCharge } from '../rules/fight.ts';
import type { Run } from '../rules/game.ts';
import { PARTS } from '../rules/moves.ts';
import type { CardText } from './page.ts';
import { points } from './points.ts';

// What each choice after a win gives this animal: the amount on the card, and a sentence when you point at it.
type Winner = { readonly run: Run; readonly self: Fighter };
type Told = Pick<CardText, 'note' | 'hint'>;
const lick = ({ self }: Winner): Told => {
  const share = RULES.lick + perk(self.creature, 'lick');
  const healed = points(Math.min(1, self.hp + share));
  const more = healed - points(self.hp);
  const parts = PARTS.some((part) => self.parts[part] < 1) ? `each hurt part heals by ${Math.round(share * 100)}%` : '';
  if (more === 0) return parts === '' ? { note: 'nothing to heal', hint: 'you are not hurt' } : { note: `hurt parts +${Math.round(share * 100)}%`, hint: parts };
  return { note: `+${more} health`, hint: [`you will have ${healed} of 100 health`, parts].filter((words) => words !== '').join(', and ') };
};
const feast = ({ run, self }: Winner): Told => {
  const more = RULES.feast + perk(self.creature, 'feast');
  return { note: `+${more} DNA`, hint: `you will have ${run.dna + more} DNA to spend at home` };
};
const stalk = (): Told => {
  const usual = freshCharge().bite;
  const ready = Math.min(RULES.full, usual + RULES.stalk);
  return { note: `+${ready - usual} charge`, hint: `all your moves start the next fight with ${ready} charge instead of ${usual}` };
};
export const gainOf = { lick, feast, stalk } as const;
