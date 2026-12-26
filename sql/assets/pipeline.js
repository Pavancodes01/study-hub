/* Pipeline stage: steps through a query in logical execution order and shows the working table, in 3D and as a normal table.
   stage = { title, sql, chips?, steps: [{ clause, hl, text, cols?, rows?, m?, g?, src?, hot?, key? }] }
   m: one char per row (' ' normal, 'd' dropped, 'n' new, 'h' highlighted). g: group number per row.
   src: one char per column ('a' / 'b' join source). hot: new column indexes. Omitted cols/rows carry over. */
(function () {
  'use strict';
  var S = window.SDD;
  var ORDER = ['FROM', 'JOIN', 'WHERE', 'GROUP BY', 'HAVING', 'WINDOW', 'SELECT', 'DISTINCT', 'ORDER BY', 'LIMIT'];

  function present(sql) {
    var u = ' ' + sql.toUpperCase().replace(/'(?:[^']|'')*'/g, "''").replace(/\s+/g, ' ') + ' ';
    return {
      'FROM': / FROM /.test(u), 'JOIN': / JOIN /.test(u), 'WHERE': / WHERE /.test(u), 'GROUP BY': / GROUP BY /.test(u),
      'HAVING': / HAVING /.test(u), 'SELECT': true, 'WINDOW': / OVER ?\(/.test(u), 'DISTINCT': / DISTINCT /.test(u),
      'ORDER BY': / ORDER BY /.test(u.replace(/OVER ?\([^)]*\)/g, '')), 'LIMIT': / LIMIT /.test(u)
    };
  }
  function marked(sql, hl) {
    var ranges = [];
    [].concat(hl || []).forEach(function (h) {
      var i = sql.indexOf(h);
      if (i >= 0) ranges.push([i, i + h.length]);
    });
    ranges.sort(function (a, b) { return a[0] - b[0]; });
    var out = '', pos = 0;
    ranges.forEach(function (r) {
      if (r[0] < pos) return;
      out += S.hlBlock(sql.slice(pos, r[0])) + '<mark>' + S.hlBlock(sql.slice(r[0], r[1])) + '</mark>';
      pos = r[1];
    });
    return out + S.hlBlock(sql.slice(pos));
  }

  var KEY = '<span><i style="background:var(--hot)"></i>current clause</span><span><i style="background:var(--mapb)"></i>row removed</span>' +
    '<span><i style="background:var(--ball3)"></i>row added / kept</span><span><i style="background:var(--tray)"></i><i style="background:var(--ball4)"></i>join sources</span>' +
    '<span><i class="hollow"></i>NULL, no value</span>';

  // The picture is revision/viz/table-scene.js; the query and the same rows as a normal table stand beside it.
  S.stage = function (host, stages) {
    var wrap = S.el('div', 'tour'), many = stages.length > 1;
    if (many) wrap.appendChild(S.el('div', 'seg flows', stages.map(function (s, n) { return '<button type="button" data-tab="' + n + '">' + S.esc(s.title) + '</button>'; }).join('')));
    else if (stages[0].title) wrap.appendChild(S.el('p', 'lead flowname', S.esc(stages[0].title)));
    var run = S.el('div', 'run3d'); wrap.appendChild(run);
    wrap.appendChild(S.el('div', 'key', KEY)); host.appendChild(wrap);
    if (many) wrap.firstChild.addEventListener('click', function (e) { var b = e.target.closest('[data-tab]'); if (b) open(+b.dataset.tab); });

    function open(n) {
      var cur = stages[n], steps = TableScene.fill(cur.steps), has = present(cur.sql), last = n === stages.length - 1;
      var chipList = cur.chips || ORDER.filter(function (c) { return has[c]; });
      wrap.querySelectorAll('[data-tab]').forEach(function (b, k) { b.setAttribute('aria-pressed', k === n ? 'true' : 'false'); });
      Player(run, {
        steps: steps.map(function (s) { return { t: s.clause, p: s.text, wait: 2600 + s.text.length * 26 }; }), text: cur.sql, rich: S.inl, label: 'The rows after each clause: ' + cur.title, inline: true, lazy: true, count: true,
        again: last ? 'Start again' : 'Next: ' + stages[n + 1].title, onEnd: last ? null : function () { open(n + 1); return true; },
        side: '<div class="vp-code sqlside"><div class="vp-bar"><span>SQL</span><button class="vp-copy" type="button">Copy</button></div><div class="clauses" aria-hidden="true"></div><pre class="qsrc" tabindex="0" aria-label="The query"></pre><div class="tview"><div class="tmeta"></div><div class="trows" tabindex="0" aria-label="The rows at this step"></div></div></div>',
        make: function (el, main) { main.classList.add('sql'); return TableScene(el, cur); },
        fill: function (_, i) {
          var s = steps[i], at = chipList.indexOf(s.clause), m = s.m || '', kept = 0, dropped = 0, pre = run.querySelector('.qsrc');
          run.querySelector('.clauses').innerHTML = chipList.map(function (c, k) { return '<span class="' + (k === at ? 'now' : (at >= 0 && k < at) || (at < 0 && i === steps.length - 1) ? 'past' : '') + '">' + S.esc(c) + '</span>'; }).join('');
          pre.innerHTML = marked(cur.sql, s.hl);
          s.rows.forEach(function (r, k) { if (m.charAt(k) === 'd') dropped++; else kept++; });
          run.querySelector('.tmeta').innerHTML = '<span>' + S.esc(s.label || 'working table') + '</span><span><b>' + kept + '</b> row' + (kept === 1 ? '' : 's') + (dropped ? ' kept · <b>' + dropped + '</b> removed' : '') + '</span>';
          run.querySelector('.trows').innerHTML = S.grid(s.cols, s.rows, { marks: m, groups: s.g, src: s.src, hot: s.hot, key: s.key });
          var mk = pre.querySelector('mark'); if (mk) pre.scrollTop = Math.max(0, mk.offsetTop - pre.clientHeight / 3);
        }
      });
    }
    open(0);
  };
})();
