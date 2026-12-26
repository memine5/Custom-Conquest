/* ===== Momentum effects, reworked per size (request BY): each picture reads its tier (FXT.t: 1 Small, 2 Medium, 3 Big) =====
   Hand-made speed lines, chevrons, dust, after-images and flashes in the blue-white Momentum colours. Small = the picture alone,
   Medium = a second layer (chevron burst and a ring), Big = widest, with a dim and shock rings. Momentum cards are hand-made,
   so the generic scale and extras (942) skip them. The camera pieces (Change of Plans, Taxes flights, the vibrating token) come
   from mfsSpecial (440) and stay as they are. */
var FXMOM = {};
var FXMC = ["#85c1e9", "#aed6f1", "#ffffff", "#5dade2"];
function fxmT() {
  return FXT ? FXT.t : 2;
}
/* speed lines streaking across (dir 1 = right, -1 = left) */
function fxmLines(g, x, y, n, len, an, dl, dir) {
  dir = dir || 1;
  for (var i = 0; i < n; i++) {
    var yy = y + rnd(-20, 20),
      l = mfx(g, "line", { x1: x - dir * 28, y1: yy, x2: x - dir * (28 - len * rnd(0.6, 1.1)), y2: yy, stroke: pk(FXMC), "stroke-width": rnd(1.4, 2.6), "stroke-linecap": "round", opacity: 0 });
    an(l, [{ transform: "translateX(" + -dir * 18 + "px)", opacity: 0 }, { opacity: 0.95, offset: 0.3 }, { transform: "translateX(" + dir * 56 + "px)", opacity: 0 }], { duration: 650, delay: (dl || 0) + i * 70, easing: "ease-in" });
  }
}
/* chevrons that fly out (dir 1 = right, -1 = left) */
function fxmChev(g, x, y, n, sc, an, dl, dir, col) {
  dir = dir || 1;
  for (var i = 0; i < n; i++) {
    var gx = x + (i - (n - 1) / 2) * 9 * sc,
      c = mfx(g, "path", { transform: "translate(" + gx.toFixed(1) + " " + y + ")", d: "M" + -5 * dir * sc + " " + -7 * sc + " L" + 3 * dir * sc + " 0 L" + -5 * dir * sc + " " + 7 * sc, fill: "none", stroke: col || "#85c1e9", "stroke-width": 3, "stroke-linecap": "round", "stroke-linejoin": "round", opacity: 0 }),
      /* the animated shape sits inside a translated group so the script animation does not reset its position */
      w = mfx(g, "g", {});
    w.appendChild(c);
    c.removeAttribute("transform");
    w.setAttribute("transform", "translate(" + gx.toFixed(1) + " " + y + ")");
    an(c, [{ opacity: 0, transform: "translateX(0)" }, { opacity: 1, offset: 0.25 }, { opacity: 0, transform: "translateX(" + dir * 40 + "px)" }], { duration: 800, delay: (dl || 0) + i * 90, easing: "ease-out" });
  }
}
/* dust kicked up along the ground */
function fxmDust(g, x, y, n, spread, an, dl) {
  for (var i = 0; i < n; i++) {
    var d = mfx(g, "circle", { cx: x + rnd(-spread, spread), cy: y + rnd(2, 10), r: rnd(3, 6), fill: pk(["#d8d2c4", "#bfb8a8", "#e8e2d4"]), opacity: 0 });
    an(d, [{ opacity: 0, transform: "scale(.3)" }, { opacity: 0.7, transform: "translate(0,-4px) scale(1)", offset: 0.3 }, { opacity: 0, transform: "translate(" + rnd(-14, 14).toFixed(0) + "px," + -rnd(10, 22).toFixed(0) + "px) scale(1.8)" }], { duration: rnd(900, 1400), delay: (dl || 0) + i * 55, easing: "ease-out" });
  }
}
/* a faint after-image of a unit left behind */
function fxmGhost(g, x, y, dx, an, dl) {
  var e = mfx(g, "circle", { cx: x, cy: y, r: 9, fill: "#85c1e9", opacity: 0 });
  an(e, [{ opacity: 0, transform: "translate(0,0)" }, { opacity: 0.55, offset: 0.2 }, { opacity: 0, transform: "translate(" + dx + "px,0) scale(.6)" }], { duration: 900, delay: dl || 0, easing: "ease-out" });
}
function fxmDim(g, an, dur) {
  var dim = mfx(g, "rect", { x: -9000, y: -9000, width: 18000, height: 18000, fill: "#07121e", opacity: 0 });
  an(dim, [{ opacity: 0 }, { opacity: 0.3, offset: 0.2 }, { opacity: 0.3, offset: 0.6 }, { opacity: 0 }], { duration: dur || 2400 });
}
/* the size's extra layers: Medium = a chevron burst and a ring, Big = + a dim and a second ring with sparks */
function fxmLayers(g, x, y, an, t, dl) {
  if (t < 2) return;
  fxmChev(g, x, y, 3, 1, an, dl || 200, 1);
  fxRing(g, x, y, 8, 44, an, (dl || 200) + 100, "#85c1e9", 3, 900);
  if (t === 3) {
    fxmDim(g, an, 2400);
    fxRing(g, x, y, 8, 76, an, (dl || 200) + 350, "#ffffff", 2, 1200);
    fxSparks(g, x, y, 12, an, (dl || 200) + 250, 50, ["#ffffff", "#aed6f1", "#85c1e9"]);
  }
}
var FXMOMP = {
  "momentum-sprint": function (g, x, y, an) {
    var t = fxmT();
    fxmLines(g, x, y, [6, 9, 12][t - 1], 20, an, 0, 1);
    fxmDust(g, x - 14, y, [3, 5, 8][t - 1], 16, an, 100);
    fxmChev(g, x, y, 2, 1, an, 150, 1);
    fxmLayers(g, x, y, an, t, 350);
  },
  "momentum-bullet-time": function (g, x, y, an) {
    var t = fxmT();
    for (var i = 0; i < 3; i++) fxRing(g, x, y, 6, 20 + i * 12 + t * 6, an, i * 280, "#aed6f1", 2, 1400);
    for (var k = 0; k < 12; k++) {
      var a = (k / 12) * 6.2832,
        tk = mfx(g, "line", { x1: x + Math.cos(a) * 22, y1: y + Math.sin(a) * 22, x2: x + Math.cos(a) * 27, y2: y + Math.sin(a) * 27, stroke: "#ffffff", "stroke-width": 1.6, "stroke-linecap": "round", opacity: 0 });
      an(tk, [{ opacity: 0 }, { opacity: 0.95, offset: 0.1 + k * 0.05 }, { opacity: 0.2 }], { duration: 1600, delay: 200 });
    }
    var hd = mfx(g, "line", { x1: x, y1: y, x2: x, y2: y - 18, stroke: "#85c1e9", "stroke-width": 2.4, "stroke-linecap": "round", opacity: 0 });
    hd.style.transformBox = "view-box";
    hd.style.transformBox = "view-box";
    hd.style.transformOrigin = x + "px " + y + "px";
    an(hd, [{ opacity: 1, transform: "rotate(0deg)" }, { opacity: 1, transform: "rotate(540deg)" }], { duration: 1600, delay: 200, easing: "cubic-bezier(.2,.7,.3,1)" });
    fxmLayers(g, x, y, an, t, 500);
  },
  "momentum-blink": function (g, x, y, an) {
    var t = fxmT();
    fxmGhost(g, x - 16, y, -12, an, 0);
    fxFlash(g, x, y, 16 + t * 5, an, 0, "#ffffff", 500);
    fxFlash(g, x + 22, y - 4, 12 + t * 4, an, 260, "#aed6f1", 500);
    fxSparks(g, x + 22, y - 4, [6, 10, 14][t - 1], an, 280, 30, ["#ffffff", "#aed6f1"]);
    fxmLayers(g, x, y, an, t, 300);
  },
  "momentum-strafe": function (g, x, y, an) {
    var t = fxmT();
    for (var i = 0; i < [3, 4, 6][t - 1]; i++) {
      var yy = y + (i - 1.5) * 8,
        l = mfx(g, "line", { x1: x - 26, y1: yy - 8, x2: x - 8, y2: yy + 8, stroke: pk(FXMC), "stroke-width": 2, "stroke-linecap": "round", opacity: 0 });
      an(l, [{ opacity: 0, transform: "translate(-12px,-8px)" }, { opacity: 1, offset: 0.3 }, { opacity: 0, transform: "translate(44px,28px)" }], { duration: 600, delay: i * 70, easing: "ease-in" });
    }
    fxmDust(g, x + 10, y + 6, [3, 5, 7][t - 1], 14, an, 200);
    fxmLayers(g, x, y, an, t, 300);
  },
  "momentum-clean-break": function (g, x, y, an) {
    var t = fxmT(),
      s = mfx(g, "path", { d: "M" + (x - 30) + " " + (y + 14) + " L" + (x + 30) + " " + (y - 14), stroke: "#ffffff", "stroke-width": 3, "stroke-linecap": "round", fill: "none", opacity: 0, pathLength: 1, "stroke-dasharray": 1, "stroke-dashoffset": 1 });
    an(s, [{ opacity: 1, strokeDashoffset: 1 }, { opacity: 1, strokeDashoffset: 0, offset: 0.35 }, { opacity: 0, strokeDashoffset: 0 }], { duration: 700, easing: "ease-out" });
    fxmLines(g, x, y, [4, 6, 9][t - 1], 18, an, 150, 1);
    fxSparks(g, x, y, [5, 8, 12][t - 1], an, 200, 28, ["#ffffff", "#aed6f1"]);
    fxmLayers(g, x, y, an, t, 350);
  },
  "momentum-rapid-retreat": function (g, x, y, an) {
    var t = fxmT();
    fxmChev(g, x, y, [3, 4, 5][t - 1], 1, an, 0, -1);
    fxmLines(g, x, y, [5, 7, 10][t - 1], 20, an, 100, -1);
    fxmDust(g, x + 14, y, [3, 5, 7][t - 1], 14, an, 200);
    fxmLayers(g, x, y, an, t, 350);
  },
  "momentum-preemptive-strike": function (g, x, y, an) {
    var t = fxmT();
    fxFlash(g, x, y, 14 + t * 5, an, 0, "#ffffff", 400);
    for (var i = 0; i < [6, 8, 10][t - 1]; i++) {
      var a = (i / [6, 8, 10][t - 1]) * 6.2832,
        r = mfx(g, "line", { x1: x + Math.cos(a) * 6, y1: y + Math.sin(a) * 6, x2: x + Math.cos(a) * 24, y2: y + Math.sin(a) * 24, stroke: pk(FXMC), "stroke-width": 2.2, "stroke-linecap": "round", opacity: 0 });
      an(r, [{ opacity: 0, transform: "scale(.4)" }, { opacity: 1, offset: 0.25 }, { opacity: 0, transform: "scale(1.5)" }], { duration: 650, delay: 80, easing: "ease-out" });
      r.style.transformBox = "fill-box";
      r.style.transformOrigin = "center";
    }
    fxmChev(g, x, y, 2, 1, an, 100, 1);
    fxmLayers(g, x, y, an, t, 300);
  },
  "momentum-flanking-maneuvers": function (g, x, y, an) {
    var t = fxmT();
    [-1, 1].forEach(function (s, j) {
      var p = mfx(g, "path", { d: "M" + (x + s * 34) + " " + (y - 26) + " Q" + (x + s * 30) + " " + (y + 4) + " " + x + " " + y, fill: "none", stroke: "#85c1e9", "stroke-width": 2.6, "stroke-linecap": "round", opacity: 0, pathLength: 1, "stroke-dasharray": 1, "stroke-dashoffset": 1 });
      an(p, [{ opacity: 1, strokeDashoffset: 1 }, { opacity: 1, strokeDashoffset: 0, offset: 0.5 }, { opacity: 0, strokeDashoffset: 0 }], { duration: 1000, delay: j * 120, easing: "ease-out" });
    });
    fxFlash(g, x, y, 14 + t * 4, an, 550, "#ffffff", 450);
    fxmLayers(g, x, y, an, t, 450);
  },
  "momentum-rapid-deployment": function (g, x, y, an) {
    var t = fxmT();
    for (var i = 0; i < [2, 3, 5][t - 1]; i++) {
      var fx0 = x + (i - ([2, 3, 5][t - 1] - 1) / 2) * 16,
        fl = mfx(g, "g", { opacity: 0 });
      mfx(fl, "line", { x1: fx0, y1: y + 8, x2: fx0, y2: y - 14, stroke: "#e8e2d4", "stroke-width": 1.8, "stroke-linecap": "round" });
      mfx(fl, "path", { d: "M" + fx0 + " " + (y - 14) + " l11 4 l-11 4Z", fill: pk(["#5dade2", "#85c1e9"]) });
      fl.style.transformBox = "fill-box";
      fl.style.transformOrigin = "50% 100%";
      an(fl, [{ opacity: 0, transform: "translateY(10px) scale(.3)" }, { opacity: 1, transform: "translateY(0) scale(1.1)", offset: 0.3 }, { opacity: 1, transform: "scale(1)", offset: 0.7 }, { opacity: 0 }], { duration: 1700, delay: i * 130, easing: "ease-out" });
    }
    fxmDust(g, x, y + 4, [4, 6, 9][t - 1], 22, an, 100);
    fxmLayers(g, x, y, an, t, 400);
  },
  "momentum-taxes": function (g, x, y, an) {
    var t = fxmT();
    fxCoins(g, x, y, [3, 5, 8][t - 1], an, 0);
    fxRing(g, x, y, 6, 30, an, 100, "#f1c40f", 2, 800);
    fxmChev(g, x, y, 2, 0.8, an, 200, 1, "#f1c40f");
    fxmLayers(g, x, y, an, t, 350);
  },
  "momentum-momentum": function (g, x, y, an) {
    var t = fxmT();
    fxmChev(g, x, y, [3, 4, 6][t - 1], 1.2, an, 0, 1);
    fxmLines(g, x, y, [6, 9, 12][t - 1], 22, an, 0, 1);
    fxmDust(g, x - 12, y, [3, 5, 8][t - 1], 16, an, 150);
    fxFlash(g, x + 14, y, 12 + t * 4, an, 450, "#ffffff", 450);
    fxmLayers(g, x, y, an, t, 350);
  },
  "momentum-forced-march": function (g, x, y, an) {
    var t = fxmT();
    for (var i = 0; i < [3, 4, 6][t - 1]; i++) {
      var fx0 = x - 24 + i * 12,
        fp = mfx(g, "ellipse", { cx: fx0, cy: y + (i % 2 ? 4 : -2), rx: 3.6, ry: 5.4, fill: "#6a5a44", opacity: 0 });
      an(fp, [{ opacity: 0, transform: "scale(.4)" }, { opacity: 0.9, transform: "scale(1)", offset: 0.15 }, { opacity: 0, transform: "scale(1)" }], { duration: 1200, delay: i * 140, easing: "ease-out" });
      fxmDust(g, fx0, y + 4, 2, 6, an, i * 140 + 40);
    }
    fxmLines(g, x, y, [3, 5, 7][t - 1], 16, an, 100, 1);
    fxmLayers(g, x, y, an, t, 450);
  },
  "momentum-evasive-maneuvers": function (g, x, y, an) {
    var t = fxmT();
    fxmGhost(g, x, y, -14, an, 0);
    fxmGhost(g, x, y, 14, an, 120);
    var s = mfx(g, "path", { d: "M" + x + " " + (y - 12) + " l10 4 v8 q0 8 -10 12 q-10 -4 -10 -12 v-8Z", fill: "none", stroke: "#aed6f1", "stroke-width": 2.2, opacity: 0 });
    an(s, [{ opacity: 0, transform: "scale(.4)" }, { opacity: 1, transform: "scale(1)", offset: 0.25 }, { opacity: 0, transform: "scale(1.2)" }], { duration: 1000, delay: 200, easing: "ease-out" });
    s.style.transformBox = "fill-box";
    s.style.transformOrigin = "center";
    fxmLines(g, x, y, [3, 5, 7][t - 1], 14, an, 100, -1);
    fxmLayers(g, x, y, an, t, 350);
  },
  "momentum-change-of-plans": function (g, x, y, an) {
    var t = fxmT();
    [0, 1].forEach(function (j) {
      var a = mfx(g, "path", { d: "M" + (x - 16) + " " + y + " a16 16 0 0 1 28 -9 M" + (x + 12) + " " + (y - 14) + " l0 6 l-6 -1", fill: "none", stroke: "#85c1e9", "stroke-width": 2.6, "stroke-linecap": "round", "stroke-linejoin": "round", opacity: 0 });
      if (j) a.setAttribute("transform", "rotate(180 " + x + " " + y + ")");
      an(a, [{ opacity: 0 }, { opacity: 1, offset: 0.25 }, { opacity: 0 }], { duration: 1200, delay: j * 120, easing: "ease-out" });
    });
    fxFlash(g, x, y, 12 + t * 4, an, 500, "#ffffff", 450);
    fxmLayers(g, x, y, an, t, 500);
  }
};
Object.keys(FXMOMP).forEach(function (cid) {
  FXMOM[cid] = FXKIT[cid];
  FXKIT[cid] = FXMOMP[cid];
  FXNOSC[cid] = 1;
});
window.RealmMomentumPolish = { T: fxmT, picts: FXMOMP };
