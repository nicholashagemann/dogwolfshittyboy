// The browser's own storage. Some pages are not allowed any, and it can be full: then things are remembered until the page closes.
const memory = new Map<string, string>();

export const recall = (key: string): string | null => {
  try {
    return memory.get(key) ?? localStorage.getItem(key);
  } catch {
    return null;
  }
};
export const remember = (key: string, value: string): void => {
  try {
    localStorage.setItem(key, value);
    memory.delete(key);
  } catch {
    memory.set(key, value);
  }
};
