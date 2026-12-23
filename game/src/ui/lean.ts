import { picking } from './page.ts';
import type { Choice } from './page.ts';
import type { Lean } from './widgets.ts';

// What a press changes about what you are about to choose.
export const lean = (what: Lean, choice: Choice, mixing: boolean): Choice => {
  switch (what.kind) {
    case 'aim': return { ...choice, aim: what.part };
    case 'focus': return { ...choice, focus: !choice.focus };
    case 'compare': return { ...choice, compare: !choice.compare };
    case 'brag': return { ...choice, bragging: what.page };
    case 'parent': return picking(choice, what.id, mixing);
    case 'build': return { ...choice, build: what.index };
    case 'leaf': return { ...choice, leaf: what.page };
    case 'desk': return { ...choice, desk: what.to, sheet: 0 };
    case 'sheet': return { ...choice, sheet: what.at };
  }
};
