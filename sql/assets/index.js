/* Course page. */
(function () {
  'use strict';
  var S = window.SDD;
  S.nav('course');
  var main = document.getElementById('main');
  S.loadLessons(S.manifest, function () {
    var all = S.ordered(), done = 0, total = 0;
    all.forEach(function (l) { var s = S.lessonScore(l); done += s.done; total += s.total; });
    var last = S.get('last', null);
    var start = last && S.lessons[last] ? S.lessons[last] : all[0];
    var band = S.el('section', 'band'), w = S.el('div', 'in'), t = S.el('div', 'title hero');
    band.appendChild(w); main.appendChild(band);
    t.innerHTML = '<div><p class="crumb">Standard SQL · runs on SQLite · basics to interview</p>' +
      '<h1>See every query <i>think</i>.</h1>' +
      '<p class="one">Each lesson replays a query clause by clause, in the order the database really runs it: rows <mark>filtered</mark>, tables <mark>joined</mark>, groups <mark>collapsed</mark>. ' +
      'Then you predict results, fill in clauses and write real queries that run in your browser.</p>' +
      '<p class="from">' + all.length + ' lessons in ' + S.tracks.length + ' tracks · ' + done + ' of ' + total + ' drills passed</p>' +
      '<div class="btns">' +
      '<a class="btn pri" href="lesson.html?l=' + start.slug + '">' + (last ? 'Continue: ' + S.esc(start.title) : 'Start with lesson 1') + '</a>' +
      '<a class="btn" href="practice.html">Mixed practice</a><a class="btn" href="playground.html">Playground</a></div></div>' +
      '<a class="peek" href="lesson.html?l=' + (last ? start.slug : 'group-by') + '"><div class="mini"></div><span class="cap"></span></a>';
    w.appendChild(t);
    preview(t.querySelector('.peek'), last ? start : S.lessons['group-by']);
    S.tracks.forEach(function (tr, ti) {
      var ls = all.filter(function (l) { return l.track === tr.id; });
      var s = S.el('section', 'track');
      s.id = tr.id;
      s.innerHTML = '<h3>' + (ti + 1) + '. ' + S.esc(tr.name) + '</h3><p class="d">' + S.esc(tr.d) + '</p>';
      var ul = S.el('ul', 'lessons');
      ul.style.counterReset = 'l ' + S.manifest.indexOf(ls[0] ? ls[0].slug : '');
      ls.forEach(function (l) {
        var sc = S.lessonScore(l);
        ul.appendChild(S.el('li', null, '<a href="lesson.html?l=' + l.slug + '"><span>' + S.esc(l.title) + '</span>' +
          (sc.done ? '<em>' + sc.done + '/' + sc.total + '</em>' : '') + '</a>'));
      });
      s.appendChild(ul);
      w.appendChild(s);
    });
    if (location.hash) { var h = document.getElementById(location.hash.slice(1)); if (h) h.scrollIntoView(); }
  });

  /* a query that runs on its own, clause by clause */
  function preview(a, l) {
    var box = a.querySelector('.mini'), cap = a.querySelector('.cap'), still = matchMedia('(prefers-reduced-motion:reduce)').matches, st = l.stages[0], k = 0;
    a.setAttribute('aria-label', 'Open ' + l.title);
    try {
      var v = TableScene(box, st), name = function () { cap.textContent = st.steps[k].clause; }; v.show(k, k, false); name();
      if (!still) setInterval(function () {
        var q = a.getBoundingClientRect(); if (document.hidden || q.bottom < 0) return;
        var from = k; k = (k + 1) % st.steps.length; v.show(k, from, k > 0); name();
      }, 2800);
    } catch (e) { a.hidden = true; }
  }
})();
