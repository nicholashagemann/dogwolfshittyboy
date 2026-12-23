// Takes public/licences.txt apart for the credits. It is the one list of what the game uses from others.
type Credit = { readonly title: string; readonly words: string; readonly licence: string }; // licence: its full text, where it has to be there but few will read it
const FULL = /^(?:-{20,}|MIT License)$/m; // where such a text begins

export const creditsIn = (text: string): Credit[] => text.split(/^== /m).slice(1).map((section) => {
  const [title = '', rest = ''] = section.split(/ ==\n/);
  const start = rest.search(FULL);
  return { title, words: (start < 0 ? rest : rest.slice(0, start)).trim(), licence: start < 0 ? '' : rest.slice(start).trim() };
});
