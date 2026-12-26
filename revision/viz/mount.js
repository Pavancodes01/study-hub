// Keeps the number of live 3D stages small. Browsers allow only a few WebGL contexts, phones the fewest.
// Mount(el, make) returns a view for Player. The real scene is made when the element comes near the screen. When more than
// LIMIT scenes are live, the one farthest from the screen is closed and leaves a picture of its last step behind.
(function () {
  const LIMIT = 2, all = new Set();
  const far = v => { const q = v.el.getBoundingClientRect(); return q.bottom < 0 ? -q.bottom : q.top > innerHeight ? q.top - innerHeight : 0; };
  function freeze(v) {
    try { v.view.stage.draw(); const img = new Image(); img.alt = ''; img.className = 'vp-still'; img.src = v.el.querySelector('canvas').toDataURL(); v.still = [img, ...[...v.el.querySelectorAll('.tip,.tag')].map(x => x.cloneNode(true))]; } catch (e) { v.still = []; }
    v.view.stage.dispose(); v.view = null; v.el.replaceChildren(...v.still);
  }
  function wake(v) {
    if (v.view || v.dead) return; all.forEach(x => { if (!x.el.isConnected) x.stage.dispose(); });
    const live = [...all].filter(x => x.view && x !== v).sort((a, b) => far(b) - far(a)); while (live.length >= LIMIT) freeze(live.shift());
    v.el.replaceChildren(); try { v.view = v.make(v.el); } catch (e) { v.dead = true; console.error(e); v.el.dispatchEvent(new CustomEvent('no3d', { bubbles: true })); return; } v.view.show(v.at, v.at, false);
  }
  window.Mount = function (el, make) {
    const v = { el, make, view: null, at: 0, dead: false }; all.add(v);
    const io = new IntersectionObserver(e => { if (e[e.length - 1].isIntersecting) wake(v); }, { rootMargin: '160px 0px' }); io.observe(el);
    v.stage = { dispose() { v.dead = true; io.disconnect(); all.delete(v); if (v.view) v.view.stage.dispose(); v.view = null; } };
    return { show(to, from, anim) { v.at = to; if (!v.view && far(v) === 0) wake(v); if (v.view) v.view.show(to, from, anim); }, stage: v.stage, get live() { return v.view; } };
  };
  window.Mount.live = () => [...all].filter(v => v.view).length;
})();
