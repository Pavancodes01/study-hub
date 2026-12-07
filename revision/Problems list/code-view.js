// Shared by dsa-solutions.html and dsa-templates.html: HTML escaping, tiny inline markdown, Java highlighting.
(function () {
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  // `code` and **bold**
  const md = s => esc(s).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>');

  const KW = new Set('abstract boolean break byte case catch char class continue default do double else enum extends final finally float for if implements import instanceof int interface long new null package private protected public return short static super switch this throw throws try var void while true false record'.split(' '));
  const TOKEN = /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])+')|(\b\d[\d_]*(?:\.\d+)?[lLfFdD]?\b)|([A-Za-z_$][\w$]*)(\s*\()?|([\s\S])/g;
  function highlight(src) {
    let out = '', m;
    TOKEN.lastIndex = 0;
    while ((m = TOKEN.exec(src))) {
      if (m[1]) out += `<span class="c">${esc(m[1])}</span>`;
      else if (m[2]) out += `<span class="s">${esc(m[2])}</span>`;
      else if (m[3]) out += `<span class="n">${esc(m[3])}</span>`;
      else if (m[4]) {
        const w = m[4];
        if (KW.has(w)) out += `<span class="k">${w}</span>`;
        else if (/^[A-Z]/.test(w)) out += `<span class="t">${w}</span>`;
        else if (m[5]) out += `<span class="m">${w}</span>`;
        else out += w;
        if (m[5]) out += esc(m[5]);
      } else out += esc(m[6]);
    }
    return out;
  }

  window.CodeView = { esc, md, highlight };
})();
