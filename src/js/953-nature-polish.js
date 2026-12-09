/* ===== Nature effects, reworked per size (request BU): each picture reads its tier (FXT.t: 1 Small, 2 Medium, 3 Big) =====
   Hand-made leaves, vines, thorns, roots, petals and rain. Small = the picture alone, Medium = a second layer of leaves and a
   ring of petals, Big = widest, with a dim and lingering leaf drift. Nature cards are hand-made, so the generic scale and extras
   (942) skip them. Hunted and Strangling Vines are drawn here too (they used to be a special case in mapFx).
   The flights of Forage / Scavenge, Bountiful Harvest, Locust Swarm and Whirlpool still come from natureSpecial (420). */
var FXNAT = {};
function fxnT() {
  return FXT ? FXT.t : 2;
}
var FXNGREEN = ["#2f8a4a", "#1e8449", "#4fc06c", "#6fcf7a"];
/* a leaf that spins and falls */
function fxnLeaves(g, x, y, n, spread, an, dl, fall) {
  for (var i = 0; i < n; i++) {
    var l = mfx(g, "path", { d: "M0 -5 Q4 -1 0 5 Q-4 -1 0 -5Z", fill: pk(FXNGREEN), opacity: 0, transform: "translate(" + (x + rnd(-spread, spread)).toFixed(1) + " " + (y - rnd(4, 18)).toFixed(1) + ")" });
    an(l, [{ opacity: 0 }, { opacity: 1, offset: 0.2 }, { opacity: 0, transform: "translate(" + (x + rnd(-spread * 1.3, spread * 1.3)).toFixed(1) + "px," + (y + rnd(fall * 0.5, fall)).toFixed(1) + "px) rotate(" + rnd(-260, 260).toFixed(0) + "deg)" }], { duration: rnd(1400, 2200), delay: (dl || 0) + i * 70, easing: "ease-in" });
  }
}
/* a vine that grows up from the ground with a few leaves */
function fxnVine(g, x, y, h, flip, an, dl) {
  var s = flip ? -1 : 1,
    d = "M" + x + " " + (y + 10) + " q" + 9 * s + " " + -h * 0.3 + " 0 " + -h * 0.5 + " q" + -9 * s + " " + -h * 0.25 + " 3 " + -h * 0.45,
    v = mfx(g, "path", { d: d, fill: "none", stroke: pk(["#2f8a4a", "#1e8449"]), "stroke-width": 3, "stroke-linecap": "round", pathLength: 1, "stroke-dasharray": 1, "stroke-dashoffset": 1, opacity: 0 });
  an(v, [{ opacity: 1, strokeDashoffset: 1 }, { opacity: 1, strokeDashoffset: 0, offset: 0.45 }, { opacity: 1, strokeDashoffset: 0, offset: 0.8 }, { opacity: 0, strokeDashoffset: 0 }], { duration: 1800, delay: dl || 0, easing: "ease-out" });
  for (var i = 0; i < 3; i++) {
    var lf = mfx(g, "ellipse", { cx: x + s * (3 + i * 2), cy: y - h * (0.15 + i * 0.22), rx: 3.4, ry: 1.7, fill: pk(FXNGREEN), opacity: 0 });
    an(lf, [{ opacity: 0, transform: "scale(.2)" }, { opacity: 1, transform: "scale(1)", offset: 0.4 }, { opacity: 0 }], { duration: 1500, delay: (dl || 0) + 500 + i * 160 });
  }
}
/* a ring of petals spreading out */
function fxnPetals(g, x, y, n, r, an, dl, cols) {
  for (var i = 0; i < n; i++) {
    var a = (i / n) * 6.2832,
      p = mfx(g, "ellipse", { cx: x, cy: y, rx: 3, ry: 1.7, fill: pk(cols || ["#f8b4d0", "#ffe08a", "#fff"]), opacity: 0 });
    an(p, [{ opacity: 0, transform: "translate(0,0) rotate(" + (a * 57.3 | 0) + "deg)" }, { opacity: 1, offset: 0.25 }, { opacity: 0, transform: "translate(" + (Math.cos(a) * r).toFixed(1) + "px," + (Math.sin(a) * r * 0.6).toFixed(1) + "px) rotate(" + ((a * 57.3 + 180) | 0) + "deg)" }], { duration: 1500, delay: (dl || 0) + i * 30, easing: "ease-out" });
  }
}
function fxnDim(g, an, dur) {
  var dim = mfx(g, "rect", { x: -9000, y: -9000, width: 18000, height: 18000, fill: "#06140a", opacity: 0 });
  an(dim, [{ opacity: 0 }, { opacity: 0.3, offset: 0.2 }, { opacity: 0.3, offset: 0.6 }, { opacity: 0 }], { duration: dur || 2400 });
}
/* dust and earth thrown up */
function fxnDust(g, x, y, n, spread, an, dl) {
  for (var i = 0; i < n; i++) {
    var d = mfx(g, "circle", { cx: x + rnd(-spread, spread), cy: y + rnd(0, 8), r: rnd(3, 6), fill: pk(["#8a6a3a", "#6a4a24", "#a88a58"]), opacity: 0 });
    an(d, [{ opacity: 0, transform: "scale(.3)" }, { opacity: 0.8, transform: "translate(0," + -rnd(6, 14).toFixed(0) + "px) scale(1)", offset: 0.3 }, { opacity: 0, transform: "translate(" + rnd(-12, 12).toFixed(0) + "px," + -rnd(20, 34).toFixed(0) + "px) scale(1.7)" }], { duration: rnd(1000, 1600), delay: (dl || 0) + i * 50, easing: "ease-out" });
  }
}
/* a small bush that rises from the ground */
function fxnBush(g, x, y, sc, an, dl) {
  var b = mfx(g, "g", { opacity: 0 });
  b.style.transformBox = "fill-box";
  b.style.transformOrigin = "50% 100%";
  [[-7, 4, 7], [7, 4, 7], [0, -2, 8.5]].forEach(function (c) {
    mfx(b, "circle", { cx: x + c[0] * sc, cy: y + c[1] * sc, r: c[2] * sc, fill: pk(["#2f8a4a", "#1e8449", "#3aa05a"]) });
  });
  mfx(b, "circle", { cx: x + 4 * sc, cy: y - 3 * sc, r: 1.6 * sc, fill: "#e2431f" });
  mfx(b, "circle", { cx: x - 4 * sc, cy: y + 2 * sc, r: 1.4 * sc, fill: "#e2431f" });
  an(b, [{ opacity: 0, transform: "scale(.2)" }, { opacity: 1, transform: "scale(1.15)", offset: 0.35 }, { opacity: 1, transform: "scale(1)", offset: 0.55 }, { opacity: 1, offset: 0.8 }, { opacity: 0 }], { duration: 2000, delay: dl || 0, easing: "ease-out" });
}
/* a dark storm cloud with rain and a lightning flash */
function fxnStorm(g, x, y, sc, an, dl) {
  var c = mfx(g, "g", { opacity: 0 });
  [[-9, 0, 8], [0, -4, 10], [10, 0, 8], [3, 3, 7]].forEach(function (a) {
    mfx(c, "circle", { cx: x + a[0] * sc, cy: y - 22 + a[1] * sc, r: a[2] * sc, fill: "#3a4658" });
  });
  an(c, [{ opacity: 0, transform: "translateY(-8px)" }, { opacity: 1, transform: "translateY(0)", offset: 0.25 }, { opacity: 1, offset: 0.8 }, { opacity: 0 }], { duration: 2000, delay: dl || 0 });
  for (var i = 0; i < 10 * sc; i++) {
    var rx = x + rnd(-16, 16) * sc,
      r = mfx(g, "line", { x1: rx, y1: y - 12, x2: rx - 2, y2: y - 5, stroke: "#9fd0f0", "stroke-width": 1.2, "stroke-linecap": "round", opacity: 0 });
    an(r, [{ opacity: 0, transform: "translateY(0)" }, { opacity: 0.9, offset: 0.2 }, { opacity: 0, transform: "translateY(" + (26 + rnd(0, 8)).toFixed(0) + "px)" }], { duration: rnd(500, 800), delay: (dl || 0) + 300 + i * 90 });
  }
  var bolt = mfx(g, "path", { d: "M" + x + " " + (y - 14) + " l-4 8 l5 1 l-4 9", fill: "none", stroke: "#fff6a8", "stroke-width": 2.2, "stroke-linejoin": "round", opacity: 0 });
  an(bolt, [{ opacity: 0 }, { opacity: 1, offset: 0.2 }, { opacity: 0, offset: 0.4 }, { opacity: 1, offset: 0.55 }, { opacity: 0 }], { duration: 600, delay: (dl || 0) + 800 });
}
/* cracks in the ground that split open */
function fxnCracks(g, x, y, n, len, an, dl) {
  for (var i = 0; i < n; i++) {
    var a = (i / n) * 6.2832 + rnd(-0.3, 0.3),
      p = mfx(g, "path", { d: "M" + x + " " + y + " l" + (Math.cos(a) * len * 0.5).toFixed(1) + " " + (Math.sin(a) * len * 0.3).toFixed(1) + " l" + rnd(-4, 4).toFixed(1) + " " + rnd(-3, 3).toFixed(1) + " l" + (Math.cos(a) * len * 0.5).toFixed(1) + " " + (Math.sin(a) * len * 0.3).toFixed(1), fill: "none", stroke: "#2a1a0a", "stroke-width": 2, "stroke-linecap": "round", pathLength: 1, "stroke-dasharray": 1, "stroke-dashoffset": 1, opacity: 0 });
    an(p, [{ opacity: 1, strokeDashoffset: 1 }, { opacity: 1, strokeDashoffset: 0, offset: 0.3 }, { opacity: 0.9, offset: 0.8 }, { opacity: 0 }], { duration: 1800, delay: (dl || 0) + i * 60, easing: "ease-out" });
  }
}
/* a thorn that stabs up from the ground */
function fxnThorns(g, x, y, n, an, dl) {
  for (var i = 0; i < n; i++) {
    var tx = x + (i - (n - 1) / 2) * 7 + rnd(-2, 2),
      t = mfx(g, "path", { d: "M" + (tx - 2.6) + " " + (y + 10) + " L" + tx + " " + (y - rnd(6, 12)) + " L" + (tx + 2.6) + " " + (y + 10) + "Z", fill: pk(["#4a3a1a", "#2f5a2a", "#5a4a24"]), opacity: 0 });
    t.style.transformBox = "fill-box";
    t.style.transformOrigin = "50% 100%";
    an(t, [{ opacity: 0, transform: "scaleY(.1)" }, { opacity: 1, transform: "scaleY(1.1)", offset: 0.3 }, { opacity: 1, transform: "scaleY(1)", offset: 0.7 }, { opacity: 0, transform: "scaleY(.7)" }], { duration: 1500, delay: (dl || 0) + i * 70, easing: "ease-out" });
  }
}
/* roots growing sideways along the ground */
function fxnRoots(g, x, y, n, len, an, dl) {
  for (var i = 0; i < n; i++) {
    var yy = y + (i - (n - 1) / 2) * 5,
      p = mfx(g, "path", { d: "M" + (x - len / 2) + " " + yy + " q" + len / 4 + " " + rnd(-6, 6).toFixed(1) + " " + len / 2 + " 0 t" + len / 2 + " 0", fill: "none", stroke: i % 2 ? "#6a4a24" : "#8a6a3a", "stroke-width": 2.6, "stroke-linecap": "round", pathLength: 1, "stroke-dasharray": 1, "stroke-dashoffset": 1, opacity: 0 });
    an(p, [{ opacity: 1, strokeDashoffset: 1 }, { opacity: 1, strokeDashoffset: 0, offset: 0.55 }, { opacity: 1, offset: 0.8 }, { opacity: 0 }], { duration: 2000, delay: (dl || 0) + i * 120, easing: "ease-out" });
  }
}
/* flat swirling water with foam */
function fxnSwirl(g, x, y, r, an, dl) {
  for (var i = 0; i < 3; i++) {
    var e = mfx(g, "ellipse", { cx: x, cy: y + 4, rx: r * (1 - i * 0.28), ry: r * (1 - i * 0.28) * 0.5, fill: "none", stroke: i % 2 ? "#cfeef6" : "#5aa8c8", "stroke-width": 2.2, "stroke-dasharray": "10 8", opacity: 0 });
    e.style.transformBox = "fill-box";
    e.style.transformOrigin = "center";
    an(e, [{ opacity: 0, transform: "rotate(0) scale(.4)" }, { opacity: 0.9, transform: "rotate(" + (180 + i * 60) + "deg) scale(1)", offset: 0.4 }, { opacity: 0, transform: "rotate(" + (420 + i * 80) + "deg) scale(.5)" }], { duration: 2000, delay: (dl || 0) + i * 160, easing: "ease-in-out" });
  }
}
function fxnLocusts(g, x, y, n, spread, an, dl) {
  for (var i = 0; i < n; i++) {
    var l = mfx(g, "ellipse", { cx: x + rnd(-spread, spread), cy: y + rnd(-14, 10), rx: 2.6, ry: 1.2, fill: pk(["#8a7a24", "#5a6a1a", "#a8982c"]), opacity: 0 });
    an(l, [{ opacity: 0, transform: "translate(" + -spread + "px,0)" }, { opacity: 1, offset: 0.2 }, { opacity: 1, transform: "translate(" + (spread * 0.3).toFixed(0) + "px," + rnd(-10, 10).toFixed(0) + "px)", offset: 0.7 }, { opacity: 0, transform: "translate(" + (spread * 1.2).toFixed(0) + "px," + rnd(-16, 16).toFixed(0) + "px)" }], { duration: rnd(1100, 1700), delay: (dl || 0) + i * 40, easing: "ease-in-out" });
  }
}
/* the layers every size adds */
function fxnLayers(g, x, y, an, t, dl, col) {
  fxnLeaves(g, x, y, [3, 8, 14][t - 1], [14, 22, 34][t - 1], an, dl || 100, [26, 34, 46][t - 1]);
  if (t >= 2) fxnPetals(g, x, y, [0, 10, 16][t - 1], [0, 34, 52][t - 1], an, (dl || 0) + 250, col);
}
var FXNATP = {
  "nature-forage": function (g, x, y, an) {
    var t = fxnT();
    fxnBush(g, x, y, 1, an, 0);
    fxnLayers(g, x, y, an, t);
  },
  "nature-scavenge": function (g, x, y, an) {
    var t = fxnT();
    fxnBush(g, x, y, 1, an, 0);
    fxnDust(g, x, y, 4, 12, an, 200);
    fxnLayers(g, x, y, an, t);
  },
  "nature-summon-storm": function (g, x, y, an) {
    var t = fxnT();
    fxnStorm(g, x, y, 1, an, 0);
    fxnLayers(g, x, y, an, t, 600);
  },
  "nature-root-bridge": function (g, x, y, an) {
    var t = fxnT();
    fxnRoots(g, x, y, 5, 40, an, 0);
    fxnLayers(g, x, y, an, t, 300);
  },
  "nature-sinkhole": function (g, x, y, an) {
    var t = fxnT(),
      h = mfx(g, "ellipse", { cx: x, cy: y + 4, rx: 4, ry: 2, fill: "#1a0f06", opacity: 0 });
    an(h, [{ opacity: 0, transform: "scale(.2)" }, { opacity: 1, transform: "scale(5)", offset: 0.35 }, { opacity: 1, transform: "scale(5)", offset: 0.8 }, { opacity: 0 }], { duration: 2000, easing: "ease-out" });
    fxnCracks(g, x, y + 4, 6, 40, an, 0);
    fxnDust(g, x, y, 8, 18, an, 150);
    fxnLayers(g, x, y, an, t, 400);
  },
  "nature-brambles": function (g, x, y, an) {
    var t = fxnT();
    fxnThorns(g, x, y, 7, an, 0);
    fxnVine(g, x - 10, y, 26, 0, an, 100);
    fxnVine(g, x + 10, y, 26, 1, an, 200);
    fxnLayers(g, x, y, an, t, 300);
  },
  "nature-ambush": function (g, x, y, an) {
    var t = fxnT();
    fxnLeaves(g, x, y, 12, 24, an, 0, 40);
    fxFlash(g, x, y, 22, an, 120, "#d8f6c8", 400);
    fxSparks(g, x, y, 10, an, 150, 36, ["#4fc06c", "#6fcf7a", "#2f8a4a"]);
    fxnDust(g, x, y, 6, 16, an, 200);
    fxnPetals(g, x, y, 10, 44, an, 250, ["#4fc06c", "#6fcf7a"]);
    if (t === 3) fxnDim(g, an, 2000);
  },
  "nature-bountiful-harvest": function (g, x, y, an) {
    var t = fxnT();
    fxnPetals(g, x, y, [8, 12, 18][t - 1], 30, an, 0, ["#ffe08a", "#f8b4d0", "#fff"]);
    fxCoins(g, x, y, [4, 7, 12][t - 1], an, 200);
    fxnLeaves(g, x, y, 4, 16, an, 100, 30);
  },
  "nature-locust-swarm": function (g, x, y, an) {
    var t = fxnT();
    fxnLocusts(g, x, y, [10, 20, 34][t - 1], [20, 32, 48][t - 1], an, 0);
    fxWisps(g, x, y, [2, 4, 7][t - 1], an, 100, 22, 24, ["#6a5a1a", "#8a7a24"]);
    if (t >= 2) fxnLeaves(g, x, y, 6, 30, an, 300, 34);
    if (t === 3) fxnDim(g, an, 2200);
  },
  "nature-whirlpool": function (g, x, y, an) {
    var t = fxnT();
    fxnSwirl(g, x, y, [18, 24, 32][t - 1], an, 0);
    fxWater(g, x, y, 26, an, 100);
    fxnLayers(g, x, y, an, t, 400, ["#cfeef6", "#9fd8e8"]);
  },
  "nature-verdant-growth": function (g, x, y, an, fx, si) {
    fxnDim(g, an, 2800);
    for (var i = 0; i < 9; i++) fxnVine(g, x + (i - 4) * 9, y, rnd(30, 52), i % 2, an, i * 90);
    fxnRoots(g, x, y, 5, 70, an, 100);
    fxnPetals(g, x, y, 22, 74, an, 500, ["#f8b4d0", "#ffe08a", "#fff", "#c8f08a"]);
    fxnLeaves(g, x, y, 22, 44, an, 300, 52);
    fxFlash(g, x, y, 30, an, 400, "#c8f8b0", 700);
    fxRing(g, x, y, 10, 90, an, 300, "#6fcf7a", 3, 1600);
    fxRing(g, x, y, 10, 120, an, 700, "#4fc06c", 2, 1800);
  },
  "nature-hunted": function (g, x, y, an) {
    var t = fxnT();
    natureNewBurst(g, x, y, an, "nature-hunted");
    fxnLeaves(g, x, y, 6, 20, an, 300, 28);
    if (t >= 2) fxnDust(g, x, y, 6, 20, an, 900);
  },
  "nature-strangling-vines": function (g, x, y, an) {
    var t = fxnT();
    natureNewBurst(g, x, y, an, "nature-strangling-vines");
    for (var i = 0; i < [2, 4, 6][t - 1]; i++) fxnVine(g, x + (i - ([2, 4, 6][t - 1] - 1) / 2) * 8, y + 4, rnd(26, 40), i % 2, an, i * 80);
    fxnLayers(g, x, y, an, t, 300);
  }
};
Object.keys(FXNATP).forEach(function (cid) {
  FXNAT[cid] = FXKIT[cid];
  FXKIT[cid] = FXNATP[cid];
  FXNOSC[cid] = 1;
});
window.RealmNaturePolish = { T: fxnT, picts: FXNATP, leaves: fxnLeaves };
