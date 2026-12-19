/* ===== Oath card effects on the map (request HP): gold light, halos, bells and candles =====
   One hand-made picture per card, sized by the tier (FXT.t: 1 Small, 2 Medium, 3 Big): Small = the picture alone, Medium adds rings and
   motes of light, Big adds a warm dim and more of everything. Ids are in FXNOSC (no generic scale/extras). */
var OLP = ["#fff6cf", "#f3dc8a", "#b88f2a", "#6b5018"];
function olT() {
  return FXT ? FXT.t : 1;
}
var OLLIFE = [{ opacity: 0, transform: "scale(.4)" }, { opacity: 1, transform: "scale(1)", offset: 0.2 }, { opacity: 1, offset: 0.75 }, { opacity: 0, transform: "scale(1.1)" }];
function olRings(g, x, y, r, n, an, dl) {
  for (var i = 0; i < n; i++) {
    var e = mfx(g, "circle", { cx: x, cy: y, r: r, fill: "none", stroke: OLP[1], "stroke-width": 2.2, opacity: 0 });
    an(e, [{ opacity: 0.9, transform: "scale(.2)" }, { opacity: 0, transform: "scale(2)" }], { duration: 1000, delay: (dl || 0) + i * 220, easing: "ease-out" });
  }
}
/* motes of light rising from a spot */
function olMotes(g, x, y, n, an, dl, spread) {
  for (var i = 0; i < n; i++) {
    var e = mfx(g, "circle", { cx: x + rnd(-(spread || 16), spread || 16), cy: y + rnd(0, 10), r: rnd(1.2, 2.6), fill: pk(OLP), opacity: 0 });
    an(e, [{ opacity: 0, transform: "translate(0,0)" }, { opacity: 1, transform: "translate(0,-10px)", offset: 0.25 }, { opacity: 0, transform: "translate(" + rnd(-6, 6).toFixed(0) + "px,-" + rnd(30, 56).toFixed(0) + "px)" }], { duration: 1300, delay: (dl || 0) + rnd(0, 500), easing: "ease-out" });
  }
}
function olDim(g, an) {
  var dim = mfx(g, "rect", { x: -9000, y: -9000, width: 18000, height: 18000, fill: "#2a1f08", opacity: 0 });
  an(dim, [{ opacity: 0 }, { opacity: 0.32, offset: 0.2 }, { opacity: 0.32, offset: 0.65 }, { opacity: 0 }], { duration: 2200 });
}
function olLayers(g, x, y, an, t, dl, si) {
  if (t >= 2) {
    olRings(g, x, y, 14, t === 3 ? 3 : 2, an, dl || 0);
    olMotes(g, x, y, t === 3 ? 14 : 6, an, (dl || 0) + 150);
  }
  if (t === 3 && !si) olDim(g, an);
}
/* a beam of light from above, widening a little towards the ground */
function olBeam(g, x, y, w, h, an, dl, dur) {
  var b = mfx(g, "polygon", { points: x - w * 0.45 + "," + (y - h) + " " + (x + w * 0.45) + "," + (y - h) + " " + (x + w) + "," + y + " " + (x - w) + "," + y, fill: "rgba(243,220,138,.5)", opacity: 0 });
  an(b, [{ opacity: 0 }, { opacity: 1, offset: 0.2 }, { opacity: 1, offset: 0.6 }, { opacity: 0 }], { duration: dur || 1500, delay: dl || 0, easing: "ease-out" });
}
/* a halo: a flat gold ring */
function olHalo(g, x, y, rx, ry, an, dl, dur) {
  var h = mfx(g, "ellipse", { cx: x, cy: y, rx: rx, ry: ry, fill: "none", stroke: OLP[1], "stroke-width": 2.6, opacity: 0 });
  an(h, OLLIFE, { duration: dur || 1700, delay: dl || 0, easing: "ease-out" });
}
function olFlash(g, x, y, r, an, dl) {
  var f = mfx(g, "circle", { cx: x, cy: y, r: r, fill: OLP[0], opacity: 0 });
  an(f, [{ opacity: 0.95, transform: "scale(.3)" }, { opacity: 0, transform: "scale(1.6)" }], { duration: 650, delay: dl || 0, easing: "ease-out" });
}
/* a small sword of light */
function olSword(g, x, y, sc, rot, an, dl, col, fall) {
  var s = mfx(g, "path", { d: "M" + x + " " + (y - 18 * sc) + " l" + 3 * sc + " " + 14 * sc + " h" + 4 * sc + " v" + 2.4 * sc + " h" + -4 * sc + " v" + 6 * sc + " h" + -6 * sc + " v" + -6 * sc + " h" + -4 * sc + " v" + -2.4 * sc + " h" + 4 * sc + " z", fill: col || OLP[0], stroke: OLP[2], "stroke-width": 1, opacity: 0 });
  s.style.transformBox = "fill-box";
  s.style.transformOrigin = "center";
  if (fall === -1) return s; /* the caller animates it itself */
  var ty = fall ? "translateY(" + -fall + "px) " : "";
  an(s, [{ opacity: 0, transform: ty + "rotate(" + rot + "deg) scale(" + (fall ? 1 : 0.4) + ")" }, { opacity: 1, transform: "rotate(" + rot + "deg) scale(1)", offset: fall ? 0.3 : 0.25 }, { opacity: 1, offset: 0.7 }, { opacity: 0 }], { duration: fall ? 1900 : 1500, delay: dl || 0, easing: fall ? "ease-in" : "ease-out" });
  return s;
}
/* the giant blade: it falls point-down, its tip lands on the ground at the 570 ms impact, it shudders, stays standing in the ground for about a second and then fades away */
function olStuckSword(g, x, y, sc, an) {
  var s = olSword(g, x, y, sc, 180, an, 0, null, -1),
    R = "rotate(",
    T = 3000;
  an(
    s,
    [
      { opacity: 0, transform: "translateY(-80px) " + R + "180deg) scale(1)", easing: "ease-in" },
      { opacity: 1, transform: "translateY(0px) " + R + "180deg) scale(1)", offset: 0.19, easing: "ease-out" },
      { opacity: 1, transform: "translateY(2px) " + R + "186deg) scale(1)", offset: 0.23, easing: "ease-in-out" },
      { opacity: 1, transform: "translateY(1px) " + R + "176deg) scale(1)", offset: 0.28, easing: "ease-in-out" },
      { opacity: 1, transform: "translateY(2px) " + R + "182deg) scale(1)", offset: 0.34, easing: "ease-out" },
      { opacity: 1, transform: "translateY(2px) " + R + "180deg) scale(1)", offset: 0.42 },
      { opacity: 1, transform: "translateY(2px) " + R + "180deg) scale(1)", offset: 0.78, easing: "ease-in" },
      { opacity: 0, transform: "translateY(2px) " + R + "180deg) scale(1)" },
    ],
    { duration: T },
  );
  return s;
}
/* a flat shock ring on the ground */
function olWave(g, x, y, r, n, an, dl, sw, gap) {
  for (var i = 0; i < n; i++) {
    var e = mfx(g, "ellipse", { cx: x, cy: y + 4, rx: r, ry: r * 0.4, fill: "none", stroke: i % 2 ? OLP[1] : OLP[0], "stroke-width": sw || 3, opacity: 0 });
    an(e, [{ opacity: 0.95, transform: "scale(.15)" }, { opacity: 0.6, offset: 0.5 }, { opacity: 0, transform: "scale(2.2)" }], { duration: 1100, delay: (dl || 0) + i * (gap || 200), easing: "ease-out" });
  }
}
/* cracks of light running out over the ground */
function olCrack(g, x, y, n, len, an, dl) {
  for (var i = 0; i < n; i++) {
    var a = (i / n) * 6.283 + rnd(-0.2, 0.2),
      l = len * rnd(0.7, 1.1),
      e = mfx(g, "path", { d: "M" + x + " " + (y + 4) + " l" + (Math.cos(a) * l * 0.5).toFixed(1) + " " + (Math.sin(a) * l * 0.2 + rnd(-2, 2)).toFixed(1) + " l" + (Math.cos(a) * l * 0.5).toFixed(1) + " " + (Math.sin(a) * l * 0.2 + rnd(-3, 3)).toFixed(1), fill: "none", stroke: OLP[1], "stroke-width": 1.6, "stroke-linecap": "round", pathLength: 1, "stroke-dasharray": 1, "stroke-dashoffset": 1, opacity: 0 });
    an(e, [{ opacity: 1, strokeDashoffset: 1 }, { opacity: 1, strokeDashoffset: 0, offset: 0.25 }, { opacity: 0.9, offset: 0.7 }, { opacity: 0 }], { duration: 1800, delay: dl || 0, easing: "ease-out" });
  }
}
/* a puff of cloud that slides away sideways */
function olCloud(g, x, y, dx, an, dl, dur) {
  [0, 1, 2].forEach(function (i) {
    var c = mfx(g, "ellipse", { cx: x + i * 9 * Math.sign(dx || 1), cy: y + (i % 2) * 4, rx: 15 - i * 2, ry: 7, fill: "rgba(255,246,207,.55)", opacity: 0 });
    an(c, [{ opacity: 0, transform: "translateX(0)" }, { opacity: 0.85, offset: 0.2 }, { opacity: 0.8, offset: 0.5 }, { opacity: 0, transform: "translateX(" + dx + "px)" }], { duration: dur || 2000, delay: dl || 0, easing: "ease-in-out" });
  });
}
/* wings of light, one each side of a point */
function olWing(g, x, y, sc, an, dl, dur) {
  [-1, 1].forEach(function (s) {
    var w = mfx(g, "path", { d: "M" + x + " " + y + " q" + s * 18 * sc + " " + -26 * sc + " " + s * 40 * sc + " " + -8 * sc + " q" + s * -8 * sc + " " + 6 * sc + " " + s * -12 * sc + " " + 10 * sc + " q" + s * -6 * sc + " " + 4 * sc + " " + s * -10 * sc + " " + 10 * sc + " q" + s * -6 * sc + " " + 2 * sc + " " + s * -10 * sc + " " + 8 * sc + " z", fill: "rgba(255,246,207,.75)", stroke: OLP[1], "stroke-width": 1.2, opacity: 0 });
    w.style.transformBox = "fill-box";
    w.style.transformOrigin = s < 0 ? "right center" : "left center";
    an(w, [{ opacity: 0, transform: "scaleX(.1)" }, { opacity: 1, transform: "scaleX(1)", offset: 0.3 }, { opacity: 0.9, offset: 0.75 }, { opacity: 0, transform: "scaleX(1.1)" }], { duration: dur || 2200, delay: dl || 0, easing: "ease-out" });
  });
}
/* the dim, for as long as a picture needs */
function olDimFor(g, an, dur, peak) {
  var dim = mfx(g, "rect", { x: -9000, y: -9000, width: 18000, height: 18000, fill: "#1c1406", opacity: 0 });
  an(dim, [{ opacity: 0 }, { opacity: peak || 0.45, offset: 0.15 }, { opacity: peak || 0.45, offset: 0.8 }, { opacity: 0 }], { duration: dur });
}
/* the space a picture is drawn on, or the first space of the picked set */
var FXOATH = {
  /* a scroll unrolls, a wax seal is pressed, a ring of light spreads */
  "oath-sworn-oath": function (g, x, y, an, fx, si) {
    var t = olT();
    olHalo(g, x, y, 22, 8, an, 0, 2000);
    var sc = mfx(g, "rect", { x: x - 14, y: y - 10, width: 28, height: 20, rx: 2, fill: "#f6ecc8", stroke: OLP[2], "stroke-width": 1.4, opacity: 0 });
    an(sc, [{ opacity: 0, transform: "scaleX(.1)" }, { opacity: 1, transform: "scaleX(1)", offset: 0.3 }, { opacity: 1, offset: 0.8 }, { opacity: 0 }], { duration: 1900, easing: "ease-out" });
    [-4, 0, 4].forEach(function (o, i) {
      var l = mfx(g, "line", { x1: x - 9, y1: y - 4 + i * 4, x2: x + 9 - i * 2, y2: y - 4 + i * 4, stroke: OLP[3], "stroke-width": 1, opacity: 0 });
      an(l, [{ opacity: 0 }, { opacity: 0 , offset: 0.3 }, { opacity: 0.8, offset: 0.4 }, { opacity: 0.8, offset: 0.8 }, { opacity: 0 }], { duration: 1900 });
    });
    var w = mfx(g, "circle", { cx: x + 8, cy: y + 7, r: 5, fill: "#b8321f", stroke: "#6a1a10", "stroke-width": 1, opacity: 0 });
    an(w, [{ opacity: 0, transform: "scale(2)" }, { opacity: 0, transform: "scale(2)", offset: 0.4 }, { opacity: 1, transform: "scale(1)", offset: 0.5 }, { opacity: 1, offset: 0.8 }, { opacity: 0 }], { duration: 1900, easing: "ease-in" });
    olRings(g, x, y, 16, 2, an, 900);
    olLayers(g, x, y, an, t, 700, si);
  },
  /* two glowing hands, motes of light rise */
  "oath-lay-on-hands": function (g, x, y, an, fx, si) {
    var t = olT();
    [-1, 1].forEach(function (s) {
      var h = mfx(g, "path", { d: "M" + (x + s * 3) + " " + (y + 8) + " q" + s * 9 + " -2 " + s * 8 + " -12 q" + s * -5 + " 2 " + s * -8 + " 6 z", fill: OLP[0], stroke: OLP[2], "stroke-width": 1, opacity: 0 });
      an(h, [{ opacity: 0, transform: "translateY(10px)" }, { opacity: 1, transform: "translateY(0)", offset: 0.25 }, { opacity: 1, offset: 0.75 }, { opacity: 0 }], { duration: 1700, easing: "ease-out" });
    });
    olMotes(g, x, y - 2, 8, an, 300, 12);
    olRings(g, x, y - 4, 12, 1, an, 400);
    olLayers(g, x, y, an, t, 500, si);
  },
  /* a beam of light strikes the group, a flash and a scorch ring */
  /* three sizes: one thin beam, three beams one after another, the sky opens on a pillar of light */
  "oath-smite": function (g, x, y, an, fx, si) {
    var t = olT();
    if (t === 1) {
      olBeam(g, x, y, 10, 80, an, 0, 1200);
      olFlash(g, x, y, 14, an, 300);
      olWave(g, x, y, 12, 1, an, 300, 2);
      olMotes(g, x, y, 4, an, 400, 8);
    } else if (t === 2) {
      [-14, 0, 14].forEach(function (o, i) {
        olBeam(g, x + o, y + (i % 2) * 3, 8, 90, an, i * 260, 1000);
        olFlash(g, x + o, y, 11, an, i * 260 + 280);
      });
      olWave(g, x, y, 18, 2, an, 700, 3);
      olRings(g, x, y, 14, 2, an, 800);
      olMotes(g, x, y, 9, an, 700, 18);
    } else {
      olDimFor(g, an, 2600, 0.4);
      olCloud(g, x - 6, y - 74, -26, an, 100, 1700);
      olCloud(g, x + 6, y - 74, 26, an, 100, 1700);
      olHalo(g, x, y - 70, 24, 8, an, 300, 2000);
      olBeam(g, x, y, 22, 150, an, 700, 1500);
      olFlash(g, x, y, 30, an, 900);
      olCrack(g, x, y, 9, 34, an, 950);
      olWave(g, x, y, 22, 3, an, 950, 4, 220);
      olMotes(g, x, y, 16, an, 1000, 22);
      var wf = mfx(g, "circle", { cx: x, cy: y, r: 60, fill: OLP[0], opacity: 0 });
      an(wf, [{ opacity: 0 }, { opacity: 0.6, offset: 0.2 }, { opacity: 0 }], { duration: 900, delay: 1700 });
    }
  },
  /* an arc of a blade of light, rings of sound */
  /* three sizes: one arc, two crossing blades, a giant blade that lands */
  "oath-booming-blade": function (g, x, y, an, fx, si) {
    var t = olT();
    function arc(sx, d, dl, w) {
      var a = mfx(g, "path", { d: "M" + (x - 18 * sx) + " " + (y - 14) + " q" + 22 * sx + " 4 " + 36 * sx + " 28", fill: "none", stroke: OLP[0], "stroke-width": w, "stroke-linecap": "round", pathLength: 1, "stroke-dasharray": 1, "stroke-dashoffset": 1, opacity: 0 });
      an(a, [{ opacity: 1, strokeDashoffset: 1 }, { opacity: 1, strokeDashoffset: 0, offset: 0.3 }, { opacity: 1, offset: 0.6 }, { opacity: 0 }], { duration: 1200, delay: dl, easing: "ease-out" });
    }
    if (t === 1) {
      olSword(g, x, y, 1.2, 45, an, 0);
      arc(1, 0, 200, 3);
      olWave(g, x, y, 14, 1, an, 450, 2.5);
    } else if (t === 2) {
      olSword(g, x - 8, y, 1.3, 45, an, 0);
      olSword(g, x + 8, y, 1.3, -45, an, 150);
      arc(1, 0, 200, 3);
      arc(-1, 0, 350, 3);
      olFlash(g, x, y, 14, an, 520);
      olWave(g, x, y, 15, 2, an, 520, 3, 220);
      olMotes(g, x, y, 8, an, 560, 16);
    } else {
      olDimFor(g, an, 3000, 0.3);
      olStuckSword(g, x, y - 6, 3, an);
      olFlash(g, x, y, 26, an, 560);
      olCrack(g, x, y, 8, 32, an, 580);
      olWave(g, x, y, 18, 3, an, 580, 5, 230);
      arc(1, 0, 300, 5);
      arc(-1, 0, 420, 5);
      olMotes(g, x, y, 14, an, 650, 22);
    }
  },
  /* light blades spin in a ring round the group */
  "oath-blade-ward": function (g, x, y, an, fx, si) {
    var t = olT();
    olHalo(g, x, y, 20, 8, an, 0, 1800);
    for (var i = 0; i < 4; i++) {
      var a = (i / 4) * 6.283,
        b = mfx(g, "path", { d: "M" + (x + Math.cos(a) * 20) + " " + (y + Math.sin(a) * 8 - 6) + " l2 10 h-4 z", fill: OLP[0], stroke: OLP[2], "stroke-width": 0.8, opacity: 0 });
      an(b, [{ opacity: 0, transform: "translate(0,-8px)" }, { opacity: 1, transform: "translate(0,0)", offset: 0.25 }, { opacity: 1, offset: 0.75 }, { opacity: 0 }], { duration: 1700, delay: i * 120, easing: "ease-out" });
    }
    olLayers(g, x, y, an, t, 400, si);
  },
  /* a dome of gold light shimmers over the space */
  "oath-shield-of-faith": function (g, x, y, an, fx, si) {
    var t = olT(),
      d = mfx(g, "path", { d: "M" + (x - 20) + " " + (y + 8) + " a20 22 0 0 1 40 0 z", fill: "rgba(243,220,138,.28)", stroke: OLP[1], "stroke-width": 2, opacity: 0 });
    an(d, OLLIFE, { duration: 1900, easing: "ease-out" });
    var s = mfx(g, "path", { d: "M" + (x - 13) + " " + (y + 4) + " a13 15 0 0 1 8 -12", fill: "none", stroke: OLP[0], "stroke-width": 2, "stroke-linecap": "round", opacity: 0 });
    an(s, [{ opacity: 0 }, { opacity: 0.9, offset: 0.4 }, { opacity: 0 }], { duration: 1500, delay: 300 });
    olRings(g, x, y, 18, 2, an, 500);
    olLayers(g, x, y, an, t, 500, si);
  },
  /* a gold circle burns onto the ground, rays rise from it */
  "oath-consecrate": function (g, x, y, an, fx, si) {
    var t = olT();
    olHalo(g, x, y + 3, 20, 8, an, 0, 2000);
    olHalo(g, x, y + 3, 12, 5, an, 150, 1900);
    for (var i = 0; i < 6; i++) {
      var a = (i / 6) * 6.283,
        r = mfx(g, "line", { x1: x + Math.cos(a) * 6, y1: y + 3 + Math.sin(a) * 2.4, x2: x + Math.cos(a) * 18, y2: y + 3 + Math.sin(a) * 7 - 8, stroke: OLP[0], "stroke-width": 1.6, "stroke-linecap": "round", opacity: 0 });
      an(r, [{ opacity: 0 }, { opacity: 0.9, offset: 0.3 }, { opacity: 0.9, offset: 0.7 }, { opacity: 0 }], { duration: 1800, delay: 200 + i * 60 });
    }
    olMotes(g, x, y, 7, an, 400, 14);
    olLayers(g, x, y, an, t, 500, si);
  },
  /* golden chevrons rise over the battle */
  "oath-blessing-of-might": function (g, x, y, an, fx, si) {
    var t = olT();
    for (var i = 0; i < 3; i++) {
      var c = mfx(g, "path", { d: "M" + (x - 9) + " " + (y + 4 - i * 9) + " l9 -8 l9 8", fill: "none", stroke: i === 1 ? OLP[0] : OLP[1], "stroke-width": 3, "stroke-linecap": "round", "stroke-linejoin": "round", opacity: 0 });
      an(c, [{ opacity: 0, transform: "translateY(10px)" }, { opacity: 1, transform: "translateY(0)", offset: 0.3 }, { opacity: 1, offset: 0.7 }, { opacity: 0, transform: "translateY(-10px)" }], { duration: 1700, delay: i * 180, easing: "ease-out" });
    }
    olRings(g, x, y, 14, 2, an, 600);
    olLayers(g, x, y, an, t, 500, si);
  },
  /* a white dome with a dove */
  "oath-sanctuary": function (g, x, y, an, fx, si) {
    var t = olT(),
      d = mfx(g, "path", { d: "M" + (x - 18) + " " + (y + 8) + " a18 20 0 0 1 36 0 z", fill: "rgba(255,246,207,.3)", stroke: OLP[0], "stroke-width": 1.8, opacity: 0 });
    an(d, OLLIFE, { duration: 1900, easing: "ease-out" });
    var v = mfx(g, "path", { d: "M" + (x - 10) + " " + (y - 4) + " q5 -8 10 0 q5 -8 10 0 q-5 3 -10 6 q-5 -3 -10 -6 z", fill: OLP[0], stroke: OLP[2], "stroke-width": 1, opacity: 0 });
    an(v, [{ opacity: 0, transform: "translate(-20px,-8px)" }, { opacity: 1, transform: "translate(0,0)", offset: 0.4 }, { opacity: 1, offset: 0.8 }, { opacity: 0 }], { duration: 1900, easing: "ease-out" });
    olRings(g, x, y, 16, 1, an, 500);
    olLayers(g, x, y, an, t, 500, si);
  },
  /* a sword stands in the ground under a halo */
  "oath-martyr-s-stand": function (g, x, y, an, fx, si) {
    var t = olT();
    olSword(g, x, y + 2, 1.1, 180, an, 0);
    olHalo(g, x, y - 14, 10, 3.6, an, 300, 1700);
    olFlash(g, x, y + 8, 10, an, 150);
    olMotes(g, x, y, 5, an, 500, 8);
    olRings(g, x, y, 16, 2, an, 600);
    olLayers(g, x, y, an, t, 600, si);
  },
  /* motes gather into a spark that rises and bursts */
  "oath-revivify": function (g, x, y, an, fx, si) {
    var t = olT();
    for (var i = 0; i < 8; i++) {
      var a = (i / 8) * 6.283,
        m = mfx(g, "circle", { cx: x + Math.cos(a) * 24, cy: y + Math.sin(a) * 14, r: 2, fill: pk(OLP), opacity: 0 });
      an(m, [{ opacity: 0, transform: "translate(0,0)" }, { opacity: 1, transform: "translate(0,0)", offset: 0.2 }, { opacity: 1, transform: "translate(" + (-Math.cos(a) * 24).toFixed(0) + "px," + (-Math.sin(a) * 14).toFixed(0) + "px)", offset: 0.6 }, { opacity: 0, transform: "translate(" + (-Math.cos(a) * 24).toFixed(0) + "px," + (-Math.sin(a) * 14 - 14).toFixed(0) + "px)" }], { duration: 1500, delay: i * 50, easing: "ease-in" });
    }
    olFlash(g, x, y, 14, an, 800);
    olBeam(g, x, y + 4, 6, 40, an, 800, 900);
    olRings(g, x, y, 12, 2, an, 800);
    olLayers(g, x, y, an, t, 800, si);
  },
  /* the sky opens: a sunburst of beams, a ring of light on every picked space */
  /* the sky opens: Strike sends a column and a rain of bolts, Return sends wings and gold light, Blessing sends a rain of coins and treasure cards */
  "oath-divine-intervention": function (g, x, y, an, fx, si) {
    var m = fx && fx.x && fx.x.m,
      bless = m === "bless",
      rev = m === "rev";
    olDimFor(g, an, 3900, rev || bless ? 0.32 : 0.5);
    olCloud(g, x - 8, y - 78, -34, an, 100, 2200);
    olCloud(g, x + 8, y - 78, 34, an, 100, 2200);
    olCloud(g, x - 4, y - 66, -26, an, 250, 2000);
    olCloud(g, x + 4, y - 66, 26, an, 250, 2000);
    olHalo(g, x, y - 72, 36, 12, an, 450, 3200);
    olHalo(g, x, y - 72, 22, 7, an, 700, 2900);
    for (var i = 0; i < 9; i++) {
      var a = -1.2 + i * 0.3,
        r = mfx(g, "line", { x1: x, y1: y - 72, x2: x + Math.sin(a) * 90, y2: y - 72 + Math.cos(a) * 80, stroke: i % 2 ? OLP[1] : OLP[0], "stroke-width": 3, "stroke-linecap": "round", opacity: 0 });
      an(r, [{ opacity: 0 }, { opacity: 0.55, offset: 0.25 }, { opacity: 0.45, offset: 0.7 }, { opacity: 0 }], { duration: 3000, delay: 600 + i * 50 });
    }
    if (bless) {
      olBeam(g, x, y, 22, 130, an, 1000, 2400);
      for (var c = 0; c < 22; c++) {
        var cx = x + rnd(-22, 22),
          coin = mfx(g, "ellipse", { cx: cx, cy: y - 64, rx: rnd(2.2, 3.4), ry: rnd(2.2, 3.4), fill: pk([OLP[1], OLP[0], "#e8b830"]), stroke: OLP[2], "stroke-width": 0.6, opacity: 0 });
        an(coin, [{ opacity: 0, transform: "translateY(0)" }, { opacity: 1, offset: 0.15 }, { opacity: 1, offset: 0.8 }, { opacity: 0, transform: "translateY(" + rnd(64, 74).toFixed(0) + "px)" }], { duration: 1300, delay: 1100 + c * 70, easing: "ease-in" });
      }
      var heap = mfx(g, "path", { d: "M" + (x - 16) + " " + (y + 6) + " q16 -22 32 0 z", fill: "#e8b830", stroke: OLP[2], "stroke-width": 1, opacity: 0 });
      an(heap, [{ opacity: 0, transform: "scaleY(.1)" }, { opacity: 1, transform: "scaleY(1)", offset: 0.4 }, { opacity: 1, offset: 0.8 }, { opacity: 0 }], { duration: 2200, delay: 1500, easing: "ease-out" });
      for (var q = 0; q < 3; q++) {
        var cd = mfx(g, "rect", { x: x - 5 + (q - 1) * 14, y: y - 12, width: 10, height: 14, rx: 1.5, fill: "rgba(255,246,207,.85)", stroke: OLP[1], "stroke-width": 1, opacity: 0 });
        an(cd, [{ opacity: 0, transform: "translateY(0)" }, { opacity: 1, offset: 0.25 }, { opacity: 0, transform: "translateY(-44px)" }], { duration: 1600, delay: 2100 + q * 220, easing: "ease-out" });
      }
      olFlash(g, x, y, 18, an, 1700);
      olRings(g, x, y, 14, 3, an, 1700);
      olMotes(g, x, y, 14, an, 1800, 20);
      var bf = mfx(g, "circle", { cx: x, cy: y, r: 50, fill: OLP[0], opacity: 0 });
      an(bf, [{ opacity: 0 }, { opacity: 0.4, offset: 0.4 }, { opacity: 0 }], { duration: 1000, delay: 2900 });
    } else if (rev) {
      olWing(g, x, y - 20, 1.3, an, 1000, 2600);
      olBeam(g, x, y, 12, 100, an, 1100, 2200);
      for (var j = 0; j < 14; j++) {
        var m = mfx(g, "circle", { cx: x + rnd(-24, 24), cy: y - 60, r: rnd(1.5, 3), fill: pk(OLP), opacity: 0 });
        an(m, [{ opacity: 0, transform: "translateY(0)" }, { opacity: 1, offset: 0.2 }, { opacity: 0.9, offset: 0.7 }, { opacity: 0, transform: "translateY(" + rnd(60, 74).toFixed(0) + "px)" }], { duration: 1900, delay: 1300 + j * 110, easing: "ease-in" });
      }
      olFlash(g, x, y, 18, an, 1500);
      olRings(g, x, y, 14, 3, an, 1500);
      olMotes(g, x, y, 12, an, 1800, 18);
      var sp = mfx(g, "circle", { cx: x, cy: y, r: 4, fill: OLP[0], opacity: 0 });
      an(sp, [{ opacity: 0, transform: "translateY(0)" }, { opacity: 1, offset: 0.3 }, { opacity: 0, transform: "translateY(-60px)" }], { duration: 1500, delay: 2000, easing: "ease-out" });
      var sf = mfx(g, "circle", { cx: x, cy: y, r: 50, fill: OLP[0], opacity: 0 });
      an(sf, [{ opacity: 0 }, { opacity: 0.4, offset: 0.4 }, { opacity: 0 }], { duration: 1000, delay: 2900 });
    } else {
      olBeam(g, x, y, 26, 160, an, 1200, 1700);
      olFlash(g, x, y, 30, an, 1350);
      olCrack(g, x, y, 10, 36, an, 1400);
      olWave(g, x, y, 24, 3, an, 1400, 4, 230);
      for (var q = 0; q < 8; q++) olBeam(g, x + rnd(-20, 20), y + rnd(-4, 6), 4, 90, an, 1600 + q * 130, 700);
      olMotes(g, x, y, 16, an, 1500, 24);
      var wf = mfx(g, "circle", { cx: x, cy: y, r: 80, fill: OLP[0], opacity: 0 });
      an(wf, [{ opacity: 0 }, { opacity: 0.75, offset: 0.25 }, { opacity: 0 }], { duration: 1000, delay: 2900 });
    }
  },
  /* footprints, a staff and a lantern */
  "oath-pilgrimage": function (g, x, y, an, fx, si) {
    var t = olT();
    for (var i = 0; i < 5; i++) {
      var f = mfx(g, "ellipse", { cx: x - 24 + i * 12, cy: y + 8 - (i % 2) * 4 - i * 1.5, rx: 2.4, ry: 3.4, fill: OLP[2], opacity: 0 });
      an(f, [{ opacity: 0 }, { opacity: 0.8, offset: 0.2 }, { opacity: 0.8, offset: 0.7 }, { opacity: 0 }], { duration: 1700, delay: i * 160 });
    }
    var st = mfx(g, "line", { x1: x + 14, y1: y + 10, x2: x + 14, y2: y - 14, stroke: "#7a5a2a", "stroke-width": 2.4, "stroke-linecap": "round", opacity: 0 });
    an(st, OLLIFE, { duration: 1700, delay: 500, easing: "ease-out" });
    var l = mfx(g, "circle", { cx: x + 14, cy: y - 14, r: 4, fill: OLP[0], stroke: OLP[2], "stroke-width": 1, opacity: 0 });
    an(l, [{ opacity: 0 }, { opacity: 1, offset: 0.3 }, { opacity: 0.7, offset: 0.5 }, { opacity: 1, offset: 0.7 }, { opacity: 0 }], { duration: 1700, delay: 500 });
    olMotes(g, x + 14, y - 14, 4, an, 700, 4);
    olLayers(g, x, y, an, t, 500, si);
  },
  /* pulsing halo rings round the unit */
  "oath-radiant-aura": function (g, x, y, an, fx, si) {
    var t = olT();
    for (var i = 0; i < 3; i++) {
      var h = mfx(g, "ellipse", { cx: x, cy: y, rx: 12, ry: 12, fill: "none", stroke: i === 1 ? OLP[0] : OLP[1], "stroke-width": 2.2, opacity: 0 });
      an(h, [{ opacity: 0.9, transform: "scale(.6)" }, { opacity: 0.6, transform: "scale(1.3)", offset: 0.5 }, { opacity: 0, transform: "scale(2)" }], { duration: 1400, delay: i * 350, easing: "ease-out" });
    }
    var c = mfx(g, "circle", { cx: x, cy: y, r: 9, fill: "rgba(255,246,207,.45)", opacity: 0 });
    an(c, OLLIFE, { duration: 1800 });
    olMotes(g, x, y, 6, an, 300, 12);
    olLayers(g, x, y, an, t, 500, si);
  },
  /* a candle flame, links of a chain break */
  "oath-penance": function (g, x, y, an, fx, si) {
    var t = olT(),
      c = mfx(g, "rect", { x: x - 2.6, y: y - 2, width: 5.2, height: 14, rx: 1, fill: "#f6ecc8", stroke: OLP[2], "stroke-width": 1, opacity: 0 });
    an(c, OLLIFE, { duration: 1800, easing: "ease-out" });
    var f = mfx(g, "path", { d: "M" + x + " " + (y - 3) + " q-5 -6 0 -13 q5 7 0 13z", fill: OLP[1], stroke: OLP[0], "stroke-width": 0.8, opacity: 0 });
    an(f, [{ opacity: 0, transform: "scale(.3)" }, { opacity: 1, transform: "scale(1)", offset: 0.25 }, { opacity: 0.8, transform: "scale(1.1)", offset: 0.5 }, { opacity: 1, transform: "scale(1)", offset: 0.75 }, { opacity: 0 }], { duration: 1800 });
    [-1, 1].forEach(function (s) {
      var k = mfx(g, "ellipse", { cx: x + s * 12, cy: y + 4, rx: 4, ry: 2.6, fill: "none", stroke: "#8a8a92", "stroke-width": 1.6, opacity: 0 });
      an(k, [{ opacity: 0 }, { opacity: 1, offset: 0.2 }, { opacity: 1, transform: "translate(0,0)", offset: 0.5 }, { opacity: 0, transform: "translate(" + s * 14 + "px,12px) rotate(" + s * 50 + "deg)" }], { duration: 1700, delay: 200, easing: "ease-in" });
    });
    olMotes(g, x, y - 8, 4, an, 600, 5);
    olLayers(g, x, y, an, t, 600, si);
  },
  /* dark wisps are burned away by a flash of light */
  "oath-remove-curse": function (g, x, y, an, fx, si) {
    var t = olT();
    for (var i = 0; i < 5; i++) {
      var w = mfx(g, "path", { d: "M" + (x - 14 + i * 7) + " " + (y + 6) + " q4 -8 -2 -14 q8 4 4 14z", fill: "#3a2a4a", opacity: 0 });
      an(w, [{ opacity: 0.8, transform: "translateY(0)" }, { opacity: 0.8, offset: 0.35 }, { opacity: 0, transform: "translateY(-16px) scale(.4)" }], { duration: 1500, delay: i * 40, easing: "ease-in" });
    }
    olFlash(g, x, y, 20, an, 450);
    olMotes(g, x, y, 8, an, 500, 16);
    olRings(g, x, y, 14, 2, an, 450);
    olLayers(g, x, y, an, t, 450, si);
  },
};
Object.keys(FXOATH).forEach(function (cid) {
  FXKIT[cid] = FXOATH[cid];
  FXNOSC[cid] = 1;
});
window.RealmOathMapFx = { T: olT, picts: FXOATH };
