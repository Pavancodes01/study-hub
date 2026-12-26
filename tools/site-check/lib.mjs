// Shared by the checks: a static server, the list of pages, and a small pool of browser tabs.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url'; import os from 'node:os';
export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
// Playwright is not a dependency of the site. Use PLAYWRIGHT=<folder>, or the copy that npx keeps.
export function playwright() {
  const req = createRequire(import.meta.url), npx = path.join(os.homedir(), '.npm/_npx'), tries = [process.env.PLAYWRIGHT, 'playwright'];
  if (fs.existsSync(npx)) for (const d of fs.readdirSync(npx)) tries.push(path.join(npx, d, 'node_modules/playwright'));
  for (const t of tries.filter(Boolean)) try { const p = req(t); if (fs.existsSync(p.chromium.executablePath())) return p; } catch { }
  throw new Error('Playwright not found. Run: npx playwright install chromium');
}
const TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.wasm': 'application/wasm', '.png': 'image/png' };
export function serve(root = ROOT) {
  const s = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(new URL(q.url, 'http://x').pathname)); if (!f.startsWith(root)) return r.writeHead(403).end(); fs.readFile(f, (e, b) => { if (e) return r.writeHead(404).end(); r.writeHead(200, { 'content-type': TYPE[path.extname(f)] || 'application/octet-stream' }); r.end(b); }); });
  return new Promise(ok => s.listen(0, '127.0.0.1', () => ok({ url: `http://127.0.0.1:${s.address().port}/`, close: () => s.close() })));
}
const slugs = (root, d) => fs.readdirSync(path.join(root, d)).filter(f => f.endsWith('.js')).map(f => f.slice(0, -3)).sort();
export function pages(root = ROOT, only) {
  const out = [], html = d => fs.readdirSync(path.join(root, d)).filter(f => f.endsWith('.html')).forEach(f => out.push(path.posix.join(d, f)));
  ['.', 'java', 'sql', 'dsa', 'hld', 'lld', 'revision', 'revision/Concepts', 'revision/Problems list', 'revision/System design', 'revision/DSA patterns'].forEach(html);
  const each = (page, key, dir) => slugs(root, dir).forEach(s => out.push(`${page}?${key}=${s}`));
  each('java/lesson.html', 'l', 'java/data/lessons'); each('sql/lesson.html', 'l', 'sql/data/lessons');
  each('dsa/pattern.html', 'p', 'dsa/data/patterns'); each('dsa/structure.html', 'd', 'dsa/data/structures');
  each('hld/concept.html', 'c', 'hld/data/concepts'); each('hld/design.html', 'd', 'hld/data/designs');
  each('lld/basics.html', 'b', 'lld/data/basics'); each('lld/pattern.html', 'p', 'lld/data/patterns'); each('lld/design.html', 'd', 'lld/data/designs');
  return only ? out.filter(p => new RegExp(only).test(p)) : out;
}
export async function pool(items, n, make, fn) { const q = [...items.entries()]; await Promise.all(Array.from({ length: Math.min(n, items.length) }, async () => { const w = await make(); for (let x; (x = q.shift());) await fn(x[1], w, x[0]); await w.close?.(); })); }
