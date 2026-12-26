// System design questions: a list, and one page per question (?q=slug) with a 3D walkthrough on top and the 45-minute interview below.
// Facts, diagrams and code come from hld/data/designs or lld/data/designs (plus data/ here);
// the conversation comes from data/interview-hld.js or data/interview-lld.js.
(function () {
  const designs = {}; window.registerDesign = d => { designs[d.slug] = d; };

  // Interview layout: [id, title, minutes]
  const PHASES = {
    hld: [['clarify', 'Clarify the scope', 5], ['estimate', 'Quick numbers', 5], ['api', 'API and data', 5], ['design', 'Draw the design', 12], ['deep', 'Deep dive', 13], ['wrap', 'Wrap up', 5]],
    lld: [['clarify', 'Clarify the scope', 5], ['classes', 'Entities and classes', 10], ['flow', 'Walk one flow', 5], ['code', 'Write the code', 15], ['deep', 'Follow-ups', 7], ['wrap', 'Wrap up', 3]]
  };
  const WORDS = {
    hld: { title: 'System design', lead: 'Ten common questions. Each has its own page: the architecture grows block by block in 3D, then the 45-minute interview runs below it, with what they ask, what you answer, the numbers and the trade-offs.' },
    lld: { title: 'Object design', lead: 'Ten common questions. Each has its own page: the classes and one call flow play in 3D beside Java that compiles, then the 45-minute interview runs below, with follow-ups and code for the likely extension.' }
  };
  const KEY = 'sysdesign-revised-v1', MODE = 'sysdesign-practice-v1', read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } }, write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } };
  const { esc, md: fmt, paint } = window.Player, $ = i => document.getElementById(i), trim = s => s.replace(/^\n+|\s+$/g, '');

  // ---- small pieces of markup ----
  const list = a => `<ul>${a.map(x => `<li>${fmt(x)}</li>`).join('')}</ul>`, paras = a => [].concat(a).map(x => `<p>${fmt(x)}</p>`).join('');
  const table = (head, rows) => `<div class="scroll"><table><thead><tr>${head.map(h => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(c => `<td>${fmt(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  const answer = body => `<div class="ans"><button class="show" type="button">Show answer</button><div class="body">${body}</div></div>`;
  // 'I: …' is the interviewer, 'Y: …' is you
  const face = you => `<i class="face${you ? ' you' : ''}" aria-hidden="true"></i>`;
  const talk = lines => (lines || []).map(t => { const you = t[0] === 'Y', say = `<div class="say"><span class="sr">${you ? 'You' : 'Interviewer'}: </span>${fmt(t.slice(3))}</div>`; return `<div class="turn${you ? ' you' : ''}">${face(you)}${you ? answer(say) : say}</div>`; }).join('');

  window.startInterview = function (kind, questions) {
    const page = kind + '-top10.html', other = kind === 'hld' ? 'lld' : 'hld', done = read(KEY, {}), slug = new URLSearchParams(location.search).get('q'), q = questions.find(x => x.slug === slug), root = $('page');
    const code = src => `<div class="copybox"><button class="copy" type="button">Copy</button><pre class="src"><code>${kind === 'lld' ? paint(trim(src)) : esc(trim(src))}</code></pre></div>`, plain = t => `<pre class="src"><code>${esc(trim(t))}</code></pre>`;
    const count = () => questions.filter(x => done[kind + ':' + x.slug]).length, link = x => page + '?q=' + x.slug;
    document.addEventListener('click', async e => {
      const b = e.target.closest('.show,.copy'); if (!b) return; if (b.classList.contains('show')) { b.parentNode.classList.add('open'); return; }
      try { await navigator.clipboard.writeText(b.parentNode.querySelector('code').textContent); b.textContent = 'Copied'; } catch (x) { b.textContent = 'Select it'; } setTimeout(() => { b.textContent = 'Copy'; }, 1600);
    });

    // ================= the list =================
    if (!q) {
      const w = WORDS[kind]; document.title = w.title + ' interviews in 3D';
      root.innerHTML = `<section class="band"><div class="in"><nav class="crumb" aria-label="Where you are"><a href="../index.html">← Revision shelf</a><span class="sp"></span><span class="seg pick"><a href="hld-top10.html"${kind === 'hld' ? ' aria-current="page"' : ''}>HLD top 10</a><a href="lld-top10.html"${kind === 'lld' ? ' aria-current="page"' : ''}>LLD top 10</a></span></nav>
<div id="hero"><div><h1>${w.title}</h1><p class="lead">${w.lead}</p><div class="meter"><span id="count"></span><i id="fill"></i></div><p id="go"></p></div><a id="peek" hidden><div id="mini"></div><span id="cap"></span></a></div>
<div class="cards wide">${questions.map((x, i) => `<article class="pcard" data-id="${x.slug}"><a href="${link(x)}"><span class="num">${i + 1}</span><strong>${esc(x.name)}</strong><small>${fmt(x.tests)}</small></a><button type="button" aria-label="Revised: ${esc(x.name)}">✓</button></article>`).join('')}</div></div></section>`;
      let shown = null, timer = 0;
      const draw = () => {
        root.querySelectorAll('.pcard').forEach(c => c.querySelector('button').setAttribute('aria-pressed', !!done[kind + ':' + c.dataset.id])); $('count').textContent = `${count()} of ${questions.length} revised`; $('fill').style.setProperty('--f', count() / questions.length * 100 + '%');
        const n = questions.find(x => !done[kind + ':' + x.slug]) || questions[0]; $('go').innerHTML = `<a class="btn main" href="${link(n)}">Next: ${esc(n.name)}</a>`; if (shown !== n.slug) { shown = n.slug; clearInterval(timer); peek(n); }
      };
      function peek(n) {
        if (!matchMedia('(min-width:700px)').matches || !window.THREE) return; const f = designs[n.slug].flows[0]; $('mini').innerHTML = ''; $('peek').hidden = false; $('peek').href = link(n);
        try { const s = (kind === 'hld' ? BoardScene : ClassScene)($('mini'), f), still = matchMedia('(prefers-reduced-motion:reduce)').matches; let k = still ? f.steps.length - 1 : 0; const show = (a, b, move) => { s.show(a, b, move); $('cap').textContent = f.steps[a].title; }; show(k, k, !still); if (!still) timer = setInterval(() => { if (document.hidden || $('peek').getBoundingClientRect().bottom < 0) return; const from = k; k = (k + 1) % f.steps.length; show(k, k ? from : 0, true); }, 5200); } catch (e) { $('peek').hidden = true; }
      }
      root.addEventListener('click', e => { const b = e.target.closest('.pcard button'); if (!b) return; const id = kind + ':' + b.closest('.pcard').dataset.id; if (done[id]) delete done[id]; else done[id] = 1; write(KEY, done); draw(); }); draw(); return;
    }

    // ================= one question =================
    const d = designs[q.slug], i = questions.indexOf(q), prev = questions[i - 1], next = questions[i + 1], phases = PHASES[kind], id = kind + ':' + q.slug, facts = d.numbers || d.facts; document.title = q.name + ' · ' + kind.toUpperCase() + ' interview';
    const flows = d.flows.map(f => ({ ...f })); (d.deep || []).forEach(x => { if (x.diagram) { x.tab = flows.length; flows.push({ name: x.name, title: x.step.title, diagram: x.diagram, steps: [{ ...x.step, text: [].concat(x.text)[0] }] }); } });
    const probes = () => `<h3>Rapid-fire follow-ups</h3><div class="talk">${talk(d.probe.flatMap(p => ['I: ' + p[0], 'Y: ' + [].concat(p[1]).join(' ')]))}</div>`;
    const deepItems = items => `<div class="deep">${items.map((x, n) => `<details${n ? '' : ' open'}><summary>${esc(x.name)}</summary><div>${paras(x.text)}${x.tab ? `<button type="button" class="btn tab" data-tab="${x.tab}">Watch it in 3D</button>` : ''}${x.code ? code(x.code) : ''}${x.expect ? `<p class="out">Prints</p>${plain(x.expect)}` : ''}</div></details>`).join('')}</div>`;
    const reqs = (title, later) => answer(`<h3>Write this in the corner of the board</h3><div class="cols"><div><h4>Must do</h4>${list(d.reqs.func)}</div><div><h4>Qualities</h4>${list(d.reqs.nonfunc)}</div><div><h4>${title}</h4>${list(later)}</div></div>`);
    const body = kind === 'hld' ? {
      clarify: () => reqs('Out of scope for now', d.reqs.later),
      estimate: () => answer(`<h3>Assume</h3>${list(d.estimate.assume)}${table(['What', 'Math', 'Result'], d.estimate.rows)}<p class="so">${fmt(d.estimate.so)}</p>`),
      api: () => answer(`<h3>API</h3><div class="apis">${d.api.map(a => `<div class="api"><p class="sig"><b>${esc(a[0])}</b>${esc(a[1])}</p><p>${fmt(a[2])}</p>${a[3] ? code(a[3]) : ''}</div>`).join('')}</div><h3>Data model</h3>${d.dataLead ? `<p>${fmt(d.dataLead)}</p>` : ''}${d.data.map(t => `<h4><code>${esc(t.name)}</code> in ${esc(t.store)}</h4>${table(['Field', 'Type', 'Why'], t.cols)}`).join('')}`),
      design: () => answer(`<h3>What to say while you draw</h3><ol class="how">${d.hld.map(x => `<li><span>${fmt(x)}</span></li>`).join('')}</ol><p class="again"><a class="btn" href="#top">Step through the board again</a></p>`),
      deep: () => answer(`<h3>The deep dives to have ready</h3>${deepItems(d.deep)}`) + probes(),
      wrap: () => answer(`<h3>What breaks first, and the fix</h3>${table(['Bottleneck', 'Fix'], d.bottlenecks)}<h3>Trade-offs you made</h3>${table(['Decision', 'Chose', 'Because', 'Gave up'], d.tradeoffs)}`)
    } : {
      clarify: () => reqs('Out of scope for now', d.reqs.out),
      classes: () => answer(`<h3>Nouns become classes</h3>${table(['Noun', 'Becomes', 'Responsible for'], d.entities)}<div class="notes">${paras(d.diagramNotes)}</div><h3>Patterns, and why each one is here</h3>${table(['Pattern', 'Where', 'Why'], d.patterns)}<p class="again"><button type="button" class="btn tab" data-tab="0">Step through the class diagram</button></p>`),
      flow: () => answer(`<div class="notes">${paras(d.flowNotes)}</div><p class="again">${flows.map((f, n) => f.diagram.kind === 'seq' ? `<button type="button" class="btn tab" data-tab="${n}">Play: ${esc(f.name)}</button>` : '').join('')}</p>`),
      code: () => answer(`<h3>Full solution: <code>${esc(d.code.file)}</code></h3>${code(d.code.src)}<p class="out">Prints</p>${plain(d.code.expect)}`),
      deep: () => (q.extra ? answer(`<h3>Code for the likely extension</h3>${deepItems(q.extra)}`) : '') + probes() + answer(`<h3>Thread safety</h3>${table(['Risk', 'How the design handles it'], d.concurrency)}<h3>What if they change the requirements?</h3>${table(['New requirement', 'Change'], d.extensions)}`),
      wrap: () => ''
    };
    let min = 0; const anchor = x => x === 'code' ? 'write' : x, plan = phases.map(p => ({ key: p[0], id: anchor(p[0]), title: p[1], len: p[2], span: `${min}–${min += p[2]} min` })), tone = ['coral', 'paper', 'sky'];
    root.innerHTML = `<section class="band" id="top"><div class="in"><nav class="crumb" aria-label="Where you are"><a href="${page}">← ${kind.toUpperCase()} top 10</a><span class="where">${i + 1} of ${questions.length}</span><span class="sp"></span>${prev ? `<a href="${link(prev)}">Previous</a>` : ''}${next ? `<a href="${link(next)}">Next</a>` : ''}</nav>
<div id="head"><div><h1>${esc(q.name)}</h1><p><b>What they really test:</b> ${fmt(q.tests)}</p></div><div id="set"><button type="button" id="quiz">Practice: hide answers</button><button type="button" id="tick"></button></div></div>
${flows.length > 1 ? `<div class="seg flows" role="group" aria-label="Choose what to watch">${flows.map((f, n) => `<button type="button" class="tab" data-tab="${n}">${esc(f.name)}</button>`).join('')}</div>` : ''}
<div id="cover" hidden><p>Draw your own ${kind === 'hld' ? 'board' : 'class diagram'} first, then compare.</p><button type="button" class="btn" id="open">Show the 3D ${kind === 'hld' ? 'board' : 'diagram'}</button></div><div id="play3d"></div>
${kind === 'lld' ? `<ul class="legend" id="legend"><li><i class="l tri"></i>extends</li><li><i class="l tri dash"></i>implements</li><li><i class="l dia"></i>owns (composition)</li><li><i class="l dia0"></i>has (aggregation)</li><li><i class="l"></i>uses (association)</li><li><i class="l dep dash"></i>depends on</li></ul>` : ''}</div></section>
<section class="band paper talkband"><div class="in"><div class="phase"><header><h2>The interview</h2><p>45 minutes, step by step</p></header><div class="talk">${talk(['I: ' + q.opener])}</div></div>
<nav class="clock" aria-label="45-minute plan">${plan.map((p, n) => `<a href="#${p.id}" style="flex-grow:${p.len}" class="c${n % 3}"><b>${p.title}</b><span>${p.span}</span></a>`).join('')}</nav></div></section>
${plan.map((p, n) => { const extra = body[p.key](); return `<section class="band ${tone[n % 3]} talkband" id="${p.id}"><div class="in"><div class="phase"><header><h2>${p.title}</h2><p>${p.span}</p></header><div class="talk">${talk(q[p.key])}</div></div>${extra}</div></section>`; }).join('')}
<section class="band coral talkband" id="recap"><div class="in"><h2>Before you walk in</h2><div class="last"><div><h3>The 60-second version</h3><ol class="how">${d.say.map(s => `<li><span>${fmt(s)}</span></li>`).join('')}</ol></div><div><h3>Remember</h3><dl class="nums">${facts.map(f => `<div><dt>${esc(f[0])}</dt><dd>${fmt(f[1])}</dd></div>`).join('')}</dl><h3>What loses marks</h3><ul class="avoid">${q.avoid.map(a => `<li>${fmt(a)}</li>`).join('')}</ul></div></div></div></section>
<section class="band"><div class="in"><nav class="pn" aria-label="More questions">${prev ? `<a href="${link(prev)}"><small>← Previous</small>${esc(prev.name)}</a>` : ''}${next ? `<a class="nx" href="${link(next)}"><small>Next →</small>${esc(next.name)}</a>` : `<a class="nx" href="${page}"><small>That was the last one</small>Back to the list</a>`}</nav>${q.own ? '' : `<p class="foot"><a href="../../${kind}/design.html?d=${q.slug}">Drills for this design</a></p>`}</div></section>`;

    // ---- the 3D walkthrough: one player, one tab per flow ----
    const src = kind === 'lld' ? trim(d.code.src).split('\n') : null, lines = src && src.map(l => { const n = /^ */.exec(l)[0].length; return [n / 4, l.trim(), '']; });
    const names = f => Object.fromEntries((f.diagram.nodes || []).map(n => [n.id, n.label]));
    const where = list => (list || []).map(c => typeof c === 'number' ? c - 1 : src.findIndex(l => l.includes(c))).filter(n => n >= 0);
    function open(n, step) {
      const f = flows[n], sc = f.diagram.kind, seq = sc === 'seq', raw = seq ? f.diagram.msgs.map((m, k) => ({ title: m.title || `${k + 1}. ${m.label}`, text: m.text || '', code: m.code })) : f.steps, name = names(f), label = x => name[x] || x;
      root.querySelectorAll('.flows [data-tab]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.tab === n)); if ($('legend')) $('legend').hidden = seq; const last = n === flows.length - 1;
      const steps = raw.map((s, k) => {
        if (src) return { t: s.title, p: s.text || '', on: where(s.code), wait: 2600 + (s.text || '').length * 24 };
        const add = f.progressive ? (s.add || []).map(label) : [], path = (s.dots || []).reduce((a, x) => { if (a[a.length - 1] !== x.from) a.push(x.from); a.push(x.to); return a; }, []).map(label);
        return { t: s.title, p: [add.length && k ? `New: ${add.length > 1 ? add.slice(0, -1).join(', ') + ' and ' + add[add.length - 1] : add[0]}.` : '', path.length ? `Follow the message: ${path.join(' → ')}.` : (s.on || []).length ? `Lit up: ${s.on.map(label).join(', ')}.`  : (s.bad || []).length ? `In trouble: ${s.bad.map(label).join(', ')}.` : ''].filter(Boolean).join(' '), wait: Math.max(3200 + s.text.length * 26, (s.dots || []).length * 1200 + 2600) };
      });
      const side = src ? undefined : `<div class="vp-code plan"><div class="vp-bar"><span>${esc(f.title)}</span></div><ol id="plan">${raw.map((s, k) => { const pf = /^\*\*Problem:\*\*\s*([\s\S]*?)\s*\*\*Fix:\*\*\s*([\s\S]*)$/.exec(s.text); return `<li><button type="button" data-step="${k}"><b>${k + 1}</b>${esc(s.title)}</button><div>${pf ? `<p><em class="bad">Problem</em>${fmt(pf[1])}</p><p><em class="fix">Fix</em>${fmt(pf[2])}</p>` : `<p>${fmt(s.text)}</p>`}${(s.dots || []).length ? `<ul>${s.dots.map(x => `<li class="k-${x.kind || 'req'}"><span>${esc(label(x.from))} → ${esc(label(x.to))}</span>${x.label ? `<code>${esc(x.label)}</code>` : ''}</li>`).join('')}</ul>` : ''}</div></li>`; }).join('')}</ol></div>`;
      const p = window.Player($('play3d'), {
        steps, code: lines, vars: null, text: src ? src.join('\n') : '', side, start: step || 0, rich: fmt, label: f.title, again: last ? 'Start again' : 'Next: ' + flows[n + 1].name, onEnd: last ? null : () => { open(n + 1, 0); return true; },
        make(el, main) { main.classList.add(src ? 'lld' : 'hld'); return (sc === 'class' ? ClassScene : seq ? CallScene : BoardScene)(el, f, { onHop(k) { const li = document.querySelectorAll('#plan>.on ul li'); li.forEach((x, j) => x.classList.toggle('now', j === k)); } }); },
        fill: src ? null : (s, k) => { const box = $('plan'); [...box.children].forEach((x, j) => { x.classList.toggle('on', j === k); x.classList.toggle('past', j < k); if (j === k) x.firstChild.setAttribute('aria-current', 'step'); else x.firstChild.removeAttribute('aria-current'); }); const c = box.children[k], a = c.offsetTop - box.offsetTop; if (a < box.scrollTop || a + c.offsetHeight > box.scrollTop + box.clientHeight) box.scrollTop = Math.max(0, a - 6); }
      });
      if ($('plan')) $('plan').onclick = e => { const b = e.target.closest('[data-step]'); if (b) p.go(+b.dataset.step); };
      if (p.view && !matchMedia('(prefers-reduced-motion:reduce)').matches) p.view.show(p.at(), p.at(), true);
      return p;
    }
    root.addEventListener('click', e => { const b = e.target.closest('[data-tab]'); if (!b) return; if (!$('cover').hidden) reveal(); open(+b.dataset.tab, 0); if (!b.closest('.flows')) $('top').scrollIntoView(); });

    // ---- practice mode hides the answers and the board until asked ----
    let quiz = read(MODE, false), started = false; const params = new URLSearchParams(location.search), first = +params.get('flow') || 0, at = +params.get('step') || 0;
    const reveal = () => { $('cover').hidden = true; $('play3d').hidden = false; if (!started) { started = true; open(Math.min(first, flows.length - 1), at); } };
    function mode() { document.documentElement.classList.toggle('quiz', quiz); $('quiz').setAttribute('aria-pressed', quiz); root.querySelectorAll('.ans.open').forEach(x => x.classList.remove('open')); $('cover').hidden = !quiz; $('play3d').hidden = quiz; if ($('legend')) $('legend').hidden = quiz; if (!quiz) reveal(); }
    $('quiz').onclick = () => { quiz = !quiz; write(MODE, quiz); mode(); }; $('open').onclick = () => { started = false; reveal(); }; mode();
    const tick = () => { $('tick').setAttribute('aria-pressed', !!done[id]); $('tick').textContent = done[id] ? '✓ Revised' : 'Mark revised'; }; $('tick').onclick = () => { if (done[id]) delete done[id]; else done[id] = 1; write(KEY, done); tick(); }; tick();
    if (location.hash === '#code') location.replace('#write'); // older links: that id is the code panel now
    if (location.hash.length > 1) { const t = $(location.hash.slice(1)); if (t) { t.scrollIntoView({ behavior: 'instant' }); if (document.fonts) document.fonts.ready.then(() => t.scrollIntoView({ behavior: 'instant' })); } }
  };
})();
