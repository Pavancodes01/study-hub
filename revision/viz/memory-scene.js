// Java memory in 3D: stack frames piled up on the left, objects of the heap on the right, references as arrows.
// Input is one stage of java/data/lessons: { title, code, steps: [{ line, text, stack?, heap?, out? }] }
//   stack: [{ frame, vars: [{ name, value } | { name, ref }], thread?, state? }]   (the last frame is running)
//   heap:  [{ id, type, fields?, cells?: [v | { ref }], val?, gone?, pool?, row?, col? }]
// A step that leaves out stack, heap or out keeps the one before.
(function () {
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), CH = .172, ROW = .54, HEAD = .66, FS = .285, max = (l, f, z = 0) => l.reduce((a, x) => Math.max(a, f(x)), z);
  const shown = x => x && typeof x === 'object' ? 'ref' in x ? x.ref == null ? 'null' : '' : String(x.value) : String(x);
  const wide = t => t.length * CH + .36;
  function wrap(t, n) { const out = ['']; String(t).split(/(?<=[,\s])/).forEach(w => { const l = out.length - 1; if (out[l] && (out[l] + w).trimEnd().length > n) out.push(w); else out[l] += w; }); return out.map(x => x.trim()); }

  function fill(steps) { let p = { stack: [], heap: [], out: '' }; return steps.map(s => p = { line: s.line, text: s.text, stack: s.stack || p.stack, heap: s.heap || p.heap, out: s.out != null ? s.out : p.out }); }

  // the same step in words, for screen readers and for browsers without WebGL
  function words(s) {
    const name = id => { const o = s.heap.find(x => x.id === id); return o ? o.type : id; }, v = x => x && typeof x === 'object' ? 'ref' in x ? x.ref == null ? 'null' : '→ ' + name(x.ref) : String(x.value) : String(x);
    return { stack: s.stack.map(f => [(f.thread ? f.thread + ' › ' : '') + f.frame + (f.state ? ' ' + f.state : ''), f.vars.length ? f.vars.map(x => [x.name, v(x)]) : [['(no locals)', '']]]), heap: s.heap.map(o => [o.type + (o.pool ? ' pool' : '') + (o.gone ? ' unreachable' : ''), [...(o.val != null ? [['', String(o.val)]] : []), ...(o.fields || []).map(x => [x.name, v(x)]), ...(o.cells || []).map((c, i) => [String(i), v(c)])]]) };
  }

  window.MemoryScene = function (el, stage) {
    const steps = stage.filled || fill(stage.steps), objs = {}, any = steps.some(s => s.heap.length);
    const threads = [...new Set(steps.flatMap(s => s.stack.map(f => f.thread || '')))], TONE = ['tray', 'ball3', 'ball4', 'map'], INK = ['white', 'num', 'on4', 'num'];
    // ---- one size per object for the whole run, so nothing changes width while stepping ----
    steps.forEach(s => s.heap.forEach(o => {
      const q = objs[o.id] || (objs[o.id] = { w: 2, h: 0, chip: .72, cell: 0 }), f = o.fields || [], tag = o.gone ? 'unreachable' : o.pool ? 'pool' : '';
      q.chip = Math.max(q.chip, max(f, x => wide(shown(x)))); if (o.cells) q.cell = Math.max(q.cell, max(o.cells, c => wide(shown(c)), .78));
      q.lines = o.val != null ? wrap(o.val, 28) : [];
      q.w = Math.max(q.w, o.type.length * .2 + (tag ? tag.length * .15 + .3 : 0) + .4, max(f, x => x.name.length * CH) + q.chip + .5, max(q.lines, l => wide(l) + .2), o.cells ? o.cells.length * q.cell + .26 : 0);
      q.h = Math.max(q.h, HEAD + (q.lines.length ? .16 + q.lines.length * .42 : 0) + (f.length ? .12 + f.length * ROW : 0) + (o.cells ? 1.12 : 0) + (q.lines.length || f.length || o.cells ? .06 : 0));
    }));
    const vars = steps.flatMap(s => s.stack.flatMap(f => f.vars)), CHIP = max(vars, v => wide(shown(v)), .72), FW = Math.max(2.5, max(vars, v => v.name.length * CH) + CHIP + .5, max(steps.flatMap(s => s.stack), f => (((f.thread && threads.length > 1) ? f.thread.length + 3 : 0) + f.frame.length) * .2 + (f.state ? f.state.length * .16 + .4 : 0) + .4));
    const fh = f => HEAD + .14 + Math.max(1, f.vars.length) * ROW, BASE = .24;

    // ---- where things go ----
    const mine = (s, t) => s.stack.filter(f => (f.thread || '') === t), TALL = threads.map(t => max(steps, s => mine(s, t).reduce((a, f) => a + fh(f) + .1, 0)) + BASE), pile = i => TALL.slice(i + 1).reduce((a, h) => a + h + 1.05, 0);
    function stackPlan(s) { // every new call lands on top of its caller
      const cols = threads.filter(t => s.stack.some(f => (f.thread || '') === t)), out = []; let h = 0;
      cols.forEach(t => { let y = BASE; s.stack.filter(f => (f.thread || '') === t).forEach(f => { const k = fh(f); out.push({ f, c: threads.indexOf(t), y: y + k / 2, h: k }); y += k + .1; }); h = Math.max(h, y); }); return { out, h };
    }
    function heapPlan(s, W, cut) { // cut: rows of objects wrap at W too (narrow screens)
      const rows = []; let key = null, y = 0; const at = {};
      s.heap.forEach(o => { const q = objs[o.id], last = rows[rows.length - 1]; if (o.row != null) { if (key !== o.row || cut && !last.some(c => o.col != null && c.col === o.col) && last.reduce((a, c) => a + max(c.items, i => objs[i.id].w) + 1, 0) + q.w > W) { rows.push([]); key = o.row; } const r = rows[rows.length - 1], c = o.col != null && r.find(c => c.col === o.col); if (c) c.items.push(o); else r.push({ col: o.col, items: [o] }); } else { if (last && key === null && last.reduce((a, c) => a + objs[c.items[0].id].w + 1, 0) + q.w <= W) last.push({ items: [o] }); else rows.push([{ items: [o] }]); key = null; } });
      let w = 0; rows.forEach(r => { let x = 0, tall = 0; r.forEach(c => { const cw = max(c.items, o => objs[o.id].w); let yy = y; c.items.forEach(o => { const q = objs[o.id]; at[o.id] = { x: x + q.w / 2, y: yy - q.h / 2, w: q.w, h: q.h }; yy -= q.h + .62; }); tall = Math.max(tall, y - yy - .62); x += cw + 1; }); w = Math.max(w, x - 1); y -= tall + .85; });
      return { at, w, h: rows.length ? -y - .85 : 0 };
    }
    const PAD = () => el.clientWidth < 520 ? [8, 8, 8, 8] : [16, 18, 14, 14], TOP = 1.15;
    let L = null;
    function choose() {
      const W = el.clientWidth || 640, H = el.clientHeight || 480, p = PAD(), res = [];
      // threads stand side by side (row) or above each other; the heap is beside or below them: take what is largest on this screen
      for (const row of threads.length > 1 ? [true, false] : [true]) for (const side of any ? [true, false] : [true]) for (const mw of [0, 6, 9, 12]) for (const cut of W < 520 && mw ? [false, true] : [false]) {
        const sh = (row ? max(steps, s => stackPlan(s).h) : pile(-1) - 1.05) + TOP, sw = row ? threads.length * (FW + .5) - .5 : FW;
        const plans = steps.map(s => heapPlan(s, mw, cut)), hw = any ? Math.max(max(plans, x => x.w), 1.6) + .7 : 0, hh = any ? max(plans, x => x.h) + .75 : 0, w = side ? sw + (any ? 1.7 + hw : 0) : Math.max(sw, hw), h = side ? Math.max(sh, hh) : sh + .7 + hh, s = Math.min((W - p[1] - p[3]) / (w + .2), (H - p[0] - p[2]) / (h + .1), 74);
        res.push({ side, row, mw, plans, hw, hh, sw, sh, w, h, score: s * (side ? 1 : .9) * (mw ? .93 : 1) });
      }
      L = res.sort((a, b) => b.score - a.score)[0];
      const sh = L.sh, sw = L.sw; L.fx = L.side ? -L.w / 2 : -sw / 2; L.hx = L.side ? L.fx + sw + 1.7 : -L.hw / 2; L.fy = L.side ? -(sh - TOP + .4) / 2 : L.h / 2 - sh; L.hy = L.side ? (L.hh - .75) / 2 - .2 : L.fy - 1.35; L.y0 = Math.min(L.fy, any ? L.hy - L.hh + .75 : 9); L.y1 = Math.max(L.fy + sh, any ? L.hy + .75 : -9);
    }

    let cur = 0;
    function show(to, from, anim) {
      if (!L) choose(); cur = to; const s = steps[to], was = to ? steps[to - 1] : null, born = anim && from === to - 1, fresh = new Set(), P = [], fp = stackPlan(s), hp = L.plans[to], land = {}, wait = [], X0 = i => L.fx + (L.row ? i * (FW + .5) : 0), Y0 = i => L.fy + (L.row ? 0 : pile(i));
      const chip = (k, x, y, w, v, hot, dim) => { const t = shown(v), ref = v && v.ref; P.push({ k, t: 'block', x, y, z: .3, w, h: .42, d: .26, r: .1, m: hot ? 'hot' : dim ? 'no' : ref ? 'map' : t === 'null' ? 'no' : 'dep', lk: t + w.toFixed(2), lines: ref ? [] : [[t, 0, 0, FS, 'num', 'm', 'mono']], delay: hot ? .12 : 0, dur: .5 }); };
      const arrow = (k, a, id, hot, cell, top) => wait.push({ k, a, id, hot, cell, top });
      // ---- stack ----
      threads.forEach((t, i) => { if (!fp.out.some(q => q.c === i)) return; P.push({ k: 'base' + i, t: 'block', x: X0(i) + FW / 2, y: Y0(i) + .1, z: .1, w: FW + .24, h: .2, d: 1, r: .09, m: 'board' }); });
      const tops = {}; fp.out.forEach(q => { tops[q.c] = q; });
      fp.out.forEach(q => {
        const f = q.f, x = X0(q.c) + FW / 2, y = Y0(q.c) + q.y, i = s.stack.indexOf(f), id = 'f' + q.c + '.' + fp.out.filter(z => z.c === q.c).indexOf(q), old = was && was.stack.filter(z => (z.thread || '') === (f.thread || ''))[fp.out.filter(z => z.c === q.c).indexOf(q)], same = old && old.frame === f.frame, run = i === s.stack.length - 1, nm = (f.thread && threads.length > 1 ? f.thread + ' › ' : '') + f.frame, src = born && was && !same ? [x, y + 1.4, 1.2] : undefined; if (was && !same) fresh.add(id + 'b');
        P.push({ k: id + 'b', t: 'block', x, y: y - .03, z: 0, w: FW - .02, h: q.h - .06, d: .42, r: .13, m: 'box', src, lk: f.vars.map(v => v.name).join() + '|' + q.h + f.frame, lines: f.vars.length ? f.vars.map((v, k) => [v.name, -FW / 2 + .18, q.h / 2 - HEAD - .02 - (k + .5) * ROW, FS, 'num', 'l', 'mono']) : [['(no locals)', -FW / 2 + .18, q.h / 2 - HEAD - .02 - .5 * ROW, FS * .92, 'num', 'l', 'mono']], flip: 0 },
          { k: id + 'h', t: 'block', x, y: y + q.h / 2 - HEAD / 2, z: .06, w: FW, h: HEAD - .04, d: .5, r: .13, m: run ? 'hot' : TONE[q.c % 4], src: src && [x, y + 1.4 + q.h / 2, 1.2], lk: nm + run + (f.state || ''), lines: [[nm, -FW / 2 + .18, 0, .34, run ? 'num' : INK[q.c % 4], 'l'], ...(f.state ? [[f.state, FW / 2 - .16, 0, .26, run ? 'num' : INK[q.c % 4], 'r']] : [])], flip: 0 });
        f.vars.forEach((v, k) => { const cy = y + q.h / 2 - HEAD - .02 - (k + .5) * ROW, cx = x + FW / 2 - CHIP / 2 - .12, o = same && old.vars.find(z => z.name === v.name), hot = !!was && JSON.stringify(o) !== JSON.stringify(v); chip(id + 'v' + k, cx, cy, CHIP, v, hot); if (v.ref) arrow(id + 'a' + k, [cx + CHIP / 2 - .1, cy, .42], v.ref, hot, false, true); });
      });
      Object.keys(tops).forEach(c => { const q = tops[c]; P.push({ k: 'guy' + c, t: 'guy', m: q.f.state ? 'ball2' : ['ball', 'ball3', 'ball4', 'ball2'][c % 4], x: X0(+c) + .5, y: Y0(+c) + q.y + q.h / 2 + .02, z: .15, sc: .78 }); });
      P.push({ k: 'ls', t: 'text', x: X0(0) + FW - .62, y: Y0(0) + TALL[0] + .4, z: 0, w: 1.3, h: .46, s: 'STACK', c: 'ink', f: .72 });
      // ---- heap ----
      if (any) P.push({ k: 'lh', t: 'text', x: L.hx + .55, y: L.hy + .42, z: 0, w: 1.1, h: .46, s: 'HEAP', c: 'ink', f: .72 });
      s.heap.forEach(o => {
        const q = objs[o.id], r = hp.at[o.id], x = L.hx + r.x, y = L.hy + r.y, old = was && was.heap.find(z => z.id === o.id), t0 = y + r.h / 2, dim = o.gone, tag = dim ? 'unreachable' : o.pool ? 'pool' : '', z = dim ? -.18 : 0, f = o.fields || [], left = x - r.w / 2, body = [], src = born && was && !old ? [x, y + .4, 2.4] : undefined; if (was && !old) fresh.add('o' + o.id).add('p' + o.id); let yy = r.h / 2 - HEAD - .02;
        land[o.id] = { l: left, r: x + r.w / 2, t: t0, b: y - r.h / 2, n: 0, m: 0, dim };
        q.lines && o.val != null && wrap(o.val, 28).forEach((l, k) => body.push([l, -r.w / 2 + .18, yy - .1 - (k + .5) * .42, FS, 'num', 'l', 'mono'])); if (o.val != null) yy -= .16 + wrap(o.val, 28).length * .42; if (f.length) yy -= .04;
        const fy = yy; f.forEach((v, k) => body.push([v.name, -r.w / 2 + .18, fy - (k + .5) * ROW, FS, 'num', 'l', 'mono'])); yy -= f.length * ROW;
        const full = r.h > HEAD + .1; if (full) P.push({ k: 'o' + o.id, t: 'block', x, y: y - .03, z, w: r.w - .02, h: r.h - .06, d: .42, r: .13, m: dim ? 'no' : 'box', src, lk: JSON.stringify(body) + r.w, lines: body, flip: 0 });
        P.push({ k: 'p' + o.id, t: 'block', x, y: t0 - HEAD / 2, z: z + .06, w: r.w, h: HEAD - .04, d: .5, r: .13, m: dim ? 'no' : o.pool ? 'ball3' : 'ball4', src: src && [x, t0 + .4, 2.4], lk: o.type + tag + r.w, lines: [[o.type, -r.w / 2 + .18, 0, .33, dim || o.pool ? 'num' : 'on4', 'l'], ...(tag ? [[tag, r.w / 2 - .16, 0, .24, dim || o.pool ? 'num' : 'on4', 'r']] : [])], flip: 0 });
        f.forEach((v, k) => { const cy = y + fy - (k + .5) * ROW, cx = x + r.w / 2 - q.chip / 2 - .12, e = old && (old.fields || []).find(z => z.name === v.name), hot = !!was && !dim && (!old || JSON.stringify(e) !== JSON.stringify(v)); chip('v' + o.id + '.' + k, cx, cy, q.chip, v, hot && !!old, dim); if (v.ref) arrow('a' + o.id + '.' + k, [cx + q.chip / 2 - .1, cy, .42], v.ref, hot); });
        (o.cells || []).forEach((c, k) => {
          const n = o.cells.length, w = q.cell, cx = x + (k - (n - 1) / 2) * w, cy = y + yy - .44, ref = c && typeof c === 'object' ? c.ref : null, isRef = c && typeof c === 'object', t = isRef ? ref ? '' : 'null' : String(c), hot = !!old && JSON.stringify((old.cells || [])[k]) !== JSON.stringify(c);
          P.push({ k: 'c' + o.id + '.' + k, t: 'block', x: cx, y: cy, z: .32 + z, w: w - .08, h: .6, d: .34, r: .12, m: dim ? 'no' : hot ? 'hot' : ref ? 'map' : t === 'null' ? 'no' : 'dep', lk: t + w, lines: ref ? [] : [[t, 0, 0, t === 'null' ? .22 : FS * 1.06, 'num', 'm', 'mono']], dur: .5 }, { k: 'i' + o.id + '.' + k, t: 'text', x: cx, y: cy - .46, z: .24 + z, w: w - .08, h: .27, s: '' + k, c: 'num', f: .85 });
          if (ref) arrow('d' + o.id + '.' + k, [cx, cy - .2, .5], ref, hot, true);
        });
      });
      // ---- references: from the coral chip to the object it points at ----
      wait.forEach(({ k, a, id, hot, cell, top }) => {
        const t = land[id]; if (!t) return; let b, q; const hy = t.t - HEAD / 2;
        if (cell && t.t < a[1] - .3) { b = [clamp(a[0], t.l + .35, t.r - .35), t.t + .05, .15]; q = [(a[0] + b[0]) / 2 + (b[0] - a[0]) * .2, (a[1] + b[1]) / 2, .7]; }
        else if (t.l > a[0] + .15) { b = [t.l - .05, hy + (t.n++ % 3 - (t.n > 1 ? .5 : 0)) * -.2, .1]; q = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 1.1]; }
        else if (t.r < a[0] - 2.4 && t.t < a[1] - .6) { b = [clamp(a[0] - 1, t.l + .4, t.r - .4), t.t + .05, .15]; q = [(a[0] + b[0]) / 2 + .5, b[1] + .4, 1]; }
        else if (!top && t.b > a[1] + .3 && t.l < a[0] + .5) { b = [clamp(a[0] - .1, t.l + .4, t.r - .35), t.b - .05, .15]; const between = Object.keys(land).some(i => { const o = land[i]; return i !== id && o.b < b[1] && o.t > a[1] + HEAD + .3 && o.l < Math.max(a[0], b[0]) && o.r > Math.min(a[0], b[0]); }); q = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, between ? -1.9 : .9]; } // an object in between is passed behind
        else { b = [t.r + .05, hy - (t.m++ % 3) * .2, .1]; q = [Math.max(a[0], t.r) + .95, (a[1] + b[1]) / 2, .5]; }
        P.push({ k, t: 'edge', a, b, q, m: t.dim ? 'no' : hot ? 'hot' : 'map', th: hot ? .075 : .058, arrow: true, delay: hot ? .3 : 0, dur: .55 });
      });
      stage3.frame({ yaw: .1, pitch: .1, box: [...lens(P, fresh), -.25, .4], wall: true, back: -.55, max: 74 }, PAD(), anim); stage3.set(P, anim);
    }
    const stage3 = window.Stage(el, { resize: () => { choose(); show(cur, cur, false); }, theme: () => { } });
    // On a phone a big run is shown close up: the camera follows what changes. The button switches to the whole picture.
    const close = document.createElement('button'); close.type = 'button'; close.className = 'vp-zoom'; close.hidden = true; let near = true; close.onclick = () => { near = !near; show(cur, cur, false); }; close.onpointerdown = e => e.stopPropagation(); el.append(close);
    function lens(P, fresh) {
      const all = [-L.w / 2, L.w / 2, L.y0, L.y1], W = el.clientWidth, H = el.clientHeight, p = PAD(), s = Math.min((W - p[1] - p[3]) / (all[1] - all[0] + .2), (H - p[0] - p[2]) / (all[3] - all[2] + .1)), want = 10 / FS; close.hidden = !(W < 520 && s < want * .9); close.textContent = near ? 'Whole picture' : 'Close up'; if (close.hidden || !near) { window.MemoryScene.px = s * FS; return all; }
      const solid = P.filter(q => q.w && q.t !== 'text' && !/^(base)/.test(q.k)), hot = solid.filter(q => fresh.has(q.k) || q.m === 'hot' && !/^f.*h$/.test(q.k)), w = (W - 16) / want, h = (H - 16) / want, span = (l, a, d) => [Math.min(...l.map(q => q[a] - q[d] / 2)), Math.max(...l.map(q => q[a] + q[d] / 2))];
      const fit = (a, d, size, lo, hi) => { const [x0, x1] = span(solid, a, d), [h0, h1] = span(hot.length ? hot : solid, a, d); const from = Math.max(lo, x0 - .5), to = Math.min(hi, x1 + .9); if (to - from <= size) return [(from + to - size) / 2, (from + to + size) / 2]; const c = clamp((h0 + h1) / 2 - size / 2, from, to - size); return [c, c + size]; };
      window.MemoryScene.px = 10; return [...fit('x', 'w', w, all[0], all[1]), ...fit('y', 'h', h, all[2], all[3])];
    }
    choose();
    return { show, cls: 'memory', stage: stage3, plan: () => L };
  };
  // does the run need a broad pane? (many objects side by side)
  window.MemoryScene.wide = st => fill(st.steps).some(s => { const r = {}; s.heap.forEach(o => { if (o.row != null) (r[o.row] = r[o.row] || new Set()).add(o.col ?? o.id); }); return Object.values(r).some(x => x.size > 2) || s.heap.some(o => (o.cells || []).length > 6); });
  window.MemoryScene.fill = fill; window.MemoryScene.words = words;
})();
