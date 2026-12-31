/* ===== Fortifications on the map (request JF) =====
   Like a castle in a city a Fortification is a drawing, not a token: a small stone fort in its owner's colour, with its HP when it is
   damaged. It hides in fog and smoke like any unit. Its (invisible) token stays in the token layer, so battles, effects and hit picks
   still find it (drawTokens in 150). The layer is only drawn again when something about a Fortification changes. */
var FORTSIG = "";
/* where the fort stands: up and to the left of the units, next to a castle in the middle */
function fortPos(n, i) {
  var p = cells[n].p;
  return [p[0] - 17 + (i || 0) * 12, p[1] - 6 - (i || 0) * 6];
}
function fortPic(g, x, y, col) {
  var st = "#a39b8b",
    ln = "#2f2a22";
  el("ellipse", { cx: x, cy: y + 8.5, rx: 11, ry: 2.6, fill: "rgba(0,0,0,.35)" }, g);
  /* wall with battlements, two towers and a gate */
  el("path", { d: "M" + (x - 7) + " " + (y + 8) + "v-9h2v2h2v-2h2v2h2v-2h2v2h2v-2h2v9Z", fill: st, stroke: ln, "stroke-width": 1, "stroke-linejoin": "round" }, g);
  [-9, 9].forEach(function (d) {
    var a = x + d;
    el("path", { d: "M" + (a - 3) + " " + (y + 8.5) + "v-14h1.5v1.5h1v-1.5h1v1.5h1v-1.5h1.5v14Z", fill: "#bdb5a4", stroke: ln, "stroke-width": 1, "stroke-linejoin": "round" }, g);
  });
  el("path", { d: "M" + (x - 2.4) + " " + (y + 8) + "v-3.4a2.4 2.4 0 0 1 4.8 0v3.4Z", fill: "#2b2118", stroke: ln, "stroke-width": 0.6 }, g);
  /* the flag and a band in the owner's colour */
  el("path", { d: "M" + x + " " + (y - 1) + "v-10", stroke: ln, "stroke-width": 1.1, fill: "none" }, g);
  el("path", { d: "M" + x + " " + (y - 11) + "l8 2.4l-8 2.6Z", fill: col, stroke: ln, "stroke-width": 0.8, "stroke-linejoin": "round" }, g);
  el("path", { d: "M" + (x - 6) + " " + (y + 3) + "h12M" + (x - 11.4) + " " + (y - 1) + "h4.8M" + (x + 6.6) + " " + (y - 1) + "h4.8", stroke: col, "stroke-width": 1.8, fill: "none" }, g);
}
function fortDraw() {
  if (!G || !tokG || !tokG.parentNode) return;
  var by = {},
    mt = mtOn(),
    cb = typeof SETST !== "undefined" && SETST && SETST.cb ? 1 : 0;
  G.units.forEach(function (u) {
    if (u.dead || u.def !== "fort" || !cells[u.at] || fogged(u.at) || hidU(u)) return;
    var L = (by[u.at] = by[u.at] || []),
      e = L.filter(function (q) {
        return q.o === u.owner;
      })[0];
    if (!e) L.push((e = { o: u.owner, hp: 0, mx: 0 }));
    e.hp += u.hp;
    e.mx += maxHp(u);
  });
  var sig =
    Object.keys(by)
      .map(function (n) {
        /* the same order as their tokens */
        by[n].sort(function (a, b) {
          return a.o - b.o;
        });
        return n + by[n].map(function (e) {
          return "," + e.o + F[e.o].c + (e.hp < e.mx ? "h" + e.hp : "");
        }).join("");
      })
      .join("|") + (cb ? "#" : "") + (mt ? "m" : "");
  var L = document.getElementById("fortlayer");
  if (sig === FORTSIG && ((L && L.isConnected) || !Object.keys(by).length)) return;
  FORTSIG = sig;
  if (L) L.remove();
  if (!Object.keys(by).length || (mt && !cb)) return;
  L = el("g", { id: "fortlayer", "pointer-events": "none" });
  tokG.parentNode.insertBefore(L, tokG);
  Object.keys(by).forEach(function (n) {
    by[n].forEach(function (e, i) {
      var p = fortPos(+n, i),
        g = el("g", { class: "fortart", "data-fort": n + "|" + e.o }, L);
      if (!mt) fortPic(g, p[0], p[1], F[e.o].c);
      if (!mt && e.hp < e.mx) el("text", { class: "lbl", x: p[0], y: p[1] + 17, style: "font-size:9px;font-weight:700" }, g).textContent = "\u2665" + e.hp;
      if (cb) el("text", { class: "cbnum", x: p[0] + 12, y: p[1] + 10 }, g).textContent = String(e.o);
    });
  });
}
(function () {
  var r0 = render;
  render = function () {
    var r = r0.apply(this, arguments);
    try {
      fortDraw();
    } catch (e) {}
    return r;
  };
})();
window.RealmFort = { draw: fortDraw, pos: fortPos };
