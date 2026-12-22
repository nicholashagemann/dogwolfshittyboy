// What runs inside the page. Each of these is copied into it as it stands, so it may use nothing from outside itself.
export const sorting = (): void => {
  for (const table of document.querySelectorAll<HTMLTableElement>('table.sorts')) {
    const headings = [...table.querySelectorAll<HTMLTableCellElement>('thead th')];
    // Numbers start with the highest, words with A; a second press turns it round.
    const turn = (heading: HTMLTableCellElement): boolean => {
      const was = heading.getAttribute('aria-sort');
      const falls = was === null ? heading.classList.contains('number') : was === 'ascending';
      for (const other of headings) other.removeAttribute('aria-sort');
      heading.setAttribute('aria-sort', falls ? 'descending' : 'ascending');
      return falls;
    };
    const order = (heading: HTMLTableCellElement, falls: boolean): void => {
      const value = (row: HTMLTableRowElement): string => row.cells[heading.cellIndex]?.dataset['by'] ?? '';
      const rows = [...table.querySelectorAll<HTMLTableRowElement>('tbody tr')].toSorted((a, b) => value(a).localeCompare(value(b)));
      if (heading.classList.contains('number')) rows.sort((a, b) => Math.sign(Number(value(a)) - Number(value(b))));
      table.tBodies[0]?.append(...(falls ? rows.toReversed() : rows));
    };
    for (const heading of headings) heading.firstElementChild?.addEventListener('click', () => { order(heading, turn(heading)); });
  }
};

export const choosing = (): void => {
  const chips = [...document.querySelectorAll<HTMLButtonElement>('[data-show]')];
  const show = (chosen: HTMLButtonElement): void => {
    const kind = chosen.dataset['show'];
    for (const chip of chips) chip.setAttribute('aria-pressed', String(chip === chosen));
    for (const row of document.querySelectorAll<HTMLTableRowElement>('#animals tbody tr')) row.hidden = kind !== 'All' && row.dataset['kind'] !== kind;
  };
  for (const chip of chips) chip.addEventListener('click', () => { show(chip); });
};
