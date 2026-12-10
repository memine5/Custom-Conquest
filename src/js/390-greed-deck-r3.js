/* ===== Greed deck effects (round 3) ===== */
function capPos(o) {
  var n = homeIdx(o);
  return n >= 0 ? cells[n].p : null;
}
function chestG(L, x, y) {
  var g = el("g", {}, L);
  el(
    "rect",
    { x: x - 6, y: y - 2, width: 12, height: 8, rx: 1, fill: "#8b5e34", stroke: "#4a2f15", "stroke-width": 0.9 },
    g,
  );
  el(
    "path",
    {
      d: "M" + (x - 6) + " " + (y - 2) + " Q" + x + " " + (y - 9) + " " + (x + 6) + " " + (y - 2) + " Z",
      fill: "#a0703f",
      stroke: "#4a2f15",
      "stroke-width": 0.9,
    },
    g,
  );
  el(
    "rect",
    { x: x - 1.4, y: y - 3, width: 2.8, height: 3.4, fill: "#f1c40f", stroke: "#7d6608", "stroke-width": 0.5 },
    g,
  );
  el("line", { x1: x - 6, y1: y + 2, x2: x + 6, y2: y + 2, stroke: "#f1c40f", "stroke-width": 0.8 }, g);
  return g;
}
function chestFlight(L, a, b, dl) {
  var c = chestG(L, a[0], a[1]),
    dx = b[0] - a[0],
    dy = b[1] - a[1],
    h = Math.min(70, Math.hypot(dx, dy) * 0.4) + 12;
  c.style.transformBox = "fill-box";
  c.style.transformOrigin = "center";
  if (c.animate)
    c.animate(
      [
        { transform: "translate(0,0) scale(.3)", opacity: 0 },
        { transform: "translate(0,0) scale(1.2)", opacity: 1, offset: 0.12 },
        {
          transform:
            "translate(" + (dx * 0.5).toFixed(1) + "px," + (dy * 0.5 - h).toFixed(1) + "px) scale(1.4) rotate(-10deg)",
          opacity: 1,
          offset: 0.5,
        },
        { transform: "translate(" + dx.toFixed(1) + "px," + dy.toFixed(1) + "px) scale(1.1)", opacity: 1, offset: 0.9 },
        { transform: "translate(" + dx.toFixed(1) + "px," + dy.toFixed(1) + "px) scale(1)", opacity: 0 },
      ],
      { duration: 1500, delay: dl, easing: "ease-in-out", fill: "both" },
    );
  for (var i = 0; i < 4; i++) {
    var s = el(
      "text",
      { x: b[0] + rnd(-10, 10), y: b[1] + rnd(-12, 2), "text-anchor": "middle", style: "font-size:7px;fill:#ffe27a" },
      L,
    );
    s.textContent = "✦";
    s.animate &&
      s.animate([{ opacity: 0 }, { opacity: 1 }, { opacity: 0 }], {
        duration: 600,
        delay: dl + 1350 + i * 90,
        fill: "both",
      });
    (function (z) {
      setTimeout(function () {
        z.remove();
      }, dl + 2200);
    })(s);
  }
  setTimeout(function () {
    c.remove();
  }, dl + 1600);
}
var GSTEAL = { "greed-plunder": 1, "greed-trade-embargo": 1, "greed-tribute": 1, "greed-embezzlement": 1 };
function greedSpecial2(fx) {
  var L = pfxTop();
  if (!L || !G || reduceMo()) return;
  var cid = fx.cid,
    me = capPos(fx.k);
  if (GSTEAL[cid] && me)
    (fx.gl || []).forEach(function (o, i) {
      var c = capPos(o);
      if (c) coinFlight(L, c, me, Math.min(8, 3 + Math.round(((fx.gd && fx.gd[o]) || 3) / 2)), i * 250);
    });
  if (cid === "greed-interest") {
    var ca = homeIdx(fx.k);
    if (ca >= 0 && !fogged(ca)) {
      var p = cells[ca].p,
        g = el(
          "g",
          { transform: "translate(" + p[0] + " " + p[1] + ") scale(1.6) translate(" + -p[0] + " " + -p[1] + ")" },
          L,
        );
      setTimeout(function () {
        g.remove();
      }, 4600);
      graphFx(g, p[0], p[1], 0, true, "#2ecc71");
    }
  }
  if (cid === "greed-treasure-broker" && me)
    (fx.gw || []).forEach(function (o) {
      var c = capPos(o);
      if (!c) return;
      coinFlight(L, me, c, 10, 0);
      chestFlight(L, c, me, 1200);
    });
  if (cid === "greed-land-swap" && fx.acc && fx.q) {
    var a = cells[+fx.q.a],
      b = cells[+fx.q.b];
    deedPop(fx.k, +fx.q.pl);
    if (a && b) {
      shakeAbove(L, a.p[0], a.p[1], 1700);
      shakeAbove(L, b.p[0], b.p[1], 1850);
    }
  }
}

(function () {
  var B = PV_BLUE,
    R = PV_RED,
    two = { A: B, B: "#4a4a52", C: R };
  [
    ["greed-plunder", "Gold is plundered from the enemy's coffers."],
    ["greed-trade-embargo", "Border tolls pour gold into your treasury."],
    ["greed-tribute", "The defeated pay their tribute in gold."],
    ["greed-embezzlement", "Gold quietly slips out of the richest vault and into yours."],
  ].forEach(function (q) {
    PREVS[q[0]] = {
      cells: two,
      cap: "A",
      cap3: "C",
      toks: {},
      run: function (S) {
        var g = pvG(S);
        coinFlight(g, PV_C.C, PV_C.A, 6, 200);
        return 3000;
      },
      cap2: q[1],
    };
  });
  PREVS["greed-interest"] = {
    cells: { A: B, B: B, C: B },
    cap: "A",
    toks: {},
    run: function (S) {
      var g = pvG(S);
      graphFx(g, PV_C.B[0], PV_C.B[1] + 30, 0, true, "#2ecc71");
      return 3800;
    },
    cap2: "Your gold grows as the chart climbs.",
  };
  PREVS["greed-treasure-broker"] = {
    cells: two,
    cap: "A",
    cap3: "C",
    toks: {},
    run: function (S) {
      var g = pvG(S);
      coinFlight(g, PV_C.A, PV_C.C, 10, 100);
      chestFlight(g, PV_C.C, PV_C.A, 1300);
      return 3400;
    },
    cap2: "You pay the other player, and a treasure chest comes back to you.",
  };
})();
