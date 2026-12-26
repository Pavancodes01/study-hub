// A small Java expression reader. It evaluates an expression against one recorded step and writes it with the real
// numbers filled in: "nums[l] + nums[r] < target" becomes "2 + 11 < 9".
// Values: { k: 'int' | 'dbl' | 'char' | 'str' | 'bool' | 'null' | 'ref', v }. Anything unknown throws, and the caller falls back.
class Unknown extends Error {}
const no = () => { throw new Unknown(); };
const TOKEN = /\s*(?:(\d[\d_]*(?:\.\d+)?(?:[eE]-?\d+)?)[lLdDfF]?|'((?:\\.|[^'])+)'|"((?:\\.|[^"])*)"|([A-Za-z_$][\w$]*)|(>>>=|<<=|>>=|>>>|->|::|\+\+|--|&&|\|\||==|!=|<=|>=|<<|>>|[+\-*\/%&|^]=|[-+*\/%&|^~!<>=?:.,;()\[\]{}]))/y;
const unesc = s => s.replace(/\\(.)/g, (m, c) => ({ n: '\n', t: '\t', 0: '\0' }[c] ?? c));

function tokens(src) {
  const out = []; TOKEN.lastIndex = 0;
  while (TOKEN.lastIndex < src.length) {
    if (/^\s*(\/\/.*)?$/.test(src.slice(TOKEN.lastIndex))) break;
    const m = TOKEN.exec(src); if (!m) no();
    out.push(m[1] !== undefined ? { t: 'num', v: +m[1].replace(/_/g, ''), d: /[.eE]/.test(m[1]) } : m[2] !== undefined ? { t: 'char', v: unesc(m[2]) } : m[3] !== undefined ? { t: 'str', v: unesc(m[3]) } : m[4] ? { t: 'id', v: m[4] } : { t: 'op', v: m[5] });
  }
  return out;
}
const PREC = { '||': 1, '&&': 2, '|': 3, '^': 4, '&': 5, '==': 6, '!=': 6, '<': 7, '>': 7, '<=': 7, '>=': 7, instanceof: 7, '<<': 8, '>>': 8, '>>>': 8, '+': 9, '-': 9, '*': 10, '/': 10, '%': 10 };

// Parses from the start of src and stops at the first token that cannot continue the expression.
function parse(src) {
  const T = tokens(src); let i = 0;
  const is = v => T[i] && T[i].t === 'op' && T[i].v === v, eat = v => { if (!is(v)) no(); i++; };
  function expr() {
    const c = bin(1);
    if (is('?')) { i++; const a = expr(); eat(':'); return { op: '?', c, a, b: expr() }; }
    return c;
  }
  function bin(min) {
    let l = unary();
    while (T[i] && T[i].t === 'op' && PREC[T[i].v] >= min) { const o = T[i++].v; l = { op: 'bin', o, l, r: bin(PREC[o] + 1) }; }
    return l;
  }
  function unary() {
    if (is('!')) { i++; return { op: '!', e: unary() }; }
    if (is('-')) { i++; return { op: 'neg', e: unary() }; }
    if (is('~')) { i++; return { op: '~', e: unary() }; }
    if (is('++') || is('--')) { const d = T[i++].v === '++' ? 1 : -1; return { op: 'pre', d, e: unary() }; }
    if (is('(') && T[i + 1] && T[i + 1].t === 'id' && /^(int|long|char|double|Integer|String)$/.test(T[i + 1].v) && T[i + 2] && T[i + 2].v === ')') { const t = T[i + 1].v; i += 3; return { op: 'cast', t, e: unary() }; }
    return post();
  }
  function args() { const a = []; eat('('); while (!is(')')) { a.push(expr()); if (is(',')) i++; } i++; return a; }
  function post() {
    let e; const t = T[i++]; if (!t) no();
    if (t.t === 'num') e = { op: 'lit', k: t.d ? 'dbl' : 'int', v: t.v };
    else if (t.t === 'char') e = { op: 'lit', k: 'char', v: t.v };
    else if (t.t === 'str') e = { op: 'lit', k: 'str', v: t.v };
    else if (t.v === '(') { e = { op: 'par', e: expr() }; eat(')'); }
    else if (t.t === 'id') {
      if (t.v === 'true' || t.v === 'false') e = { op: 'lit', k: 'bool', v: t.v === 'true' };
      else if (t.v === 'null') e = { op: 'lit', k: 'null', v: null };
      else if (t.v === 'new') {
        const n = T[i++].v; while (is('[') && T[i + 1].v === ']') i += 2;
        if (is('<')) { let d = 0; do { if (is('<')) d++; if (is('>')) d--; i++; } while (d > 0); }
        if (is('{')) { i++; const a = []; while (!is('}')) { a.push(expr()); if (is(',')) i++; } i++; e = { op: 'newarr', a }; }
        else if (is('(')) e = { op: 'new', n, a: args() }; else no();
      }
      else if (is('(')) e = { op: 'call', n: t.v, a: args() };
      else e = { op: 'name', n: t.v };
    } else no();
    for (;;) {
      if (is('.')) { i++; const n = T[i++]; if (!n || n.t !== 'id') no(); e = is('(') ? { op: 'call', o: e, n: n.v, a: args() } : { op: 'field', o: e, n: n.v }; }
      else if (is('[')) { i++; const x = expr(); eat(']'); e = { op: 'index', o: e, i: x }; }
      else if (is('++') || is('--')) { i++; e = { op: 'post', e }; }
      else return e;
    }
  }
  const e = expr(); e.rest = T.slice(i); return e;
}

const INF = 2147483647;
const int = v => ({ k: 'int', v }), bool = v => ({ k: 'bool', v }), chr = v => ({ k: 'char', v }), str = v => ({ k: 'str', v });
const code = x => x.k === 'char' || x.k === 'str' && x.v.length === 1 ? x.v.charCodeAt(0) : x.k === 'int' || x.k === 'dbl' ? x.v : no();

// st: { get(name) -> value, heap, wrap(json, type) -> value }
function ev(e, st) {
  const go = x => ev(x, st), H = v => v.k === 'ref' ? st.heap[v.v] || no() : no();
  switch (e.op) {
    case 'lit': return { k: e.k, v: e.v };
    case 'par': return go(e.e);
    case 'name': return st.get(e.n);
    case '?': return go(go(e.c).v ? e.a : e.b);
    case '!': return bool(!go(e.e).v);
    case 'neg': { const a = go(e.e); return { k: a.k === 'dbl' ? 'dbl' : 'int', v: -code(a) }; }
    case '~': return int(~code(go(e.e)));
    case 'pre': return int(code(go(e.e)) + e.d);
    case 'post': return go(e.e);
    case 'cast': { const a = go(e.e); return e.t === 'char' ? chr(String.fromCharCode(code(a))) : e.t === 'int' ? int(Math.trunc(code(a))) : e.t === 'double' ? { k: 'dbl', v: code(a) } : a; }
    case 'bin': {
      if (e.o === '&&') return go(e.l).v ? bool(go(e.r).v) : bool(false);
      if (e.o === '||') return go(e.l).v ? bool(true) : bool(go(e.r).v);
      const a = go(e.l), b = go(e.r);
      if (e.o === '==' || e.o === '!=') {
        const num = x => x.k === 'int' || x.k === 'dbl', same = a.k === 'null' || b.k === 'null' ? a.k === b.k : num(a) !== num(b) ? code(a) === code(b) : a.v === b.v;
        return bool(e.o === '==' ? same : !same);
      }
      if (e.o === '+' && (a.k === 'str' || b.k === 'str') && !(a.k === 'str' && a.one || b.k === 'str' && b.one)) return str(plain(a) + plain(b));
      if (a.k === 'bool' && /[&|^]/.test(e.o)) return bool(e.o === '&' ? a.v && b.v : e.o === '|' ? a.v || b.v : a.v !== b.v);
      const x = code(a), y = code(b), d = a.k === 'dbl' || b.k === 'dbl';
      if (typeof x !== 'number' || typeof y !== 'number') no();
      switch (e.o) {
        case '<': return bool(x < y); case '>': return bool(x > y); case '<=': return bool(x <= y); case '>=': return bool(x >= y);
        case '+': return { k: d ? 'dbl' : 'int', v: x + y }; case '-': return { k: d ? 'dbl' : 'int', v: x - y }; case '*': return { k: d ? 'dbl' : 'int', v: x * y };
        case '/': if (!d && !y) no(); return d ? { k: 'dbl', v: x / y } : int(Math.trunc(x / y)); case '%': return int(x % y);
        case '&': return int(x & y); case '|': return int(x | y); case '^': return int(x ^ y); case '<<': return int(x << y); case '>>': return int(x >> y); case '>>>': return int(x >>> y);
      }
      return no();
    }
    case 'index': { const h = H(go(e.o)), i = code(go(e.i)); if (h.k !== 'arr' || i < 0 || i >= h.n) no(); return st.wrap(cell(h, i), h.t.replace('[]', '')); }
    case 'field': {
      if (e.o.op === 'name' && /^(Integer|Long)$/.test(e.o.n)) return e.n === 'MAX_VALUE' ? int(e.o.n === 'Long' ? Infinity : INF) : int(e.o.n === 'Long' ? -Infinity : -INF - 1);
      if (e.o.op === 'name' && e.o.n === 'this') return st.get(e.n);
      const h = H(go(e.o));
      if (h.k === 'arr' && e.n === 'length') return int(h.n);
      if (h.k === 'obj' && e.n in h.f) return st.wrap(h.f[e.n]);
      return no();
    }
    case 'call': return call(e, st, go, H);
  }
  return no();
}
function cell(h, i) { if (h.v) return h.v[i]; const z = h.z.find(p => p[0] === i); return z ? z[1] : h.z.length >= 60 ? no() : h.d; }
const plain = x => x.k === 'null' ? 'null' : x.k === 'ref' ? no() : '' + x.v;
const same = (j, v) => v.k === 'ref' ? !!j && j.r === v.v : v.k === 'null' ? j === null : j === v.v || typeof j === 'string' && j === plain(v);

function call(e, st, go, H) {
  if (!e.o) return no();
  if (e.o.op === 'name' && /^(Math|Integer|Character|String|Arrays|Long)$/.test(e.o.n)) {
    const a = e.a.map(go), n = e.n, d = a.some(x => x.k === 'dbl');
    if (e.o.n === 'Math') { const f = { max: Math.max, min: Math.min, abs: Math.abs, sqrt: Math.sqrt, ceil: Math.ceil, pow: Math.pow }[n]; if (!f) no(); return { k: d || /sqrt|ceil|pow/.test(n) ? 'dbl' : 'int', v: f(...a.map(code)) }; }
    if (e.o.n === 'Character') {
      const c = plain(a[0]);
      return n === 'isDigit' ? bool(/^\d$/.test(c)) : n === 'isLetter' ? bool(/^[a-z]$/i.test(c)) : n === 'isLetterOrDigit' ? bool(/^[a-z\d]$/i.test(c)) : n === 'isLowerCase' ? bool(/^[a-z]$/.test(c)) : n === 'toLowerCase' ? chr(c.toLowerCase()) : n === 'getNumericValue' ? int(+c) : no();
    }
    if (e.o.n === 'Integer') return n === 'parseInt' || n === 'valueOf' ? int(+plain(a[0])) : n === 'compare' ? int(Math.sign(code(a[0]) - code(a[1]))) : no();
    if (e.o.n === 'String' && n === 'valueOf') return a[0].k === 'ref' ? no() : str(plain(a[0]));
    return no();
  }
  const o = go(e.o), n = e.n, a = e.a.map(go);
  if (o.k === 'str') {
    const s = o.v;
    switch (n) {
      case 'length': return int(s.length); case 'isEmpty': return bool(!s); case 'charAt': { const i = code(a[0]); return i >= 0 && i < s.length ? chr(s[i]) : no(); }
      case 'substring': return str(s.slice(a[0].v, a[1] ? a[1].v : undefined)); case 'equals': return bool(a[0].k === 'str' && a[0].v === s); case 'startsWith': return bool(s.startsWith(plain(a[0]), a[1] ? a[1].v : 0)); case 'endsWith': return bool(s.endsWith(plain(a[0])));
      case 'indexOf': return int(s.indexOf(plain(a[0]))); case 'contains': return bool(s.includes(plain(a[0]))); case 'toLowerCase': return str(s.toLowerCase());
    }
    return no();
  }
  const h = H(o), V = h.v, w = j => st.wrap(j);
  if (h.k === 'sb') { if (n === 'length') return int(V.length); if (n === 'charAt') return chr(V[code(a[0])] ?? no()); if (n === 'toString') return str(V); if (n === 'isEmpty') return bool(!V); return no(); }
  if (n === 'size' && Array.isArray(V)) return V.length >= 80 ? no() : int(V.length);
  if (n === 'isEmpty' && Array.isArray(V)) return bool(!V.length);
  if (h.k === 'map') {
    if (!a[0]) return no();
    const p = V.find(x => same(x[0], a[0]));
    if (n === 'containsKey') return bool(!!p); if (n === 'get') return p ? w(p[1]) : { k: 'null', v: null }; if (n === 'getOrDefault') return p ? w(p[1]) : a[1];
    return no();
  }
  if (h.k === 'set') return n === 'contains' ? bool(V.some(x => same(x, a[0]))) : n === 'add' ? bool(!V.some(x => same(x, a[0]))) : no();
  if (h.k === 'pair') return n === 'getKey' ? w(V[0]) : n === 'getValue' ? w(V[1]) : no();
  if (h.k === 'heap') return /^(peek|poll|remove)$/.test(n) && !a.length && V.length ? w(V[0]) : no();
  if (h.k === 'list' || h.k === 'deque') {
    if (n === 'get' && a[0]) return V[a[0].v] === undefined ? no() : w(V[a[0].v]);
    if (n === 'contains') return bool(V.some(x => same(x, a[0])));
    if (!V.length) return no();
    const stack = h.t === 'Stack';
    if (/^(peekLast|getLast|pollLast|removeLast)$/.test(n) || stack && /^(peek|pop)$/.test(n)) return w(V[V.length - 1]);
    if (/^(peek|poll|pop|remove|element|peekFirst|pollFirst|getFirst|removeFirst)$/.test(n) && !a.length) return w(V[0]);
  }
  return no();
}

const OP = { '==': '=', '!=': '≠', '<=': '≤', '>=': '≥', '*': '×', '/': '÷', '-': '−', '&&': 'and', '||': 'or', '%': 'mod' };
// The expression as text with values filled in. st.name(value) writes one value.
function show(e, st) {
  const s = x => show(x, st), val = () => { const v = ev(e, st); return st.name(v); };
  const soft = f => { try { return f(); } catch (x) { if (x instanceof Unknown) return null; throw x; } };
  switch (e.op) {
    case 'lit': return st.name({ k: e.k, v: e.v });
    case 'par': return e.e.op === 'bin' || e.e.op === '?' ? '(' + s(e.e) + ')' : s(e.e);
    case 'name': case 'index': case 'field': case 'post': case 'pre':
      if (e.op !== 'post' && e.op !== 'pre' && soft(() => ev(e, st).k) === 'bool') return e.op === 'index' ? src(e.o) + '[' + (soft(() => st.name(ev(e.i, st))) ?? src(e.i)) + ']' : src(e);
      return soft(val) ?? src(e);
    case 'neg': { const t = s(e.e); return /^[-−]/.test(t) ? '−(' + t + ')' : '−' + t; }
    case '!': return e.e.op === 'call' && /^(contains|containsKey|isEmpty)$/.test(e.e.n) ? s(e.e).replace(/ (in|empty)/, ' not $1') : 'not ' + s(e.e);
    case '~': return '~' + s(e.e);
    case 'cast': return s(e.e);
    case '?': return soft(() => s(ev(e.c, st).v ? e.a : e.b)) ?? src(e);
    case 'bin':
      if (e.r.op === 'lit' && e.r.k === 'null') return src(e.l) + (e.o === '==' ? ' null' : ' not null');
      { const r = s(e.r); return s(e.l) + ' ' + (OP[e.o] || e.o) + ' ' + (/^[-+*/%]$/.test(e.o) && /^[-−]/.test(r) ? '(' + r + ')' : r); }
    case 'newarr': return '[' + e.a.map(s).join(', ') + ']';
    case 'call':
      if (e.o && e.o.op === 'name' && e.o.n === 'Math') return e.n + '(' + e.a.map(s).join(', ') + ')';
      if (e.o && /^(contains|containsKey)$/.test(e.n)) return (soft(() => st.name(ev(e.a[0], st))) ?? s(e.a[0])) + ' in ' + src(e.o);
      if (e.o && e.n === 'isEmpty') return src(e.o) + ' empty';
      if (e.o && e.n === 'equals') return s(e.o) + ' = ' + s(e.a[0]);
      return soft(val) ?? (e.o ? src(e.o) + '.' : '') + e.n + '(' + e.a.map(s).join(', ') + ')';
  }
  return no();
}
// The part of a condition that decided it: the first true side of "or", the first false side of "and".
function decisive(e, st) {
  if (e.op === 'par') return decisive(e.e, st);
  if (e.op !== 'bin' || !/^(&&|\|\|)$/.test(e.o)) return e;
  const parts = [], flat = x => { if (x.op === 'bin' && x.o === e.o) { flat(x.l); flat(x.r); } else parts.push(x); }; flat(e);
  const stop = e.o === '||', hit = parts.find(x => { try { return ev(x, st).v === stop; } catch (q) { return false; } });
  return hit ? decisive(hit, st) : parts.length > 3 ? parts[parts.length - 1] : e;
}
// The expression as it is in the code.
function src(e) {
  switch (e.op) {
    case 'lit': return e.k === 'char' ? "'" + e.v + "'" : e.k === 'str' ? '"' + e.v + '"' : '' + e.v;
    case 'par': return '(' + src(e.e) + ')'; case 'name': return e.n; case 'index': return src(e.o) + '[' + src(e.i) + ']'; case 'field': return src(e.o) + '.' + e.n;
    case 'post': return src(e.e); case 'pre': return src(e.e); case 'neg': return '-' + src(e.e); case '!': return '!' + src(e.e); case '~': return '~' + src(e.e); case 'cast': return src(e.e);
    case '?': return src(e.c) + ' ? ' + src(e.a) + ' : ' + src(e.b); case 'bin': return src(e.l) + ' ' + e.o + ' ' + src(e.r);
    case 'call': return (e.o ? src(e.o) + '.' : '') + e.n + '(' + e.a.map(src).join(', ') + ')'; case 'newarr': return '{' + e.a.map(src).join(', ') + '}'; case 'new': return 'new ' + e.n;
  }
  return '?';
}
// Calls f for every part of the expression.
function walk(e, f) { if (!e || typeof e !== 'object' || !e.op) return; f(e); ['e', 'c', 'l', 'r', 'o', 'i', 'b'].forEach(k => walk(e[k], f)); Array.isArray(e.a) ? e.a.forEach(x => walk(x, f)) : walk(e.a, f); }
module.exports = { parse, ev, show, decisive, src, walk, Unknown, INF };
