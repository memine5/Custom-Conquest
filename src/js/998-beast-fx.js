/* ===== Beast card effects on the map (request FA): tribal, jungle, stalking predator, Aztec =====
   One hand-made picture per card, read from the tier (FXT.t: 1 Small, 2 Medium, 3 Big): Small = the picture alone, Medium adds
   a second layer (leaves, dust, eyes), Big adds a dim and more of everything. Ids are in FXNOSC (no generic scale/extras). */
var BSAMB = "#ffb21e",
  BSOCH = "#e08a2d",
  BSRED = "#b5472a",
  BSBLD = "#9e1a10";
function bsT() {
  return FXT ? FXT.t : 2;
}
/* a paw print: a pad and four toes */
function bsPaw(g, x, y, rot, an, dl, col) {
  var p = mfx(g, "g", { opacity: 0, transform: "translate(" + x.toFixed(1) + " " + y.toFixed(1) + ") rotate(" + rot + ")" });
  mfx(p, "ellipse", { cx: 0, cy: 3, rx: 4.4, ry: 3.6, fill: col || "#3a2412" });
  [[-4.6, -2.2], [-1.6, -4.6], [1.6, -4.6], [4.6, -2.2]].forEach(function (t) {
    mfx(p, "ellipse", { cx: t[0], cy: t[1], rx: 1.6, ry: 2, fill: col || "#3a2412" });
  });
  an(p, [{ opacity: 0 }, { opacity: 0.9, offset: 0.15 }, { opacity: 0.9, offset: 0.65 }, { opacity: 0 }], { duration: 1500, delay: dl || 0, easing: "linear" });
}
/* paw prints walking along a curve from (x0,y0) to (x,y) */
function bsTrail(g, x0, y0, x, y, n, an, dl) {
  var a = Math.atan2(y - y0, x - x0) * 57.3 + 90;
  for (var i = 0; i < n; i++) {
    var u = i / Math.max(1, n - 1),
      side = i % 2 ? 4 : -4;
    bsPaw(g, x0 + (x - x0) * u + Math.cos(a / 57.3) * side, y0 + (y - y0) * u + Math.sin(a / 57.3) * side, a, an, (dl || 0) + i * 110);
  }
}
/* three claw slashes drawn at once */
function bsClaw(g, x, y, sc, an, dl, col) {
  for (var i = 0; i < 3; i++) {
    var o = (i - 1) * 9 * sc,
      p = mfx(g, "path", { d: "M" + (x - 16 * sc + o) + " " + (y - 20 * sc) + " L" + (x + 12 * sc + o) + " " + (y + 22 * sc), fill: "none", stroke: col || "#f2e2b8", "stroke-width": 3.2 * sc, "stroke-linecap": "round", opacity: 0, pathLength: 1, "stroke-dasharray": 1, "stroke-dashoffset": 1 });
    an(p, [{ opacity: 1, strokeDashoffset: 1 }, { opacity: 1, strokeDashoffset: 0, offset: 0.25 }, { opacity: 1, strokeDashoffset: 0, offset: 0.6 }, { opacity: 0, strokeDashoffset: 0 }], { duration: 1300, delay: dl || 0, easing: "ease-out" });
  }
}
/* an Aztec stepped glyph (a small stepped pyramid with a centre dot) */
function bsGlyph(g, x, y, sc, an, dl, col) {
  var d = "M" + (x - 14 * sc) + " " + (y + 10 * sc) + " h" + 28 * sc + " v" + -6 * sc + " h" + -5 * sc + " v" + -6 * sc + " h" + -5 * sc + " v" + -6 * sc + " h" + -8 * sc + " v" + 6 * sc + " h" + -5 * sc + " v" + 6 * sc + " h" + -5 * sc + " z",
    p = mfx(g, "path", { d: d, fill: "none", stroke: col || BSOCH, "stroke-width": 2 * sc, "stroke-linejoin": "round", opacity: 0, pathLength: 1, "stroke-dasharray": 1, "stroke-dashoffset": 1 });
  an(p, [{ opacity: 1, strokeDashoffset: 1 }, { opacity: 1, strokeDashoffset: 0, offset: 0.4 }, { opacity: 1, offset: 0.75 }, { opacity: 0 }], { duration: 1500, delay: dl || 0, easing: "ease-out" });
}
/* drum-skin ripples: rings spreading from the space */
function bsDrum(g, x, y, r, n, an, dl) {
  for (var i = 0; i < n; i++) {
    var e = mfx(g, "ellipse", { cx: x, cy: y + 3, rx: r, ry: r * 0.55, fill: "none", stroke: pk([BSOCH, "#f2c46a"]), "stroke-width": 2.4, opacity: 0 });
    e.style.transformBox = "fill-box";
    e.style.transformOrigin = "center";
    an(e, [{ opacity: 0.9, transform: "scale(.2)" }, { opacity: 0, transform: "scale(1.5)" }], { duration: 900, delay: (dl || 0) + i * 260, easing: "ease-out" });
  }
}
/* blood: drops flicked out */
function bsBlood(g, x, y, n, spread, an, dl) {
  for (var i = 0; i < n; i++) {
    var a = rnd(0, 6.28),
      d = rnd(spread * 0.4, spread),
      c = mfx(g, "circle", { cx: x, cy: y, r: rnd(1.4, 3.2), fill: pk([BSBLD, "#c0392b", "#7a0f08"]), opacity: 0 });
    an(c, [{ opacity: 0, transform: "translate(0,0) scale(.4)" }, { opacity: 1, transform: "translate(" + (Math.cos(a) * d * 0.5).toFixed(0) + "px," + (Math.sin(a) * d * 0.5).toFixed(0) + "px) scale(1)", offset: 0.25 }, { opacity: 0, transform: "translate(" + (Math.cos(a) * d).toFixed(0) + "px," + (Math.sin(a) * d + 8).toFixed(0) + "px) scale(.7)" }], { duration: rnd(800, 1300), delay: (dl || 0) + rnd(0, 120), easing: "ease-out" });
  }
}
/* a pair of amber eyes glinting in a dark patch */
function bsEyes(g, x, y, sc, an, dl) {
  var d = mfx(g, "ellipse", { cx: x, cy: y, rx: 20 * sc, ry: 9 * sc, fill: "#0b1208", opacity: 0 });
  an(d, [{ opacity: 0 }, { opacity: 0.75, offset: 0.2 }, { opacity: 0.75, offset: 0.75 }, { opacity: 0 }], { duration: 1500, delay: dl || 0 });
  [-7, 7].forEach(function (o) {
    var e = mfx(g, "ellipse", { cx: x + o * sc, cy: y, rx: 3 * sc, ry: 1.7 * sc, fill: BSAMB, opacity: 0 });
    an(e, [{ opacity: 0 }, { opacity: 1, offset: 0.2 }, { opacity: 0.1, offset: 0.3 }, { opacity: 1, offset: 0.4 }, { opacity: 1, offset: 0.75 }, { opacity: 0 }], { duration: 1500, delay: (dl || 0) + 80 });
  });
}
function bsDim(g, an, dur) {
  var dim = mfx(g, "rect", { x: -9000, y: -9000, width: 18000, height: 18000, fill: "#0b1208", opacity: 0 });
  an(dim, [{ opacity: 0 }, { opacity: 0.35, offset: 0.2 }, { opacity: 0.35, offset: 0.65 }, { opacity: 0 }], { duration: dur || 2400 });
}
function bsLayers(g, x, y, an, t, dl) {
  if (t >= 2) fxnLeaves(g, x, y, [0, 6, 12][t - 1], [0, 22, 34][t - 1], an, dl || 200, [0, 28, 40][t - 1]);
  if (t >= 2) fxnDust(g, x, y, [0, 4, 8][t - 1], 14, an, (dl || 0) + 300);
}
var FXBEAST = {
  "beast-pack-instinct": function (g, x, y, an) {
    var t = bsT();
    bsEyes(g, x, y - 4, 1.2, an, 0);
    bsEyes(g, x - 22, y + 8, 0.8, an, 250);
    bsEyes(g, x + 22, y + 8, 0.8, an, 400);
    bsLayers(g, x, y, an, t);
  },
  "beast-call-of-the-wild": function (g, x, y, an) {
    var t = bsT();
    bsTrail(g, x - 34, y + 22, x, y, 4, an, 0);
    bsTrail(g, x + 34, y + 22, x, y, 4, an, 120);
    bsTrail(g, x, y - 34, x, y, 4, an, 240);
    fxnLeaves(g, x, y, 6, 20, an, 900, 26);
    bsLayers(g, x, y, an, t, 900);
  },
  "beast-prowl": function (g, x, y, an) {
    var t = bsT(),
      s = mfx(g, "ellipse", { cx: x - 40, cy: y + 4, rx: 22, ry: 8, fill: "#0b1208", opacity: 0 });
    an(s, [{ opacity: 0, transform: "translate(0,0)" }, { opacity: 0.85, transform: "translate(20px,0)", offset: 0.3 }, { opacity: 0.85, transform: "translate(60px,0)", offset: 0.7 }, { opacity: 0, transform: "translate(80px,0)" }], { duration: 1500 });
    bsEyes(g, x, y, 1, an, 500);
    bsClaw(g, x + 4, y, 0.8, an, 900);
    bsLayers(g, x, y, an, t, 900);
  },
  "beast-trapper-s-cache": function (g, x, y, an) {
    var jw = [mfx(g, "path", { d: "M" + (x - 12) + " " + y + " q12 -16 24 0", fill: "none", stroke: "#8a8f94", "stroke-width": 3, opacity: 0 }), mfx(g, "path", { d: "M" + (x - 12) + " " + y + " q12 16 24 0", fill: "none", stroke: "#8a8f94", "stroke-width": 3, opacity: 0 })];
    jw[0].style.transformBox = jw[1].style.transformBox = "fill-box";
    jw[0].style.transformOrigin = "50% 100%";
    jw[1].style.transformOrigin = "50% 0%";
    an(jw[0], [{ opacity: 1, transform: "rotate(-40deg)" }, { opacity: 1, transform: "rotate(-40deg)", offset: 0.3 }, { opacity: 1, transform: "rotate(0)", offset: 0.4 }, { opacity: 1, offset: 0.75 }, { opacity: 0 }], { duration: 1400 });
    an(jw[1], [{ opacity: 1, transform: "rotate(40deg)" }, { opacity: 1, transform: "rotate(40deg)", offset: 0.3 }, { opacity: 1, transform: "rotate(0)", offset: 0.4 }, { opacity: 1, offset: 0.75 }, { opacity: 0 }], { duration: 1400 });
    fxnLeaves(g, x, y, 4, 14, an, 500, 22);
    var gl = mfx(g, "circle", { cx: x + 10, cy: y - 10, r: 2.4, fill: "#ffe08a", opacity: 0 });
    an(gl, [{ opacity: 0, transform: "scale(.2)" }, { opacity: 1, transform: "scale(1.6)", offset: 0.5 }, { opacity: 0, transform: "scale(.4)" }], { duration: 900, delay: 700 });
  },
  "beast-tame-the-brood": function (g, x, y, an) {
    bsDrum(g, x, y, 24, 2, an, 0);
    bsGlyph(g, x, y - 2, 1, an, 200);
  },
  "beast-monster-hunter-s-creed": function (g, x, y, an) {
    var t = bsT();
    for (var i = 0; i < 3; i++) {
      var l = mfx(g, "path", { d: "M" + (x - 12 + i * 12) + " " + (y - 10) + " l" + 3 * (i - 1) + " 22", fill: "none", stroke: BSRED, "stroke-width": 3.4, "stroke-linecap": "round", opacity: 0, pathLength: 1, "stroke-dasharray": 1, "stroke-dashoffset": 1 });
      an(l, [{ opacity: 1, strokeDashoffset: 1 }, { opacity: 1, strokeDashoffset: 0, offset: 0.3 }, { opacity: 1, offset: 0.75 }, { opacity: 0 }], { duration: 1500, delay: i * 120 });
    }
    bsGlyph(g, x, y - 18, 0.8, an, 300, BSAMB);
    bsLayers(g, x, y, an, t, 400);
  },
  "beast-lair-sense": function (g, x, y, an) {
    fxEye(g, x, y - 2, 0.8, an, 0, BSAMB);
    for (var i = 0; i < 3; i++) {
      var w = mfx(g, "path", { d: "M" + (x - 18 + i * 18) + " " + (y + 14) + " q6 -8 0 -16 q-6 -8 0 -16", fill: "none", stroke: "#cfe6c0", "stroke-width": 2, "stroke-linecap": "round", opacity: 0 });
      an(w, [{ opacity: 0, transform: "translate(0,6px)" }, { opacity: 0.8, transform: "translate(0,0)", offset: 0.35 }, { opacity: 0, transform: "translate(0,-10px)" }], { duration: 1500, delay: 300 + i * 160 });
    }
  },
  "beast-unleash-the-pack": function (g, x, y, an, fx, si) {
    var t = bsT();
    if (!si) bsDim(g, an, 2600);
    var l = mfx(g, "rect", { x: x - 12, y: y - 14, width: 12, height: 26, fill: "#6e6a60", stroke: "#3a372f", "stroke-width": 2, opacity: 0 }),
      r = mfx(g, "rect", { x: x, y: y - 14, width: 12, height: 26, fill: "#6e6a60", stroke: "#3a372f", "stroke-width": 2, opacity: 0 });
    an(l, [{ opacity: 1, transform: "translateX(0)" }, { opacity: 1, transform: "translateX(0)", offset: 0.3 }, { opacity: 1, transform: "translateX(-12px)", offset: 0.5 }, { opacity: 0, transform: "translateX(-12px)" }], { duration: 2200 });
    an(r, [{ opacity: 1, transform: "translateX(0)" }, { opacity: 1, transform: "translateX(0)", offset: 0.3 }, { opacity: 1, transform: "translateX(12px)", offset: 0.5 }, { opacity: 0, transform: "translateX(12px)" }], { duration: 2200 });
    for (var i = 0; i < 6; i++) {
      var sh = mfx(g, "ellipse", { cx: x, cy: y, rx: 7, ry: 3.4, fill: "#0b1208", opacity: 0 }),
        a = (i / 6) * 6.28;
      an(sh, [{ opacity: 0, transform: "translate(0,0) scale(.4)" }, { opacity: 0.9, transform: "translate(" + (Math.cos(a) * 14).toFixed(0) + "px," + (Math.sin(a) * 8).toFixed(0) + "px) scale(1)", offset: 0.35 }, { opacity: 0, transform: "translate(" + (Math.cos(a) * 56).toFixed(0) + "px," + (Math.sin(a) * 30).toFixed(0) + "px) scale(1)" }], { duration: 1700, delay: 700 + i * 70, easing: "ease-out" });
      bsEyes(g, x + Math.cos(a) * 30, y + Math.sin(a) * 18, 0.5, an, 1000 + i * 70);
    }
    bsDrum(g, x, y, 34, 3, an, 500);
    bsLayers(g, x, y, an, t, 800);
  },
  "beast-beastbreaker": function (g, x, y, an) {
    var t = bsT();
    bsClaw(g, x, y, 1.6, an, 0);
    bsBlood(g, x, y, 8, 34, an, 250);
    bsLayers(g, x, y, an, t, 500);
  },
  "beast-scent-trail": function (g, x, y, an) {
    bsTrail(g, x - 40, y + 14, x + 22, y - 6, 6, an, 0);
    var d = mfx(g, "path", { d: "M" + (x - 40) + " " + (y + 14) + " q20 -16 40 -8 t22 2", fill: "none", stroke: "#c9c2a0", "stroke-width": 1.6, "stroke-dasharray": "2 4", opacity: 0 });
    an(d, [{ opacity: 0 }, { opacity: 0.8, offset: 0.4 }, { opacity: 0 }], { duration: 1600, delay: 200 });
  },
  "beast-hidden-nest": function (g, x, y, an) {
    var t = bsT(),
      n = mfx(g, "g", { opacity: 0 });
    n.style.transformBox = "fill-box";
    n.style.transformOrigin = "50% 100%";
    mfx(n, "ellipse", { cx: x, cy: y + 4, rx: 15, ry: 6, fill: "#6a4a24", stroke: "#3a2412", "stroke-width": 1.4 });
    for (var i = 0; i < 6; i++) mfx(n, "path", { d: "M" + (x - 14 + i * 5.5) + " " + (y + 4) + " l" + rnd(-4, 4).toFixed(1) + " -9", stroke: "#8a6a3a", "stroke-width": 1.4, fill: "none" });
    mfx(n, "ellipse", { cx: x - 4, cy: y, rx: 3, ry: 4, fill: "#f2e6c8" });
    mfx(n, "ellipse", { cx: x + 5, cy: y, rx: 3, ry: 4, fill: "#e8d9b0" });
    an(n, [{ opacity: 0, transform: "scale(.2)" }, { opacity: 1, transform: "scale(1.1)", offset: 0.3 }, { opacity: 1, transform: "scale(1)", offset: 0.4 }, { opacity: 1, offset: 0.75 }, { opacity: 0 }], { duration: 1900 });
    bsLayers(g, x, y, an, t, 300);
  },
  "beast-trophy-pelts": function (g, x, y, an) {
    var p = mfx(g, "path", { d: "M" + (x - 12) + " " + (y - 10) + " l24 0 l-4 22 l-8 -4 l-8 4 z", fill: "#a0642a", stroke: "#5a3818", "stroke-width": 1.6, opacity: 0 });
    an(p, [{ opacity: 0, transform: "translateY(-10px)" }, { opacity: 1, transform: "translateY(0)", offset: 0.3 }, { opacity: 1, offset: 0.7 }, { opacity: 0 }], { duration: 1600 });
    for (var i = 0; i < 5; i++) {
      var c = mfx(g, "circle", { cx: x + rnd(-8, 8), cy: y - 14, r: 2.6, fill: "#f2c94c", stroke: "#a57a10", "stroke-width": 0.8, opacity: 0 });
      an(c, [{ opacity: 0, transform: "translateY(0)" }, { opacity: 1, transform: "translateY(8px)", offset: 0.3 }, { opacity: 0, transform: "translateY(28px)" }], { duration: 1100, delay: 400 + i * 110, easing: "ease-in" });
    }
  },
  "beast-tribal-drums": function (g, x, y, an) {
    bsDrum(g, x, y, 22, 3, an, 0);
    bsGlyph(g, x, y - 2, 1, an, 100, BSRED);
    for (var i = 0; i < 2; i++) {
      var st = mfx(g, "path", { d: "M" + (x - 16 + i * 32) + " " + (y - 20) + " l8 14", stroke: "#7a4a1d", "stroke-width": 2.6, "stroke-linecap": "round", fill: "none", opacity: 0 });
      an(st, [{ opacity: 0, transform: "rotate(-20deg)" }, { opacity: 1, transform: "rotate(10deg)", offset: 0.2 }, { opacity: 1, transform: "rotate(-10deg)", offset: 0.35 }, { opacity: 1, transform: "rotate(10deg)", offset: 0.5 }, { opacity: 0 }], { duration: 1200, delay: i * 120 });
    }
  },
  "beast-bloodscent": function (g, x, y, an, fx) {
    var t = bsT(),
      gd = ((fx && fx.x && fx.x.gd) || []).filter(function (n) {
        return cells[n];
      });
    /* a red scent ribbon from the target group to every space with one of your allied guardians */
    gd.forEach(function (n, i) {
      var x1 = cells[n].p[0],
        y1 = cells[n].p[1],
        mx = (x + x1) / 2 + (y1 - y) * 0.18,
        my = (y + y1) / 2 - (x1 - x) * 0.18,
        r = mfx(g, "path", { d: "M" + x1 + " " + y1 + " Q" + mx.toFixed(1) + " " + my.toFixed(1) + " " + x + " " + y, fill: "none", stroke: BSBLD, "stroke-width": 3, "stroke-linecap": "round", opacity: 0, pathLength: 1, "stroke-dasharray": 1, "stroke-dashoffset": 1 });
      an(r, [{ opacity: 0.9, strokeDashoffset: 1 }, { opacity: 0.9, strokeDashoffset: 0, offset: 0.45 }, { opacity: 0.9, offset: 0.8 }, { opacity: 0 }], { duration: 1800, delay: i * 140, easing: "ease-out" });
    });
    bsEyes(g, x + 4, y - 4, 1, an, 900);
    bsBlood(g, x, y, 6, 24, an, 1100);
    bsLayers(g, x, y, an, t, 900);
  }
};
Object.keys(FXBEAST).forEach(function (cid) {
  FXKIT[cid] = FXBEAST[cid];
  FXNOSC[cid] = 1;
});
window.RealmBeastMapFx = { T: bsT, picts: FXBEAST };
