// TableScene(el, { steps }): a query as a table of toy bricks. Every row is a rail that carries one brick per value, and a row stays the
// same row from step to step, so you see what each clause does to it: joined columns dock from the right, filtered rows tilt and fall
// away, groups gather on a coloured tray and merge into one row, sorting moves whole rows, a NULL is an empty frame.
// step: { cols, rows, m, g, src, hot, key }   m: per row 'd' dropped, 'n' new, 'h' highlighted; g: group number per row;
// src: per column 'a' | 'b' = side of a join; hot: new columns; key: grouping columns. Missing cols/rows carry over (TableScene.fill).
(function () {
  const FS = .34, HS = .3, LH = .4, calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const wide = t => [...t].reduce((n, c) => n + (/[mwMW@#%×]/.test(c) ? .88 : /[iljtf.,:;'| 1()[\]]/.test(c) ? .38 : /[A-Z0-9_]/.test(c) ? .69 : .6), 0);
  const text = v => v === null || v === undefined ? 'NULL' : typeof v === 'number' && !Number.isInteger(v) ? String(Math.round(v * 1e6) / 1e6) : String(v);
  const TRAY = ['hot', 'ball3', 'ball4', 'map'];

  function fill(steps) {
    let prev = { cols: [], rows: [] };
    return steps.map(s => { const f = { ...s }; if (!f.cols) { f.cols = prev.cols; if (!f.src) f.src = prev.src; if (!f.key) f.key = prev.key; } if (!f.rows) f.rows = prev.rows; return prev = f; });
  }

  // which column of the step before is this one: same name, the same name without the table alias (the values decide between two),
  // or a column with exactly the same values under a new name
  function columns(a, b) {
    const bare = n => n.toLowerCase().replace(/^\w+\./, ''), used = new Set(), val = (s, j) => new Set(s.rows.map(r => text(r[j])));
    return b.cols.map((n, j) => {
      let c = a.cols.findIndex((x, i) => x === n && !used.has(i)); if (c < 0) { const mine = val(b, j), fit = a.cols.map((x, i) => i).filter(i => !used.has(i) && bare(a.cols[i]) === bare(n)).map(i => [[...val(a, i)].filter(v => mine.has(v)).length, -i, i]).sort((p, q) => q[0] - p[0] || q[1] - p[1]); c = fit.length ? fit[0][2] : -1; }
      if (c < 0) { const rest = a.rows.filter((_, i) => (a.m || '').charAt(i) !== 'd'); if (rest.length === b.rows.length && rest.length > 1) c = a.cols.findIndex((_, i) => !used.has(i) && rest.every((r, y) => text(r[i]) === text(b.rows[y][j]))); }
      if (c >= 0) used.add(c); return c;
    });
  }

  // Gives every row and column an id that lives as long as the row does. rows: [{ id, from }], from = index of the row it was copied from.
  function follow(steps) {
    let n = 0; const out = [];
    steps.forEach((s, k) => {
      const p = steps[k - 1], q = out[k - 1]; if (!p) { out.push({ rows: s.rows.map(() => ({ id: n++, from: -1 })), cols: s.cols.map(() => ({ id: n++ })), gone: [] }); return; }
      const map = s.cols === p.cols ? s.cols.map((_, j) => j) : columns(p, s), cols = map.map(c => c >= 0 ? q.cols[c] : { id: n++ }), rows = Array(s.rows.length).fill(null), taken = new Map(), gone = [];
      const both = map.map((c, j) => [c, j]).filter(x => x[0] >= 0), alive = i => (p.m || '').charAt(i) !== 'd', groups = p.g && s.rows !== p.rows && new Set(p.g).size > 0 && s.rows.length < p.rows.length;
      const take = (j, i) => { rows[j] = { id: q.rows[i].id, from: -1 }; taken.set(i, j); };
      if (s.rows === p.rows) s.rows.forEach((_, i) => take(i, i));
      else {
        const by = groups && p.key && p.key.length ? both.filter(([c]) => p.key.includes(c)) : null, use = by && by.length ? by : both;
        const score = (r, i) => use.length ? use.filter(([c, j]) => text(p.rows[i][c]) === text(r[j])).length / use.length : 0, pool = p.rows.map((_, i) => i).filter(alive);
        for (const least of [1, .5]) s.rows.forEach((r, j) => { if (rows[j]) return; const best = pool.filter(i => !taken.has(i)).map(i => [score(r, i), -Math.abs(i - j), i]).sort((a, b) => b[0] - a[0] || b[1] - a[1])[0]; if (best && best[0] >= least) take(j, best[2]); });
        s.rows.forEach((r, j) => { if (rows[j]) return; const best = pool.map(i => [score(r, i), -Math.abs(i - j), i]).sort((a, b) => b[0] - a[0] || b[1] - a[1])[0]; if (best && best[0] >= .5) rows[j] = { id: n++, from: best[2] }; });
        // one row for everything, like COUNT(*) without GROUP BY
        if (!use.length && s.rows.length === 1 && pool.length && !rows[0]) take(0, pool[0]);
        if (groups && s.rows.length === new Set(p.g).size) [...new Set(p.g)].forEach((g, j) => { if (!rows[j]) { const i = p.g.indexOf(g); if (!taken.has(i)) take(j, i); } });
      }
      s.rows.forEach((_, j) => { if (!rows[j]) rows[j] = { id: n++, from: -1 }; });
      // where the rows go that are not here any more: into the row of their group, or down
      p.rows.forEach((r, i) => { if (taken.has(i)) return; let into = -1; if (alive(i) && groups) { const mate = p.g.findIndex((g, x) => g === p.g[i] && taken.has(x)); if (mate >= 0) into = taken.get(mate); } else if (alive(i) && s.rows.length === 1 && p.rows.length > 1) into = 0; gone.push({ i, id: q.rows[i].id, into }); });
      out.push({ rows, cols, gone });
    });
    return out;
  }

  window.TableScene = function (el, stage) {
    const steps = fill(stage.steps), ids = follow(steps); let cur = 0, room = 9, plan = [];
    const wrap = (t, w) => { const out = []; String(t).split(' ').forEach(x => { while (wide(x) * FS > w && x.length > 3) { let k = x.length; while (k > 2 && wide(x.slice(0, k)) * FS > w) k--; out.push(x.slice(0, k)); x = x.slice(k); } const l = out.length - 1; if (l >= 0 && wide(out[l] + ' ' + x) * FS <= w) out[l] += ' ' + x; else out.push(x); }); return out.length ? out : ['']; };
    function layout(s, w) {
      const cells = s.rows.map(r => s.cols.map((_, j) => wrap(text(r[j]), w))), head = s.cols.map(c => wrap(c, w)), cw = s.cols.map((_, j) => Math.max(.9, ...head[j].map(x => wide(x) * HS), ...cells.map(r => Math.max(...r[j].map(x => wide(x) * FS)))) + .36);
      const W = cw.reduce((a, b) => a + b + .07, -.07), hh = Math.max(1, ...head.map(x => x.length)) * .36 + .24, X = []; let x = -W / 2; cw.forEach(c => { X.push(x + c / 2); x += c + .07; });
      const Y = [], RH = []; let y = -hh - .2; cells.forEach((r, i) => { const h = Math.max(1, ...r.map(c => c.length)) * LH + .24; if (s.g && i && s.g[i] !== s.g[i - 1]) y -= .34; Y.push(y - h / 2); RH.push(h); y -= h + .12; });
      if (!s.rows.length) y -= .8; return { cells, head, cw, W, hh, X, Y, RH, H: -y - .1 };
    }
    // one width limit for the whole query: the one that keeps the smallest text of all steps largest
    function measure() {
      const w = el.clientWidth - 24, h = el.clientHeight - 64; let best = 0; [9, 6, 4.4, 3.4, 2.7, 2.2].forEach(r => { const px = Math.min(...steps.map(s => { const p = layout(s, r); return Math.min(w / (p.W + .7), h / (p.H + .5)); })); if (px > best * 1.04) { best = px; room = r; } }); plan = steps.map(s => layout(s, room));
    }
    function show(to, from, anim) {
      const s = steps[to], P = plan[to], I = ids[to], L = [], next = anim && to === from + 1, back = plan[from], J = ids[from], leave = {}, m = i => (s.m || '').charAt(i), was = new Map(next ? J.rows.map((r, i) => [r.id, i]) : []), had = new Set(next ? J.cols.map(c => c.id) : []); cur = to;
      const left = P.X[0] - P.cw[0] / 2;
      s.cols.forEach((c, j) => {
        const src = (s.src || '').charAt(j), hot = (s.hot || []).includes(j), [mt, ink] = hot ? ['hot', 'num'] : src === 'b' ? ['ball4', 'on4'] : ['tray', 'white'], fresh = next && !had.has(I.cols[j].id), n = P.head[j].length;
        L.push({ k: 'h' + I.cols[j].id, t: 'block', x: P.X[j], y: -P.hh / 2, z: .06, w: P.cw[j], h: P.hh, d: .4, r: .12, m: mt, flip: 0, delay: fresh ? .12 : 0, dur: .5, src: fresh && src === 'b' ? [P.W / 2 + 3, -P.hh / 2, 1] : undefined, lk: P.head[j].join('/') + ink + P.cw[j].toFixed(2), lines: P.head[j].map((t, i) => [t, 0, ((n - 1) / 2 - i) * .36, HS, ink, 'm', 700]) });
      });
      // trays under the groups
      if (s.g) [...new Set(s.g)].forEach((g, n) => { const at = s.g.map((x, i) => x === g ? i : -1).filter(i => i >= 0), a = P.Y[at[0]] + P.RH[at[0]] / 2 + .11, b = P.Y[at[at.length - 1]] - P.RH[at[at.length - 1]] / 2 - .11; L.push({ k: 'g' + g, t: 'block', x: 0, y: (a + b) / 2, z: -.42, w: P.W + .56, h: a - b, d: .2, r: .16, m: TRAY[n % 4], delay: next && !steps[from].g ? .45 + n * .1 : 0, dur: .45 }); });
      const sorted = next && I.rows.map(r => was.get(r.id)).filter(x => x !== undefined), moved = sorted && sorted.some((x, i) => i && x < sorted[i - 1]);
      // sorting: rows on their way down stay at the back, rows on their way up pass in front, so no row goes through another
      const layers = moved ? [...new Set(I.rows.map((r, i) => i - was.get(r.id)).filter(x => !isNaN(x)))].sort((a, b) => b - a) : [];
      s.rows.forEach((r, i) => {
        const id = I.rows[i].id, mk = m(i), out = mk === 'd', y = P.Y[i], tilt = out ? -.035 : 0, z = out ? -.12 : mk === 'h' ? .22 : 0, old = was.get(id), fresh = next && old === undefined, copy = I.rows[i].from, dx = out ? .2 : 0, wait = fresh ? .15 + i * .06 : 0;
        const hop = moved && old !== undefined ? .001 + .5 * layers.indexOf(i - old) : false, merged = next && I.gone.some(g => g.into === i);
        // a copy starts at the row it was made from, a new row comes in from below
        const start = fresh ? copy >= 0 ? [0, back.Y[copy], .6] : [0, -P.H - 1.4, 1] : null, off = x => fresh ? [x + start[0], start[1], start[2]] : undefined;
        L.push({ k: 'r' + id, t: 'block', x: dx, y, z: z - .22, w: P.W + .3, h: P.RH[i] - .02, d: .18, r: .12, m: out ? 'mapb' : mk === 'n' ? 'ball3' : mk === 'h' ? 'hot' : 'board', tilt, hop, delay: wait, dur: moved ? .8 : .6, src: off(0) });
        s.cols.forEach((_, j) => {
          const cid = I.cols[j].id, k = id + '_' + cid, v = r[j], nul = v === null || v === undefined, src = (s.src || '').charAt(j), hot = (s.hot || []).includes(j), key = (s.key || []).includes(j), dock = next && !fresh && !had.has(cid), cx = P.X[j], x = dx + cx, yy = y + cx * Math.sin(tilt), w = P.cw[j], h = P.RH[i] - .16;
          const mt = out ? 'dep' : hot ? 'hot' : mk === 'n' ? 'pale3' : mk === 'h' ? 'pale1' : key ? 'pale3' : src === 'b' ? 'pale4' : 'box', from2 = fresh ? off(cx) : dock && src === 'b' ? [P.W / 2 + 3, y, 1.2] : undefined, common = { x, y: yy, z, tilt, hop, src: from2, delay: fresh ? wait : dock ? (merged ? .5 : .2) + i * .07 : wait, dur: moved ? .8 : dock || fresh ? .55 : .6 };
          if (nul) {
            const t = .09, ink = out ? 'num' : 'white'; L.push({ ...common, k: 'c' + k, t: 'obj', sig: 'nul' + w.toFixed(2) + h.toFixed(2) + mt, build: q => { const g = new q.T.Group(); [[0, h / 2 - t / 2, w, t], [0, -h / 2 + t / 2, w, t], [-w / 2 + t / 2, 0, t, h], [w / 2 - t / 2, 0, t, h]].forEach(([a, b, c, d]) => { const f = q.mesh(q.round(c, d, .24, .045), mt === 'box' ? 'no' : mt, g); f.position.set(a, b, 0); }); return g; } });
            L.push({ ...common, k: 't' + k, t: 'text', w: w - .2, h: Math.min(h, .52), z: z - .1, s: 'NULL', c: ink, f: .56, up: 0 });
          } else {
            const lines = P.cells[i][j], n = lines.length, num = typeof v === 'number', before = next && old !== undefined && J.cols.findIndex(c => c.id === cid), changed = before >= 0 && before !== false && text(steps[from].rows[old][before]) !== text(v);
            L.push({ ...common, k: 'c' + k, t: 'block', w, h, d: .3, r: .1, m: mt, flip: changed ? 1 : 0, lk: lines.join('/') + w.toFixed(2) + h.toFixed(2) + num, lines: lines.map((t, q) => [t, num ? w / 2 - .18 : -w / 2 + .18, ((n - 1) / 2 - q) * LH, FS, 'num', num ? 'r' : 'l', 500]) });
          }
        });
      });
      if (!s.rows.length) L.push({ k: 'none', t: 'block', x: 0, y: -P.hh - .75, z: 0, w: Math.max(3, P.W * .6), h: .7, d: .3, r: .14, m: 'no', lk: 'none', lines: [['(no rows)', 0, 0, FS, 'num', 'm', 600]], delay: next ? .3 : 0 });
      // the way out: into the row of the group, or off the board
      if (next) {
        const here = new Set(I.cols.map(c => c.id));
        I.gone.forEach((g, n) => { const drop = g.into < 0, wasOut = (steps[from].m || '').charAt(g.i) === 'd', t0 = wasOut ? -.035 : 0, tilt = drop ? -.32 : 0, go = (k, x, dz) => { leave[k] = { src: undefined, tilt0: t0, tilt, to: drop ? [x + .5, -P.H - 3 + x * Math.sin(-.32), 1.6 + dz] : [x * (P.W / back.W), P.Y[g.into], dz - .62], shrink: 0, delay: drop ? n * .06 : 0, dur: drop ? .6 : .55 }; };
          go('r' + g.id, 0, -.22); J.cols.forEach((c, j) => { if (!drop && !here.has(c.id)) return; go('c' + g.id + '_' + c.id, back.X[j], 0); go('t' + g.id + '_' + c.id, back.X[j], -.1); }); });
        // columns that are not selected shrink away first
        J.cols.forEach((c, j) => { if (here.has(c.id)) return; const off = y => ({ src: undefined, to: [back.X[j], y - .25, .3], shrink: 1, dur: .22 }); leave['h' + c.id] = off(-back.hh / 2); J.rows.forEach((r, i) => { const k = r.id + '_' + c.id; if (!leave['c' + k]) leave['c' + k] = leave['t' + k] = off(back.Y[i]); }); });
      }
      void left; view.frame({ yaw: .1, pitch: .12, box: [-P.W / 2 - .28, P.W / 2 + .28, -P.H - .08, .04, -.4, .35], wall: true, back: -.62, max: el.clientWidth < 520 ? 58 : 74 }, [46, 12, 14, 12], anim); view.set(L, anim, null, leave);
    }
    const view = window.Stage(el, { resize: () => { measure(); show(cur, cur, false); }, theme: () => { } }); measure(); void calm;
    return { show, cls: 'sql', stage: view };
  };
  window.TableScene.fill = fill; window.TableScene.follow = follow;
})();
