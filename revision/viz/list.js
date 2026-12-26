// A list of problems in groups: search, filters, saved ticks, and a small live 3D preview of the next problem.
// ProblemList({ groups: [{ id, title, intro, clues, items: [{ id, title, diff, text, note, find, mine }] }], url(item), trace(item), key, first, filters, ... })
(function () {
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'), md = s => esc(s).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/==(.+?)==/g, '<b>$1</b>');
  const DIFF = { E: 'Easy', M: 'Medium', H: 'Hard' }, $ = i => document.getElementById(i);
  window.ProblemList = function (o) {
    const all = o.groups.flatMap(g => g.items), root = $('page'); let done = new Set(o.first), filter = '', query = '', hide = false;
    try { const raw = localStorage.getItem(o.key); if (raw) done = new Set(JSON.parse(raw).map(String)); if (o.hideKey) hide = localStorage.getItem(o.hideKey) === '1'; } catch (e) { }
    const store = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { } };
    const card = p => `<article class="pcard" data-id="${esc(p.id)}"><a href="${o.url(p)}"><span class="row"><span class="pill ${p.diff}">${DIFF[p.diff]}</span>${/^\d+$/.test(p.id) ? p.id : ''}${p.mine ? '<span class="pill mine">my code</span>' : ''}</span><strong>${esc(p.title)}</strong><small>${md(p.text)}</small>${p.note ? `<small class="ans">${md(p.note)}</small>` : ''}</a><button type="button" aria-label="Solved: ${esc(p.title)}">✓</button></article>`;
    root.innerHTML = `<section class="band"><div class="in"><nav class="crumb" aria-label="Where you are">${o.links}</nav>
<div id="hero"><div><h1>${o.title}</h1><p class="lead">${o.lead}</p><div class="meter"><span id="count"></span><i id="fill"></i></div><p id="go"></p></div><a id="peek" hidden><div id="mini"></div><span id="cap"></span></a></div>
<div class="tools"><input id="q" type="search" placeholder="Name, number or pattern" aria-label="Search problems">${o.filters.map(f => `<button type="button" data-f="${f[0]}" aria-pressed="false">${f[1]}</button>`).join('')}${o.hideKey ? `<button type="button" id="hide" aria-pressed="${hide}">Hide answers</button>` : ''}</div>
<nav class="jump" aria-label="Jump to a pattern">${o.groups.map(g => `<a href="#${o.prefix}${g.id}">${esc(g.title)}</a>`).join('')}</nav></div></section>
<section class="band" style="padding-top:0"><div class="in">${o.groups.map(g => `<section class="group" id="${o.prefix}${g.id}"><header><div><h2>${esc(g.title)}<small></small></h2><p>${md(g.intro)}</p></div>${g.clues ? `<dl class="clues">${g.clues.map(c => `<div><dt>${md(c[0])}</dt><dd>${md(c[1])}</dd></div>`).join('')}</dl>` : ''}</header><div class="cards">${g.items.map(card).join('')}</div></section>`).join('')}<p class="none" id="none" hidden>No problem matches. Try a shorter word or another filter.</p>${o.foot || ''}</div></section>`;
    const cards = [...root.querySelectorAll('.pcard')], groups = [...root.querySelectorAll('.group')];
    const hay = all.map((p, i) => [p.id, p.title, p.find || '', o.groups.find(g => g.items.includes(p)).title].join(' ').toLowerCase());
    function draw() {
      let shown = 0; const words = query.trim().toLowerCase();
      cards.forEach((c, i) => { const p = all[i], on = done.has(p.id); c.querySelector('button').setAttribute('aria-pressed', on); c.hidden = !((!words || hay[i].includes(words)) && (!filter || (filter === 'todo' ? !on : filter === 'done' ? on : filter === 'mine' ? p.mine : p.diff === filter))); if (!c.hidden) shown++; });
      groups.forEach((g, i) => { const list = o.groups[i].items; g.hidden = ![...g.querySelectorAll('.pcard')].some(c => !c.hidden); g.querySelector('small').textContent = list.filter(p => done.has(p.id)).length + ' of ' + list.length; });
      $('none').hidden = shown > 0; const n = all.filter(p => done.has(p.id)).length; $('count').textContent = n + ' of ' + all.length + ' solved'; $('fill').style.setProperty('--f', n / all.length * 100 + '%');
      document.body.classList.toggle('noans', hide); next();
    }
    root.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.closest('.pcard')) { const id = b.closest('.pcard').dataset.id; done.delete(id) || done.add(id); store(o.key, JSON.stringify([...done])); draw(); }
      else if (b.dataset.f) { filter = filter === b.dataset.f ? '' : b.dataset.f; root.querySelectorAll('[data-f]').forEach(x => x.setAttribute('aria-pressed', x.dataset.f === filter)); draw(); }
      else if (b.id === 'hide') { hide = !hide; store(o.hideKey, hide ? '1' : '0'); b.setAttribute('aria-pressed', hide); draw(); }
      else if (b.id === 'clear' && confirm('Clear all ticks on this list?')) { done = new Set(); store(o.key, '[]'); draw(); }
    });
    $('q').oninput = e => { query = e.target.value; draw(); };
    addEventListener('keydown', e => { if (e.key === '/' && document.activeElement !== $('q')) { e.preventDefault(); $('q').focus(); } });

    // ---- the first problem that is not solved yet, playing by itself ----
    let shownId = null, wait = 0;
    function next() {
      const p = all.find(x => !done.has(x.id)); $('go').innerHTML = p ? `<a class="btn main" href="${o.url(p)}">Next: ${esc(p.title)}</a>` : 'Everything on this list is solved.';
      if (!p) { $('peek').hidden = true; return; } if (p.id === shownId || hide) { $('peek').hidden = hide; if (hide) shownId = null; return; }
      shownId = p.id; clearTimeout(wait); wait = setTimeout(() => preview(p), 250);
    }
    const load = src => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.append(s); });
    let ready = null, timer = 0;
    async function preview(p) {
      if (!matchMedia('(min-width:700px)').matches) return;
      try {
        ready = ready || load('https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js').then(() => load(o.viz + 'stage.js')).then(() => load(o.viz + 'dsa-scene.js')); await ready;
        let t = null; window.TRACE = x => { t = x; }; await load(o.trace(p)); if (shownId !== p.id || !t) return;
        clearInterval(timer); $('mini').innerHTML = ''; $('peek').hidden = false; $('peek').href = o.url(p); const s = window.DsaScene($('mini'), t), still = matchMedia('(prefers-reduced-motion:reduce)').matches, end = Math.min(t.steps.length - 1, 40); let k = still ? Math.floor(end / 2) : 0;
        const show = (n, from) => { s.show(n, from, n > 0); $('cap').textContent = n ? t.steps[n].t : p.title; }; show(k, k);
        if (!still) timer = setInterval(() => { const q = $('peek').getBoundingClientRect(); if (document.hidden || q.bottom < 0 || !document.body.contains($('mini'))) return; const from = k; k = k >= end ? 0 : k + 1; show(k, from); }, 1900);
      } catch (e) { $('peek').hidden = true; }
    }
    draw();
    const at = o.route && o.route(decodeURIComponent(location.hash.slice(1))); const jump = () => { if (at && $(at)) $(at).scrollIntoView({ behavior: 'instant' }); }; jump(); if (document.fonts) document.fonts.ready.then(() => { if (scrollY > 0) jump(); }); if (o.route) addEventListener('hashchange', () => { const x = o.route(decodeURIComponent(location.hash.slice(1))); if (x && $(x)) $(x).scrollIntoView(); });
  };
})();
