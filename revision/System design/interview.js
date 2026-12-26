// Renders one interview question as a timed conversation with the full solution inside it.
// Facts, diagrams and code come from hld/data/designs or lld/data/designs (plus data/ here);
// the conversation comes from data/interview-hld.js or data/interview-lld.js.
(function(){
  var designs = {};
  window.registerDesign = function(d){ designs[d.slug] = d; };

  // Interview layout: [id, title, minutes]
  var PHASES = {
    hld: [['clarify', 'Clarify the scope', 5], ['estimate', 'Quick numbers', 5], ['api', 'API and data', 5], ['design', 'Draw the design', 12], ['deep', 'Deep dive', 13], ['wrap', 'Wrap up', 5]],
    lld: [['clarify', 'Clarify the scope', 5], ['classes', 'Entities and classes', 10], ['flow', 'Walk one flow', 5], ['code', 'Write the code', 15], ['deep', 'Follow-ups', 7], ['wrap', 'Wrap up', 3]]
  };
  var KEY = 'sysdesign-revised-v1', MODE = 'sysdesign-practice-v1';
  function read(k, d){ try { return JSON.parse(localStorage.getItem(k)) || d; } catch(e){ return d; } }
  function write(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch(e){} }

  window.startInterview = function(kind, lib, questions){
    var esc = lib.esc, fmt = lib.fmt, page = kind + '-top10.html';
    var q = questions.filter(function(x){ return x.slug === lib.param('q'); })[0] || questions[0];
    var d = designs[q.slug], done = read(KEY, {}), phases = PHASES[kind];

    function list(items){ return '<ul>' + items.map(function(x){ return '<li>' + fmt(x) + '</li>'; }).join('') + '</ul>'; }
    function paras(items){ return [].concat(items).map(function(x){ return '<p>' + fmt(x) + '</p>'; }).join(''); }
    function code(src){ return kind === 'lld' ? lib.codeBlock(src) : lib.code(src); }
    function hide(cls, body){ return '<div class="iv-hide ' + cls + '"><button class="iv-reveal" type="button">Show answer</button><div class="iv-body">' + body + '</div></div>'; }
    function sol(body){ return hide('iv-sol', body); }
    // 'I: …' is the interviewer, 'Y: …' is you
    function turns(lines){
      return (lines || []).map(function(t){
        var you = t.charAt(0) === 'Y', text = '<p>' + fmt(t.slice(3)) + '</p>';
        return '<div class="iv-turn' + (you ? ' you' : '') + '"><div class="iv-who">' + (you ? 'You' : 'Interviewer') + '</div>' +
          (you ? '<div class="iv-hide"><button class="iv-reveal" type="button">Show answer</button><div class="iv-body iv-say">' + text + '</div></div>' : '<div class="iv-say">' + text + '</div>') + '</div>';
      }).join('');
    }
    function probes(){
      return '<h3>Rapid-fire follow-ups</h3>' + turns([].concat.apply([], d.probe.map(function(p){ return ['I: ' + p[0], 'Y: ' + [].concat(p[1]).join(' ')]; })));
    }
    function deepItems(items){
      return '<div class="iv-deep">' + items.map(function(x, i){
        return '<details' + (i === 0 ? ' open' : '') + '><summary>' + esc(x.name) + '</summary>' + paras(x.text) + (x.code ? code(x.code) : '') +
          (x.expect ? '<p class="iv-out">Prints</p>' + lib0(x.expect) : '') + (x.diagram ? '<div class="iv-still" data-i="' + i + '"></div>' : '') + '</details>';
      }).join('') + '</div>';
    }
    function lib0(text){ return '<div class="code"><pre><code>' + esc(text) + '</code></pre></div>'; }
    function reqs(laterTitle, later){
      return sol('<h3>Write this in the corner of the board</h3><div class="iv-cols"><div><h3>Must do</h3>' + list(d.reqs.func) + '</div><div><h3>Qualities</h3>' + list(d.reqs.nonfunc) + '</div><div><h3>' + laterTitle + '</h3>' + list(later) + '</div></div>');
    }

    var body = kind === 'hld' ? {
      clarify: function(){ return reqs('Out of scope for now', d.reqs.later); },
      estimate: function(){
        return sol('<h3>Assume</h3>' + list(d.estimate.assume) + lib.table(['What', 'Math', 'Result'], d.estimate.rows) + '<p class="iv-so">' + fmt(d.estimate.so) + '</p>');
      },
      api: function(){
        return sol('<h3>API</h3>' + d.api.map(function(a){ return '<div class="iv-api"><div class="sig"><b>' + esc(a[0]) + '</b>' + esc(a[1]) + '</div><p>' + fmt(a[2]) + '</p>' + (a[3] ? code(a[3]) : '') + '</div>'; }).join('') +
          '<h3>Data model</h3>' + (d.dataLead ? '<p>' + fmt(d.dataLead) + '</p>' : '') + d.data.map(function(t){ return '<h3><code>' + esc(t.name) + '</code> in ' + esc(t.store) + '</h3>' + lib.table(['Field', 'Type', 'Why'], t.cols); }).join(''));
      },
      design: function(){
        return sol('<h3>The board, step by step</h3><div id="iv-board"></div><h3>What to say while you draw</h3><ol>' + d.hld.map(function(x){ return '<li>' + fmt(x) + '</li>'; }).join('') + '</ol>');
      },
      deep: function(){ return sol('<h3>The deep dives to have ready</h3>' + deepItems(d.deep)) + probes(); },
      wrap: function(){
        return sol('<h3>What breaks first, and the fix</h3>' + lib.table(['Bottleneck', 'Fix'], d.bottlenecks) + '<h3>Trade-offs you made</h3>' + lib.table(['Decision', 'Chose', 'Because', 'Gave up'], d.tradeoffs));
      }
    } : {
      clarify: function(){ return reqs('Out of scope for now', d.reqs.out); },
      classes: function(){
        return sol('<h3>Nouns become classes</h3>' + lib.table(['Noun', 'Becomes', 'Responsible for'], d.entities) + '<h3>Class diagram, one decision at a time</h3><div><div id="iv-classes"></div></div>' + paras(d.diagramNotes) +
          '<h3>Patterns, and why each one is here</h3>' + lib.table(['Pattern', 'Where', 'Why'], d.patterns));
      },
      flow: function(){ return sol('<h3>One method call per step</h3><div><div id="iv-flow"></div></div>' + paras(d.flowNotes)); },
      code: function(){ return sol('<h3>Full solution: <code>' + esc(d.code.file) + '</code></h3>' + code(d.code.src) + '<p class="iv-out">Prints</p>' + lib0(d.code.expect)); },
      deep: function(){
        return (q.extra ? sol('<h3>Code for the likely extension</h3>' + deepItems(q.extra)) : '') + probes() +
          sol('<h3>Thread safety</h3>' + lib.table(['Risk', 'How the design handles it'], d.concurrency) + '<h3>What if they change the requirements?</h3>' + lib.table(['New requirement', 'Change'], d.extensions));
      },
      wrap: function(){ return ''; }
    };

    var at = 0;
    var sections = phases.map(function(p){
      var span = at + '–' + (at += p[2]) + ' min';
      return '<section class="iv-phase" id="' + p[0] + '"><header><span>' + span + '</span><h2>' + p[1] + '</h2></header>' + turns(q[p[0]]) + body[p[0]]() + '</section>';
    }).join('');

    var i = questions.indexOf(q), prev = questions[i - 1], next = questions[i + 1];
    function link(x, text){ return '<a class="iv-chip" href="' + page + '?q=' + x.slug + '">' + text + '</a>'; }
    var facts = d.numbers || d.facts;

    document.title = q.name + ' · ' + kind.toUpperCase() + ' interview';
    document.getElementById('iv-main').innerHTML =
      '<div class="iv-q"><div><h2>' + esc(q.name) + '</h2><p class="iv-tests"><b>What they really test:</b> ' + fmt(q.tests) + '</p></div><button class="iv-tick" type="button"></button></div>' +
      '<nav class="iv-time" aria-label="45-minute plan">' + (function(){ var t = 0; return phases.map(function(p){ var s = t; t += p[2]; return '<a href="#' + p[0] + '" style="flex:' + Math.max(p[2], 5) + ' 1 0"><span>' + s + '–' + t + '</span>' + p[1] + '</a>'; }).join(''); })() + '</nav>' +
      '<div style="margin-top:24px">' + turns(['I: ' + q.opener]) + '</div>' + sections +
      '<section class="iv-phase" id="recap"><header><span>Last look</span><h2>Before you walk in</h2></header><div class="iv-close"><div><h3>The 60-second version</h3><ul class="iv-60">' +
        d.say.map(function(s){ return '<li>' + fmt(s) + '</li>'; }).join('') + '</ul></div><div><h3>Remember</h3><dl class="iv-nums">' +
        facts.map(function(f){ return '<dt>' + esc(f[0]) + '</dt><dd>' + fmt(f[1]) + '</dd>'; }).join('') + '</dl><h3>What loses marks</h3><ul class="iv-avoid">' +
        q.avoid.map(function(a){ return '<li>' + fmt(a) + '</li>'; }).join('') + '</ul></div></div></section>' +
      '<div class="iv-pager">' + (prev ? link(prev, '← ' + esc(prev.name)) : '<span></span>') +
        (q.own ? '' : '<a class="iv-chip" href="../../' + kind + '/design.html?d=' + q.slug + '">Drills for this design</a>') +
        (next ? link(next, esc(next.name) + ' →') : '<a class="iv-chip" href="../index.html">Back to the shelf</a>') + '</div>';

    // rail and phone picker
    document.getElementById('iv-rail').innerHTML = '<ol>' + questions.map(function(x, n){
      return '<li><a href="' + page + '?q=' + x.slug + '"' + (x === q ? ' aria-current="page"' : '') + ' class="' + (done[kind + ':' + x.slug] ? 'done' : '') + '"><b>' + (n + 1) + '</b>' + esc(x.name) + '</a></li>'; }).join('') + '</ol>';
    var pick = document.getElementById('iv-pick');
    pick.innerHTML = questions.map(function(x, n){ return '<option value="' + x.slug + '"' + (x === q ? ' selected' : '') + '>' + (n + 1) + '. ' + esc(x.name) + '</option>'; }).join('');
    pick.onchange = function(){ location.href = page + '?q=' + pick.value; };

    // diagrams
    if (kind === 'hld'){
      Board.mount(document.getElementById('iv-board'), d.flows);
      document.querySelectorAll('.iv-still').forEach(function(s){ var x = d.deep[+s.dataset.i]; Board.still(s, x.diagram, x.step); });
    } else {
      var flows = d.flows.map(function(f){ return Object.assign({}, f, { code: f.code === '@main' ? d.code.src : f.code, file: d.code.file }); });
      UML.mount(document.getElementById('iv-classes'), flows.filter(function(f){ return f.diagram.kind === 'class'; }));
      UML.mount(document.getElementById('iv-flow'), flows.filter(function(f){ return f.diagram.kind === 'seq'; }));
      lib.wireCopy(document);
    }

    // revised tick
    var tick = document.querySelector('.iv-tick'), id = kind + ':' + q.slug;
    function showTick(){
      tick.setAttribute('aria-pressed', !!done[id]);
      tick.textContent = done[id] ? '✓ Revised' : 'Mark revised';
      document.querySelector('.iv-rail a[aria-current]').classList.toggle('done', !!done[id]);
      document.getElementById('iv-count').textContent = questions.filter(function(x){ return done[kind + ':' + x.slug]; }).length + ' of ' + questions.length + ' revised';
    }
    tick.onclick = function(){ if (done[id]) delete done[id]; else done[id] = 1; write(KEY, done); showTick(); };
    showTick();

    // practice mode
    var mode = document.getElementById('iv-mode'), on = read(MODE, false);
    function showMode(){ document.documentElement.classList.toggle('iv-practice', on); mode.setAttribute('aria-pressed', on); }
    mode.onclick = function(){ on = !on; write(MODE, on); document.querySelectorAll('.iv-hide.open').forEach(function(h){ h.classList.remove('open'); }); showMode(); };
    document.addEventListener('click', function(e){ var b = e.target.closest('.iv-reveal'); if (b) b.parentNode.classList.add('open'); });
    showMode();

    if (location.hash){ var t = document.getElementById(location.hash.slice(1)); if (t) t.scrollIntoView(); }
  };
})();
