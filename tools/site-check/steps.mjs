// Steps through every animation to the end.   node steps.mjs <filter> [WxH[:dark]] [shard, like 1/2]   (IDS=12,225 limits it to those)
// Fails on script errors, an empty picture, sideways scroll, a missing step text, or more than two live WebGL stages.
import fs from 'node:fs'; import path from 'node:path'; import vm from 'node:vm'; import { playwright, serve, pages, pool, ROOT } from './lib.mjs';
const [only, size = '1280x860', shard = '1/1'] = process.argv.slice(2), [wh, dark] = size.split(':'), [width, height] = wh.split('x').map(Number);
let list = pages(ROOT, only);
if (/^problems$|^designs$/.test(only)) { // the 3D pages of the revision shelf
  const g = { window: {} }; g.window.window = g.window; vm.createContext(g);
  if (only === 'problems') { vm.runInContext(fs.readFileSync(path.join(ROOT, 'revision/DSA patterns/catalog.js'), 'utf8') + ';this.C=window.CATALOG', g); list = g.C.sections.flatMap(s => s.problems.map(p => 'revision/DSA patterns/problem.html?id=' + p[0])).concat(g.C.top80.flatMap(s => s.items.filter(x => x[4] && !x[5]).map(x => `revision/DSA patterns/problem.html?id=${x[0]}&list=top80`))); }
  else list = JSON.parse(fs.readFileSync(new URL('./designs.json', import.meta.url)));
}
if (process.env.IDS) list = list.filter(p => process.env.IDS.split(',').includes((/[?&]\w=([^&]+)|id=(\d+)/.exec(p) || []).slice(1).find(Boolean))); // IDS=12,225 checks only those
const [part, of] = shard.split('/').map(Number); list = list.filter((_, i) => i % of === part - 1);
const srv = await serve(), b = await playwright().chromium.launch({ args: ['--use-angle=metal', '--enable-gpu'] }), ctx = await b.newContext({ viewport: { width, height }, colorScheme: dark ? 'dark' : 'light' }); let bad = 0, total = 0, small = [];
const walk = async () => {
  const wait = ms => new Promise(r => setTimeout(r, ms)), out = { steps: 0, bad: [], live: 0, px: 99 }, cv = document.createElement('canvas'); cv.width = cv.height = 48; const g = cv.getContext('2d', { willReadFrequently: true });
  const flat = s => s.replace(/`|\*\*/g, '').replace(/\s+/g, ''), J = window.JDD, l = J && J.lessons[J.qs('l') || J.manifest[0]];
  if (document.documentElement.scrollWidth > innerWidth + 1) out.bad.push('sideways scroll ' + document.documentElement.scrollWidth);
  const tabs = [...document.querySelectorAll('.tabs button,[data-way],.flows [data-tab]')];
  for (let t = 0; t < Math.max(1, tabs.length); t++) {
    if (tabs[t]) tabs[t].click(); const st = document.querySelector('.vp-stage'); if (!st) { out.none = true; break; } st.scrollIntoView({ block: 'center' }); await wait(140);
    for (let k = 0; k < 20 && !st.querySelector('canvas'); k++) await wait(60);
    const r = document.querySelector('.vp-scrub'), n = +r.max, box = document.querySelector('.vp-stage');
    for (let i = 0; i <= n; i++) {
      r.value = i; r.dispatchEvent(new Event('input', { bubbles: true })); const c = document.querySelector('.vp-stage canvas'); out.steps++;
      if (!c) { out.bad.push(`tab ${t} step ${i}: no 3D`); break; } g.clearRect(0, 0, 48, 48); g.drawImage(c, 0, 0, 48, 48); const d = g.getImageData(0, 0, 48, 48).data; let on = 0; for (let k = 3; k < d.length; k += 4) if (d[k] > 40) on++; if (on < 3) out.bad.push(`tab ${t} step ${i}: empty picture`);
      const say = document.querySelector('.vp-say'), txt = [...say.children].filter(x => x.tagName !== 'SMALL').map(x => x.textContent).join(' '); if (!txt.trim()) out.bad.push(`tab ${t} step ${i}: no text`);
      if (l && flat(l.stages[t].steps[i].text) !== flat(txt)) out.bad.push(`tab ${t} step ${i}: text differs: ${txt.slice(0, 60)}`);
      if (i % 12 === 0) await wait(0);
    }
    const nx = document.querySelector('.vp-back'); nx.click(); await wait(60); document.querySelector('.vp-next').click(); await wait(260); // and a few with movement
    out.live = Math.max(out.live, document.querySelectorAll('canvas').length);
    if (document.documentElement.scrollWidth > innerWidth + 1) out.bad.push('sideways scroll after steps');
    if (l && window.MemoryScene && MemoryScene.px) out.px = Math.min(out.px, MemoryScene.px);
  }
  if (window.Mount && Mount.live() > 2) out.bad.push('live stages: ' + Mount.live()); return out;
};
await pool(list, 5, () => ctx.newPage(), async (p, page) => {
  const err = [], e1 = e => err.push(e.message), e2 = m => { if (m.type() === 'error' || /WebGL|CONTEXT/.test(m.text()) && !/GPU stall|ReadPixels/.test(m.text())) err.push(m.text()); }; page.on('pageerror', e1); page.on('console', e2);
  let r; try { await page.goto(srv.url + encodeURI(p)); await page.waitForTimeout(220); r = await page.evaluate(walk); } catch (e) { r = { steps: 0, bad: [e.message.slice(0, 200)], px: 99 }; } page.off('pageerror', e1); page.off('console', e2);
  total += r.steps; if (r.px < 9) small.push([p.split('=')[1], +r.px.toFixed(1)]); if (r.bad.length || err.length) { bad++; console.log('BAD', p, JSON.stringify([...r.bad.slice(0, 4), ...err.slice(0, 2)])); }
});
await b.close(); srv.close(); console.log(`${size}: ${list.length} pages, ${total} steps, ${bad} bad`, small.length ? 'small text: ' + JSON.stringify(small) : ''); process.exitCode = bad ? 1 : 0;
