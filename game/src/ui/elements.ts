// The parts of index.html that the game draws on and types in.
const find = <Kind extends HTMLElement>(kind: new () => Kind, id: string): Kind => {
  const found = document.querySelector(id);
  if (found instanceof kind) return found;
  throw new Error(`the page is missing ${id}`);
};
export const stage = find(HTMLDivElement, '#stage');
export const canvas = find(HTMLCanvasElement, '#game');
export const world = find(HTMLCanvasElement, '#scene');
export const turn = find(HTMLCanvasElement, '#turn');
export const form = find(HTMLFormElement, '#who');
export const input = find(HTMLInputElement, '#who input');
