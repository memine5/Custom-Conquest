/* ===== Bright means possible (Request KD, only on the painted map) =====
   While spaces can be picked, everything else on the map lies under one still dark shape (#dimlayer, under castles and units). In this order: a space
   for a card or an answer (fxok, from fxHl), Run Amok (amokok), the reach of an enemy stack that was clicked (ERS, red edge), the reach of the own
   units. It is only made again when the set of spaces changes. */
var DIMS = { sig: "", n: 0, set: null, kind: "" };
function dimSet() {
  var L = [],
    by = function (cl) {
      cells.forEach(function (c, n) {
        if (c.g.classList.contains(cl)) L.push(n);
      });
      return L.length;
    };
  if (by("fxok")) return ["pick", L];
  if (by("amokok")) return ["amok", L];
  if (ERS.pick && ERS.data)
    return [
      "foe",
      ERS.data.set
        .filter(function (z) {
          return !fogged(+z);
        })
        .map(Number)
        .concat(ERS.data.at),
    ];
  if (reach) {
    L = Object.keys(reach).map(Number);
    if (L.length && sel >= 0 && L.indexOf(sel) < 0) L.push(sel);
    if (L.length > 1) return ["reach", L];
  }
  return null;
}
function dimDraw() {
  var old = document.getElementById("dimlayer"),
    s = ML.on ? dimSet() : null,
    sig = s ? s[0] + s[1].join() + cells.length + S : "";
  if (sig === DIMS.sig && !!old === !!s) return;
  DIMS.sig = sig;
  DIMS.set = s && s[1];
  DIMS.kind = s ? s[0] : "";
  if (old) old.remove();
  if (!s || !tokG) return;
  DIMS.n++;
  var on = {},
    ov = document.getElementById("over"),
    g = el("g", { id: "dimlayer", "pointer-events": "none", "data-kind": s[0] });
  s[1].forEach(function (n) {
    on[n] = 1;
  });
  ov.parentNode.insertBefore(g, MACITYG && MACITYG.parentNode === ov.parentNode ? MACITYG : ov);
  /* the dark also covers the open sea outside the map: a frame around it */
  var far = 3000,
    d = "M" + -far + " " + -far + "H" + (W + far) + "V" + (H + far) + "H" + -far + "ZM0 0V" + H + "H" + W + "V0Z";
  cells.forEach(function (c, n) {
    if (!on[n]) d += c.d;
  });
  el("path", { d: d, fill: "#060a18", "fill-opacity": s[0] === "foe" ? 0.4 : 0.5 }, g);
  /* the edge of what is possible */
  var ed = "";
  ML.E.forEach(function (e) {
    if (!!on[e.c[0]] !== !!on[e.c[1]]) ed += "M" + e.a[0] + " " + e.a[1] + "L" + e.b[0] + " " + e.b[1];
  });
  if (!ed) return;
  el("path", { d: ed, fill: "none", stroke: "#140e1e", "stroke-opacity": 0.55, "stroke-width": 5, "stroke-linecap": "round" }, g);
  el("path", { d: ed, fill: "none", stroke: s[0] === "foe" ? "#ff4a3a" : "#fff3cf", "stroke-width": s[0] === "foe" ? 3.2 : 2, "stroke-linecap": "round" }, g);
}
(function () {
  var f0 = fxHl;
  fxHl = function () {
    var r = f0.apply(this, arguments);
    if (ML.on) dimDraw();
    return r;
  };
})();
window.RealmMapDim = { st: DIMS };
