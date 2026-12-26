// WhiteboardScene: a real whiteboard with one panel per part of the interview. The panel of the current step comes forward and its
// sketch gets drawn; later parts stay faint. Panels take their place and size from the nodes of the diagram (x, y = centre, w, h).
(function(){
  var U = 72;
  window.WhiteboardScene = function(el, flow){
    var dg = flow.diagram, steps = flow.steps, W = dg.w / U, H = dg.h / U, cur = 0;
    var P = dg.nodes.map(function(n){ return { n: n, x: (n.x - dg.w / 2) / U, y: (dg.h / 2 - n.y) / U, w: n.w / U, h: n.h / U }; });
    var by = {}; P.forEach(function(p){ by[p.n.id] = p; });
    var first = {}; steps.forEach(function(s, i){ (s.on || []).forEach(function(id){ if (first[id] === undefined) first[id] = i; }); });
    // small boxes joined by lines: the sketch inside a drawing panel, as [x, y, w, h, material] and links between them
    var SKETCH = {
      dia: { box: [[-1.35, .55, .8, .5, 'tray'], [0, .55, .8, .5, 'map'], [1.35, .55, .8, .5, 'ball3'], [0, -.45, .8, .5, 'hot'], [1.35, -.45, .8, .5, 'ball4']], link: [[0, 1], [1, 2], [1, 3], [3, 4]] },
      deep: { box: [[-.5, -.27, .42, .28, 'ball4'], [.5, -.27, .42, .28, 'map']], link: [[0, 1]] }
    };
    function show(to, from, anim){
      cur = to; var L = [], on = steps[to].on || [], edge = function(k, a, b, m, th, delay, dash, head){ L.push({ k: k, t: 'edge', a: a, b: b, q: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], m: m, th: th, dash: dash, head: head, delay: delay, dur: .4 }); };
      L.push({ k: 'frame', t: 'block', x: 0, y: 0, z: -.32, w: W + .7, h: H + .7, d: .22, r: .2, m: 'tray' }, { k: 'board', t: 'block', x: 0, y: 0, z: -.2, w: W + .3, h: H + .3, d: .16, r: .12, m: 'box' });
      P.forEach(function(p){
        var id = p.n.id, act = on.indexOf(id) >= 0, seen = first[id] <= to, z = act ? .5 : 0, sk = SKETCH[id], top = sk ? p.h / 2 - .42 : .17, ink = act ? 'num' : seen ? 'white' : 'num', delay = act && anim ? .1 : 0;
        L.push({ k: 'p' + id, t: 'block', x: p.x, y: p.y, z: z, w: p.w, h: p.h, d: .26, r: .14, m: act ? 'hot' : seen ? 'tray' : 'no', flip: 0, delay: delay, dur: .55, lk: id + act + seen,
          lines: [[p.n.label, 0, top, .34, ink, 'm'], [p.n.sub || '', 0, top - .36, .23, ink, 'm', 500]] });
        if (sk && seen) {
          var at = function(b){ return [p.x + b[0], p.y + b[1] - (id === 'dia' ? .35 : .12), z + .24]; };
          sk.box.forEach(function(b, i){ var q = at(b); L.push({ k: id + 'b' + i, t: 'block', x: q[0], y: q[1], z: q[2], w: b[2], h: b[3], d: .2, r: .08, m: b[4], delay: delay ? .45 + i * .16 : 0, dur: .4 }); });
          sk.link.forEach(function(l, i){ var A = sk.box[l[0]], B = sk.box[l[1]], a = at(A), b = at(B), flat = Math.abs(a[1] - b[1]) < .1, s = Math.sign(b[0] - a[0]);
            edge(id + 'l' + i, flat ? [a[0] + s * A[2] / 2, a[1], a[2]] : [a[0], a[1] - A[3] / 2, a[2]], flat ? [b[0] - s * B[2] / 2, b[1], b[2]] : [b[0], b[1] + B[3] / 2, b[2]], act ? 'num' : 'white', .035, delay ? .7 + i * .16 : 0); });
        }
      });
      // how one part leads to the next
      dg.edges.forEach(function(e, i){
        var a = by[e[0]], b = by[e[1]]; if (first[e[0]] > to || first[e[1]] > to) return;
        var side = Math.abs(a.x - b.x) > (a.w + b.w) / 2, s = Math.sign(b.x - a.x), y = side ? Math.max(b.y - b.h / 2 + .3, Math.min(b.y + b.h / 2 - .3, a.y)) : 0, y2 = side ? Math.max(a.y - a.h / 2 + .3, Math.min(a.y + a.h / 2 - .3, b.y)) : 0;
        edge('e' + i, side ? [a.x + s * a.w / 2, y2, 0] : [a.x, a.y - a.h / 2, 0], side ? [b.x - s * b.w / 2, y, 0] : [b.x, b.y + b.h / 2, 0], 'map', .05, anim ? .3 : 0, e[2] && e[2].dash, e[2] && e[2].arrow === false ? undefined : 'cone');
      });
      var now = by[on[0]]; if (now) L.push({ k: 'me', t: 'guy', m: 'ball2', x: now.x + now.w / 2 - .3, y: now.y + now.h / 2 - .02, z: now ? .55 : 0, sc: 1.15, dur: .7 });
      stage.frame({ yaw: .14, pitch: .1, box: [-W / 2 - .35, W / 2 + .35, -H / 2 - .35, H / 2 + .55, -.4, .8], wall: true, back: -.6, max: 96 }, [12, 10, 14, 10]);
      stage.set(L, anim);
    }
    var stage = window.Stage(el, { resize: function(){ show(cur, cur, false); }, theme: function(){} });
    return { show: show, cls: 'whiteboard', stage: stage };
  };
})();
