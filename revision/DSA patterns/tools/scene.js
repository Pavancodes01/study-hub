// Decides what to put on the 3D stage for one solution, and the state of every piece at every step.
// A view is one piece: { name, kind, ... }. Kinds:
//   row     array, list or text as blocks          {c: [[token, label]], h: [hot], x: [dimmed], p: [[name, index]]}
//   towers  the same, with the value as height      (water levels, prices, temperatures, histograms)
//   grid    2D array                                {c: [[label]], h: [[r, c]], d: [[r, c]] cells that were read, p: [[name, r, c]]}
//   queens  one queen per row on a chessboard       {c: [column of the queen in row i, or -1], p}
//   bars    intervals on a number line              {b: [[token, from, to]], h, p}
//   map     map, set or counters                    {e: [[token, key, value]], h: [tokens]}
//   stack / queue / heap / slabs                    {c: [[token, label]], h: [tokens]}
//   nodes   linked list, tree, trie or graph        {n: [[id, label, x, y, mark]], e: [[from, to, type, label]], h: [ids], p: [[name, id]]}
//   bits    numbers in binary                       {r: [[name, bits, value]]}
//   nums    plain numbers                           {r: [[name, value]]}
//   range   a span on a number line                 {a: from, b: to, p: [[name, value]]}
const E = require('./expr.js'), S = require('./source.js'), P = require('./steps.js');
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const SKIP = /^(dirs?|directions?|moves|jumps|steps|d4|d8|dx|dy|dr|dc|delta|keys)$/i;
const HEIGHT = /^(heights?|h|prices|temps|temperatures|bars|towers|ratings|piles|height)$/;
const EDGES = /^(edges|prerequisites|relations|times|flights|roads|connections)$/;

function build(M, job, src, groups) {
  const sec = job.sec, code = src.text.join('\n'), graphSec = /^(graph|shortest-path|topological-sort)$/.test(sec);
  const all = groups.map(g => g.after);

  // ---- named objects at one moment, outermost name first ----
  function slots(m) {
    const names = new Map(), ids = new Set();
    const put = (n, v, t) => { if (!v || typeof v !== 'object' && !(typeof v === 'string' && t === 'String')) return; if (typeof v === 'object') { if (ids.has(v.r) && names.get(n) !== v.r) return; ids.add(v.r); names.set(n, v.r); } else names.set(n, v); };
    const f = P.fields(m); Object.keys(f).forEach(n => put(n, f[n], ''));
    m.frames.slice().reverse().forEach(fr => fr.vars.forEach((x, n) => put(n, x.v, x.t)));
    return names;
  }
  const isNode = h => h && h.k === 'obj' && h.t !== 'Solution' && /Node|Trie|Tree|Bit/.test(h.t) && !('root' in h.f);
  const params = src.methods.flatMap(m => m.params);
  const used = n => src.methods.some(m => n in m.rows || n in m.grids);
  const looped = n => new RegExp(':\\s*' + n + '(\\.toCharArray\\(\\))?\\s*\\)').test(code);

  function classify(n, v, m) {
    if (typeof v === 'string') return used(n) || looped(n) || new RegExp('\\b' + n + '\\.(charAt|toCharArray|substring|split)').test(code) ? (v.length <= 40 ? 'row' : null) : null;
    const h = m.heap[v]; if (!h) return null;
    if (h.k === 'sb') return /^(stack|st)$/.test(n) ? 'stack' : 'row';
    const el = h.v && (h.k === 'map' ? h.v.map(x => x[1]) : h.v), k0 = el && el.find(x => x && x.r), kid = k0 && m.heap[k0.r];
    if (h.k === 'arr') {
      if (SKIP.test(n)) return null;
      if (h.z) return h.t === 'Node[]' || kid && isNode(kid) ? null : h.d === null ? null : 'map';
      if (/\[\]\[\]$/.test(h.t) || kid && kid.k === 'arr') {
        const rows = h.v.map(x => x && m.heap[x.r]).filter(Boolean), w = rows.map(r => r.n);
        if (graphSec && (EDGES.test(n) || n === 'graph')) return 'edges';
        if (!rows.length) return null;
        if (rows.every(r => r.n === 2) && /interval|merg|calendar|platform|non-?overlap|arrow|booking/i.test(job.title + sec) && rows.every(r => r.v[0] <= r.v[1])) return 'bars';
        return w.every(x => x === w[0]) && w[0] > 0 && rows.every(r => r.v) ? 'grid' : 'slabs';
      }
      if (kid && isNode(kid)) return null;
      if (sec === 'intervals' && h.n === 2 && /interval/i.test(n)) return 'bars';
      if (h.n > 16 && (h.n === 26 || h.n > 26)) return 'map';
      return h.n <= 40 ? 'row' : 'map';
    }
    if (h.k === 'map' || h.k === 'set') return 'map';
    if (h.k === 'heap') return 'heap';
    if (h.k === 'deque') return h.t === 'Stack' || new RegExp('\\b' + n + '\\.(push|pop)\\(').test(code) && !new RegExp('\\b' + n + '\\.(offer|poll|addLast|pollFirst|removeFirst)\\w*\\(').test(code) ? 'stack' : 'queue';
    if (h.k === 'list') {
      if (graphSec && kid && /^(adj|graph|g|next|usedBy)$/.test(n) && (kid.k === 'list' || kid.k === 'arr')) return 'edges';
      if (kid && kid.k === 'arr' && kid.n === 2 && sec === 'intervals') return 'bars';
      if (kid && kid.k === 'list' && all[0].frames[0] && all[0].frames[0].vars.has(n) && all[0].heap[all[0].frames[0].vars.get(n).v.r]?.v.length && el.every(x => m.heap[x.r].v.length === kid.v.length && kid.v.length > 2 && m.heap[x.r].v.every(y => !y || !y.r))) return 'grid';
      if (kid && !isNode(kid)) return 'slabs';
      if (el.some(x => typeof x === 'string' && x.length > 5)) return 'slabs';
      return 'row';
    }
    return null;
  }

  // ---- which names become views ----
  const info = new Map(); let order = 0;
  all.forEach((m, gi) => slots(m).forEach((v, n) => {
    const k = classify(n, v, m), o = info.get(n) || { n, kinds: {}, first: gi, order: order++, states: new Set(), max: 0 };
    info.set(n, o); if (k) o.kinds[k] = (o.kinds[k] || 0) + 1;
    const h = typeof v === 'string' ? null : m.heap[v];
    if (o.states.size < 3) o.states.add(h ? JSON.stringify(h) : v);
    if (h && h.v) o.max = Math.max(o.max, h.v.length);
  }));
  const list = [...info.values()].filter(o => Object.keys(o.kinds).length).map(o => ({ ...o, kind: Object.entries(o.kinds).sort((a, b) => b[1] - a[1])[0][0] }));
  const views = [], loopVar = new Set([...code.matchAll(/for\s*\((?:final\s+)?[\w<>\[\], ]+?\s(\w+)\s*:/g)].map(x => x[1]));
  const same = (a, b) => all.some(m => { const s = slots(m), x = s.get(a), y = s.get(b); const t = v => typeof v === 'string' ? v : m.heap[v] && m.heap[v].v && Array.isArray(m.heap[v].v) ? m.heap[v].v.join('') : null; return x && y && t(x) !== null && t(x) === t(y); });
  list.forEach(o => {
    let s = 0;
    if (used(o.n)) s += 4; if (looped(o.n)) s += 2; if (params.includes(o.n)) s += 2; if (o.states.size > 1) s += 3; if (o.kind === 'grid' || o.kind === 'bars') s += 2; if (o.first > 0 && o.max === 0 && o.kind !== 'row' && o.kind !== 'grid') s -= 6;
    const tiny = !params.includes(o.n) && all.every(m => { const h = m.heap[slots(m).get(o.n)]; return !h || h.k === 'arr' && h.n < 4; });
    if (/^(cur|curr|p|e|d|t|f|top|it|pair|interval|edge)$/.test(o.n) && !(o.kind === 'row' && !tiny) || tiny && (loopVar.has(o.n) || /^(a|b|m|x|y|cell|item|node|next|best)$/.test(o.n))) s -= 8;
    if (o.kinds[o.kind] < all.length * .12 && all.length > 20 && !used(o.n)) s -= 3;
    if (tiny || /^(start|destination|source|target|entrance)$/.test(o.n) && list.some(q => q.kind === 'grid') && o.kind === 'row' && o.max === 2) s -= tiny ? 0 : 9;
    o.score = s;
  });
  let picked = list.filter(o => o.kind !== 'edges' && o.score > 0).sort((a, b) => b.score - a.score || a.order - b.order);
  // "chars = s.toCharArray()" shows the same letters twice
  picked = picked.filter(o => !picked.some(q => q !== o && o.kind === 'row' && q.kind === 'row' && typeof [...o.states][0] === 'string' && !/^\{/.test([...o.states][0]) && /^\{"k":"arr"/.test([...q.states][0]) && same(o.n, q.n)));

  // ---- nodes: lists, trees, tries, graphs ----
  // the chessboard already shows which columns and diagonals are taken
  if (picked.some(o => o.n === 'queen')) picked = picked.filter(o => o.n === 'queen');
  const nodeKind = (() => {
    for (const m of all) for (const id in m.heap) if (isNode(m.heap[id])) {
      const f = m.heap[id].f, t = m.heap[id].t;
      if ('left' in f && 'right' in f) return 'tree';
      if ('neighbors' in f) return 'graph';
      return 'next' in f && !all.some(x => Object.values(x.heap).some(h => h.k === 'obj' && h.t === t && h.f.next && x.heap[h.f.next.r] && x.heap[h.f.next.r].k === 'arr')) ? 'list' : 'trie';
    }
    return null;
  })();
  const adj = graphSec ? graphOf() : null;
  if (nodeKind) views.push({ name: '', kind: 'nodes', form: nodeKind });
  if (adj) views.push({ name: '', kind: 'nodes', form: 'net', net: adj });

  // recursion: the calls that are waiting
  const deepest = all.reduce((a, m) => { const c = {}; m.frames.forEach(f => { c[f.m] = (c[f.m] || 0) + 1; }); return Math.max(a, ...Object.values(c)); }, 0);
  const room = 5 - views.length - (deepest > 1 ? 1 : 0);
  picked.slice(0, Math.max(1, nodeKind || adj ? Math.min(room, 3) : room)).sort((a, b) => a.order - b.order).forEach(o => {
    let kind = o.kind;
    if (kind === 'row' && HEIGHT.test(o.n) && params.includes(o.n)) kind = 'towers';
    if (kind === 'row' && o.n === 'queen') kind = 'queens';
    const v = { name: o.n, kind };
    if (kind === 'towers' && job.sec !== 'greedy') { if (/^(top80\/)?11$/.test(job.key)) v.water = 'pair'; if (/^(top80\/)?42$/.test(job.key)) v.water = 'trap'; }
    if (kind === 'map') { const h = all.map(m => { const id = slots(m).get(o.n); return m.heap[id]; }).find(Boolean); if (h) v.type = h.k === 'arr' ? 'counts' : /Set/.test(h.t) ? 'HashSet' : /TreeMap/.test(h.t) ? 'TreeMap' : 'HashMap'; if (h && h.k === 'set') v.set = 1; }
    if (kind === 'stack' || kind === 'queue' || kind === 'heap') v.type = kind === 'queue' && new RegExp('\\b' + o.n + '\\.(pollLast|removeLast|addFirst|offerFirst|peekLast)\\(').test(code) ? 'deque' : kind;
    views.push(v);
  });
  if (/^(top80\/)?70$|^509$/.test(job.key)) views.push({ name: /70$/.test(job.key) ? 'ways to reach each step' : 'Fibonacci numbers', kind: /70$/.test(job.key) ? 'towers' : 'row', own: 'fib' });
  if (job.key === 'hanoi') { views.length = 0; views.push({ name: '', kind: 'pegs', own: 'hanoi' }); }
  if (deepest > 1) views.push({ name: 'waiting calls', kind: 'stack', calls: true });
  if (sec === 'bits') views.push({ name: '', kind: 'bits' });
  // binary search on the answer: low and high are values, not places in an array
  if (/binary/.test(sec)) {
    const pairs = [['lo', 'hi'], ['low', 'high'], ['left', 'right'], ['l', 'r'], ['start', 'end']], num = (m, n) => { for (const f of m.frames) { const x = f.vars.get(n); if (x && typeof x.v === 'number') return x.v; } return undefined; };
    const pair = pairs.find(([a, b]) => all.some(m => num(m, a) !== undefined && num(m, b) !== undefined)), idx = src.methods.some(q => pair && [...Object.values(q.rows), ...Object.values(q.grids).map(g => Object.fromEntries(g.flatMap(x => [[x[0], 1], [x[1], 1]])))].some(o => ['mid', 'm', pair[0], pair[1]].some(n => n in o)));
    if (pair && !idx) {
      const at = all.map(m => [num(m, pair[0]), num(m, pair[1])]).filter(x => x[0] !== undefined && x[1] !== undefined), from = Math.min(...at.map(x => x[0])), to = Math.max(...at.map(x => x[1])), small = to - from < 14;
      views.push({ name: job.key === '74' ? 'cells counted row by row' : job.key === '4' ? 'how many to take from a' : 'possible answers', kind: small ? 'row' : 'range', bare: 1, span: { pair, from, to, num } });
    }
  }
  if (!views.some(v => !v.calls)) views.push({ name: '', kind: 'nums' });

  // ---- the graph behind an edge list ----
  function graphOf() {
    const m0 = all[0], f0 = m0.frames[m0.frames.length - 1]; if (!f0) return null;
    let edges = null, jag = null;
    f0.vars.forEach((x, n) => { if (!x.v || !x.v.r) return; const h = m0.heap[x.v.r]; if (h.k !== 'arr' || !h.v || !/\[\]\[\]$/.test(h.t)) return; const rows = h.v.map(r => m0.heap[r.r].v); if (EDGES.test(n)) edges = rows; else if (n === 'graph') jag = rows; });
    if (!edges && !jag) return null;
    if (jag) edges = jag.flatMap((r, i) => r.map(x => [i, x]));
    const nOf = f0.vars.get('n') || f0.vars.get('numCourses'), ids = [...new Set(edges.flatMap(e => e.slice(0, 2)))].sort((a, b) => a - b), one = !ids.includes(0) && ids.length > 0 && Math.min(...ids) === 1;
    const n = nOf && typeof nOf.v === 'number' ? nOf.v : jag ? jag.length : ids[ids.length - 1] + (one ? 0 : 1);
    const nodes = Array.from({ length: n }, (_, i) => i + (one ? 1 : 0));
    // which column points to which: graph.get(e[0]).add(e[1])
    const uses = [...code.matchAll(/(?:get\(|\[)(\w+)\[(\d)\]\)?\]?\.add\((?:new int\[\]\s*\{)?\1\[(\d)\]/g)].map(x => x[2] + x[3]);
    const both = jag ? edges.every(([a, b]) => edges.some(([c, d]) => c === b && d === a)) : uses.includes('01') && uses.includes('10') || !uses.length && /undirected|provinces|redundant|components|cycle|valid tree/i.test(job.title) || edges.length && !uses.length && /find\(|union/i.test(code);
    const flip = !both && !uses.includes('01') && uses.includes('10');
    let E2 = edges.map(e => [flip ? e[1] : e[0], flip ? e[0] : e[1], e.length > 2 ? '' + e[2] : '']);
    if (both && jag) E2 = E2.filter(([a, b]) => a < b);
    // layers for graphs without a cycle, a circle for the rest
    const level = {}; nodes.forEach(x => { level[x] = 0; }); let dag = !both;
    if (dag) for (let r = 0; r <= n + 1; r++) { let ch = false; E2.forEach(([a, b]) => { if (level[b] < level[a] + 1) { level[b] = level[a] + 1; ch = true; } }); if (!ch) break; if (r === n + 1) dag = false; }
    const pos = {};
    if (dag && Math.max(...Object.values(level)) > 0) {
      const L = []; nodes.forEach(x => (L[level[x]] = L[level[x]] || []).push(x));
      L.forEach((col, i) => col.forEach((x, k) => { pos[x] = [i * 1.7 + (k % 2 ? .2 : 0), ((col.length - 1) / 2 - k) * 1.7 + (i % 2 && col.length % 2 ? .45 : 0)]; }));
    } else nodes.forEach((x, i) => { const q = Math.PI / 2 - i / n * Math.PI * 2 + (n === 4 ? Math.PI / 4 : 0), R = Math.max(1.15, n * .28); pos[x] = [Math.cos(q) * R * 1.4, Math.sin(q) * R]; });
    return { nodes, edges: E2, pos, both, one };
  }

  // sizes such as n and m never move, so they are not pointers
  const fixed = n => /^(m|n|len|size|rows|cols|R|C|target|amount|k)$/.test(n) && new Set(all.map(m => m.frames[0] && m.frames[0].vars.has(n) ? '' + m.frames[0].vars.get(n).v : null).filter(x => x !== null)).size < 2;

  // ---- state of each view ----
  const label = (v, m) => { const t = P.text(v, m, { plain: true }); return v === true ? '✓' : v === false ? '–' : t === ' ' ? '␣' : t === '\0' || t === '' ? '' : t.length > 12 ? t.slice(0, 11) + '…' : t; };
  const wide = (v, m) => { const t = P.text(v, m, { plain: true }); return t.length > 26 ? t.slice(0, 25) + '…' : t === '' ? '" "' : t; };
  let token = 1; const memo = new Map();          // view -> {id, keys, toks}
  function tokens(view, keys, id) {
    const old = memo.get(view), out = Array(keys.length).fill(0);
    if (old) {
      const used = new Set(), take = (i, k) => { out[i] = old.toks[k]; used.add(k); };
      const swap = keys.length === old.keys.length ? keys.map((k, i) => k !== old.keys[i] ? i : -1).filter(i => i >= 0) : null;
      const bag = a => a.slice().sort().join('\u0001');
      if (swap && swap.length === 1) keys.forEach((_, i) => take(i, i));                             // one cell gets a new value
      else if (swap && old.id === id && bag(keys) !== bag(old.keys)) keys.forEach((_, i) => take(i, i));
      else {
        keys.forEach((k, i) => { if (old.keys[i] === k && !used.has(i)) take(i, i); });
        for (let i = 1; i <= keys.length; i++) { const a = keys.length - i, b = old.keys.length - i; if (b >= 0 && !out[a] && !used.has(b) && keys[a] === old.keys[b]) take(a, b); }
        keys.forEach((k, i) => { if (out[i]) return; const j = old.keys.findIndex((x, q) => x === k && !used.has(q)); if (j >= 0) take(i, j); });
      }
    }
    for (let i = 0; i < out.length; i++) if (!out[i]) out[i] = token++;
    memo.set(view, { id, keys, toks: out });
    return out;
  }
  const letter = (h, i) => h.n === 26 ? String.fromCharCode((/- 'A'/.test(code) && !/- 'a'/.test(code) ? 65 : 97) + i) : h.n === 128 || h.n === 256 ? String.fromCharCode(i) : '' + i;
  // array cells the lines of a group read: Map "id" -> Set of indexes, and container keys that were asked for
  function reads(g) {
    const cells = [], keys = [], lookups = [];
    g.raws.forEach(k => {
      const m = M[k]; if (m.exit) return; const st = P.scope(m), line = src.text[m.line] || '';
      if (/^\s*for\s*\(/.test(line) && !/:/.test(line)) { const x = S.inside(line, line.indexOf('('))[1]; if (x >= line.length - 2) return; }
      S.eachExpr(line, e => P.attempt(() => {
        if (e.op === 'index' || e.op === 'call' && e.o && /^(charAt|get)$/.test(e.n) && e.a.length === 1) {
          const o = E.ev(e.o, st), i = E.ev(e.op === 'index' ? e.i : e.a[0], st);
          if (o.k === 'ref' && m.heap[o.v].k === 'map') { keys.push([o.v, i]); return; }
          const ix = i.k === 'char' ? i.v.charCodeAt(0) : i.v;
          if (o.k === 'ref') cells.push([o.v, ix]); else if (o.k === 'str') cells.push(['"' + o.v, ix]);
        } else if (e.op === 'call' && e.o && P.CONTAINER.test(e.n) && e.a.length) { const o = E.ev(e.o, st), a = E.ev(e.a[0], st); if (o.k === 'ref') { keys.push([o.v, a]); if (/^(contains|containsKey)$/.test(e.n)) lookups.push([o.v, a, E.ev(e, st).v]); } }
      }));
    });
    return { cells, keys, lookups };
  }
  const listPos = new Map(), cols = []; let rowsUsed = 0;
  function layoutList(m, ids) {
    const fresh = ids.filter(i => !listPos.has(i)); if (!fresh.length) return;
    const next = i => { const x = m.heap[i].f.next; return x && fresh.includes(x.r) ? x.r : null; }, has = new Set(fresh.map(next).filter(Boolean)), done = new Set();
    let heads = fresh.filter(i => !has.has(i)); if (!heads.length) heads = [fresh[0]];
    const first = !listPos.size;
    heads.concat(fresh).forEach(h => {
      if (done.has(h)) return; const chain = []; let x = h; while (x && !done.has(x)) { chain.push(x); done.add(x); x = next(x); }
      const lone = chain.length < 2 && !(first && heads.length < 3);
      let r = lone && listPos.fresh !== undefined ? listPos.fresh : rowsUsed++;
      if (lone) listPos.fresh = r;
      chain.forEach(c => { cols[r] = cols[r] || 0; listPos.set(c, [cols[r]++, -r]); });
    });
  }
  // longest word and number of ends of a trie, at its biggest
  function trieSize() {
    let low = 0, broad = 1;
    const m = all.reduce((a, b) => Object.keys(b.heap).length > Object.keys(a.heap).length ? b : a), ids = Object.keys(m.heap).filter(i => isNode(m.heap[i])), kids = {}, child = new Set();
    ids.forEach(i => { kids[i] = []; Object.values(m.heap[i].f).forEach(x => { const h = x && x.r && m.heap[x.r]; if (!h) return; const put = y => { if (y && y.r && isNode(m.heap[y.r])) { kids[i].push('' + y.r); child.add('' + y.r); } }; if (isNode(h)) put(x); else if (h.z) h.z.forEach(q => put(q[1])); else if (h.k === 'arr' && h.v) h.v.forEach(put); else if (h.k === 'map') h.v.forEach(q => put(q[1])); }); });
    let ends = 0; const go = (i, d) => { low = Math.max(low, d); if (d > 60) return; if (!kids[i].length) ends++; kids[i].forEach(c => go(c, d + 1)); }; ids.filter(i => !child.has(i)).forEach(i => go(i, 0));
    return [low, Math.max(broad, ends)];
  }
  // A doubly linked list is drawn in its order of this moment, so a node that moves to the front really moves there.
  function chainList(m, ids) {
    const nx = i => m.heap[i].f.next && m.heap[i].f.next.r, fed = new Set(ids.map(nx).filter(Boolean)), named = n => ids.find(i => P.endNode(i, m) === n), first = named('head'), last = named('tail'), done = new Set(); let row = 0;
    listPos.clear();
    [first, ...ids.filter(i => !fed.has(i)), ...ids].filter(Boolean).forEach(h => {
      if (done.has(h) || h === last && !row) return; let x = h, k = 0; const y = row++;
      while (x && !done.has(x)) { done.add(x); listPos.set(x, [y ? k + 1 : k, -Math.min(y, 1) - (y > 1 ? y - 1 : 0)]); k++; x = nx(x); }
      if (!y && last && !done.has(last)) { done.add(last); listPos.set(last, [k, 0]); }
    });
  }
  function nodesState(v, m, g, gi) {
    if (v.form === 'net') return netState(v, m, g);
    const ids = Object.keys(m.heap).map(Number).filter(i => isNode(m.heap[i])), n = [], e = [], path = {};
    const kids = i => {
      const f = m.heap[i].f, out = [];
      if (v.form === 'tree') { ['left', 'right'].forEach(k => { if (f[k]) out.push([f[k].r, k]); }); return out; }
      Object.keys(f).forEach(k => { const x = f[k], h = x && x.r && m.heap[x.r]; if (!h) return; if (isNode(h)) out.push([x.r, k]); else if (h.z) h.z.forEach(([c, y]) => y && y.r && out.push([y.r, h.n >= 26 ? c < 26 ? String.fromCharCode((/- 'A'/.test(code) && !/- 'a'/.test(code) ? 65 : 97) + c) : '#' : '' + c])); else if (h.k === 'arr' && h.v) h.v.forEach((y, c) => y && y.r && isNode(m.heap[y.r]) && out.push([y.r, h.n === 26 || h.n === 27 ? c < 26 ? String.fromCharCode(97 + c) : '#' : '' + c])); else if (h.k === 'map') h.v.forEach(([c, y]) => y && y.r && out.push([y.r, P.text(c, m, { plain: true })])); });
      return out;
    };
    if (v.form === 'list') {
      const twoWay = ids.some(i => 'prev' in m.heap[i].f); if (twoWay) chainList(m, ids); else layoutList(m, ids);
      ids.forEach(i => { const p = listPos.get(i), f = m.heap[i].f; n.push([i, P.endNode(i, m) || (P.nodeText(m.heap[i]) ?? ''), p[0] * 1.45, p[1] * 2]); Object.keys(f).forEach(k => { if (f[k] && f[k].r && isNode(m.heap[f[k].r])) e.push([i, f[k].r, k === 'next' ? 'n' : k === 'prev' ? 'b' : 'o']); }); });
    } else if (v.form === 'graph') {
      ids.sort((a, b) => a - b).forEach(i => { if (!listPos.has(i)) { const copy = gi > 0 && !(listPos.base || []).includes(i); if (!copy) (listPos.base = listPos.base || []).push(i); const c = copy ? 1 : 0, k = cols[c] = cols[c] || 0; cols[c]++; const q = Math.PI * .75 - k * Math.PI / 2; listPos.set(i, [c * 4 + Math.cos(q) * 1.25, Math.sin(q) * 1.25]); } });
      ids.forEach(i => { const p = listPos.get(i); n.push([i, P.nodeText(m.heap[i]) ?? '', p[0], p[1], listPos.base.includes(i) ? 0 : 2]); const l = m.heap[i].f.neighbors; if (l) m.heap[l.r].v.forEach(x => { if (x && x.r && (i < x.r || !m.heap[m.heap[x.r].f.neighbors.r].v.some(y => y && y.r === i))) e.push([i, x.r, 'l']); }); });
    } else {
      const child = new Set(), K = {}; ids.forEach(i => { K[i] = kids(i).filter(([c]) => ids.includes(c)); K[i].forEach(([c]) => child.add(c)); });
      let roots = ids.filter(i => !child.has(i)).sort((a, b) => a - b), x = 0; const pos = {}, seen = new Set(), ch = {};
      if (!roots.length && ids.length) roots = [ids[0]];
      const walk = (i, d) => {
        if (seen.has(i)) return; seen.add(i);
        if (v.form === 'tree') { const f = m.heap[i].f; if (f.left && !seen.has(f.left.r)) walk(f.left.r, d + 1); pos[i] = [x, d]; x += 1; if (f.right && !seen.has(f.right.r)) walk(f.right.r, d + 1); }
        else { const k = K[i].filter(([c]) => !seen.has(c)); k.forEach(([c, l]) => { ch[c] = l; walk(c, d + 1); }); if (!k.length) { pos[i] = [x, d]; x += 1.15; } else { const a = pos[k[0][0]][0], b = pos[k[k.length - 1][0]][0]; pos[i] = [(a + b) / 2, d]; } }
      };
      roots.forEach(r => { walk(r, 0); x += .5; });
      if (v.form === 'trie') { if (v.low === undefined) [v.low, v.broad] = trieSize(kids); if (v.low > 14) { const cut = v.low - 5; ids.forEach(i => { if (pos[i] && pos[i][1] < cut) delete pos[i]; else if (pos[i]) { pos[i][1] -= cut; if (!pos[i][1]) ch[i] = '…'; } }); } }
      const step = v.form === 'tree' ? .82 : 1.05, drop = v.form === 'tree' ? 1.4 : 1.22;
      ids.forEach(i => { if (!pos[i]) return; const f = m.heap[i].f, end = f.end === true || f.isEnd === true || f.word && typeof f.word === 'string' || typeof f.count === 'number' && f.count > 0 && v.form === 'trie' && !K[i].length; const flat = v.form === 'trie' && Math.min(v.low, 6 + 8 * (v.low < 15)) > v.broad + 1; n.push([i, v.form === 'trie' ? ch[i] || '•' : P.nodeText(m.heap[i]) ?? '', flat ? pos[i][1] * 1.22 : pos[i][0] * step, flat ? -pos[i][0] * 1.3 : -pos[i][1] * drop, end ? 1 : 0]); K[i].forEach(([c]) => e.push([i, c, 'l'])); const nx = m.heap[i].f.next; if (v.form === 'tree' && nx && nx.r && isNode(m.heap[nx.r])) e.push([i, nx.r, 'n']); });
      ids.forEach(i => { path[i] = ch[i]; });
    }
    const inAll = new Set(n.map(x => x[0])), hot = new Set(), p = [], f0 = m.frames[0];
    if (f0) f0.vars.forEach((x, k) => { if (x.v && x.v.r && inAll.has(x.v.r)) p.push([k, x.v.r]); });
    g.heapIds.forEach(i => { if (inAll.has(i)) hot.add(i); }); g.fresh.forEach(i => { if (inAll.has(i)) hot.add(i); });
    const main = p.filter(x => /^(cur|curr|node|root|n|slow|fast|tail|t)$/.test(x[0])); (main.length ? main : p.slice(0, 1)).forEach(x => { if (!hot.size || v.form === 'tree') hot.add(x[1]); });
    return { n, e: e.filter(x => inAll.has(x[0]) && inAll.has(x[1])), h: [...hot], p: p.slice(0, 6) };
  }
  function netState(v, m, g) {
    const G = v.net, N = new Set(G.nodes), hot = new Set(), p = [], marks = {}, sub = {};
    const f0 = m.frames[0], len = G.nodes.length;
    if (f0) f0.vars.forEach((x, k) => {
      if (typeof x.v === 'number' && N.has(x.v) && /^(u|v|w|to|from|next|node|cur|course|neighbor|nb|city|src|dst|source|destination|start|a|b|x|y|i|k|root)$/.test(k) && !/^(i|k|a|b|x|y)$/.test(k)) p.push([k, x.v]);
    });
    m.frames.forEach(f => f.vars.forEach((x, k) => {
      const h = x.v && x.v.r && m.heap[x.v.r]; if (!h) return;
      if (h.k === 'arr' && h.v && h.n >= len && h.n <= len + 1 && !/\[\]\[\]/.test(h.t)) {
        if (/^(seen|visited|done)$/.test(k)) h.v.forEach((y, i) => { if (y === true) marks[i] = 2; });
        if (/^(color|colors|state)$/.test(k)) h.v.forEach((y, i) => { if (y) marks[i] = y === 1 ? 2 : 3; });
        if (/^(dist|price|best|cost)$/.test(k)) h.v.forEach((y, i) => { if (y !== P.num && y !== E.INF && y !== '∞') { marks[i] = marks[i] || 2; } });
      }
      if (h.k === 'set' && /^(seen|visited|done)$/.test(k)) h.v.forEach(y => { marks[y] = 2; });
      if (/^(order|finished)$/.test(k) && Array.isArray(h.v) && h.k !== 'arr') h.v.forEach(y => { if (typeof y === 'number') marks[y] = 2; });
    }));
    g.raws.forEach(k => {
      const r = M[k]; if (r.exit) return; const st = P.scope(r);
      S.eachExpr(src.text[r.line] || '', e => P.attempt(() => {
        const q = e.op === 'call' && e.n === 'get' && e.a[0] || e.op === 'index' && e.i; if (!q || !e.o) return;
        const o = E.ev(e.o, st), h = o.k === 'ref' && r.heap[o.v], i = E.ev(q, st).v;
        if (h && (h.k === 'arr' || h.k === 'list') && N.has(i) && (h.n || h.v.length) >= len && (h.n || h.v.length) <= len + 1) hot.add(i);
      }));
    });
    if (!hot.size) p.slice(0, 1).forEach(x => hot.add(x[1]));
    const hs = [...hot];
    return { n: G.nodes.map(x => [x, '' + x, G.pos[x][0], G.pos[x][1], marks[x] || 0]), e: G.edges.map(([a, b, w]) => [a, b, G.both ? 'l' : 'n', w]), h: hs, p: p.slice(0, 3) };
  }

  const each = new Map();                             // for (x : list) has no index variable, so count the rounds
  function eachIndex(g) {
    g.raws.forEach(k => {
      const m = M[k], a = g.info[k]; if (!a || !a.d || !a.d.each) return;
      const key = m.depth + '|' + m.line, on = a.d.loopOn, c = each.get(key);
      each.forEach((x, q) => { if (+q.split('|')[0] > m.depth) each.delete(q); });
      if (!on) { each.delete(key); return; }
      const base = a.d.each[2].replace(/\.toCharArray\(\)$/, '').trim();
      each.set(key, { i: c ? c.i + 1 : 0, name: a.d.each[1], expr: base, depth: m.depth, meth: src.methodAt(m.line), line: m.line });
    });
  }
  function pointers(m, id, h, len) {
    const f = m.frames[0]; if (!f) return [];
    const meth = src.methodAt(f.line), out = [];
    const mine = n => { const x = f.vars.get(n) || (n in P.fields(m) ? { v: P.fields(m)[n] } : null); return x && (typeof id === 'string' ? x.v === id : x.v && x.v.r === id); };
    if (meth) Object.keys(meth.rows).forEach(n => { if (!mine(n)) return; Object.keys(meth.rows[n]).forEach(v => { const x = f.vars.get(v) || (v in P.fields(m) ? { v: P.fields(m)[v] } : null); if (x && typeof x.v === 'number' && !fixed(v)) { const i = x.v + meth.rows[n][v]; if (i >= -1 && i <= len && !out.some(o => o[0] === v)) out.push([v, i]); } }); });
    const F = P.fields(m); ['front', 'rear', 'head', 'tail'].forEach(n => { if (typeof F[n] === 'number' && Object.values(F).some(x => x && x.r === id) && F[n] >= 0 && F[n] < len && !out.some(o => o[0] === n)) out.push([n, F[n]]); });
    each.forEach(c => { if (c.depth !== m.depth || !c.meth || c.meth !== meth || !f.vars.has(c.name)) return; const ok = mine(c.expr) || typeof id === 'string' && P.attempt(() => E.ev(E.parse(c.expr), P.scope(m)).v === id); if (ok && c.i < len) out.push([c.name, c.i]); });
    return out.slice(0, 5);
  }

  const states = groups.map((g, gi) => {
    const m = g.after, now = slots(m), rd = reads(g), out = [];
    eachIndex(g);
    const hotCells = id => rd.cells.filter(c => c[0] === id).map(c => c[1]);
    views.forEach((v, vi) => {
      let s = null;
      if (v.kind === 'nodes') s = nodesState(v, m, g, gi);
      else if (v.calls) {
        const fr = m.frames.slice().reverse(), rows = fr.map(f => { const a = [...f.vars].slice(0, f.args).filter(([, x]) => !(x.v && x.v.r && m.heap[x.v.r].k !== 'obj')).map(([, x]) => P.text(x.v, m, { plain: true })); const name = f.m === '<init>' ? 'new' : f.m, args = P.clip(a.map(x => P.clip(x, 9)).join(', '), 20), room = 24 - args.length; return (name.length > room ? name.slice(0, Math.max(3, room - 1)) + '…' : name) + '(' + args + ')'; });
        s = { c: rows.slice(-7).map((t, i) => [rows.length > 7 ? i + rows.length - 6 : i + 1, t]), h: [rows.length], more: Math.max(0, m.depth - 7) || undefined };
        if (m.depth < 2 && gi) s.quiet = 1;
      }
      else if (v.own === 'fib') {
        const f = m.frames[m.frames.length - 1], val = n => f && f.vars.get(n) && typeof f.vars.get(n).v === 'number' ? f.vars.get(n).v : undefined, n = val('n') ?? 0, F = v.kind === 'towers' ? [1, 1] : [0, 1]; while (F.length <= n) F.push(F[F.length - 1] + F[F.length - 2]);
        const i = val('i'), done = !/^(i|k)$/.test('') && f && [...f.vars.values()].some(x => x.v === F[i]), top = i === undefined ? (gi === groups.length - 1 ? n : 1) : done ? i : i - 1; v.top = Math.max(v.top || 0, Math.min(n, top));
        s = { c: F.slice(0, n + 1).map((x, k) => [k + 1, k <= v.top ? '' + x : '?']), h: i !== undefined && i <= n ? [i - 2, i - 1].filter(k => k >= 0) : gi === groups.length - 1 ? [n] : [], x: F.slice(0, n + 1).map((_, k) => k).filter(k => k > v.top), p: i !== undefined && i <= n ? [['i', i]] : [], y: F.slice(0, n + 1).map((_, k) => k + 1) };
      }
      else if (v.own === 'hanoi') {
        const pegs = { A: [], B: [], C: [] }, id = now.get('moves') || now.get('res'), n = m.frames.reduce((a, f) => Math.max(a, f.vars.has('n') ? f.vars.get('n').v : 0), 0); v.n = Math.max(v.n || 0, n); for (let k = v.n; k > 0; k--) pegs.A.push(k);
        const list = id && m.heap[id] ? m.heap[id].v.map(x => P.text(x, m, { plain: true }).match(/[ABC]/g)).filter(Boolean) : []; let last = 0; list.forEach(([a, b]) => { last = pegs[a].pop(); pegs[b].push(last); });
        s = { c: [pegs.A, pegs.B, pegs.C], h: g.addedTo.has(id) ? [last] : [], n: v.n };
      }
      else if (v.span) {
        const { pair, from, to, num } = v.span, a = num(m, pair[0]), b = num(m, pair[1]); if (a === undefined || b === undefined) { out.push(null); return; }
        const p = [...pair, 'mid', 'm'].filter(n => (n !== 'm' || !params.includes('m')) && num(m, n) !== undefined).map(n => [n, num(m, n)]);
        if (v.kind === 'range') s = { a: Math.min(a, b), b: Math.max(a, b), p };
        else { const c = [], x = []; for (let i = from; i <= to; i++) { c.push([i - from + 1, '' + i]); if (i < a || i > b) x.push(i - from); } s = { c, h: p.filter(q => q[0] === 'mid' || q[0] === 'm').map(q => q[1] - from).filter(i => i >= 0 && i < c.length), p: p.map(([n, q]) => [n, q - from]), x }; if (a <= b) s.w = [a - from, Math.min(c.length - 1, b - from)]; }
      }
      else if (v.kind === 'bits' || v.kind === 'nums') {
        const f = m.frames[0], rows = [];
        if (f) f.vars.forEach((x, n) => { if (typeof x.v === 'number' && Number.isInteger(x.v) && (v.kind === 'nums' || !P.scope || !src.methods.some(q => Object.values(q.rows).some(o => n in o)) && !/^(i|j|k)$/.test(n))) rows.push([n, x.v]); else if (v.kind === 'nums' && x.v !== null && typeof x.v !== 'object') rows.push([n, x.v]); });
        s = { r: rows.slice(0, 6).map(([n, x]) => v.kind === 'bits' ? [n, x] : [n, label(x, m)]) };
      }
      else {
        const id = now.get(v.name), h = typeof id === 'string' ? { k: 'str', v: id.split('') } : id && m.heap[id];
        if (h) {
          if (v.kind === 'row' || v.kind === 'towers') {
            const arr = h.k === 'sb' ? h.v.split('') : h.k === 'map' ? null : h.v; if (!arr) { out.push(null); return; }
            const labels = arr.slice(0, 40).map(x => label(x, m)), t = tokens(v, arr.slice(0, 40).map(x => JSON.stringify(x)), id);
            const key = typeof id === 'string' ? '"' + id : id, p = pointers(m, id, h, arr.length), hot = new Set(hotCells(key).filter(i => i >= 0 && i < arr.length));
            g.changed.filter(c => c[0] === id).forEach(c => hot.add(c[1]));
            const get = n => (p.find(q => q[0] === n) || [])[1], pair = [['l', 'r'], ['left', 'right'], ['lo', 'hi'], ['low', 'high'], ['start', 'end']].find(([a, b]) => get(a) !== undefined && get(b) !== undefined), dim = [];
            if (pair && get(pair[0]) <= get(pair[1])) for (let i = 0; i < arr.length; i++) if (i < get(pair[0]) || i > get(pair[1])) dim.push(i);
            s = { c: labels.map((l, i) => [t[i], l]), h: [...hot], p };
            if (dim.length) s.x = dim;
            if (pair && get(pair[0]) <= get(pair[1])) s.w = [Math.max(0, get(pair[0])), Math.min(arr.length - 1, get(pair[1]))];
            if (v.kind === 'towers') s.y = arr.map(x => typeof x === 'number' ? x : 0);
            if (g.cond && s.h.length === 2 && !g.changed.length && s.h.every(i => labels[i] !== undefined)) s.arc = [Math.min(...s.h), Math.max(...s.h), g.cond.t, g.cond.v ? 1 : 0];
          }
          else if (v.kind === 'queens') { const f = m.frames[0], r = f.vars.get('r'), n = h.n, k = r && f.m === 'place' ? r.v : n; s = { c: h.v.map((x, i) => i < k ? x : i === k && g.changed.some(q => q[0] === id && q[1] === i) ? x : -1), p: f.vars.has('c') && k < n ? [['try', k, f.vars.get('c').v]] : [] }; }
          else if (v.kind === 'grid') {
            const rows = (h.v || []).map(x => x && m.heap[x.r]); if (!rows.length || rows.some(r => !r || !r.v)) { out.push(null); return; }
            const hot = [], dep = [], f = m.frames[0], meth = f && src.methodAt(f.line), p = [];
            rows.forEach((r, i) => { const rid = h.v[i].r; g.changed.filter(c => c[0] === rid).forEach(c => hot.push([i, c[1]])); hotCells(rid).forEach(c => { if (c >= 0 && c < r.v.length && !hot.some(q => q[0] === i && q[1] === c)) dep.push([i, c]); }); });
            if (meth) Object.keys(meth.grids).forEach(n => { const x = f.vars.get(n) || { v: P.fields(m)[n] }; if (!x.v || x.v.r !== id) return; meth.grids[n].forEach(([a, b, oa, ob]) => { const r = f.vars.get(a), c = f.vars.get(b); if (r && c && !(fixed(a) && fixed(b)) && typeof r.v === 'number' && typeof c.v === 'number') { const y = r.v + oa, z = c.v + ob; if (y >= 0 && y < rows.length && z >= 0 && z < rows[0].v.length && !p.some(q => q[1] === y && q[2] === z)) p.push([a + ', ' + b, y, z]); } }); });
            const ps = pointers(m, id, h, rows.length).filter(q => !p.length && q[1] >= 0 && q[1] < rows.length);
            s = { c: rows.map(r => r.v.map(x => { const t = label(x, m); return t === '.' ? '' : t; })), h: hot, d: dep.filter((q, i) => dep.findIndex(w => eq(w, q)) === i).slice(0, 12), p: p.slice(0, 3) };
            if (ps.length) s.hr = ps[0][1];
          }
          else if (v.kind === 'bars' && typeof h.v[0] === 'number') s = { b: [[1, h.v[0], h.v[1]]], h: g.changed.some(c => c[0] === id) || hotCells(id).length ? [0] : [], p: [] };
          else if (v.kind === 'bars') { const rows = h.v.map(x => x && m.heap[x.r]).filter(r => r && r.v && r.v.length >= 2), t = tokens(v, rows.map(r => JSON.stringify(r.v)), id), p = pointers(m, id, h, rows.length), hot = new Set(hotCells(id)); h.v.forEach((x, i) => { if (x && g.changed.some(c => c[0] === x.r)) hot.add(i); }); s = { b: rows.map((r, i) => [t[i], r.v[0], r.v[1]]), h: [...hot], p }; }
          else if (v.kind === 'map') {
            let en, hot = new Set();
            if (h.k === 'map') en = h.v.map(([a, b]) => [P.text(a, m, { plain: true }), label(a, m), wide(b, m)]);
            else if (h.k === 'set') en = h.v.map(a => [P.text(a, m, { plain: true }), label(a, m), '']);
            else { const list = h.z || h.v.map((x, i) => [i, x]).filter(([, x]) => x !== 0 && x !== false && x !== null); en = list.map(([i, x]) => ['' + i, letter(h, i), label(x, m)]); hotCells(id).forEach(i => hot.add('' + i)); g.changed.filter(c => c[0] === id).forEach(c => hot.add('' + c[1])); }
            rd.keys.filter(k => k[0] === id).forEach(([, a]) => P.attempt(() => hot.add(a.k === 'ref' ? P.text({ r: a.v }, m, { plain: true }) : '' + a.v)));
            s = { e: en.slice(0, 18), h: [...hot].filter(k => en.some(x => x[0] === k)) }; if (en.length > 18) s.more = en.length - 18;
          }
          else {
            const arr = h.k === 'sb' ? h.v.split('') : h.v || [], keys = arr.map(x => x && x.r ? 'r' + x.r : JSON.stringify(x)), t = tokens(v, keys, id), txt = v.kind === 'slabs' ? wide : (x, q) => { const l = wide(x, q); return l.length > 16 ? l.slice(0, 15) + '…' : l; };
            let c = arr.map((x, i) => [t[i], txt(x, m)]); const hot = g.addedTo.has(id) ? c.filter((_, i) => !g.before(id).includes(keys[i])).map(x => x[0]) : [], max = v.kind === 'heap' ? 15 : 9;
            if (v.kind === 'stack' && h.t !== 'Stack' && h.k !== 'sb') c.reverse();                // ArrayDeque lists the top first
            const more = Math.max(0, c.length - max); if (more) c = v.kind === 'heap' ? c.slice(0, max) : v.kind === 'queue' ? c.slice(0, max) : c.slice(-max);
            hotCells(id).forEach(i => { if (t[i]) hot.push(t[i]); });
            s = { c, h: hot }; if (more) s.more = more;
            if (v.kind === 'slabs') { const p = pointers(m, id, h, arr.length); if (p.length) p.forEach(q => { if (t[q[1]]) hot.push(t[q[1]]); }); }
          }
        }
      }
      out.push(s);
    });
    // a question to a map or set: the asked key flies to the shelf
    let ask = null;
    rd.lookups.slice(-1).forEach(([id, a, yes]) => { const vi = views.findIndex(v => v.kind === 'map' && now.get(v.name) === id); if (vi < 0) return; const t = P.attempt(() => a.k === 'ref' ? P.text({ r: a.v }, m, { plain: true }) : '' + a.v); if (t === undefined) return; const fr = from(out, null); ask = { v: vi, k: t.length > 12 ? t.slice(0, 11) + '…' : t, ok: yes ? 1 : 0, t, f: fr }; });
    // where a new value comes from
    function from(o, l) { for (let i = 0; i < views.length; i++) if (/row|towers/.test(views[i].kind) && o[i] && o[i].h.length) { const hit = o[i].h.find(x => l === null || o[i].c[x] && o[i].c[x][1] === l); if (hit !== undefined) return [i, hit]; } return null; }
    return { s: out, ask, from: from(out, null) };
  });
  // A table over one or two texts: write the letters along its sides instead of showing the texts again.
  const heads = new Set();
  views.forEach((v, i) => {
    if (v.kind !== 'grid') return; const st = states.map(x => x.s[i]).find(Boolean); if (!st) return; const R = st.c.length, C = st.c[0].length, words = views.map((w, k) => { const x = w.kind === 'row' && slots(all[0]).get(w.name); if (typeof x === 'string') return [k, x]; const h = w.kind === 'row' && !w.span && x && all[0].heap[x]; return sec === 'dp' && h && h.k === 'arr' && h.v && h.v.every(y => typeof y === 'number' && ('' + y).length < 3) ? [k, h.v.map(String)] : null; }).filter(Boolean);
    const fit = (n, skip) => words.find(([k, t]) => k !== skip && (t.length === n || t.length === n - 1)), side = (n, w) => (w[1].length === n ? [] : ['·']).concat([...w[1]]);
    const r = fit(R, -1), c = r && (fit(C, r[0]) || (R === C ? r : null)); if (!r || !c) return;
    if (typeof r[1] !== 'string' && (r[0] === c[0] || r[1].length !== R - 1 || c[1].length !== C - 1)) return; v.rl = side(R, r); v.cl = side(C, c); v.rn = views[r[0]].name; v.cn = views[c[0]].name; heads.add(r[0]).add(c[0]);
  });
  // drop views that never show anything
  const keep = views.map((v, i) => !heads.has(i) && states.some(x => x.s[i] && (x.s[i].c ? x.s[i].c.length : x.s[i].e && !x.s[i].n ? x.s[i].e.length : x.s[i].b ? x.s[i].b.length : x.s[i].n ? x.s[i].n.length : x.s[i].r ? x.s[i].r.length : 'a' in x.s[i])));
  // few different values in a grid: show them as colours (water and land, fresh and rotten, visited)
  views.forEach((v, i) => { if (v.kind !== 'grid') return; const vals = new Set(); states.forEach(x => x.s[i] && x.s[i].c.forEach(r => r.forEach(c => vals.add(c)))); if (vals.size <= 4 && states.some(x => x.s[i] && Math.min(x.s[i].c.length, x.s[i].c[0].length) > 2) && [...vals].every(c => /^(0|1|2|-1|✓|–|#|X|O|S|E|T|D|)$/.test(c)) && sec !== 'dp') v.tint = 1; });
  return { views, states, keep };
}
module.exports = { build };
