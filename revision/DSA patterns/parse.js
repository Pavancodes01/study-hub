// Reads the plain-text problem format used in problems/*.js. Shared by index.html and tools/check.js.
//
//   ### 977 | Squares of a Sorted Array | E | squares-of-a-sorted-array     new problem (number, title, E/M/H, LeetCode slug or URL)
//   ### 26 | hub                                                            code, dry run and idea come from ../Problems list/solutions
//   Q: question     IN: / OUT: example     USE: pattern     WHY: how you can tell     HOW: then "- step" lines
//   AKA: other names in the source lists     COST: time | space     TEST: Java block for problems IN cannot describe
//   CODE: Java. Two kinds of marker lines are removed before the code is shown:
//     //~ a | b | c        one dry-run row, recorded by tools/check.js into dry-runs.js (columns are named by DRY:)
//     //~? test ? a | b    the same, but only when the test is true
//     //@ Title :: text    a part of a long solution, up to the next //@ or //@end
//   PART: Title :: text :: first line ~~ last line     the same for hub code, which has no markers
(function (root) {
  var SECTIONS = [];
  function section(id, title, info, text) {
    var list = [], p = null, mode = null;
    text.split('\n').forEach(function (line) {
      var h = /^### (.+)$/.exec(line), f = /^(Q|IN|OUT|USE|WHY|HOW|AKA|COST|TEST|CODE|DRY|PART): ?(.*)$/.exec(line);
      if (h) {
        var c = h[1].split(/ \|(?: |$)/);
        p = { id: c[0].trim(), how: [], raw: [], parts: [] };
        if (c[1].trim() === 'hub') p.hub = true; else { p.title = c[1].trim(); p.diff = c[2].trim(); p.link = (c[3] || '').trim(); }
        list.push(p); mode = null; return;
      }
      if (!p) return;
      if (f) {
        mode = f[1];
        if (mode === 'DRY') p.cols = f[2].split(' | ');
        else if (mode === 'COST') { var t = f[2].split(' | '); p.time = t[0]; p.space = t[1]; }
        else if (mode === 'PART') { var a = f[2].split(' :: '); p.parts.push({ title: a[0], text: a[1], range: a[2] && a[2].split(' ~~ ') }); }
        else if (mode !== 'CODE' && mode !== 'HOW') p[mode.toLowerCase()] = f[2];
        return;
      }
      if (mode === 'CODE') p.raw.push(line);
      else if (mode === 'HOW' && /^- /.test(line)) p.how.push(line.slice(2));
    });
    list.forEach(function (x) {
      if (x.hub) return;
      var clean = [], part = null;
      x.raw.forEach(function (l) {
        var s = l.trim();
        if (/^\/\/~/.test(s)) return;
        if (/^\/\/@end/.test(s)) { part = null; return; }
        if (/^\/\/@/.test(s)) { var a = s.slice(3).split(' :: '); part = { title: a[0].trim(), text: a[1], lines: [] }; x.parts.push(part); return; }
        clean.push(l); if (part) part.lines.push(l);
      });
      x.code = clean.join('\n').trim();
      x.parts.forEach(function (q) { q.code = dedent(q.lines); });
    });
    SECTIONS.push({ id: id, title: title, intro: info.intro, clues: info.clues, problems: list });
  }
  function dedent(lines) {
    var min = 99;
    lines.forEach(function (l) { if (l.trim()) min = Math.min(min, /^ */.exec(l)[0].length); });
    return lines.map(function (l) { return l.slice(min); }).join('\n').trim();
  }
  // Cut the lines from the one containing range[0] to the next one containing range[1].
  function cut(code, range) {
    var lines = code.split('\n'), a = lines.findIndex(function (l) { return l.indexOf(range[0]) >= 0; });
    var b = lines.findIndex(function (l, i) { return i >= a && l.indexOf(range[1] || range[0]) >= 0; });
    return a < 0 || b < 0 ? null : dedent(lines.slice(a, b + 1));
  }
  root.section = section; root.SECTIONS = SECTIONS; root.cutCode = cut;
})(typeof window !== 'undefined' ? window : globalThis);
