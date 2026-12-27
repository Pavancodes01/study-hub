// The revision notes: top bar, contents strip, copy buttons, coloured Java, and the 3D animations.
// <div class="anim" data-anim="java:hashmap:1"></div> plays an animation. The first word says where its data lives:
//   java:<lesson>[:stage]  java/data/lessons      own code with the stack and the heap
//   dsa:<structure>        dsa/data/structures    the demo of that data structure
//   hld:<concept>          hld/data/concepts      requests that travel between boxes
//   own:<name>             viz/data/<note>.js     registerAnim({ name: ... }) in one of the three shapes above:
//                          { stages } | { title, sub, code, steps:[{ panels, msg, line, vars }] } | { flows }
// Load this file before the data files.
(function () {
  var S = { java: {}, dsa: {}, hld: {}, own: {} };
  window.registerLesson = function (x) { S.java[x.slug] = x; }; window.registerStructure = function (x) { S.dsa[x.slug] = x; }; window.registerConcept = function (x) { S.hld[x.slug] = x; };
  window.registerAnim = function (o) { Object.keys(o).forEach(function (k) { S.own[k] = o[k]; }); };
  var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); };
  // the inline marks of the course data: `code`, **bold**, ==key words==
  var fmt = function (s) { return esc(s).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/==(.+?)==/g, '<mark>$1</mark>'); };

  function play(el) {
    var a = el.dataset.anim.split(':'), x = S[a[0]][a[1]]; if (!x) { console.error('no animation ' + el.dataset.anim); return; }
    var stages = x.stages && (a[2] ? [x.stages[a[2]]] : x.stages), title = stages && stages.length === 1 ? stages[0].title : x.title;
    if (a[0] === 'dsa') x = x.demo;
    if (x.steps && !stages) { Viz.mountDemo(el, Object.assign({ level: 'h3' }, x)); el.classList.add('anim'); return; }
    var h = document.createElement('h3'), host = document.createElement('div'); h.textContent = title || ''; el.append(h, host);
    if (stages) MemoryRun(host, stages, false); else DesignTour(host, x.flows, { fmt: fmt, inline: true });
  }

  document.addEventListener('DOMContentLoaded', function () {
    Site.bar(document.querySelector('header.top'), Site.shelf('', null, './'), './');
    document.querySelectorAll('.code pre code').forEach(function (c) { if (!c.querySelector('span')) c.innerHTML = Player.paint(c.textContent); });
    document.addEventListener('click', function (e) {
      var b = e.target.closest('.code .copy'); if (!b) return; var t = b.parentNode.querySelector('code').textContent, say = function (x) { b.textContent = x; setTimeout(function () { b.textContent = 'Copy'; }, 1500); };
      var old = function () { var a = document.createElement('textarea'); a.value = t; a.style.cssText = 'position:fixed;opacity:0'; document.body.append(a); a.select(); var ok = false; try { ok = document.execCommand('copy'); } catch (x) { } a.remove(); say(ok ? 'Copied' : 'Select to copy'); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(function () { say('Copied'); }, old); else old();
    });
    document.querySelectorAll('.anim').forEach(play);
    Site.toc();
    var t = location.hash && document.getElementById(decodeURIComponent(location.hash.slice(1))), go = function () { if (t) t.scrollIntoView(); }; go(); if (document.fonts) document.fonts.ready.then(go);
  });
})();
