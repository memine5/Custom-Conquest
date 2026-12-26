/* ===== Card targets on hover (Request JA) =====
   Pointing at a card you can play for 0.12 s outlines the spaces its first map choice allows (fxOpts, the same list the pick itself
   uses), as one still path in #ctlayer. Dragging a card onto the map keeps it. The answer is kept per card until the next redraw. */
var CTST = { memo: {}, key: "", tm: 0, runs: 0 };
function ctSpaces(id) {
  if (CTST.memo[id]) return CTST.memo[id];
  var out = {},
    kind = FX[id] ? nextPick(specOf(id), {}) : null;
  CTST.runs++;
  try {
    if (kind)
      (fxOpts(acting, kind, id, {}) || []).forEach(function (o) {
        var n = fxCell(Array.isArray(o) ? o[0] : o);
        if (cells[n]) out[n] = 1;
      });
  } catch (e) {}
  return (CTST.memo[id] = Object.keys(out).map(Number));
}
function ctHide() {
  clearTimeout(CTST.tm);
  CTST.key = "";
  var g = document.getElementById("ctlayer");
  if (g) g.remove();
}
function ctShow(id) {
  var g = document.getElementById("ctlayer");
  if (g) g.remove();
  if (!G || fxSt || !FX[id] || fxNoTgt(id, acting)) return;
  var L = polLayer(),
    zs = ctSpaces(id);
  if (!L || !zs.length || zs.length === cells.length) return;
  g = el("g", { id: "ctlayer", "pointer-events": "none" });
  L.insertBefore(g, L.firstChild);
  var d = zs
    .map(function (n) {
      return cells[n].bd || cells[n].d;
    })
    .join("");
  el("path", { d: d, fill: "#ffe7a8", "fill-opacity": 0.16, stroke: "#1a1206", "stroke-width": 4.5, "stroke-opacity": 0.6, "stroke-linejoin": "round" }, g);
  el("path", { d: d, fill: "none", stroke: "#ffe08a", "stroke-width": 2.4, "stroke-linejoin": "round" }, g);
}
function ctCard(c) {
  return c && c.getAttribute("data-key") && c.getAttribute("data-card") && !c.classList.contains("nop") ? c : null;
}
function ctPoint(c, now) {
  var k = c ? c.getAttribute("data-key") + "|" + c.getAttribute("data-card") : "";
  if (k === CTST.key) return;
  ctHide();
  if (!k) return;
  CTST.key = k;
  var id = c.getAttribute("data-card");
  if (now) return ctShow(id);
  CTST.tm = setTimeout(function () {
    if (CTST.key === k) ctShow(id);
  }, 120);
}
(function () {
  document.addEventListener("mouseover", function (e) {
    if (!G || CDRAG || mobOn() || !e.target || !e.target.closest) return;
    ctPoint(ctCard(e.target.closest("#handbar .hcard")));
  });
  document.documentElement.addEventListener("mouseleave", function () {
    if (!CDRAG) ctHide();
  });
  var cm0 = cardMove;
  cardMove = function (ev) {
    var on = CDRAG && CDRAG.on,
      r = cm0.apply(this, arguments);
    if (!on && CDRAG && CDRAG.on && CDRAG.ok) ctPoint(ctCard(CDRAG.d), true);
    return r;
  };
  var cu0 = cardUp;
  cardUp = function () {
    ctHide();
    return cu0.apply(this, arguments);
  };
  var r0 = render;
  render = function () {
    var had = CTST.key,
      r = r0.apply(this, arguments);
    CTST.memo = {};
    if (had) {
      ctHide();
      try {
        /* the board changed under the pointer: ask again for the card that is still there */
        var c = CDRAG && CDRAG.on ? CDRAG.d : document.querySelector("#handbar .hcard.kblift") || document.querySelector("#handbar .hcard:hover");
        if (!fxSt) ctPoint(ctCard(c), !!(CDRAG && CDRAG.on) || !!(c && c.classList.contains("kblift")));
      } catch (e) {}
    }
    return r;
  };
  var rf0 = renderFx;
  renderFx = function () {
    if (fxSt) ctHide();
    return rf0.apply(this, arguments);
  };
})();
window.RealmCardTargets = { st: CTST, spaces: ctSpaces, all: function () { return Object.keys(FX); }, show: ctShow, hide: ctHide };
