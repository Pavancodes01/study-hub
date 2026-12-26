// Builds the DSA pattern pages from SECTIONS (parse.js + problems/*.js), DRY (dry-runs.js) and the older solutions in "Problems list".
(function () {
  var esc = CodeView.esc, md = CodeView.md, DIFF = { E: 'Easy', M: 'Medium', H: 'Hard' };
  var $ = function (id) { return document.getElementById(id); };

  // ---- one flat list, hub problems completed from ../Problems list ----
  var hub = {}, all = [], byId = {};
  PATTERNS.forEach(function (s) { s.problems.forEach(function (p) { hub[p.lc] = p.diff; }); });
  SECTIONS.forEach(function (s) {
    s.problems.forEach(function (p) {
      p.sec = s;
      if (p.hub) {
        var h = SOL[p.id];
        p.title = h.title; p.diff = hub[p.id]; p.link = h.slug; p.use = p.use || h.pattern; p.how = [].concat(h.idea);
        p.in = h.dry.input; p.out = h.dry.out; p.code = h.code.trim(); p.cols = h.dry.cols; p.rows = h.dry.rows;
        p.time = h.time; p.space = h.space; p.remember = h.remember;
        p.parts.forEach(function (x) { x.code = cutCode(p.code, x.range); });
      } else p.rows = DRY[p.id] || [];
      p.no = /^\d+$/.test(p.id) ? '#' + p.id : '';
      p.text = [p.id, p.title, p.aka || '', p.use, s.title].join(' ').toLowerCase();
      all.push(p); byId[p.id] = p;
    });
  });

  // ---- ticks are shared with dsa-solutions.html, so the key and the first values are the same as there ----
  var KEY = 'dsa-solutions-solved-v1', HIDE = 'dsa-patterns-hide-v1';
  var solved = new Set(['1','3','11','14','15','20','26','49','75','88','121','125','128','141','167','205','206','217','242','283','344','347','2239']), hide = false;
  try { var raw = localStorage.getItem(KEY); if (raw) solved = new Set(JSON.parse(raw)); hide = localStorage.getItem(HIDE) === '1'; } catch (e) {}
  function store(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }

  // ---- views ----
  function clues(s) { return '<table class="clues"><tbody>' + s.clues.map(function (c) { return '<tr><td>' + md(c[0]) + '</td><td>' + md(c[1]) + '</td></tr>'; }).join('') + '</tbody></table>'; }
  function home() {
    return '<h1>Which pattern is it?</h1><p class="lede">' + all.length + ' problems in ' + SECTIONS.length + ' patterns. Find the clue from your question on the left, read the pattern on the right, then practise its problems.</p><div class="find">' +
      SECTIONS.map(function (s) { return '<div><h2><a href="#s/' + s.id + '">' + esc(s.title) + '</a><span>' + s.problems.length + ' problems</span></h2>' + clues(s) + '</div>'; }).join('') + '</div>';
  }
  function sectionView(s) {
    return '<p class="crumb"><a href="#">All patterns</a></p><h1>' + esc(s.title) + '</h1><p class="lede" style="color:var(--sand)">' + md(s.intro) + '</p>' + clues(s) +
      '<ul class="plist">' + s.problems.map(function (p) { return '<li><a href="#p/' + p.id + '"><span class="diff ' + p.diff + '">' + DIFF[p.diff] + '</span><strong>' + esc(p.title) + '</strong><small>' + md(p.q) + '</small></a></li>'; }).join('') + '</ul>';
  }
  function codeBox(code) { return '<div class="codebox"><button class="btn copy" type="button">Copy</button><pre><code>' + CodeView.highlight(code) + '</code></pre></div>'; }
  function problem(p) {
    var i = all.indexOf(p), prev = all[i - 1], next = all[i + 1], href = !p.link ? '' : /^http/.test(p.link) ? p.link : 'https://leetcode.com/problems/' + p.link + '/';
    var site = /leetcode/.test(href) ? 'LeetCode' : /geeks/.test(href) ? 'GeeksforGeeks' : 'SPOJ', on = solved.has(p.id), big = p.parts.length > 0;
    var html = '<p class="crumb"><a href="#s/' + p.sec.id + '">' + esc(p.sec.title) + '</a> · ' + (p.sec.problems.indexOf(p) + 1) + ' of ' + p.sec.problems.length + '</p>' +
      '<div class="top"><div><h1>' + esc(p.title) + '</h1><span class="diff ' + p.diff + '">' + DIFF[p.diff] + (p.no ? ' · ' + p.no : '') + '</span>' + (p.aka ? '<span class="aka">Also called: ' + esc(p.aka) + '</span>' : '') + '</div>' +
      '<div class="acts">' + (href ? '<a class="btn" href="' + esc(href) + '" target="_blank" rel="noopener">' + site + ' ↗</a>' : '') + '<button class="btn" id="tick" aria-pressed="' + on + '">' + (on ? '✓ Solved' : 'Mark solved') + '</button></div></div>' +
      '<p class="q">' + md(p.q) + '</p><dl class="io"><dt>Input</dt><dd>' + esc(p.in) + '</dd><dt>Output</dt><dd class="out">' + esc(p.out) + '</dd></dl>';
    var ans = '<section><h2>Which pattern</h2><div class="pat"><strong>' + md(p.use) + '</strong><p>' + md(p.why) + '</p></div></section>' +
      '<section><h2>How to solve it</h2><ol class="how">' + p.how.map(function (h) { return '<li>' + md(h) + '</li>'; }).join('') + '</ol></section>';
    if (big) ans += '<section><h2>The solution in parts</h2>' + p.parts.map(function (x, n) {
      return '<div class="part"><b>' + (n + 1) + '</b><div><h3>' + esc(x.title) + '</h3><p>' + md(x.text) + '</p><pre><code>' + CodeView.highlight(x.code) + '</code></pre></div></div>'; }).join('') + '</section>';
    ans += '<section><h2>' + (big ? 'All parts together' : 'Java solution') + '</h2>' + codeBox(p.code) + '</section>' +
      '<section><h2>Dry run</h2><p class="note">With the example from above: ' + esc(p.in.length > 160 ? p.in.slice(0, 150) + ' …' : p.in) + '</p><div class="scroll"><table class="dry"><thead><tr>' + p.cols.map(function (c) { return '<th>' + esc(c) + '</th>'; }).join('') + '</tr></thead><tbody>' +
      p.rows.map(function (r) { var gap = /^… \d+ more/.test(r[0]); return gap ? '<tr class="gap"><td colspan="' + p.cols.length + '">' + esc(r[0]) + ' steps like these</td></tr>' : '<tr>' + r.map(function (c) { return '<td>' + (p.hub ? md(c) : esc(c)) + '</td>'; }).join('') + '</tr>'; }).join('') +
      '</tbody></table></div><p class="res"><b>Result</b> <span>' + esc(p.out) + '</span></p></section>' +
      '<section><h2>Cost</h2><dl class="cost"><div><dt>Time</dt><dd>' + esc(p.time) + '</dd></div><div><dt>Space</dt><dd>' + esc(p.space) + '</dd></div></dl></section>' +
      (p.remember ? '<section><h2>Remember</h2><ul class="rem">' + p.remember.map(function (r) { return '<li>' + md(r) + '</li>'; }).join('') + '</ul></section>' : '');
    html += '<div class="hiddenbox" id="cover"' + (hide ? '' : ' hidden') + '><p>Which pattern fits, and why? Decide first, then compare.</p><button class="btn" id="show">Show the answer</button></div><div id="answer"' + (hide ? ' hidden' : '') + '>' + ans + '</div>';
    return html + '<div class="pn">' + (prev ? '<a href="#p/' + prev.id + '"><small>← Previous</small>' + esc(prev.title) + '</a>' : '') + (next ? '<a class="nx" href="#p/' + next.id + '"><small>Next →</small>' + esc(next.title) + '</a>' : '') + '</div>';
  }

  // ---- side list ----
  var nav = $('nav'), query = '', filter = '', current = null;
  function drawNav() {
    var q = query.trim().toLowerCase(), any = false, cur = current && (current.sec || current);
    nav.innerHTML = SECTIONS.map(function (s) {
      var list = s.problems.filter(function (p) {
        return (!q || p.text.indexOf(q) >= 0) && (!filter || (filter === 'todo' ? !solved.has(p.id) : p.diff === filter)); });
      if (!list.length) return '';
      any = true;
      return '<details' + (q || cur === s ? ' open' : '') + '><summary>' + esc(s.title) + '<span>' + list.length + '</span></summary><a class="theory' + (current === s ? ' on' : '') + '" href="#s/' + s.id + '"><i></i>How to spot it</a>' +
        list.map(function (p) { return '<a href="#p/' + p.id + '"' + (p === current ? ' class="on" aria-current="page"' : '') + '><i class="' + p.diff + '" title="' + DIFF[p.diff] + '"></i>' + esc(p.title) + '<b>' + (solved.has(p.id) ? '✓' : '') + '</b></a>'; }).join('') + '</details>';
    }).join('') || (any ? '' : '<p class="none">No problem matches. Try a shorter word or another filter.</p>');
    var n = all.filter(function (p) { return solved.has(p.id); }).length;
    $('count').textContent = n + ' of ' + all.length + ' solved';
    $('fill').style.width = n / all.length * 100 + '%';
  }
  function route() {
    var h = decodeURIComponent(location.hash.slice(1)), m = /^([ps])\/(.+)$/.exec(h), main = $('main');
    current = !m ? null : m[1] === 'p' ? byId[m[2]] || null : SECTIONS.filter(function (s) { return s.id === m[2]; })[0] || null;
    main.innerHTML = !current ? home() : current.sec ? problem(current) : sectionView(current);
    document.title = (current ? current.title + ' — ' : '') + 'DSA patterns';
    $('where').textContent = current ? current.title : 'All patterns';
    document.body.classList.remove('open'); $('menuBtn').setAttribute('aria-expanded', 'false');
    drawNav(); scrollTo(0, 0);
    var on = nav.querySelector('.on'); if (on) { var r = on.getBoundingClientRect(), b = nav.getBoundingClientRect(); if (r.top < b.top || r.bottom > b.bottom) nav.scrollTop += r.top - b.top - 120; }
  }

  $('main').addEventListener('click', function (e) {
    var t = e.target;
    if (t.id === 'show') { $('cover').hidden = true; $('answer').hidden = false; }
    if (t.id === 'tick') {
      if (!solved.delete(current.id)) solved.add(current.id);
      store(KEY, JSON.stringify(Array.from(solved)));
      var on = solved.has(current.id); t.setAttribute('aria-pressed', on); t.textContent = on ? '✓ Solved' : 'Mark solved'; drawNav();
    }
    if (t.classList.contains('copy') && navigator.clipboard) navigator.clipboard.writeText(current.code).then(function () { t.textContent = 'Copied'; setTimeout(function () { t.textContent = 'Copy'; }, 1200); }, function () {});
  });
  $('search').addEventListener('input', function (e) { query = e.target.value; drawNav(); });
  $('chips').addEventListener('click', function (e) {
    var b = e.target.closest('[data-f]'); if (!b) return;
    filter = filter === b.dataset.f ? '' : b.dataset.f;
    $('chips').querySelectorAll('[data-f]').forEach(function (x) { x.setAttribute('aria-pressed', x.dataset.f === filter); }); drawNav();
  });
  $('hide').setAttribute('aria-pressed', hide);
  $('hide').addEventListener('click', function () { hide = !hide; store(HIDE, hide ? '1' : '0'); this.setAttribute('aria-pressed', hide); if (current && current.sec) route(); });
  $('menuBtn').addEventListener('click', function () { this.setAttribute('aria-expanded', document.body.classList.toggle('open')); });
  document.addEventListener('keydown', function (e) {
    if (/INPUT|SUMMARY/.test(document.activeElement.tagName) || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === '/') { e.preventDefault(); document.body.classList.add('open'); $('search').focus(); }
    var i = all.indexOf(current), to = e.key === 'ArrowRight' ? all[i + 1] : e.key === 'ArrowLeft' ? all[i - 1] : null;
    if (i >= 0 && to) location.hash = '#p/' + to.id;
  });
  window.addEventListener('hashchange', route);
  route();
})();
