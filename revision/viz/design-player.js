// DesignTour(host, flows, opt): the 3D walkthrough of a design. One tab per flow, the scene on the left, and on the right either the
// Java that belongs to the step or the list of steps. Used by the HLD and LLD courses and by the "System design" interview pages.
// opt: fmt(text) -> html, src(flow) -> Java text or '', flow and step to start with, inline (part of a longer page), title (show flow.title), scene (another scene than the usual one), onOpen(n)
(function () {
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const trim = s => String(s || '').replace(/^\n+|\s+$/g, ''), and = a => a.length > 1 ? a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1] : a[0];
  const LEGEND = '<ul class="legend"><li><i class="l tri"></i>extends</li><li><i class="l tri dash"></i>implements</li><li><i class="l dia"></i>owns (composition)</li><li><i class="l dia0"></i>has (aggregation)</li><li><i class="l"></i>uses (association)</li><li><i class="l dep dash"></i>depends on</li></ul>';

  // what the step list says under its title when a step has no text of its own for the caption
  function caption(f, s, k, label) {
    const add = f.progressive ? (s.add || []).map(label) : [], path = (s.dots || []).reduce((a, x) => { if (a[a.length - 1] !== x.from) a.push(x.from); a.push(x.to); return a; }, []).map(label);
    return [add.length && k ? `New: ${and(add)}.` : '', path.length ? `Follow the message: ${path.join(' → ')}.` : (s.on || []).length ? `Lit up: ${s.on.map(label).join(', ')}.` : (s.bad || []).length ? `In trouble: ${s.bad.map(label).join(', ')}.` : ''].filter(Boolean).join(' ');
  }

  // the same picture in words, for screen readers and for browsers without 3D
  function words(f) {
    const d = f.diagram, li = a => a.filter(Boolean).map(x => `<li>${x}</li>`).join(''), id = Object.fromEntries([...(d.nodes || []), ...(d.classes || []), ...(d.parts || [])].map(x => [x.id, x.label || x.name]));
    if (d.kind === 'class') return li(d.classes.map(c => `${c.stereo ? `<i>«${esc(c.stereo)}»</i> ` : ''}<b>${esc(c.name)}</b> ${[...(c.fields || []), ...(c.methods || [])].map(x => `<span>${esc(x)}</span>`).join(' ')}`)) + li((d.rels || []).map(r => `${esc(id[r.from])} ${r.type} ${esc(id[r.to])} ${[r.fm, r.label, r.tm].filter(Boolean).map(x => `<span>${esc(x)}</span>`).join(' ')}`));
    if (d.kind === 'seq') return li(d.msgs.map((m, k) => `${k + 1}. ${esc(id[m.from])} to ${esc(id[m.to])}: <span>${esc(m.label)}</span>`));
    return li(d.nodes.map(n => `<b>${esc(n.label)}</b> <span>${esc(n.sub || '')}</span>`)) + li(d.edges.map(e => e[2] && e[2].label ? `${esc(id[e[0]])} to ${esc(id[e[1]])}: <span>${esc(e[2].label)}</span>` : '')) + li(f.steps.flatMap(s => [...(s.anno || []).map(a => `${esc(id[a.node])}: <span>${esc(a.text)}</span>`), ...Object.entries(s.set || {}).map(([k, v]) => `${esc(id[k])}: <span>${esc(v.label || '')}</span> <span>${esc(v.sub || '')}</span>`)]));
  }

  window.DesignTour = function (host, flows, opt = {}) {
    const fmt = opt.fmt || esc, many = flows.length > 1; let player = null;
    host.classList.add('tour');
    host.innerHTML = (many ? `<div class="seg flows" role="group" aria-label="Choose what to watch">${flows.map((f, n) => `<button type="button" class="tab" data-tab="${n}">${esc(f.name)}</button>`).join('')}</div>` : '') + (opt.title ? '<p class="lead flowname"></p>' : '') + '<div class="run3d"></div><ul class="sr said" aria-label="The picture in words"></ul>' + (flows.some(f => f.diagram.kind === 'class') ? LEGEND : '');
    const run = host.querySelector('.run3d'), legend = host.querySelector('.legend');
    if (many) host.firstChild.onclick = e => { const b = e.target.closest('[data-tab]'); if (b) open(+b.dataset.tab, 0); };

    function open(n, step) {
      const f = flows[n], kind = f.diagram.kind, seq = kind === 'seq', uml = seq || kind === 'class', src = trim(opt.src ? opt.src(f) : f.code), lines = src ? src.split('\n') : null, last = n === flows.length - 1;
      const raw = seq ? f.diagram.msgs.map((m, k) => ({ title: m.title || `${k + 1}. ${m.label}`, text: m.text || '', code: m.code })) : f.steps, name = Object.fromEntries((f.diagram.nodes || []).map(x => [x.id, x.label])), label = x => name[x] || x;
      const where = list => (list || []).map(c => typeof c === 'number' ? c - 1 : lines.findIndex(l => l.includes(c))).filter(x => x >= 0);
      host.querySelectorAll('.flows [data-tab]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.tab === n)); if (legend) legend.hidden = kind !== 'class'; if (opt.title) host.querySelector('.flowname').textContent = f.title || '';
      const steps = raw.map((s, k) => lines ? { t: s.title, p: s.text || '', on: where(s.code), wait: 2600 + (s.text || '').length * 24 } : { t: s.title, p: uml ? '' : caption(f, s, k, label), wait: Math.max(3200 + (s.text || '').length * 26, (s.dots || []).length * 1200 + 2600) });
      const text = s => { const pf = /^\*\*Problem:\*\*\s*([\s\S]*?)\s*\*\*Fix:\*\*\s*([\s\S]*)$/.exec(s.text || ''); return pf ? `<p><em class="bad">Problem</em>${fmt(pf[1])}</p><p><em class="fix">Fix</em>${fmt(pf[2])}</p>` : s.text ? `<p>${fmt(s.text)}</p>` : ''; };
      const hops = s => (s.dots || []).length ? `<ul>${s.dots.map(x => `<li class="k-${x.kind || 'req'}"><span>${esc(label(x.from))} → ${esc(label(x.to))}</span>${x.label ? `<code>${esc(x.label)}</code>` : ''}</li>`).join('')}</ul>` : '';
      const side = lines ? undefined : `<div class="vp-code plan"><div class="vp-bar"><span>${esc(f.title)}</span></div><ol class="planlist">${raw.map((s, k) => `<li><button type="button" data-step="${k}"><b>${k + 1}</b>${esc(s.title)}</button><div>${text(s)}${hops(s)}</div></li>`).join('')}</ol></div>`;
      const list = () => run.querySelector('.planlist');
      player = window.Player(run, {
        steps, code: lines && lines.map(l => { const q = /^ */.exec(l)[0].length; return [q / 4, l.trim(), '']; }), vars: null, text: src, side, start: step || 0, rich: fmt, label: f.title, inline: opt.inline, lazy: opt.inline, count: opt.inline && !!lines,
        again: last ? 'Start again' : 'Next: ' + flows[n + 1].name, onEnd: last ? null : () => { open(n + 1, 0); return true; },
        make(el, main) { main.classList.add(lines ? 'lld' : 'hld'); return (opt.scene || (kind === 'class' ? ClassScene : seq ? CallScene : BoardScene))(el, f, { onHop(k) { run.querySelectorAll('.planlist>.on ul li').forEach((x, j) => x.classList.toggle('now', j === k)); } }); },
        fill: lines ? null : (s, k) => {
          const box = list(); [...box.children].forEach((x, j) => { x.classList.toggle('on', j === k); x.classList.toggle('past', j < k); if (j === k) x.firstChild.setAttribute('aria-current', 'step'); else x.firstChild.removeAttribute('aria-current'); });
          const c = box.children[k], a = c.offsetTop - box.offsetTop; if (a < box.scrollTop || a + c.offsetHeight > box.scrollTop + box.clientHeight) box.scrollTop = Math.max(0, a - 6);
        }
      });
      if (lines && f.file) run.querySelector('.vp-bar span').textContent = f.file;
      if (list()) list().onclick = e => { const b = e.target.closest('[data-step]'); if (b) player.go(+b.dataset.step); };
      if (player.view && !calm) player.view.show(player.at(), player.at(), true);
      host.querySelector('.said').innerHTML = words(f); if (opt.onOpen) opt.onOpen(n); return player;
    }
    open(Math.min(opt.flow || 0, flows.length - 1), opt.step || 0);
    return { open, get player() { return player; } };
  };

  // one picture without steps, for example inside a deep dive
  window.DesignStill = function (host, diagram, step) {
    host.classList.add('still3d'); const el = document.createElement('div'), sr = document.createElement('ul'); el.className = 'vp-stage'; sr.className = 'sr'; sr.innerHTML = words({ diagram, steps: [step || {}] }); host.replaceChildren(el, sr);
    Mount(el, box => BoardScene(box, { diagram, steps: [Object.assign({ title: '', text: '' }, step)] })).show(0, 0, false);
  };
})();
