/* ===== Spark effects, reworked per size (request BP): each picture reads its tier (FXT.t: 1 Small, 2 Medium, 3 Big) =====
   Small is quick and simple, Medium adds a second layer, Big adds a lingering aftermath (scorch, heat shimmer, ash). */
function fxpT() {
  return FXT ? FXT.t : 2;
}
/* a scorch mark left on the ground */
function fxpScorch(g, x, y, r, an, dl) {
  var e = mfx(g, "ellipse", { cx: x, cy: y + 6, rx: r, ry: r * 0.5, fill: "#1a0f08", opacity: 0 });
  an(e, [{ opacity: 0, transform: "scale(.3)" }, { opacity: 0.7, transform: "scale(1)", offset: 0.15 }, { opacity: 0.6, offset: 0.7 }, { opacity: 0 }], { duration: 3000, delay: dl || 0, easing: "ease-out" });
}
/* wavy heat lines rising off the ground */
function fxpHeat(g, x, y, n, w, an, dl) {
  for (var i = 0; i < n; i++) {
    var px = x - w / 2 + (n > 1 ? (w * i) / (n - 1) : 0),
      p = mfx(g, "path", { d: "M" + px.toFixed(1) + " " + (y + 8) + "q5 -9 0 -18 q-5 -9 0 -18", fill: "none", stroke: "#ffcf7a", "stroke-width": 2, "stroke-linecap": "round", opacity: 0 });
    an(p, [{ opacity: 0, transform: "translateY(8px)" }, { opacity: 0.7, offset: 0.3 }, { opacity: 0, transform: "translateY(-18px)" }], { duration: 1700, delay: (dl || 0) + i * 120, easing: "ease-out" });
  }
}
/* ash drifting down */
function fxpAsh(g, x, y, n, spread, an, dl) {
  for (var i = 0; i < n; i++) {
    var a = mfx(g, "circle", { cx: x + rnd(-spread, spread), cy: y - rnd(10, 30), r: rnd(0.9, 1.8), fill: pk(["#8a8278", "#5a544c", "#b8b0a2"]), opacity: 0 });
    an(a, [{ opacity: 0, transform: "translate(0,0)" }, { opacity: 0.85, offset: 0.2 }, { opacity: 0, transform: "translate(" + rnd(-10, 10).toFixed(0) + "px," + rnd(24, 44).toFixed(0) + "px)" }], { duration: rnd(1600, 2600), delay: (dl || 0) + rnd(0, 700), easing: "ease-in" });
  }
}
var FXPSP = {
  "spark-ignite": function (g, x, y, an) {
    var t = fxpT();
    fxFlash(g, x, y, 14 + t * 6, an, 0, "#fff3b0", 400);
    fxFlames(g, x, y, [2, 4, 6][t - 1], [1.1, 1.2, 1.5][t - 1], an, 100, [6, 12, 18][t - 1], [1300, 1600, 2000][t - 1]);
    fxEmbers(g, x, y, [8, 12, 20][t - 1], an, 300, 14, [36, 50, 70][t - 1]);
    if (t >= 2) fxRing(g, x, y, 8, 40, an, 150, "#ff8a2a", 3, 800);
    if (t === 3) {
      fxpHeat(g, x, y, 4, 36, an, 500);
      fxpScorch(g, x, y, 24, an, 200);
    }
  },
  "spark-hurl-torch": function (g, x, y, an) {
    var t = fxpT(),
      q = fxNearUnit(x, y);
    fxTorch(g, q[0], q[1], x, y, an, 0);
    fxFlash(g, x, y, 12 + t * 4, an, 820, "#ffe08a", 350);
    fxFlames(g, x, y, [2, 5, 7][t - 1], [0.9, 1.1, 1.4][t - 1], an, 850, [8, 14, 20][t - 1], 1500);
    fxSparks(g, x, y, [6, 12, 20][t - 1], an, 850, [20, 32, 46][t - 1]);
    if (t >= 2) fxRing(g, x, y, 8, 38, an, 880, "#ff8a2a", 3, 800);
    if (t === 3) fxpScorch(g, x, y, 22, an, 900);
  },
  "spark-wildfire": function (g, x, y, an, fx) {
    var t = fxpT();
    fxFlash(g, x, y, 24, an, 0, "#ffe08a", 450);
    fxFlames(g, x, y, [3, 5, 7][t - 1], [1, 1.2, 1.5][t - 1], an, 100, 12, 1500);
    fxRing(g, x, y, 10, [44, 62, 84][t - 1], an, 100, "#ff8a2a", 3, 1000);
    if (t >= 2) fxRing(g, x, y, 10, [0, 80, 120][t - 1], an, 350, "#ffd27a", 2, 1100);
    fxSparks(g, x, y, [8, 16, 26][t - 1], an, 150, [40, 54, 76][t - 1]);
    fxEmbers(g, x, y, [6, 12, 18][t - 1], an, 300, 16, 40);
    if (t === 3) fxpAsh(g, x, y, 10, 40, an, 500);
  },
  "spark-scorched-earth": function (g, x, y, an, fx) {
    var t = fxpT(),
      rn = fx && fx.at && fx.at[0];
    if (cells[rn])
      fxRegLand(rn).forEach(function (q, i) {
        if (fogged(q)) return;
        var cp = cells[q].p,
          hp = fxHouseAt(q),
          h = fxBurntShape(fxMk, g, cp[0] + hp[0], cp[1] + hp[1], 1);
        h.style.transformBox = "view-box";
        h.style.transformOrigin = cp[0] + hp[0] + "px " + (cp[1] + hp[1]) + "px";
        an(h, [{ opacity: 0, transform: h.getAttribute("transform") + " translate(0,6px) scale(.2)" }, { opacity: 1, transform: h.getAttribute("transform"), offset: 0.4 }, { opacity: 1, transform: h.getAttribute("transform") }], { duration: 3000, delay: 150 + i * 120, easing: "ease-out" });
        fxEmbers(g, cp[0], cp[1], 3 + t * 2, an, 250 + i * 90, 14, 28);
        if (t >= 2) fxLava(g, cp[0], cp[1], an, 200 + i * 90, 18);
        if (t === 3) fxpAsh(g, cp[0], cp[1], 6, 24, an, 400 + i * 90);
      });
    fxLava(g, x, y, an, 0, [18, 26, 34][t - 1]);
    fxEmbers(g, x, y, [5, 9, 14][t - 1], an, 200, 18, 36);
    fxWisps(g, x, y, [2, 3, 5][t - 1], an, 300, 10, 28, ["#4a443e", "#6a645c"]);
    if (t === 3) fxpScorch(g, x, y, 30, an, 100);
  },
  "spark-wall-of-fire": function (g, x, y, an, fx, si) {
    var t = fxpT(),
      o = fxOther(fx, si);
    if (o && si === 0) fxFlameLine(g, x, y, o[0], o[1], an, 0);
    fxFlames(g, x, y, [2, 4, 6][t - 1], [1, 1.4, 1.8][t - 1], an, 150, 12, 1600);
    fxEmbers(g, x, y, [4, 8, 14][t - 1], an, 300, 14, [30, 50, 70][t - 1]);
    if (t >= 2) fxSparks(g, x, y, 10, an, 400, 40);
    if (t === 3) fxpHeat(g, x, y, 5, 44, an, 500);
  },
  "spark-firestorm": function (g, x, y, an, fx) {
    var t = fxpT();
    for (var i = 0; i < [5, 9, 15][t - 1]; i++) {
      var fx0 = x + rnd(-28, 28),
        r = mfx(g, "path", { d: "M0 -6C3 -2 4 1 2 3.5C1 5 -1 5 -2 3.5C-4 1 -3 -2 0 -6Z", fill: "#ff7a1a", opacity: 0 });
      anim_(an, r, [{ opacity: 1, transform: "translate(" + fx0 + "px," + (y - 56) + "px)" }, { opacity: 1, transform: "translate(" + (fx0 + 8) + "px," + (y + 8) + "px)", offset: 0.8 }, { opacity: 0, transform: "translate(" + (fx0 + 8) + "px," + (y + 8) + "px)" }], 1100, rnd(0, 900));
    }
    var rn2 = fx && fx.at && fx.at[0];
    if (cells[rn2])
      fxRegLand(rn2).forEach(function (q, j) {
        if (fogged(q)) return;
        var cp = cells[q].p;
        fxFlames(g, cp[0], cp[1], [2, 3, 4][t - 1], [0.7, 0.85, 1][t - 1], an, 250 + j * 90, 12, 1700);
        fxEmbers(g, cp[0], cp[1], 4, an, 350 + j * 90, 12, 26);
        if (t === 3) fxWisps(g, cp[0], cp[1], 2, an, 500 + j * 90, 10, 34, ["#4a443e", "#6a645c"]);
      });
    fxFlames(g, x, y, [3, 5, 7][t - 1], [0.9, 1.1, 1.4][t - 1], an, 300, 18, 1600);
    fxSparks(g, x, y, [8, 14, 24][t - 1], an, 500, [26, 36, 56][t - 1]);
    fxWisps(g, x, y, [2, 3, 5][t - 1], an, 500, 14, 36, ["#4a443e", "#6a645c"]);
  },
  "spark-ember-trap": function (g, x, y, an) {
    var t = fxpT();
    fxFlash(g, x, y, 12 + t * 5, an, 0, "#ffe08a", 350);
    fxEmbers(g, x, y, [6, 10, 18][t - 1], an, 100, 8, [24, 34, 52][t - 1]);
    if (t >= 2) {
      fxFlames(g, x, y, [0, 3, 5][t - 1], 1, an, 150, 10, 1300);
      fxRing(g, x, y, 8, 40, an, 100, "#ff8a2a", 3, 800);
    }
    if (t === 3) fxpScorch(g, x, y, 20, an, 200);
  },
  "spark-rising-heat": function (g, x, y, an) {
    var t = fxpT();
    fxpHeat(g, x, y, [3, 5, 7][t - 1], [30, 44, 60][t - 1], an, 0);
    fxFlames(g, x, y + 4, [2, 3, 5][t - 1], [0.6, 0.7, 0.9][t - 1], an, 200, 16, 1400);
    if (t >= 2) fxEmbers(g, x, y, 10, an, 300, 18, 40);
    if (t === 3) fxRing(g, x, y, 10, 70, an, 200, "#ffcf7a", 2, 1400);
  },
  "spark-kindle": function (g, x, y, an) {
    var t = fxpT();
    fxFlames(g, x, y, [2, 3, 5][t - 1], [0.8, 0.9, 1.1][t - 1], an, 0, 10, 1400);
    fxCoins(g, x, y - 4, [2, 3, 6][t - 1], an, 300);
    if (t >= 2) fxEmbers(g, x, y, 8, an, 200, 12, 44);
    if (t === 3) fxRing(g, x, y, 8, 50, an, 250, "#ffe08a", 3, 900);
  },
  "spark-volcanic-fumes": function (g, x, y, an) {
    var t = fxpT();
    fxFlash(g, x, y, 12 + t * 4, an, 0, "#f3e38a", 350);
    fxWisps(g, x, y, [4, 7, 11][t - 1], an, 100, 12, [30, 40, 56][t - 1], ["#8a8a3a", "#a9a040", "#5a5a30"]);
    fxEmbers(g, x, y, [4, 6, 12][t - 1], an, 200, 10, 30);
    if (t >= 2) fxFlames(g, x, y, t === 2 ? 2 : 4, 1, an, 400, 10, 1300);
    if (t === 3) fxRing(g, x, y, 8, 54, an, 150, "#ff8a2a", 3, 900);
  },
  "spark-smouldering-ruins": function (g, x, y, an) {
    var t = fxpT();
    fxWisps(g, x, y - 10, [3, 6, 9][t - 1], an, 0, 14, [24, 30, 44][t - 1], ["#5a554f", "#7a746c", "#3a3632"]);
    fxEmbers(g, x, y, [6, 12, 20][t - 1], an, 100, 16, 40);
    fxFlames(g, x, y, [1, 2, 4][t - 1], 0.7, an, 900, 8, 1200);
    fxpAsh(g, x, y, [4, 8, 14][t - 1], 22, an, 100);
    if (t === 3) fxpScorch(g, x, y, 26, an, 200);
  },
  "spark-backflash": function (g, x, y, an) {
    var t = fxpT();
    fxRing(g, x, y, 8, [36, 50, 70][t - 1], an, 0, "#ff8a2a", 4, 900);
    if (t >= 2) fxRing(g, x, y, 8, [0, 70, 100][t - 1], an, 150, "#ffe08a", 3, 1000);
    fxFlash(g, x, y, 14 + t * 4, an, 250, "#ffe08a", 450);
    fxFlames(g, x, y, [2, 4, 6][t - 1], [1, 1.2, 1.5][t - 1], an, 300, 12, 1400);
    fxSparks(g, x, y, [8, 14, 24][t - 1], an, 300, [30, 44, 64][t - 1]);
  },
  "spark-napalm": function (g, x, y, an) {
    var t = fxpT();
    for (var i = 0; i < [5, 8, 13][t - 1]; i++) {
      var a = rnd(0, 6.28),
        d = rnd(10, 30),
        b = mfx(g, "circle", { cx: x, cy: y - 20, r: rnd(2.5, 4.5), fill: "#ff7a1a", opacity: 0 });
      anim_(an, b, [{ opacity: 1, transform: "translate(0,0)" }, { opacity: 1, transform: "translate(" + (Math.cos(a) * d).toFixed(0) + "px," + (Math.sin(a) * d * 0.5 + 24).toFixed(0) + "px)", offset: 0.5 }, { opacity: 0.3, transform: "translate(" + (Math.cos(a) * d).toFixed(0) + "px," + (Math.sin(a) * d * 0.5 + 28).toFixed(0) + "px)" }], 1000, i * 40);
    }
    var pool = mfx(g, "ellipse", { cx: x, cy: y + 6, rx: [20, 28, 38][t - 1], ry: [10, 14, 19][t - 1], fill: "#c83a08", opacity: 0 });
    anim_(an, pool, [{ opacity: 0, transform: "scale(.2)" }, { opacity: 0.8, transform: "scale(1)", offset: 0.4 }, { opacity: 0 }], 2200, 500);
    fxFlames(g, x, y, [3, 6, 9][t - 1], [1, 1.2, 1.5][t - 1], an, 600, 20, 1600);
    fxBlast(g, x - 12, y, [0.5, 0.8, 1][t - 1], an, 900);
    if (t >= 2) fxBlast(g, x + 12, y, [0.5, 0.8, 1][t - 1], an, 1150);
    if (t === 3) fxpScorch(g, x, y, 34, an, 1000);
  },
};
/* Fireball keeps its flight from the capital; its size and aftermath follow the tier */
(function () {
  var fb = FXKIT["spark-fireball"];
  FXPSP["spark-fireball"] = function (g, x, y, an, fx, si) {
    var t = fxpT();
    fb(g, x, y, an, fx, si);
    var cap = fxCapital(fx && fx.k),
      from = cap >= 0 && cells[cap].p[0] !== x ? cells[cap].p : fxNearUnit(x, y),
      T = Math.min(1100, 500 + Math.hypot(x - from[0], y - from[1]) * 2.2);
    if (t === 1 && si === 0) fxFlash(g, x, y, 10, an, T + 60, "#ffb02e", 300);
    if (t >= 2 && si === 0) fxRing(g, x, y, 10, 70, an, T + 80, "#ffe08a", 3, 900);
    if (t === 3) {
      fxpScorch(g, x, y, si === 0 ? 30 : 20, an, T + 150);
      if (si === 0) fxpHeat(g, x, y, 5, 44, an, T + 600);
    }
  };
})();
Object.keys(FXPSP).forEach(function (id) {
  FXKIT[id] = FXPSP[id];
  FXNOSC[id] = 1;
});
/* the sizes a card can play: its sheet size, plus the others its rules can produce */
function fxPlays(cid) {
  var b = FXTIERS[cid] || 2,
    s = {};
  s[b] = 1;
  if (FXSPACES[cid]) s[1] = s[2] = s[3] = 1;
  if (FXCAST[cid]) {
    s[1] = 1;
    s[2] = 1;
  }
  if (fxIsLasting(cid)) s[3] = 1;
  return Object.keys(s)
    .map(Number)
    .sort();
}
window.RealmSparkPolish = { plays: fxPlays, FXPSP: FXPSP };
