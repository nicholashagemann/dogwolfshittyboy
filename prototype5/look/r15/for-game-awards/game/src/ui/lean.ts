import { crossIn } from './cross.ts';
import { picking } from './page.ts';
import type { Choice } from './page.ts';
import type { Lean } from './widgets.ts';

// What a press changes about what you are about to choose.
type InLab = Extract<Lean, { kind: 'parent' | 'pod' | 'alone' | 'give' | 'gift' | 'unite' | 'herd' | 'leaf' }>;
const LAB_KINDS: readonly string[] = ['parent', 'pod', 'alone', 'give', 'gift', 'unite', 'herd', 'leaf'] satisfies readonly InLab['kind'][];
const isInLab = (what: Lean): what is InLab => LAB_KINDS.includes(what.kind);
// The ability it has already changes nothing.
const passing = (choice: Choice, side: Choice['ability']): Choice => ({ ...choice, ability: side, made: choice.made && crossIn(choice).gift === side });
const inLab = (what: InLab, choice: Choice): Choice => {
  switch (what.kind) {
    case 'parent': return { ...picking(choice, what.id), pod: null };
    case 'pod': return { ...choice, pod: what.side, herd: 'all', leaf: null };
    case 'alone': return { ...choice, parents: [choice.parents[0], choice.parents[0]], pod: null, made: false };
    case 'give': return choice.mix[what.part] === what.side ? choice : { ...choice, mix: { ...choice.mix, [what.part]: what.side }, made: false };
    case 'gift': return passing(choice, what.side);
    case 'unite': return { ...choice, made: true };
    case 'herd': return { ...choice, herd: what.from, leaf: 0 };
    case 'leaf': return { ...choice, leaf: what.page };
  }
};
export const lean = (what: Lean, choice: Choice): Choice => {
  if (isInLab(what)) return inLab(what, choice);
  switch (what.kind) {
    case 'lab': return { ...choice, lab: what.open, pod: null, made: false, leaf: null };
    case 'aim': return { ...choice, aim: what.part };
    case 'focus': return { ...choice, focus: !choice.focus };
    case 'compare': return { ...choice, compare: !choice.compare };
    case 'brag': return { ...choice, bragging: what.page, award: null };
    case 'award': return { ...choice, award: what.id };
    case 'desk': return { ...choice, desk: what.to, sheet: 0 };
    case 'sheet': return { ...choice, sheet: what.at };
  }
};
