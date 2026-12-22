// The notes: one document per box in the page's database, with a copy on this device until it is saved.
const KEY = 'dogwolf-notes', notes = new Map(), waiting = new Set(), listeners = [];
let db = null, ready = false, sending = false, timer = 0;
const status = document.getElementById('saved');
const say = text => { if (status.textContent !== text) status.textContent = text; };
const drafts = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(Object.fromEntries([...waiting].map(id => [id, notes.get(id)])))); } catch { /* the database still gets it */ } };
const tell = () => { for (const f of listeners) f(); };
export const onNotes = f => listeners.push(f);
export const has = prefix => [...notes].some(([id, { text }]) => text.trim() && (id === prefix || id.startsWith(`${prefix}--`)));

const send = async () => {
  if (!ready || sending || !waiting.size) return;
  if (!db) { say('Kept on this device only. Use “Copy all notes” to send them.'); return; }
  sending = true; say('Saving…');
  for (const id of [...waiting]) {
    const note = notes.get(id);
    try { await db.doc(`feedback/${id}`).set(note); if (notes.get(id) === note) waiting.delete(id); } catch { sending = false; keep(); say('Not saved yet. Trying again soon.'); timer = setTimeout(send, 8000); return; }
  }
  sending = false; keep();
  if (waiting.size) send(); else say('Saved. Claude can read your notes.');
};
const write = (id, about, text) => { notes.set(id, { text, about, at: new Date().toISOString() }); waiting.add(id); keep(); tell(); clearTimeout(timer); timer = setTimeout(send, 700); };

// A labelled text box that saves as you type.
export const box = (id, about, label, placeholder = '') => {
  const wrap = document.createElement('label'), name = document.createElement('span'), area = document.createElement('textarea');
  wrap.className = 'note'; name.textContent = label; area.id = `note-${id}`; area.placeholder = placeholder; area.dataset.note = id; area.value = notes.get(id)?.text ?? '';
  area.addEventListener('input', () => write(id, about, area.value)); area.addEventListener('blur', send);
  wrap.append(name, area); return wrap;
};
const refill = () => { for (const area of document.querySelectorAll('[data-note]')) if (area !== document.activeElement && !waiting.has(area.dataset.note)) { const text = notes.get(area.dataset.note)?.text ?? ''; if (area.value !== text) area.value = text; } };
document.getElementById('copy').addEventListener('click', async ({ target }) => {
  const all = [...notes.values()].filter(({ text }) => text.trim()).map(({ about, text }) => `${about}: ${text.trim()}`).join('\n\n');
  if (!all) { say('No notes yet.'); return; }
  try { await navigator.clipboard.writeText(all); target.textContent = 'Copied'; } catch { say('This browser blocked copying.'); }
  setTimeout(() => { target.textContent = 'Copy all notes'; }, 1500);
});

for (const [id, note] of Object.entries(drafts())) { notes.set(id, note); waiting.add(id); }
const opened = text => { if (ready) return; ready = true; say(text); send(); };
setTimeout(() => opened('Write anything, anywhere. Notes save by themselves.'), 10000);
(async () => {
  try { db = (await window.claude?.use?.('db')) ?? null; } catch { db = null; }
  if (!db) { opened('Notes stay on this device here. “Copy all notes” gets them out.'); return; }
  db.collection('feedback').limit(1000).onSnapshot(snap => {
    for (const each of snap.docs) if (!waiting.has(each.id)) { const { text, about, at } = each.data(); notes.set(each.id, { text: String(text ?? ''), about: String(about ?? ''), at }); }
    refill(); tell(); opened('Notes save by themselves. Claude can read them.');
  }, () => opened('Could not open your saved notes. New ones are kept on this device.'));
})();
