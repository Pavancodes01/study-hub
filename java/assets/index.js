/* Course page: tracks, lessons, progress. */
(function () {
  'use strict';
  var J = window.JDD;
  J.nav('course');
  var main = document.getElementById('main');
  J.loadLessons(J.manifest, function () {
    var all = J.ordered(), done = 0, total = 0;
    all.forEach(function (l) { var s = J.lessonScore(l); done += s.done; total += s.total; });
    var last = J.get('last', null);
    var band = J.el('section', 'band'), w = J.el('div', 'in'), t = J.el('div', 'title hero'), go = last && J.lessons[last] ? J.lessons[last] : all[0];
    band.appendChild(w); main.appendChild(band);
    t.innerHTML = '<div><p class="crumb">Java 21 · basics to advanced · interview-focused</p>' +
      '<h1>Watch Java run.</h1>' +
      '<p class="one">Every lesson steps through real code and shows the <mark>stack</mark>, the <mark>heap</mark> and every reference between them. ' +
      'Then you predict output, fill in code and hunt bugs until it sticks.</p>' +
      '<p class="from">' + all.length + ' lessons in ' + J.tracks.length + ' tracks · ' + done + ' of ' + total + ' drills passed</p>' +
      '<div class="btns">' +
      '<a class="btn pri" href="lesson.html?l=' + (last && J.lessons[last] ? last : all[0].slug) + '">' + (last ? 'Continue: ' + J.esc(J.lessons[last] ? J.lessons[last].title : all[0].title) : 'Start with lesson 1') + '</a>' +
      '<a class="btn" href="practice.html">Mixed practice</a></div></div>' +
      '<a class="peek" href="lesson.html?l=' + go.slug + '" aria-label="Open ' + J.esc(go.title) + '"><div class="mini"></div><span class="cap"></span></a>';
    w.appendChild(t);
    preview(t.querySelector('.peek'), go);
    J.tracks.forEach(function (tr, ti) {
      var ls = all.filter(function (l) { return l.track === tr.id; });
      var s = J.el('section', 'track');
      s.id = tr.id;
      s.innerHTML = '<h3>' + (ti + 1) + ' / ' + J.esc(tr.name) + '</h3><p class="d">' + J.esc(tr.d) + '</p>';
      var ul = J.el('ul', 'lessons');
      ul.style.counterReset = 'l ' + J.manifest.indexOf(ls[0] ? ls[0].slug : '') ;
      ls.forEach(function (l) {
        var sc = J.lessonScore(l);
        ul.appendChild(J.el('li', null, '<a href="lesson.html?l=' + l.slug + '"><span>' + J.esc(l.title) + '</span>' +
          (sc.done ? '<em>' + sc.done + '/' + sc.total + '</em>' : '') + '</a>'));
      });
      s.appendChild(ul);
      w.appendChild(s);
    });
    if (location.hash) { var h = document.getElementById(location.hash.slice(1)); if (h) h.scrollIntoView(); }
  });

  /* the next lesson, playing on its own */
  function preview(a, l) {
    var box = a.querySelector('.mini'), still = matchMedia('(prefers-reduced-motion:reduce)').matches, st = l.stages[0], k = still ? st.steps.length - 1 : st.steps.length >> 1;
    try {
      var v = MemoryScene(box, st); v.show(k, k, false); a.querySelector('.cap').textContent = l.title;
      if (!still) setInterval(function () {
        var q = a.getBoundingClientRect(); if (document.hidden || q.bottom < 0) return;
        var from = k; k = (k + 1) % st.steps.length; v.show(k, from, k > 0);
      }, 2600);
    } catch (e) { a.hidden = true; }
  }
})();
