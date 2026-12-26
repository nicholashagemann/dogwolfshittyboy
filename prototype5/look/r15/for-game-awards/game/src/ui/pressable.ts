import type { Button } from './buttons.ts';
import type { Page } from './page.ts';
import { toastSpot } from './toast.ts';
import type { Toasts } from './toast.ts';
import type { Widget } from './widgets.ts';

// Everything that can be pressed now, whatever lies on top last. Under a sheet of how to play the corners rest, and under an achievement close up so does the page itself.
const COVERED: ReadonlySet<Widget['kind']> = new Set(['sheet', 'award']);
type Around = { readonly toasts: Toasts; readonly corners: readonly Widget[] };
export const pressables = ({ widgets }: Pick<Page, 'widgets'>, { toasts, corners }: Around): Button[] => {
  const free = widgets.slice(widgets.findIndex(({ kind }) => kind === 'award') + 1);
  const around = widgets.some(({ kind }) => COVERED.has(kind)) ? [] : corners;
  return [...free, ...toastSpot(toasts), ...around].filter((widget) => 'press' in widget);
};
