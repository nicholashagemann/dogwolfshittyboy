// What is open and how it is set, so a reload brings all of it back.
const KEY = 'dogwolf-book-2';
const read = () => { try { const v = JSON.parse(localStorage.getItem(KEY)); return v && typeof v === 'object' ? v : {}; } catch { return {}; } };
export const kept = read();
export const keep = change => { Object.assign(kept, change); try { localStorage.setItem(KEY, JSON.stringify(kept)); } catch { /* it still works until the page is closed */ } };
