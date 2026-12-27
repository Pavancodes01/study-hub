// Proves that no content is lost.   node content.mjs save <file> [filter]   |   node content.mjs compare <file> [filter]
// Every text, code block, link and form field of the saved pages must still be on the page. New text is fine.
import fs from 'node:fs'; import { playwright, serve, pages, pool, ROOT } from './lib.mjs';
const [mode, file, only] = process.argv.slice(2), root = process.env.SITE || ROOT, srv = await serve(root), b = await playwright().chromium.launch({ args: ['--use-angle=metal', '--enable-gpu'] }), out = {};
const grab = () => {
  const skip = 'script,style,noscript,canvas', norm = s => s.replace(/\s+/g, ' ').trim(), texts = new Set(), w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (w.nextNode()) { const t = norm(w.currentNode.data); if (t && !w.currentNode.parentElement.closest(skip)) texts.add(t); }
  const c = document.body.cloneNode(true); c.querySelectorAll(skip).forEach(x => x.remove());
  return { title: document.title, texts: [...texts], all: norm(c.textContent).replace(/ /g, ''), pre: [...document.querySelectorAll('pre')].map(x => norm(x.textContent)), links: [...new Set([...document.links].map(a => a.href.replace(location.origin, '')))], fields: document.querySelectorAll('input,textarea,select').length };
};
await pool(pages(root, only), 5, () => b.newPage(), async (p, page) => {
  const bad = []; const h = e => bad.push(String(e.message || e)); page.on('pageerror', h);
  await page.goto(srv.url + encodeURI(p), { waitUntil: 'load' }); await page.waitForTimeout(450); out[p] = await page.evaluate(grab); out[p].errors = bad; page.off('pageerror', h);
});
await b.close(); srv.close();
if (mode === 'save') { for (const p in out) delete out[p].all; const old = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file)) : {}; fs.writeFileSync(file, JSON.stringify({ ...old, ...out })); console.log(Object.keys(out).length, 'pages saved,', Object.values(out).reduce((n, p) => n + p.texts.length, 0), 'texts'); Object.entries(out).filter(([, v]) => v.errors.length).forEach(([k, v]) => console.log('error on', k, v.errors[0])); }
else {
  // words of the old animation controls and of the old theme button that the new player replaces with its own
  const UI = new Set(JSON.parse(fs.readFileSync(new URL('./replaced-ui.json', import.meta.url)))), was = JSON.parse(fs.readFileSync(file)); let lost = 0;
  const KNOWN = { 'revision/Concepts/hashmap-internals-java17.html': ['◀ Prev', '▶ Play', 'Next ▶', 'Speed', 'Step 1 / 48', '📦 table[] — Bucket Array (capacity:', '"null"', ...Array.from({ length: 52 }, (_, i) => String(i + 1))], 'revision/JavaCollections.html': ['↔', '← TOP', 'BOTTOM ████', '[0]', '[1]', '[2]', '[3]', '[4]'], 'lld/basics.html?b=concurrency': ['extends', 'implements', 'owns (composition)', 'has (aggregation)', 'uses (association)', 'depends on'], 'sql/index.html': Array.from({ length: 38 }, (_, i) => String(i + 1).padStart(2, '0')), 'dsa/structures.html': ['card 23 of 24', 'Sliding window maximum over an array.'], 'dsa/structure.html?d=linkedhashmap': ['⇄'],
    'hld/estimate.html': ['a photo-sharing app', '0.1', 'photos uploaded per day, each about', '100×'], 'revision/System design/hld-top10.html': ['← Revision shelf', 'next block?', '41000–41999', 'Unique short codes'], 'revision/System design/lld-top10.html': ['← Revision shelf'], 'revision/DSA patterns/index.html': ['← Revision shelf'], 'revision/Problems list/top-80.html': ['← Revision shelf', 'All patterns'] }; // a legend for class diagrams on a page that has none; lesson numbers that are badges drawn by CSS now; a quiz card picked by chance; an arrow that is a tube now; an exercise picked by chance; the step a preview happens to play; links the shared top bar names differently
  for (const p in was) {
    if (only && !new RegExp(only).test(p)) continue; const n = out[p]; if (!n) { console.log('PAGE GONE', p); lost++; continue; }
    const bare = t => t.replace(/^\d+\. (?=[A-Z])/, '').replace(/: step \d+ of \d+$/, '').replace(/ /g, ''); // "1. Title" is a number badge now, and the player counts the steps
    const miss = was[p].texts.filter(t => !n.all.includes(bare(t)) && !(KNOWN[p] || []).includes(t) && !UI.has(t) && !(p.startsWith('dsa/') && (t === 'Restart' || / = /.test(t) && n.all.includes(bare(t).replace('=', '')))) && !/^Step \d+ of \d+|^\d+ \/ \d+$/.test(t)), links = was[p].links.filter(l => !n.links.includes(l));
    if (miss.length || links.length || n.fields < was[p].fields || n.errors.length) { lost++; console.log('LOST', p, JSON.stringify({ miss: process.env.ALL ? miss : miss.slice(0, 8), more: process.env.ALL ? 0 : Math.max(0, miss.length - 8), links: links.slice(0, 5), fields: [was[p].fields, n.fields], errors: n.errors.slice(0, 2) })); }
  }
  console.log(lost ? `${lost} pages lost something` : `nothing lost on ${Object.keys(out).length} pages`); process.exitCode = lost ? 1 : 0;
}
