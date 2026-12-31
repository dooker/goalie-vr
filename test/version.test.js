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
