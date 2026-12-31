// Where the copies of your progress lie (vault.js): the browser's own database. It has far more room than the place the game reads from, and nothing there is ever written over.
const NAME = 'goalie-copies', BOX = 'copies'; let db = null;
const open = () => (db ??= new Promise((ok, no) => { const r = indexedDB.open(NAME, 1); r.onupgradeneeded = () => r.result.createObjectStore(BOX, { keyPath: 'at' }); r.onsuccess = () => ok(r.result); r.onerror = r.onblocked = () => { db = null; no(r.error ?? new Error('blocked')); }; }));
const run = async (mode, f) => { const d = await open(); return new Promise((ok, no) => { const t = d.transaction(BOX, mode), r = f(t.objectStore(BOX)); t.oncomplete = () => ok(r?.result); t.onerror = t.onabort = () => no(t.error); }); };
export const all = async () => (await run('readonly', s => s.getAll())).sort((a, b) => b.at - a.at);
export const put = copy => run('readwrite', s => s.put(copy));
export const drop = copies => run('readwrite', s => { for (const c of copies) s.delete(c.at); });
