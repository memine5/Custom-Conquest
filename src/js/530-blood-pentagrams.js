/* ===== Blood pentagrams: a blood-red summoning circle with a pentagram is drawn under every Blood effect (map + codex previews) ===== */
var BPDL = 780;
function bloodPenta(L, x, y, R, dl, dur, flat) {
  dl = dl || 0;
  dur = dur || 2600;
  var g = mfx(L, "g", { "pointer-events": "none" }),
    gg = mfx(g, "g", {});
  gg.setAttribute("transform", "translate(" + x + " " + y + ") scale(1 " + (flat ? 0.45 : 1) + ")");
  var rot = mfx(gg, "g", {});
  [g, rot].forEach(function (e) {
    e.style.transformBox = "fill-box";
    e.style.transformOrigin = "center";
  });
  var sw = Math.max(0.9, R * 0.085),
    glow = mfx(rot, "circle", { cx: 0, cy: 0, r: R * 1.04, fill: "#8b0000", "fill-opacity": 0.18 }),
    c1 = mfx(rot, "circle", { cx: 0, cy: 0, r: R, fill: "none", stroke: "#c0392b", "stroke-width": sw }),
    c2 = mfx(rot, "circle", { cx: 0, cy: 0, r: R * 0.84, fill: "none", stroke: "#c0392b", "stroke-width": sw * 0.55 }),
    d = "";
  for (var k = 0; k <= 5; k++) {
    var a = ((-90 + k * 144) * Math.PI) / 180;
    d += (k ? "L" : "M") + (Math.cos(a) * R * 0.84).toFixed(2) + " " + (Math.sin(a) * R * 0.84).toFixed(2);
  }
  var st = mfx(rot, "path", {
    d: d,
    fill: "none",
    stroke: "#ff3b2a",
    "stroke-width": sw * 0.9,
    "stroke-linejoin": "round",
  });
  for (var k = 0; k < 5; k++) {
    var a2 = ((-90 + k * 72) * Math.PI) / 180;
    mfx(rot, "circle", {
      cx: Math.cos(a2) * R * 0.92,
      cy: Math.sin(a2) * R * 0.92,
      r: Math.max(0.6, R * 0.06),
      fill: "#ff6b5a",
    });
  }
  [
    [c1, 2 * Math.PI * R, 0, 0.1],
    [c2, 2 * Math.PI * R * 0.84, 0.03, 0.13],
    [st, R * 0.84 * 1.902 * 5, 0.09, 0.22],
  ].forEach(function (q) {
    var e = q[0],
      len = q[1];
    e.style.strokeDasharray = len.toFixed(1);
    sAn(
      e,
      [
        { strokeDashoffset: len, opacity: 1 },
        { strokeDashoffset: len, opacity: 1, offset: q[2] },
        { strokeDashoffset: 0, opacity: 1, offset: q[3] },
        { strokeDashoffset: 0, opacity: 1 },
      ],
      { duration: dur, delay: dl, easing: "linear" },
    );
  });
  sAn(
    g,
    [
      { opacity: 0, transform: "scale(.85)", filter: "none" },
      { opacity: 1, transform: "scale(1)", offset: 0.06 },
      { opacity: 1, filter: "none", offset: 0.2 },
      { opacity: 1, filter: "drop-shadow(0 0 3px #ff2a1a)", offset: 0.27 },
      { opacity: 0.95, filter: "drop-shadow(0 0 1.5px #ff2a1a)", offset: 0.75 },
      { opacity: 0, transform: "scale(1.08)", filter: "none" },
    ],
    { duration: dur, delay: dl, easing: "ease-out" },
  );
  sAn(rot, [{ transform: "rotate(0)" }, { transform: "rotate(40deg)" }], {
    duration: dur,
    delay: dl,
    easing: "linear",
  });
  sAn(glow, [{ opacity: 0 }, { opacity: 0, offset: 0.2 }, { opacity: 1, offset: 0.28 }, { opacity: 0 }], {
    duration: dur,
    delay: dl,
    easing: "linear",
  });
  sRm(g, dl + dur + 100);
  return g;
}
try {
  var _mfxB = mapFx;
  mapFx = function (fx) {
    try {
      if (fx && !reduceMo() && G) {
        var c = cardById(fx.cid);
        if (c && c.deck === "blood") {
          var L = polLayer(),
            ns = (fx.at || []).slice();
          if (fx.q) {
            [fx.q.at, fx.q.to].forEach(function (v) {
              if (v !== undefined && v !== null && ns.indexOf(+v) < 0 && ns.indexOf(String(v)) < 0) ns.push(+v);
            });
          }
          if (L)
            ns.filter(function (n) {
              return cells[n] && !fogged(n);
            })
              .slice(0, 6)
              .forEach(function (n, si) {
                bloodPenta(L, cells[n].p[0], cells[n].p[1] + 14, 38, si * 150, 3400, 1);
              });
          var self = this,
            args = arguments;
          setTimeout(function () {
            try {
              _mfxB.apply(self, args);
            } catch (e) {}
          }, BPDL);
          return;
        }
      }
    } catch (e) {}
    return _mfxB.apply(this, arguments);
  };
} catch (e) {}
try {
  var BPC = { "blood-blood-gate": ["C", "A"], "blood-fresh-meat": ["A"] };
  Object.keys(PREVS).forEach(function (id) {
    if (id.indexOf("blood-") !== 0 || !PREVS[id] || !PREVS[id].run) return;
    var P = PREVS[id],
      r0 = P.run;
    P.run = function (S) {
      (BPC[id] || ["B"]).forEach(function (k, i) {
        try {
          S.tmp.push(bloodPenta(S.fx, PV_C[k][0], PV_C[k][1] + 10, 20, i * 900, 3400, 1));
        } catch (e) {}
      });
      var sv = S.svg;
      setTimeout(function () {
        if (!sv.isConnected) return;
        try {
          P._d = r0(S) || 4000;
        } catch (e) {}
      }, BPDL);
      return (P._d || 4600) + BPDL;
    };
  });
} catch (e) {}
