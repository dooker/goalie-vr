// Tiny static server, no dependencies. Listens on this computer only.
import http from 'node:http';
import { readFile, readdir, stat } from 'node:fs/promises';
import { extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
const PORT = Number(process.env.PORT) || 8137; // npm run quest expects 8137
const root = fileURLToPath(new URL('.', import.meta.url));
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
// When the app last changed. Sent with every file, so the headset can show it and notice a newer one.
async function changed() {
  const files = ['index.html', 'package.json'];
  for (const d of ['src', 'assets', 'vendor']) for (const f of await readdir(join(root, d))) files.push(join(d, f));
  return new Date(Math.max(...await Promise.all(files.map(async f => (await stat(join(root, f))).mtimeMs)))).toUTCString();
}
http.createServer(async (req, res) => {
  try {
    const p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    const file = normalize(join(root, p === '/' ? 'index.html' : p));
    if (!file.startsWith(root) || file.slice(root.length).split(sep).some(s => s.startsWith('.'))) throw 0;
    const body = await readFile(file);
    res.writeHead(200, { 'content-type': types[extname(file)] || 'application/octet-stream', 'cache-control': 'no-store', 'last-modified': await changed() });
    res.end(req.method === 'HEAD' ? undefined : body);
  } catch { res.writeHead(404); res.end('Not found'); }
}).listen(PORT, '127.0.0.1', () => console.log(`I Gooli!: http://localhost:${PORT}`));
