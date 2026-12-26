// The list of all pattern problems. The list itself (viz/list.js) is shared with Top 80. Data: catalog.js, written by tools/trace.js.
(function () {
  const groups = CATALOG.sections.map(s => ({ id: s.id, title: s.title, intro: s.intro, clues: s.clues, items: s.problems.map(p => ({ id: p[0], title: p[1], diff: p[2], text: p[3], note: p[4], find: p[4] + ' ' + p[5] })) }));
  const n = groups.reduce((a, g) => a + g.items.length, 0);
  ProblemList({
    groups, prefix: 's/', viz: '../viz/', key: 'dsa-solutions-solved-v1', hideKey: 'dsa-patterns-hide-v1',
    first: ['1', '3', '11', '14', '15', '20', '26', '49', '75', '88', '121', '125', '128', '141', '167', '205', '206', '217', '242', '283', '344', '347', '2239'],
    links: '<a href="../index.html">← Revision shelf</a><span class="sp"></span><a href="../Problems%20list/top-80.html">Top 80</a><a href="../Problems%20list/dsa-templates.html">Code templates</a>',
    title: 'DSA patterns', lead: `${n} problems in ${groups.length} patterns. Each one has its own page, where the Java runs line by line and the blocks show what changes.`,
    filters: [['E', 'Easy'], ['M', 'Medium'], ['H', 'Hard'], ['todo', 'Not solved']],
    url: p => 'problem.html?id=' + encodeURIComponent(p.id), trace: p => 'traces/' + encodeURIComponent(p.id) + '.js',
    route: h => { const m = /^p\/(.+)$/.exec(h); if (m) { location.replace('problem.html?id=' + encodeURIComponent(m[1])); return null; } return h; }
  });
})();
