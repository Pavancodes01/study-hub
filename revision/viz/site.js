// Loaded in the <head> of every page: one light/dark choice for the whole site.
// The choice used to be saved per course. The first of the old choices that exists is taken over once.
(function () {
  var KEY = 'hub:theme', OLD = ['plan:theme', 'jdd:theme', 'sdd:theme', 'hld:theme', 'lld:theme', 'dsa-java:theme'], root = document.documentElement;
  var get = function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, clean = function (v) { v = String(v || '').replace(/"/g, ''); return v === 'dark' || v === 'light' ? v : null; };
  var t = clean(get(KEY)); for (var i = 0; !t && i < OLD.length; i++) t = clean(get(OLD[i])); if (t) root.setAttribute('data-theme', t);
  var now = function () { return root.getAttribute('data-theme') || (matchMedia('(prefers-color-scheme:dark)').matches ? 'dark' : 'light'); };
  window.Site = {
    theme: now,
    // the pages of the revision shelf that link to each other; cur is the part of the address that names this page
    // up is the way to the revision folder: '../' from its subfolders, './' from the folder itself
    shelf: function (cur, more, up) {
      up = up || '../';
      return [['../index.html', '← Home'], ['index.html', 'Revision shelf'], ['DSA%20patterns/index.html', 'DSA patterns'], ['Problems%20list/top-80.html', 'Top 80'], ['System%20design/hld-top10.html', 'HLD top 10'], ['System%20design/lld-top10.html', 'LLD top 10']]
        .map(function (x) { return [up + x[0], x[1]]; }).concat(more || []).map(function (x) { return '<a href="' + x[0] + '"' + (cur && (x[0] === cur || !/^\.\//.test(cur) && x[0].indexOf(cur) >= 0) ? ' aria-current="page"' : '') + '>' + x[1] + '</a>'; }).join('');
    },
    // fills <header class="top"> on those pages: name, links, light/dark switch
    bar: function (el, links, up) {
      el.innerHTML = '<div class="in"><a class="brand" href="' + (up || '../') + 'index.html">revision</a><nav class="links" aria-label="Main">' + links + '</nav><button class="mode" type="button">Dark mode</button></div>';
      this.themeButton(el.querySelector('.mode')); var here = el.querySelector('[aria-current]'), nav = el.querySelector('.links'); var show = function () { if (here) nav.scrollLeft = here.offsetLeft - nav.offsetLeft - 40; }; show(); if (document.fonts) document.fonts.ready.then(show);
    },
    // <nav class="toc"><ol>: marks the section in view
    toc: function () {
      var strip = document.querySelector('nav.toc ol'), map = {}, links = document.querySelectorAll('nav.toc a'); if (!strip || !('IntersectionObserver' in window)) return;
      links.forEach(function (a) { map[a.getAttribute('href').slice(1)] = a; });
      var io = new IntersectionObserver(function (list) {
        list.forEach(function (e) { var a = map[e.target.id]; if (!e.isIntersecting || !a) return; links.forEach(function (x) { x.classList.toggle('active', x === a); }); strip.scrollTo({ left: Math.max(0, a.parentNode.offsetLeft - strip.offsetLeft - 60), behavior: 'smooth' }); });
      }, { rootMargin: '-20% 0px -70% 0px' });
      document.querySelectorAll('section.sec').forEach(function (s) { io.observe(s); });
    },
    // turns a button into the light/dark switch
    themeButton: function (b) {
      var label = function () { b.textContent = now() === 'dark' ? 'Light mode' : 'Dark mode'; }; label();
      b.addEventListener('click', function () { var n = now() === 'dark' ? 'light' : 'dark'; root.setAttribute('data-theme', n); try { localStorage.setItem(KEY, n); } catch (e) { } label(); document.dispatchEvent(new Event('hub:theme')); });
      matchMedia('(prefers-color-scheme:dark)').addEventListener('change', label);
    }
  };
})();
