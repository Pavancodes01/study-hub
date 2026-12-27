// Data pictures for pages: the DSA course and the revision notes. They are drawn in 3D by panel-scene.js, which also lists the panel types.
// A step is { panels:[...], msg, line, ok, vars:{} }.
//   Viz.still(host, panels)   one picture
//   Viz.mountDemo(root, demo) steps beside the code; demo: { title, sub, code:[lines], steps, level:'h3' }
//   Viz.live(host) -> show(panels)   a picture that follows a playground
(function(){
  function esc(s){ return String(s === undefined || s === null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function fmt(s){ return esc(s).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>'); }
  function words(ul, panels){ ul.innerHTML = PanelScene.say(panels).map(function(t){ return '<li>' + esc(t) + '</li>'; }).join(''); }
  function size(panels){ return 'n' + Math.min(3, (panels || []).filter(function(p){ return !(p.type === 'text' && p.text.length < 30); }).length || 1); }
  // Without WebGL the words take the place of the picture.
  function box(host, panels){
    var el = document.createElement('div'), ul = document.createElement('ul');
    el.className = 'vp-stage'; ul.className = 'sr words'; host.classList.add('panels3d', size(panels));
    el.addEventListener('no3d', function(){ host.classList.add('no3d'); });
    host.appendChild(el); host.appendChild(ul); words(ul, panels);
    return { el: el, ul: ul };
  }

  function still(host, panels){
    var b = box(host, panels);
    Mount(b.el, function(el){ return PanelScene(el, [{ panels: panels }]); }).show(0, 0, false);
  }

  function live(host){
    var b = null, view = null, cur;
    return function(panels){
      cur = panels;
      if (!b){ b = box(host, panels); view = Mount(b.el, function(el){ return PanelScene(el, [{ panels: cur }]); }); view.show(0, 0, false); return; }
      words(b.ul, panels);
      if (view.live) view.live.update(panels);
    };
  }

  function mountDemo(root, demo){
    var code = demo.code || [], steps = typeof demo.steps === 'function' ? demo.steps() : demo.steps, names = [], h = demo.level || 'h2';
    steps.forEach(function(s){ Object.keys(s.vars || {}).forEach(function(k){ if (names.indexOf(k) < 0) names.push(k); }); });
    var wide = names.map(function(k){ return steps.some(function(s){ return s.vars && String(s.vars[k] === undefined ? '' : s.vars[k]).length > 9; }) ? 1 : 0; });
    var most = steps.reduce(function(a, s){ return s.panels.length > a.length ? s.panels : a; }, []);
    root.className = 'demo';
    root.innerHTML = '<' + h + '>' + esc(demo.title) + '</' + h + '>' + (demo.sub ? '<p class="lead">' + fmt(demo.sub) + '</p>' : '') + '<div class="run"></div><ul class="sr words"></ul>';
    var ul = root.querySelector('.words');
    root.addEventListener('no3d', function(){ root.classList.add('no3d'); });
    Player(root.querySelector('.run'), {
      steps: steps.map(function(s){
        return { t: '', p: s.msg || '', on: s.line === null || s.line === undefined ? [] : [].concat(s.line), m: 0, wait: 1500 + String(s.msg || '').length * 24,
          v: names.map(function(k){ var x = s.vars && s.vars[k]; return x === undefined ? '–' : String(x); }) };
      }),
      code: code.length ? code.map(function(l){ var d = /^ */.exec(l)[0].length; return [d / 2, l.slice(d), '']; }) : null, text: code.join('\n'),
      vars: names.length ? [names.map(function(k, i){ return [k, wide[i]]; })] : null,
      rich: fmt, count: true, lazy: true, inline: true, label: 'The data at this step: ' + demo.title,
      make: function(el, main){ main.classList.add('panels3d', size(most)); return PanelScene(el, steps); },
      fill: function(_, i){ words(ul, steps[i].panels); }
    });
  }

  window.Viz = { still: still, live: live, mountDemo: mountDemo };
})();
