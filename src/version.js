// Which version is running here, and is there a newer one where it came from?
// The number lives in package.json; the time is when the code was last changed (the Mac's server) or
// published (a web host). Both send it with every file as "last-modified".
const page = () => new URL('./', location.href), local = h => ['localhost', '127.0.0.1'].includes(h);
const stamp = r => { const t = Date.parse(r.headers.get('last-modified') ?? ''); return Number.isNaN(t) ? 0 : t; };

export function label({ number, changed, host }) {
  const d = new Date(changed), two = n => String(n).padStart(2, '0');
  const when = changed ? `, ${d.getDate()}.${d.getMonth() + 1}. ${two(d.getHours())}:${two(d.getMinutes())}` : '';
  return `v${number} from ${local(host) ? 'Mac' : 'web'}${when}`;
}
// "force-cache": ask for the copy this page is running, not for the newest one
export async function running() {
  const [pkg, code] = await Promise.all(['package.json', 'src/main.js'].map(f => fetch(new URL(f, page()), { cache: 'force-cache' })));
  if (!pkg.ok) throw new Error('no package.json');
  const v = { number: (await pkg.json()).version, changed: stamp(code), host: location.hostname }; v.label = label(v); return v;
}
export async function newer(v) {
  try { const r = await fetch(new URL('src/main.js', page()), { method: 'HEAD', cache: 'no-store' }); return r.ok && v.changed > 0 && stamp(r) > v.changed; } catch { return false; } // no connection: play on
}
// Fetch every file anew, so the browser cannot mix old and new ones, then start over.
export async function update() {
  const files = performance.getEntriesByType('resource').map(e => e.name).filter(u => u.startsWith(page().href));
  await Promise.allSettled([page().href, new URL('package.json', page()).href, ...files].map(u => fetch(u, { cache: 'reload' })));
  location.reload();
}
