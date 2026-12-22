// The comment box. Every function here is copied into the page under its own name, so they may use each other, and nothing else from outside.
// Comments live in the page's database, one document each, so a new version of the page never loses one. What is stored is only ever text, never markup.
type Fields = Readonly<Record<string, unknown>>;
type Snap = { readonly id: string; readonly data: () => Fields | undefined };
type Found = { readonly docs: readonly Snap[]; readonly metadata: { readonly fromCache: boolean } };
type Doc = { readonly set: (fields: Fields) => Promise<void> };
type Newest = { readonly onSnapshot: (next: (found: Found) => void, error: (why: unknown) => void) => () => void };
type Store = { readonly collection: (path: string) => { readonly doc: () => Doc; readonly orderBy: (field: string, way: 'desc') => { readonly limit: (most: number) => Newest } } };
declare global { interface Window { readonly claude?: { readonly use: (name: 'db') => Promise<Store | null> } } }

export const tell = (id: string, words: string): void => { const place = document.getElementById(id); if (place !== null) place.textContent = words; };

// ---------- what a comment is about ----------
// A row goes by the name of its part and its own: "Special crosses: Fortress".
export const headingOf = (goal: Element): string => {
  const part = goal.closest('details.block')?.querySelector('h2')?.textContent ?? '';
  if (!goal.matches('tbody')) return part;
  const name = goal.querySelector('th .name') ?? goal.querySelector('th');
  return `${part}: ${name?.firstChild?.textContent?.trim() ?? goal.id}`;
};
export const pointAt = (form: HTMLFormElement, goal: Element | null | undefined): void => {
  if (goal === null || goal === undefined || goal.id === form.dataset['part']) return;
  Object.assign(form.dataset, { part: goal.id, heading: headingOf(goal) });
  tell('note-about', `About: ${headingOf(goal)}`);
};
// What you pressed last, while it is on the screen, or else the part you have scrolled to. Once you are writing, scrolling no longer changes it.
export const inView = (goal: Element | null): boolean => { const box = goal?.getBoundingClientRect(); return box !== undefined && box.bottom > 0 && box.top < innerHeight; };
export const watching = (form: HTMLFormElement, box: HTMLTextAreaElement): void => {
  const blocks = [...document.querySelectorAll('details.block')];
  let pressed: Element | null = null;
  const passing = (): void => {
    if (box.value.trim() === '' && !inView(pressed)) pointAt(form, blocks.findLast((block) => block.getBoundingClientRect().top < innerHeight * 0.4) ?? blocks[0]);
  };
  document.querySelector('main')?.addEventListener('click', ({ target }) => {
    if (!(target instanceof Element)) return;
    pressed = target.closest('tbody[id]') ?? target.closest('details.block');
    pointAt(form, pressed);
  });
  addEventListener('scroll', passing, { passive: true });
  passing();
};

// ---------- the list ----------
export const wordsIn = (fields: Fields, name: string): string => { const value = fields[name]; return typeof value === 'string' ? value : ''; };
export const blankNote = (): HTMLLIElement => {
  const item = document.createElement('li');
  for (const [tag, name] of [['p', 'said'], ['p', 'reply'], ['a', 'where'], ['small', 'when'], ['span', 'pill']] as const) item.append(Object.assign(document.createElement(tag), { className: name }));
  return item;
};
export const fillNote = (item: Element, fields: Fields): void => {
  const put = (name: string, words: string): void => { const place = item.querySelector(`.${name}`); if (place !== null) Object.assign(place, { textContent: words, hidden: words === '' }); };
  const [part, reply, at] = [wordsIn(fields, 'part'), wordsIn(fields, 'reply'), new Date(wordsIn(fields, 'at'))];
  const state = ['seen', 'done'].find((each) => each === fields['state']) ?? 'new';
  put('said', wordsIn(fields, 'text'));
  put('reply', reply === '' ? '' : `Reply: ${reply}`);
  put('where', wordsIn(fields, 'heading'));
  put('when', Number.isNaN(at.getTime()) ? '' : at.toLocaleString(undefined, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }));
  put('pill', state);
  item.querySelector('.pill')?.setAttribute('class', `pill ${state === 'done' ? 'good' : 'quiet'}`);
  const link = item.querySelector('.where');
  if (/^[\w-]+$/.test(part) && document.getElementById(part) !== null) link?.setAttribute('href', `#${part}`);
  else link?.removeAttribute('href'); // that part is no longer on the page
};
export const countOf = (many: number): string => (many === 0 ? 'No comments yet' : `${many} comment${many === 1 ? '' : 's'}`);
// Newest first. Only what changed is touched.
export const listing = (list: HTMLElement): (found: Found) => void => {
  const known = new Map<string, { readonly item: HTMLLIElement; snap: Snap | null }>();
  return ({ docs }) => {
    for (const [i, snap] of docs.entries()) {
      const row = known.get(snap.id) ?? { item: blankNote(), snap: null };
      if (row.snap !== snap) fillNote(row.item, snap.data() ?? {});
      row.snap = snap;
      known.set(snap.id, row);
      if (list.children[i] !== row.item) list.insertBefore(row.item, list.children[i] ?? null);
    }
    for (const [id, { item }] of known) if (!docs.some((snap) => snap.id === id)) { item.remove(); known.delete(id); }
    tell('note-count', countOf(docs.length));
  };
};
export const following = (store: Store, list: HTMLElement): void => {
  const show = listing(list);
  const late = setTimeout(() => { tell('note-news', 'Your comments can’t be reached yet. Still trying.'); }, 10_000);
  store.collection('comments').orderBy('at', 'desc').limit(200).onSnapshot((found) => {
    show(found);
    if (found.metadata.fromCache) return;
    clearTimeout(late);
    tell('note-news', '');
  }, () => {
    clearTimeout(late);
    tell('note-news', 'The list has stopped updating. Open the page again to see new replies.');
  });
};

// ---------- saving ----------
export const codeOf = (why: unknown): string => (typeof why === 'object' && why !== null && 'code' in why ? String(why.code) : '');
// Null when it is saved, else why not. A hiccup is tried once more, under the same id, so it can never be there twice.
export const saveNote = async (doc: Doc, fields: Fields, again = true): Promise<string | null> => {
  try {
    await doc.set(fields);
    return null;
  } catch (why) {
    if (codeOf(why) !== 'unavailable' || !again) return codeOf(why) === 'quota_exceeded' ? 'the page’s storage is full' : 'the page could not reach its storage';
    await new Promise((go) => { setTimeout(go, 400 + Math.random() * 600); });
    return saveNote(doc, fields, false);
  }
};
export const saving = (store: Store, form: HTMLFormElement, box: HTMLTextAreaElement): void => {
  let doc: Doc | null = null; // kept after a failure: the next try is still the same comment
  const save = async (): Promise<void> => {
    const text = box.value.trim();
    if (text === '' || box.readOnly) return;
    box.readOnly = true;
    tell('note-status', 'Saving…');
    doc ??= store.collection('comments').doc();
    const { part = '', heading = '', rules = '' } = form.dataset;
    const wrong = await saveNote(doc, { text, at: new Date().toISOString(), part, heading, rules, state: 'new' });
    box.readOnly = false;
    tell('note-status', wrong === null ? 'Saved' : `Not saved: ${wrong}. Your text is still here; press Enter to try again.`);
    if (wrong !== null) return;
    doc = null;
    box.value = '';
  };
  form.addEventListener('submit', (event) => { event.preventDefault(); void save(); });
};
export const noting = async (): Promise<void> => {
  const [form, box, list] = [document.querySelector<HTMLFormElement>('#note-form'), document.querySelector<HTMLTextAreaElement>('#note-text'), document.querySelector<HTMLElement>('#note-list')];
  if (form === null || box === null || list === null) return;
  watching(form, box);
  box.addEventListener('keydown', (event) => {
    if (event.key !== 'Enter' || event.shiftKey || event.isComposing) return;
    event.preventDefault();
    form.requestSubmit();
  });
  const store = await window.claude?.use('db') ?? null;
  tell('note-status', store === null ? 'Comments can’t be saved in this view.' : 'Enter saves, Shift+Enter makes a new line');
  if (store === null) return;
  for (const field of form.querySelectorAll<HTMLTextAreaElement | HTMLButtonElement>('textarea, button')) field.disabled = false;
  saving(store, form, box);
  following(store, list);
};
