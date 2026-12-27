// One problem per page: problem.html?id=1, or ?id=1&list=top80 to follow the Top 80 order.
// The words and the recorded run come from traces/<id>.js, written by tools/trace.js. The full question comes from questions/<pattern>.js.
(function () {
  const $ = i => document.getElementById(i), { esc, md, paint } = Player, q = new URLSearchParams(location.search), DIFF = { E: 'Easy', M: 'Medium', H: 'Hard' };
  const id = q.get('id') || '1', calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const flat = CATALOG.sections.flatMap(s => s.problems.map(p => ({ id: p[0], title: p[1], diff: p[2], sec: s }))), t80 = CATALOG.top80.flatMap(g => g.items.map(x => ({ id: x[0], title: x[1], diff: x[2], mine: x[4], same: x[5], sec: g })));
  const mine = t80.find(p => p.id === id), top = q.get('list') === 'top80' && !!mine, list = top ? t80 : flat, i = list.findIndex(p => p.id === id), p = list[i], page = $('page');
  if (!p) { page.innerHTML = '<section class="band"><div class="in"><h1>This problem is not in the list</h1><p class="lead"><a href="index.html">See all problems</a></p></div></section>'; return; }
  const home = top ? '../Problems%20list/top-80.html' : 'index.html', url = x => 'problem.html?id=' + encodeURIComponent(x.id) + (top ? '&list=top80' : '');
  const two = mine && !mine.same, both = {}; let way = top && two ? 'top80' : 'pattern', T = {};

  // ---- the same saved ticks as before ----
  const KEY = top ? 'top80-done-v1' : 'dsa-solutions-solved-v1', FIRST = top ? ['1', '3', '11', '14', '15', '20', '26', '49', '75', '88', '121', '125', '128', '141', '167', '206', '217', '242', '283', '347'] : ['1', '3', '11', '14', '15', '20', '26', '49', '75', '88', '121', '125', '128', '141', '167', '205', '206', '217', '242', '283', '344', '347', '2239'];
  let done = new Set(FIRST), hide = false;
  try { const raw = localStorage.getItem(KEY); if (raw) done = new Set(JSON.parse(raw).map(String)); hide = localStorage.getItem('dsa-patterns-hide-v1') === '1'; } catch (e) { }
  const need = ['traces/' + encodeURIComponent(id) + '.js'].concat(two ? ['traces/top80/' + id + '.js'] : []);
  window.TRACE = t => { T[t.id] = t; };
  const fail = () => { page.innerHTML = '<section class="band"><div class="in"><h1>' + esc(p.title) + '</h1><p class="lead">The recorded run for this problem could not be loaded. Reload the page, or <a href="' + home + '">go back to the list</a>.</p></div></section>'; };
  const asks = new Promise(ok => { const s = document.createElement('script'); s.src = 'questions/' + flat.find(x => x.id === id).sec.id + '.js'; s.onload = s.onerror = ok; document.head.append(s); });
  Promise.all(need.map(src => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.append(s); })).concat(asks)).then(start, fail);

  // the full question, with both examples explained
  const question = (a, f) => !a ? '' : `<section class="band paper" id="question"><div class="in"><div class="qh"><h2>The question</h2><a class="btn" href="#run">See it run in 3D ↓</a></div>${questionHtml(a, f.in, f.out, md, esc)}</div></section>`;

  function start() {
    both.pattern = T[id]; both.top80 = T['top80/' + id]; const f = both.pattern.info, on = done.has(id), href = !f.link ? '' : /^http/.test(f.link) ? f.link : 'https://leetcode.com/problems/' + f.link + '/';
    const site = /leetcode/.test(href) ? 'LeetCode' : /geeks/.test(href) ? 'GeeksforGeeks' : 'SPOJ', prev = list[i - 1], next = list[i + 1], inSec = list.filter(x => x.sec === p.sec);
    document.title = p.title + ' in 3D';
    page.innerHTML = `<header class="top"></header><section class="band"><div class="in">
<div id="head"><div><h1>${esc(p.title)}</h1><p>${md(f.q)}</p></div>
<div id="set"><span class="pill ${p.diff}">${DIFF[p.diff]}${/^\d+$/.test(id) ? ' ' + id : ''}</span>${two ? `<div class="seg" role="group" aria-label="Which solution"><button type="button" data-way="top80">${mine.mine ? 'My code' : 'Top 80 code'}</button><button type="button" data-way="pattern">Pattern code</button></div>` : ''}${href ? `<a class="btn" href="${esc(href)}" target="_blank" rel="noopener">${site}</a>` : ''}<button type="button" id="tick" aria-pressed="${on}">${on ? '✓ Solved' : 'Mark solved'}</button></div></div></div></section>${question(QUESTIONS[id], f)}<section class="band" id="run"><div class="in">
<dl id="io"><div><dt>Input</dt><dd>${esc(f.in)}</dd></div><div><dt>Output</dt><dd>${esc(f.out)}</dd></div></dl>
<div id="cover"${hide ? '' : ' hidden'}><p>Which pattern fits, and why? Decide first, then compare.</p><button class="btn" id="reveal" type="button">Show the answer</button></div>
<div id="play3d"></div></div></section><div id="rest"></div>
<section class="band sky"><div class="in"><nav class="pn" aria-label="Previous and next">${prev ? `<a href="${url(prev)}"><small>Previous</small>${esc(prev.title)}</a>` : ''}${next ? `<a class="nx" href="${url(next)}"><small>Next</small>${esc(next.title)}</a>` : `<a class="nx" href="${home}"><small>Last one</small>Back to the list</a>`}</nav></div></section>`;
    Site.bar(page.querySelector('.top'), `<a href="${home}${top ? '#g-' + p.sec.id : '#s/' + p.sec.id}">← ${top ? 'Top 80' : 'DSA patterns'}</a><span class="where">${esc(p.sec.title)}, ${inSec.indexOf(p) + 1} of ${inSec.length}</span><span class="sp"></span>${prev ? `<a href="${url(prev)}">Previous</a>` : ''}${next ? `<a href="${url(next)}">Next problem</a>` : ''}`);
    $('tick').onclick = () => { done.delete(id) || done.add(id); try { localStorage.setItem(KEY, JSON.stringify([...done])); } catch (e) { } const x = done.has(id); $('tick').setAttribute('aria-pressed', x); $('tick').textContent = x ? '✓ Solved' : 'Mark solved'; };
    document.querySelectorAll('[data-way]').forEach(b => { b.onclick = () => { if (way === b.dataset.way) return; way = b.dataset.way; run(); }; });
    $('reveal').onclick = () => { hide = false; $('cover').hidden = true; run(); };
    if (!hide) run();
  }
  function run() {
    document.querySelectorAll('[data-way]').forEach(b => b.setAttribute('aria-pressed', b.dataset.way === way));
    const t = both[way]; if (!hide) { const old = $('play3d'); old.innerHTML = ''; Player(old, { inline: !!QUESTIONS[id], steps: t.steps, code: t.code, vars: t.vars, text: t.info.code, label: '3D blocks showing ' + (t.views.map(v => v.name).filter(Boolean).join(', ') || 'the data') + ' at this step', start: Math.min(+q.get('step') || 0, t.steps.length - 1), make: el => DsaScene(el, t) }); bands(t.info); }
  }
  function bands(x) {
    const f = both.pattern.info, m = f.md ? md : esc, gap = r => /^… \d+ more/.test(r[0]), log = /^O\((1|log n|n|n log n|n²|m × n|m · n|n · m|n × m)\)/.exec(x.time);
    $('rest').innerHTML = `<section class="band coral"><div class="in two"><div><h2>${md(f.use)}</h2><p class="lead">${md(f.why)}</p>${f.aka ? `<p style="margin-top:10px">Also called: ${esc(f.aka)}</p>` : ''}</div>${x.how.length > 1 ? `<ol class="how">${x.how.map(h => `<li><span>${md(h)}</span></li>`).join('')}</ol>` : `<p class="lead" style="margin:0">${md(x.how[0])}</p>`}</div></section>
${way === 'pattern' && f.parts.length ? `<section class="band sky"><div class="in"><h2>Built in ${f.parts.length} parts</h2><div class="parts">${f.parts.map(a => `<div class="part"><div><h3>${esc(a[0])}</h3><p>${md(a[1])}</p></div><pre class="src">${a[2].split('\n').map(paint).join('\n')}</pre></div>`).join('')}</div></div></section>` : ''}
<section class="band paper" id="cost"><div class="in${log ? ' two' : ''}"><div><h2>${log ? COST[kind(log[1])][0] : 'What it costs'}</h2>${log ? `<p style="margin-top:10px">${COST[kind(log[1])][1]}</p>` : ''}<dl class="costs"><div><dt>Time</dt><dd>${esc(x.time)}</dd></div><div><dt>Extra memory</dt><dd>${esc(x.space)}</dd></div></dl>${log ? '<label for="n"><b id="nv"></b> items</label><input id="n" type="range" min="4" max="32" value="16"><p id="steps" aria-live="polite"></p>' : ''}</div>${log ? '<canvas id="plot" role="img" aria-label="One square for each step, inside a square for n times n steps"></canvas>' : ''}</div></section>
<section class="band sky"><div class="in"><h2>Dry run on paper</h2><p style="margin-top:8px">The short version for a whiteboard${way === 'top80' ? ', written for the pattern code' : ''}.</p><div class="scroll"><table class="dry"><thead><tr>${f.cols.map(c => `<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${f.rows.map(r => gap(r) ? `<tr><td colspan="${f.cols.length}">${esc(r[0])} steps like these</td></tr>` : `<tr>${r.map(c => `<td>${m(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>${f.remember ? `<h2 style="margin-top:34px">Remember</h2><ul class="rem">${f.remember.map(r => `<li>${md(r)}</li>`).join('')}</ul>` : ''}</div></section>`;
    repaint = null; if (log) { const k = kind(log[1]), go = repaint = () => plot(k); $('n').oninput = () => { cancelAnimationFrame(raf); go(); }; new ResizeObserver(go).observe($('plot')); const io = new IntersectionObserver(e => { if (e[0].isIntersecting) { io.disconnect(); if (!calm) grow(k); } }, { threshold: .5 }); io.observe($('plot')); }
  }
  // ---- one square per step ----
  const kind = s => s === '1' ? 'c' : s === 'log n' ? 'log' : s === 'n' ? 'n' : s === 'n log n' ? 'nlog' : s === 'n²' ? 'sq' : 'mn';
  const COST = { c: ['One square, always', 'The work stays the same, no matter how many items there are.'], log: ['A handful of steps', 'Every step throws half away. Twice the items cost only one more step.'], n: ['One line of work', 'Every item is handled a fixed number of times. Twice the items, twice the work.'], nlog: ['A few lines of work', 'Usually the price of sorting or of a heap. Twice the items cost a little more than twice the work.'], sq: ['The whole square', 'Every item meets every other item. Twice the items, four times the work.'], mn: ['Every cell once', 'The work is the size of the grid or table: rows times columns.'] };
  let raf = 0;
  let repaint = null; document.addEventListener('hub:theme', () => repaint && repaint()); // the squares are painted, so they need new colours
  function plot(k, part = 1) {
    const cv = $('plot'); if (!cv || !$('n')) return; const n = +$('n').value, W = cv.clientWidth; if (!W) return; const d = Math.min(devicePixelRatio, 2), c = W / n, rows = Math.max(3, Math.round(n * .7)); cv.style.height = rows * c + 'px'; cv.width = W * d; cv.height = rows * c * d;
    const g = cv.getContext('2d'); g.scale(d, d); const pr = document.createElement('i'); cv.parentNode.append(pr); const col = v => { pr.style.color = `var(--${v})`; return getComputedStyle(pr).color; }, on = col('map'), off = col('ink'); pr.remove();
    const lg = Math.max(1, Math.ceil(Math.log2(n))), total = { c: 1, log: lg, n, nlog: n * lg, sq: n * n, mn: n * n }[k], lit = Math.ceil(total * part), G = Math.max(.6, c * .09), r = Math.min(6, c * .22);
    for (let y = 0; y < rows; y++) for (let x = 0; x < n; x++) { const a = y * n + x < lit * (k === 'sq' || k === 'mn' ? rows / n : 1); g.globalAlpha = a ? 1 : .1; g.fillStyle = a ? on : off; const X = x * c + G, Y = y * c + G, w = c - 2 * G; g.beginPath(); g.moveTo(X + r, Y); g.arcTo(X + w, Y, X + w, Y + w, r); g.arcTo(X + w, Y + w, X, Y + w, r); g.arcTo(X, Y + w, X, Y, r); g.arcTo(X, Y, X + w, Y, r); g.fill(); }
    $('nv').textContent = n; $('steps').innerHTML = `About <b style="font-size:22px">${total.toLocaleString('en-US')}</b> ${total === 1 ? 'step' : 'steps'}${k === 'sq' ? '' : k === 'mn' ? ` for a ${n} × ${n} grid` : `. Comparing every item with every other: ${(n * n).toLocaleString('en-US')}`}.`;
  }
  function grow(k) { const t0 = performance.now(), f = t => { const x = Math.min(1, (t - t0) / 1100); plot(k, x); if (x < 1) raf = requestAnimationFrame(f); }; raf = requestAnimationFrame(f); }
  // Left and right step through the run. With Shift they change the problem.
  addEventListener('keydown', e => { if (!e.shiftKey || e.target.matches('input')) return; const to = e.key === 'ArrowRight' ? list[i + 1] : e.key === 'ArrowLeft' ? list[i - 1] : null; if (to) { e.stopImmediatePropagation(); location.href = url(to); } }, true);
})();
