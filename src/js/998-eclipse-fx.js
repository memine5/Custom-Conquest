/* ===== Eclipse card effects on the map (request FH): sun and moon themed =====
   One hand-made picture per card, read from the tier (FXT.t: 1 Small, 2 Medium, 3 Big): Small = the picture alone, Medium adds rings
   and sparks, Big adds a dim and more of everything. Day pictures are crimson-gold, Night pictures silver-indigo, like the tarot cards of the draw and discard (fx.x.n = 1 is set when the card is
   played, in 998-eclipse-deck.js). Solar Flare's size follows its hits. Ids are in FXNOSC (no generic scale/extras). */
var ECG = ["#ffe9c0", "#f6c860", "#d6405a"],
  ECB = ["#eef2ff", "#9aa6d8", "#6a74c4"];
function ecT() {
  return FXT ? FXT.t : 1;
}
function ecCols(fx) {
  return fx && fx.x && fx.x.n ? ECB : ECG;
}
function ecRings(g, x, y, r, n, an, dl, col) {
  for (var i = 0; i < n; i++) {
    var e = mfx(g, "circle", { cx: x, cy: y, r: r, fill: "none", stroke: col, "stroke-width": 2.4, opacity: 0 });
    an(e, [{ opacity: 0.9, transform: "scale(.2)" }, { opacity: 0, transform: "scale(2)" }], { duration: 1000, delay: (dl || 0) + i * 220, easing: "ease-out" });
  }
}
function ecSparks(g, x, y, n, an, dl, cols) {
  for (var i = 0; i < n; i++) {
    var a = rnd(0, 6.28),
      d = rnd(18, 44),
      e = mfx(g, "circle", { cx: x, cy: y, r: rnd(1.4, 2.8), fill: pk(cols), opacity: 0 });
    an(e, [{ opacity: 1, transform: "translate(0,0)" }, { opacity: 0, transform: "translate(" + (Math.cos(a) * d).toFixed(0) + "px," + (Math.sin(a) * d).toFixed(0) + "px)" }], { duration: 900, delay: (dl || 0) + i * 40, easing: "ease-out" });
  }
}
function night0(fx) {
  return !!(fx && fx.x && fx.x.n);
}
/* tarot border: Day = a ring of straight and wavy rays like the sun card, Night = sparkle stars on a crescent arc like the moon card */
function ecTarotRing(g, x, y, an, dl, night, t) {
  var i,
    n = 16,
    R = t === 3 ? 34 : 28,
    col = night ? ECB : ECG;
  for (i = 0; i < n; i++) {
    var a = (i / n) * 6.283,
      c1 = Math.cos(a),
      s1 = Math.sin(a),
      e;
    if (night) {
      if (i % 2) continue;
      e = mfx(g, "path", { d: "M" + (x + c1 * R).toFixed(1) + " " + (y + s1 * R - 4).toFixed(1) + " l1.2 2.8 l2.8 1.2 l-2.8 1.2 l-1.2 2.8 l-1.2 -2.8 l-2.8 -1.2 l2.8 -1.2z", fill: col[0], opacity: 0 });
    } else if (i % 2 === 0) {
      e = mfx(g, "path", { d: "M" + (x + c1 * (R - 6) - s1 * 2).toFixed(1) + " " + (y + s1 * (R - 6) + c1 * 2).toFixed(1) + " L" + (x + c1 * (R + 4)).toFixed(1) + " " + (y + s1 * (R + 4)).toFixed(1) + " L" + (x + c1 * (R - 6) + s1 * 2).toFixed(1) + " " + (y + s1 * (R - 6) - c1 * 2).toFixed(1) + "Z", fill: col[1], opacity: 0 });
    } else {
      e = mfx(g, "path", { d: "M" + (x + c1 * (R - 6)).toFixed(1) + " " + (y + s1 * (R - 6)).toFixed(1) + " q" + (-s1 * 4).toFixed(1) + " " + (c1 * 4).toFixed(1) + " " + (c1 * 5).toFixed(1) + " " + (s1 * 5).toFixed(1) + " t" + (c1 * 5).toFixed(1) + " " + (s1 * 5).toFixed(1), fill: "none", stroke: col[2], "stroke-width": 1.8, "stroke-linecap": "round", opacity: 0 });
    }
    an(e, [{ opacity: 0, transform: "scale(.5)" }, { opacity: 1, transform: "scale(1)", offset: 0.3 }, { opacity: 1, offset: 0.7 }, { opacity: 0, transform: "scale(1.15)" }], { duration: 1300, delay: dl + i * 18, easing: "ease-out" });
  }
}
function ecDim(g, an, col) {
  var dim = mfx(g, "rect", { x: -9000, y: -9000, width: 18000, height: 18000, fill: col || "#0a0d33", opacity: 0 });
  an(dim, [{ opacity: 0 }, { opacity: 0.35, offset: 0.2 }, { opacity: 0.35, offset: 0.65 }, { opacity: 0 }], { duration: 2200 });
}
/* what a higher tier adds to every picture */
function ecLayers(g, x, y, an, t, dl, cols, si) {
  if (t >= 2) {
    ecRings(g, x, y, 14, t === 3 ? 3 : 2, an, dl || 0, cols[1]);
    ecSparks(g, x, y, t === 3 ? 14 : 6, an, (dl || 0) + 150, cols);
    ecTarotRing(g, x, y, an, (dl || 0) + 100, cols === ECB, t);
  }
  if (t === 3 && !si) ecDim(g, an, cols === ECB ? "#0a0d33" : "#2a0a14");
}
/* a sun or a moon disc */
function ecOrb(g, x, y, r, col, an, dl, moon, dur) {
  var o = mfx(g, "circle", { cx: x, cy: y, r: r, fill: col[1], stroke: col[0], "stroke-width": 1.6, opacity: 0 });
  an(o, [{ opacity: 0, transform: "scale(.4)" }, { opacity: 1, transform: "scale(1)", offset: 0.2 }, { opacity: 1, offset: 0.75 }, { opacity: 0, transform: "scale(1.2)" }], { duration: dur || 1700, delay: dl || 0, easing: "ease-out" });
  if (moon) {
    var b = mfx(g, "circle", { cx: x + r * 0.45, cy: y - r * 0.1, r: r * 0.9, fill: "#0a0d33", opacity: 0 });
    an(b, [{ opacity: 0, transform: "scale(.4)" }, { opacity: 1, transform: "scale(1)", offset: 0.2 }, { opacity: 1, offset: 0.75 }, { opacity: 0, transform: "scale(1.2)" }], { duration: dur || 1700, delay: dl || 0, easing: "ease-out" });
  }
}
function ecRays(g, x, y, r0, r1, n, col, an, dl) {
  for (var i = 0; i < n; i++) {
    var a = (i / n) * 6.283,
      l = mfx(g, "path", { d: "M" + (x + Math.cos(a) * r0).toFixed(1) + " " + (y + Math.sin(a) * r0).toFixed(1) + " L" + (x + Math.cos(a) * r1).toFixed(1) + " " + (y + Math.sin(a) * r1).toFixed(1), stroke: col, "stroke-width": 2.2, "stroke-linecap": "round", opacity: 0 });
    an(l, [{ opacity: 0, transform: "scale(.6)" }, { opacity: 1, transform: "scale(1)", offset: 0.25 }, { opacity: 0, transform: "scale(1.15)" }], { duration: 1100, delay: dl || 0, easing: "ease-out" });
  }
}
function ecCoins(g, x, y, n, col, an, dl) {
  for (var i = 0; i < n; i++) {
    var c = mfx(g, "circle", { cx: x + rnd(-10, 10), cy: y - 30, r: 3, fill: col, stroke: "#fff", "stroke-width": 0.8, opacity: 0 });
    an(c, [{ opacity: 0, transform: "translateY(0)" }, { opacity: 1, offset: 0.1 }, { opacity: 1, transform: "translateY(32px)", offset: 0.8 }, { opacity: 0, transform: "translateY(32px)" }], { duration: 900, delay: (dl || 0) + i * 90, easing: "ease-in" });
  }
}
var FXECLIPSE = {
  /* sun and moon merge into a ring */
  "eclipse-twilight-pact": function (g, x, y, an, fx, si) {
    var t = ecT(),
      c = ecCols(fx);
    var s1 = mfx(g, "circle", { cx: x - 30, cy: y, r: 10, fill: ECG[1], opacity: 0 }),
      m1 = mfx(g, "circle", { cx: x + 30, cy: y, r: 10, fill: ECB[1], opacity: 0 });
    an(s1, [{ opacity: 1, transform: "translateX(0)" }, { opacity: 1, transform: "translateX(30px)", offset: 0.4 }, { opacity: 0, transform: "translateX(30px)" }], { duration: 1500, easing: "ease-in-out" });
    an(m1, [{ opacity: 1, transform: "translateX(0)" }, { opacity: 1, transform: "translateX(-30px)", offset: 0.4 }, { opacity: 0, transform: "translateX(-30px)" }], { duration: 1500, easing: "ease-in-out" });
    var ring = mfx(g, "circle", { cx: x, cy: y, r: 14, fill: "none", stroke: ECG[1], "stroke-width": 3.5, opacity: 0 });
    an(ring, [{ opacity: 0, transform: "scale(.4)" }, { opacity: 0, transform: "scale(.4)", offset: 0.4 }, { opacity: 1, transform: "scale(1)", offset: 0.55 }, { opacity: 0, transform: "scale(1.6)" }], { duration: 2000, easing: "ease-out" });
    ecRays(g, x, y, 16, 26, 10, ECG[0], an, 800);
    ecLayers(g, x, y, an, t, 900, c, si);
  },
  /* the sky turns over: a gold wipe one way, a blue wipe the other */
  "eclipse-turning-sky": function (g, x, y, an, fx, si) {
    var t = ecT(),
      c = ecCols(fx),
      a = mfx(g, "rect", { x: x - 40, y: y - 28, width: 40, height: 56, fill: ECG[2], opacity: 0 }),
      b = mfx(g, "rect", { x: x, y: y - 28, width: 40, height: 56, fill: ECB[2], opacity: 0 });
    an(a, [{ opacity: 0.8, transform: "translateX(0)" }, { opacity: 0.8, transform: "translateX(40px)", offset: 0.5 }, { opacity: 0, transform: "translateX(40px)" }], { duration: 1500, easing: "ease-in-out" });
    an(b, [{ opacity: 0.8, transform: "translateX(0)" }, { opacity: 0.8, transform: "translateX(-40px)", offset: 0.5 }, { opacity: 0, transform: "translateX(-40px)" }], { duration: 1500, easing: "ease-in-out" });
    ecOrb(g, x, y, 9, c, an, 500, !!(fx && fx.x && fx.x.n), 1200);
    ecLayers(g, x, y, an, t, 500, c, si);
  },
  /* a ring of fire that shows what hides (Day) or a rain of coins (Night) */
  "eclipse-watchfire": function (g, x, y, an, fx, si) {
    var t = ecT(),
      c = ecCols(fx),
      night = !!(fx && fx.x && fx.x.n);
    var f = mfx(g, "path", { d: "M" + x + " " + (y + 8) + " q-10 -10 -4 -22 q2 8 8 4 q4 -6 -1 -14 q14 8 10 26 q-4 8 -13 6z", fill: c[2], stroke: c[0], "stroke-width": 1, opacity: 0 });
    an(f, [{ opacity: 0, transform: "scale(.4)" }, { opacity: 1, transform: "scale(1)", offset: 0.2 }, { opacity: 1, offset: 0.75 }, { opacity: 0, transform: "scale(1.1)" }], { duration: 1700, easing: "ease-out" });
    if (night) ecCoins(g, x, y, 7, ECB[1], an, 300);
    else ecRings(g, x, y, 22, 3, an, 300, ECG[1]);
    ecLayers(g, x, y, an, t, 500, c, si);
  },
  /* a glowing moon and cards drifting down */
  "eclipse-harvest-moon": function (g, x, y, an, fx, si) {
    var t = ecT(),
      c = ecCols(fx);
    ecOrb(g, x, y - 12, 12, c, an, 0, false, 1800);
    for (var i = 0; i < 3; i++) {
      var k = mfx(g, "rect", { x: x - 6 + (i - 1) * 14, y: y - 4, width: 10, height: 14, rx: 1.5, fill: ECB[0], stroke: ECB[2], opacity: 0 });
      an(k, [{ opacity: 0, transform: "translateY(-12px) rotate(-10deg)" }, { opacity: 1, transform: "translateY(0) rotate(0)", offset: 0.35 }, { opacity: 1, offset: 0.8 }, { opacity: 0, transform: "translateY(6px)" }], { duration: 1500, delay: 400 + i * 150, easing: "ease-out" });
    }
    ecLayers(g, x, y, an, t, 400, c, si);
  },
  /* dusk orange rises over the space with marching feet (Night) or coins (Day) */
  "eclipse-rally-at-dusk": function (g, x, y, an, fx, si) {
    var t = ecT(),
      c = ecCols(fx),
      night = !!(fx && fx.x && fx.x.n);
    var sky = mfx(g, "ellipse", { cx: x, cy: y + 10, rx: 34, ry: 18, fill: night ? ECB[2] : "#d6405a", opacity: 0 });
    an(sky, [{ opacity: 0, transform: "translateY(14px)" }, { opacity: 0.7, transform: "translateY(0)", offset: 0.3 }, { opacity: 0.7, offset: 0.7 }, { opacity: 0, transform: "translateY(-6px)" }], { duration: 1700, easing: "ease-out" });
    if (night)
      for (var i = 0; i < 5; i++) {
        var s = mfx(g, "circle", { cx: x - 20 + i * 10, cy: y + 12, r: 3, fill: "#1c2468", stroke: ECB[0], "stroke-width": 0.8, opacity: 0 });
        an(s, [{ opacity: 0, transform: "translateY(10px)" }, { opacity: 1, transform: "translateY(0)", offset: 0.3 }, { opacity: 1, offset: 0.75 }, { opacity: 0 }], { duration: 1500, delay: 200 + i * 110, easing: "ease-out" });
      }
    else ecCoins(g, x, y, 5, ECG[1], an, 300);
    ecLayers(g, x, y, an, t, 400, c, si);
  },
  /* coins in a beam of light */
  "eclipse-tithe-of-light": function (g, x, y, an, fx, si) {
    var t = ecT(),
      c = ecCols(fx),
      night = !!(fx && fx.x && fx.x.n);
    var beam = mfx(g, "polygon", { points: x - 4 + "," + (y - 60) + " " + (x + 4) + "," + (y - 60) + " " + (x + 28) + "," + (y + 14) + " " + (x - 28) + "," + (y + 14), fill: night ? "rgba(154,166,216,.35)" : "rgba(255,240,190,.4)", opacity: 0 });
    an(beam, [{ opacity: 0 }, { opacity: 1, offset: 0.2 }, { opacity: 1, offset: 0.75 }, { opacity: 0 }], { duration: 1700 });
    ecCoins(g, x, y, 8, night ? ECB[1] : ECG[1], an, 250);
    ecLayers(g, x, y, an, t, 500, c, si);
  },
  /* an hourglass with a ripple through time */
  "eclipse-tide-of-time": function (g, x, y, an, fx, si) {
    var t = ecT(),
      c = ecCols(fx);
    var h = mfx(g, "path", { d: "M" + (x - 9) + " " + (y - 16) + " h18 l-7 15 l7 15 h-18 l7 -15z", fill: "none", stroke: c[1], "stroke-width": 2.4, "stroke-linejoin": "round", opacity: 0 });
    an(h, [{ opacity: 0, transform: "rotate(0deg)" }, { opacity: 1, transform: "rotate(0deg)", offset: 0.15 }, { opacity: 1, transform: "rotate(180deg)", offset: 0.65 }, { opacity: 0, transform: "rotate(180deg)" }], { duration: 1700, easing: "ease-in-out" });
    ecRings(g, x, y, 12, 3, an, 400, c[1]);
    ecLayers(g, x, y, an, t, 500, c, si);
  },
  /* a spinning coin: sun on one face, moon on the other */
  "eclipse-fickle-fate": function (g, x, y, an, fx, si) {
    var t = ecT(),
      c = ecCols(fx);
    var co = mfx(g, "circle", { cx: x, cy: y, r: 11, fill: ECG[1], stroke: ECB[1], "stroke-width": 3, opacity: 0 });
    an(co, [{ opacity: 0, transform: "translateY(10px) scaleX(1)" }, { opacity: 1, transform: "translateY(-20px) scaleX(.1)", offset: 0.25 }, { opacity: 1, transform: "translateY(-30px) scaleX(1)", offset: 0.45 }, { opacity: 1, transform: "translateY(-14px) scaleX(.1)", offset: 0.65 }, { opacity: 1, transform: "translateY(0) scaleX(1)", offset: 0.85 }, { opacity: 0, transform: "translateY(0) scaleX(1)" }], { duration: 1700, easing: "ease-out" });
    ecSparks(g, x, y, 6, an, 1100, c);
    ecLayers(g, x, y, an, t, 1100, c, si);
  },
  /* a flare that grows with its hits: Small = a burst, Medium = rays, Big = rays and rings across the area */
  "eclipse-solar-flare": function (g, x, y, an, fx, si) {
    var t = ecT(),
      c = ecCols(fx),
      r = [0, 12, 18, 26][t] || 12;
    var core = mfx(g, "circle", { cx: x, cy: y, r: r * 0.6, fill: c[0], opacity: 0 });
    an(core, [{ opacity: 0, transform: "scale(.2)" }, { opacity: 1, transform: "scale(1.3)", offset: 0.2 }, { opacity: 0.8, transform: "scale(1)", offset: 0.5 }, { opacity: 0, transform: "scale(1.8)" }], { duration: 1500, easing: "ease-out" });
    var glow = mfx(g, "circle", { cx: x, cy: y, r: r, fill: c[2], opacity: 0 });
    an(glow, [{ opacity: 0, transform: "scale(.3)" }, { opacity: 0.55, transform: "scale(1)", offset: 0.25 }, { opacity: 0, transform: "scale(1.9)" }], { duration: 1500, easing: "ease-out" });
    ecRays(g, x, y, r * 0.7, r * (t === 1 ? 1.4 : 2), t === 1 ? 6 : t === 2 ? 10 : 14, c[1], an, 100);
    ecRings(g, x, y, r * 0.8, t, an, 200, c[1]);
    if (t >= 2) ecSparks(g, x, y, t === 3 ? 18 : 8, an, 250, c);
    if (t === 3 && !si) ecDim(g, an, "#2a0a14");
  },
  /* dawn rays over the group */
  "eclipse-stand-at-first-light": function (g, x, y, an, fx, si) {
    var t = ecT(),
      c = ecCols(fx);
    var hl = mfx(g, "ellipse", { cx: x, cy: y + 12, rx: 30, ry: 8, fill: c[2], opacity: 0 });
    an(hl, [{ opacity: 0 }, { opacity: 0.8, offset: 0.2 }, { opacity: 0.8, offset: 0.75 }, { opacity: 0 }], { duration: 1700 });
    ecRays(g, x, y + 12, 10, 40, 9, c[1], an, 150);
    var sh = mfx(g, "path", { d: "M" + (x - 8) + " " + (y - 8) + " h16 v10 q0 10 -8 14 q-8 -4 -8 -14z", fill: c[1], stroke: c[0], "stroke-width": 1.4, opacity: 0 });
    an(sh, [{ opacity: 0, transform: "scale(.4)" }, { opacity: 1, transform: "scale(1)", offset: 0.25 }, { opacity: 1, offset: 0.75 }, { opacity: 0 }], { duration: 1700, easing: "ease-out" });
    ecLayers(g, x, y, an, t, 400, c, si);
  },
  /* a long shadow stretches from the group */
  "eclipse-long-shadow": function (g, x, y, an, fx, si) {
    var t = ecT(),
      c = ecCols(fx);
    var sh = mfx(g, "path", { d: "M" + (x - 6) + " " + (y + 6) + " L" + (x + 50) + " " + (y + 14) + " L" + (x + 50) + " " + (y + 20) + " L" + (x - 6) + " " + (y + 12) + " z", fill: night0(fx) ? "#070a2a" : "#1a0610", opacity: 0 });
    sh.style.transformOrigin = "0% 50%";
    an(sh, [{ opacity: 0, transform: "scaleX(.1)" }, { opacity: 0.75, transform: "scaleX(1)", offset: 0.4 }, { opacity: 0.75, offset: 0.75 }, { opacity: 0 }], { duration: 1700, easing: "ease-out" });
    ecOrb(g, x, y - 6, 6, c, an, 0, false, 1200);
    ecLayers(g, x, y, an, t, 500, c, si);
  },
};
Object.keys(FXECLIPSE).forEach(function (cid) {
  FXKIT[cid] = FXECLIPSE[cid];
  FXNOSC[cid] = 1;
});
window.RealmEclipseMapFx = { T: ecT, picts: FXECLIPSE };
