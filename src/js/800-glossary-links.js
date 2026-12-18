/* ===== Glossary words are bold and right-clickable; the browser's own right-click menu is switched off ===== */
var GLTARGET = "",
  GLNAMES = null,
  GLRE = null;
function glName(n) {
  return (n || "")
    .replace(/\s*\(.*\)$/, "")
    .replace(/^[^A-Za-z0-9]+/, "")
    .trim();
}
function glossaryNames() {
  if (GLNAMES) return GLNAMES;
  var seen = {},
    out = [];
  function add(n) {
    n = glName(n);
    var k = n.toLowerCase();
    if (n.length < 4 || seen[k] || /^D\d+$/.test(n)) return;
    seen[k] = 1;
    out.push(n);
  }
  try {
    GTERMS.forEach(function (t) {
      add(t[0]);
    });
  } catch (e) {}
  try {
    BDEFS.forEach(function (t) {
      add(t[0]);
    });
  } catch (e) {}
  try {
    (window.RealmKW ? window.RealmKW() : []).forEach(function (t) {
      add(t[0]);
    });
  } catch (e) {}
  try {
    roster().forEach(function (u) {
      (u.kw || []).forEach(function (k) {
        if (k.d) add(k.n);
      });
    });
  } catch (e) {}
  out.sort(function (a, b) {
    return b.length - a.length;
  });
  GLNAMES = out;
  GLRE = out.length
    ? new RegExp(
        "(^|[^A-Za-z])(" +
          out
            .map(function (n) {
              return n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
            })
            .join("|") +
          ")(?![A-Za-z])",
        "gi",
      )
    : null;
  return out;
}
var GLSKIP = { B: 1, STRONG: 1, BUTTON: 1, INPUT: 1, TEXTAREA: 1, SELECT: 1, OPTION: 1, A: 1, SCRIPT: 1, STYLE: 1 };
/* wrap the glossary words inside one block of text in <b class="gterm"> */
function termify(root) {
  glossaryNames();
  if (!GLRE || root.dataset.gt) return;
  root.dataset.gt = "1";
  var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null),
    nodes = [],
    n;
  while ((n = w.nextNode())) {
    var p = n.parentNode;
    if (!n.nodeValue || n.nodeValue.length < 4) continue;
    var skip = false;
    for (var q = p; q && q !== root.parentNode; q = q.parentNode)
      if (GLSKIP[q.tagName] || (q.classList && q.classList.contains("gterm"))) {
        skip = true;
        break;
      }
    if (!skip) nodes.push(n);
  }
  nodes.forEach(function (t) {
    var s = t.nodeValue,
      m,
      last = 0,
      frag = null;
    GLRE.lastIndex = 0;
    while ((m = GLRE.exec(s))) {
      var st = m.index + m[1].length;
      frag = frag || document.createDocumentFragment();
      if (st > last) frag.appendChild(document.createTextNode(s.slice(last, st)));
      var b = document.createElement("b");
      b.className = "gterm";
      b.dataset.term = m[2];
      b.title = "Right-click to open in the Glossary";
      b.textContent = m[2];
      frag.appendChild(b);
      last = st + m[2].length;
    }
    if (frag) {
      if (last < s.length) frag.appendChild(document.createTextNode(s.slice(last)));
      t.parentNode.replaceChild(frag, t);
    }
  });
}
var GLLEAF = ".hcard .ht, .hq, #hp-body p, #hp-body li, #utip .kwl span, #cd-fx p, #cd-fx .ht, .cphc .ht";
function termifyAll() {
  var l = document.querySelectorAll(GLLEAF);
  for (var i = 0; i < l.length; i++) {
    try {
      termify(l[i]);
    } catch (e) {}
  }
}
function termifyIn(rs) {
  for (var i = 0; i < rs.length; i++) {
    var r = rs[i];
    if (!r.isConnected) continue;
    try {
      var c = r.closest(GLLEAF);
      if (c) termify(c);
    } catch (e) {}
    if (!r.firstElementChild) continue;
    var l = r.querySelectorAll(GLLEAF);
    for (var k = 0; k < l.length; k++) {
      try {
        termify(l[k]);
      } catch (e) {}
    }
  }
}
function glossaryOpen(name) {
  GLTARGET = glName(name).toLowerCase();
  helpOpen("gl");
}
(function () {
  var hs0 = helpShow;
  helpShow = function (which) {
    var r = hs0.apply(this, arguments);
    try {
      if (GLTARGET && CODEXSUB === "gl") {
        var rows = document.querySelectorAll("#hp-body .hpterm"),
          hit = null;
        for (var i = 0; i < rows.length && !hit; i++) {
          var b = rows[i].querySelector("b");
          if (b && glName(b.textContent).toLowerCase() === GLTARGET) hit = rows[i];
        }
        GLTARGET = "";
        if (hit) {
          hit.classList.add("hit");
          hit.scrollIntoView({ block: "center" });
        }
      }
    } catch (e) {}
    return r;
  };
  /* the whole game: no browser right-click menu (typing fields keep theirs so you can paste) */
  document.addEventListener(
    "contextmenu",
    function (ev) {
      var t = ev.target;
      if (t && t.closest && t.closest("input,textarea,select,[contenteditable]")) return;
      ev.preventDefault();
      var sl = t && t.closest ? t.closest(".seal") : null;
      if (sl) {
        var m = /seal-(\w+)/.exec(sl.className);
        if (m && SEALS[m[1]]) {
          ev.stopPropagation();
          glossaryOpen(SEALS[m[1]].t);
          return;
        }
      }
      var g = t && t.closest ? t.closest(".gterm") : null;
      if (g && g.dataset.term) {
        ev.stopPropagation();
        glossaryOpen(g.dataset.term);
      }
    },
    true,
  );
  /* only the elements just added are looked at (map and other SVG changes are ignored), not the whole page after every change */
  var pend = 0,
    roots = [];
  try {
    new MutationObserver(function (recs) {
      for (var i = 0; i < recs.length; i++) {
        var a = recs[i].addedNodes;
        for (var j = 0; j < a.length; j++) {
          var n = a[j];
          if (n.nodeType === 3) n = n.parentNode;
          if (!n || n.nodeType !== 1 || n instanceof SVGElement) continue;
          roots.push(n);
        }
      }
      if (pend || !roots.length) return;
      pend = 1;
      setTimeout(function () {
        pend = 0;
        var rs = roots;
        roots = [];
        try {
          termifyIn(rs);
        } catch (e) {}
      }, 0);
    }).observe(document.body, { childList: true, subtree: true });
  } catch (e) {}
})();
