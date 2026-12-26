// The data panels of the DSA course (dsa/data/*) as a 3D scene, drawn by dsa-scene.js.
// PanelScene(el, [{ panels, ok }]) -> { show(to, from, anim), update(panels), stage }.  update() is for playgrounds, where the next state is not known yet.
// Panel types: array, mem, list, dlist, stack, map, grid, tree, ntree, graph, ranges, buckets, ring, refs, text.
// Values keep an id from step to step (follow), so a value that moves in the data moves on the stage. PanelScene.say(panels) puts a step into words.
(function () {
  const TINT = { 'on-l': 'pale2', 'on-r': 'dep', 'on-a': 'pale3', 'on-hit': 'hot', win: 'pale1', gone: 'no', new: 'pale3' }, GUY = { l: 'ball', r: 'ball2', a: 'ball3', hit: 'hot' };
  const tone = c => c && ('' + c).split(' ').map(x => TINT[x]).find(Boolean) || null, none = v => v === null || v === undefined || v === '', str = v => none(v) ? '' : '' + v;
  const LISTS = /^d?list$/, kindOf = p => LISTS.test(p.type) ? 'list' : p.type === 'mem' ? 'array' : p.type === 'text' ? shelf(p.text) ? 'slabs' : 'note' : p.type;
  // "[] [1] [1,2]", "[[3],[9,20]]" or "0:[1]  1:[0,2]" are lists of answers: one block each. Other text stays text.
  function shelf(t) {
    t = ('' + t).trim(); if (/^\[(\[[^[\]]*\],?\s*)+\]$/.test(t)) t = t.slice(1, -1); const m = t.match(/(\d+:)?\[[^[\]]*\]/g);
    return m && m.length && t.replace(/(\d+:)?\[[^[\]]*\]/g, '').replace(/[\s,]/g, '') === '' ? m : null;
  }

  // Which value of the step before is this one? The same place first, then the nearest one, then the place alone (its text changes).
  function follow(old, vals, fresh, keep) {
    const out = Array(vals.length).fill(null), used = new Set(), take = (i, k) => { out[i] = old[k][0]; used.add(k); };
    vals.forEach((v, i) => { if (!none(v) && old[i] && old[i][1] === str(v)) take(i, i); });
    vals.forEach((v, i) => { if (none(v) || out[i] !== null) return; let best = -1; old.forEach((o, k) => { if (o[0] !== null && !used.has(k) && o[1] === str(v) && (best < 0 || Math.abs(k - i) < Math.abs(best - i))) best = k; }); if (best >= 0) take(i, best); });
    if (keep) vals.forEach((v, i) => { if (!none(v) && out[i] === null && old[i] && old[i][0] !== null && !used.has(i)) take(i, i); });
    return vals.map((v, i) => [none(v) ? null : out[i] === null ? fresh() : out[i], str(v)]);
  }

  // positions of a tree: in order from left to right for binary trees, children side by side for the others
  function treeAt(nodes, bin) {
    const by = new Map(nodes.map(n => [n.id, n])), kids = new Map(nodes.map(n => [n.id, []])), pos = new Map(), roots = []; let slot = 0;
    nodes.forEach(n => { by.has(n.parent) && n.parent !== null ? kids.get(n.parent).push(n) : roots.push(n); });
    const put = (n, d) => { const k = kids.get(n.id); if (bin) { const L = k.find(x => x.side === 'L'), R = k.find(x => x.side !== 'L'); if (L) put(L, d + 1); pos.set(n.id, [slot++, d]); if (R) put(R, d + 1); return; } if (!k.length) { pos.set(n.id, [slot++, d]); return; } k.forEach(x => put(x, d + 1)); pos.set(n.id, [(pos.get(k[0].id)[0] + pos.get(k[k.length - 1].id)[0]) / 2, d]); };
    roots.forEach((r, i) => { if (i) slot += .35; put(r, 0); }); return { pos, by };
  }

  // panels of one step -> [{ id, kind, state, ... }]; mem remembers the ids of the step before, per view
  function convert(panels, mem, width) {
    const count = {}, views = [], lists = panels.filter(p => LISTS.test(p.type)); let made = false;
    const fresh = () => mem.next = (mem.next || 0) + 1, small = width < 560;
    panels.forEach(p => {
      const kind = kindOf(p); if (kind === 'list') { if (made) return; made = true; }
      const id = kind + (count[kind] = (count[kind] || 0) + 1), old = mem[id] || [], name = p.name || '', cls = p.cls || {}, view = (k, state, more) => views.push({ id, kind: k, name, more, state: Object.assign({ name }, state) });
      const marks = Array.isArray(p.marks) ? p.marks : [], ptr = marks.map(m => [m.label, m.i]), pc = Object.fromEntries(marks.map(m => [m.label, GUY[m.c]]));
      if (kind === 'array') {
        const vals = p.vals || [], c = follow(old, vals, fresh, true), m = {}, win = []; mem[id] = c;
        vals.forEach((v, i) => { const k = marks.find(x => x.i === i), t = tone(cls[i]); if (/\bwin\b/.test(cls[i] || '')) win.push(i); const col = k && TINT['on-' + k.c] || t; if (col) m[i] = col; });
        const whole = win.length > 1 && win[win.length - 1] - win[0] === win.length - 1; if (whole) win.forEach(i => { if (m[i] === 'pale1') delete m[i]; });
        view('row', { c, h: [], m, p: ptr, pc, w: whole ? [win[0], win[win.length - 1]] : null, a: p.type === 'mem' ? vals.map((_, i) => '@' + ((p.base === undefined ? 1000 : p.base) + i * (p.size || 4))) : null, none: !vals.length }, p.ix === false ? { bare: true } : null);
      }
      if (kind === 'list') {
        // all lists of a step share one picture, so a node can move from one list to the other
        const flat = lists.flatMap(q => q.vals || []), toks = follow(old, flat, fresh, false), n = [], e = [], m = {}, p2 = [], pc2 = {}, cap = [], most = small ? 6 : 9; mem[id] = toks; let y = 0, at = 0;
        lists.forEach((q, li) => {
          const len = (q.vals || []).length, hasP = (q.marks || []).length, two = q.type === 'dlist', ends = q.nulls && len, first = ends && two ? 1 : 0, total = len + first + (ends ? 1 : 0), ids = [], gap = hasP ? 2.75 : 1.75, lines = Math.max(1, Math.ceil(total / most)), per = Math.ceil(total / lines) || 1; // a long list goes on in the next line, back from right to left
          const put = (key, lab, mark, i) => { const line = Math.floor(i / per); n.push([key, lab, (line % 2 ? per - 1 - i % per : i % per) * 1.5, y - line * gap, mark]); ids.push(key); };
          if (first) put('L' + li, 'null', 3, 0); (q.vals || []).forEach((v, i) => { const t = toks[at + i][0]; put(t, str(v), v === 'null' ? 3 : 0, i + first); const k = (q.marks || []).find(x => x.i === i), c = k && TINT['on-' + k.c] || tone((q.cls || {})[i]); if (c) m[t] = c; }); if (ends) put('R' + li, 'null', 3, len + first); if (!len) put('E' + li, 'empty', 3, 0);
          ids.forEach((a, i) => { if (i) { e.push([ids[i - 1], a, 'n']); if (two) e.push([a, ids[i - 1], 'b']); } });
          (q.marks || []).forEach(k => { if (k.i >= 0 && k.i < len) { p2.push([k.label, toks[at + k.i][0]]); pc2[k.label] = GUY[k.c]; } }); at += len;
          const low = y - (lines - 1) * gap; if (lists.length > 1 && q.name) cap.push([q.name, 0, low - .82]); y = low - (lists.length > 1 ? 1.05 : 0) - gap;
        });
        view('nodes', { n, e, h: [], m, p: p2, pc: pc2, cap, name: lists.length > 1 ? '' : name }, { form: 'list' });
      }
      if (kind === 'stack') { const c = follow(old, p.vals, fresh, true); mem[id] = c; view('stack', { c, h: c.length ? [c[c.length - 1][0]] : [], name: name + (c.length ? '  (top ↑)' : '') }); }
      if (kind === 'map') { const t = follow(old, p.entries.map(x => x[0]), fresh, false), m = {}; mem[id] = t; p.entries.forEach((x, i) => { const c = tone(x[2]); if (c) m[t[i][0]] = c; }); view('map', { e: p.entries.map((x, i) => [t[i][0], str(x[0]), str(x[1])]), h: [], m }); }
      if (kind === 'slabs') { const t = shelf(p.text), c = follow(old, t, fresh, false); mem[id] = c; view('slabs', { c, h: [] }); }
      if (kind === 'note') view('note', { t: p.text });
      if (kind === 'grid') { const m = {}; Object.keys(cls).forEach(k => { const c = tone(cls[k]); if (c) m[k] = c; }); view('grid', { c: (p.rows || []).map(r => r.map(str)), h: [], m, p: [] }, { rl: p.rowHeads && p.rowHeads.map(str), cl: p.colHeads && p.colHeads.map(str) }); }
      if (kind === 'tree' || kind === 'ntree') {
        const level = kind === 'tree', src = level ? (p.vals || []).map((v, i) => ({ id: i, label: v, parent: i ? (i - 1) >> 1 : null, side: i % 2 ? 'L' : 'R', cls: cls[i], mark: p.marks && p.marks[i] })).filter(x => !none(x.label)) : p.nodes || [];
        const { pos, by } = treeAt(src, level || p.bin), ids = new Map(), n = [], e = [], m = {}, sub = {}, tag = {}, ring = {}, subs = src.some(x => x.sub !== undefined), wide = level || p.bin ? 1 : subs ? 1.5 : 1.2, drop = subs ? 1.8 : 1.4;
        // a heap is an array: its values move between places, so they are followed like the values of an array
        if (level) { const t = follow(old, p.vals || [], fresh, true); mem[id] = t; src.forEach(x => ids.set(x.id, t[x.id][0])); } else src.forEach(x => ids.set(x.id, 'n' + x.id));
        src.forEach(x => { const k = ids.get(x.id), [a, b] = pos.get(x.id), c = tone(x.cls); n.push([k, x.label === undefined ? str(x.id) : str(x.label), a * wide, -b * drop, 0]); if (c) m[k] = c; if (x.sub !== undefined) sub[k] = x.sub; if (!none(x.mark)) tag[k] = x.mark; if (x.end) ring[k] = 1; if (x.parent !== null && by.has(x.parent)) p.up ? e.push([k, ids.get(x.parent), 'n', '', x.hotEdge]) : e.push([ids.get(x.parent), k, 'l', x.edge === undefined ? '' : str(x.edge), x.hotEdge]); });
        view('nodes', { n, e, h: [], m, p: [], sub, tag, ring }, { form: level || p.bin ? 'tree' : 'net' });
      }
      if (kind === 'graph') {
        const hot = p.hot || [], m = {}; p.nodes.forEach(x => { const c = tone(cls[x.id]); if (c) m['n' + x.id] = c; });
        view('nodes', { n: p.nodes.map(x => ['n' + x.id, str(x.label === undefined ? x.id : x.label), x.x / 40, -x.y / 40, 0]), e: p.edges.map(([a, b, w]) => ['n' + a, 'n' + b, p.directed ? 'n' : 'l', w === undefined ? '' : str(w), hot.includes(a + '-' + b) || !p.directed && hot.includes(b + '-' + a)]), h: [], m, p: [] }, { form: 'graph' });
      }
      if (kind === 'buckets') {
        const rows = p.rows || [], text = x => str(typeof x === 'object' ? x.t : x), t = follow(old, rows.flat().map(text), fresh, false); mem[id] = t; let k = 0;
        view('buckets', { r: rows.map((r, i) => ({ i: str(p.heads ? p.heads[i] : i), m: tone((p.rowCls || {})[i]), e: r.map(x => [t[k++][0], text(x), typeof x === 'object' ? tone(x.cls) : null]) })), none: p.emptyText || 'null', arrow: (p.arrow || '→') === '→' });
      }
      if (kind === 'ring') { const c = follow(old, p.vals, fresh, true); mem[id] = c; view('ring', { c: c.map((x, i) => [x[0], x[1], tone(cls[i])]), head: p.head, tail: p.tail }); }
      if (kind === 'refs') view('refs', { r: p.rows.map((r, i) => [i, r.name || '', str(r.val), r.note || '', tone(r.cls)]) });
      if (kind === 'ranges') { const v = p.vals ? Array.from({ length: p.n }, (_, i) => p.vals[i + 1]) : []; view('ranges', { n: p.n, c: v.map((x, i) => [i, str(x), tone(cls[i + 1])]), i: (p.items || []).map(x => [x.l + '-' + x.r, x.l, x.r, x.row || 0, str(x.label), tone(x.cls)]) }); }
    });
    return views.filter(v => !(v.state.none && !v.name));
  }

  window.PanelScene = function (el, steps) {
    const wide = el.clientWidth, sig = v => v.map(x => x.id + (/capacity/i.test(x.name) || x.kind === 'buckets' ? (x.state.c || x.state.r).length : '')).join('+'), trace = (group, more) => ({ panel: true, more, views: group[0].v.map(x => Object.assign({ id: x.id, kind: x.kind, name: x.name }, x.more)), steps: group.map(g => ({ s: Object.fromEntries(g.v.map((x, i) => [i, x.state])), done: g.ok })) });
    let mem = {}, all = steps.map((s, i) => ({ v: convert(s.panels || [], mem, wide), ok: s.ok && i === steps.length - 1 && i > 0 })), scene = null, on = '';
    // steps with the same views (and the same capacity) share one layout, so nothing shifts while only values change
    const groups = {}; const regroup = () => { Object.keys(groups).forEach(k => delete groups[k]); all.forEach((a, i) => { a.i = i; (groups[sig(a.v)] = groups[sig(a.v)] || []).push(a); }); }; regroup();
    function show(to, from, anim) {
      const a = all[to], key = sig(a.v), g = groups[key]; if (!g[0].v.length) return;
      if (!scene) scene = DsaScene(el, trace(g, to > 0)); else if (on !== key) scene.load(trace(g, true)); on = key; scene.show(g.indexOf(a), Math.max(0, g.indexOf(a) - 1), anim);
    }
    // a playground: keep only the last two states, so the picture is as large as they allow
    function update(panels, ok) { const was = all[all.length - 1]; all = [was, { v: convert(panels, mem, wide), ok }]; regroup(); const g = groups[sig(all[1].v)]; scene.load(trace(g, true)); on = sig(all[1].v); scene.show(g.length - 1, 0, true); }
    show(0, 0, false);
    return { show, update, get stage() { return scene.stage; } };
  };

  // the same step in words, for screen readers
  const join = v => (v || []).map(x => none(x) ? '–' : x).join(', ') || 'empty';
  window.PanelScene.say = panels => panels.map(p => {
    const marks = Array.isArray(p.marks) && p.marks.length ? ' (' + p.marks.map(m => `${m.label} at ${m.i}`).join(', ') + ')' : '', head = p.name ? p.name + ': ' : '';
    switch (p.type) {
      case 'map': return head + (p.entries.map(e => e[0] + '→' + e[1]).join(', ') || '{ }'); case 'grid': return head + (p.colHeads ? 'columns ' + join(p.colHeads) + ' / ' : '') + p.rows.map((r, i) => (p.rowHeads ? p.rowHeads[i] + ': ' : '') + join(r)).join(' / ');
      case 'mem': return head + (p.vals || []).map((v, i) => `[${i}] ${none(v) ? '–' : v} @${(p.base === undefined ? 1000 : p.base) + i * (p.size || 4)}`).join(', ') + marks;
      case 'stack': return (p.name || '') + (p.vals.length ? ' (top ↑)' : '') + ': ' + join(p.vals) + marks; case 'text': return head + p.text;
      case 'ntree': return head + (p.nodes || []).map(n => (n.label === undefined ? n.id : n.label) + (n.sub === undefined ? '' : ' ' + n.sub) + (none(n.mark) ? '' : ' ' + n.mark)).join(', '); case 'graph': return head + p.edges.map(e => e[0] + (p.directed ? '→' : '–') + e[1] + (e[2] === undefined ? '' : ' (' + e[2] + ')')).join(', ');
      case 'buckets': return head + p.rows.map((r, i) => (p.heads ? p.heads[i] : i) + ': ' + (r.map(e => typeof e === 'object' ? e.t : e).join(p.arrow || ' → ') || p.emptyText || 'null')).join('; '); case 'refs': return head + p.rows.map(r => `${r.name ? r.name + ' → ' : ''}${r.val}${r.note ? ' (' + r.note + ')' : ''}`).join('; ');
      case 'ranges': return head + join(p.vals && p.vals.slice(1)) + '; ' + (p.items || []).map(x => `${x.label} covers ${x.l} to ${x.r}`).join(', '); case 'ring': return head + join(p.vals) + ` (head ${p.head}, tail ${p.tail})`;
      case 'tree': return head + join(p.vals) + (p.marks ? ' (' + Object.values(p.marks).join(', ') + ')' : ''); default: return head + join(p.vals) + marks;
    }
  });
})();
