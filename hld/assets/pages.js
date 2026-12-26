// Renders concept.html and design.html from content data.
(function(){
  var esc = HLD.esc, fmt = HLD.fmt, S = HLD.store;
  function paras(list){ return (list || []).map(function(p){ return '<p>' + fmt(p) + '</p>'; }).join(''); }
  // one coloured band per part of the page: '' or 'sky' is the page colour, 'paper' white, 'coral' for warnings
  function sec(id, tone, title, lead, body, num){
    return '<section class="band ' + tone + '" id="' + id + '"><div class="in"><h2>' + (num ? '<span class="fnum">' + num + '</span>' : '') + esc(title) + '</h2>' + (lead ? '<p class="lead">' + fmt(lead) + '</p>' : '') + body + '</div></section>';
  }
  function chips(list, cls){ return '<ul class="chips ' + (cls || '') + '">' + list.map(function(x){ return '<li><span>' + fmt(x) + '</span></li>'; }).join('') + '</ul>'; }
  function say(list){ return list && list.length ? '<h3>Say it in the interview</h3><ul class="say">' + list.map(function(s){ return '<li>' + fmt(s) + '</li>'; }).join('') + '</ul>' : ''; }
  function nums(list){ return list && list.length ? '<h3>Numbers to remember</h3><div class="nums">' + list.map(function(n){ return '<div><b>' + esc(n[0]) + '</b><span>' + fmt(n[1]) + (n[2] ? '<small>' + fmt(n[2]) + '</small>' : '') + '</span></div>'; }).join('') + '</div>' : ''; }
  function checklist(p){
    if (!p.checklist || !p.checklist.length) return '';
    return sec('check', 'paper', 'Check yourself', 'Tick a line only when you can say it out loud without looking.',
      '<ul class="ticks">' + p.checklist.map(function(c, i){
        var id = 'ck-' + p.slug + '-' + i;
        return '<li><label for="' + id + '"><input type="checkbox" id="' + id + '" data-i="' + i + '"' + (S.isChecked(p.slug, i) ? ' checked' : '') + '><span>' + fmt(c) + '</span></label></li>';
      }).join('') + '</ul>');
  }
  function pitfalls(list){ return '<ul class="traps">' + list.map(function(x){ return '<li><b>' + fmt(x[0]) + '</b><span>' + fmt(x[1]) + '</span></li>'; }).join('') + '</ul>'; }
  function probe(list){ return '<div class="qa">' + list.map(function(x){ return '<details><summary>' + fmt(x[0]) + '</summary><div class="a">' + paras([].concat(x[1])) + '</div></details>'; }).join('') + '</div>'; }
  function jump(items){ return '<ul class="jump">' + items.map(function(t){ return '<li><a href="#' + t[0] + '">' + esc(t[1]) + '</a></li>'; }).join('') + '</ul>'; }
  function facts(p){ var a = say(p.say), b = nums(p.numbers); return a || b ? '<section class="band sky"><div class="in duo">' + (a ? '<div>' + a + '</div>' : '') + (b ? '<div>' + b + '</div>' : '') + '</div></section>' : ''; }
  function pager(list, p, page){
    var i = list.indexOf(p), a = list[i - 1], b = list[i + 1], to = page + '?' + page.charAt(0) + '=';
    return '<section class="band"><nav class="in pn">' + (a ? '<a class="pv" href="' + to + a.slug + '"><small>Previous: </small>' + esc(a.title) + '</a>' : '') +
      (b ? '<a class="nx" href="' + to + b.slug + '"><small>Next: </small>' + esc(b.title) + '</a>' : '<a class="nx" href="index.html">Back to the board</a>') + '</nav></section>';
  }
  function show(p, kind, items, body){
    var root = document.getElementById('app');
    root.innerHTML = '<section class="band"><div class="title"><p class="crumb">' + kind + '</p><h1>' + esc(p.title) + '</h1><p class="one">' + fmt(p.one) + '</p>' + jump(items) + '</div><div class="in" id="board"></div></section>' + body;
    Board.mount(document.getElementById('board'), p.flows);
    return root;
  }
  function wire(root, p){
    root.querySelectorAll('.ticks input').forEach(function(cb){ cb.addEventListener('change', function(){ S.setChecked(p.slug, +cb.dataset.i, cb.checked); }); });
    Drills.all(root.querySelector('#drillhost'), p);
    if (location.hash){ var t = document.getElementById(location.hash.slice(1)); if (t){ t.scrollIntoView(); if (document.fonts) document.fonts.ready.then(function(){ t.scrollIntoView(); }); } }
  }

  window.renderConcept = function(c, list){
    document.title = c.title + ' · System design';
    var t = [['picture', 'The idea'], ['how', 'How it works'], ['options', 'Options'], ['pitfalls', 'Mistakes'], ['seen', 'In real systems'], ['deeper', 'Follow-ups'], ['check', 'Check yourself'], ['practice', 'Practice']];
    var body =
      sec('picture', 'paper', 'The picture in your head', null,
        '<div class="duo"><div class="big">' + paras(c.picture) + '</div><div><h3>Reach for it when</h3>' + chips(c.use, 'yes') + '<h3>Think twice when</h3>' + chips(c.avoid, 'no') + '</div></div>') +
      sec('how', 'sky', 'How it works', c.howLead, '<div class="topics">' + c.how.map(function(h){ return '<div class="topic' + (h.code ? '' : ' solo') + '"><div class="prose"><h3>' + esc(h.name) + '</h3>' + paras(h.text) + '</div>' + (h.code ? HLD.code(h.code) : '') + '</div>'; }).join('') + '</div>') +
      sec('options', 'paper', c.compare.title, c.compare.lead, HLD.table(c.compare.head, c.compare.rows)) +
      sec('pitfalls', 'coral', 'Mistakes that cost points', null, pitfalls(c.pitfalls)) + facts(c) +
      sec('seen', 'paper', 'Where you see it', null, HLD.table(['System', 'How it uses this'], c.seen)) +
      sec('deeper', 'sky', 'What the interviewer asks next', 'Answer out loud first, then open the answer.', probe(c.probe)) +
      checklist(c) +
      sec('practice', 'sky', 'Practice', 'Progress saves in this browser.', '<div id="drillhost"></div>') + pager(list, c, 'concept.html');
    wire(show(c, 'Building block', t, body), c);
  };

  window.renderDesign = function(d, list){
    document.title = d.title + ' · System design';
    var R = d.reqs, E = d.estimate;
    var t = [['reqs', 'Requirements'], ['est', 'Estimation'], ['api', 'API'], ['data', 'Data model'], ['hld', 'Architecture'], ['deep', 'Deep dives'], ['bottle', 'Bottlenecks'], ['trade', 'Trade-offs'], ['probe', 'Follow-ups'], ['practice', 'Practice']];
    function ul(items){ return '<ul class="prose">' + items.map(function(x){ return '<li>' + fmt(x) + '</li>'; }).join('') + '</ul>'; }
    var body =
      sec('reqs', 'paper', 'Clarify the requirements', 'Ask before you draw. Agree on scope out loud, then write it in a corner of the board.',
        '<h3>Questions to ask</h3>' + ul(d.questions) + '<div class="duo"><div><h3>Functional</h3>' + ul(R.func) + '</div><div><h3>Non-functional</h3>' + ul(R.nonfunc) + '</div></div>' +
        '<div class="duo"><div><h3>In scope now</h3>' + chips(R.mvp, 'yes') + '</div><div><h3>Say "later" to</h3>' + chips(R.later, 'no') + '</div></div>', 1) +
      sec('est', 'sky', 'Back-of-envelope estimation', E.lead, '<h3>Assume</h3>' + ul(E.assume) + HLD.table(['What', 'Math', 'Result'], E.rows) + (E.so ? '<p class="note">' + fmt(E.so) + '</p>' : ''), 2) +
      sec('api', 'paper', 'API', d.apiLead, '<div class="apis">' + d.api.map(function(a){ return '<div class="api"><div class="sig"><b>' + esc(a[0]) + '</b>' + esc(a[1]) + '</div><p>' + fmt(a[2]) + '</p>' + (a[3] ? HLD.code(a[3]) : '') + '</div>'; }).join('') + '</div>', 3) +
      sec('data', 'sky', 'Data model', d.dataLead, '<div class="datatbl">' + d.data.map(function(tb){
        return '<h3>' + esc(tb.name) + ' <span class="where">in ' + esc(tb.store) + '</span></h3>' + HLD.table(['Field', 'Type', 'Why'], tb.cols) + (tb.why ? '<p>' + fmt(tb.why) + '</p>' : '');
      }).join('') + '</div>', 4) +
      sec('hld', 'paper', 'High-level design', 'Use the board at the top: the first tab adds one box per step and says which problem it solves. The other tabs trace a request.',
        '<div class="prose">' + paras(d.hld) + '</div>', 5) +
      sec('deep', 'sky', 'Deep dives', 'Pick the one or two the interviewer cares about. Each is a 5-minute conversation.',
        '<div class="qa">' + d.deep.map(function(x, i){ return '<details' + (i === 0 ? ' open' : '') + '><summary>' + esc(x.name) + '</summary><div class="a">' + paras(x.text) + (x.code ? HLD.code(x.code) : '') + (x.diagram ? '<div class="still" data-i="' + i + '"></div>' : '') + '</div></details>'; }).join('') + '</div>', 6) +
      sec('bottle', 'coral', 'Bottlenecks and fixes', null, HLD.table(['What breaks first', 'Fix'], d.bottlenecks), 7) +
      sec('trade', 'paper', 'Trade-offs you chose', 'Interviewers score the reasons, not the boxes.', HLD.table(['Decision', 'Chose', 'Because', 'Gave up'], d.tradeoffs), 8) +
      facts(d) +
      sec('probe', 'paper', 'What the interviewer asks next', 'Answer out loud first, then open the answer.', probe(d.probe), 9) +
      sec('practice', 'sky', 'Practice', 'Progress saves in this browser.', '<div id="drillhost"></div>') + checklist(d) + pager(list, d, 'design.html');
    var root = show(d, 'Case study', t, body);
    root.querySelectorAll('.still').forEach(function(s){ var x = d.deep[+s.dataset.i]; Board.still(s, x.diagram, x.step); });
    wire(root, d);
  };
})();
