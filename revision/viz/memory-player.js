/* Memory stage: the 3D stack and heap beside the code, the console under it. Used by the Java course and the revision notes.
   MemoryRun(host, stages, name); a stage is { title, code, steps: [{ line, text, stack?, heap?, out? }] }; name false leaves the title out.
   See memory-scene.js for the format of stack and heap. */
(function () {
  'use strict';
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  var J = {
    inl: function (s) { return esc(s).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*(.+?)\*\*/g, '<b>$1</b>'); },
    el: function (tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  };

  // The first sentence becomes the headline when it is short; the rest goes below it. No word is dropped.
  function split(t) {
    var re = /[.!?](?=\s+\S)/g, m;
    while ((m = re.exec(t))) {
      var a = t.slice(0, m.index + 1), even = function (s) { return (a.split(s).length - 1) % 2 === 0; };
      if (a.length > 96) break;
      if (even('`') && even('**') && (a.split('(').length === a.split(')').length) && !/\b(e\.g|i\.e|vs|etc)\.$/.test(a)) return [a, t.slice(m.index + 1).trim()];
    }
    return t.length <= 96 ? [t, ''] : ['', t];
  }
  function lines(code) {
    return code.split('\n').map(function (l) { var n = /^\s*/.exec(l)[0].length; return [n / 4, l.slice(n), '']; });
  }
  function asText(s) {
    var w = MemoryScene.words(s), col = function (h, list, none) {
      return '<div><h4>' + h + '</h4>' + (list.length ? list.map(function (x) { return '<p>' + esc(x[0]) + x[1].map(function (v) { return '<br>' + esc((v[0] ? v[0] + ' ' : '') + v[1]); }).join('') + '</p>'; }).join('') : '<p>' + none + '</p>') + '</div>';
    };
    return col('STACK', w.stack, 'no frames yet') + col('HEAP', w.heap, 'empty');
  }

  window.MemoryRun = function (host, stages, name) {
    var tabs = null, run = J.el('div', 'run');
    if (stages.length > 1) {
      tabs = J.el('div', 'tabs');
      stages.forEach(function (st, n) {
        var b = J.el('button', null, esc(st.title)); b.type = 'button';
        b.addEventListener('click', function () { pick(n); });
        tabs.appendChild(b);
      });
      host.appendChild(tabs);
    } else if (name !== false) host.appendChild(J.el('p', 'lead', esc(stages[0].title)));
    host.appendChild(run);
    host.appendChild(J.el('div', 'key',
      '<span><i style="background:var(--tray)"></i>stack frame</span><span><i style="background:var(--ball4)"></i>object</span><span><i style="background:var(--map)"></i>reference</span>' +
      '<span><i style="background:var(--dep)"></i>value</span><span><i style="background:var(--hot)"></i>running or just changed</span><span><i style="background:var(--no)"></i>garbage</span>'));

    function pick(n) {
      var st = stages[n], steps = MemoryScene.fill(st.steps), code = lines(st.code), out = steps.some(function (s) { return s.out; }), tall = 1;
      if (tabs) Array.prototype.forEach.call(tabs.children, function (b, k) { b.setAttribute('aria-pressed', k === n ? 'true' : 'false'); });
      steps.forEach(function (s) { tall = Math.max(tall, s.out.replace(/\n$/, '').split('\n').length); });
      var words = null, con = null;
      Player(run, {
        steps: steps.map(function (s) { var t = split(s.text); return { t: t[0], p: t[1], on: [].concat(s.line || []).map(function (x) { return x - 1; }) }; }),
        code: code, text: st.code, rich: J.inl, count: true, inline: true, lazy: true, plain: true, label: 'Stack and heap at this step',
        make: function (el, main) { main.classList.toggle('wide', MemoryScene.wide(st)); return MemoryScene(el, { steps: st.steps, filled: steps }); },
        fill: function (s, k) {
          if (!words) {
            words = J.el('div', 'asText'); var stage = run.querySelector('.vp-stage'); stage.parentNode.insertBefore(words, stage.nextSibling); run.querySelector('.vp-main').classList.add('memory'); run.querySelector('.vp-vars').remove();
            if (out) { con = J.el('div', 'vp-out'); con.style.minHeight = 'calc(' + tall + ' * 1.5em + 45px)'; con.setAttribute('aria-live', 'polite'); run.querySelector('.vp-code').appendChild(con); }
          }
          words.innerHTML = asText(steps[k]);
          if (con) { var now = steps[k].out, was = k ? steps[k - 1].out : ''; con.innerHTML = '<small>console</small>' + (now.indexOf(was) === 0 ? esc(was) + '<b>' + esc(now.slice(was.length)) + '</b>' : esc(now)); con.scrollTop = con.scrollHeight; }
        }
      });
    }
    pick(0);
  };
})();
