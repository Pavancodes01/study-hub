// Two small scenes for the home, plan and goal pages.
// HubScene(el, [{ id, name, url }]): one toy island per course. A ball hops from island to island; every island is a link.
// Towers(el, [{ name, part, colour }]): one glass tower per subject, filled up to what is done.
(function () {
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const MAKE = {
    dsa(k, g) { [[-.58, .62, 'box'], [0, .98, 'hot'], [.58, 1.36, 'box']].forEach(([x, h, m]) => { k.mesh(k.round(.52, h, .52, .12), m, g).position.set(x, h / 2, 0); }); },
    java(k, g) {
      const T = k.T, P = l => l.map(([x, y]) => new T.Vector2(x, y));
      k.mesh(new T.LatheGeometry(P([[0, 0], [.78, 0], [.86, .06], [.84, .11], [0, .09]]), 40), 'java', g);
      k.mesh(new T.LatheGeometry(P([[0, .1], [.34, .1], [.44, .16], [.56, .5], [.6, .98], [.57, 1], [.53, .96], [.5, .86], [0, .86]]), 40), 'box', g); k.mesh(new T.CylinderGeometry(.51, .5, .02, 36), 'mapb', g).position.y = .88;
      const h = k.mesh(new T.TorusGeometry(.22, .065, 12, 28), 'box', g); h.position.set(.66, .6, 0);
      [-.16, .14].forEach((x, i) => { const c = new T.CatmullRomCurve3([0, 1, 2, 3].map(j => new T.Vector3(x + (j % 2 ? .08 : -.08), 1.1 + j * .15 + i * .08, 0))); k.mesh(new T.TubeGeometry(c, 20, .035, 8), 'box', g); });
    },
    sql(k, g) { const T = k.T; [0, 1, 2].forEach(i => { k.mesh(new T.CylinderGeometry(.66, .66, .34, 40), i === 2 ? 'hot' : 'box', g).position.y = .2 + i * .44; k.mesh(new T.CylinderGeometry(.6, .6, .12, 40), 'sql', g).position.y = .41 + i * .44; }); },
    hld(k, g) {
      const T = k.T; [-.5, .5].forEach(x => { k.mesh(k.round(.62, .86, .56, .1), 'box', g).position.set(x, .43, 0); [0, 1, 2].forEach(i => { k.mesh(k.round(.42, .1, .06, .03), i === 1 ? 'hot' : 'hld', g).position.set(x, .2 + i * .22, .29); }); });
      [[-.36, 1.25, .25], [0, 1.4, .34], [.38, 1.27, .26]].forEach(([x, y, r]) => { k.mesh(new T.SphereGeometry(r, 28, 20), 'box', g).position.set(x, y, 0); }); k.mesh(k.round(1.2, .24, .4, .12), 'box', g).position.set(0, 1.13, 0);
    },
    lld(k, g) { const card = (x, y, h, m) => { k.mesh(k.round(.74, h, .22, .08), 'box', g).position.set(x, y, 0); k.mesh(k.round(.76, .24, .26, .07), m, g).position.set(x, y + h / 2 - .1, 0); [0, 1].forEach(i => { k.mesh(k.round(.44, .06, .04, .02), 'no', g).position.set(x - .04, y + h / 2 - .36 - i * .15, .12); }); }; card(-.48, .4, .74, 'lld'); card(.48, .4, .74, 'lld'); card(0, 1.28, .66, 'hot'); [-1, 1].forEach(s => { const T = k.T, m = k.mesh(new T.CylinderGeometry(.03, .03, .42, 8), 'tray', g); m.position.set(s * .34, .92, -.02); m.rotation.z = s * .5; }); },
    rev(k, g) { [[1.5, .3, 'map', .1], [1.36, .26, 'box', -.12], [1.42, .32, 'hot', .06], [1.16, .22, 'lld', -.2]].reduce((y, [w, h, m, r]) => { const b = k.mesh(k.round(w, h, 1, .07), m, g); b.position.y = y + h / 2; b.rotation.y = r; if (m !== 'box') { const p = k.mesh(k.round(w - .1, h - .1, .98, .03), 'box', g); p.position.set(.06, y + h / 2, .035); p.rotation.y = r; } return y + h + .01; }, 0); }
  };
  window.HubScene = function (el, list) {
    let cols = 6, at = 0, hot = -1; const links = list.map((c, i) => { const a = document.createElement('a'); a.href = c.url; a.className = 'isle'; a.innerHTML = '<span></span>'; a.setAttribute('aria-label', c.name); a.onmouseenter = a.onfocus = () => { hot = i; go(i); }; a.onmouseleave = a.onblur = () => { hot = -1; }; return a; });
    const X = i => (i % cols - (cols - 1) / 2) * 2.75, row = i => Math.floor(i / cols), rows = () => Math.ceil(list.length / cols), Y = i => (rows() - 1 - row(i)) * 3.15, Z = i => cols === 6 ? (i % 2 ? -.35 : .35) : 0;
    const pieces = () => list.flatMap((c, i) => { const up = i === at ? .22 : 0; return [{ k: 'p' + i, t: 'block', x: X(i), y: Y(i) + .25 + up, z: Z(i), w: 2.3, h: .5, d: 1.9, r: .16, m: c.id, lk: c.name, lines: [[c.name, 0, 0, .33, 'on4', 'm']], flip: 0, dur: .45, delay: 0 }, { k: 'o' + i, t: 'obj', sig: c.id, build: k => { const g = new k.T.Group(); MAKE[c.id](k, g); return g; }, x: X(i) - (i === at ? .22 : 0), y: Y(i) + .5 + up, z: Z(i) - .12, dur: .45, sc: 1 }]; }).concat({ k: 'guy', t: 'guy', m: 'ball', x: X(at) + .84, y: Y(at) + .73, z: Z(at) + .55, sc: .85, dur: .7, delay: .05 });
    const frame = () => { cols = el.clientWidth < 760 ? el.clientWidth < 300 ? 2 : 3 : 6; stage.frame({ yaw: 0, pitch: .3, box: [-(cols * 2.75) / 2 + .15, (cols * 2.75) / 2 - .15, 0, (rows() - 1) * 3.15 + 2.55, -1.2, 1.2], wall: rows() > 1, back: rows() > 1 ? -1.3 : undefined, max: 84 }, [6, 6, 10, 6]); };
    function go(i) { if (i === at) return; at = i; stage.set(pieces(), true); }
    const stage = window.Stage(el, { resize: () => { frame(); stage.set(pieces(), false); }, theme: () => { }, after(project) { links.forEach((a, i) => { const p = project(X(i) - 1.2, Y(i) + 2.4, Z(i)), q = project(X(i) + 1.2, Y(i) - .05, Z(i) + .95); a.style.cssText = `left:${p[0]}px;top:${p[1]}px;width:${q[0] - p[0]}px;height:${q[1] - p[1]}px`; }); } });
    el.append(...links); frame(); stage.set(pieces(), !calm);
    if (!calm) setInterval(() => { const q = el.getBoundingClientRect(); if (hot < 0 && !document.hidden && q.bottom > 0) go((at + 1) % list.length); }, 2400);
    return stage;
  };

  window.Towers = function (el, read) {
    let was = null; const H = 2.5, gap = 1.75;
    function pieces(l) {
      return l.flatMap((s, i) => { const x = (i - (l.length - 1) / 2) * gap, h = Math.max(.14, H * s.part), n = Math.round(s.part * 100) + '%'; return [{ k: 'b' + i, t: 'block', x, y: .2, z: 0, w: 1.5, h: .4, d: 1.3, r: .12, m: s.colour, lk: s.name, lines: [[s.name, 0, 0, .25, 'on4', 'm']], flip: 0 }, { k: 'f' + i, t: 'block', x, y: .42 + h / 2, z: 0, w: .86, h, d: .74, r: .1, m: s.part >= 1 ? 'hot' : s.colour, flip: 0 }, { k: 'g' + i, t: 'glass', x, y: .42 + H / 2, z: 0, w: 1, h: H, d: .88, r: .14, m: 'glass' }, { k: 'n' + i, t: 'text', x, y: .42 + H + .34, z: .3, w: 1.2, h: .46, s: n, c: 'ink', f: .8 }]; })
        .concat(l.length ? (() => { let m = 0; l.forEach((s, i) => { if (s.part < 1 && (l[m].part >= 1 || s.part < l[m].part)) m = i; }); return [{ k: 'guy', t: 'guy', m: 'ball', x: (m - (l.length - 1) / 2) * gap + .58, y: .4, z: .62, sc: .6 }]; })() : []);
    }
    const draw = anim => { const l = read(), key = JSON.stringify(l); if (anim && key === was) return; was = key; const w = l.length * gap / 2; stage.frame({ yaw: .12, pitch: .24, box: [-w, w, 0, H + 1.05, -.7, .8], max: 92 }, [4, 8, 8, 8]); stage.set(pieces(l), anim); };
    const stage = window.Stage(el, { resize: () => draw(false), theme: () => { } }); draw(false); return { draw, stage };
  };
})();
