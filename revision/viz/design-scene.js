// 3D scenes for system design. BoardScene: an architecture board where parts appear step by step and small figures carry the requests.
// ClassScene: class cards joined by their relations. CallScene: one method call per step between objects.
// Each returns { show(to, from, anim), cls } for Player. Input is the flow data in hld/data, lld/data and "System design/data".
(function () {
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), ease = u => u < .5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2, bump = x => x <= 0 || x >= 1 ? 0 : Math.sin(Math.PI * x);
  const pair = (a, b) => a < b ? a + '|' + b : b + '|' + a, sum = a => a.reduce((x, y) => x + y, 0);
  const at = (a, q, b, u) => a.map((x, i) => (1 - u) * (1 - u) * x + 2 * u * (1 - u) * q[i] + u * u * b[i]);

  // Smallest places on one axis that keep the order: need(i, j) = distance from i to j when i comes first, or 0 for no rule.
  // Taking the middle between packing to the start and packing to the end spreads the free room evenly.
  function pack(order, need) {
    const n = order.length, lo = Array(n).fill(0), hi = Array(n), rule = (i, j) => need(order[i], order[j]), out = {};
    for (let j = 0; j < n; j++) for (let i = 0; i < j; i++) { const d = rule(i, j); if (d) lo[j] = Math.max(lo[j], lo[i] + d); } const end = Math.max(...lo); hi.fill(end);
    for (let i = n - 1; i >= 0; i--) for (let j = i + 1; j < n; j++) { const d = rule(i, j); if (d) hi[i] = Math.min(hi[i], hi[j] - d); } order.forEach((k, i) => { out[k] = (lo[i] + hi[i]) / 2; }); return out;
  }
  const lanes = v => { const s = [...new Set(v)].sort((a, b) => a - b), at = new Map(); let n = -1, first = -1e9; s.forEach(x => { if (x - first > 42) { n++; first = x; } at.set(x, n); }); return v.map(x => at.get(x)); };

  // ---- tags: small texts over the canvas. A tag takes the free place nearest to its point. ----
  function Tags(el) {
    const all = new Map();
    function put(list) { const keep = new Set(); list.forEach(t => { keep.add(t.k); let d = all.get(t.k); if (!d) { d = document.createElement('div'); el.append(d); all.set(t.k, d); d.w = 0; } if (d.src !== t.html || d.cls !== t.cls) { d.src = t.html; d.cls = t.cls; d.className = 'tip ' + (t.cls || ''); d.innerHTML = t.html; d.w = 0; } d.t = t; }); all.forEach((d, k) => { if (!keep.has(k)) { d.remove(); all.delete(k); } }); }
    // spots: key -> [x, y] on the pane; solid: rectangles to stay away from
    function draw(spots, solid, W, H) {
      const taken = solid.map(r => [...r, .8]);
      all.forEach((d, k) => {
        const s = spots[k]; if (!s) { d.style.visibility = 'hidden'; return; } if (!d.w) { d.w = d.offsetWidth; d.h = d.offsetHeight; }
        const w = d.w, h = d.h, near = s[2] || 16, tries = d.t.fixed || s[3] ? [[0, -near - h / 2]] : [[0, -near - h / 2], [0, near + h / 2], [w / 2 + near, 0], [-w / 2 - near, 0], [w * .4, -near - h / 2], [-w * .4, -near - h / 2], [w * .4, near + h / 2], [-w * .4, near + h / 2], [w * .55 + near, -h * .9], [-w * .55 - near, -h * .9], [w * .55 + near, h * .9], [-w * .55 - near, h * .9], [0, -near - h * 1.6], [0, near + h * 1.6], [w / 2 + near + 24, 0], [-w / 2 - near - 24, 0]];
        let best = null; tries.forEach(([dx, dy], i) => { const x = clamp(s[0] + dx, w / 2 + 4, W - w / 2 - 4), y = clamp(s[1] + dy, h / 2 + 2, H - h / 2 - 2); let c = i * 20 + Math.hypot(x - s[0] - dx, y - s[1] - dy) * 6; taken.forEach(r => { c += Math.max(0, Math.min(x + w / 2 + 3, r[2]) - Math.max(x - w / 2 - 3, r[0])) * Math.max(0, Math.min(y + h / 2 + 1, r[3]) - Math.max(y - h / 2 - 1, r[1])) * r[4]; }); if (!best || c < best[0]) best = [c, x, y]; });
        const [, x, y] = best; d.style.visibility = ''; d.style.transform = `translate(${(x - w / 2).toFixed(1)}px,${(y - h / 2).toFixed(1)}px)`; if (!s[3]) taken.push([x - w / 2, y - h / 2, x + w / 2, y + h / 2, 3]);
      });
    }
    return { put, draw };
  }

  // ================= the parts of an architecture =================
  const G = {};
  function shapes(T) {
    if (G.gear) return G;
    const gear = new T.Shape(), n = 9; for (let i = 0; i < n * 4; i++) { const r = i % 4 < 2 ? .62 : .46, q = (i + (i % 4 === 0 ? .22 : i % 4 === 1 ? -.22 : 0)) / (n * 4) * Math.PI * 2; gear[i ? 'lineTo' : 'moveTo'](Math.cos(q) * r, Math.sin(q) * r); }
    const hole = new T.Path(); hole.absarc(0, 0, .2, 0, Math.PI * 2, true); gear.holes.push(hole);
    G.gear = new T.ExtrudeGeometry(gear, { depth: .24, bevelEnabled: true, bevelSize: .035, bevelThickness: .035, bevelSegments: 3, curveSegments: 20 }).translate(0, 0, -.12);
    const b = new T.Shape(); [[.1, .62], [-.3, -.06], [-.04, -.06], [-.12, -.62], [.32, .12], [.05, .12], [.2, .62]].forEach(([x, y], i) => b[i ? 'lineTo' : 'moveTo'](x, y));
    G.bolt = new T.ExtrudeGeometry(b, { depth: .16, bevelEnabled: true, bevelSize: .03, bevelThickness: .03, bevelSegments: 3 }).translate(0, 0, -.08);
    const lathe = (p, k = 40) => new T.LatheGeometry(p.map(([x, y]) => new T.Vector2(x, y)), k);
    G.disc = lathe([[0, 0], [.84, 0], [.9, .06], [.9, .34], [.84, .4], [0, .4]]);
    G.bucket = lathe([[0, 0], [.56, 0], [.62, .05], [.86, 1.02], [.9, 1.08], [.85, 1.12], [.8, 1.06], [.58, .14], [0, .12]]);
    G.hex = new T.CylinderGeometry(.92, 1, .5, 6, 1); G.arrow = new T.ConeGeometry(.17, .42, 20); G.ball = new T.SphereGeometry(1, 40, 28); G.dot = new T.SphereGeometry(.055, 12, 10); G.ring = new T.TorusGeometry(1, .045, 10, 48); G.stand = lathe([[0, 0], [.5, 0], [.54, .05], [.5, .1], [.12, .16], [.1, .3], [0, .3]]);
    return G;
  }
  // Every part stands on y = 0, about 2 wide and 1.4 high. side = the board runs from top to bottom.
  const BUILD = {
    service(k, g, S, n) {
      const rack = (x, z, s) => { const q = new k.T.Group(); q.position.set(x, 0, z); q.scale.setScalar(s); g.add(q); for (let i = 0; i < 3; i++) { const b = k.mesh(k.round(1.75, .4, 1.05, .1), 'tray', q); b.position.y = .2 + i * .43; const f = k.mesh(k.round(1.05, .13, .06, .03), 'board', q); f.position.set(-.18, .2 + i * .43, .52); [.52, .68].forEach((x, j) => { const l = k.mesh(S.dot, j === i % 2 ? 'hot' : 'ball3', q); l.position.set(x, .2 + i * .43, .54); l.castShadow = false; }); } };
      if (n.many) { rack(.42, -.62, .86); rack(.2, -.3, .93); rack(-.12, .06, 1); } else rack(0, 0, 1);
    },
    lb(k, g, S, n, side) { const b = k.mesh(S.hex, 'board', g); b.position.y = .28; const t = k.mesh(new k.T.CylinderGeometry(.74, .78, .1, 6), 'box', g); t.position.y = .56; [-1, 0, 1].forEach(i => { const a = k.mesh(S.arrow, i ? 'tray' : 'map', g), q = (side ? -Math.PI / 2 : 0) + i * -.62; a.position.set(Math.cos(q) * .38, .78, -Math.sin(q) * .38); a.quaternion.setFromUnitVectors(new k.T.Vector3(0, 1, 0), new k.T.Vector3(Math.cos(q), 0, -Math.sin(q))); }); },
    cache(k, g, S) { for (let i = 0; i < 2; i++) { const b = k.mesh(k.round(1.7, .3, 1, .1), i ? 'map' : 'mapb', g); b.position.y = .15 + i * .32; } const z = k.mesh(S.bolt, 'hot', g); z.position.set(0, 1.24, 0); z.rotation.z = -.08; },
    db(k, g, S) { for (let i = 0; i < 3; i++) { const d = k.mesh(S.disc, i === 1 ? 'box' : 'water2', g); d.position.y = i * .44; } },
    queue(k, g, S, n, side) { const q = new k.T.Group(); g.add(q); if (side) q.rotation.y = 0; const b = k.mesh(k.round(2.25, .2, 1, .09), 'board', q); b.position.y = .3; [-.5, .5].forEach(z => { const r = k.mesh(k.round(2.25, .22, .1, .05), 'tray', q); r.position.set(0, .46, z); }); [-.85, .85].forEach(x => { const l = k.mesh(k.round(.18, .3, .8, .05), 'tray', q); l.position.set(x, .12, 0); }); ['hot', 'map', 'box', 'ball3'].forEach((m, i) => { const c = k.mesh(k.round(.4, .4, .4, .09), m, q); c.position.set(-.81 + i * .54, .62, 0); }); },
    worker(k, g, S, n) { const w = (x, y, z, s, m, r) => { const a = k.mesh(S.gear, m, g); a.position.set(x, y, z); a.scale.setScalar(s); a.rotation.z = r; return a; }; const b = k.mesh(k.round(1.8, .24, 1, .1), 'tray', g); b.position.y = .12; const a = w(-.3, .92, 0, 1, 'ball4', 0), c = w(.62, .66, .02, .6, 'hot', .35); g.spin = [[a, 1], [c, -1.66]]; },
    cdn(k, g, S) { const s = k.mesh(S.stand, 'tray', g), b = k.mesh(S.ball, 'water2', g); b.scale.setScalar(.66); b.position.y = .92; const o = new k.T.Group(); o.position.y = .92; o.scale.setScalar(.675); o.rotation.z = .35; g.add(o); const r = k.mesh(S.ring, 'box', o); r.rotation.x = Math.PI / 2; const u = k.mesh(S.ring, 'box', o); u.rotation.y = .4; const v = k.mesh(S.ring, 'box', o); v.rotation.y = -1.2; [[.5, .6, .62], [-.62, .3, .72], [.15, -.45, .88]].forEach(p => { const d = k.mesh(S.dot, 'hot', o); d.scale.setScalar(2.2); d.position.set(...p); }); g.spin = [[o, .5, 'y']]; void s; },
    blob(k, g, S) { k.mesh(S.bucket, 'ball3', g); [['hot', -.32, 1.02, .1, .3], ['map', .3, 1.06, -.12, -.4], ['box', 0, 1.18, -.3, .2], ['tray', .1, .98, .42, .7]].forEach(([m, x, y, z, r]) => { const c = k.mesh(k.round(.46, .46, .46, .1), m, g); c.position.set(x, y, z); c.rotation.set(r * .5, r, r * .3); }); },
    key(k, g) { const b = k.mesh(k.round(1.5, .5, .8, .16), 'dep', g); b.position.y = .25; const t = k.mesh(k.round(1.1, .1, .5, .05), 'box', g); t.position.y = .53; const h = k.mesh(k.round(.3, .12, .3, .05), 'map', g); h.position.set(-.32, .6, 0); },
    ext(k, g, S) { const b = k.mesh(k.round(1.35, 1.35, .95, .1), 'no', g); b.position.y = .675; const r = k.mesh(k.round(1.55, .16, 1.1, .07), 'board', g); r.position.y = 1.38; for (let i = 0; i < 6; i++) { const w = k.mesh(k.round(.24, .28, .06, .03), i === 4 ? 'hot' : 'box', g); w.position.set(-.38 + i % 3 * .38, i < 3 ? 1.02 : .56, .475); } },
    client(k, g, S) { const p = k.mesh(k.round(.98, 1.5, .16, .13), 'board', g); p.position.set(.32, .77, -.12); p.rotation.x = -.12; const s = new k.T.Group(); s.position.copy(p.position); s.rotation.copy(p.rotation); g.add(s); const f = k.mesh(k.round(.8, 1.24, .04, .06), 'box', s); f.position.z = .085; [['map', -.2, .36], ['hot', .2, .36], ['ball3', -.2, .02], ['tray', .2, .02]].forEach(([m, x, y]) => { const a = k.mesh(k.round(.28, .26, .05, .05), m, s); a.position.set(x, y, .11); }); const b = k.mesh(k.round(.66, .16, .05, .05), 'no', s); b.position.set(0, -.38, .11); const u = k.guy('ball4'); u.scale.setScalar(1.35); u.position.set(-.55, 0, .28); g.add(u); }
  };

  window.BoardScene = function (el, flow, opt = {}) {
    const T = window.THREE, dg = flow.diagram, steps = flow.steps, tags = Tags(el);
    const size = t => sum([...t].map(c => /[mwMW@#%]/.test(c) ? .86 : /[iljtf.,:'| 1()]/.test(c) ? .36 : /[A-Z0-9]/.test(c) ? .68 : .58));
    // names never change place, so each part keeps the widest text it has in any step
    const wrap = (t, f, w) => { const out = []; String(t).split(' ').forEach(x => { const l = out.length - 1; if (l >= 0 && size(out[l] + ' ' + x) * f <= w) out[l] += ' ' + x; else out.push(x); }); return out; }, NAME = .42, SUB = .31;
    // a nameplate: name and small text, on more lines when the pane is narrow
    const plate = (label, sub, w) => { const A = wrap(label, NAME, w), B = sub ? wrap(sub.replace('⟂', '|'), SUB, w) : []; return { A, B, h: .18 + A.length * .44 + B.length * .33, w: Math.max(...A.map(x => size(x) * NAME), ...B.map(x => size(x) * SUB), 0) }; };
    // names never change place, so each part keeps the widest text it has in any step
    const nodes = dg.nodes.map(n => ({ ...n, many: /servers|workers|services|transcoders/i.test(n.label), subs: [n.sub || '', ...steps.map(s => s.set && s.set[n.id] && s.set[n.id].sub || '')] }));
    const measure = w => nodes.forEach(n => { const q = n.subs.map(s => plate(n.label, s, w)); n.lim = w; n.pw = clamp(Math.max(...q.map(x => x.w)) + .34, 1.9, 9); n.ph = Math.max(...q.map(x => x.h)); });
    const by = Object.fromEntries(nodes.map(n => [n.id, n]));
    const added = []; { const seen = new Set(); steps.forEach((s, i) => { if (flow.progressive) (s.add || []).forEach(x => seen.add(x)); added[i] = flow.progressive ? new Set(seen) : new Set(nodes.map(n => n.id)); }); }

    // ---- places: keep the drawing's rows and columns, but give every part room; on a narrow pane the board runs downwards ----
    const PITCH = .9, BACK = .7, HIGH = 1.4, SIN = Math.sin(PITCH), COS = Math.cos(PITCH), front = n => .75 + n.ph; let P = {}, side = false;
    const joined = new Set(dg.edges.map(e => pair(e[0], e[1]))), link = (a, b) => joined.has(pair(a.id, b.id));
    function plan() {
      const W = Math.max(200, el.clientWidth), H = Math.max(200, el.clientHeight); let best = null;
      for (const flip of [false, true]) for (const lim of [2.1, 2.6, 3.2]) {
        measure(lim); const row = lanes(nodes.map(n => flip ? n.x : n.y)), col = lanes(nodes.map(n => flip ? n.y : n.x)), uniq = v => [...new Set(v)].sort((a, b) => a - b);
        // two parts of one row stand side by side; columns of different rows only keep their order
        const cx = pack(uniq(col), (a, b) => { let d = .5; nodes.forEach((n, i) => { if (col[i] === a) nodes.forEach((m, j) => { if (col[j] === b && row[i] === row[j]) d = Math.max(d, (n.pw + m.pw) / 2 + (link(n, m) ? 1.05 : .4)); }); }); return d; }), X = col.map(c => cx[c]);
        // rows need full depth only where parts really stand behind each other
        const rz = pack(uniq(row), (a, b) => { let d = 2.1; nodes.forEach((n, i) => { if (row[i] === a) nodes.forEach((m, j) => { if (row[j] === b && Math.abs(X[i] - X[j]) < (n.pw + m.pw) / 2 + .25) d = Math.max(d, front(n) + BACK + (link(n, m) ? 1.15 : .75)); }); }); return d; }), Z = row.map(r => rz[r]);
        const wide = Math.max(...X.map((x, i) => x + nodes[i].pw / 2)) - Math.min(...X.map((x, i) => x - nodes[i].pw / 2)), deep = Math.max(...Z.map((z, i) => z + front(nodes[i]))) - Math.min(...Z) + BACK, tall = deep * SIN + HIGH * COS, s = Math.min((W - 28) / wide, (H - 56) / tall), score = s * (flip ? .95 : 1) * (lim < 3 ? .97 : 1);
        if (!best || score > best.score) { const kx = clamp((W - 28) / s / wide, 1, 1.35), kz = clamp((H - 56) / s / tall, 1, 1.35); best = { score, lim, X: X.map(x => x * kx), Z: Z.map(z => z * kz), flip }; }
      }
      measure(best.lim);
      const mx = (Math.max(...best.X) + Math.min(...best.X)) / 2, mz = (Math.max(...best.Z) + Math.min(...best.Z)) / 2; side = best.flip; P = {}; nodes.forEach((n, i) => { P[n.id] = [best.X[i] - mx, best.Z[i] - mz]; });
    }

    // ---- one step as a list of pieces ----
    let cur = 0, runs = [], notes = [], loop = 0, moving = -1, plates = [];
    function road(a, b, e, vis) {
      const A = P[a], B = P[b], others = nodes.filter(n => n.id !== a && n.id !== b && vis.has(n.id)), len = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1, nx = -(B[1] - A[1]) / len, nz = (B[0] - A[0]) / len, base = ((e[2] || {}).bend || 0) * .022 * (side ? -1 : 1);
      const cut = (p, n, t) => { const dx = t[0] - p[0], dz = t[1] - p[1], w = Math.max(1.05, n.pw / 2) + .1, kx = dx ? w / Math.abs(dx) : 99, kz = dz ? (dz > 0 ? front(n) + .18 : .3) / Math.abs(dz) : 99, u = Math.min(kx, kz, .92); return kz < kx && dz < 0 ? [p[0] + dx * u, 1.3, p[1] - .3] : [p[0] + dx * u, .14, p[1] + dz * u]; };
      // a road to a part further back comes in low, or its arrow would point straight away from the viewer
      // try gentle bends to both sides and keep the first one that does not run over another part
      const xs = nodes.map(n => P[n.id][0]), zs = nodes.map(n => P[n.id][1]), x0 = Math.min(...xs) - 1.4, x1 = Math.max(...xs) + 1.4, z0 = Math.min(...zs) - 1, z1 = Math.max(...zs) + 2; let best = null;
      for (const k of [0, .8, -.8, 1.6, -1.6, 2.4, -2.4, 3.2, -3.2, 4.2, -4.2, 5.4, -5.4]) {
        const m = [(A[0] + B[0]) / 2 + nx * (base + k), (A[1] + B[1]) / 2 + nz * (base + k)], near = Math.abs(base + k) < .1, p = cut(A, by[a], near ? B : m), q = cut(B, by[b], near ? A : m), up = Math.max(p[1], q[1]), away = p[1] > 1, c = [near ? (p[0] + q[0]) / 2 : m[0], away ? .3 : up > 1 ? up + .15 : up, near ? (p[2] + q[2]) / 2 : m[1]]; let cost = Math.abs(k) * 1.5, hits = 0;
        for (let i = 1; i < 16; i++) { const t = at(p, c, q, i / 16), z = t[2] - t[1] * COS / SIN; others.forEach(n => { const [ox, oz] = P[n.id]; if (Math.abs(t[0] - ox) < Math.max(1.1, n.pw / 2) + .12 && z > oz - 1.7 && z < oz + front(n) + .08) { cost += z > oz + .4 ? 5 : 3; hits++; } }); if (t[0] < x0 || t[0] > x1 || t[2] < z0 || t[2] > z1) cost += 3; }
        if (hits) c[1] = up > 1 ? -1.1 : -Math.min(.5, len * .06); // it still crosses: pass under the names
        if (!best || cost < best.cost) best = { cost, r: { a: p, b: q, q: c } }; if (!cost) break;
      }
      return best.r;
    }
    function scene(i, fresh) {
      const st = steps[i], vis = added[i], on = new Set(st.on || []), bad = new Set(st.bad || []), L = [], roads = {}; let order = 0;
      const hot = new Set((st.edges || []).map(x => pair(...x.split('-')))), red = new Set((st.badEdges || []).map(x => pair(...x.split('-')))); (st.dots || []).forEach(d => hot.add(pair(d.from, d.to)));
      plates = [];
      nodes.forEach(n => {
        if (!vis.has(n.id)) return; const s = { ...n, ...(st.set && st.set[n.id]) }, [x, z] = P[n.id], isNew = fresh && fresh(n.id), delay = isNew ? .12 + order++ * .14 : 0;
        if (n.kind !== 'note') L.push({ k: 'n' + n.id, t: 'obj', sig: n.kind + side, build: k => { const g = new k.T.Group(); (BUILD[n.kind] || BUILD.service)(k, g, shapes(k.T), n, side); return g; }, x, y: 0, z, delay, dur: .55, shake: bad.has(n.id) });
        const m = bad.has(n.id) ? 'mapb' : on.has(n.id) ? 'hot' : 'box', ink = m === 'mapb' ? 'white' : 'num', q = plate(s.label, s.sub, n.lim), h = q.h, lines = []; let ty = h / 2 - .09; q.A.forEach(t => { lines.push([t, 0, ty - .22, NAME, ink, 'm']); ty -= .44; }); q.B.forEach(t => { lines.push([t, 0, ty - .165, SUB, ink, 'm', 500]); ty -= .33; });
        L.push({ k: 'p' + n.id, t: 'block', x, y: .06 + h / 2 * Math.cos(PITCH), z: z + .78 + h / 2 * Math.sin(PITCH), w: n.pw, h, d: .16, r: .08, m, rx: -PITCH, delay: delay && delay + .1, dur: .5, lk: s.label + '|' + (s.sub || '') + ink, lines });
        plates.push([x, z, n.pw, front(n)]);
      });
      dg.edges.forEach(e => {
        const [a, b, o = {}] = e; if (!vis.has(a) || !vis.has(b) || !P[a] || !P[b] || o.unless && vis.has(o.unless)) return; const k = pair(a, b), r = road(a, b, e, vis); roads[k] = { ...r, from: a };
        L.push({ k: 'e' + k, t: 'edge', ...r, m: red.has(k) ? 'mapb' : hot.has(k) ? 'hot' : 'tray', th: hot.has(k) || red.has(k) ? .085 : .055, arrow: o.arrow !== false, dash: o.dash, delay: fresh && (fresh(a) || fresh(b)) ? .3 + order * .1 : 0, dur: .45 });
        if (o.label) notes.push({ k: 'el' + k, html: esc(o.label), cls: 'plain', p: at(r.a, r.q, r.b, .5) });
      });
      return { L, roads, order };
    }
    const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'), BALL = { req: 'ball', res: 'ball3', err: 'ball2', evt: 'ball4' };
    const GO = .95, GAP = .22, REST = 1.7, LOOPS = 4; let start = 0;

    function show(to, from, anim) {
      const st = steps[to], back = to < from, seen = to === from && !anim ? null : added[from]; cur = to; notes = [];
      const S = scene(to, id => anim && (!seen || !seen.has(id)));
      // the figures and their messages
      const uses = {}; runs = (st.dots || []).map((d, i) => { const r = S.roads[pair(d.from, d.to)]; if (!r) return null; const k = pair(d.from, d.to); (uses[k] = uses[k] || []).push(i); return { i, d, r, k, rev: r.from !== d.from }; }).filter(Boolean);
      runs.forEach((x, j) => { const n = uses[x.k].length, w = uses[x.k].indexOf(x.i); x.u = n === 1 ? .52 : (x.rev ? 1 - (w + 1) / (n + 1) : (w + 1) / (n + 1)); x.key = 'g' + j; x.m = BALL[x.d.kind || 'req']; const p = at(x.r.a, x.r.q, x.r.b, x.u); S.L.push({ k: x.key, t: 'guy', m: x.m, x: p[0], y: p[1] + .02, z: p[2], sc: .95, dur: .01 }); });
      if (runs.length === 2 && uses[runs[0].k].length === 2 && runs[0].u === runs[1].u) runs[1].u = 1 - runs[1].u;
      (st.anno || []).forEach((a, i) => { if (P[a.node]) notes.push({ k: 'a' + i, html: esc(a.text), cls: 'note', p: [P[a.node][0], 1.55, P[a.node][1]] }); });
      const many = runs.length > 1; tags.put([...runs.map((x, i) => x.d.label ? { k: x.key, cls: 'k-' + (x.d.kind || 'req'), html: (many ? `<b>${i + 1}</b>` : '') + esc(x.d.label) } : null).filter(Boolean), ...notes]);
      frame(to, !!anim || back); start = anim ? .35 + (S.order ? .35 + S.order * .14 : .15) : 0; loop = anim ? LOOPS : 0; moving = -1;
      stage.set(S.L, anim); if (!anim && opt.onHop) opt.onHop(-1);
    }
    const box = i => { const ids = [...added[i]].filter(x => P[x]), xs = ids.flatMap(k => [P[k][0] - Math.max(1.1, by[k].pw / 2), P[k][0] + Math.max(1.1, by[k].pw / 2)]), zs = ids.map(k => P[k][1]), zf = ids.map(k => P[k][1] + front(by[k])); return [Math.min(...xs), Math.max(...xs), 0, .9, Math.min(...zs) - BACK, Math.max(...zf)]; };
    function frame(i, move) { const small = el.clientWidth < 520; stage.frame({ yaw: .1, pitch: PITCH, box: box(i), max: small ? 62 : 84 }, [small ? 34 : 46, 14, 12, 14], move); }

    // where every figure is at this moment; null = all of them rest beside their message
    function moment(t) { if (!runs.length || !loop) return null; const one = runs.length * (GO + GAP) + REST, q = t - start; if (q < 0) return { idle: true }; const n = Math.floor(q / one); if (n >= loop) return null; const r = q - n * one, i = Math.floor(r / (GO + GAP)); return { i: Math.min(i, runs.length), u: clamp((r - i * (GO + GAP)) / GO), first: n === 0, r }; }
    let now = 99;
    function tick(t, live) {
      now = t; const m = moment(t); let hop = -1;
      (steps[cur].on || []).forEach(id => { const o = live.get('n' + id); if (o && o.g.spin && m) o.g.spin.forEach(([x, v, ax]) => { x.rotation[ax || 'z'] = t * v * 1.1; }); });
      runs.forEach((x, i) => {
        const o = live.get(x.key); if (!o) return; o.g.visible = true; if (!m) return;
        if (m.idle || i > m.i || i < m.i) { o.g.visible = !m.idle && i < m.i && m.i >= runs.length && false; }
        else { const e = ease(m.u), u = x.rev ? 1 - e : e, p = at(x.r.a, x.r.q, x.r.b, u), len = Math.hypot(x.r.a[0] - x.r.b[0], x.r.a[2] - x.r.b[2]), n = Math.max(1, Math.round(len / 1.1)), end = m.u >= 1 ? 0 : 1; hop = i; o.g.position.set(p[0], p[1] + .02 + Math.abs(Math.sin(u * Math.PI * n)) * .32, p[2]); o.g.scale.setScalar(Math.max(.001, .95 * Math.min(1, m.u * 7) * end)); }
      });
      // the part that receives a message jumps a little
      if (m && !m.idle) { runs.forEach((x, i) => { const k = (m.r - i * (GO + GAP) - GO) / .34; if (k > 0 && k < 1) { const o = live.get('n' + x.d.to); if (o) { o.g.position.y = bump(k) * .32; o.g.scale.set(1 + .05 * bump(k), 1 - .04 * bump(k * 2), 1 + .05 * bump(k)); } } }); }
      if (hop !== moving) { moving = hop; opt.onHop && opt.onHop(hop); }
      return !!m;
    }
    function after(project, W, H) {
      const m = moment(now), spots = {}, solid = []; const small = W < 520;
      plates.forEach(([x, z, w, f]) => { const a = project(x - w / 2, .1, z + f), b = project(x + w / 2, .85, z + .8), c = project(x - .8, 1.3, z - .4), d = project(x + .8, 0, z + .5); solid.push([a[0], b[1], b[0], a[1]], [Math.min(c[0], d[0]), c[1], Math.max(c[0], d[0]), d[1]]); });
      runs.forEach((x, i) => {
        if (!x.d.label) return; const y = .5; if (m && (m.idle || i > m.i)) return;
        const rest = at(x.r.a, x.r.q, x.r.b, x.u), p = project(rest[0], rest[1] + y, rest[2]);
        if (m && i === m.i && m.u < 1) { const u = x.rev ? 1 - ease(m.u) : ease(m.u), c = at(x.r.a, x.r.q, x.r.b, u), q = project(c[0], c[1] + y + .35, c[2]); spots[x.key] = [q[0], q[1], small ? 6 : 10, true]; } else spots[x.key] = [p[0], p[1], small ? 10 : 14];
      });
      notes.forEach(n => { const p = project(...n.p); spots[n.k] = [p[0], p[1], n.cls === 'plain' ? 4 : 8]; });
      tags.draw(spots, solid, W, H);
    }
    const stage = window.Stage(el, { after, tick, resize: () => { plan(); show(cur, cur, false); }, theme: () => { } }); plan(); void T;
    return { show, cls: 'board', stage };
  };

  // ================= class diagram =================
  const U = 50, LINE = .37, KIND = { interface: ['ball4', 'on4'], abstract: ['map', 'num'], enumeration: ['ball3', 'num'] };
  window.ClassScene = function (el, flow, opt = {}) {
    const dg = flow.diagram, steps = flow.steps, tags = Tags(el), by = Object.fromEntries(dg.classes.map(c => [c.id, c]));
    const full = c => { const f = (c.fields || []).length, m = (c.methods || []).length, head = c.stereo ? 1 : .72; return { w: Math.max((c.w || 196) / U, c.name.length * .27 + .7), h: head + (f + m ? .22 + (f + m) * LINE + (f && m ? .16 : 0) : .06), head }; }, shut = c => ({ w: clamp(c.name.length * .27 + .7, 1.5, 5), h: c.stereo ? 1.15 : .9, head: c.stereo ? 1.15 : .9 });
    // the box of a class in the original drawing
    const old = {}; dg.classes.forEach(c => { const f = (c.fields || []).length, m = (c.methods || []).length; old[c.id] = [c.x, c.y, c.x + (c.w || 196), c.y + 54 + (c.stereo ? 14 : 0) + (f ? f * 17 : 8) + (m ? m * 17 : 8)]; });
    function places(list, open, f, pile) {
      const m = new Map(list.map(c => { const o = open.has(c.id), q = o ? full(c) : shut(c), k = o ? f : 1; return [c.id, { c, open: o, f: k, w: q.w * k, h: q.h * k, head: q.head * k }]; })), ids = list.map(c => c.id), mid = (id, a) => (old[id][a] + old[id][a + 2]) / 2, over = (a, b, x) => Math.min(old[a][x + 2], old[b][x + 2]) - Math.max(old[a][x], old[b][x]) > 6;
      const rel = (a, b) => (dg.rels || []).some(r => r.from === a && r.to === b || r.from === b && r.to === a);
      const X = pack([...ids].sort((a, b) => mid(a, 0) - mid(b, 0)), (a, b) => over(a, b, 1) && !over(a, b, 0) ? (m.get(a).w + m.get(b).w) / 2 + (rel(a, b) ? 1.35 : .5) : over(a, b, 0) ? 0 : .3);
      const Y = pack([...ids].sort((a, b) => mid(a, 1) - mid(b, 1)), (a, b) => Math.abs(X[a] - X[b]) < (m.get(a).w + m.get(b).w) / 2 + .3 ? (m.get(a).h + m.get(b).h) / 2 + 1.05 : 0); m.forEach((q, id) => { q.x = X[id]; q.y = -Y[id]; });
      if (pile) { let y = 0; [...ids].sort((a, b) => mid(a, 1) - mid(b, 1) || mid(a, 0) - mid(b, 0)).forEach(id => { const q = m.get(id); q.x = 0; q.y = y - q.h / 2; y -= q.h + 1.05; }); } return m;
    }
    const vis = i => { if (!flow.progressive) return dg.classes; const s = new Set(); for (let k = 0; k <= i; k++) (steps[k].add || []).forEach(x => s.add(x)); return dg.classes.filter(c => s.has(c.id)); };
    let cur = 0, marks = [], cards = [];
    const PAD = () => el.clientWidth < 520 ? [16, 12, 14, 12] : [26, 22, 26, 22];
    function choose(i) {
      const on = new Set(steps[i].on || []), all = vis(i), W = el.clientWidth, H = el.clientHeight, p = PAD(), hot = new Set((steps[i].rels || []).flatMap(r => r.split('-')));
      const make = (list, open, f, pile) => { const m = places(list, open, f, pile), b = [...m.values()], box = [Math.min(...b.map(q => q.x - q.w / 2)), Math.max(...b.map(q => q.x + q.w / 2)), Math.min(...b.map(q => q.y - q.h / 2)), Math.max(...b.map(q => q.y + q.h / 2))]; return { m, box, s: Math.min((W - p[1] - p[3]) / (box[1] - box[0]), (H - p[0] - p[2]) / (box[3] - box[2])) }; };
      const everyone = new Set(all.map(c => c.id)), act = all.filter(c => on.has(c.id)), kin = new Set((dg.rels || []).flatMap(r => on.has(r.from) || on.has(r.to) ? [r.from, r.to] : [])), near = all.filter(c => on.has(c.id) || hot.has(c.id) || kin.has(c.id));
      const small = W < 520, text = small ? 36 : 43, names = small ? 27 : 33, tries = [[all, everyone, 1], [all, on, 1], [all, on, 1.25], [all, on, 1.5], [near, on, 1], [near, on, 1.25], [near, on, 1.5], [act, on, 1]];
      for (const [list, open, f] of tries) { if (!list.length) continue; const t = make(list, open, f); if (t.s * f >= text && t.s >= names) return t; if (list === act) { const u = make(list, open, f, true); return u.s > t.s * 1.1 ? u : t; } } return make(all, new Set(), 1);
    }
    function show(to, from, anim) {
      const plan = choose(to), st = steps[to], on = new Set(st.on || []), hot = new Set((st.rels || []).map(r => pair(...r.split('-')))), had = new Set(vis(from).map(c => c.id)), [x0, x1, y0, y1] = plan.box, cx = (x0 + x1) / 2, L = []; let n = 0; cur = to; marks = []; cards = [];
      plan.m.forEach((q, id) => {
        const c = q.c, x = q.x - cx, y = q.y, [m, ink] = KIND[c.stereo] || ['tray', 'white'], act = on.has(id), isNew = anim && (!had.has(id) || to === from), delay = isNew ? .1 + n++ * .13 : 0, hm = act ? 'hot' : m, hi = act ? 'num' : ink, hy = y + q.h / 2 - q.head / 2, z = act ? .16 : 0;
        const name = c.stereo ? [[`«${c.stereo}»`, 0, .25 * q.f, .27 * q.f, hi, 'm', 500], [c.name, 0, -.12 * q.f, .42 * q.f, hi, 'm']] : [[c.name, 0, 0, .42 * q.f, hi, 'm']];
        L.push({ k: 'h' + id, t: 'block', x, y: hy, z: z + .06, w: q.w, h: q.head, d: .5, r: .13, m: hm, lk: name.join() + q.w, lines: name, delay, dur: .5, flip: 0 }); cards.push([x - q.w / 2, y - q.h / 2, x + q.w / 2, y + q.h / 2]);
        if (!q.open) return; const f = c.fields || [], me = c.methods || []; if (!f.length && !me.length) return; const F = q.f, step = LINE * F, bh = q.h - .1, top = bh / 2 + .1 - q.head - .11 * F, lines = []; let row = top - step / 2;
        f.forEach(t => { lines.push([t, -q.w / 2 + .16 * F, row, .265 * F, 'num', 'l', 'mono']); row -= step; }); if (f.length && me.length) row -= .16 * F; me.forEach(t => { lines.push([t, -q.w / 2 + .16 * F, row, .265 * F, 'num', 'l', 'mono']); row -= step; });
        L.push({ k: 'b' + id, t: 'block', x, y: y - .05, z, w: q.w - .02, h: bh, d: .42, r: .13, m: 'box', lk: lines.join() + q.w, lines, delay: delay && delay + .08, dur: .5, flip: 0 });
      });
      (dg.rels || []).forEach((r, i) => {
        const a = plan.m.get(r.from), b = plan.m.get(r.to); if (!a || !b) return; const v = null, k = pair(r.from, r.to), lit = hot.has(k);
        const edge = (c, t) => { const dx = t[0] - c.x, dy = t[1] - c.y, u = Math.min(dx ? (c.w / 2 + .03) / Math.abs(dx) : 9, dy ? (c.h / 2 + .03) / Math.abs(dy) : 9, .49 * 2); return [c.x + dx * u, c.y + dy * u]; }, A = edge(a, v || [b.x, b.y]), B = edge(b, v || [a.x, a.y]), M = v || [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2], q3 = p => [p[0] - cx, p[1], 0];
        const own = r.type === 'composition' || r.type === 'aggregation', up = r.type === 'inherits' || r.type === 'implements', isNew = anim && (!had.has(r.from) || !had.has(r.to) || to === from);
        L.push({ k: 'r' + i, t: 'edge', a: q3(A), b: q3(B), q: q3(M), m: lit ? 'hot' : up ? 'ball4' : r.type === 'dependency' ? 'map' : 'tray', th: lit ? .07 : .05, head: own ? undefined : up ? 'tri' : 'cone', tail: own ? r.type === 'composition' ? 'dia' : 'dia0' : undefined, dash: r.type === 'implements' || r.type === 'dependency', delay: isNew ? .35 + n * .1 : 0, dur: .45 });
        const len = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1, d = [(B[0] - A[0]) / len, (B[1] - A[1]) / len], put = (p, s, t) => marks.push({ k: s + i, html: esc(t), cls: 'plain mono', p: [p[0] - cx, p[1], .1] });
        if (r.fm && len > .8) put([A[0] + d[0] * .16 - d[1] * (.2 + r.fm.length * .1), A[1] + d[1] * .16 + Math.abs(d[0]) * .28], 'f', r.fm); if (r.tm && len > .8) put([B[0] - d[0] * .16 + d[1] * (.2 + r.tm.length * .1), B[1] - d[1] * .16 + Math.abs(d[0]) * .28], 't', r.tm); if (r.label && len > 1.2) put([(A[0] + B[0]) / 2, (A[1] + B[1]) / 2 + .25], 'l', r.label);
      });
      tags.put(marks); stage.frame({ yaw: .16, pitch: .12, box: [x0 - cx, x1 - cx, y0, y1, -.25, .35], wall: true, back: -.55, max: el.clientWidth < 520 ? 62 : 78 }, PAD(), anim || to < from); stage.set(L, anim);
    }
    const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
    const stage = window.Stage(el, { after(project, W, H) { const s = {}; marks.forEach(m => { const p = project(...m.p); if (p[0] > 4 && p[0] < W - 4 && p[1] > 4 && p[1] < H - 4) s[m.k] = [p[0], p[1] + 10, 0]; }); tags.draw(s, cards.map(c => { const a = project(c[0], c[3], .3), b = project(c[2], c[1], .3); return [a[0], a[1], b[0], b[1]]; }), W, H); }, resize: () => show(cur, cur, false), theme: () => { } });
    return { show, cls: 'classes', stage };
  };

  // ================= calls between objects =================
  window.CallScene = function (el, flow, opt = {}) {
    const dg = flow.diagram, msgs = dg.msgs, parts = dg.parts, tags = Tags(el), n = parts.length, esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); let cur = 0, X = {}, now = 99, live0 = false, gap = 3, row = .8;
    const TOP = 0, Y = i => TOP - 1.15 - i * row, H = () => -Y(msgs.length - 1) + .75;
    function plan() { const w = el.clientWidth - 20, h = el.clientHeight - 30, tall = 1.15 + (msgs.length - 1) * row + 1.3; gap = clamp(w / h * tall / n, 1.75, 5.4); parts.forEach((p, i) => { X[p.id] = (i - (n - 1) / 2) * gap; }); }
    // a call keeps its object busy until it returns, or until its caller goes on with something else
    function busy(to) {
      const out = [], open = [], close = (n, i) => open.splice(n).forEach((o, k) => { let b = o.a; for (let j = o.a; j <= i; j++) if (msgs[j].from === o.id || msgs[j].to === o.id) b = j; o.b = k ? Math.min(b, i) : b; out.push(o); });
      msgs.slice(0, to + 1).forEach((m, i) => {
        if (!open.length) open.push({ id: m.from, a: i, first: true }); let k = open.length - 1; while (k > 0 && open[k].id !== m.from) k--; if (open[k].id !== m.from) return;
        if (k < open.length - 1) close(k + 1, i - 1); if (m.ret) { if (k || !open[k].first) close(k, i); } else if (m.from !== m.to) open.push({ id: m.to, a: i });
      });
      open.forEach(o => { o.b = to; o.on = true; out.push(o); }); return out;
    }
    const path = i => { const m = msgs[i], y = Y(i), a = X[m.from], b = X[m.to]; if (m.from === m.to) return { a: [a + .18, y + .17, .1], q: [a + Math.min(1.5, gap * .55), y, .1], b: [a + .18, y - .19, .1] }; const s = Math.sign(b - a); return { a: [a + s * .18, y, .1], q: [(a + b) / 2, y, .1], b: [b - s * .2, y, .1] }; };
    function show(to, from, anim) {
      const L = [], m = msgs[to], fresh = anim && to === from; cur = to; live0 = !!anim;
      parts.forEach((p, i) => { const act = p.id === m.from || p.id === m.to, w = Math.min(gap * .92, 3.4), size = Math.min(.42, (w - .3) / (p.name.length * .62)); const ink = act ? 'num' : 'white', cut = p.name.split(/(?<=[a-z])(?=[A-Z])| /), two = size < .34 && cut.length > 1, mid = cut.length > 2 && cut[0].length + cut[1].length < cut.slice(2).join('').length + 6 ? 2 : 1, pr = [cut.slice(0, mid).join(''), cut.slice(mid).join('')], s2 = Math.min(.38, (w - .22) / (Math.max(pr[0].length, pr[1].length) * .62));
        L.push({ k: 'h' + p.id, t: 'block', x: X[p.id], y: TOP, z: 0, w, h: .86, d: .6, r: .15, m: act ? 'hot' : 'tray', lk: p.name + act + w.toFixed(2), lines: two ? [[pr[0], 0, .18, s2, ink, 'm'], [pr[1], 0, -.19, s2, ink, 'm']] : [[p.name, 0, 0, size, ink, 'm']], delay: fresh ? i * .1 : 0, dur: .4, flip: 0 }, { k: 'l' + p.id, t: 'block', x: X[p.id], y: (TOP - .4 - H()) / 2, z: -.12, w: .09, h: H() - .4, d: .09, r: .04, m: 'no', delay: fresh ? .2 + i * .1 : 0, dur: .4 }); });
      const act = busy(to); act.forEach(o => { const a = Y(o.a) + .2, b = Y(o.b) - .24, deep = act.filter(x => x !== o && x.id === o.id && x.a < o.a && x.b >= o.a).length; L.push({ k: 'b' + o.id + o.a + (o.first ? 'f' : ''), t: 'block', x: X[o.id] + deep * .13, y: (a + b) / 2, z: deep * .09, w: .28, h: a - b, d: .28, r: .09, m: o.on ? 'map' : 'dep', dur: .3 }); });
      for (let i = 0; i <= to; i++) { const q = msgs[i], c = i === to; L.push({ k: 'm' + i, t: 'edge', ...path(i), m: c ? 'hot' : q.ret ? 'ball3' : 'tray', th: c ? .075 : .05, arrow: true, dash: q.ret, delay: 0, dur: c ? .9 : .3 }); }
      const e = path(to), u = m.from === m.to ? .5 : .97, p = at(e.a, e.q, e.b, u); L.push({ k: 'run', t: 'guy', m: m.ret ? 'ball3' : 'ball2', x: p[0], y: p[1] - .28, z: .5, sc: .92, dur: .01, quick: 1 });
      tags.put(msgs.slice(0, to + 1).map((q, i) => ({ k: 'm' + i, html: `<b>${i + 1}</b>${esc(q.label)}`, cls: 'call' + (i === to ? ' cur' : '') + (q.ret ? ' ret' : ''), fixed: true })));
      const w = (n - 1) * gap / 2 + Math.min(gap * .92, 3.4) / 2; stage.frame({ yaw: .12, pitch: .14, box: [-w, w, -H(), TOP + .41, -.3, .3], wall: true, back: -.5, max: 96 }, [14, 10, 12, 10]); stage.set(L, anim);
    }
    const stage = window.Stage(el, {
      tick(t, live) { now = t; const o = live.get('run'); if (!live0 || t > 1 || !o) return false; const u = ease(clamp(t / .9)), e = path(cur), self = msgs[cur].from === msgs[cur].to, p = at(e.a, e.q, e.b, self ? u * .5 : u * .97), s = Math.max(1, Math.round(gap / 1.2)); o.g.position.set(p[0], p[1] - .28 + Math.abs(Math.sin(u * Math.PI * s)) * .22, .5); return true; },
      after(project, W, H) { const s = {}; for (let i = 0; i <= cur; i++) { const m = msgs[i], self = m.from === m.to, a = X[m.from], b = X[m.to], p = project(self ? a + Math.min(.95, gap * .4) : (a + b) / 2, Y(i) + (self ? .1 : .02), .1); s['m' + i] = [p[0], p[1], 5, true]; } tags.draw(s, [], W, H); },
      resize: () => { plan(); show(cur, cur, false); }, theme: () => { }
    }); plan(); return { show, cls: 'calls', stage };
  };
})();
