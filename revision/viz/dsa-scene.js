// Turns one trace (DSA patterns/traces/*.js) into pieces for the stage. Each kind of data has its own shape:
// rows and height towers, coral shelves for maps, wall grids, a chessboard, bars on a number line, stacks, queues, heap trees,
// linked nodes with arrows, trees, graphs and binary digits. See tools/scene.js for the state every kind receives.
(function () {
  const TH = .36, GUYS = ['ball', 'ball2', 'ball3', 'ball4'];
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), len = s => [...('' + s)].length;
  const cw = n => clamp(.52 + .27 * n, 1, 3.6);                       // block width for a text of n letters

  window.DsaScene = function (el, trace) {
    const views = trace.views, N = trace.steps.length, full = [];       // full[step][view]
    trace.steps.forEach((s, i) => { full.push(views.map((_, v) => v in s.s ? s.s[v] : i ? full[i - 1][v] : null)); });
    const colour = {}; let used = 0;                                    // the same pointer keeps its colour
    full.forEach(f => f.forEach(s => s && s.p && s.p.forEach(p => { if (!(p[0] in colour)) colour[p[0]] = GUYS[used++ % GUYS.length]; })));

    // Intervals: every view shares one number line, and bars that do not overlap share one lane.
    const ends = full.flatMap(f => f.flatMap((s, i) => s && views[i].kind === 'bars' ? s.b.flatMap(b => [b[1], b[2]]) : [])), span = ends.length ? [Math.min(...ends), Math.max(...ends)] : [0, 1]; if (span[1] <= span[0]) span[1] = span[0] + 1;
    const BW = 9, wide = b => (b[2] - b[1]) / (span[1] - span[0]) * BW > .45 + len(b[1] + '–' + b[2]) * .15;
    const lanes = s => { const L = []; return s.b.map(b => { let k = L.findIndex(l => l.every(q => b[1] >= q[2] || b[2] <= q[1])); if (k < 0) { k = L.length; L.push([]); } L[k].push(b); return k; }); };

    // ---- how much room does each view need? ----
    const D = views.map((v, i) => {
      const all = full.map(f => f[i]).filter(Boolean), max = f => all.reduce((a, s) => Math.max(a, f(s)), 0), d = { ptr: all.some(s => s.p && s.p.length) };
      if (v.kind === 'row' || v.kind === 'towers') { d.n = Math.max(1, max(s => s.c.length)); d.len = max(s => Math.max(0, ...s.c.map(c => len(c[1])))); d.w = cw(d.len); d.pre = all.some(s => s.p.some(p => p[1] < 0)) ? 1 : 0; d.post = all.some(s => s.p.some(p => p[1] >= d.n)) ? 1 : 0; d.max = max(s => Math.max(0, ...(s.y || [0]))) || 1; const lo = Math.min(...all.flatMap(s => s.y || [0])); d.low = !v.water && lo > d.max * .5 && lo < d.max ? lo - (d.max - lo) * .35 : 0; }
      if (v.kind === 'grid') { d.R = max(s => s.c.length); d.C = max(s => s.c[0] ? s.c[0].length : 0); d.w = clamp(.45 + .22 * max(s => Math.max(...s.c.flat().map(len))), .92, 1.7); }
      if (v.kind === 'queens') d.n = max(s => s.c.length);
      if (v.kind === 'bars') { d.n = Math.max(1, max(s => Math.max(0, ...lanes(s)) + 1)); [d.lo, d.hi] = span; d.ticks = [...new Set(all.flatMap(s => s.b.flatMap(b => [b[1], b[2]])))].sort((a, b) => a - b); d.thin = all.some(s => s.b.some(b => !wide(b))); d.lh = d.ptr ? 1.5 : d.thin ? 1.2 : .86; }
      if (v.kind === 'pegs') d.n = max(s => s.n);
      if (v.kind === 'range') { d.lo = Math.min(...all.map(s => s.a)); d.hi = Math.max(...all.map(s => s.b)); if (!(d.hi > d.lo)) d.hi = d.lo + 1; }
      if (v.kind === 'map') { d.n = Math.max(1, max(s => s.e.length)); d.w = Math.max(cw(max(s => Math.max(0, ...s.e.map(e => len(e[1]))))), v.set ? 0 : clamp(.35 + .2 * max(s => Math.max(0, ...s.e.map(e => len(e[2])))), 0, 3.4)); }
      if (/stack|queue|heap|slabs/.test(v.kind)) { d.n = Math.max(1, max(s => s.c.length)); d.w = clamp(.5 + .23 * max(s => Math.max(0, ...s.c.map(c => len(c[1])))), 1, 5.4); }
      if (v.kind === 'nodes') { const P = all.flatMap(s => s.n); d.x0 = Math.min(...P.map(p => p[2])); d.x1 = Math.max(...P.map(p => p[2])); d.y0 = Math.min(...P.map(p => p[3])); d.y1 = Math.max(...P.map(p => p[3])); d.w = clamp(.5 + .24 * Math.max(...P.map(p => len(p[1]))), .92, 1.8); d.sx = d.w > 1.2 ? d.w / 1.05 : 1; }
      if (v.kind === 'bits') { const xs = all.flatMap(s => s.r.map(r => r[1])); d.bits = xs.some(x => x < 0 || x > 65535) ? 32 : xs.some(x => x > 255) ? 16 : Math.max(...xs) > 15 ? 8 : 4; d.n = Math.max(1, max(s => s.r.length)); d.name = Math.max(...all.flatMap(s => s.r.map(r => len(r[0])))); }
      if (v.kind === 'nums') { d.n = Math.max(1, max(s => s.r.length)); d.w = Math.max(1.3, cw(max(s => Math.max(0, ...s.r.map(r => len(r[1]))))), .3 + .19 * max(s => Math.max(0, ...s.r.map(r => len(r[0]))))); }
      return d;
    });
    // short lists only: on a phone they stand upright beside the code, like shelves
    const simple = views.length <= 2 && views.every((v, i) => (v.kind === 'row' || v.kind === 'map') && D[i].n <= (v.kind === 'map' ? 7 : 7) && D[i].w <= 1.4);

    // size of a view for a given number of items per line
    function shape(i, line) {
      const v = views[i], d = D[i], g = {}, many = Math.ceil(d.n / line);
      if (v.kind === 'row') { g.per = Math.ceil(d.n / many); g.lines = many; g.dx = d.w + .2; g.lh = d.ptr ? 2.55 : 1.62; if (many < 2) { g.pre = d.pre * .8; g.post = d.post * .8; } g.w = (g.per + (g.pre || 0) + (g.post || 0)) * g.dx; g.h = many * g.lh - (d.ptr ? 0 : .2) + .1; }
      else if (v.kind === 'towers') { g.per = d.n; g.dx = Math.max(1.08, d.w + .08); g.pre = d.pre * .8; g.post = d.post * .8; g.w = (d.n + g.pre + g.post) * g.dx; g.up = 3.1; g.h = TH + g.up + .4 + (d.ptr ? 1.25 : 0); }
      else if (v.kind === 'grid') { g.dx = d.w + .07; g.w = d.C * g.dx + .2 + (d.R <= 26 ? .56 : 0); g.h = d.R + .2 + (d.R <= 26 ? .52 : 0); }
      else if (v.kind === 'queens') { g.w = d.n * 1.05 + .4; g.h = 1.2; g.deep = d.n * 1.05; }
      else if (v.kind === 'bars') { g.w = BW + .5; g.h = .5 + d.n * d.lh; }
      else if (v.kind === 'pegs') { g.disk = 2.6; g.w = 9; g.h = .5 + d.n * .5 + .7; }
      else if (v.kind === 'range') { g.w = 9.4; g.h = 2.7; }
      else if (v.kind === 'map') { g.per = Math.ceil(d.n / many); g.lines = many; g.dx = d.w + .16; g.w = Math.max(g.per * g.dx, 2.6) + .5; g.h = many * 1.62 + .5; }
      else if (v.kind === 'stack') { g.w = v.calls ? Math.max(2.6, d.w) + .3 : Math.max(1.5, d.w) + .4; g.h = d.n * .62 + .75; }
      else if (v.kind === 'queue') { g.dx = d.w + .14; g.w = d.n * g.dx + .5; g.h = 1.5; }
      else if (v.kind === 'heap') { g.levels = Math.ceil(Math.log2(d.n + 1)); g.dx = d.w + .2; g.w = Math.max(1, 2 ** (g.levels - 1)) * g.dx; g.h = g.levels * 1.4 - .2; }
      else if (v.kind === 'slabs') { g.cols = d.n > 5 && d.w < 3.4 ? 2 : 1; g.rows = Math.ceil(d.n / g.cols); g.w = g.cols * (d.w + .2); g.h = g.rows * .66 + .2; }
      else if (v.kind === 'nodes') { g.w = (d.x1 - d.x0) * d.sx + d.w + .5; g.h = d.y1 - d.y0 + 1.1 + (d.ptr ? .95 : 0); }
      else if (v.kind === 'bits') { g.per = d.bits > 16 && line < 20 ? 16 : d.bits; g.lines = d.bits / g.per; g.side = Math.max(1.1, d.name * .26 + .3); g.w = g.side + g.per * .66 + .2; g.lh = g.lines * .78 + .35; g.h = d.n * g.lh; }
      else if (v.kind === 'nums') { g.per = Math.min(d.n, Math.max(2, Math.min(line, 6))); g.lines = Math.ceil(d.n / g.per); g.dx = d.w + .25; g.w = g.per * g.dx; g.h = g.lines * 1.75; }
      return g;
    }
    // Try every way to break the views into shelves and keep the one with the biggest blocks.
    let place = [], box = null, tall = false;
    function arrange() {
      const W = el.clientWidth, H = el.clientHeight; if (!W || !H) return;
      tall = simple && W / H < .75;
      if (tall) {
        const n = Math.max(...D.map(d => d.n)), more = views.some((v, i) => i && v.kind === 'row' && D[i].ptr) ? .63 : 0; place = views.map((v, i) => ({ v, g: { tall: 1, n }, x: views.length < 2 ? 0 : v.kind === 'map' || i ? .72 + more : -.55, y: 0, z: 0 }));
        box = { yaw: .2, pitch: .17, box: views.length < 2 ? [-1.25, .85, -.12, n * 1.58 + .15, -.7, .55] : [-1.6, 1.32 + more, -.12, n * 1.58 + .15, -.7, .55], wall: 1 }; return;
      }
      const flat = views.some(v => v.kind === 'queens'), pitch = flat ? .82 : .36, k = views.length, towers = [views.map((v, i) => v.kind === 'stack' ? i : -1).filter(i => i >= 0), views.map((v, i) => v.kind === 'nodes' && v.form !== 'list' ? i : -1).filter(i => i >= 0)].filter(a => a.length && a.length < k);
      // a name below one row and a name above the next row need more room between the two
      const low = i => /^(row|towers|queue|nums|range|stack)$/.test(views[i].kind), room = (under, over, d) => under.some(i => !low(i) && views[i].name) && over.some(i => low(i) && views[i].name) ? wide : d;
      let best = null, wide = 1.4;
      // names keep their size in pixels, so a small scene needs a wider gap: fit once, then again with the gap that scale needs
      for (let pass = 0; pass < 2; pass++) { if (pass) { const need = clamp(1 + 44 / best.s, 1.4, 3.8); if (need < 1.45) break; wide = need; best = null; }
      for (const line of [6, 8, 10, 13, 20, 40]) {
        const g = views.map((_, i) => shape(i, line));
        for (const col of [null, ...towers]) {
          const main = views.map((_, i) => i).filter(i => !col || !col.includes(i)), m = main.length;
          for (let mask = 0; mask < 1 << Math.max(0, m - 1); mask++) {
            const rows = [[main[0]]]; for (let q = 1; q < m; q++) if (mask >> (q - 1) & 1) rows.push([main[q]]); else rows[rows.length - 1].push(main[q]);
            if (rows.some(r => r.filter(i => views[i].kind === 'bars').length > 1)) continue;
            const rw = rows.map(r => r.reduce((a, i) => a + g[i].w + .7, -.7)), rh = rows.map(r => Math.max(...r.map(i => g[i].h)));
            const sw = col ? Math.max(...col.map(i => g[i].w)) + .8 : 0, sh = col ? col.reduce((a, i, c) => a + g[i].h + (c ? room([col[c - 1]], [i], .7) : 0), 0) : 0;
            const deep = flat ? views.reduce((a, v, i) => Math.max(a, g[i].deep || 0), 0) : 0, w = Math.max(...rw) + sw, h = Math.max(rh.reduce((a, x, r) => a + x + (r ? room(rows[r - 1], rows[r], .75) : 0), 0), sh);
            const sw2 = w * .96 + (deep || 1.2 + rows.length) * .3, sh2 = h * Math.cos(pitch) + (deep + 1 + rows.length * .9) * Math.sin(pitch), s = Math.min((W - 16) / sw2, (H - 50) / sh2) * (1 - rows.length * .004) * views.reduce((a, v, i) => a * (v.kind === 'row' && g[i].lines > 1 ? .86 ** (g[i].lines - 1) : 1), 1);
            if (!best || s > best.s * 1.001) best = { s, rows, rw, rh, g, sw, w, h, col, deep };
          }
        }
      }
      }
      const b = best; place = Array(k); let y = 0;
      const left = -(b.w) / 2;
      b.rows.forEach((r, q) => { let x = left + (b.w - b.sw - b.rw[q]) / 2; r.forEach(i => { place[i] = { v: views[i], g: b.g[i], x: x + b.g[i].w / 2, y, z: -q * 1.15, row: q }; x += b.g[i].w + .7; }); y += b.rh[q] + (b.rows[q + 1] ? room(r, b.rows[q + 1], .75) : 0); });
      if (b.col) { let sy = 0; b.col.forEach((i, c) => { if (c) sy += b.g[b.col[c - 1]].h + room([b.col[c - 1]], [i], .7); place[i] = { v: views[i], g: b.g[i], x: left + b.w - (b.sw - .8) / 2, y: sy, z: 0, row: 0 }; }); }
      box = { yaw: b.deep ? .3 : views.some(v => /grid|nodes|bars|bits|range|pegs/.test(v.kind)) ? .2 : .3, pitch, box: [-b.w / 2 - .1, b.w / 2 + .1, 0, b.h, b.deep ? -b.deep / 2 - .3 : -.6 - (b.rows.length - 1) * 1.15, b.deep ? b.deep / 2 + .3 : .62], max: 92 };
    }

    // ---- where one item of a view stands ----
    function spot(i, k) {
      const P = place[i], g = P.g, v = P.v, d = D[i];
      if (g.tall) return [P.x, (g.n - 1 - k) * 1.58, 0];
      if (v.kind === 'row' || v.kind === 'map') { const line = Math.floor(k / g.per), n = g.lines > 1 || v.kind === 'map' ? g.per : g.per; return [P.x + (k % g.per - (n - 1) / 2 + ((g.pre || 0) - (g.post || 0)) / 2) * g.dx, P.y + (g.lines - 1 - line) * (v.kind === 'map' ? 1.62 : g.lh) + (v.kind === 'map' ? .18 : 0), P.z]; }
      if (v.kind === 'towers') return [P.x + (k - (d.n - 1) / 2 + (g.pre - g.post) / 2) * g.dx, P.y, P.z];
      if (v.kind === 'queue') return [P.x + (k - (d.n - 1) / 2) * g.dx, P.y, P.z];
      return [P.x, P.y, P.z];
    }
    const top = (i, k, s) => { const p = spot(i, k); return views[i].kind === 'towers' ? [p[0], p[1] + TH + high(i, s.y[k]), p[2]] : [p[0], p[1] + TH + 1, p[2]]; };
    const high = (i, y) => .3 + Math.max(0, y - D[i].low) / (D[i].max - D[i].low) * place[i].g.up;

    function pieces(n, prev) {
      const step = trace.steps[n], F = full[n], out = [], push = p => { out.push(p); return p; };
      const src = step.f && F[step.f[0]] && place[step.f[0]] ? (() => { const t = top(step.f[0], step.f[1], F[step.f[0]]); return [t[0], t[1] - .5, t[2] + .3]; })() : null;
      const guys = (i, list, at, scale) => {
        const same = {}; list.forEach(p => { const key = p.slice(1).join(); (same[key] = same[key] || []).push(p); });
        list.forEach(p => { const g = same[p.slice(1).join()], k = g.indexOf(p), a = at(p); if (!a) return; const w = Math.max(.56, .3 + p[0].length * .16); push({ k: 'guy' + i + p[0], t: 'guy', x: a[0] + (k - (g.length - 1) / 2) * w, y: a[1], z: a[2], m: colour[p[0]], s: p[0], c: place[i].g.tall ? 'white' : 'ink', sc: (scale || 1) * (g.length > 1 ? .8 : 1), dur: .42, delay: 0 }); });
      };
      views.forEach((v, i) => {
        const s = F[i], P = place[i], g = P.g, d = D[i], id = 'v' + i + '.'; if (!s && v.kind !== 'map') return;
        const late = .22;
        if (v.kind === 'row') {
          const hot = new Set(s.h), dim = new Set(s.x || []), depth = g.tall ? 1.12 : 1.12;
          s.c.forEach(([tok, lab], k) => {
            const p = spot(i, k), tw = g.tall ? (d.ptr ? 1.6 : 1.12) : d.w + .12, tx = g.tall && d.ptr ? -.25 : 0;
            push({ k: id + 'tray' + k, t: 'block', x: p[0] + tx, y: p[1] + TH / 2, z: p[2], w: tw, h: TH, d: depth, r: .09, m: 'tray', s: v.bare ? '' : '' + k, c: 'white', f: .98, flip: 0 });
            push({ k: id + 'b' + tok, t: 'block', x: p[0], y: p[1] + TH + .5, z: p[2], w: d.w, h: 1, d: 1, m: hot.has(k) ? 'hot' : dim.has(k) ? 'no' : 'box', s: lab, hop: 1, src, delay: n ? late : k * .06, f: d.len > 2 ? .5 : .62 });
          });
          if (g.tall && s.c.length) push({ k: id + 'wall', t: 'block', x: P.x - .25, y: (g.n * 1.58) / 2, z: -.6, w: d.ptr ? 1.66 : 1.2, h: g.n * 1.58 + .2, d: .2, r: .09, m: 'board' });
          if (s.w && !g.tall && /sliding|binary|two-pointers/.test(trace.sec) && g.lines === 1) { const a = spot(i, s.w[0]), b = spot(i, s.w[1]); push({ k: id + 'win', t: 'glass', x: (a[0] + b[0]) / 2, y: a[1] + TH + .5, z: a[2] + .02, w: b[0] - a[0] + d.w + .16, h: 1.12, d: 1.16, r: .2, m: 'glass', quick: 0, flip: 0, dur: .42 }); }
          guys(i, s.p.filter(p => g.tall || g.lines < 2 || p[1] >= 0 && p[1] < d.n), p => { const q = spot(i, clamp(p[1], -1, d.n)); return g.tall ? [q[0] - .78, q[1] + TH, .1] : [q[0], q[1] + (p[1] < 0 || p[1] >= s.c.length ? 0 : TH + 1), q[2]]; }, g.tall ? .82 : 1);
        }
        if (v.kind === 'towers') {
          const hot = new Set(s.h), dim = new Set(s.x || []), pair = s.arc ? [s.arc[0], s.arc[1]] : s.w;
          s.c.forEach(([tok, lab], k) => {
            const p = spot(i, k), h = high(i, s.y[k]);
            push({ k: id + 'tray' + k, t: 'block', x: p[0], y: p[1] + TH / 2, z: p[2], w: g.dx - .02, h: TH, d: 1.12, r: .09, m: 'tray', s: '' + k, c: 'white', f: .98, flip: 0 });
            push({ k: id + 'b' + tok, t: 'block', x: p[0], y: p[1] + TH + h / 2, z: p[2], w: d.w, h, d: 1, r: .14, m: hot.has(k) ? 'hot' : dim.has(k) && v.water !== 'trap' ? 'no' : 'box', hop: 1, delay: n ? .1 : k * .05, flip: 0 });
            push({ k: id + 't' + tok, t: 'text', x: p[0], y: p[1] + TH + Math.max(.24, h - .42), z: p[2] + .51, w: d.w, h: .7, s: lab, c: 'num', f: .85, delay: n ? .1 : k * .05 });
          });
          if (v.water === 'pair' && pair && pair[1] > pair[0]) { const a = spot(i, pair[0]), b = spot(i, pair[1]), h = Math.max(.08, Math.min(high(i, s.y[pair[0]]), high(i, s.y[pair[1]])) - .06); push({ k: id + 'water', t: 'glass', x: (a[0] + b[0]) / 2, y: a[1] + TH + h / 2, z: a[2], w: b[0] - a[0], h, d: 1.12, r: .06, m: 'water', flip: 0, delay: .1 }); }
          if (v.water === 'trap') { const L = k => Math.max(...s.y.slice(0, k + 1)), Rr = k => Math.max(...s.y.slice(k)), seen = s.w ? k => k < s.w[0] || k > s.w[1] || step.done : k => step.done || (s.p[0] && k <= s.p[0][1]); s.y.forEach((y, k) => { const lv = Math.min(L(k), Rr(k)); if (lv > y && seen(k)) { const p = spot(i, k), a = high(i, y), b = high(i, lv); push({ k: id + 'w' + k, t: 'glass', x: p[0], y: p[1] + TH + (a + b) / 2, z: p[2], w: g.dx, h: b - a, d: 1.08, r: .05, m: 'water', flip: 0 }); } }); }
          guys(i, s.p, p => { const k = clamp(p[1], -1, d.n), q = spot(i, k); return [q[0], q[1] + (k < 0 || k >= s.c.length ? 0 : TH + high(i, s.y[k])), q[2]]; });
        }
        if (s && s.arc && !g.tall && (g.lines || 1) === 1) {
          const a = top(i, s.arc[0], s), b = top(i, s.arc[1], s), hi = Math.max(a[1], b[1]) + (d.ptr ? 1.25 : .35), far = b[0] - a[0], y = hi + Math.min(.9, .3 + far * .08), ok = s.arc[3];
          push({ k: id + 'arc', t: 'edge', a: [a[0], a[1] + (d.ptr ? .95 : .02), a[2] - .2], b: [b[0], b[1] + (d.ptr ? .95 : .02), b[2] - .2], q: [(a[0] + b[0]) / 2, y + .55, a[2] - .2], m: ok ? 'hot' : 'ball2', th: .06, delay: .3 });
          push({ k: id + 'verdict', t: 'block', x: (a[0] + b[0]) / 2, y: y + .1, z: a[2], w: Math.max(.86, .4 + len(s.arc[2]) * .3), h: .86, d: .5, m: ok ? 'hot' : 'no', s: s.arc[2], f: .66, delay: .45, eye: 1 });
        }
        if (v.kind === 'grid') {
          const hot = new Set(s.h.map(String)), dep = new Set((s.d || []).map(String)), tint = v.tint && { 0: 'tray', 1: 'box', 2: 'map', '✓': 'map', '#': 'board', X: 'map', O: 'box' };
          const side = d.R <= 26 ? .56 : 0, x0 = P.x - g.w / 2 + side + .1 + g.dx / 2, y0 = P.y + .1 + (d.R - 1) + .5, front = P.z - .155;
          push({ k: id + 'wall', t: 'block', x: P.x, y: P.y + g.h / 2, z: P.z - .3, w: g.w, h: g.h, d: .28, r: .12, m: 'board', flip: 0 });
          s.c.forEach((r, y) => {
            if (side) push({ k: id + 'ry' + y, t: 'text', x: x0 - g.dx / 2 - .3, y: y0 - y, z: front, w: .5, h: .5, s: v.rl ? v.rl[y] : '' + y, c: v.rl && s.p[0] && s.p[0][1] === y ? 'hot' : 'white', f: v.rl ? .98 : .66 });
            r.forEach((lab, x) => {
              const key = y + ',' + x, on = hot.has(key), rd = dep.has(key) || s.hr === y, m = on ? 'hot' : rd ? 'dep' : tint && tint[lab] || 'box';
              push({ k: id + key, t: 'block', x: x0 + x * g.dx, y: y0 - y, z: P.z + (on ? .22 : rd ? .1 : 0), w: d.w, h: .92, d: .5, r: .13, m, s: tint && /[✓–]/.test(lab) ? '' : lab, c: m === 'tray' || m === 'board' ? 'white' : 'num', f: .58, delay: n ? .12 : (x + y) * .03 });
            });
          });
          if (s.c[0] && side) s.c[0].forEach((_, x) => push({ k: id + 'cx' + x, t: 'text', x: x0 + x * g.dx, y: y0 + .76, z: front, w: .6, h: .5, s: v.cl ? v.cl[x] : '' + x, c: v.cl && s.p[0] && s.p[0][2] === x ? 'hot' : 'white', f: v.cl ? .98 : .66 }));
          guys(i, s.p, p => [x0 + p[2] * g.dx + d.w * .33, y0 - p[1] + .3, P.z + .62], .62);
          out.filter(p => p.t === 'guy' && p.k.startsWith('guy' + i)).forEach(p => { p.s = ''; });
        }
        if (v.kind === 'queens') {
          const q = d.n, at = (r, c) => [P.x + (c - (q - 1) / 2) * 1.05, P.y, (r - (q - 1) / 2) * 1.05], row = s.p[0] ? s.p[0][1] : -1, hit = (r, c) => s.c.some((x, y) => x >= 0 && y < r && (x === c || Math.abs(x - c) === r - y));
          for (let r = 0; r < q; r++) for (let c = 0; c < q; c++) { const a = at(r, c), bad = r === row && hit(r, c); push({ k: id + r + ',' + c, t: 'block', x: a[0], y: .15, z: a[2], w: 1.02, h: .3, d: 1.02, r: .06, m: s.c[r] === c ? 'hot' : bad ? 'map' : (r + c) % 2 ? 'tray' : 'box', flip: 0 }); }
          s.c.forEach((c, r) => { if (c >= 0) { const a = at(r, c); push({ k: id + 'q' + r, t: 'queen', x: a[0], y: .3, z: a[2], m: 'num', sc: 1.1, hop: 1, src: [a[0], 2.6, a[2]] }); } });
          if (s.p[0] && s.c[s.p[0][1]] !== s.p[0][2]) { const a = at(s.p[0][1], s.p[0][2]); push({ k: id + 'try', t: 'queen', x: a[0], y: .3, z: a[2], m: 'no', sc: .95, hop: 1 }); }
        }
        if (v.kind === 'bars') {
          const W = BW, X = x => P.x - W / 2 + (x - d.lo) / (d.hi - d.lo) * W, hot = new Set(s.h), lane = lanes(s), y = k => P.y + .7 + lane[k] * d.lh;
          push({ k: id + 'axis', t: 'block', x: P.x, y: P.y + .16, z: P.z, w: W + .5, h: .32, d: 1, r: .08, m: 'tray', flip: 0 });
          let lastX = -99; d.ticks.forEach(t => { const x = X(t); if (x - lastX < .34 + len(t) * .16) return; lastX = x; push({ k: id + 'tick' + t, t: 'text', x, y: P.y + .16, z: P.z + .51, w: .9, h: .32, s: '' + t, c: 'white', f: .98 }); });
          s.b.forEach((b, k) => {
            const [tok, a, c] = b, w = Math.max(.3, X(c) - X(a) - .05), t = a + '–' + c, big = wide(b), x = (X(a) + X(c)) / 2;
            push({ k: id + 'b' + tok, t: 'block', x, y: y(k), z: P.z, w, h: .66, d: .8, r: .17, m: hot.has(k) ? 'hot' : 'box', s: big ? t : '', f: .8, hop: 1, src, delay: n ? .15 : k * .07, flip: 0 });
            if (!big) push({ k: id + 't' + tok, t: 'text', x, y: y(k) + .52, z: P.z + .3, w: .3 + len(t) * .2, h: .4, s: t, c: 'ink', f: .9, delay: n ? .15 : k * .07 });
          });
          guys(i, s.p.filter(p => p[1] >= 0 && p[1] < s.b.length), p => [Math.min(X(s.b[p[1]][1]) + .3, X(s.b[p[1]][2])), y(p[1]) + .33, P.z + .1], .8);
        }
        if (v.kind === 'pegs') {
          const big = d.n, hot = new Set(s.h);
          push({ k: id + 'base', t: 'block', x: P.x, y: P.y + .16, z: P.z, w: g.w, h: .32, d: 2.2, r: .1, m: 'tray', flip: 0 });
          s.c.forEach((disks, q) => {
            const x = P.x + (q - 1) * 2.95;
            push({ k: id + 'pole' + q, t: 'block', x, y: P.y + .3 + (big * .5 + .5) / 2, z: P.z, w: .2, h: big * .5 + .5, d: .2, r: .1, m: 'board', flip: 0 });
            push({ k: id + 'name' + q, t: 'text', x, y: P.y + .16, z: P.z + 1.11, w: .6, h: .32, s: 'ABC'[q], c: 'white', f: 1 });
            disks.forEach((size, k) => push({ k: id + 'disk' + size, t: 'block', x, y: P.y + .57 + k * .5, z: P.z, w: .9 + size / big * 1.75, h: .46, d: .9 + size / big * 1.1, r: .2, m: hot.has(size) ? 'hot' : ['map', 'box', 'ball3'][size % 3], s: '' + size, c: 'num', f: .84, hop: 1, lift: big * .5 + 1, dur: .9, flip: 0 }));
          });
        }
        if (v.kind === 'range') {
          const W = 8.8, X = x => P.x - W / 2 + (x - d.lo) / (d.hi - d.lo) * W, a = X(s.a), b = X(s.b);
          push({ k: id + 'axis', t: 'block', x: P.x, y: P.y + .17, z: P.z, w: W + .6, h: .34, d: 1.12, r: .09, m: 'tray', flip: 0 });
          push({ k: id + 'from', t: 'text', x: X(d.lo) + .1, y: P.y + .17, z: P.z + .57, w: 1.2, h: .34, s: '' + d.lo, c: 'white', f: .98 }); push({ k: id + 'to', t: 'text', x: X(d.hi) - .1, y: P.y + .17, z: P.z + .57, w: 1.2, h: .34, s: '' + d.hi, c: 'white', f: .98 });
          push({ k: id + 'span', t: 'block', x: (a + b) / 2, y: P.y + .72, z: P.z, w: Math.max(.5, b - a + .3), h: .72, d: .9, r: .2, m: 'hot', s: b - a > 1.4 || s.a === s.b ? (s.a === s.b ? '' + s.a : s.a + ' – ' + s.b) : '', f: .7, flip: 0, dur: .6 });
          guys(i, s.p, p => [X(clamp(p[1], d.lo, d.hi)), P.y + 1.08, P.z]);
        }
        if (v.kind === 'map') {
          const e = s ? s.e : [], hot = new Set(s ? s.h : []);
          if (g.tall) push({ k: id + 'wall', t: 'block', x: P.x, y: (g.n * 1.58) / 2, z: -.6, w: 1.18, h: g.n * 1.58 + .2, d: .2, r: .09, m: 'mapb' });
          else {
            push({ k: id + 'wall', t: 'block', x: P.x, y: P.y + g.h / 2 - .1, z: P.z - .68, w: g.w, h: g.h + .1, d: .24, r: .11, m: 'mapb', flip: 0 });
            for (let q = 0; q < g.lines; q++) push({ k: id + 'plank' + q, t: 'block', x: P.x, y: P.y + .09 + q * 1.62, z: P.z, w: g.w, h: .18, d: 1.2, r: .06, m: 'mapb', flip: 0 });
          }
          e.forEach(([tok, key, val], k) => {
            const p = spot(i, k), on = hot.has(tok);
            push({ k: id + 's' + tok, t: 'block', x: p[0], y: p[1] + TH / 2, z: p[2], w: d.w + .1, h: TH, d: 1.12, r: .09, m: 'map', s: val, c: 'num', f: .95, delay: .5, flip: 0, src: n ? undefined : null });
            push({ k: id + 'b' + tok, t: 'block', x: p[0], y: p[1] + TH + .5, z: p[2], w: d.w, h: 1, d: 1, m: on ? 'hot' : 'box', s: key, hop: 1, src, delay: step.q && step.q.ok ? 1.05 : .15, dur: .65, f: len(key) > 2 ? .5 : .62 });
          });
        }
        if (v.kind === 'stack') {
          const hot = new Set(s.h), w = g.w - .3, quiet = s.quiet;
          push({ k: id + 'base', t: 'block', x: P.x, y: P.y + .16, z: P.z, w: w + .3, h: .3, d: 1.2, r: .08, m: v.calls ? 'board' : 'tray', flip: 0 });
          s.c.forEach(([tok, lab], k) => push({ k: id + 'b' + tok, t: 'block', x: P.x, y: P.y + .62 + k * .62, z: P.z, w, h: .56, d: 1, r: .15, m: v.calls ? k === s.c.length - 1 && !quiet ? 'hot' : 'box' : hot.has(tok) ? 'hot' : 'box', s: lab, f: .72, hop: 1, src: v.calls ? null : src || [P.x, P.y + 2 + k * .62, P.z], delay: n ? .2 : k * .06, up: .9, flip: 0 }));
        }
        if (v.kind === 'queue') {
          const hot = new Set(s.h); push({ k: id + 'lane', t: 'block', x: P.x, y: P.y + .16, z: P.z, w: g.w, h: .3, d: 1.2, r: .08, m: 'tray', flip: 0 });
          push({ k: id + 'front', t: 'text', x: P.x - g.w / 2 + .55, y: P.y + .16, z: P.z + .61, w: 1.1, h: .3, s: 'front', c: 'white', f: .95 });
          s.c.forEach(([tok, lab], k) => { const p = spot(i, k); push({ k: id + 'b' + tok, t: 'block', x: p[0], y: p[1] + .76, z: p[2], w: d.w, h: .9, d: .9, m: hot.has(tok) ? 'hot' : 'box', s: lab, f: .6, hop: 1, src: src || [p[0] + 1.6, p[1] + .76, p[2]], delay: .2 }); });
        }
        if (v.kind === 'heap') {
          const hot = new Set(s.h), at = k => { const lv = Math.floor(Math.log2(k + 1)), c = 2 ** lv, x = (k + 1 - c + .5) / c - .5; return [P.x + x * g.w, P.y + g.h - .5 - lv * 1.4, P.z]; };
          s.c.forEach(([tok, lab], k) => { const p = at(k); push({ k: id + 'b' + tok, t: 'block', x: p[0], y: p[1], z: p[2], w: d.w, h: .92, d: .92, r: .26, m: hot.has(tok) ? 'hot' : k ? 'box' : 'map', s: lab, f: .58, hop: 1, src, delay: .2 }); if (k) { const q = at((k - 1) >> 1); push({ k: id + 'e' + k, t: 'edge', a: [q[0], q[1] - .4, q[2] - .1], b: [p[0], p[1] + .4, p[2] - .1], q: [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, p[2] - .1], m: 'tray', th: .06, delay: .2 }); } });
        }
        if (v.kind === 'slabs') {
          const hot = new Set(s.h); s.c.forEach(([tok, lab], k) => { const c = k % g.cols, r = Math.floor(k / g.cols); push({ k: id + 'b' + tok, t: 'block', x: P.x + (c - (g.cols - 1) / 2) * (d.w + .2), y: P.y + .34 + (g.rows - 1 - r) * .66, z: P.z, w: d.w, h: .58, d: .7, r: .14, m: hot.has(tok) ? 'hot' : 'box', s: lab, f: .7, hop: 1, src: src || undefined, delay: .15, flip: 0 }); });
        }
        if (v.kind === 'nodes') nodes(i, s, P, d, id, push, n, guys);
        if (v.kind === 'bits') {
          const old = prev !== null && full[prev][i] ? Object.fromEntries(full[prev][i].r) : {};
          s.r.forEach(([name, x], r) => {
            const y = P.y + (d.n - 1 - r) * g.lh, x0 = P.x - g.w / 2 + g.side;
            push({ k: id + 'n' + name, t: 'text', x: P.x - g.w / 2 + g.side / 2 - .1, y: y + g.lh / 2 - .1, z: P.z + .2, w: g.side - .1, h: .5, s: name, c: 'ink', f: .8 });
            for (let b = 0; b < d.bits; b++) { const bit = x >>> (d.bits - 1 - b) & 1, was = name in old ? old[name] >>> (d.bits - 1 - b) & 1 : bit, ln = Math.floor(b / g.per), c = b % g.per; push({ k: id + name + b, t: 'block', x: x0 + c * .66 + .33, y: y + .34 + (g.lines - 1 - ln) * .78, z: P.z + (bit ? .1 : 0), w: .6, h: .66, d: .5, r: .13, m: bit ? 'hot' : 'box', s: '' + bit, f: .72, delay: .1 + (d.bits - b) * .02, jump: bit !== was ? 0 : 0 }); }
          });
        }
        if (v.kind === 'nums') {
          const old = prev !== null && full[prev][i] ? Object.fromEntries(full[prev][i].r) : {};
          s.r.forEach(([name, x], k) => { const c = k % g.per, r = Math.floor(k / g.per), X = P.x + (c - (g.per - 1) / 2) * g.dx, y = P.y + (g.lines - 1 - r) * 1.75; push({ k: id + 't' + name, t: 'block', x: X, y: y + TH / 2, z: P.z, w: d.w + .12, h: TH, d: 1.12, r: .09, m: 'tray', s: name, c: 'white', f: .92, flip: 0 }); push({ k: id + 'b' + name, t: 'block', x: X, y: y + TH + .5, z: P.z, w: d.w, h: 1, d: 1, m: name in old && old[name] !== x || !(name in old) && n ? 'hot' : 'box', s: x, f: .56, delay: .1 }); });
        }
      });
      // a question to a map: the key flies from its block to the shelf. Found: it drops on its entry. Not found: it turns grey.
      if (step.q && F[step.q.v]) {
        const q = step.q, i = q.v, s = F[i], P = place[i], k = s.e.findIndex(e => e[0] === q.t), free = Math.min(s.e.length, D[i].n - 1 + (s.e.length >= D[i].n ? 0 : 0)), t = spot(i, k >= 0 ? k : free), lab = q.ok ? q.k : q.k + '?', w = Math.max(.95, .42 + len(lab) * .28);
        const from = src || [P.x, t[1] - .6, P.z + 1.6], over = q.ok || k >= 0 || s.e.length >= D[i].n;
        push({ k: 'ask' + n, t: 'block', x: t[0], y: t[1] + TH + .5 + (over ? P.g.tall ? 0 : 1.05 : 0), z: t[2] + (over && P.g.tall ? .8 : .12), w, h: .95, d: .95, m: q.ok ? 'hot' : 'no', s: lab, f: .56, sc: .82, src: [from[0], from[1] + (P.g.tall ? 0 : 1.6), from[2] + .5], hop: 1, delay: .32, dur: .75, shake: !q.ok, tilt: q.ok ? 0 : -.1, eye: 1, flip: 0 });
      }
      return out;
    }

    function nodes(i, s, P, d, id, push, n, guys) {
      const list = views[i].form === 'list', net = views[i].form === 'net' || views[i].form === 'graph', X = x => P.x + (x - (d.x0 + d.x1) / 2) * d.sx, Y = y => P.y + .5 + (y - d.y0), at = {}, hot = new Set(s.h), z = P.z;
      s.n.forEach(([key, lab, x, y, mark]) => {
        at[key] = [X(x), Y(y), z];
        push({ k: id + 'n' + key, t: 'block', x: X(x), y: Y(y), z, w: d.w, h: .92, d: .8, r: list ? .17 : .3, m: hot.has(key) ? 'hot' : mark === 1 || mark === 2 ? 'map' : mark === 3 ? 'tray' : 'box', c: !hot.has(key) && mark === 3 ? 'white' : 'num', s: lab, f: .58, hop: 1, src: n && list ? [X(x), Y(y) + 1.4, z] : null, delay: n ? .1 : (x - d.x0) * .06 });
      });
      const twin = {}; s.e.forEach(([a, b, t]) => { twin[a + '|' + b + '|' + t] = (twin[a + '|' + b + '|' + t] || 0) + 1; });
      s.e.forEach(([a, b, t, w], q) => {
        const A = at[a], B = at[b]; if (!A || !B) return;
        let p, r, m, arrow = t !== 'l', col = 'tray', th = .06; const dx = B[0] - A[0], dy = B[1] - A[1], l = Math.hypot(dx, dy) || 1, both = s.e.some(e => e[0] === b && e[1] === a);
        if (list && a === b) { p = [A[0] - .2, A[1] + .45, z]; r = [A[0] + .2, A[1] + .5, z]; m = [A[0], A[1] + 1.5, z]; }
        else if (list && Math.abs(dy) < .1) {
          const near = Math.abs(dx) < 1.6 * d.sx, off = both || t === 'b' ? (t === 'b' || dx < 0 ? -.2 : .2) : 0, sg = Math.sign(dx);
          if (near) { p = [A[0] + sg * d.w * .48, A[1] + off, z]; r = [B[0] - sg * (d.w * .5 + .02), B[1] + off, z]; m = [(p[0] + r[0]) / 2, p[1], z]; }
          else { const up = sg > 0 ? 1 : -1; p = [A[0] + sg * .2, A[1] + up * .44, z]; r = [B[0] - sg * .1, B[1] + up * .5, z]; m = [(p[0] + r[0]) / 2, A[1] + up * (.9 + Math.abs(dx) * .16), z]; }
        } else {
          const ux = dx / l, uy = dy / l, e = net ? .5 : .42, side = net && both && arrow ? .16 : 0;
          p = [A[0] + ux * e - uy * side, A[1] + uy * e + ux * side, z - .1]; r = [B[0] - ux * (arrow ? .56 : e) - uy * side, B[1] - uy * (arrow ? .56 : e) + ux * side, z - .1];
          // a straight tube would run through another node
          const hit = Object.keys(at).some(k => { if (k === '' + a || k === '' + b) return false; const c = at[k], u = ((c[0] - A[0]) * dx + (c[1] - A[1]) * dy) / (l * l); return u > .1 && u < .9 && Math.hypot(A[0] + dx * u - c[0], A[1] + dy * u - c[1]) < .5; }), bend = hit ? .95 : 0;
          m = [(p[0] + r[0]) / 2 - uy * bend, (p[1] + r[1]) / 2 + ux * bend, z - .1];
        }
        if (t === 'b' || t === 'o') col = 'ball2'; if (net && hot.has(a) && hot.has(b)) { col = 'ball2'; th = .1; }
        const key = list ? id + 'e' + a + t + (t === 'o' ? q : '') : id + 'e' + a + '>' + b + t;
        push({ k: key, t: 'edge', a: p, b: r, q: m, m: col, th, arrow, s: w || '', delay: n ? .15 : .4, dur: .6 });
      });
      guys(i, s.p.filter(p => at[p[1]]), p => { const a = at[p[1]]; return [a[0], a[1] + .46, a[2] + .05]; }, .8);
    }

    // ---- names above the pieces ----
    const tags = views.map(v => { const d = document.createElement('div'); d.className = 'tag'; const extra = v.type && v.type !== v.name.toLowerCase() ? ` <span>(${v.type})</span>` : ''; d.innerHTML = v.name.replace(/</g, '&lt;') + (v.rl ? ` <span>(${v.rn === v.cn ? 'sides: ' + v.rn : 'down: ' + v.rn + ', across: ' + v.cn})</span>` : extra); el.append(d); return d; });
    let cur = 0;
    function after(project, W) {
      if (!place.length) return; const used = [];
      views.forEach((v, i) => {
        const P = place[i], t = tags[i], s = full[cur][i]; if (!P || !v.name || v.kind === 'queens') { t.style.display = 'none'; return; } t.style.display = v.kind === 'map' || s && !(s.c && !s.c.length && /row|slabs|heap/.test(v.kind)) ? '' : 'none';
        let a, sh;
        if (P.g.tall) { const x = P.x - (v.kind === 'row' && D[i].ptr ? .25 : 0), y = P.g.n * 1.58 + .12; a = project(x, y, -.7); a[1] = Math.min(project(x - .7, y, -.7)[1], project(x + .7, y, -.7)[1]); sh = 'translate(-50%,-104%)'; }
        else if (v.kind === 'row' || v.kind === 'towers' || v.kind === 'queue' || v.kind === 'nums' || v.kind === 'range' || v.kind === 'stack') { a = project(P.x - P.g.w / 2 + (P.g.pre || 0) * (P.g.dx || 0), P.y, P.z + .62); sh = 'translate(2px,10%)'; }
        else if (v.kind === 'heap') { a = project(P.x, P.y + P.g.h + .05, P.z); sh = 'translate(-50%,-112%)'; }
                else { const zz = v.kind === 'map' ? P.z - .8 : v.kind === 'grid' ? P.z - .44 : P.z; a = project(P.x - P.g.w / 2, P.y + P.g.h + .05, zz); const b = project(P.x + P.g.w / 2, P.y + P.g.h + .05, zz), k = Math.min(1, t.offsetWidth / Math.max(1, b[0] - a[0])); a[1] = Math.min(a[1], a[1] + (b[1] - a[1]) * k); sh = 'translate(2px,-108%)'; }
        const w = t.offsetWidth, h = t.offsetHeight, m = /translate\((-?\d+)(%|px)?,(-?\d+)%\)/.exec(sh); if (t.style.display === 'none') return;
        let x = clamp(a[0] + (m[2] === '%' ? w * m[1] / 100 : +m[1]), 0, Math.max(0, W - w - 2)); let y = a[1] + h * m[3] / 100;
        const meets = q => x < q[0] + q[2] + 6 && x + w + 6 > q[0] && y < q[1] + h && y + h > q[1], hit = used.find(meets); if (hit) { const x0 = x; x = hit[0] + hit[2] + 12; if (x + w > W || used.some(meets)) x = x0; }
        for (const q of used) if (x < q[0] + q[2] + 6 && x + w + 6 > q[0] && y < q[1] + h && y + h > q[1]) y = +m[3] < 0 ? q[1] - h : q[1] + h;
        used.push([x, y, w]); t.style.transform = `translate(${x}px,${y}px)`;
      });
    }
    const stage = window.Stage(el, { after, resize: () => fit(), theme: () => { } });
    function fit() { arrange(); if (!box) return; stage.frame(box, tall ? [30, 2, 4, 2] : [30, 8, 30, 8]); show(cur, cur, false); }
    function show(to, from, anim) {
      cur = to; if (!place.length) { arrange(); if (!place.length) return; stage.frame(box, tall ? [30, 2, 4, 2] : [30, 8, 30, 8]); }
      const s = trace.steps[to], list = pieces(to, anim ? from : to ? to - 1 : null), hot = list.filter(p => p.m === 'hot' && p.t === 'block'), c = hot.length ? hot : [{ x: 0, y: box.box[3] / 2, z: 0 }];
      const avg = k => c.reduce((a, p) => a + p[k], 0) / c.length;
      if (!list.length) list.push({ k: 'wait', t: 'guy', m: 'ball', x: 0, y: .05, z: 0, sc: clamp((box.box[1] - box.box[0]) * .16, 1.2, 4) }); // nothing exists yet: the ball waits
      stage.set(list, anim, s.done ? { t: .5, x: avg('x'), y: avg('y'), z: avg('z'), s: 1 } : null);
    }
    fit();
    return { show, simple, stage, views };
  };
})();
