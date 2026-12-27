// Reads the full questions in this folder. One file per pattern, loaded by problem.js and by tools/questions.js.
//   ### 26                      problem number
//   plain lines                 the question, one paragraph per line
//   - line                      a rule or detail
//   GET: / RET:                 what the method is given / what it must return
//   WHY:                        why the answer of the main example is right (that example is in ../problems)
//   EX: input => output :: why  a second example. tools/questions.js runs the solution on it and compares
//   RUN: Java                   how to run EX when the input cannot be read as "name = value"
//   MAX:                        the limits
// ~name~ is shown as code, **words** in bold.
// questionHtml(q, input, output, md, esc) makes the page part. md turns `code` and **bold** into HTML.
(function (root) {
  root.questionHtml = function (q, input, output, md, esc) {
    var say = function (s) { return md(s.replace(/~([^~]+)~/g, '`$1`')); }, p = function (t) { return '<p>' + say(t) + '</p>'; };
    var fact = function (h, t) { return '<div><dt>' + h + '</dt><dd>' + say(t) + '</dd></div>'; };
    var ex = function (n, i, o, why) { return '<div class="ex"><h3>Example ' + n + '</h3><dl><dt>Input</dt><dd>' + esc(i) + '</dd><dt>Output</dt><dd>' + esc(o) + '</dd></dl>' + p(why) + '</div>'; };
    return '<div class="ask"><div>' + q.text.map(p).join('') + (q.rules.length ? '<h3>Good to know</h3><ul>' + q.rules.map(function (t) { return '<li>' + say(t) + '</li>'; }).join('') + '</ul>' : '') + '</div><dl class="facts">' + fact('You get', q.get) + fact('You return', q.ret) + fact('Limits', q.max) + '</dl></div><div class="exs">' + ex(1, input, output, q.why) + ex(2, q.ex.in, q.ex.out, q.ex.why) + '</div>';
  };
  var ALL = root.QUESTIONS = {};
  root.questions = function (text) {
    var q = null;
    text.split('\n').forEach(function (l) {
      var h = /^### (.+)$/.exec(l), f = /^(GET|RET|WHY|EX|RUN|MAX): (.+)$/.exec(l);
      if (h) { if (ALL[h[1]]) throw new Error(h[1] + ' appears twice'); q = ALL[h[1]] = { text: [], rules: [] }; }
      else if (!l.trim()) return;
      else if (f && f[1] === 'EX') { var a = f[2].split(' :: '), b = a[0].split(' => '); q.ex = { in: b[0], out: b[1], why: a[1] }; }
      else if (f) q[f[1].toLowerCase()] = f[2];
      else if (/^- /.test(l)) q.rules.push(l.slice(2));
      else q.text.push(l);
    });
  };
})(typeof window !== 'undefined' ? window : globalThis);
