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
/* a sun or moon disc whose parts all take the same animation (Turning Sky) */
function ecDisc(g, x, y, r, col, moon, an, kf, opt) {
  var o = mfx(g, "circle", { cx: x, cy: y, r: r, fill: col[1], stroke: col[0], "stroke-width": 1.6, opacity: 0 });
  an(o, kf, opt);
  if (moon) {
    var b = mfx(g, "circle", { cx: x + r * 0.45, cy: y - r * 0.1, r: r * 0.9, fill: "#0a0d33", opacity: 0 });
    an(b, kf, opt);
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
  /* the sky turns over: Day = the sun sinks and the moon rises, Night = the moon sets and the sun rises */
  "eclipse-turning-sky": function (g, x, y, an, fx, si) {
    var t = ecT(),
      c = ecCols(fx),
      night = night0(fx),
      from = night ? ECB : ECG,
      to = night ? ECG : ECB;
    var band = mfx(g, "rect", { x: x - 36, y: y + 8, width: 72, height: 22, rx: 4, fill: night ? "#1c2468" : "#6b1d2c", opacity: 0 });
    an(band, [{ opacity: 0 }, { opacity: 0.85, offset: 0.2 }, { opacity: 0.85, offset: 0.75 }, { opacity: 0 }], { duration: 1800 });
    ecDisc(g, x, y - 6, 10, from, night, an, [{ opacity: 1, transform: "translateY(0)" }, { opacity: 1, transform: "translateY(10px)", offset: 0.3 }, { opacity: 0, transform: "translateY(30px)" }], { duration: 1400, easing: "ease-in" });
    ecDisc(g, x, y + 30, 10, to, !night, an, [{ opacity: 0, transform: "translateY(0)" }, { opacity: 1, transform: "translateY(-14px)", offset: 0.45 }, { opacity: 1, transform: "translateY(-38px)", offset: 0.8 }, { opacity: 0, transform: "translateY(-40px)" }], { duration: 1800, delay: 500, easing: "ease-out" });
    if (night) ecRays(g, x, y + 8, 12, 30, 9, ECG[1], an, 1000);
    else ecSparks(g, x, y - 20, 6, an, 1000, ECB);
    ecLayers(g, x, y, an, t, 500, c, si);
  },
  /* Day = a ring of fire sweeps out and eyes open on what it finds, Night = the fire gutters out into a purse that bursts into coins, with a lock */
  "eclipse-watchfire": function (g, x, y, an, fx, si) {
    var t = ecT(),
      c = ecCols(fx),
      night = night0(fx),
      i;
    var f = mfx(g, "path", { d: "M" + x + " " + (y + 8) + " q-10 -10 -4 -22 q2 8 8 4 q4 -6 -1 -14 q14 8 10 26 q-4 8 -13 6z", fill: c[2], stroke: c[0], "stroke-width": 1, opacity: 0 });
    if (night) {
      an(f, [{ opacity: 0, transform: "scale(.4)" }, { opacity: 1, transform: "scale(1)", offset: 0.15 }, { opacity: 0.8, transform: "scale(.5)", offset: 0.4 }, { opacity: 0, transform: "scale(.1)" }], { duration: 1500, easing: "ease-in" });
      var bag = mfx(g, "path", { d: "M" + (x - 8) + " " + (y + 12) + " q-4 -12 4 -16 l-2 -6 h12 l-2 6 q8 4 4 16z", fill: ECB[2], stroke: ECB[0], "stroke-width": 1.2, opacity: 0 });
      an(bag, [{ opacity: 0, transform: "scale(.3)" }, { opacity: 0, transform: "scale(.3)", offset: 0.3 }, { opacity: 1, transform: "scale(1)", offset: 0.5 }, { opacity: 1, transform: "scale(1.3)", offset: 0.7 }, { opacity: 0, transform: "scale(1.8)" }], { duration: 1700 });
      ecCoins(g, x, y + 4, 9, ECB[1], an, 800);
      var lk = mfx(g, "g", { opacity: 0 });
      mfx(lk, "path", { d: "M" + (x - 5) + " " + (y - 22) + " v-4 a5 5 0 0 1 10 0 v4", fill: "none", stroke: ECB[0], "stroke-width": 1.8 });
      mfx(lk, "rect", { x: x - 7, y: y - 22, width: 14, height: 10, rx: 2, fill: ECB[2], stroke: ECB[0], "stroke-width": 1.2 });
      an(lk, [{ opacity: 0, transform: "scale(.4)" }, { opacity: 1, transform: "scale(1)", offset: 0.3 }, { opacity: 1, offset: 0.8 }, { opacity: 0 }], { duration: 1500, delay: 900, easing: "ease-out" });
    } else {
      an(f, [{ opacity: 0, transform: "scale(.4)" }, { opacity: 1, transform: "scale(1)", offset: 0.2 }, { opacity: 1, offset: 0.75 }, { opacity: 0, transform: "scale(1.1)" }], { duration: 1700, easing: "ease-out" });
      ecRings(g, x, y, 30, 3, an, 300, ECG[1]);
      for (i = 0; i < 3; i++) {
        var ex = x + [-26, 24, 2][i],
          ey = y + [8, 12, -22][i];
        var eye = mfx(g, "path", { d: "M" + (ex - 6) + " " + ey + " q6 -6 12 0 q-6 6 -12 0z", fill: ECG[0], stroke: ECG[2], "stroke-width": 1.2, opacity: 0 });
        an(eye, [{ opacity: 0, transform: "scaleY(.1)" }, { opacity: 1, transform: "scaleY(1)", offset: 0.25 }, { opacity: 1, offset: 0.7 }, { opacity: 0, transform: "scaleY(.1)" }], { duration: 1300, delay: 650 + i * 150, easing: "ease-out" });
      }
    }
    ecLayers(g, x, y, an, t, 500, c, si);
  },
  /* Day = a moon over a pile, three cards fan out of it, Night = one card rises from a heap of ash */
  "eclipse-harvest-moon": function (g, x, y, an, fx, si) {
    var t = ecT(),
      c = ecCols(fx),
      night = night0(fx),
      i;
    ecOrb(g, x, y - 18, 11, c, an, 0, night, 1800);
    if (night) {
      for (i = 0; i < 4; i++) {
        var h = mfx(g, "rect", { x: x - 12 + i * 3, y: y + 4 - i * 2, width: 20, height: 8, rx: 1.5, fill: "#2b2f66", stroke: ECB[2], opacity: 0 });
        an(h, [{ opacity: 0 }, { opacity: 0.9, offset: 0.2 }, { opacity: 0.9, offset: 0.8 }, { opacity: 0 }], { duration: 1800 });
      }
      var k = mfx(g, "rect", { x: x - 6, y: y - 2, width: 12, height: 17, rx: 1.5, fill: ECB[0], stroke: ECB[2], opacity: 0 });
      an(k, [{ opacity: 0, transform: "translateY(0)" }, { opacity: 1, transform: "translateY(-6px)", offset: 0.25 }, { opacity: 1, transform: "translateY(-26px)", offset: 0.7 }, { opacity: 0, transform: "translateY(-28px)" }], { duration: 1800, delay: 200, easing: "ease-out" });
      for (i = 0; i < 6; i++) {
        var m = mfx(g, "circle", { cx: x - 12 + i * 5, cy: y + 4, r: 1.3, fill: ECB[1], opacity: 0 });
        an(m, [{ opacity: 0, transform: "translateY(0)" }, { opacity: 0.9, offset: 0.2 }, { opacity: 0, transform: "translateY(-22px)" }], { duration: 1200, delay: 250 + i * 110, easing: "ease-out" });
      }
    } else {
      var pile = mfx(g, "rect", { x: x - 9, y: y + 2, width: 18, height: 12, rx: 1.5, fill: ECG[2], stroke: ECG[1], opacity: 0 });
      an(pile, [{ opacity: 0 }, { opacity: 1, offset: 0.2 }, { opacity: 1, offset: 0.8 }, { opacity: 0 }], { duration: 1800 });
      for (i = 0; i < 3; i++) {
        var f = mfx(g, "rect", { x: x - 6, y: y - 6, width: 12, height: 16, rx: 1.5, fill: ECG[0], stroke: ECG[2], opacity: 0 });
        var ang = (i - 1) * 24;
        an(f, [{ opacity: 0, transform: "translateY(8px) rotate(0deg)" }, { opacity: 1, transform: "translateY(-8px) rotate(" + ang + "deg)", offset: 0.4 }, { opacity: 1, offset: 0.8 }, { opacity: 0, transform: "translateY(-8px) rotate(" + ang + "deg)" }], { duration: 1800, delay: 250 + i * 120, easing: "ease-out" });
      }
    }
    ecLayers(g, x, y, an, t, 400, c, si);
  },
  /* Day = a coin splits in half (50% off), Night = a dusk sky and ten foot soldiers marching up out of the ground */
  "eclipse-rally-at-dusk": function (g, x, y, an, fx, si) {
    var t = ecT(),
      c = ecCols(fx),
      night = night0(fx),
      i;
    var sky = mfx(g, "ellipse", { cx: x, cy: y + 10, rx: 34, ry: 18, fill: night ? ECB[2] : "#d6405a", opacity: 0 });
    an(sky, [{ opacity: 0, transform: "translateY(14px)" }, { opacity: 0.7, transform: "translateY(0)", offset: 0.3 }, { opacity: 0.7, offset: 0.7 }, { opacity: 0, transform: "translateY(-6px)" }], { duration: 1700, easing: "ease-out" });
    if (night) {
      for (i = 0; i < 10; i++) {
        var s = mfx(g, "circle", { cx: x - 20 + (i % 5) * 10, cy: y + 4 + Math.floor(i / 5) * 10, r: 3, fill: "#1c2468", stroke: ECB[0], "stroke-width": 0.8, opacity: 0 });
        an(s, [{ opacity: 0, transform: "translateY(12px)" }, { opacity: 1, transform: "translateY(0)", offset: 0.3 }, { opacity: 1, offset: 0.75 }, { opacity: 0 }], { duration: 1500, delay: 200 + i * 80, easing: "ease-out" });
      }
    } else {
      var l = mfx(g, "path", { d: "M" + x + " " + (y - 12) + " a11 11 0 0 0 0 22z", fill: ECG[1], stroke: ECG[0], "stroke-width": 1.4, opacity: 0 }),
        r = mfx(g, "path", { d: "M" + x + " " + (y - 12) + " a11 11 0 0 1 0 22z", fill: ECG[1], stroke: ECG[0], "stroke-width": 1.4, opacity: 0 });
      an(l, [{ opacity: 0, transform: "translateX(0)" }, { opacity: 1, offset: 0.2 }, { opacity: 1, transform: "translateX(-9px)", offset: 0.6 }, { opacity: 0, transform: "translateX(-12px)" }], { duration: 1600, delay: 250, easing: "ease-out" });
      an(r, [{ opacity: 0, transform: "translateX(0)" }, { opacity: 1, offset: 0.2 }, { opacity: 1, transform: "translateX(9px)", offset: 0.6 }, { opacity: 0, transform: "translateX(12px)" }], { duration: 1600, delay: 250, easing: "ease-out" });
      ecRings(g, x, y - 1, 13, 1, an, 700, ECG[0]);
    }
    ecLayers(g, x, y, an, t, 400, c, si);
  },
  /* Day = a beam pours coins into a stack, Night = coins fall from crosses where units were lost */
  "eclipse-tithe-of-light": function (g, x, y, an, fx, si) {
    var t = ecT(),
      c = ecCols(fx),
      night = night0(fx),
      i;
    if (!night) {
      var beam = mfx(g, "polygon", { points: x - 4 + "," + (y - 60) + " " + (x + 4) + "," + (y - 60) + " " + (x + 28) + "," + (y + 14) + " " + (x - 28) + "," + (y + 14), fill: "rgba(255,240,190,.4)", opacity: 0 });
      an(beam, [{ opacity: 0 }, { opacity: 1, offset: 0.2 }, { opacity: 1, offset: 0.75 }, { opacity: 0 }], { duration: 1700 });
      for (i = 0; i < 8; i++) {
        var co = mfx(g, "ellipse", { cx: x, cy: y + 12 - i * 2.2, rx: 7, ry: 2.4, fill: ECG[1], stroke: ECG[2], "stroke-width": 0.8, opacity: 0 });
        an(co, [{ opacity: 0, transform: "translateY(-34px)" }, { opacity: 1, transform: "translateY(0)", offset: 0.35 }, { opacity: 1, offset: 0.85 }, { opacity: 0 }], { duration: 1500, delay: 250 + i * 110, easing: "ease-in" });
      }
    } else {
      for (i = 0; i < 3; i++) {
        var cx0 = x - 20 + i * 20,
          cr = mfx(g, "path", { d: "M" + (cx0 - 4) + " " + (y - 14) + " l8 8 m0 -8 l-8 8", stroke: ECB[0], "stroke-width": 2, "stroke-linecap": "round", fill: "none", opacity: 0 });
        an(cr, [{ opacity: 0, transform: "scale(.4)" }, { opacity: 1, transform: "scale(1)", offset: 0.2 }, { opacity: 1, offset: 0.7 }, { opacity: 0 }], { duration: 1600, delay: i * 180, easing: "ease-out" });
        for (var j = 0; j < 2; j++) {
          var cn = mfx(g, "circle", { cx: cx0, cy: y - 8, r: 2.8, fill: ECB[1], stroke: "#fff", "stroke-width": 0.7, opacity: 0 });
          an(cn, [{ opacity: 0, transform: "translateY(0)" }, { opacity: 1, offset: 0.15 }, { opacity: 1, transform: "translateY(26px)", offset: 0.8 }, { opacity: 0, transform: "translateY(26px)" }], { duration: 1000, delay: 300 + i * 180 + j * 200, easing: "ease-in" });
        }
      }
    }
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
  /* Day = the coin flips once and lands, Night = it keeps spinning in the air inside a ring that stays for the whole combat */
  "eclipse-fickle-fate": function (g, x, y, an, fx, si) {
    var t = ecT(),
      c = ecCols(fx),
      night = night0(fx);
    var co = mfx(g, "circle", { cx: x, cy: y, r: 11, fill: ECG[1], stroke: ECB[1], "stroke-width": 3, opacity: 0 });
    if (night) {
      var ring = mfx(g, "circle", { cx: x, cy: y - 6, r: 24, fill: "none", stroke: ECB[1], "stroke-width": 2, "stroke-dasharray": "6 5", opacity: 0 });
      an(ring, [{ opacity: 0, transform: "scale(.5) rotate(0deg)" }, { opacity: 0.8, transform: "scale(1) rotate(120deg)", offset: 0.25 }, { opacity: 0.8, transform: "scale(1) rotate(360deg)", offset: 0.85 }, { opacity: 0, transform: "scale(1) rotate(420deg)" }], { duration: 2600, easing: "linear" });
      an(co, [{ opacity: 0, transform: "translateY(0) scaleX(1)" }, { opacity: 1, transform: "translateY(-22px) scaleX(.1)", offset: 0.15 }, { opacity: 1, transform: "translateY(-26px) scaleX(1)", offset: 0.3 }, { opacity: 1, transform: "translateY(-26px) scaleX(.1)", offset: 0.45 }, { opacity: 1, transform: "translateY(-26px) scaleX(1)", offset: 0.6 }, { opacity: 1, transform: "translateY(-26px) scaleX(.1)", offset: 0.75 }, { opacity: 1, transform: "translateY(-26px) scaleX(1)", offset: 0.88 }, { opacity: 0, transform: "translateY(-26px) scaleX(1)" }], { duration: 2600, easing: "ease-in-out" });
      ecSparks(g, x, y - 20, 5, an, 900, c);
    } else {
      an(co, [{ opacity: 0, transform: "translateY(10px) scaleX(1)" }, { opacity: 1, transform: "translateY(-20px) scaleX(.1)", offset: 0.25 }, { opacity: 1, transform: "translateY(-30px) scaleX(1)", offset: 0.45 }, { opacity: 1, transform: "translateY(0) scaleX(.1)", offset: 0.7 }, { opacity: 1, transform: "translateY(0) scaleX(1)", offset: 0.82 }, { opacity: 0, transform: "translateY(0) scaleX(1)" }], { duration: 1700, easing: "ease-in-out" });
      ecRings(g, x, y, 14, 1, an, 1100, ECG[0]);
    }
    ecLayers(g, x, y, an, t, 1100, c, si);
  },
  /* a flare that grows with its hits (Small = a burst, Medium = rays, Big = rays and rings across the area). Day = one flare, Night = the flare and sparks that jump to the groups next to it */
  "eclipse-solar-flare": function (g, x, y, an, fx, si) {
    var t = ecT(),
      c = ecCols(fx),
      night = night0(fx),
      r = [0, 12, 18, 26][t] || 12;
    var core = mfx(g, "circle", { cx: x, cy: y, r: r * 0.6, fill: c[0], opacity: 0 });
    an(core, [{ opacity: 0, transform: "scale(.2)" }, { opacity: 1, transform: "scale(1.3)", offset: 0.2 }, { opacity: 0.8, transform: "scale(1)", offset: 0.5 }, { opacity: 0, transform: "scale(1.8)" }], { duration: 1500, easing: "ease-out" });
    var glow = mfx(g, "circle", { cx: x, cy: y, r: r, fill: c[2], opacity: 0 });
    an(glow, [{ opacity: 0, transform: "scale(.3)" }, { opacity: 0.55, transform: "scale(1)", offset: 0.25 }, { opacity: 0, transform: "scale(1.9)" }], { duration: 1500, easing: "ease-out" });
    ecRays(g, x, y, r * 0.7, r * (t === 1 ? 1.4 : 2), t === 1 ? 6 : t === 2 ? 10 : 14, c[1], an, 100);
    ecRings(g, x, y, r * 0.8, t, an, 200, c[1]);
    if (night) {
      for (var i = 0; i < 4; i++) {
        var a = (i / 4) * 6.283 + 0.6,
          dx = Math.cos(a) * 40,
          dy = Math.sin(a) * 34;
        var bolt = mfx(g, "path", { d: "M" + x + " " + y + " L" + (x + dx * 0.5 + 4).toFixed(1) + " " + (y + dy * 0.5 - 4).toFixed(1) + " L" + (x + dx).toFixed(1) + " " + (y + dy).toFixed(1), fill: "none", stroke: ECB[0], "stroke-width": 1.8, "stroke-linejoin": "round", opacity: 0 });
        an(bolt, [{ opacity: 0 }, { opacity: 1, offset: 0.3 }, { opacity: 0, offset: 0.8 }, { opacity: 0 }], { duration: 1000, delay: 450 + i * 90 });
        var sm = mfx(g, "circle", { cx: x + dx, cy: y + dy, r: 5, fill: ECB[1], stroke: ECB[0], "stroke-width": 1, opacity: 0 });
        an(sm, [{ opacity: 0, transform: "scale(.2)" }, { opacity: 1, transform: "scale(1.2)", offset: 0.3 }, { opacity: 0, transform: "scale(1.8)" }], { duration: 1000, delay: 520 + i * 90, easing: "ease-out" });
      }
    }
    if (t >= 2) ecSparks(g, x, y, t === 3 ? 18 : 8, an, 250, c);
    if (t === 3 && !si) ecDim(g, an, night ? "#0a0d33" : "#2a0a14");
  },
  /* Day = dawn rays and a flash along a sword blade (First strike), Night = a dusk dome settles over the group (Tough) */
  "eclipse-stand-at-first-light": function (g, x, y, an, fx, si) {
    var t = ecT(),
      c = ecCols(fx),
      night = night0(fx);
    var hl = mfx(g, "ellipse", { cx: x, cy: y + 12, rx: 30, ry: 8, fill: c[2], opacity: 0 });
    an(hl, [{ opacity: 0 }, { opacity: 0.8, offset: 0.2 }, { opacity: 0.8, offset: 0.75 }, { opacity: 0 }], { duration: 1700 });
    if (night) {
      var dome = mfx(g, "path", { d: "M" + (x - 26) + " " + (y + 12) + " a26 26 0 0 1 52 0z", fill: "rgba(106,116,196,.35)", stroke: c[0], "stroke-width": 2, opacity: 0 });
      an(dome, [{ opacity: 0, transform: "translateY(-18px) scale(1.1)" }, { opacity: 1, transform: "translateY(0) scale(1)", offset: 0.35 }, { opacity: 1, offset: 0.75 }, { opacity: 0, transform: "translateY(0) scale(1)" }], { duration: 1700, easing: "ease-out" });
      ecRings(g, x, y + 12, 26, 1, an, 600, c[1]);
    } else {
      ecRays(g, x, y + 12, 10, 40, 9, c[1], an, 150);
      var bl = mfx(g, "path", { d: "M" + x + " " + (y - 24) + " l4 24 h-8z M" + (x - 8) + " " + (y + 1) + " h16 M" + x + " " + (y + 1) + " v8", fill: c[1], stroke: c[0], "stroke-width": 1.6, "stroke-linecap": "round", opacity: 0 });
      an(bl, [{ opacity: 0, transform: "translateY(14px) scale(.7)" }, { opacity: 1, transform: "translateY(0) scale(1)", offset: 0.25 }, { opacity: 1, offset: 0.75 }, { opacity: 0 }], { duration: 1700, easing: "ease-out" });
      var fl = mfx(g, "path", { d: "M" + (x - 12) + " " + (y - 20) + " L" + (x + 12) + " " + (y - 4), stroke: "#fff", "stroke-width": 2.4, "stroke-linecap": "round", opacity: 0 });
      an(fl, [{ opacity: 0, transform: "translateX(-10px)" }, { opacity: 1, transform: "translateX(0)", offset: 0.45 }, { opacity: 0, transform: "translateX(10px)" }], { duration: 900, delay: 500 });
    }
    ecLayers(g, x, y, an, t, 400, c, si);
  },
  /* Day = the shadow stretches out towards the enemy with an arrow head, Night = it draws back in towards the capital */
  "eclipse-long-shadow": function (g, x, y, an, fx, si) {
    var t = ecT(),
      c = ecCols(fx),
      night = night0(fx);
    var sh = mfx(g, "path", { d: "M" + (x - 6) + " " + (y + 6) + " L" + (x + 50) + " " + (y + 14) + " L" + (x + 50) + " " + (y + 20) + " L" + (x - 6) + " " + (y + 12) + " z", fill: night ? "#070a2a" : "#1a0610", opacity: 0 });
    var ar = mfx(g, "path", { d: night ? "M" + (x - 14) + " " + (y + 13) + " l10 -7 v14z" : "M" + (x + 60) + " " + (y + 13) + " l-10 -7 v14z", fill: c[1], stroke: c[0], "stroke-width": 1, opacity: 0 });
    if (night) {
      sh.style.transformOrigin = "100% 50%";
      an(sh, [{ opacity: 0.75, transform: "scaleX(1)" }, { opacity: 0.75, offset: 0.2 }, { opacity: 0.75, transform: "scaleX(.15)", offset: 0.8 }, { opacity: 0 }], { duration: 1700, easing: "ease-in" });
      an(ar, [{ opacity: 0, transform: "translateX(60px)" }, { opacity: 1, transform: "translateX(40px)", offset: 0.25 }, { opacity: 1, transform: "translateX(6px)", offset: 0.8 }, { opacity: 0 }], { duration: 1700, easing: "ease-in" });
    } else {
      sh.style.transformOrigin = "0% 50%";
      an(sh, [{ opacity: 0, transform: "scaleX(.1)" }, { opacity: 0.75, transform: "scaleX(1)", offset: 0.4 }, { opacity: 0.75, offset: 0.75 }, { opacity: 0 }], { duration: 1700, easing: "ease-out" });
      an(ar, [{ opacity: 0, transform: "translateX(-50px)" }, { opacity: 1, transform: "translateX(-10px)", offset: 0.4 }, { opacity: 1, offset: 0.75 }, { opacity: 0 }], { duration: 1700, easing: "ease-out" });
    }
    ecOrb(g, x, y - 6, 6, c, an, 0, night, 1200);
    ecLayers(g, x, y, an, t, 500, c, si);
  },
};
Object.keys(FXECLIPSE).forEach(function (cid) {
  FXKIT[cid] = FXECLIPSE[cid];
  FXNOSC[cid] = 1;
});
window.RealmEclipseMapFx = { T: ecT, picts: FXECLIPSE };
