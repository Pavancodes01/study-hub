// The toy-block 3D stage: lights, soft reflections, rounded blocks, number labels, the ball figures, and a small animation
// engine. A scene describes each step as a list of pieces; the stage moves every piece from where it was to where it belongs.
//
// piece: { k: key, t: type, x, y, z, ... }
//   block  { w, h, d, r, m: material, s: text, c: text colour, f: text size, sc: scale, tilt, src: [x, y, z] it comes from, hop: true = jump there, number = come this far forward on the way }
//   text   { w, h, s, c, f }
//   guy    { m, s: name, sc }            a ball figure, stands on x, y, z
//   edge   { a: [x, y, z], b, q: control point, m, th: thickness, arrow, s: label }
//   obj    { build(kit) -> THREE.Group, sig }      anything else; rebuilt when sig changes
//   block and text can carry { lines: [[text, x, y, size, colour, 'l' | 'm' | 'r', font]], lk } instead of s: several lines on one face
//   edge heads: head / tail = 'cone' | 'tri' | 'dia' | 'dia0', dash: true
//   queen  { m, sc }     glass { w, h, d, m }     tile { w, h, d, m }  (a block without animation of its colour)
// Every piece can have delay and dur in seconds. set(list, anim, fun, leave): leave[key] = { to: [x, y, z], shrink, tilt, delay, dur }
// says where a piece goes that is not in the list any more; without it the piece shrinks where it stands.
// opt.orbit: turn it all the way round, tip it up and down with the mouse, zoom with the wheel or two fingers.
(function () {
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const smooth = x => { x = clamp(x); return x < .5 ? 2 * x * x : 1 - 2 * (1 - x) * (1 - x); };
  const back = x => x <= 0 ? 0 : x >= 1 ? 1 : 1 + 2.4 * (x - 1) ** 3 + 1.4 * (x - 1) ** 2;
  const bump = x => x <= 0 || x >= 1 ? 0 : Math.sin(Math.PI * x);

  window.Stage = function (el, opt) {
    const V = (x, y, z) => new THREE.Vector3(x, y, z);
    const R = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    R.setPixelRatio(Math.min(devicePixelRatio, 2)); R.outputEncoding = THREE.sRGBEncoding; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
    el.append(R.domElement);
    const S = new THREE.Scene(), C = new THREE.OrthographicCamera(-1, 1, 1, -1, .1, 120), G = new THREE.Group(); S.add(G);
    S.add(new THREE.HemisphereLight(0xffffff, 0x7f98bd, .2));
    const sun = new THREE.DirectionalLight(0xfff6e8, .62); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 5; sun.shadow.normalBias = .03; S.add(sun, sun.target);
    const fill = new THREE.DirectionalLight(0xffffff, .13); fill.position.set(1, 2, 12); S.add(fill);
    const probe = document.createElement('i'); probe.hidden = true; document.body.append(probe);
    const css = n => { probe.style.color = `var(--${n})`; return getComputedStyle(probe).color; }, lin = n => new THREE.Color(css(n)).convertSRGBToLinear();

    // a little photo studio, rendered once into soft reflections
    const studio = (() => {
      const E = new THREE.Scene(), add = (w, h, d, x, y, z, c) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ color: new THREE.Color(c, c, c), side: THREE.DoubleSide })); m.position.set(x, y, z); E.add(m); };
      add(40, 40, 40, 0, 0, 0, .62); add(16, .2, 10, -2, 17, 4, 5); add(.2, 12, 9, -17, 5, 6, 3.2); add(9, 7, .2, 7, 7, 18, 2.2); add(40, .2, 40, 0, -18, 0, .35);
      const P = new THREE.PMREMGenerator(R), t = P.fromScene(E, .04).texture; P.dispose(); return t;
    })();
    const M = {}, GLASS = { glass: .3, water: .55 };
    const mat = n => M[n] || (M[n] = new THREE.MeshPhysicalMaterial({
      color: lin(n), roughness: /board|mapb/.test(n) ? .75 : /ball/.test(n) ? .18 : .42, metalness: 0, clearcoat: /board|mapb/.test(n) ? 0 : /ball/.test(n) ? 1 : .55, clearcoatRoughness: .22, envMap: studio, envMapIntensity: .42,
      ...(GLASS[n] ? { transparent: true, opacity: GLASS[n], depthWrite: false } : {})
    }));
    // smooth rounded box: spend the segments on the corners, then push them onto a sphere
    const GEO = {};
    function round(w, h, d, r) {
      r = Math.min(r, w / 2, h / 2, d / 2);
      const key = [w, h, d, r].map(x => x.toFixed(2)).join(); if (GEO[key]) return GEO[key];
      const k = 4, N = 2 * k + 1, g = new THREE.BoxGeometry(w, h, d, N, N, N), P = g.attributes.position, Q = g.attributes.normal, H = [w / 2, h / 2, d / 2];
      for (let i = 0; i < P.count; i++) {
        const v = [P.getX(i), P.getY(i), P.getZ(i)].map((u, a) => { const t = Math.round((u / H[a] + 1) / 2 * N); return t <= k ? -H[a] + r * t / k : H[a] - r * (N - t) / k; });
        const c = v.map((u, a) => clamp(u, -H[a] + r, H[a] - r)), n = V(v[0] - c[0], v[1] - c[1], v[2] - c[2]).normalize();
        P.setXYZ(i, c[0] + n.x * r, c[1] + n.y * r, c[2] + n.z * r); Q.setXYZ(i, n.x, n.y, n.z);
      }
      return GEO[key] = g;
    }
    const mesh = (g, m, to = G) => { const o = new THREE.Mesh(g, m); o.castShadow = o.receiveShadow = !m.transparent; to.add(o); return o; };

    // ---- text: canvas textures, oldest unused ones are freed ----
    const TX = new Map();
    function labelMat(txt, color, w, h, f, over) {
      const key = [txt, color, w.toFixed(2), h.toFixed(2), f, over].join('|'), old = TX.get(key);
      if (old) { TX.delete(key); TX.set(key, old); return old; }
      const cv = document.createElement('canvas'), H = 150; cv.height = H; cv.width = Math.max(8, Math.min(2048, Math.round(H * w / h)));
      const c = cv.getContext('2d'); c.fillStyle = css(color); c.textAlign = 'center'; c.textBaseline = 'middle';
      let px = H * f; c.font = `800 ${px}px Rubik,sans-serif`; const need = c.measureText(txt).width, room = cv.width * .93; if (need > room) { px *= room / need; c.font = `800 ${px}px Rubik,sans-serif`; }
      c.fillText(txt, cv.width / 2, H / 2 + px * .06);
      const t = new THREE.CanvasTexture(cv); t.encoding = THREE.sRGBEncoding; t.anisotropy = 8;
      const m = new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, depthTest: !over }); m.users = 0; TX.set(key, m);
      if (TX.size > 260) for (const [k, x] of TX) { if (x.users <= 0) { x.map.dispose(); x.dispose(); TX.delete(k); if (TX.size <= 200) break; } }
      return m;
    }
    function cardMat(p) {
      const key = 'card' + p.lk + '|' + p.w.toFixed(2) + '|' + p.h.toFixed(2), old = TX.get(key); if (old) { TX.delete(key); TX.set(key, old); return old; }
      const u = Math.min(130, 2040 / p.w, 2040 / p.h), cv = document.createElement('canvas'); cv.width = Math.ceil(p.w * u); cv.height = Math.ceil(p.h * u); const c = cv.getContext('2d'); c.textBaseline = 'middle';
      p.lines.forEach(([txt, x, y, size, color, al, font]) => {
        const f = q => font === 'mono' ? `${q}px "JetBrains Mono",monospace` : `${font || 800} ${q}px Rubik,sans-serif`; let px = size * u; c.font = f(px); c.textAlign = al === 'l' ? 'left' : al === 'r' ? 'right' : 'center'; c.fillStyle = css(color);
        const need = c.measureText(txt).width, room = (al === 'l' ? p.w / 2 - x : al === 'r' ? p.w / 2 + x : p.w - 2 * Math.abs(x)) * u - .12 * u; if (need > room) { px *= room / need; c.font = f(px); } c.fillText(txt, cv.width / 2 + x * u, cv.height / 2 - y * u + px * .06);
      });
      const t = new THREE.CanvasTexture(cv); t.encoding = THREE.sRGBEncoding; t.anisotropy = 8; const m = new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false }); m.users = 0; TX.set(key, m); return m;
    }
    const PLANE = {};
    function label(txt, color, w, h, f, over) { const k = w.toFixed(2) + ',' + h.toFixed(2), m = labelMat(txt, color, w, h, f, over), o = new THREE.Mesh(PLANE[k] = PLANE[k] || new THREE.PlaneGeometry(w, h), m); m.users++; o.renderOrder = over ? 3 : 2; return o; }
    const unlabel = o => { if (o && o.parent) { o.parent.remove(o); o.material.users--; } };

    // ---- the ball figures ----
    const ballG = new THREE.SphereGeometry(.3, 32, 24), eyeG = new THREE.SphereGeometry(.078, 14, 10), pupG = new THREE.SphereGeometry(.042, 10, 8), white = new THREE.MeshBasicMaterial({ color: 0xffffff }), dark = new THREE.MeshBasicMaterial({ color: 0x10193b });
    function guy(n) {
      const g = new THREE.Group(), a = mesh(ballG, mat(n), g); a.position.y = .3; g.eyes = []; g.ball = a;
      for (const x of [-.11, .11]) { const e = new THREE.Mesh(eyeG, white), p = new THREE.Mesh(pupG, dark); e.position.set(x, .39, .245); p.position.set(x + .012, .39, .312); g.add(e, p); g.eyes.push([e, p, x]); }
      return g;
    }
    let blink = 0, look = null;
    const gaze = g => { const d = look ? look.clone().sub(g.position) : V(.3, 0, 1), l = Math.hypot(d.x, d.y) || 1, k = look ? .034 : 0; g.eyes.forEach(([e, p, x]) => { p.position.set(x + (look ? d.x / l * k : .012), .39 + (look ? d.y / l * k : 0), .312); e.scale.y = p.scale.y = Math.max(.08, 1 - blink); }); };
    const queenG = (() => {
      const p = [[0, 0], [.36, 0], [.37, .07], [.3, .13], [.26, .17], [.16, .3], [.12, .55], [.17, .62], [.12, .66], [.2, .84], [.15, .82], [0, .8]].map(([x, y]) => new THREE.Vector2(x, y));
      return new THREE.LatheGeometry(p, 28);
    })(), crownG = new THREE.SphereGeometry(.05, 10, 8), topG = new THREE.SphereGeometry(.075, 12, 10);
    function queen(n) { const g = new THREE.Group(); g.parts = [mesh(queenG, mat(n), g)]; for (let i = 0; i < 6; i++) { const b = mesh(crownG, mat(n), g), q = i / 6 * Math.PI * 2; b.position.set(Math.cos(q) * .185, .86, Math.sin(q) * .185); g.parts.push(b); } const t = mesh(topG, mat(n), g); t.position.y = .88; g.parts.push(t); return g; }

    // The floor only shows shadows of pieces that stand on it or close to it. Higher shelves would leave stray shadows elsewhere.
    const ground = new THREE.ShadowMaterial({ opacity: .15 });
    ground.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <shadowmap_pars_fragment>', THREE.ShaderChunk.shadowmap_pars_fragment.replace('return step( compare, unpackRGBAToDepth( texture2D( depths, uv ) ) );', 'float d = unpackRGBAToDepth( texture2D( depths, uv ) ); return d < compare && d > compare - 0.024 ? 0.0 : 1.0;')); };
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(90, 90), ground); floor.receiveShadow = true; floor.rotation.x = -Math.PI / 2; S.add(floor);
    const wall = new THREE.Mesh(new THREE.PlaneGeometry(90, 90), new THREE.ShadowMaterial({ opacity: .13 })); wall.receiveShadow = true; wall.visible = false; G.add(wall);
    const coneG = new THREE.ConeGeometry(.15, .3, 18), diaG = new THREE.OctahedronGeometry(.26, 0); diaG.scale(.72, 1.15, .72);
    const HEAD = { cone: [coneG, .2, .12], tri: [new THREE.ConeGeometry(.24, .4, 4), .36, .2], dia: [diaG, .5, .3], dia0: [diaG, .5, .3] };
    const bits = Array.from({ length: 34 }, (_, i) => { const m = mesh(round(.17, .17, .07, .03), mat(['hot', 'map', 'box', 'tray'][i % 4])), q = i * 2.4, z = .5 + Math.random() * .8; m.v = V(Math.cos(q) * 3 * z, 2.4 + Math.random() * 2.6, Math.sin(q) * 1.6 * z); m.castShadow = false; m.visible = false; return m; });

    // ---- pieces ----
    const live = new Map(); let T = 9, run = false, last = 0, yaw = 0, base = { yaw: .3, pitch: .36, box: [-4, 4, 0, 4, -2, .6] }, party = null, tail = 0;
    const POS = p => p.t === 'edge' ? [0, 0, 0] : [p.x, p.y, p.z];
    function create(p) {
      const g = p.t === 'guy' ? guy(p.m) : p.t === 'queen' ? queen(p.m) : p.t === 'obj' ? p.build(kit) : new THREE.Group(); G.add(g);
      const o = { g, p, from: null };
      if (p.t === 'block' || p.t === 'glass') { o.body = mesh(round(p.w, p.h, p.d, p.r ?? .17), mat(p.m), g); }
      if (p.t === 'edge') { o.tube = new THREE.Mesh(new THREE.BufferGeometry(), mat(p.m)); o.tube.castShadow = true; g.add(o.tube); const h = p.head || (p.arrow ? 'cone' : ''); if (h) { o.cone = mesh(HEAD[h][0], mat(h === 'dia0' || h === 'tri' ? 'box' : p.m), g); o.cut = HEAD[h][1]; } if (p.tail) { o.tail = mesh(HEAD[p.tail][0], mat(p.tail === 'dia0' ? 'box' : p.m), g); o.cut0 = HEAD[p.tail][1]; } }
      write(o, p); return o;
    }
    function write(o, p) {
      const key = [p.s, p.c, p.w, p.h, p.f, p.lk].join('|'); if (o.text === key) return; o.text = key; o.drawn = null; unlabel(o.lab); o.lab = null; if (p.lines) { const m = cardMat(p); o.lab = new THREE.Mesh(new THREE.PlaneGeometry(p.w, p.h), m); m.users++; o.lab.renderOrder = 2; o.lab.position.z = p.t === 'block' ? p.d / 2 + .007 : 0; o.g.add(o.lab); return; } if (p.s === undefined || p.s === '') return;
      if (p.t === 'guy') { const w = Math.max(.5, .3 + p.s.length * .22); o.lab = label(p.s, p.c || 'ink', w, .44, .82, true); o.lab.position.set(0, .86, 0); }
      else if (p.t === 'edge') { const w = .3 + p.s.length * .24; o.lab = label(p.s, 'ink', w, .46, .8, true); }
      else { o.lab = label(p.s, p.c || 'num', p.w * .94, p.h * .94, p.f || .62); if (p.t === 'block') o.lab.position.z = p.d / 2 + .007; }
      o.g.add(o.lab);
    }
    function curve(o, a, q, b, grow, th) {
      const key = [...a, ...q, ...b].map(x => x.toFixed(3)).join() + grow.toFixed(3) + th; if (o.drawn === key) return; o.drawn = key;
      const A = V(...a), Q = V(...q), B = V(...b); let c = new THREE.QuadraticBezierCurve3(A, Q, B);
      if (grow < 1) { const m1 = A.clone().lerp(Q, grow), m2 = Q.clone().lerp(B, grow), e = m1.clone().lerp(m2, grow); c = new THREE.QuadraticBezierCurve3(A, m1, e); }
      const end = c.getPoint(1), dir = c.getTangent(1), len = c.getLength(); o.g.visible = len > .05 && grow > .02; if (!o.g.visible) return;
      const h = HEAD[o.p.head || 'cone'];
      if (o.cone) { o.cone.position.copy(end).addScaledVector(dir, -h[2]); o.cone.quaternion.setFromUnitVectors(V(0, 1, 0), dir); c = new THREE.QuadraticBezierCurve3(c.v0, c.v1, c.v2.clone().addScaledVector(dir, -h[1])); }
      if (o.tail) { const d0 = c.getTangent(0), t = HEAD[o.p.tail]; o.tail.position.copy(A).addScaledVector(d0, t[2]); o.tail.quaternion.setFromUnitVectors(V(0, 1, 0), d0); c = new THREE.QuadraticBezierCurve3(c.v0.clone().addScaledVector(d0, t[1]), c.v1, c.v2); }
      const dash = o.p.dash, n = dash ? Math.max(6, Math.round(c.getLength() / .16)) : 18;
      o.tube.geometry.dispose(); o.tube.geometry = new THREE.TubeGeometry(c, dash ? n * 2 : n, th, 8);
      if (dash) { const ix = o.tube.geometry.index.array, keep = []; for (let i = 0; i < ix.length; i += 6) if (Math.floor(i / 48) % 4 < 2) for (let k = 0; k < 6; k++) keep.push(ix[i + k]); o.tube.geometry.setIndex(keep); }
      if (o.lab) { const m = c.getPoint(.5); o.lab.position.set(m.x, m.y + .27, m.z + .1); }
    }
    const kit = { mesh: (g, m, to) => mesh(g, mat(m), to), round, guy, T: THREE };
    const lerp3 = (a, b, k) => a.map((x, i) => x + (b[i] - x) * k);
    function pose() {
      let busy = false; const now = T; look = null;
      live.forEach(o => { if (o.p.eye && o.to !== 0 && now >= (o.p.delay || 0)) look = V(o.p.x, o.p.y, o.p.z); });
      live.forEach((o, key) => {
        const p = o.p, f = o.from, dur = p.dur || .5, d = p.delay || 0, k = calm ? 1 : clamp((now - d) / dur), e = smooth(k); if (k < 1) busy = true;
        const half = !f || k >= .5 || p.quick;
        if (o.body) { const src = half ? p : f; o.body.material = mat(src.m); if (o.geo !== src) { o.body.geometry = round(src.w, src.h, src.d, src.r ?? .17); o.geo = src; } o.body.castShadow = !o.body.material.transparent; }
        if (p.t === 'guy') o.g.ball.material = mat(p.m);
        if (p.t === 'obj' && f && f.sig !== p.sig && o.sig !== p.sig && half) { const g = p.build(kit); o.g.clear(); o.g.add(...g.children); o.g.spin = g.spin; } if (p.t === 'obj' && half) o.sig = p.sig;
        if (o.g.parts) o.g.parts.forEach(x => { x.material = mat(half ? p.m : f.m); });
        if (half && p.t !== 'edge') write(o, p);
        if (p.t === 'edge') {
          const th = p.th || .055; o.tube.material = mat(half ? p.m : f.m); if (o.cone && (p.head || 'cone') === 'cone') o.cone.material = o.tube.material; if (o.tail && p.tail === 'dia') o.tail.material = o.tube.material; if (half) write(o, p);
          if (o.gone) curve(o, p.a, p.q, p.b, 1 - e, th); else if (f) curve(o, lerp3(f.a, p.a, e), lerp3(f.q, p.q, e), lerp3(f.b, p.b, e), 1, th); else curve(o, p.a, p.q, p.b, k >= 1 ? 1 : Math.max(.001, e), th);
        } else {
          const start = f ? POS(f) : p.src || [p.x, p.y, p.z], end = POS(p), at = lerp3(start, o.gone && p.to || end, o.gone && !p.to ? 0 : e), dist = Math.hypot(end[0] - start[0], end[1] - start[1]);
          let sc = p.sc ?? 1; if (f) sc = (f.sc ?? 1) + (sc - (f.sc ?? 1)) * e;
          if (!f && !o.gone) sc *= p.src ? .35 + .65 * back(k * 1.6) : back(k); if (!f && !o.gone && k <= 0) sc = 0;
          if (o.gone && p.to) sc *= 1 - (p.shrink ?? .85) * e; else if (o.gone) { sc *= 1 - e; at[1] += (p.up ?? .5) * e; }
          if (p.t === 'guy') { at[1] += dist > .05 ? bump(e) * Math.min(1.1, .35 + dist * .25) : 0; const q = dist > .05 ? 1 - .14 * bump(clamp((k - .78) * 4.5)) : 1; o.g.position.set(...at); o.g.scale.set(sc / q, sc * q, sc); gaze(o.g); if (k >= 1 && !sc) o.g.visible = false; if (o.gone && k >= 1) { kill(o); live.delete(key); } return; }
          if (dist > .05 && (p.hop || !f && p.src)) { if (p.lift) { const y0 = Math.min(start[1], end[1]); at[0] = start[0] + (end[0] - start[0]) * smooth((k - .25) / .5); at[1] = k < .25 ? start[1] + (y0 + p.lift - start[1]) * smooth(k * 4) : k > .75 ? y0 + p.lift + (end[1] - y0 - p.lift) * smooth((k - .75) * 4) : y0 + p.lift; } else if (typeof p.hop === 'number') at[2] += bump(e) * p.hop; else { at[1] += bump(e) * Math.min(1.2, .3 + dist * .16); at[2] += bump(e) * .7; } }
          if (f && (f.s !== p.s || f.lk !== p.lk) && p.t === 'block' && dist < .05 && p.flip !== 0) { o.g.rotation.x = (p.rx || 0) + (k < .5 ? -Math.PI * k : Math.PI * (1 - k)); at[2] += bump(k) * .25; } else o.g.rotation.x = p.rx || 0;
          if (p.shake && now > d + dur && now < d + dur + .45) { const s = now - d - dur; at[0] += Math.sin(s * 42) * .09 * (.45 - s) / .45; busy = true; }
          if (p.jump) { const q = now - (p.jump || 0); if (q < .5) { busy = true; at[1] += bump(clamp(q / .5)) * .5; } }
          o.g.position.set(...at); o.g.scale.setScalar(Math.max(.001, sc)); { const t0 = f && f.tilt || p.tilt0 || 0; o.g.rotation.z = t0 + ((p.tilt || 0) - t0) * e; } o.g.rotation.y = !f && p.src ? bump(e) * .5 : 0; o.g.visible = sc > .004;
        }
        if (o.gone && k >= 1) { kill(o); live.delete(key); }
      });
      if (party) { const t = now - party.t; bits.forEach((c, i) => { c.visible = t > 0 && t < 1.5 && !calm; if (c.visible) { busy = true; const s = party.s; c.position.set(party.x + c.v.x * t * s, party.y + .9 + (c.v.y * t - 3.6 * t * t) * s, party.z + .8 + c.v.z * t * .6); c.rotation.set(t * (3 + i % 5), t * (2 + i % 7), i); c.scale.setScalar(Math.max(.001, s * (1 - smooth((t - .8) / .6)))); } }); if (t < 0) busy = true; } else bits.forEach(c => { c.visible = false; });
      if (cam) { const k = smooth(T / .7); aim(Object.fromEntries(Object.keys(cam.to).map(n => [n, cam.from[n] + (cam.to[n] - cam.from[n]) * k]))); if (T < .7) busy = true; else cam = null; }
      if (opt.tick && opt.tick(T, live)) busy = true;
      return busy;
    }
    function kill(o) { unlabel(o.lab); if (o.tube) o.tube.geometry.dispose(); G.remove(o.g); }
    function draw() { G.rotation.y = base.yaw + yaw; R.render(S, C); opt.after && opt.after(project, el.clientWidth, el.clientHeight); }
    const project = (x, y, z) => { const p = G.localToWorld(V(x, y, z)).project(C); return [(p.x + 1) / 2 * el.clientWidth, (1 - p.y) / 2 * el.clientHeight]; };
    function tick(now) { if (dead) return; const dt = Math.min(.05, (now - last) / 1000); T += dt; last = now; const busy = pose(); draw(); if (busy || (tail = tail - 1) > 0) requestAnimationFrame(tick); else run = false; }
    function set(list, anim, fun, leave) {
      anim = anim && !calm; const keys = new Set(); T = anim ? 0 : 99;
      list.forEach(p => {
        keys.add(p.k); let o = live.get(p.k);
        if (o && (o.p.t !== p.t || o.gone)) { kill(o); live.delete(p.k); o = null; }
        if (!o) { o = create(p); live.set(p.k, o); o.from = null; } else { o.from = o.p; o.p = p; }
        o.gone = false;
      });
      live.forEach((o, k) => { if (keys.has(k)) return; if (!anim) { kill(o); live.delete(k); } else if (!o.gone) { o.gone = true; o.from = null; o.p = { ...o.p, delay: 0, dur: .3, ...(leave && leave[k]) }; } });
      party = fun && anim ? fun : null;
      pose(); draw(); if (anim) { tail = 2; if (!run) { run = true; last = performance.now(); requestAnimationFrame(tick); } }
    }
    let cam = null, now0 = null, dead = false;
    let tip = 0; const aim = v => { now0 = v; const q = opt.orbit ? clamp(v.q + tip, .02, 1.4) : v.q; C.position.set(0, v.cy + 40 * Math.sin(q), 40 * Math.cos(q)); C.lookAt(0, v.cy, 0); C.updateMatrixWorld(); C.left = v.l; C.right = v.r; C.top = v.t; C.bottom = v.b; C.updateProjectionMatrix(); };
    // point the camera so that the box fills the pane; with move it travels there during the next set()
    function frame(b, pad, move) {
      base = b; const w = el.clientWidth, h = el.clientHeight; if (!w || !h) return; R.setSize(w, h, false);
      const B = b.box, q = b.pitch, cy = (B[2] + B[3]) / 2, size = Math.max(B[1] - B[0], B[3] - B[2]) + 4;
      C.position.set(0, cy + 40 * Math.sin(q), 40 * Math.cos(q)); C.lookAt(0, cy, 0); C.updateMatrixWorld(); G.rotation.y = b.yaw; G.updateMatrixWorld();
      const pts = []; for (const x of [B[0], B[1]]) for (const y of [B[2], B[3]]) for (const z of [B[4], B[5]]) pts.push(G.localToWorld(V(x, y, z)).applyMatrix4(C.matrixWorldInverse));
      const X = pts.map(p => p.x), Y = pts.map(p => p.y), x0 = Math.min(...X), x1 = Math.max(...X), y0 = Math.min(...Y), y1 = Math.max(...Y), sc = Math.min((w - pad[1] - pad[3]) / (x1 - x0), (h - pad[0] - pad[2]) / (y1 - y0), b.max || 1e9);
      const mx = (x0 + x1) / 2 + (pad[1] - pad[3]) / 2 / sc, my = (y0 + y1) / 2 + (pad[0] - pad[2]) / 2 / sc;
      const to = { cy, q, l: mx - w / 2 / sc, r: mx + w / 2 / sc, t: my + h / 2 / sc, b: my - h / 2 / sc }; cam = move && now0 && !calm ? { from: now0, to } : null; aim(cam ? now0 : to);
      const s = size * .75; Object.assign(sun.shadow.camera, { left: -s, right: s, top: s, bottom: -s, near: 1, far: 80 }); sun.shadow.camera.updateProjectionMatrix();
      sun.position.set(-1.9, cy + 16, 9); sun.target.position.set(0, cy - .5, (B[4] + B[5]) / 2); floor.visible = !b.wall; wall.visible = !!b.back; if (b.back) { sun.position.set(-6, cy + 9, 17); wall.position.set(0, cy, b.back); }
      return sc;
    }
    // ---- drag to turn, blink now and then ----
    let px = null, py = 0, moved = 0;
    const fingers = new Map(), apart = () => { const [a, b] = [...fingers.values()]; return Math.hypot(a[0] - b[0], a[1] - b[1]); };
    const zoom = k => { C.zoom = clamp(C.zoom * k, .6, 3); C.updateProjectionMatrix(); draw(); };
    if (opt.orbit) el.addEventListener('wheel', e => { e.preventDefault(); zoom(Math.exp(-clamp(e.deltaY, -120, 120) * .0016)); }, { passive: false });
    el.onpointerdown = e => { if (e.target.closest('a')) return; fingers.set(e.pointerId, [e.clientX, e.clientY]); py = e.clientY; px = e.clientX; moved = 0; el.setPointerCapture(e.pointerId); };
    el.onpointermove = e => {
      if (px === null) return;
      if (opt.orbit && fingers.size === 2 && fingers.has(e.pointerId)) { const was = apart(); fingers.set(e.pointerId, [e.clientX, e.clientY]); px = e.clientX; if (was) zoom(apart() / was); return; }
      const d = e.clientX - px; moved += Math.abs(d); px = e.clientX; 
      if (opt.orbit) { yaw += d * .008; if (e.pointerType === 'mouse') { tip = clamp(tip + (e.clientY - py) * .006, -1.2, 1.2); py = e.clientY; aim(now0); } draw(); return; }
      if (moved < 5) return; yaw = clamp(yaw + d * .006, -.75, .65); draw();
    };
    el.onpointerup = el.onpointercancel = e => { fingers.delete(e.pointerId); px = null; };
    const blinker = setInterval(() => { const q = el.getBoundingClientRect(); if (calm || run || document.hidden || q.bottom < 0 || q.top > innerHeight || ![...live.values()].some(o => o.p.t === 'guy')) return; const t0 = performance.now(), f = n => { const k = Math.min(1, (n - t0) / 190); blink = Math.sin(Math.PI * k); if (!run) { pose(); draw(); } if (k < 1) requestAnimationFrame(f); else blink = 0; }; requestAnimationFrame(f); }, 4100);
    const theme = () => { for (const n in M) M[n].color.copy(lin(n)); TX.clear(); live.forEach(o => { o.text = null; write(o, o.p); }); opt.theme && opt.theme(); pose(); draw(); };
    const watch = new MutationObserver(theme); watch.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    const scheme = matchMedia('(prefers-color-scheme:dark)'); scheme.addEventListener('change', theme);
    document.fonts && Promise.all([document.fonts.load('800 40px Rubik'), document.fonts.load('400 20px "JetBrains Mono"')]).then(() => dead || theme()).catch(() => { });
    let w0 = 0, h0 = 0; const sizes = new ResizeObserver(() => { const w = el.clientWidth, h = el.clientHeight; if (w === w0 && h === h0 || !w) return; w0 = w; h0 = h; opt.resize && opt.resize(); }); sizes.observe(el);
    // free the WebGL context and everything that would keep running; the canvas is gone afterwards
    function dispose() {
      if (dead) return; dead = true; clearInterval(blinker); watch.disconnect(); sizes.disconnect(); scheme.removeEventListener('change', theme);
      S.traverse(x => { if (x.geometry) x.geometry.dispose(); }); for (const n in M) M[n].dispose(); TX.forEach(m => { m.map.dispose(); m.dispose(); }); TX.clear(); studio.dispose(); R.dispose(); R.forceContextLoss(); R.domElement.remove(); probe.remove();
    }
    return { set, frame, draw, project, dispose, calm, live, R, turn: () => yaw };
  };
})();
