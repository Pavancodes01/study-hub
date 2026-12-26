// What the solution text tells us before it runs: methods, comments, and which variable is an index into which array.
const E = require('./expr.js');

// Splits a line into code and trailing comment, ignoring // inside strings.
function split(line) {
  let q = null;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (q) { if (c === '\\') i++; else if (c === q) q = null; }
    else if (c === '"' || c === "'") q = c;
    else if (c === '/' && line[i + 1] === '/') return [line.slice(0, i).trimEnd(), line.slice(i + 2).trim()];
  }
  return [line.trimEnd(), ''];
}
// The text inside the parentheses that open at position i, and where they close.
function inside(s, i) {
  let d = 0, q = null;
  for (let k = i; k < s.length; k++) {
    const c = s[k];
    if (q) { if (c === '\\') k++; else if (c === q) q = null; continue; }
    if (c === '"' || c === "'") q = c; else if (c === '(') d++; else if (c === ')' && !--d) return [s.slice(i + 1, k), k + 1];
  }
  return [s.slice(i + 1), s.length];
}
function analyse(code) {
  const raw = code.split('\n'); let block = false;
  const lines = raw.map(l => {
    if (block || /^\s*\/\*/.test(l)) { block = !/\*\//.test(l); return ['', '']; }
    return split(l);
  });
  const text = lines.map(l => l[0]), notes = lines.map(l => l[1]);
  // methods
  const methods = [];
  text.forEach((l, i) => {
    const m = /^\s*(?:(?:public|private|protected|static|final)\s+)*(?:[\w<>\[\], .?]+\s+)?(\w+)\s*\(([^()]*)\)\s*(?:throws \w+\s*)?\{/.exec(l);
    if (!m || /^\s*(if|for|while|else|return|new|switch|catch|do|try|synchronized)\b/.test(l) || /=|\bnew\b/.test(l.slice(0, l.indexOf('(')))) return;
    let d = 0, end = i;
    for (let k = i; k < text.length; k++) { for (const c of text[k].replace(/'(\\.|[^'])'|"(\\.|[^"])*"/g, '')) { if (c === '{') d++; if (c === '}') d--; } end = k; if (d <= 0) break; }
    methods.push({ name: m[1], start: i, end, params: m[2].split(/,(?![^<]*>)/).map(p => p.trim().split(/\s+/).pop()).filter(Boolean), paramTypes: m[2].split(/,(?![^<]*>)/).map(p => p.trim().replace(/\s+\w+$/, '')) });
  });
  const methodAt = i => methods.filter(m => i >= m.start && i <= m.end).sort((a, b) => (a.end - a.start) - (b.end - b.start))[0];
  // index use: nums[i], s.charAt(i - 1), list.get(j), s.substring(a, b), grid[r][c]
  methods.forEach(m => {
    m.rows = {}; m.grids = {}; const seen = {};
    const add = (x, e) => {
      let off = 0, v = e;
      if (e.op === 'bin' && /^[-+]$/.test(e.o) && e.l.op === 'name' && e.r.op === 'lit') { v = e.l; off = e.o === '+' ? e.r.v : -e.r.v; }
      if (e.op === 'post' || e.op === 'pre') v = e.e;
      if (v.op !== 'name') return null;
      const o = seen[x + '|' + v.n] = seen[x + '|' + v.n] || {}; o[off] = (o[off] || 0) + 1;
      return v.n;
    };
    const base = e => e.op === 'name' ? e.n : e.op === 'field' && e.o.op === 'name' && e.o.n === 'this' ? e.n : null;
    for (let i = m.start; i <= m.end; i++) eachExpr(text[i], e => {
      if (e.op === 'index' && e.o.op === 'index' && base(e.o.o)) {
        const x = base(e.o.o), r = add(x + '#r', e.o.i), c = add(x + '#c', e.i);
        if (r && c) { const g = m.grids[x] = m.grids[x] || []; if (!g.some(p => p[0] === r && p[1] === c)) g.push([r, c]); }
        else if (r) (m.rows[x] = m.rows[x] || {})[r] = 0;
      }
      else if (e.op === 'index' && base(e.o)) { const v = add(base(e.o), e.i); if (v) (m.rows[base(e.o)] = m.rows[base(e.o)] || {})[v] = 0; }
      else if (e.op === 'call' && e.o && base(e.o) && /^(charAt|get|substring|set)$/.test(e.n)) e.a.slice(0, e.n === 'set' ? 1 : 2).forEach(a => { const v = add(base(e.o), a); if (v) (m.rows[base(e.o)] = m.rows[base(e.o)] || {})[v] = 0; });
    });
    // i is used as s.charAt(i - 1) only: stand the pointer on i - 1
    const offset = k => { const o = seen[k] || { 0: 1 }; return o[0] ? 0 : +Object.keys(o).sort((a, b) => o[b] - o[a])[0]; };
    Object.keys(m.rows).forEach(x => Object.keys(m.rows[x]).forEach(v => { m.rows[x][v] = offset(x + '|' + v); }));
    Object.keys(m.grids).forEach(x => { m.grids[x] = m.grids[x].map(([r, c]) => [r, c, offset(x + '#r|' + r), offset(x + '#c|' + c)]); });
    // lo and hi around a mid that is an index
    const body = text.slice(m.start, m.end + 1).join('\n');
    Object.keys(m.rows).forEach(x => {
      if (!Object.keys(m.rows[x]).some(v => /^(m|mid|middle)$/.test(v))) return;
      ['l', 'r', 'lo', 'hi', 'low', 'high', 'left', 'right', 'start', 'end'].forEach(v => { if (!(v in m.rows[x]) && new RegExp('\\b' + v + '\\s*=[^=]').test(body)) m.rows[x][v] = 0; });
    });
  });
  return { raw, text, notes, methods, methodAt };
}
// Finds the expressions of a line without a full statement parser: tries to parse at every place where one can start.
function eachExpr(line, f) {
  const seen = new Set();
  for (const m of line.matchAll(/(^|[^\w.$])(?=[A-Za-z_$][\w$]*\s*[.\[])/g)) {
    const at = m.index + m[0].length;
    try { const e = E.parse(line.slice(at)); E.walk(e, x => { const k = E.src(x); if (seen.has(k)) return; seen.add(k); f(x); }); } catch (x) { if (!(x instanceof E.Unknown)) throw x; }
  }
}
module.exports = { analyse, inside, eachExpr, split };
