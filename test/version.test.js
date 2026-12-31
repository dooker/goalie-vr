import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { label, offer } from '../src/version.js';

test('the version says what, from where and when', () => {
  const changed = new Date(2026, 11, 29, 9, 5).getTime();
  assert.equal(label({ number: '0.2.0', changed, host: 'localhost' }), 'v0.2.0 from Mac, 29.12. 09:05');
  assert.equal(label({ number: '0.2.0', changed, host: 'example.github.io' }), 'v0.2.0 from web, 29.12. 09:05');
  assert.equal(label({ number: '0.2.0', changed: 0, host: 'example.com' }), 'v0.2.0 from web');
});
test('the update button names the version it gets', () => {
  const changed = new Date(2026, 11, 29, 16, 5).getTime();
  assert.equal(offer({ number: '0.5.0' }, { number: '0.6.0', changed }), 'v0.6.0'); assert.equal(offer({ number: '0.6.0' }, { number: '0.6.0', changed }), 'v0.6.0 of 16:05');
});
test('the changelog has an entry for this version', () => {
  const { version } = JSON.parse(fs.readFileSync(new URL('../package.json', import.meta.url)));
  assert.ok(fs.readFileSync(new URL('../CHANGELOG.md', import.meta.url), 'utf8').split('\n').some(l => l.startsWith(`## ${version} `) || l.startsWith(`## ${version},`)), `no "## ${version}" in CHANGELOG.md`);
});
test('the app icon opens an address that starts VR by itself, and its pictures exist', () => {
  const read = f => fs.readFileSync(new URL('../' + f, import.meta.url)), m = JSON.parse(read('manifest.webmanifest'));
  assert.ok(new URL(m.start_url, 'https://x/y/').searchParams.has('app')); assert.match(read('src/main.js').toString(), /has\('app'\)/);
  for (const i of m.icons) assert.equal(read(i.src).readUInt32BE(16), +i.sizes.split('x')[0], i.src);
});
test('an old package.json in the browser does not name the version when the code is newer', async () => {
  const { running } = await import('../src/version.js'), was = [globalThis.location, globalThis.fetch], OLD = 'Wed, 30 Dec 2026 12:30:00 GMT', NEW = 'Thu, 31 Dec 2026 09:18:36 GMT', asked = [];
  const file = (version, at) => ({ ok: true, headers: { get: () => at }, json: async () => ({ version }) });
  try {
    globalThis.location = { href: 'https://example.test/game/', hostname: 'example.test' }; let offline = false, stored = OLD;
    globalThis.fetch = async (u, { cache }) => { asked.push(cache); if (!String(u).endsWith('json')) return file('', NEW); if (cache === 'reload') { if (offline) throw new Error('offline'); return file('0.23.0', NEW); } return file(stored === OLD ? '0.15.0' : '0.23.0', stored); };
    assert.equal((await running()).number, '0.23.0'); offline = true; assert.equal((await running()).number, '0.15.0', 'no connection: still an answer'); stored = NEW; asked.length = 0; assert.equal((await running()).number, '0.23.0'); assert.ok(!asked.includes('reload'), 'nothing is fetched again when they belong together');
  } finally { [globalThis.location, globalThis.fetch] = was; }
});
// A web host that has a new version, but hands out the old copy of some files for the first `late` times.
async function onWeb(cached, late, f, apart = {}) { // apart: files the host wrote a little earlier than the rest
  const EARLY = 'Thu, 31 Dec 2026 18:33:13 GMT';
  const was = ['location', 'fetch', 'performance'].map(k => [k, Object.getOwnPropertyDescriptor(globalThis, k)]), OLD = 'Thu, 31 Dec 2026 17:47:54 GMT', NEW = 'Thu, 31 Dec 2026 18:33:15 GMT', AT = 'https://example.test/game/', disk = new Map(cached.map(([n, v]) => [AT + n, v])), seen = { reloads: 0, asked: [] };
  const put = (k, value) => Object.defineProperty(globalThis, k, { value, configurable: true, writable: true }), answer = (v, u = '') => ({ ok: true, status: 200, headers: { get: () => (v === 'old' ? OLD : apart[u.slice(AT.length)] ? EARLY : NEW) }, text: async () => v, arrayBuffer: async () => null });
  put('location', { href: AT + '?app', hostname: 'example.test', reload: () => { seen.reloads++; } }); put('performance', { getEntriesByType: () => [...disk.keys()].map(name => ({ name })) });
  put('fetch', async (u, { cache, method }) => { u = String(u); if (method === 'HEAD') return answer('new', u); if (cache === 'force-cache') return answer(disk.get(u), u); seen.asked.push(u.slice(AT.length)); const v = (late[u.slice(AT.length)] ?? 0) > 0 ? 'old' : 'new'; if (v === 'old') late[u.slice(AT.length)]--; if (disk.has(u)) disk.set(u, v); return answer(v, u); });
  try { await f(await import('../src/version.js'), seen, disk); } finally { for (const [k, d] of was) if (d) Object.defineProperty(globalThis, k, d); else delete globalThis[k]; }
}
test('an update waits until every file belongs to the new version', async () => {
  const all = [['src/main.js', 'old'], ['src/board.js', 'old'], ['src/tasks.js', 'old'], ['assets/logo.webp', 'old']];
  await onWeb(all, { 'src/board.js': 3, 'src/tasks.js': 1 }, async (V, seen, disk) => { assert.equal(await V.update({ pause: 1 }), true); assert.equal(seen.reloads, 1); assert.deepEqual([...disk.values()], ['new', 'new', 'new', 'new']); assert.equal(seen.asked.filter(f => f === 'assets/logo.webp').length, 1, 'what is right is not fetched again'); });
  await onWeb(all, { 'src/board.js': 99 }, async (V, seen) => { assert.equal(await V.update({ pause: 1, tries: 4 }), false); assert.equal(seen.reloads, 0, 'half a version is never started'); });
});
test('a page made of two versions mends itself, and a whole one is left alone', async () => {
  await onWeb([['src/main.js', 'new'], ['src/board.js', 'old'], ['assets/logo.webp', 'old']], { 'src/board.js': 2 }, async (V, seen, disk) => { assert.equal(await V.repair({ pause: 1 }), true); assert.equal(disk.get('https://example.test/game/src/board.js'), 'new'); assert.equal(await V.repair({ pause: 1 }), false); });
  await onWeb([['src/main.js', 'new'], ['src/board.js', 'new']], {}, async (V, seen) => { assert.equal(await V.repair(), false); assert.equal(seen.asked.length, 0); });
});
test('files of one version may be a few seconds apart', async () => {
  const apart = { 'src/main.js': 1, 'src/board.js': 1 }, all = v => ['src/main.js', 'src/board.js', 'src/tasks.js', 'assets/logo.webp'].map(f => [f, v]);
  await onWeb(all('old'), { 'src/tasks.js': 2 }, async (V, seen, disk) => { assert.equal(await V.update({ pause: 1, tries: 5 }), true); assert.equal(seen.reloads, 1); assert.deepEqual([...disk.values()], ['new', 'new', 'new', 'new']); }, apart);
  await onWeb(all('new'), {}, async (V, seen) => { assert.equal(await V.repair({ pause: 1, tries: 2 }), false); assert.equal(seen.asked.length, 0, 'it is whole'); }, apart);
});
