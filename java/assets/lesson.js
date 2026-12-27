/* Lesson page: one renderer for every lesson file. */
(function () {
  'use strict';
  var J = window.JDD;
  J.nav('course');
  var slug = J.qs('l') || J.manifest[0];
  var main = document.getElementById('main');

  if (J.manifest.indexOf(slug) < 0) {
    main.innerHTML = '<div class="title"><h1>Lesson not found</h1><p><a href="index.html">Back to the course</a></p></div>';
    return;
  }

  J.loadLessons([slug], function () {
    var l = J.lessons[slug];
    if (!l) {
      main.innerHTML = '<div class="title"><h1>Lesson not written yet</h1><p><a href="index.html">Back to the course</a></p></div>';
      return;
    }
    document.title = l.title + ' · Java Deep Dive';
    J.set('last', slug);
    var tr = J.tracks.filter(function (t) { return t.id === l.track; })[0];
    var pos = J.manifest.indexOf(slug);

    var top = J.el('section', 'band'), t = J.el('div', 'title');
    t.innerHTML = '<p class="crumb"><a href="index.html#' + tr.id + '">' + J.esc(tr.name) + '</a> · Lesson ' + (pos + 1) + ' of ' + J.manifest.length + '</p>' +
      '<h1>' + J.esc(l.title) + '</h1><p class="one">' + J.inl(l.one).replace(/\*(.+?)\*/g, '<mark>$1</mark>') + '</p>';
    var jumps = [['watch', 'Watch it run'], ['learn', 'Explained'], ['traps', 'Traps'], ['qa', 'Interview'], ['practice', 'Practice']];
    var ul = J.el('ul', 'jump');
    jumps.forEach(function (j) { ul.appendChild(J.el('li', null, '<a href="#' + j[0] + '">' + j[1] + '</a>')); });
    t.appendChild(ul);
    top.appendChild(t);
    main.appendChild(top);

    // one coloured band per part; `side` puts the reading text on the left and code on the right
    function sec(id, tone, h, lead) {
      var s = J.el('section', 'band ' + tone), w = J.el('div', 'in');
      if (id) s.id = id;
      if (h) w.appendChild(J.el('h2', null, J.esc(h)));
      if (lead) w.appendChild(J.el('p', 'lead', J.inl(lead)));
      s.appendChild(w); main.appendChild(s);
      return w;
    }

    /* idea */
    var idea = J.el('div', 'idea prose');
    l.idea.forEach(function (p) { idea.appendChild(J.el('p', null, J.inl(p))); });
    t.appendChild(idea);

    var sw = sec('watch', 'sky', 'Watch it run', 'Step through the code. The left column is the call stack, the right is the heap. Arrows are references.');
    MemoryRun(sw, l.stages);

    /* explained */
    var sl = sec('learn', 'paper', 'Explained'), topics = J.el('div', 'topics');
    sl.appendChild(topics);
    l.sections.forEach(function (x) {
      var tp = J.el('div', 'topic' + (x.code ? '' : ' solo')), tx = J.el('div');
      tx.appendChild(J.el('h3', null, J.inl(x.name)));
      var pr = J.el('div', 'prose');
      x.text.forEach(function (p) {
        if (Array.isArray(p)) {
          var u = J.el('ul');
          p.forEach(function (q) { u.appendChild(J.el('li', null, J.inl(q))); });
          pr.appendChild(u);
        } else pr.appendChild(J.el('p', null, J.inl(p)));
      });
      tx.appendChild(pr); tp.appendChild(tx);
      if (x.code) tp.appendChild(J.codeBox(x.code));
      topics.appendChild(tp);
    });
    if (l.table) {
      var tb = '<div class="tbl"><table><thead><tr>' + l.table.head.map(function (h) { return '<th>' + J.inl(h) + '</th>'; }).join('') + '</tr></thead><tbody>';
      l.table.rows.forEach(function (r) { tb += '<tr>' + r.map(function (c) { return '<td>' + J.inl(c) + '</td>'; }).join('') + '</tr>'; });
      sl.appendChild(J.el('div', null, tb + '</tbody></table></div>'));
    }

    var st = sec('traps', 'coral', 'Traps');
    var tu = J.el('ul', 'traps');
    l.pitfalls.forEach(function (p) { tu.appendChild(J.el('li', null, '<b>' + J.inl(p[0]) + '</b><span>' + J.inl(p[1]) + '</span>')); });
    st.appendChild(tu);

    /* what to say, what to be able to do */
    var facts = J.el('div', 'facts'), left = J.el('div'), right = J.el('div');
    sec('', 'sky').appendChild(facts); facts.appendChild(left); facts.appendChild(right);
    left.appendChild(J.el('h2', null, 'Say this in the interview'));
    var say = J.el('ul', 'say');
    l.say.forEach(function (x) { say.appendChild(J.el('li', null, J.inl(x))); });
    left.appendChild(say);
    right.appendChild(J.el('h2', null, 'Can you…'));
    var ck = J.el('ul', 'ticks');
    var saved = J.get('check:' + slug, {});
    l.checklist.forEach(function (c, i) {
      var li = J.el('li');
      var lab = J.el('label');
      var inp = document.createElement('input');
      inp.type = 'checkbox';
      inp.checked = !!saved[i];
      inp.addEventListener('change', function () { saved[i] = inp.checked ? 1 : 0; J.set('check:' + slug, saved); });
      lab.appendChild(inp);
      lab.appendChild(J.el('span', null, J.inl(c)));
      li.appendChild(lab);
      ck.appendChild(li);
    });
    right.appendChild(ck);

    var sq = sec('qa', 'paper', 'Interview questions', 'Answer out loud before you open each one.');
    var qa = J.el('div', 'qa');
    l.interview.forEach(function (x) {
      var d = J.el('details');
      d.appendChild(J.el('summary', null, J.inl(x[0])));
      var a = J.el('div', 'a');
      [].concat(x[1]).forEach(function (p) { a.appendChild(J.el('p', null, J.inl(p))); });
      d.appendChild(a);
      qa.appendChild(d);
    });
    sq.appendChild(qa);

    var sp = sec('practice', 'sky', 'Practice', 'Predict first, then check. Showing the answer does not count as a pass.');
    var score = J.el('p', 'crumb');
    function upd() { var s = J.lessonScore(l); score.textContent = s.done + ' of ' + s.total + ' drills passed'; }
    upd();
    sp.appendChild(score);
    J.drills(sp, l, upd);

    var pv = J.manifest[pos - 1], nx = J.manifest[pos + 1], pg = J.el('nav', 'pn');
    pg.setAttribute('aria-label', 'Previous and next');
    pg.innerHTML = (pv ? '<a href="lesson.html?l=' + pv + '"><small>Lesson ' + pos + '</small>Previous lesson</a>' : '') +
      (nx ? '<a class="nx" href="lesson.html?l=' + nx + '"><small>Lesson ' + (pos + 2) + '</small>Next lesson</a>' : '<a class="nx" href="practice.html"><small>Last one</small>Mixed practice</a>');
    sec('', 'sky').appendChild(pg);
    if (location.hash) { var h = document.querySelector(location.hash); if (h) h.scrollIntoView(); }
  });
})();
