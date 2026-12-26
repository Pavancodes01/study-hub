// Runs every solution under the Java debugger (h/Tracer.java) and returns the raw steps. Used by trace.js.
const fs = require('fs'), path = require('path'), vm = require('vm'), os = require('os'), { execFile, execFileSync } = require('child_process');
const here = path.join(__dirname, '..'), list = path.join(here, '../Problems list');
const HEAD = 420, TAIL = 40;

function load() {
  require('../parse.js');
  global.SOL = {}; global.addSolutions = (id, d) => Object.assign(SOL, d.problems);
  global.TOP80 = []; global.addGroup = g => TOP80.push(g);
  const run = f => vm.runInThisContext(fs.readFileSync(f, 'utf8'), f);
  fs.readdirSync(list + '/solutions').forEach(f => run(list + '/solutions/' + f));
  fs.readdirSync(here + '/problems').forEach(f => run(here + '/problems/' + f));
  fs.readdirSync(list + '/top80').forEach(f => run(list + '/top80/' + f));
  const jobs = [], byId = {};
  SECTIONS.forEach(s => s.problems.forEach(p => {
    const h = p.hub && SOL[p.id], t = h && h.test;
    const j = { key: p.id, sec: s.id, title: h ? h.title : p.title, code: (h ? h.code : p.code).trim(), out: h ? t.expect : p.out, in: h ? h.dry.input : p.in };
    j.method = (/public (?!class|static class)[\w<>\[\], ]+? (\w+)\(/.exec(j.code) || [])[1];
    if (h) { j.prelude = t.prelude || ''; j.body = t.run || 'return new Solution().' + t.call + ';'; }
    else j.body = p.test || 'return h.T.call(new Solution(), ' + JSON.stringify(p.in) + ', "' + j.method + '");';
    jobs.push(j); byId[p.id] = j;
  }));
  // The Top 80 code runs on the same example as the pattern code.
  TOP80.forEach(g => g.items.forEach(x => {
    const p = byId[x.lc]; if (!p) throw new Error('Top 80 problem ' + x.lc + ' is not in problems/');
    jobs.push(Object.assign({}, p, { key: 'top80/' + x.lc, code: x.code.trim() }));
  }));
  jobs.forEach(j => { j.pkg = 'p_' + j.key.replace(/\W/g, '_'); });
  return jobs;
}

async function record(jobs, tmp) {
  fs.rmSync(tmp, { recursive: true, force: true }); fs.mkdirSync(tmp + '/h', { recursive: true });
  fs.readdirSync(__dirname + '/h').forEach(f => fs.copyFileSync(__dirname + '/h/' + f, tmp + '/h/' + f));
  jobs.forEach(j => {
    // Everything before the solution stays on line 1, so line n of the file is line n - 2 of the code.
    const imports = [...j.code.matchAll(/^import .*;$/gm)].map(m => m[0]).join(' ');
    const first = `package ${j.pkg}; import java.util.*; import java.util.function.*; import java.util.stream.*; import h.*; ${imports}`;
    fs.mkdirSync(tmp + '/' + j.pkg);
    fs.writeFileSync(`${tmp}/${j.pkg}/Main.java`, `${first}\n${j.code.replace(/^import .*;$/gm, '').replace(/^public class /gm, 'class ')}\n${j.prelude || ''}\nclass Main {\n static ListNode L(int... v) { return h.T.list(v); }\n static TreeNode T(Integer... v) { return h.T.tree((Object[]) v); }\n static TreeNode find(TreeNode r, int v) { return h.T.find(r, v); }\n static String show(TreeNode r) { return h.T.treeStr(r); }\n static Object run() throws Exception { ${j.body} }\n}\n`);
  });
  const files = fs.readdirSync(tmp + '/h').map(f => 'h/' + f).concat(jobs.map(j => j.pkg + '/Main.java'));
  try { execFileSync('javac', ['-g', '-encoding', 'UTF-8', '-Xmaxerrs', '60', '-d', 'out', ...files], { cwd: tmp, stdio: 'pipe' }); }
  catch (e) { console.log(e.stderr.toString().split('\n').filter(l => !/^Note/.test(l)).join('\n')); process.exit(1); }
  // One Java process per part, a few at a time.
  const raw = {}, n = Math.min(jobs.length, Math.max(1, Math.min(6, os.cpus().length - 2)));
  await Promise.all(Array.from({ length: n }, (_, k) => new Promise((ok, no) => {
    const part = jobs.filter((_, i) => i % n === k).map(j => j.pkg);
    execFile('java', ['-cp', 'out', 'h.Tracer', tmp + '/out', HEAD, TAIL, ...part], { cwd: tmp, maxBuffer: 1 << 30, timeout: 240000 }, (e, out, err) => {
      out.split('\n').filter(l => l.startsWith('{"id"')).forEach(l => { const r = JSON.parse(l); raw[r.id] = r; });
      if (e) no(new Error('Tracer stopped after ' + part.filter(p => raw[p]).pop() + '\n' + String(err).slice(0, 2000))); else ok();
    });
  })));
  return raw;
}
module.exports = { load, record };
