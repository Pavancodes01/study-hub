// Loaded in the <head> of every page: one light/dark choice for the whole site.
// The choice used to be saved per course. The first of the old choices that exists is taken over once.
(function () {
  var KEY = 'hub:theme', OLD = ['plan:theme', 'jdd:theme', 'sdd:theme', 'hld:theme', 'lld:theme', 'dsa:theme'], root = document.documentElement;
  var get = function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, clean = function (v) { v = String(v || '').replace(/"/g, ''); return v === 'dark' || v === 'light' ? v : null; };
  var t = clean(get(KEY)); for (var i = 0; !t && i < OLD.length; i++) t = clean(get(OLD[i])); if (t) root.setAttribute('data-theme', t);
  var now = function () { return root.getAttribute('data-theme') || (matchMedia('(prefers-color-scheme:dark)').matches ? 'dark' : 'light'); };
  window.Site = {
    theme: now,
    // turns a button into the light/dark switch
    themeButton: function (b) {
      var label = function () { b.textContent = now() === 'dark' ? 'Light mode' : 'Dark mode'; }; label();
      b.addEventListener('click', function () { var n = now() === 'dark' ? 'light' : 'dark'; root.setAttribute('data-theme', n); try { localStorage.setItem(KEY, n); } catch (e) { } label(); document.dispatchEvent(new Event('hub:theme')); });
      matchMedia('(prefers-color-scheme:dark)').addEventListener('change', label);
    }
  };
})();
