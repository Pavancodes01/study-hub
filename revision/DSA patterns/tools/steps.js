// Turns raw debugger steps into readable steps: which lines ran, what changed, and a sentence about it.
const E = require('./expr.js'), S = require('./source.js');
const MAX = E.INF, CONTAINER = /^(add|addLast|addFirst|offer|offerLast|offerFirst|push|put|remove|poll|pop|contains|containsKey|get|getOrDefault|merge|computeIfAbsent|putIfAbsent)$/;

// ---- one recorded moment ----
function moment(ev) {
  const roots = ev.s.v, deref = v => v && v.o !== undefined ? roots[v.o] : v;
  const frames = ev.f.map(f => ({ m: f.m, line: f.l - 2, args: f.a, vars: new Map(f.v.map(([n, t, v]) => [n, { t, v: deref(v) }])) }));
  return { line: ev.l - 2, m: ev.m, c: ev.c, depth: ev.d, frames, heap: ev.s.h, self: deref(ev.self), exit: !!ev.x, ret: 'ret' in ev ? { v: deref(ev.ret) } : null, i: ev.i };
}
const fields = m => m.self && m.heap[m.self.r] && m.heap[m.self.r].k === 'obj' ? m.heap[m.self.r].f : {};

// Trie nodes have no value, so call them by the letters that lead to them.
function trail(id, m) {
  if (!m.trail) {
    m.trail = {}; const kids = {}, child = new Set();
    Object.keys(m.heap).forEach(i => { const o = m.heap[i]; if (o.k !== 'obj') return; Object.values(o.f).forEach(v => { const h = v && v.r && m.heap[v.r]; if (!h) return; const put = (c, r) => { (kids[i] = kids[i] || []).push([c, r]); child.add('' + r); }; if (h.z) h.z.forEach(([c, y]) => y && y.r && put(h.n >= 26 ? c < 26 ? String.fromCharCode(97 + c) : '#' : c, y.r)); else if (h.k === 'map') h.v.forEach(([c, y]) => y && y.r && put(c, y.r)); }); });
    const go = (i, w, d) => { if (d > 30 || i in m.trail) return; m.trail[i] = w; (kids[i] || []).forEach(([c, r]) => go('' + r, w + c, d + 1)); };
    Object.keys(kids).filter(i => !child.has(i)).forEach(i => go(i, '', 0));
  }
  const w = m.trail[id]; return w ? '"' + w + '"' : w === '' ? 'root' : null;
}

// Fixed end nodes of a doubly linked list are called by their field: head, tail.
function endNode(id, m) { const f = fields(m), n = ['head', 'tail', 'dummy'].find(k => f[k] && f[k].r === id), o = m.heap[id]; return n && o && o.k === 'obj' && 'prev' in o.f && 'next' in o.f ? n : null; }

// ---- values as text ----
const num = v => v === MAX ? '∞' : v === -MAX - 1 ? '-∞' : typeof v === 'number' && !Number.isInteger(v) ? '' + Math.round(v * 1000) / 1000 : '' + v;
function nodeText(o) {
  const f = o.f;
  if ('key' in f && ('val' in f || 'value' in f)) return num(f.key) + '=' + num(f.val ?? f.value);
  for (const k of ['val', 'value', 'data', 'key', 'num', 'name']) if (k in f && (f[k] === null || typeof f[k] !== 'object')) return num(f[k]);
  return null;
}
function text(v, m, o = {}) {
  if (v === null || v === undefined) return 'null';
  if (typeof v === 'object') {
    const h = m.heap[v.r]; if (!h) return '…';
    const kid = x => text(x, m, { deep: (o.deep || 0) + 1, plain: true }), cut = (a, n) => a.length > n ? a.slice(0, n).join(', ') + ', …' : a.join(', ');
    if ((o.deep || 0) > 2) return '…';
    if (h.k === 'arr') return h.v ? '[' + cut(h.v.map(kid), 24) + ']' : h.d === null || !h.z.length ? '[' + h.n + ' × ' + kid(h.d) + ']' : '{' + cut(h.z.map(([i, x]) => (h.n === 26 ? String.fromCharCode(97 + i) : h.n === 128 || h.n === 256 ? String.fromCharCode(i) : i) + ':' + kid(x)), 14) + '}';
    if (h.k === 'map') return '{' + cut(h.v.map(([a, b]) => kid(a) + '=' + kid(b)), 12) + '}';
    if (h.k === 'set') return '{' + cut(h.v.map(kid), 16) + '}';
    if (h.k === 'sb') return h.v ? '"' + h.v + '"' : '""';
    if (h.k === 'obj') { const t = nodeText(h); const end = endNode(v.r, m); if (end) return end; if (t === null) { const w = trail(v.r, m); return w === 'root' ? 'the root' : w ? (o.plain ? w : 'node ' + w) : 'an empty node'; } return o.plain ? t : 'node ' + t; }
    if (h.k === 'pair') return kid(h.v[0]) + '=' + kid(h.v[1]);
    if (Array.isArray(h.v)) return '[' + cut(h.v.map(kid), 24) + ']';
    return h.t || '…';
  }
  if (typeof v === 'string') return o.plain || v === '∞' || v === '-∞' ? v : '"' + v + '"';
  return num(v);
}

// ---- expression evaluation against a moment ----
function scope(m) {
  const wrap = (v, t) => v === null || v === undefined ? { k: 'null', v: null } : typeof v === 'object' ? { k: 'ref', v: v.r } : typeof v === 'boolean' ? { k: 'bool', v } :
    typeof v === 'number' ? { k: /double|Double/.test(t || '') || !Number.isInteger(v) ? 'dbl' : 'int', v } : v === '∞' ? { k: 'int', v: Infinity } : v === '-∞' ? { k: 'int', v: -Infinity } : /^(char|Character)$/.test(t || '') ? { k: 'char', v } : { k: 'str', v, one: !t && v.length === 1 };
  const top = m.frames[0] ? m.frames[0].vars : new Map(), f = fields(m);
  return {
    heap: m.heap, wrap,
    get: n => { if (top.has(n)) return wrap(top.get(n).v, top.get(n).t); if (n in f) return wrap(f[n]); throw new E.Unknown(); },
    name: x => x.k === 'null' ? 'null' : x.k === 'ref' ? text({ r: x.v }, m) : x.k === 'char' || x.k === 'str' ? '"' + x.v + '"' : x.v === Infinity ? '∞' : x.v === -Infinity ? '-∞' : num(x.v)
  };
}
const attempt = f => { try { return f(); } catch (e) { if (e instanceof E.Unknown) return undefined; throw e; } };
const json = v => v.k === 'ref' ? { r: v.v } : v.k === 'null' ? null : v.v;

// ---- what changed between two moments ----
function changes(a, b) {
  const out = { vars: [], heap: [], fresh: [] };
  const fa = a.frames[0], fb = b.frames[b.depth - a.depth];
  if (fa && fb && fa.m === fb.m) {
    fb.vars.forEach((x, n) => { const o = fa.vars.get(n); if (!o) out.vars.push({ n, t: x.t, to: x.v, first: true }); else if (JSON.stringify(o.v) !== JSON.stringify(x.v)) out.vars.push({ n, t: x.t, from: o.v, to: x.v }); });
    fa.vars.forEach((x, n) => { if (!fb.vars.has(n)) out.vars.push({ n, gone: true }); });
  }
  const ga = fields(a), gb = fields(b);
  if (a.self && b.self && a.self.r === b.self.r) Object.keys(gb).forEach(n => { if (JSON.stringify(ga[n]) !== JSON.stringify(gb[n])) out.vars.push({ n, t: '', from: ga[n], to: gb[n], field: true, first: ga[n] === null }); });
  Object.keys(b.heap).forEach(id => {
    const x = a.heap[id], y = b.heap[id];
    if (!x) { out.fresh.push(+id); return; }
    if (JSON.stringify(x) !== JSON.stringify(y) && !(y.k === 'obj' && b.self && +id === b.self.r)) out.heap.push({ id: +id, from: x, to: y });
  });
  return out;
}
// The name a reader would use for an object: "dp", "graph[2]", "map[eat]".
function nameOf(id, m) {
  const seen = [];
  const f = fields(m);
  for (const fr of m.frames.slice(0, 1)) for (const [n, x] of fr.vars) if (x.v && x.v.r === id) return n;
  for (const n in f) if (f[n] && f[n].r === id) return n;
  for (const fr of m.frames) for (const [n, x] of fr.vars) { if (x.v && x.v.r === id) return n; if (x.v && x.v.r) seen.push([n, x.v.r]); }
  for (const n in f) if (f[n] && f[n].r) seen.push([n, f[n].r]);
  for (const [n, r] of seen) {
    const h = m.heap[r]; if (!h) continue;
    if (h.k === 'map') { const p = h.v.find(x => x[1] && x[1].r === id); if (p) return n + '[' + text(p[0], m, { plain: true }) + ']'; }
    else if (h.k !== 'obj' && h.v && Array.isArray(h.v)) { const i = h.v.findIndex(x => x && x.r === id); if (i >= 0) return n + '[' + i + ']'; }
    else if (h.z) { const p = h.z.find(x => x[1] && x[1].r === id); if (p) return n + '[' + p[0] + ']'; }
  }
  return null;
}
const at = (h, i) => h.v ? h.v[i] : (h.z.find(p => p[0] === i) || [0, h.d])[1];
const keyText = (h, i, line) => h.n === 26 ? '"' + String.fromCharCode((/'A'/.test(line) ? 65 : 97) + i) + '"' : h.n === 128 || h.n === 256 ? '"' + String.fromCharCode(i) + '"' : i;

function heapText(c, a, b, line, src) {
  const n = nameOf(c.id, b) || nameOf(c.id, a), x = c.from, y = c.to, T = v => text(v, b), P = v => text(v, b, { plain: true });
  if (!n && y.k !== 'obj') return null;
  if (y.k === 'arr') {
    const idx = []; for (let i = 0; i < y.n; i++) if (JSON.stringify(at(x, i)) !== JSON.stringify(at(y, i))) idx.push(i);
    if (idx.length === 1) { const i = idx[0], v = at(y, i); return v && v.r ? n + '[' + keyText(y, i, line) + '] is set' : n + '[' + keyText(y, i, line) + '] = ' + src(T(v)); }
    if (idx.length === 2 && JSON.stringify(at(x, idx[0])) === JSON.stringify(at(y, idx[1])) && JSON.stringify(at(x, idx[1])) === JSON.stringify(at(y, idx[0]))) return 'Swap ' + T(at(x, idx[0])) + ' and ' + T(at(x, idx[1])) + ' in ' + n;
    if (idx.length > 2 && idx.every(i => JSON.stringify(at(y, i)) === JSON.stringify(at(y, idx[0]))) && idx.length > y.n / 2) return 'Fill ' + n + ' with ' + T(at(y, idx[0]));
    return n + ' is now ' + T({ r: c.id });
  }
  if (y.k === 'sb') return y.v.startsWith(x.v) ? 'Add "' + y.v.slice(x.v.length) + '" to ' + n + ', now "' + y.v + '"' : x.v.startsWith(y.v) ? 'Remove "' + x.v.slice(y.v.length) + '" from ' + n : n + ' is now "' + y.v + '"';
  if (y.k === 'map') {
    const k = p => JSON.stringify(p[0]), was = new Map(x.v.map(p => [k(p), p])), is = new Map(y.v.map(p => [k(p), p]));
    const added = y.v.filter(p => !was.has(k(p))), gone = x.v.filter(p => !is.has(k(p))), upd = y.v.filter(p => was.has(k(p)) && JSON.stringify(was.get(k(p))[1]) !== JSON.stringify(p[1]));
    if (added.length === 1 && !gone.length) return 'Save ' + P(added[0][0]) + ' → ' + P(added[0][1]) + ' in ' + n;
    if (upd.length === 1 && !gone.length) return n + ': ' + P(upd[0][0]) + ' goes from ' + P(was.get(k(upd[0]))[1]) + ' to ' + P(upd[0][1]);
    if (gone.length === 1 && !added.length) return 'Remove ' + P(gone[0][0]) + ' from ' + n;
    return n + ' is now ' + T({ r: c.id });
  }
  if (y.k === 'obj') {
    const who = nodeText(y), parts = Object.keys(y.f).filter(k => JSON.stringify(x.f[k]) !== JSON.stringify(y.f[k])).map(k => { const v = y.f[k]; return v && v.r && b.heap[v.r].k === 'obj' ? k + ' points to ' + T(v) : v === null ? k + ' points to nothing' : k + ' = ' + T(v); });
    const end = endNode(c.id, b); return parts.length ? (end ? cap(end) : who === null ? n || 'The node' : 'Node ' + who) + ': ' + parts.join(', ') : null;
  }
  const A = x.v.map(v => JSON.stringify(v)), B = y.v.map(v => JSON.stringify(v)), stack = y.t === 'Stack' || /\.push\(|\.pop\(/.test(line);
  if (B.length === A.length + 1) {
    const i = B.findIndex((v, k) => v !== A[k]), v = P(y.v[i]);
    return stack ? 'Push ' + v + ' on ' + n : y.k === 'deque' && i === 0 && A.length ? 'Add ' + v + ' to the front of ' + n : 'Add ' + v + ' to ' + n;
  }
  if (A.length === B.length + 1) {
    const rest = B.slice(), gone = x.v.find((v, k) => { const p = rest.indexOf(A[k]); if (p < 0) return true; rest.splice(p, 1); return false; }), v = text(gone, a, { plain: true });
    return stack && y.k !== 'heap' ? 'Pop ' + v + ' from ' + n : y.k === 'list' || y.k === 'set' ? 'Remove ' + v + ' from ' + n : 'Take ' + v + ' from ' + n;
  }
  if (!B.length) return n + ' is empty again';
  if (B.length > A.length && !A.length) return 'Fill ' + n + ': ' + T({ r: c.id });
  return n + ' is now ' + T({ r: c.id });
}

// ---- one raw step as phrases: [priority, text] ----
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const clip = (s, n) => s.length > n ? s.slice(0, n - 1).trimEnd() + '…' : s;
function assigned(line, n, m) {      // "x = expr" with numbers, or null when the expression says nothing new
  const r = new RegExp('(?:^|[^\\w.\\]$])' + n.replace(/\$/g, '\\$') + '\\s*([-+*/%&|^]|<<|>>>?)?=(?!=)\\s*').exec(line); if (!r) return null;
  return attempt(() => {
    const e = E.parse(line.slice(r.index + r[0].length)); if (/^(lit|name|new|newarr|post|pre)$/.test(e.op)) return null;
    if (e.op === 'call' && !(e.o && e.o.op === 'name' && e.o.n === 'Math')) return null;
    const t = E.show(e, scope(m)); return r[1] ? num(json(scope(m).get(n))) + ' ' + ({ '-': '−', '*': '×', '/': '÷' }[r[1]] || r[1]) + ' ' + (e.op === 'bin' ? '(' + t + ')' : t) : t;
  }) || null;
}
const isIndex = (n, meth) => /^(i|j|k|lo|hi|low|high|mid)$/.test(n) || !!meth && (Object.values(meth.rows).some(o => n in o) || Object.values(meth.grids).some(g => g.some(p => p[0] === n || p[1] === n)));

function callText(m, meth) {
  const f = m.frames[0], ps = [...f.vars].slice(0, f.args), show = [];
  ps.forEach(([n, x]) => { if (x.v && typeof x.v === 'object') { const h = m.heap[x.v.r]; if (h.k === 'obj') show.push(text(x.v, m)); else if (m.depth === 1 && ps.length < 3) show.push(clip(text(x.v, m), 40)); } else show.push(text(x.v, m)); });
  return (f.m === '<init>' ? 'new ' + m.c : f.m) + '(' + show.join(', ') + ')';
}
function phrases(k, M, src, back) {
  const a = M[k], b = M[k + 1] || a, line = src.text[a.line] || '', meth = src.methodAt(a.line), out = [], T = v => text(v, b);
  if (a.exit) {
    if (!a.ret) return { out, type: 'void', d: null };
    const e = /^\s*(?:.*\)\s*|.*\{\s*|else\s+)?return\s+(.+);/.exec(line), x = e && attempt(() => { const p = E.parse(e[1]); return /^(lit|name|new|field|index)$/.test(p.op) || p.op === 'call' && !(p.o && p.o.n === 'Math') ? null : E.show(p, scope(a)); });
    const v = text(a.ret.v, a, { plain: a.ret.v && typeof a.ret.v === 'object' });
    out.push([9, a.depth > 1 ? a.m + ' returns ' + clip(v, 60) : 'Return ' + clip(v, 80)]);
    if (x && x !== v && x !== 'null' && x.length < 70 && !/…/.test(x)) out.push([1, x + ' = ' + clip(v, 40)]);
    return { out, type: 'ret' };
  }
  if (b.depth > a.depth && !a.exit) return { out: [[8, 'Call ' + clip(callText(b), 70)]], type: 'call' };
  const d = changes(a, b), st = scope(a), loop = /^\s*(?:\}\s*)?(for|while)\s*\(/.exec(line); let type = 'noop';
  // conditions
  const cm = /^\s*(?:\}\s*)?(?:else\s+)?(?:for\s*\(.*\)\s*)?(if|while)\s*\(/.exec(line);
  if (cm && !back) {
    const open = line.indexOf('(', cm[0].length - 1), [c] = S.inside(line, cm[0].length - 1);
    const r = attempt(() => { const e = E.parse(c); const key = E.decisive(e, st); const says = E.show(key, st); return { v: E.ev(e, st).v, s: /^(name|index|field)$/.test(key.op) ? says + ' true' : says, e, key }; });
    const multi = !/\{\s*$/.test(line) && S.inside(line, cm[0].length - 1)[1] >= line.length && false;
    if (r && !multi) {
      const q = clip(r.s, 64);
      if (cm[1] === 'while') out.push(r.v ? [2, 'Go on: ' + q] : [5, 'The loop ends, because "' + clip(E.src(r.key), 50) + '" is false']);
      else out.push([6, /^not /.test(q) && r.key.op === '!' ? 'Is ' + q.slice(4) + ' false? ' + (r.v ? 'Yes.' : 'No.') : 'Is ' + q + '? ' + (r.v ? 'Yes.' : 'No.')]);
      type = cm[1] === 'while' ? 'loop' : 'if'; d.cond = r; void open;
    } else if (cm[1] === 'if') { out.push([4, 'Check: ' + clip(c, 60)]); type = 'if'; }
    else type = 'loop';
  }
  if (loop) type = 'loop';
  const each = /^\s*for\s*\(\s*(?:final\s+)?[\w<>\[\], .]+?\s+(\w+)\s*:\s*(.+)\)/.exec(line);
  // heap changes
  const seen = new Set();
  d.heap.forEach(c => {
    const one = /[^=!<>]=(?!=)\s*(.+?);/.exec(line.replace(/\]\s*[-+*\/|&^]=/, '] ='));
    const s = heapText(c, a, b, line, v => { const x = one && !loop && d.heap.length === 1 && !/\]\s*[-+*\/|&^]=/.test(line) && attempt(() => { const e = E.parse(one[1]); return /^(bin|call|\?|par)$/.test(e.op) && !(e.op === 'call' && !(e.o && e.o.n === 'Math')) ? E.show(e, st) : null; }); return x && x.replace(/−/g, '-') !== v && x.length < 50 && !/…|\(\)/.test(x) ? x + ' = ' + v : v; });
    if (s && !seen.has(s)) { seen.add(s); out.push([7, clip(s, 110)]); if (type !== 'if' || true) type = type === 'loop' && !/;\s*$/.test(line) ? type : 'mut'; }
  });
  d.fresh.forEach(id => { const o = b.heap[id]; if (o.k === 'obj' && !(b.self && b.self.r === id) && o.t !== 'Solution') { const t = nodeText(o); out.push([5, t === null ? 'Create ' + (trail(id, b) && trail(id, b) !== 'root' ? 'node ' + trail(id, b) : 'an empty node') : 'New node ' + t]); if (type === 'noop') type = 'mut'; } });
  // variables
  d.vars.forEach(c => {
    if (c.gone) return;
    const ref = c.to && typeof c.to === 'object', h = ref && b.heap[c.to.r], idx = isIndex(c.n, meth) && !ref;
    if (type === 'noop') type = 'set';
    if (each && each[1] === c.n) { out.push([3, 'Next ' + c.n + ': ' + clip(T(c.to), 60)]); return; }
    if (ref && h.k === 'obj') { out.push(endNode(c.to.r, b) === c.n ? [3, 'Create the end node ' + c.n] : [c.first ? 3 : 4, c.n + (c.first ? ' starts at ' : ' moves to ') + T(c.to)]); return; }
    if (ref) { const was = c.first ? null : c.from && c.from.r; out.push([3, was ? c.n + ' is now ' + clip(T(c.to), 70) : 'Create ' + c.n + (Array.isArray(h.v) && h.v.length || h.k === 'arr' ? ': ' + clip(T(c.to), 70) : ', still empty')]); return; }
    if (c.to === null) { out.push([c.first ? 3 : 4, c.n + (c.first ? ' starts as null' : ' is now null')]); return; }
    const x = assigned(line, c.n, a), v = T(c.to), full = x && x.replace(/−/g, '-') !== v && x.length < 60 && !/…/.test(x) ? x + ' = ' + v : v;
    if (c.first && !c.field) out.push([3, c.n + ' = ' + full]);
    else if (idx) out.push([4, c.n + ' moves to ' + v + (x && /[(÷]/.test(x) && full !== v ? ': ' + full : '')]);
    else out.push([5, c.n + ' goes from ' + T(c.from) + ' to ' + v + (full !== v && x ? ': ' + full : '')]);
  });
  // "best = Math.max(best, x)" that changes nothing is still worth a word
  if (type === 'noop') { const m = /^\s*(?:else\s+)?(\w+)\s*[-+*\/|&^]?=(?!=)/.exec(line), v = m && attempt(() => json(st.get(m[1]))); if (m && v !== undefined && v !== null && typeof v !== 'object' && !/\bnew\b/.test(line)) out.push([3, m[1] + ' stays ' + T(v)]); }
  if (loop && loop[1] === 'for') {
    const own = each ? each[1] : (/^\s*for\s*\(\s*(?:int|long|char)\s+(\w+)/.exec(line) || [])[1], has = own && b.frames[b.depth - a.depth] && b.frames[b.depth - a.depth].vars.has(own);
    if (own && !has && !d.heap.length && !d.vars.some(c => !c.gone)) out.push([2, 'The loop over ' + own + ' is done']);
    d.each = each; d.loopOn = has;
  }
  return { out, type, d };
}
module.exports = { moment, endNode, fields, text, num, nodeText, scope, attempt, json, changes, nameOf, phrases, callText, at, cap, clip, CONTAINER };
