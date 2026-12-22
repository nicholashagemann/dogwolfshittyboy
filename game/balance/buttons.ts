// What runs inside the page. Each of these is copied into it as it stands, so it may use nothing from outside itself.
export const sorting = (): void => {
  for (const table of document.querySelectorAll<HTMLTableElement>('table.sorts')) {
    const headings = [...table.querySelectorAll<HTMLTableCellElement>('thead th')];
    const asMade = [...table.tBodies]; // with the small headings between the groups
    const rows = asMade.filter((body) => !body.classList.contains('group'));
    // Numbers start with the highest, words with A. A second press turns it round, a third puts everything back.
    const turn = (heading: HTMLTableCellElement): string | null => {
      const first = heading.classList.contains('number') ? 'descending' : 'ascending';
      const was = heading.getAttribute('aria-sort');
      const second = first === 'ascending' ? 'descending' : 'ascending';
      for (const other of headings) other.removeAttribute('aria-sort');
      if (was === second) return null;
      heading.setAttribute('aria-sort', was === null ? first : second);
      return was === null ? first : second;
    };
    const order = (heading: HTMLTableCellElement, way: string | null): void => {
      table.classList.toggle('sorted', way !== null);
      if (way === null) { table.append(...asMade); return; }
      const value = (body: HTMLTableSectionElement): string => body.rows[0]?.cells[heading.cellIndex]?.dataset['by'] ?? '';
      const sorted = rows.toSorted((a, b) => value(a).localeCompare(value(b)));
      if (heading.classList.contains('number')) sorted.sort((a, b) => Math.sign(Number(value(a)) - Number(value(b))));
      table.append(...(way === 'descending' ? sorted.toReversed() : sorted));
    };
    for (const heading of headings) heading.firstElementChild?.addEventListener('click', () => { order(heading, turn(heading)); });
  }
};

export const choosing = (): void => {
  const chips = [...document.querySelectorAll<HTMLButtonElement>('[data-show]')];
  const bodies = [...document.querySelectorAll<HTMLTableSectionElement>('#animals tbody')];
  const show = (chosen: HTMLButtonElement): void => {
    const kind = chosen.dataset['show'];
    for (const chip of chips) chip.setAttribute('aria-pressed', String(chip === chosen));
    let group: HTMLTableSectionElement | null = null; // its heading stays while anything under it does
    for (const body of bodies) {
      const isGroup = body.classList.contains('group');
      body.hidden = isGroup || (kind !== 'All' && body.dataset['kind'] !== kind);
      if (isGroup) group = body;
      else if (!body.hidden && group !== null) group.hidden = false;
    }
  };
  for (const chip of chips) chip.addEventListener('click', () => { show(chip); });
};

// A press on a name shows the rest of what there is to say about it.
export const unfolding = (): void => {
  for (const name of document.querySelectorAll('button.name')) {
    name.addEventListener('click', () => {
      const open = name.getAttribute('aria-expanded') !== 'true';
      name.setAttribute('aria-expanded', String(open));
      name.closest('tbody')?.querySelector('.more')?.toggleAttribute('hidden', !open);
    });
  }
  for (const every of document.querySelectorAll('button.every')) {
    every.addEventListener('click', () => {
      const open = every.getAttribute('aria-pressed') !== 'true';
      every.setAttribute('aria-pressed', String(open));
      every.textContent = open ? 'Hide all details' : 'Show all details';
      for (const name of every.parentElement?.querySelectorAll<HTMLButtonElement>(`button.name[aria-expanded=${String(!open)}]`) ?? []) name.click();
    });
  }
};

// The parts that fold. What you opened or closed is remembered, as "+wins -animals".
export const folding = (): void => {
  const KEY = 'game-balance-open';
  const blocks = [...document.querySelectorAll<HTMLDetailsElement>('details.block')];
  const known = new Map<string, boolean>();
  try {
    for (const each of (localStorage.getItem(KEY) ?? '').split(' ')) known.set(each.slice(1), each.startsWith('+'));
  } catch { /* no storage here: every visit starts the same */ }
  const keep = (block: HTMLDetailsElement, open: boolean): void => {
    known.set(block.id, open);
    try { localStorage.setItem(KEY, [...known].filter(([id]) => id !== '').map(([id, isOpen]) => `${isOpen ? '+' : '-'}${id}`).join(' ')); } catch { /* the same */ }
  };
  for (const block of blocks) {
    block.open = known.get(block.id) ?? block.open;
    block.querySelector('summary')?.addEventListener('click', () => { keep(block, !block.open); });
  }
  for (const button of document.querySelectorAll<HTMLButtonElement>('[data-fold]')) {
    button.addEventListener('click', () => { for (const block of blocks) { block.open = button.dataset['fold'] === 'open'; keep(block, block.open); } });
  }
};

// A link opens whatever it points into.
export const following = (): void => {
  const goal = document.querySelector(`[id="${CSS.escape(location.hash.slice(1))}"]`);
  const block = goal?.closest<HTMLDetailsElement>('details.block');
  if (goal === null || block === null || block === undefined) return;
  block.open = true;
  if (goal !== block) goal.querySelector<HTMLButtonElement>('button.name[aria-expanded=false]')?.click();
  goal.scrollIntoView();
};
