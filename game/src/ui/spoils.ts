import { RULES } from '../rules/balance.ts';
import { perk } from '../rules/creature.ts';
import type { Fighter } from '../rules/fight.ts';
import { freshCharge } from '../rules/fight.ts';
import type { Run } from '../rules/game.ts';
import { PARTS } from '../rules/moves.ts';
import { healCost } from '../rules/shop.ts';
import { hurtParts } from '../rules/wounds.ts';
import type { CardText } from './page.ts';
import { points } from './points.ts';

// What each choice after a win gives this animal: the amount on the card, and a sentence when you point at it.
type Winner = { readonly run: Run; readonly self: Fighter };
type Told = Pick<CardText, 'note' | 'hint'>;
const listed = (all: readonly string[]): string => [all.slice(0, -1).join(', '), ...all.slice(-1)].filter((words) => words !== '').join(' and ');
// Rest gives the same share of full health and of every hurt part. A broken part gets nothing from it, and nothing heals past whole.
const rested = ({ self }: Winner, share: number): { readonly gains: readonly string[]; readonly hint: string } => {
  const healed = points(Math.min(1, self.hp + share));
  const more = healed - points(self.hp);
  const [parts, by] = [hurtParts(self), `${Math.round(share * 100)}%`];
  const hint = [more > 0 ? `you will have ${healed} of 100 health` : '', parts.length > 0 ? `your ${listed(parts)} ${parts.length > 1 || parts[0] === 'legs' ? 'heal' : 'heals'} by up to ${by}` : ''].filter((words) => words !== '').join('. ').replace('. your', '. Your');
  return { gains: [...(more > 0 ? [`+${more} health`] : []), ...(parts.length > 0 ? [`+${by} hurt parts`] : [])], hint };
};
const isBroken = ({ self }: Winner): boolean => PARTS.some((part) => self.parts[part] === 0);
const lick = (winner: Winner): Told => {
  const { gains, hint } = rested(winner, RULES.lick + perk(winner.self.creature, 'lick'));
  if (gains.length === 0) return { note: 'nothing to heal', hint: isBroken(winner) ? 'only mending at home helps a broken part' : 'you are not hurt' };
  return { note: gains.join('\n'), hint };
};
const feast = ({ run, self }: Winner): Told => {
  const more = RULES.feast + perk(self.creature, 'feast');
  return { note: `+${more} DNA`, hint: `you will have ${run.dna + more} DNA to spend at home` };
};
const stalk = (): Told => {
  const usual = freshCharge().bite;
  const ready = Math.min(RULES.full, usual + RULES.stalk);
  return { note: `+${ready - usual} charge`, hint: `all your moves start the next fight with ${ready - usual} more charge` };
};
export const priceOf = (cost: number, { dna }: Pick<Run, 'dna'>): string => `${dna < cost ? `${dna} of ` : ''}${cost} DNA`;
// The heal button at home: its price, and what it gives this animal now.
export const healing = (winner: Winner): Told & { readonly title: string } => {
  const { gains, hint } = rested(winner, RULES.heal.amount);
  const title = `heal: ${priceOf(healCost(winner.run), winner.run)}`;
  if (gains.length > 0) return { title, note: gains.join(', '), hint: `${hint}. The next heal costs ${healCost({ heals: winner.run.heals + 1 })} DNA` };
  return isBroken(winner) ? { title, note: 'broken parts need mending', hint: 'only mending helps a broken part' } : { title, note: 'you are not hurt', hint: '' };
};
export const gainOf = { lick, feast, stalk } as const;
