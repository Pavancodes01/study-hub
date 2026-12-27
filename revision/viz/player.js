// Steps through a list of moments beside the code: Next, Back, scrub, play, arrow keys.
// Player({ steps, code: [[indent, code, comment]], vars, text, title, make(el) -> { show(to, from, animate), simple } })
(function () {
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const KW = /^(abstract|boolean|break|byte|case|catch|char|class|continue|default|do|double|else|enum|extends|final|finally|float|for|if|implements|import|instanceof|int|interface|long|new|private|protected|public|return|static|super|switch|synchronized|this|throw|throws|try|var|void|while|record|sealed|permits)$/;
  const paint = s => { let out = ''; const re = /(\/\/.*)|("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])+')|(@?[A-Za-z_$][\w$]*)|([\s\S])/g; let m; while ((m = re.exec(s))) out += m[1] ? `<em>${esc(m[1])}</em>` : m[2] ? `<s>${esc(m[2])}</s>` : m[3] ? KW.test(m[3]) ? `<u>${m[3]}</u>` : /^[A-Z]/.test(m[3]) ? `<i>${m[3]}</i>` : m[3] : esc(m[4]); return out; };
  const ICON = {
    play: '<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M7 4.500v15a1 1 0 0 0 1.500.9l12-7.500a1 1 0 0 0 0-1.700l-12-7.500A1 1 0 0 0 7 4.500z"/></svg>',
    pause: '<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><rect x="5" y="4" width="5" height="16" rx="1.500"/><rect x="14" y="4" width="5" height="16" rx="1.500"/></svg>',
    back: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>'
  };
  const HTML = side => `<div class="vp-main"><div class="vp-stage" role="img"></div>${side || '<div class="vp-code"><div class="vp-bar"><span>Java</span><button class="vp-copy" type="button">Copy</button></div><div class="vp-src" tabindex="0" aria-label="Java code"></div><div class="vp-vars"></div></div>'}</div>
<div class="vp-dock"><div class="vp-say" aria-live="polite"></div><div><input class="vp-scrub" type="range" min="0" value="0" aria-label="Step"><div class="vp-ctl"><button class="vp-back" type="button" aria-label="Back one step">${ICON.back}</button><button class="vp-next" type="button">Next step</button><button class="vp-play" type="button" aria-label="Play"></button><button class="vp-speed" type="button" aria-label="Playing speed">1×</button></div></div></div>`;

  // Several players can share a page. Arrow keys go to the one used last, or else to the one that fills most of the screen.
  const all = new Set(); let used = null;
  const seen = p => { const q = p.host.getBoundingClientRect(); return Math.min(q.bottom, innerHeight) - Math.max(q.top, 0); };
  const active = () => { all.forEach(p => { if (!p.host.isConnected) p.close(); }); if (used && all.has(used) && seen(used) > 120) return used; return [...all].sort((a, b) => seen(b) - seen(a))[0]; };
  const strip = () => { const t = document.querySelector('.toc'); return t ? t.offsetHeight : 0; }; // a contents strip that stays at the top
  // o.fill(step, index) can write its own side panel instead of code and variables.
  window.Player = function (host, o) {
    all.forEach(p => { if (p.host === host || !p.host.isConnected) p.close(); else p.stop(); }); host.innerHTML = HTML(o.side); const $ = i => host.querySelector('.vp-' + i), { steps } = o; let at = 0, timer = 0, rate = 1, view = null; const me = { stop, host, close() { clearTimeout(timer); timer = 0; all.delete(me); if (view && view.stage && view.stage.dispose) view.stage.dispose(); view = null; } }; all.add(me);
    host.onpointerdown = host.onfocusin = () => { used = me; };
    $('stage').setAttribute('aria-label', o.label || '3D picture of the data at this step');
    if (!o.code && !o.side) $('main').classList.add(o.vars ? 'nocode' : 'solo'); // only values, or only the stage
    const lines = [], src = $('src');
    if (o.code) { src.innerHTML = o.code.map(([d, c, n]) => !c && !n ? '<div class="gap"></div>' : `<div style="--d:${d}">${paint(c.replace(/(\S)\s{2,}/g, '$1 '))}${n ? `${c ? '  ' : ''}<em>// ${esc(n)}</em>` : ''}</div>`).join(''); lines.push(...src.children); }
    // hold the panels at their tallest, so nothing jumps while stepping
    if (o.vars) { let tall = 0; o.vars.forEach(v => { tall = Math.max(tall, Math.ceil(v.filter(x => !x[1]).length / 3) * 3 + v.filter(x => x[1]).length * 2.75); }); $('vars').style.minHeight = `calc(${tall}em + 26px)`; }
    const wait = s => (s.wait ? s.wait : s.q ? 2600 : 1250 + Math.min(1900, ((s.t || '').length + (s.p || '').length) * 13)) / rate;
    function ui() {
      const s = steps[at], end = at === steps.length - 1, prev = steps[at - 1];
      $('say').innerHTML = `${o.count ? `<small>Step ${at + 1} of ${steps.length}</small>` : ''}${s.t ? `<b>${o.rich ? o.rich(s.t) : esc(s.t)}</b>` : ''}<span>${o.rich ? o.rich(s.p) : esc(s.p)}</span>`;
      if (o.code) {
        lines.forEach((l, i) => l.classList.toggle('on', s.on.includes(i)));
        const on = s.on.map(i => lines[i]).filter(Boolean); if (on.length) { const a = Math.min(...on.map(l => l.offsetTop)) - src.offsetTop, b = Math.max(...on.map(l => l.offsetTop + l.offsetHeight)) - src.offsetTop; if (a < src.scrollTop + 8 || b > src.scrollTop + src.clientHeight - 8) src.scrollTo({ top: Math.max(0, (a + b - src.clientHeight) / 2), behavior: at ? 'smooth' : 'auto' }); }
      }
      if (o.vars) $('vars').innerHTML = (o.vars[s.m] || []).map(([n, w], i) => { const v = s.v[i], ch = prev && prev.m === s.m && prev.v[i] !== v; return `<div class="${w ? 'w' : ''}${ch ? ' ch' : ''}${!w && v.length > 7 ? ' sm' : ''}" title="${esc(n + ' = ' + v)}">${esc(n)}<b>${esc(v)}</b></div>`; }).join('');
      if (o.fill) o.fill(s, at);
      $('back').disabled = !at; $('next').textContent = end ? o.again || 'Start again' : 'Next step';
      const r = $('scrub'); r.max = steps.length - 1; r.value = at; r.style.setProperty('--f', at / Math.max(1, steps.length - 1) * 100 + '%'); r.setAttribute('aria-valuetext', `Step ${at + 1} of ${steps.length}`);
      $('play').innerHTML = timer ? ICON.pause : ICON.play; $('play').setAttribute('aria-label', timer ? 'Pause' : 'Play');
    }
    function go(n, anim = true) { const from = at; at = n; ui(); if (view) view.show(at, from, anim && at > 0); }
    function stop() { clearTimeout(timer); timer = 0; if (all.has(me) && $('play')) ui(); }
    // on phones the first step brings the stage up, so that stage and code fit above the controls
    let moved = false; const lift = () => { if (moved) return; moved = true; const m = $('main').getBoundingClientRect(), d = $('dock'); if (getComputedStyle(d).position === 'sticky' && m.top > 12 + strip() && m.bottom > d.getBoundingClientRect().top) scrollBy({ top: m.top - 8 - strip(), behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); };
    const fwd = () => { lift(); go(at === steps.length - 1 ? 0 : at + 1); };
    const auto = () => { timer = setTimeout(() => { if (at === steps.length - 1) return stop(); fwd(); at === steps.length - 1 ? stop() : auto(); }, wait(steps[at])); };
    $('next').onclick = () => { if (at === steps.length - 1 && o.onEnd && o.onEnd()) return; stop(); fwd(); }; $('back').onclick = () => { stop(); if (at) go(at - 1, false); };
    $('scrub').oninput = e => { const n = +e.target.value; stop(); go(n, n === at + 1); };
    $('play').onclick = () => { if (timer) return stop(); all.forEach(p => { if (p !== me) p.stop(); }); timer = 1; fwd(); auto(); };
    $('speed').onclick = () => { rate = rate === 1 ? 2 : rate === 2 ? .5 : 1; $('speed').textContent = (rate === .5 ? '½' : rate) + '×'; };
    if ($('copy')) $('copy').onclick = async () => { try { await navigator.clipboard.writeText(o.text); $('copy').textContent = 'Copied'; } catch { $('copy').textContent = 'Select it'; } setTimeout(() => { if ($('copy')) $('copy').textContent = 'Copy'; }, 1800); };
    me.key = e => { if (e.key === 'ArrowRight') { stop(); fwd(); } else if (e.key === 'ArrowLeft') { stop(); if (at) go(at - 1, false); } else return; e.preventDefault(); };
    // on a wide screen the stage takes the height that is left, so stage and controls are visible together
    const size = () => { const m = $('main'); if (!m) return; const wide = matchMedia('(min-width:1024px)').matches; m.style.setProperty('--h', wide ? Math.max(400, Math.min(700, innerHeight - (o.inline ? 84 + strip() : m.getBoundingClientRect().top + scrollY) - $('dock').offsetHeight - 26)) + 'px' : 'auto'); };
    me.size = size; ui(); size();
    at = Math.min(o.start || 0, steps.length - 1);
    try { view = window.Mount && o.lazy ? Mount($('stage'), el => o.make(el, $('main'))) : o.make($('stage'), $('main')); if (view.simple) $('main').classList.add('simple'); view.show(at, at, false); }
    catch (e) { view = null; console.error(e); if (o.plain) $('main').classList.add('plain'); else $('stage').textContent = '3D could not load here. The steps still work.'; }
    ui(); me.go = go; me.at = () => at; me.view = view; return me;
  };
  addEventListener('resize', () => all.forEach(p => p.size && p.size()));
  addEventListener('keydown', e => { const one = active(); if (!one || !one.key || seen(one) <= 0 || e.metaKey || e.ctrlKey || e.altKey || e.target.matches('input,select,textarea')) return; one.key(e); });
  window.Player.paint = paint; window.Player.esc = esc; window.Player.md = s => esc(s).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/==(.+?)==/g, '<b>$1</b>');
})();
