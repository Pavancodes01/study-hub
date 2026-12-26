// node tools/trace.js [id | top80/id]...
// Runs every solution on its example under the debugger and writes what happened to traces/<id>.js, one file per page.
// Unchanged solutions come from a cache in the temp folder. --fresh records everything again.
const fs = require('fs'), path = require('path'), os = require('os'), crypto = require('crypto');
const { load, record } = require('./record.js'), S = require('./source.js'), P = require('./steps.js'), E = require('./expr.js'), scene = require('./scene.js'), pages = require('./pages.js');
const out = path.join(__dirname, '../traces'), cacheFile = path.join(os.tmpdir(), 'dsa-traces-cache.json');
const FIRST = 120, LAST = 10;

// Puts raw steps together until something worth looking at has happened.
function group(M, src) {
  const G = []; let g = null;
  const close = () => { if (g && g.out.length) G.push(g); else if (g && G.length) G[G.length - 1].after = g.after; g = null; };
  for (let k = 0; k < M.length; k++) {
    const m = M[k], prev = M[k - 1], next = M[k + 1];
    if (k && m.i !== prev.i + 1) { close(); G.push({ skip: m.i - prev.i }); }
    if (!next && !m.exit) break;
    // a new call from the test program, for classes such as LRUCache
    if (m.depth === 1 && prev && prev.exit && prev.depth === 1) { close(); const me = src.methodAt(m.line); G.push({ on: [me ? me.start : m.line], out: [[8, 'Call ' + P.callText(m)]], raws: [], info: {}, after: m, calls: true, first: m }); }
    const r = P.phrases(k, M, src, prev && prev.exit && prev.depth > m.depth);
    if (r.type === 'loop' && g) close();
    if (g && (g.raws.length >= 4 || g.depth !== m.depth)) close();
    if (r.type === 'void' && m.depth > 1) { close(); if (G.length) { G[G.length - 1].after = next && next.depth < m.depth ? next : m; } continue; }
    g = g || { on: [], out: [], raws: [], info: {}, depth: m.depth, first: m };
    if (!g.on.includes(m.line)) g.on.push(m.line);
    g.raws.push(k); g.info[k] = r; g.out.push(...r.out); g.after = m.exit ? m : next && next.i === m.i + 1 ? next : m; g.type = r.type;
    if (/^(if|mut|call|ret)$/.test(r.type) || r.type === 'loop' && r.out.some(o => o[0] === 7)) close();
  }
  close();
  return G;
}
function build(j, r) {
  const src = S.analyse(j.code), M = r.ev.map(P.moment); if (!M.length) throw new Error('no steps');
  const L = src.text.length; M.forEach(m => { if (m.line < 0 || m.line >= L) throw new Error('line ' + m.line + ' is outside the code'); });
  let G = group(M, src);
  const start = src.methodAt(M[0].line);
  G.unshift({ on: [start ? start.start : M[0].line], out: [], raws: [], info: {}, after: M[0], first: M[0], intro: true });
  if (G.length > FIRST + LAST + 5) {
    const tail = G.slice(-LAST), mid = G.slice(FIRST, -LAST).filter(g => !g.skip), head = G.slice(0, FIRST);
    G = [...head.filter(g => !g.skip), { skip: 1, lines: r.total - head.reduce((a, g) => a + (g.raws ? g.raws.length : 0), 0) - tail.reduce((a, g) => a + (g.raws ? g.raws.length : 0), 0) }, ...tail.filter(g => !g.skip)]; void mid;
  }
  G.forEach((g, i) => { if (g.skip) { const n = G[i + 1]; g.on = []; g.raws = []; g.info = {}; g.after = n ? n.first : G[i - 1].after; g.jump = g.lines || g.skip; g.out = []; } });
  if (G[G.length - 1].jump) G[G.length - 1].after = G[G.length - 2].after;
  G.forEach(g => {
    g.changed = []; g.heapIds = []; g.fresh = []; g.addedTo = new Set(); const was = {};
    g.raws.forEach(k => { const d = g.info[k].d; if (!d) return; d.fresh.forEach(i => g.fresh.push(i)); d.heap.forEach(c => { g.heapIds.push(c.id); if (!(c.id in was)) was[c.id] = c.from; if (c.to.k === 'arr') { for (let i = 0; i < c.to.n; i++) if (JSON.stringify(P.at(c.from, i)) !== JSON.stringify(P.at(c.to, i))) g.changed.push([c.id, i]); } else if (Array.isArray(c.to.v)) g.addedTo.add(c.id); }); });
    g.before = id => was[id] && Array.isArray(was[id].v) ? was[id].v.map(x => x && x.r ? 'r' + x.r : JSON.stringify(x)) : [];
  });
  // the last comparison of a step, for the arc between two cells: the sum on the left, or how both sides relate
  G.forEach(g => {
    const k = [...g.raws].reverse().find(i => g.info[i].d && g.info[i].d.cond), c = k !== undefined && g.info[k].d.cond; if (!c) return;
    let e = c.key; while (e.op === 'par' || e.op === 'bin' && /^(&&|\|\|)$/.test(e.o)) e = e.op === 'par' ? e.e : e.r; if (e.op !== 'bin') return;
    const cells = x => { let n = 0; E.walk(x, q => { if (q.op === 'index' || q.op === 'call' && /^(charAt|get)$/.test(q.n)) n++; }); return n; };
    const st = P.scope(M[k]), l = P.attempt(() => E.ev(e.l, st)), r = P.attempt(() => E.ev(e.r, st)); if (!l || !r || l.k === 'ref' || r.k === 'ref' || l.k === 'null' || r.k === 'null') return;
    // "sum" was added up from two cells one line earlier
    const sum = e.l.op === 'name' && g.raws.some(i => { const q = new RegExp('(?:^|\\s)' + e.l.n + '\\s*=\\s*(.+);').exec(src.text[M[i].line] || ''), x = q && P.attempt(() => E.parse(q[1])); return x && cells(x) > 1; });
    if (cells(e.l) > 0 && cells(e.r) > 0) g.cond = { t: l.v === r.v ? '=' : /^[=!]=$/.test(e.o) ? '≠' : l.v < r.v ? '<' : '>', v: c.v };
    else if (sum || cells(e.l) > 1) g.cond = { t: P.clip(P.num(l.v), 6), v: c.v };
  });
  const sc = scene.build(M, j, src, G);

  // ---- code without the "class Solution" wrapper ----
  const raw = j.code.split('\n'), first = src.text.findIndex(l => l.trim()), only = src.text.filter(l => /^(?=\S).*\bclass\b/.test(l)).length === 1;
  let lastLine = raw.length - 1; while (lastLine > 0 && !src.text[lastLine].trim()) lastLine--;
  const wrapped = only && /^(public )?class Solution\s*\{$/.test(src.text[first].trim()) && src.text[lastLine].trim() === '}';
  const map = {}, code = []; let blank = true;
  for (let i = first; i <= lastLine; i++) {
    if (wrapped && (i === first || i === lastLine)) continue;
    const t = src.text[i].trim(), n = src.notes[i]; if (!t && !n) { if (!blank) code.push([0, '', '']); blank = true; continue; }
    blank = false; map[i] = code.length; code.push([Math.max(0, Math.round((/^ */.exec(raw[i])[0].length - (wrapped ? 4 : 0)) / 4)), t, n]);
  }
  while (code.length && !code[code.length - 1][1] && !code[code.length - 1][2]) code.pop();

  // ---- variables beside the code ----
  const meth = [], table = {};
  G.forEach(g => { const f = g.after.frames[0], fs = P.fields(g.after); if (!f) return; const t = table[f.m] = table[f.m] || (meth.push(f.m), { names: [], len: {} }); const add = (n, v, ty) => { if (v && v.r) { const h = g.after.heap[v.r]; if (!h || h.k === 'x') return; } if (!t.names.includes(n)) { t.names.push(n); t.len[n] = 0; } const s = P.text(v, g.after); t.len[n] = Math.max(t.len[n], s.length, v && v.r && g.after.heap[v.r].k !== 'obj' ? 13 : 0); void ty; }; f.vars.forEach((x, n) => add(n, x.v, x.t)); Object.keys(fs).forEach(n => { if (!/^[A-Z_]+$/.test(n) && !(fs[n] && fs[n].r && P.nodeText(g.after.heap[fs[n].r]?.k === 'obj' ? g.after.heap[fs[n].r] : { f: {} }) === null && g.after.heap[fs[n].r]?.k === 'obj')) add(n, fs[n], ''); }); });
  const vars = meth.map(m => { const t = table[m], small = t.names.filter(n => t.len[n] <= 11).slice(0, 9), wide = t.names.filter(n => t.len[n] > 11 && t.len[n] <= 400).slice(0, 4); return small.map(n => [n]).concat(wide.map(n => [n, 1])); });

  // ---- steps ----
  const keep = sc.keep, idx = []; let k = 0; keep.forEach((x, i) => { idx[i] = x ? k++ : -1; });
  const last = {}, steps = G.map((g, gi) => {
    const m = g.after, f = m.frames[0], mi = f ? meth.indexOf(f.m) : 0, fs = P.fields(m), final = gi === G.length - 1;
    const names = vars[mi] || [], v = names.map(([n, w]) => { const x = f && f.vars.has(n) ? f.vars.get(n).v : n in fs ? fs[n] : undefined; return x === undefined ? '–' : P.clip(P.text(x, m, { plain: typeof x === 'object' }), w ? 90 : 12); });
    let t, p = [];
    if (g.intro) { const a = f ? [...f.vars].slice(0, f.args) : []; t = P.clip(a.length ? a.map(([n, x]) => n + ' = ' + P.text(x.v, m, { plain: x.v && typeof x.v === 'object' })).join(', ') : P.callText(m), 90); if (a.some(([, x]) => x.v && x.v.r && m.heap[x.v.r].k === 'obj')) t = P.clip(j.in, 90); p = ['Press Next step to run the code and watch what each line does.']; }
    else if (g.jump) { t = g.jump.toLocaleString('en-US') + ' lines later'; p = ['The same moves repeat many times, so the run jumps ahead to the end.']; }
    else {
      const o = g.out.slice(), best = o.reduce((a, b) => !a || b[0] >= a[0] ? b : a, null); t = best ? best[1] : 'Continue';
      p = o.filter(x => x !== best).map(x => x[1]);
      // the comment beside an "if" explains the case where it is true
      const no = new Set(Object.keys(g.info).filter(k => g.info[k].type === 'if' && g.info[k].d && !(g.info[k].d.cond && g.info[k].d.cond.v)).map(k => M[k].line));
      const note = [g.raws.length ? M[g.raws[g.raws.length - 1]].line : g.on[0], ...g.on].filter(i => !no.has(i)).map(i => src.notes[i]).find(Boolean);
      p = p.filter((x, i) => p.indexOf(x) === i).slice(0, 3); if (note) p.push(/^[a-z]{2,}(?![\w(\[.=+-]*[(\[=\d])/.test(note) ? P.cap(note) : note);
      if (final) { if (/^Return/.test(t) && P.clip(t.slice(7), 60) !== P.clip(r.out, 60) && t.slice(7).replace(/["\s]/g, '') !== r.out.replace(/["\s]/g, '')) p.unshift('Result: ' + P.clip(r.out, 90)); else if (!/^Return/.test(t)) { p.unshift(t); t = 'Done: ' + P.clip(r.out, 80); } }
    }
    const step = { on: g.on.map(i => map[i]).filter(i => i !== undefined), t, p: p.map(x => /[.!?:]$/.test(x) ? x : x + '.').join(' '), m: mi, v, s: {} };
    sc.states[gi].s.forEach((s, i) => { if (idx[i] < 0) return; const js = JSON.stringify(s); if (last[i] !== js) { step.s[idx[i]] = s; last[i] = js; } });
    const ask = sc.states[gi].ask, fr = sc.states[gi].from;
    if (ask && idx[ask.v] >= 0) step.q = { ...ask, v: idx[ask.v], f: ask.f && idx[ask.f[0]] >= 0 ? [idx[ask.f[0]], ask.f[1]] : null };
    if (fr && idx[fr[0]] >= 0) step.f = [idx[fr[0]], fr[1]];
    if (final) step.done = 1; if (g.jump) step.jump = 1;
    const c = Object.values(g.info).map(x => x.d && x.d.cond).filter(Boolean).pop(); if (c && !ask) step.c = c.v ? 1 : 0;
    return step;
  });
  return { id: j.key, sec: j.sec, info: pages.info(j.key), code, views: sc.views.filter((_, i) => keep[i]).map(v => ({ name: v.name, kind: v.kind, ...Object.fromEntries(['form', 'calls', 'water', 'type', 'set', 'tint', 'rl', 'cl', 'rn', 'cn', 'bare'].filter(k => v[k]).map(k => [k, v[k] === true ? 1 : v[k]])) })), vars, steps };
}

(async () => {
  const args = process.argv.slice(2), only = args.filter(a => !/^--/.test(a)), all = load(), jobs = only.length ? all.filter(j => only.includes(j.key)) : all;
  const tool = ['h/Snap.java', 'h/Tracer.java', 'h/T.java', 'record.js'].map(f => fs.readFileSync(path.join(__dirname, f))).join();
  const key = j => crypto.createHash('md5').update(tool + j.code + j.body + (j.prelude || '')).digest('hex');
  let cache = {}; if (!args.includes('--fresh')) try { cache = JSON.parse(fs.readFileSync(cacheFile, 'utf8')); } catch (e) { }
  const todo = jobs.filter(j => !cache[key(j)]);
  if (todo.length) { console.log('recording ' + todo.length); const raw = await record(todo, path.join(os.tmpdir(), 'dsa-traces')); todo.forEach(j => { if (raw[j.pkg]) cache[key(j)] = raw[j.pkg]; }); fs.writeFileSync(cacheFile, JSON.stringify(cache)); }
  // "[2, 1]" and "[1, 2]" are the same answer when any order is allowed
  const norm = s => s.replace(/→/g, ',').replace(/["\s\[\]]/g, ''), bag = s => norm(s).split(',').sort().join();
  let bad = 0, bytes = 0; const counts = {}, long = [];
  fs.mkdirSync(out + '/top80', { recursive: true });
  jobs.forEach(j => {
    const r = cache[key(j)];
    try {
      if (!r) throw new Error('did not run'); if (r.err) throw new Error(r.err);
      if (norm(r.out) !== norm(j.out) && !(/^top80/.test(j.key) && bag(r.out) === bag(j.out))) throw new Error('got ' + r.out + ', want ' + j.out);
      const t = build(j, r), s = 'TRACE(' + JSON.stringify(t) + ');\n'; bytes += s.length; t.views.forEach(v => { counts[v.form || v.kind] = (counts[v.form || v.kind] || 0) + 1; });
      if (t.steps.length > 60) long.push(j.key + ':' + t.steps.length); if (!t.views.length) throw new Error('nothing to show');
      fs.writeFileSync(path.join(out, j.key + '.js'), s);
    } catch (e) { bad++; console.log('FAIL ' + j.key + ' ' + (args.includes('--stack') ? e.stack : e.message)); }
  });
  if (!only.length) fs.writeFileSync(path.join(__dirname, '../catalog.js'), pages.catalog());
  if (!only.length) ['', 'top80/'].forEach(d => fs.readdirSync(out + '/' + d).filter(f => /\.js$/.test(f) && !jobs.some(j => j.key === d + f.slice(0, -3))).forEach(f => console.log('old file, not used any more: traces/' + d + f)));
  console.log(`${jobs.length} traces, ${bad} failures, ${Math.round(bytes / 1024)} KB. Pieces: ${Object.entries(counts).map(x => x.join(' ')).join(', ')}`);
  if (args.includes('--long')) console.log(long.join(' '));
  process.exit(bad ? 1 : 0);
})();
