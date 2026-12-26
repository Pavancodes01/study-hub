/* Lesson page: one renderer for every lesson file. */
(function () {
  'use strict';
  var S = window.SDD;
  S.nav('course');
  var slug = S.qs('l') || S.manifest[0];
  var main = document.getElementById('main');
  function missing(t) { main.innerHTML = '<section class="band"><div class="title"><h1>' + t + '</h1><p><a href="index.html">Back to the course</a></p></div></section>'; }
  if (S.manifest.indexOf(slug) < 0) { missing('Lesson not found'); return; }

  S.loadLessons([slug], function () {
    var l = S.lessons[slug];
    if (!l) { missing('Lesson not written yet'); return; }
    document.title = l.title + ' · SQL Deep Dive';
    S.set('last', slug);
    var tr = S.tracks.filter(function (t) { return t.id === l.track; })[0];
    var pos = S.manifest.indexOf(slug);

    var top = S.el('section', 'band'), t = S.el('div', 'title');
    t.innerHTML = '<p class="crumb"><a href="index.html#' + tr.id + '">' + S.esc(tr.name) + '</a> · Lesson ' + (pos + 1) + ' of ' + S.manifest.length + '</p>' +
      '<h1>' + S.esc(l.title) + '</h1><p class="one">' + S.inl(l.one).replace(/\*(.+?)\*/g, '<mark>$1</mark>') + '</p>';
    var ul = S.el('ul', 'jump');
    [['watch', 'Watch it run'], ['learn', 'Explained'], ['traps', 'Traps'], ['qa', 'Interview'], ['practice', 'Practice']].forEach(function (j) {
      ul.appendChild(S.el('li', null, '<a href="#' + j[0] + '">' + j[1] + '</a>'));
    });
    t.appendChild(ul);
    var idea = S.el('div', 'idea prose');
    l.idea.forEach(function (p) { idea.appendChild(S.el('p', null, S.inl(p))); });
    t.appendChild(idea);
    top.appendChild(t); main.appendChild(top);

    // one coloured band per part of the page
    function sec(id, tone, h, lead) {
      var s = S.el('section', 'band ' + tone), w = S.el('div', 'in');
      if (id) s.id = id;
      if (h) w.appendChild(S.el('h2', null, S.esc(h)));
      if (lead) w.appendChild(S.el('p', 'lead', S.inl(lead)));
      s.appendChild(w); main.appendChild(s);
      return w;
    }

    var sw = sec('watch', 'sky', 'Watch it run', 'Step through the query in the order the database actually evaluates it, which is not the order you write it.');
    if (l.tables && l.tables.length) {
      sw.appendChild(S.el('p', 'crumb', 'Sample tables used here (click to open):'));
      sw.appendChild(S.tablePreviews(l.tables));
    }
    S.stage(sw, l.stages);

    var sl = sec('learn', 'paper', 'Explained'), topics = S.el('div', 'topics');
    sl.appendChild(topics);
    l.sections.forEach(function (x) {
      var tp = S.el('div', 'topic' + (x.sql || x.out ? '' : ' solo')), tx = S.el('div');
      if (x.name) tx.appendChild(S.el('h3', null, S.inl(x.name)));
      var pr = S.el('div', 'prose');
      (x.text || []).forEach(function (p) {
        if (Array.isArray(p)) {
          var u = S.el('ul');
          p.forEach(function (q) { u.appendChild(S.el('li', null, S.inl(q))); });
          pr.appendChild(u);
        } else pr.appendChild(S.el('p', null, S.inl(p)));
      });
      tx.appendChild(pr); tp.appendChild(tx);
      if (x.sql || x.out) {
        var side = S.el('div');
        if (x.sql) side.appendChild(S.codeBox(x.sql));
        if (x.out) side.appendChild(S.el('div', 'out', '<p class="lbl">Result</p>' + S.grid(x.out.cols, x.out.rows)));
        tp.appendChild(side);
      }
      topics.appendChild(tp);
    });
    if (l.table) {
      var tb = '<div class="tbl"><table><thead><tr>' + l.table.head.map(function (h) { return '<th>' + S.inl(h) + '</th>'; }).join('') + '</tr></thead><tbody>';
      l.table.rows.forEach(function (r) { tb += '<tr>' + r.map(function (c) { return '<td>' + S.inl(c) + '</td>'; }).join('') + '</tr>'; });
      sl.appendChild(S.el('div', null, tb + '</tbody></table></div>'));
    }

    var st = sec('traps', 'coral', 'Traps');
    var tu = S.el('ul', 'traps');
    l.pitfalls.forEach(function (p) { tu.appendChild(S.el('li', null, '<b>' + S.inl(p[0]) + '</b><span>' + S.inl(p[1]) + '</span>')); });
    st.appendChild(tu);

    var facts = S.el('div', 'duo'), left = S.el('div'), right = S.el('div');
    sec('', 'sky').appendChild(facts); facts.appendChild(left); facts.appendChild(right);
    left.appendChild(S.el('h2', null, 'Say this in the interview'));
    var say = S.el('ul', 'say');
    l.say.forEach(function (x) { say.appendChild(S.el('li', null, S.inl(x))); });
    left.appendChild(say);
    right.appendChild(S.el('h2', null, 'Can you…'));
    var ck = S.el('ul', 'ticks');
    var saved = S.get('check:' + slug, {});
    l.checklist.forEach(function (c, i) {
      var li = S.el('li'), lab = S.el('label'), inp = document.createElement('input');
      inp.type = 'checkbox';
      inp.checked = !!saved[i];
      inp.addEventListener('change', function () { saved[i] = inp.checked ? 1 : 0; S.set('check:' + slug, saved); });
      lab.appendChild(inp); lab.appendChild(S.el('span', null, S.inl(c)));
      li.appendChild(lab); ck.appendChild(li);
    });
    right.appendChild(ck);

    var sq = sec('qa', 'paper', 'Interview questions', 'Answer out loud before you open each one.');
    var qa = S.el('div', 'qa');
    l.interview.forEach(function (x) {
      var d = S.el('details');
      d.appendChild(S.el('summary', null, S.inl(x[0])));
      var a = S.el('div', 'a');
      [].concat(x[1]).forEach(function (p) { a.appendChild(S.el('p', null, S.inl(p))); });
      d.appendChild(a);
      qa.appendChild(d);
    });
    sq.appendChild(qa);

    var sp = sec('practice', 'sky', 'Practice', 'Predict first, then check. "Write the query" drills run real SQL in your browser. Showing an answer does not count as a pass.');
    var score = S.el('p', 'crumb');
    function upd() { var s = S.lessonScore(l); score.textContent = s.done + ' of ' + s.total + ' drills passed'; }
    upd();
    sp.appendChild(score);
    S.drills(sp, l, upd);

    var pg = S.el('nav', 'pn');
    pg.setAttribute('aria-label', 'Previous and next');
    var pv = S.manifest[pos - 1], nx = S.manifest[pos + 1];
    pg.innerHTML = (pv ? '<a href="lesson.html?l=' + pv + '"><small>Lesson ' + pos + '</small>Previous lesson</a>' : '') +
      (nx ? '<a class="nx" href="lesson.html?l=' + nx + '"><small>Lesson ' + (pos + 2) + '</small>Next lesson</a>' : '<a class="nx" href="practice.html"><small>Last one</small>Mixed practice</a>');
    sec('', 'sky').appendChild(pg);
    if (location.hash) { var h = document.querySelector(location.hash); if (h) h.scrollIntoView(); }
  });
})();
