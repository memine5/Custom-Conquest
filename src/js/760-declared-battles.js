/* ===== Declared battles =====
   From the moment enemy units share a space (in any phase) until that battle's first round is rolled,
   the space shows a crossed-swords icon above it (the swords clash now and then) and a soft pulsing outline.
   Clicking the icon during Combat opens the battle popup (Retreat / Reinforce / dice ...). */
var DECLSIG = "";
/* spaces with a declared, not yet started battle that this viewer may know about */
function declaredBattles() {
  var out = [];
  if (!G || !UI || UI.screen !== "game") return out;
  var ph = PH[G.ph];
  /* enemy units sharing a space (moved, summoned or placed there in any phase) declare a battle at once; it is fought in the Strike step */
  if (ph !== "Combat" && ph !== "Setup" && !sbFree()) {
    contested().forEach(function (n) {
      if (fogged(n)) return;
      var ow = [];
      G.units.forEach(function (u) {
        if (u.at === n && !u.dead && !u.cd && !hidU(u) && ow.indexOf(u.owner) < 0) ow.push(u.owner);
      });
      if (
        ow.some(function (a) {
          return ow.some(function (b) {
            return foe(a, b);
          });
        })
      )
        out.push({ at: n, live: 0 });
    });
  } else if (ph === "Combat" || sbFree()) {
    (G.battles || []).forEach(function (b) {
      if (b.done || b.round || !b.sides || b.sides.length < 2) return;
      if (b.sides.indexOf(acting) < 0 && (fogged(b.at) || (G.hideUnits && losVisFor(acting)[b.at] === undefined))) return;
      out.push({ at: b.at, live: 1 });
    });
  }
  return out;
}
function drawDeclared() {
  var svgE = document.getElementById("map");
  if (!svgE || !G) return;
  var list = declaredBattles(),
    sig = list
      .map(function (d) {
        return d.at + ":" + d.live;
      })
      .join(",");
  var old = document.getElementById("declbat");
  if (old && sig === DECLSIG) {
    /* same battles: keep the picture on top without replaying the clash and pulse */
    if (old !== svgE.lastChild) {
      old.setAttribute("class", "declstill");
      svgE.appendChild(old);
    }
    return;
  }
  DECLSIG = sig;
  if (old) old.remove();
  if (!list.length) return;
  var g = el("g", { id: "declbat" }, svgE);
  list.forEach(function (d) {
    var c = cells[d.at];
    if (!c) return;
    el("path", { d: c.d, class: "declpulse", style: "pointer-events:none" }, g);
  });
  list.forEach(function (d) {
    var c = cells[d.at],
      x = c.p[0],
      y = Math.max(16, c.p[1] - 26);
    if (!c) return;
    var ic = el(
      "g",
      {
        class: "declic",
        "data-at": d.at,
        transform: "translate(" + x + " " + y + ")",
        style: d.live ? "cursor:pointer" : "pointer-events:none",
      },
      g,
    );
    var t = document.createElementNS(NS, "title");
    t.textContent = "Declared battle at " + c.name + (d.live ? " — click for Retreat / Reinforce" : "");
    ic.appendChild(t);
    el("circle", { r: 12, fill: "#1a1206", "fill-opacity": 0.88, stroke: "#ffd877", "stroke-width": 1.6 }, ic);
    ["a", "b"].forEach(function (k) {
      var s = el("g", { class: "dsw dsw" + k }, ic);
      el("path", { d: "M0 -9 L1.6 -3 L1.6 3 L-1.6 3 L-1.6 -3 Z", fill: "#e9edf2", stroke: "#222", "stroke-width": 0.6 }, s);
      el("path", { d: "M-3.6 3.6 H3.6", stroke: "#ffd877", "stroke-width": 1.6, "stroke-linecap": "round" }, s);
      el("path", { d: "M0 3.6 V8", stroke: "#b07b3a", "stroke-width": 1.8, "stroke-linecap": "round" }, s);
    });
    el(
      "path",
      { class: "dspark", d: "M0 -7 L1.5 -1.5 L7 0 L1.5 1.5 L0 7 L-1.5 1.5 L-7 0 L-1.5 -1.5 Z", fill: "#fff6c8" },
      ic,
    );
    if (d.live)
      ic.addEventListener("click", function (ev) {
        ev.stopPropagation();
        try {
          camBattle(d.at);
        } catch (e) {}
        rwOpen(d.at);
      });
  });
}
(function () {
  var r0 = render;
  render = function () {
    var r = r0.apply(this, arguments);
    try {
      drawDeclared();
    } catch (e) {}
    return r;
  };
})();
