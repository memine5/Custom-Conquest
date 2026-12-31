/* ===== Damage inset: damage outside combat (cards, Storm surge, traps) plays in a small cut-out camera in the top
   right corner, with a title and a line about what happened. The main camera stays where it is. It sits over the map, not the side tab. ===== */
var INSET = null;
function insetText(A) {
  var hits = (A.h || []).length,
    tg = {},
    lost = (A.g || []).length;
  (A.h || []).forEach(function (x) {
    var d = def(x.td),
      k = (F[x.to] ? F[x.to].name + "’s " : "") + (d ? d.name : "unit");
    tg[k] = (tg[k] || 0) + 1;
  });
  var who = Object.keys(tg)
    .slice(0, 3)
    .join(", ");
  var t = hits ? hits + (hits === 1 ? " hit" : " hits") + (who ? " on " + who : "") : "No hits";
  t += lost ? ", " + lost + (lost === 1 ? " unit lost." : " units lost.") : ".";
  return t;
}
function insetSync() {
  if (!INSET) return;
  var map = document.getElementById("map");
  if (!map) return;
  var sv = INSET.sv;
  /* only the mirrored copies are replaced: the cam's own effect layer (INSET.fxl) keeps playing its animations */
  Array.prototype.slice.call(sv.children).forEach(function (n) {
    if (n !== INSET.fxl && n !== INSET.land) sv.removeChild(n);
  });
  Array.prototype.forEach.call(map.children, function (c, i) {
    if (c.tagName === "defs" || mlHides(c)) return;
    if (!c.id) c.id = "dmap" + i;
    var u = document.createElementNS(NS, "use");
    u.setAttribute("href", "#" + c.id);
    sv.insertBefore(u, INSET.fxl || null);
  });
}
function insetOpen(at, A) {
  insetClose(true);
  var box = A.box || camBoxAt(at);
  if (!box || !document.getElementById("map")) return;
  var w = document.createElement("div");
  w.id = "dmgcam";
  w.setAttribute("role", "status");
  if (A.card) w.className = "dccard";
  var hd = mk("div", null, "dchd");
  hd.appendChild(mk("b", A.lab || "Damage"));
  w.appendChild(hd);
  var sv = document.createElementNS(NS, "svg");
  sv.setAttribute("viewBox", box.map(function (n) { return n.toFixed(1); }).join(" "));
  sv.setAttribute("preserveAspectRatio", "xMidYMid slice");
  w.appendChild(sv);
  w.appendChild(mk("div", A.txt || insetText(A), "dcd"));
  (document.querySelector(".mapwrap") || document.body).appendChild(w);
  /* card and map effects play in this layer while the cam is open, so the cam shows them fully (the mirrored copies
     cannot carry script animations) */
  var fxl = document.createElementNS(NS, "g");
  fxl.setAttribute("id", "camfx");
  fxl.setAttribute("pointer-events", "none");
  sv.appendChild(fxl);
  INSET = { el: w, sv: sv, vb: box, fxl: fxl, t0: Date.now(), tm: setInterval(insetSync, 120) };
  if (A.card) INSET.card = A.card;
  else INSET.land = mlCrop(sv, [box[0] - box[2] * 0.3, box[1] - box[3] * 0.3, box[2] * 1.6, box[3] * 1.6]);
  insetSync();
}
var CAMMIN = 4000;
function insetClose(now) {
  if (!INSET) return;
  /* the cam stays up for at least 4 s after it opened */
  var left = CAMMIN - (Date.now() - (INSET.t0 || 0));
  if (now !== true && left > 50 && !reduceMo()) {
    if (!INSET.ct) {
      var me = INSET;
      me.ct = setTimeout(function () {
        if (INSET === me) insetClose(true);
      }, left);
    }
    return;
  }
  if (INSET.ct) clearTimeout(INSET.ct);
  clearInterval(INSET.tm);
  var e = INSET.el;
  INSET = null;
  e.classList.add("out");
  setTimeout(function () {
    e.remove();
  }, 300);
}
(function () {
  var v0 = viewBox4;
  viewBox4 = function () {
    if (!INSET) return v0.apply(this, arguments);
    var v = INSET.vb;
    return [
      Math.max(MAPEDGE, v[0]),
      Math.max(MAPEDGE, v[1]),
      Math.min(W - MAPEDGE, v[0] + v[2]),
      Math.min(H - MAPEDGE, v[1] + v[3]),
    ];
  };
})();
window.RealmInset = function () {
  return {
    open: insetOpen,
    close: insetClose,
    text: insetText,
    state: function () {
      return INSET;
    },
  };
};
