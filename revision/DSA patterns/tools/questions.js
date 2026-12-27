// node tools/questions.js [section]
// Checks the full questions: every problem has one, no part is missing, and the solution really returns the second example's output.
const fs = require('fs'), path = require('path'), os = require('os'), vm = require('vm'), { execFileSync } = require('child_process');
const here = path.join(__dirname, '..'), hubDir = path.join(here, '../Problems list/solutions'), run = f => vm.runInThisContext(fs.readFileSync(f, 'utf8'), f);
require('../parse.js'); require('../questions/read.js');
global.SOL = {}; global.addSolutions = (id, d) => Object.assign(SOL, d.problems);
fs.readdirSync(hubDir).forEach(f => run(path.join(hubDir, f))); fs.readdirSync(path.join(here, 'problems')).forEach(f => run(path.join(here, 'problems', f)));
SECTIONS.push({ id: 'more', problems: Object.keys(SOL).filter(k => !SECTIONS.some(s => s.problems.some(p => p.id === k))).map(id => ({ id, hub: true })) }); // only in dsa-solutions.html
const only = process.argv[2], secs = SECTIONS.filter(s => !only || s.id === only), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'dsaq-')), pkg = id => 'q_' + id.replace(/\W/g, '_');
let bad = 0; const fail = m => { bad++; console.log('FAIL ' + m); };
fs.mkdirSync(tmp + '/h'); fs.readdirSync(__dirname + '/h').forEach(f => fs.copyFileSync(__dirname + '/h/' + f, tmp + '/h/' + f));
const todo = [], known = new Set();
secs.forEach(s => {
  const file = path.join(here, 'questions', s.id + '.js'); if (!fs.existsSync(file)) return fail(s.id + ' has no file');
  const before = new Set(Object.keys(QUESTIONS)); run(file); const mine = Object.keys(QUESTIONS).filter(k => !before.has(k)), ids = s.problems.map(p => p.id);
  mine.filter(k => !ids.includes(k)).forEach(k => fail(k + ' is not in ' + s.id));
  s.problems.forEach(p => {
    const q = QUESTIONS[p.id]; if (!q || !mine.includes(p.id)) return fail(p.id + ' has no question');
    ['get', 'ret', 'why', 'max'].forEach(k => { if (!q[k]) fail(p.id + ' has no ' + k.toUpperCase()); });
    if (!q.text.length || !q.ex || !q.ex.out || !q.ex.why) return fail(p.id + ' has no text or no complete EX');
    const code = p.hub ? SOL[p.id].code : p.code, extra = (p.hub && (SOL[p.id].test || {}).prelude) || '', imports = [...code.matchAll(/^import .*;$/gm)].map(m => m[0]).join('\n'), dir = tmp + '/' + pkg(p.id); fs.mkdirSync(dir);
    const body = q.run || 'return h.T.call(new Solution(), ' + JSON.stringify(q.ex.in) + ');';
    fs.writeFileSync(dir + '/Main.java', `package ${pkg(p.id)};\nimport java.util.*;\nimport h.*;\n${imports}\n${code.replace(/^import .*;$/gm, '').replace(/^public class/gm, 'class')}\n${extra}\nclass Main { static Object run() throws Exception { ${body} } }\n`);
    todo.push([p.id, q]);
  });
});
const files = [...fs.readdirSync(tmp + '/h').map(f => 'h/' + f), ...todo.map(t => pkg(t[0]) + '/Main.java')];
try { execFileSync('javac', ['-encoding', 'UTF-8', '-Xmaxerrs', '60', '-d', 'out', ...files], { cwd: tmp, stdio: 'pipe' }); }
catch (e) { console.log(e.stderr.toString().split('\n').filter(l => !/^Note/.test(l)).join('\n')); process.exit(1); }
const norm = s => s.replace(/→/g, ',').replace(/["'\s[\]]/g, ''), byId = {};
execFileSync('java', ['-cp', 'out', 'h.T', ...todo.map(t => pkg(t[0]))], { cwd: tmp, maxBuffer: 1 << 28 }).toString().split('\n').filter(l => l.startsWith('{"id"')).forEach(l => { const r = JSON.parse(l); byId[r.id] = r; });
todo.forEach(([id, q]) => { const r = byId[pkg(id)]; if (!r) return fail(id + ' did not run'); if (r.err) return fail(id + ': ' + r.err); if (norm(r.out) !== norm(q.ex.out)) fail(id + '  ' + q.ex.in + '\n   got ' + r.out + '\n  want ' + q.ex.out); });
fs.rmSync(tmp, { recursive: true });
console.log(`${todo.length} questions, ${bad} failures`); process.exit(bad ? 1 : 0);
