// Which version is running here, and is there a newer one where it came from?
// The number lives in package.json; the time is when the code was last changed (the Mac's server) or
// published (a web host). Both send it with every file as "last-modified".
const page = () => new URL('./', location.href), local = h => ['localhost', '127.0.0.1'].includes(h);
const stamp = r => { const t = Date.parse(r.headers.get('last-modified') ?? ''); return Number.isNaN(t) ? 0 : t; };

const two = n => String(n).padStart(2, '0'), clock = d => `${two(d.getHours())}:${two(d.getMinutes())}`;
export function label({ number, changed, host }) {
  const d = new Date(changed), when = changed ? `, ${d.getDate()}.${d.getMonth() + 1}. ${clock(d)}` : '';
  return `v${number} from ${local(host) ? 'Mac' : 'web'}${when}`;
}
// "force-cache": ask for the copy this page is running, not for the newest one
export async function running() {
  let [pkg, code] = await Promise.all(['package.json', 'src/main.js'].map(f => fetch(new URL(f, page()), { cache: 'force-cache' })));
  if (stamp(pkg) < stamp(code)) pkg = await fetch(new URL('package.json', page()), { cache: 'reload' }).catch(() => pkg); // the browser renews the code by itself, but not this file: it would name a version from long ago
  if (!pkg.ok) throw new Error('no package.json');
  const v = { number: (await pkg.json()).version, changed: stamp(code), host: location.hostname }; v.label = label(v); return v;
}
// What the update button calls the version it gets. The same number can change while it is being made: then the time tells.
export const offer = (mine, next) => `v${next.number}${next.number === mine.number ? ` of ${clock(new Date(next.changed))}` : ''}`;
// The newer version, { number, changed }, or null.
export async function newer(v) {
  try { const r = await fetch(new URL('src/main.js', page()), { method: 'HEAD', cache: 'no-store' }); if (!r.ok || !(v.changed > 0) || stamp(r) <= v.changed) return null;
    const pkg = await fetch(new URL('package.json', page()), { cache: 'no-store' }); return pkg.ok ? { number: (await pkg.json()).version, changed: stamp(r) } : null;
  } catch { return null; } // no connection: play on
}
// The files of the game this page has loaded.
const loaded = () => [...new Set(performance.getEntriesByType('resource').map(e => e.name.split(/[?#]/)[0]).filter(u => u.startsWith(page().href)))];
// Right after a new version is published the web host may still hand out some old files, and one old file among new ones breaks the game in odd places (0.31.0: two menu pages did not open).
// All files of one version carry almost the same time: the web host writes them within a few seconds (SAME; 0.33.0 had two seconds between them, and an update that asked for the very same second never came). Two versions are always further apart. So: fetch, compare, and fetch those that are behind once more, until they all belong together. true: they do.
const SAME = 15000;
export async function gather(files, { want = 0, tries = 20, pause = 1500 } = {}) {
  const at = new Map(files.map(f => [f, -1])); for (let n = 0; n < tries; n++) {
    if (n) await new Promise(r => setTimeout(r, pause)); const old = files.filter(f => at.get(f) < want - SAME || at.get(f) < 0);
    await Promise.all(old.map(async f => { try { const r = await fetch(f, { cache: 'reload' }); await r.arrayBuffer(); at.set(f, r.ok ? stamp(r) : r.status === 404 ? Infinity : -1); } catch { /* once more */ } })); // 404: the new version has no such file
    want = Math.max(want, ...[...at.values()].filter(Number.isFinite)); if ([...at.values()].every(t => t >= 0 && t >= want - SAME)) return true;
  } return false;
}
// Get the newer version, then start over. false: the host does not have all of it yet, and nothing happens.
export async function update(o) {
  const r = await fetch(new URL('src/main.js', page()), { method: 'HEAD', cache: 'no-store' }).catch(() => null);
  if (!r?.ok || !await gather([...new Set([page().href, location.href.split('#')[0], new URL('package.json', page()).href, ...loaded()])], { want: stamp(r), ...o })) return false; location.reload(); return true;
}
// Does this page run files of two versions? Then get the ones that are behind. true: they are different now, so the page has to start over.
export async function repair(o) {
  if (local(location.hostname)) return false; const code = loaded().filter(f => /\/src\/[^/]+\.js$/.test(f)), copy = f => fetch(f, { cache: 'force-cache' }).then(async r => ({ f, at: stamp(r), text: await r.text() }));
  try { const all = await Promise.all(code.map(copy)), want = Math.max(...all.map(c => c.at)), old = all.filter(c => c.at < want - SAME); if (!old.length || !await gather(old.map(c => c.f), { want, ...o })) return false; const now = await Promise.all(old.map(c => copy(c.f))); return now.some((c, i) => c.text !== old[i].text); } catch { return false; } // no connection: play on
}
