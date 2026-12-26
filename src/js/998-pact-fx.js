/* ===== Pact card effects on the map (request HW): lilac fae magic, thorns, moths, glass and gold =====
   One hand-made picture per card, sized by the tier (FXT.t: 1 Small, 2 Medium, 3 Big): Small = the picture alone, Medium adds rings and wisps,
   Big adds a dark lilac dim and more of everything. Eldritch Blast (hits) and Unseelie Muster (Foot Soldiers) read the amount from fx.x.
   Ids are in FXNOSC (no generic scale/extras). */
var PPC = ["#fbeaff", "#f3d0ff", "#e8a0ff", "#8a3fb0", "#2a0a3a"];
DFX.pact = { c: [PPC[2], PPC[1], PPC[3]] };
function ppT() {
  return FXT ? FXT.t : 1;
}
function ppAmt(fx, key, d) {
  var v = fx && fx.x && fx.x[key];
  return v > 0 ? v : d;
}
var PPLIFE = [{ opacity: 0, transform: "scale(.4)" }, { opacity: 1, transform: "scale(1)", offset: 0.2 }, { opacity: 1, offset: 0.75 }, { opacity: 0, transform: "scale(1.1)" }];
function ppFill(e) {
  e.style.transformBox = "fill-box";
  e.style.transformOrigin = "center";
  return e;
}
function ppRings(g, x, y, r, n, an, dl) {
  for (var i = 0; i < n; i++) {
    var e = mfx(g, "circle", { cx: x, cy: y, r: r, fill: "none", stroke: PPC[2], "stroke-width": 2.2, opacity: 0 });
    an(e, [{ opacity: 0.9, transform: "scale(.2)" }, { opacity: 0, transform: "scale(2)" }], { duration: 1000, delay: (dl || 0) + i * 220, easing: "ease-out" });
  }
}
/* wisps of light that drift up from a spot */
function ppMotes(g, x, y, n, an, dl, spread) {
  for (var i = 0; i < n; i++) {
    var e = mfx(g, "circle", { cx: x + rnd(-(spread || 18), spread || 18), cy: y + rnd(0, 10), r: rnd(1.2, 2.8), fill: pk(PPC), opacity: 0 });
    an(e, [{ opacity: 0, transform: "translate(0,0)" }, { opacity: 1, transform: "translate(0,-10px)", offset: 0.25 }, { opacity: 0, transform: "translate(" + rnd(-8, 8).toFixed(0) + "px," + -rnd(26, 44).toFixed(0) + "px)" }], { duration: rnd(1300, 1900), delay: (dl || 0) + i * 70, easing: "ease-out" });
  }
}
function ppDim(g, an, dur, peak) {
  var d = mfx(g, "rect", { x: -9000, y: -9000, width: 18000, height: 18000, fill: PPC[4], opacity: 0 });
  an(d, [{ opacity: 0 }, { opacity: peak || 0.4, offset: 0.2 }, { opacity: peak || 0.4, offset: 0.7 }, { opacity: 0 }], { duration: dur || 2200 });
}
function ppLayers(g, x, y, an, t, dl, si) {
  if (t >= 2) {
    ppRings(g, x, y, 14, t === 3 ? 3 : 2, an, dl || 0);
    ppMotes(g, x, y, t === 3 ? 14 : 6, an, (dl || 0) + 150);
  }
  if (t === 3 && !si) ppDim(g, an);
}
function ppFlash(g, x, y, r, an, dl) {
  var f = mfx(g, "circle", { cx: x, cy: y, r: r, fill: PPC[0], opacity: 0 });
  an(f, [{ opacity: 0.95, transform: "scale(.3)" }, { opacity: 0, transform: "scale(1.6)" }], { duration: 650, delay: dl || 0, easing: "ease-out" });
}
/* a jagged lilac bolt from (x1,y1) to (x2,y2) that is drawn in and fades */
function ppBolt(g, x1, y1, x2, y2, an, dl, w) {
  var d = "M" + x1 + " " + y1,
    n = 5;
  for (var i = 1; i < n; i++) d += " L" + (x1 + ((x2 - x1) * i) / n + rnd(-6, 6)).toFixed(1) + " " + (y1 + ((y2 - y1) * i) / n + rnd(-6, 6)).toFixed(1);
  d += " L" + x2 + " " + y2;
  var glow = mfx(g, "path", { d: d, fill: "none", stroke: PPC[2], "stroke-width": (w || 3) * 2.6, "stroke-linecap": "round", "stroke-linejoin": "round", opacity: 0, pathLength: 1, "stroke-dasharray": 1, "stroke-dashoffset": 1 }),
    core = mfx(g, "path", { d: d, fill: "none", stroke: PPC[0], "stroke-width": w || 3, "stroke-linecap": "round", "stroke-linejoin": "round", opacity: 0, pathLength: 1, "stroke-dasharray": 1, "stroke-dashoffset": 1 });
  an(glow, [{ opacity: 0.5, strokeDashoffset: 1 }, { opacity: 0.5, strokeDashoffset: 0, offset: 0.25 }, { opacity: 0 }], { duration: 700, delay: dl || 0, easing: "ease-out" });
  an(core, [{ opacity: 1, strokeDashoffset: 1 }, { opacity: 1, strokeDashoffset: 0, offset: 0.25 }, { opacity: 0 }], { duration: 700, delay: dl || 0, easing: "ease-out" });
}
/* a curling thorn that grows from the ground */
function ppThorn(g, x, y, h, lean, an, dl) {
  var e = ppFill(mfx(g, "path", { d: "M" + x + " " + y + " q" + lean * 0.4 + " " + -h * 0.6 + " " + lean + " " + -h + " q" + -lean * 0.2 + " " + h * 0.5 + " " + 4 + " " + h + "z", fill: PPC[3], stroke: PPC[2], "stroke-width": 1, opacity: 0 }));
  e.style.transformOrigin = "50% 100%";
  an(e, [{ opacity: 0, transform: "scaleY(.1)" }, { opacity: 1, transform: "scaleY(1)", offset: 0.25 }, { opacity: 1, offset: 0.7 }, { opacity: 0, transform: "scaleY(.6)" }], { duration: 1700, delay: dl || 0, easing: "ease-out" });
}
function ppCoin(g, x, y, r, fill, an, dl, drop) {
  var c = mfx(g, "g", { opacity: 0 });
  mfx(c, "circle", { cx: x, cy: y, r: r, fill: fill, stroke: PPC[0], "stroke-width": 1 });
  mfx(c, "circle", { cx: x, cy: y, r: r * 0.55, fill: "none", stroke: PPC[3], "stroke-width": 0.8 });
  an(c, [{ opacity: 0, transform: "translateY(" + -drop + "px)" }, { opacity: 1, transform: "translateY(" + -drop * 0.5 + "px)", offset: 0.25 }, { opacity: 1, transform: "translateY(0)", offset: 0.55 }, { opacity: 0, transform: "translateY(3px)" }], { duration: 1600, delay: dl || 0, easing: "ease-in" });
}
function ppStar(g, x, y, r, col, an, dl, dx, dy, dur) {
  var s = ppFill(mfx(g, "path", { d: "M" + x + " " + (y - r) + " L" + (x + r * 0.3) + " " + (y - r * 0.3) + " L" + (x + r) + " " + y + " L" + (x + r * 0.3) + " " + (y + r * 0.3) + " L" + x + " " + (y + r) + " L" + (x - r * 0.3) + " " + (y + r * 0.3) + " L" + (x - r) + " " + y + " L" + (x - r * 0.3) + " " + (y - r * 0.3) + "Z", fill: col, opacity: 0 }));
  an(s, [{ opacity: 0, transform: "translate(0,0) scale(.3)" }, { opacity: 1, transform: "translate(" + dx * 0.3 + "px," + dy * 0.3 + "px) scale(1)", offset: 0.2 }, { opacity: 1, offset: 0.7 }, { opacity: 0, transform: "translate(" + dx + "px," + dy + "px) scale(.5)" }], { duration: dur || 1700, delay: dl || 0, easing: "ease-out" });
}
var FXPACT = {
  /* a lilac wax seal is pressed down, thorns of light crack out from it */
  "pact-seal-the-bargain": function (g, x, y, an, fx, si) {
    var t = ppT(),
      w = ppFill(mfx(g, "circle", { cx: x, cy: y, r: 16, fill: PPC[3], stroke: PPC[2], "stroke-width": 2, opacity: 0 }));
    an(w, [{ opacity: 0, transform: "scale(2.4)" }, { opacity: 0, transform: "scale(2.4)", offset: 0.15 }, { opacity: 1, transform: "scale(.9)", offset: 0.35 }, { opacity: 1, transform: "scale(1)", offset: 0.42 }, { opacity: 1, offset: 0.8 }, { opacity: 0 }], { duration: 2300, easing: "ease-in" });
    var r = mfx(g, "path", { d: "M" + x + " " + (y + 8) + " q-9 -2 -8 -9 q2 -8 8 -4 q6 -4 8 4 q1 7 -8 9z M" + x + " " + (y + 8) + " v-3", fill: "none", stroke: PPC[1], "stroke-width": 1.6, opacity: 0 });
    an(r, [{ opacity: 0 }, { opacity: 0, offset: 0.4 }, { opacity: 1, offset: 0.48 }, { opacity: 1, offset: 0.8 }, { opacity: 0 }], { duration: 2300 });
    ppFlash(g, x, y, 22, an, 800);
    for (var i = 0; i < 6; i++) {
      var a = (i / 6) * 6.283,
        l = mfx(g, "line", { x1: x + Math.cos(a) * 18, y1: y + Math.sin(a) * 18, x2: x + Math.cos(a) * 32, y2: y + Math.sin(a) * 32, stroke: PPC[2], "stroke-width": 2, "stroke-linecap": "round", opacity: 0 });
      an(l, [{ opacity: 0, transform: "scale(.4)" }, { opacity: 1, transform: "scale(1)", offset: 0.2 }, { opacity: 0 }], { duration: 1200, delay: 800, easing: "ease-out" });
    }
    ppRings(g, x, y, 16, 2, an, 800);
    ppLayers(g, x, y, an, Math.max(t, 2), 800, si);
  },
  /* bolts of lilac light streak down into the space: one, a volley, a storm (by the hits) */
  "pact-eldritch-blast": function (g, x, y, an, fx, si) {
    var t = ppT(),
      h = ppAmt(fx, "h", t === 3 ? 6 : t === 2 ? 3 : 1),
      n = Math.min(10, h >= 6 ? 4 + Math.ceil(h / 2) : h >= 3 ? 3 + (h - 3) : 1),
      i;
    if (h >= 6 && !si) ppDim(g, an, 2000, 0.35);
    for (i = 0; i < n; i++) ppBolt(g, x + rnd(-40, 40) * (n > 1 ? 1 : 0.3) + 30, y - rnd(70, 110), x + rnd(-10, 10) * (n > 1 ? 1 : 0), y + rnd(-4, 4), an, i * (n > 4 ? 90 : 160), n === 1 ? 4 : 3);
    for (i = 0; i < n; i++) ppFlash(g, x + rnd(-8, 8), y, 10 + (t - 1) * 4, an, 180 + i * (n > 4 ? 90 : 160));
    ppRings(g, x, y, 14, t, an, 200);
    if (t >= 2) ppMotes(g, x, y, t === 3 ? 16 : 7, an, 300, 22);
  },
  /* a lilac sigil turns above the group and thorn marks bite in */
  "pact-hex": function (g, x, y, an, fx, si) {
    var t = ppT(),
      s = ppFill(mfx(g, "g", { opacity: 0 }));
    mfx(s, "circle", { cx: x, cy: y, r: 22, fill: "none", stroke: PPC[2], "stroke-width": 2 });
    mfx(s, "path", { d: "M" + x + " " + (y - 22) + " L" + (x + 19) + " " + (y + 11) + " L" + (x - 19) + " " + (y + 11) + "Z M" + x + " " + (y + 22) + " L" + (x + 19) + " " + (y - 11) + " L" + (x - 19) + " " + (y - 11) + "Z", fill: "none", stroke: PPC[1], "stroke-width": 1.6 });
    an(s, [{ opacity: 0, transform: "rotate(-90deg) scale(.4)" }, { opacity: 1, transform: "rotate(0deg) scale(1)", offset: 0.3 }, { opacity: 1, transform: "rotate(40deg) scale(1)", offset: 0.75 }, { opacity: 0, transform: "rotate(70deg) scale(.8)" }], { duration: 2000, easing: "ease-out" });
    for (var i = 0; i < 3; i++) ppThorn(g, x - 14 + i * 14, y + 14, 14 + i * 2, i - 1 ? 3 : -3, an, 500 + i * 120);
    ppLayers(g, x, y, an, t, 500, si);
  },
  /* drops of honey-lilac fall and gold coins and cards spin up */
  "pact-honeyed-terms": function (g, x, y, an, fx, si) {
    var t = ppT();
    for (var i = 0; i < 5; i++) {
      var d = mfx(g, "path", { d: "M" + (x - 16 + i * 8) + " " + (y - 20) + " q4 8 0 10 q-4 -2 0 -10z", fill: i % 2 ? PPC[2] : "#f4d27a", opacity: 0 });
      an(d, [{ opacity: 0, transform: "translateY(-16px)" }, { opacity: 1, transform: "translateY(10px)", offset: 0.4 }, { opacity: 0, transform: "translateY(26px)" }], { duration: 1300, delay: i * 110, easing: "ease-in" });
    }
    ppCoin(g, x - 8, y + 4, 7, "#f4d27a", an, 600, 22);
    var c = ppFill(mfx(g, "rect", { x: x + 2, y: y - 6, width: 12, height: 17, rx: 2, fill: PPC[1], stroke: PPC[3], "stroke-width": 1, opacity: 0 }));
    an(c, [{ opacity: 0, transform: "translateY(10px) rotate(0)" }, { opacity: 1, transform: "translateY(-6px) rotate(12deg)", offset: 0.4 }, { opacity: 0, transform: "translateY(-16px) rotate(24deg)" }], { duration: 1500, delay: 650, easing: "ease-out" });
    ppLayers(g, x, y, an, t, 600, si);
  },
  /* a dark mirror opens over the group, a flash, and shards of light fly back out of it */
  "pact-wicked-reflection": function (g, x, y, an, fx, si) {
    var t = ppT(),
      m = ppFill(mfx(g, "ellipse", { cx: x, cy: y - 4, rx: 14, ry: 21, fill: "#190626", stroke: PPC[1], "stroke-width": 2.4, opacity: 0 }));
    an(m, [{ opacity: 0, transform: "scale(.2)" }, { opacity: 1, transform: "scale(1)", offset: 0.25 }, { opacity: 1, offset: 0.75 }, { opacity: 0, transform: "scale(1.1)" }], { duration: 1900, easing: "ease-out" });
    var gl = mfx(g, "path", { d: "M" + (x - 6) + " " + (y - 14) + " l8 -3 M" + (x - 8) + " " + (y - 6) + " l12 -5", stroke: PPC[0], "stroke-width": 1.6, "stroke-linecap": "round", opacity: 0 });
    an(gl, [{ opacity: 0 }, { opacity: 0, offset: 0.3 }, { opacity: 0.9, offset: 0.4 }, { opacity: 0 }], { duration: 1900 });
    ppFlash(g, x, y, 22, an, 700);
    var n = 6 + (t - 1) * 3;
    for (var i = 0; i < n; i++) {
      var a = (i / n) * 6.283 + rnd(-0.15, 0.15),
        s = mfx(g, "path", { d: "M" + x + " " + y + " l3 -9 l3 9z", fill: i % 2 ? PPC[0] : PPC[2], opacity: 0 });
      s.style.transformBox = "fill-box";
      s.style.transformOrigin = "50% 100%";
      an(s, [{ opacity: 0, transform: "rotate(" + ((a * 180) / Math.PI + 90) + "deg) translateY(0)" }, { opacity: 1, transform: "rotate(" + ((a * 180) / Math.PI + 90) + "deg) translateY(-14px)", offset: 0.2 }, { opacity: 0, transform: "rotate(" + ((a * 180) / Math.PI + 90) + "deg) translateY(-44px)" }], { duration: 900, delay: 700 + i * 25, easing: "ease-out" });
    }
    ppLayers(g, x, y, an, t, 700, si);
  },
  /* a ribbon-wrapped box opens and thorns spring out of it */
  "pact-gift-unbidden": function (g, x, y, an, fx, si) {
    var t = ppT(),
      b = mfx(g, "g", { opacity: 0 });
    mfx(b, "rect", { x: x - 11, y: y - 2, width: 22, height: 15, fill: PPC[3], stroke: PPC[1], "stroke-width": 1.4 });
    mfx(b, "line", { x1: x, y1: y - 2, x2: x, y2: y + 13, stroke: PPC[1], "stroke-width": 2 });
    b.style.transformBox = "fill-box";
    b.style.transformOrigin = "center";
    an(b, [{ opacity: 0, transform: "translateY(-18px)" }, { opacity: 1, transform: "translateY(0)", offset: 0.25 }, { opacity: 1, offset: 0.75 }, { opacity: 0, transform: "scale(.8)" }], { duration: 1900, easing: "ease-in" });
    var lid = ppFill(mfx(g, "rect", { x: x - 13, y: y - 8, width: 26, height: 6, fill: PPC[2], stroke: PPC[1], "stroke-width": 1.2, opacity: 0 }));
    an(lid, [{ opacity: 0, transform: "translateY(-18px)" }, { opacity: 1, transform: "translateY(0)", offset: 0.25 }, { opacity: 1, transform: "translateY(0) rotate(0)", offset: 0.4 }, { opacity: 1, transform: "translate(8px,-16px) rotate(24deg)", offset: 0.55 }, { opacity: 0, transform: "translate(12px,-22px) rotate(34deg)" }], { duration: 1900 });
    for (var i = 0; i < 4; i++) ppThorn(g, x - 12 + i * 8, y - 2, 18 + (i % 2) * 6, i < 2 ? -6 : 6, an, 750 + i * 90);
    ppLayers(g, x, y, an, t, 750, si);
  },
  /* three stars rise one after another, each with a wish-trail */
  "pact-three-wishes": function (g, x, y, an, fx, si) {
    var t = ppT();
    for (var i = 0; i < 3; i++) {
      var sx = x - 18 + i * 18,
        tr = mfx(g, "line", { x1: sx, y1: y + 14, x2: sx, y2: y - 30, stroke: PPC[2], "stroke-width": 1.4, "stroke-linecap": "round", opacity: 0 });
      an(tr, [{ opacity: 0 }, { opacity: 0.6, offset: 0.3 }, { opacity: 0 }], { duration: 1300, delay: i * 420 });
      ppStar(g, sx, y + 10, 7, PPC[0], an, i * 420, 0, -40, 1500);
      ppStar(g, sx, y + 10, 11, PPC[2], an, i * 420, 0, -40, 1500);
    }
    ppFlash(g, x, y - 20, 16, an, 1250);
    ppLayers(g, x, y, an, t, 1200, si);
  },
  /* a few coins drop into a lilac pool and the toll rings out */
  "pact-fairy-toll": function (g, x, y, an, fx, si) {
    var t = ppT(),
      p = mfx(g, "ellipse", { cx: x, cy: y + 6, rx: 20, ry: 7, fill: "rgba(232,160,255,.28)", stroke: PPC[2], "stroke-width": 1.4, opacity: 0 });
    an(p, PPLIFE, { duration: 1900, easing: "ease-out" });
    for (var i = 0; i < 3; i++) ppCoin(g, x - 10 + i * 10, y + 2, 6, i === 1 ? PPC[1] : "#f4d27a", an, 200 + i * 220, 36);
    for (var j = 0; j < 3; j++) {
      var e = mfx(g, "ellipse", { cx: x, cy: y + 6, rx: 10, ry: 3.5, fill: "none", stroke: PPC[0], "stroke-width": 1.4, opacity: 0 });
      an(e, [{ opacity: 0.9, transform: "scale(.3)" }, { opacity: 0, transform: "scale(2.6)" }], { duration: 1100, delay: 600 + j * 260, easing: "ease-out" });
    }
    ppLayers(g, x, y, an, t, 700, si);
  },
  /* briars burst out of the ground and rows of Foot Soldiers rise from them: a handful, a squad, a horde (by the number called) */
  "pact-unseelie-muster": function (g, x, y, an, fx, si) {
    var t = ppT(),
      u = ppAmt(fx, "u", t === 3 ? 30 : t === 2 ? 15 : 5),
      n = u >= 30 ? 12 : u >= 15 ? 7 : 3,
      i;
    if (u >= 30 && !si) ppDim(g, an, 2400, 0.42);
    for (i = 0; i < n + 2; i++) ppThorn(g, x - 36 + (i / (n + 1)) * 72, y + 8, 16 + (i % 3) * 5, i % 2 ? 5 : -5, an, i * 50);
    for (i = 0; i < n; i++) {
      var sx = x - 30 + (i % 6) * 12 + (i >= 6 ? 6 : 0),
        sy = y + 2 - (i >= 6 ? 9 : 0) + (n <= 6 ? 0 : 0),
        s = mfx(g, "g", { opacity: 0 });
      mfx(s, "circle", { cx: sx, cy: sy - 9, r: 3, fill: PPC[1] });
      mfx(s, "path", { d: "M" + (sx - 3.5) + " " + (sy + 3) + " v-8 h7 v8z", fill: PPC[2] });
      mfx(s, "line", { x1: sx + 5, y1: sy + 2, x2: sx + 5, y2: sy - 10, stroke: PPC[0], "stroke-width": 1 });
      an(s, [{ opacity: 0, transform: "translateY(12px)" }, { opacity: 1, transform: "translateY(0)", offset: 0.25 }, { opacity: 1, offset: 0.72 }, { opacity: 0, transform: "translateY(-4px)" }], { duration: 2000, delay: 350 + i * 70, easing: "ease-out" });
    }
    ppRings(g, x, y + 4, 18, t, an, 300);
    if (t >= 2) ppMotes(g, x, y, t === 3 ? 16 : 8, an, 400, 30);
  },
  /* a stoppered bottle glows with a pale moon that pours out as light */
  "pact-bottled-moonlight": function (g, x, y, an, fx, si) {
    var t = ppT(),
      b = mfx(g, "g", { opacity: 0 });
    mfx(b, "path", { d: "M" + (x - 5) + " " + (y - 12) + " h10 v5 q9 3 9 13 q0 10 -14 10 q-14 0 -14 -10 q0 -10 9 -13z", fill: "rgba(251,234,255,.25)", stroke: PPC[1], "stroke-width": 1.6 });
    mfx(b, "circle", { cx: x, cy: y + 3, r: 6, fill: PPC[0] });
    mfx(b, "rect", { x: x - 4, y: y - 17, width: 8, height: 5, fill: PPC[3] });
    an(b, [{ opacity: 0 }, { opacity: 1, offset: 0.2 }, { opacity: 1, offset: 0.8 }, { opacity: 0 }], { duration: 2000 });
    var glow = mfx(g, "circle", { cx: x, cy: y + 3, r: 24, fill: "rgba(251,234,255,.3)", opacity: 0 });
    an(glow, [{ opacity: 0, transform: "scale(.3)" }, { opacity: 1, transform: "scale(1)", offset: 0.4 }, { opacity: 0 }], { duration: 2000, easing: "ease-out" });
    ppMotes(g, x, y - 8, 8 + t * 3, an, 500, 10);
    ppLayers(g, x, y, an, t, 600, si);
  },
  /* a surge of energy: chevrons rush up and the group crackles */
  "pact-fey-surge": function (g, x, y, an, fx, si) {
    var t = ppT();
    for (var i = 0; i < 3; i++) {
      var c = mfx(g, "path", { d: "M" + (x - 14) + " " + (y + 10 - i * 7) + " l14 -10 l14 10", fill: "none", stroke: i % 2 ? PPC[1] : PPC[2], "stroke-width": 3, "stroke-linecap": "round", "stroke-linejoin": "round", opacity: 0 });
      an(c, [{ opacity: 0, transform: "translateY(14px)" }, { opacity: 1, transform: "translateY(-4px)", offset: 0.35 }, { opacity: 0, transform: "translateY(-30px)" }], { duration: 1300, delay: i * 160, easing: "ease-out" });
    }
    for (var j = 0; j < 4; j++) ppBolt(g, x + rnd(-22, 22), y + 18, x + rnd(-22, 22), y - 22, an, 300 + j * 140, 2);
    ppFlash(g, x, y, 20, an, 400);
    ppLayers(g, x, y, an, t, 450, si);
  },
  /* two rings of dancing lights whirl round each other and trade places */
  "pact-second-dance": function (g, x, y, an, fx, si) {
    var t = ppT();
    [0, 1].forEach(function (k) {
      var cx = x + (k ? 10 : -10),
        grp = ppFill(mfx(g, "g", { opacity: 0 }));
      for (var i = 0; i < 5; i++) {
        var a = (i / 5) * 6.283;
        mfx(grp, "circle", { cx: cx + Math.cos(a) * 14, cy: y + Math.sin(a) * 14, r: 2.6, fill: k ? PPC[0] : PPC[2] });
      }
      grp.style.transformBox = "view-box";
      grp.style.transformOrigin = cx + "px " + y + "px";
      grp.style.transformBox = "view-box";
      an(grp, [{ opacity: 0, transform: "rotate(0deg) scale(.4)" }, { opacity: 1, transform: "rotate(" + (k ? -180 : 180) + "deg) scale(1)", offset: 0.4 }, { opacity: 1, transform: "rotate(" + (k ? -300 : 300) + "deg) scale(1)", offset: 0.75 }, { opacity: 0, transform: "rotate(" + (k ? -360 : 360) + "deg) scale(1.2)" }], { duration: 2000, easing: "ease-in-out" });
    });
    var d = mfx(g, "ellipse", { cx: x, cy: y, rx: 26, ry: 10, fill: "none", stroke: PPC[2], "stroke-width": 1.2, "stroke-dasharray": "3 4", opacity: 0 });
    an(d, PPLIFE, { duration: 2000 });
    ppLayers(g, x, y, an, t, 800, si);
  },
  /* one bolt, and its echo follows it a beat later, fainter and wider */
  "pact-echoing-bolt": function (g, x, y, an, fx, si) {
    var t = ppT();
    ppBolt(g, x + 26, y - 80, x, y, an, 0, 4);
    ppFlash(g, x, y, 12, an, 170);
    for (var i = 1; i <= 2; i++) {
      ppBolt(g, x + 26 + i * 8, y - 80, x + i * 14, y + 2, an, 350 * i, 2.4);
      ppFlash(g, x + i * 14, y, 9, an, 170 + 350 * i);
      var r = mfx(g, "ellipse", { cx: x + i * 14, cy: y + 4, rx: 12, ry: 4.5, fill: "none", stroke: PPC[2], "stroke-width": 1.6, opacity: 0 });
      an(r, [{ opacity: 0.8, transform: "scale(.3)" }, { opacity: 0, transform: "scale(2)" }], { duration: 900, delay: 170 + 350 * i, easing: "ease-out" });
    }
    ppLayers(g, x, y, an, t, 300, si);
  },
  /* threads unspool and the knot of a spell comes undone in a burst of loose light */
  "pact-unweave": function (g, x, y, an, fx, si) {
    var t = ppT(),
      knot = ppFill(mfx(g, "circle", { cx: x, cy: y, r: 11, fill: "none", stroke: PPC[2], "stroke-width": 3, opacity: 0 }));
    an(knot, [{ opacity: 0, transform: "scale(.5)" }, { opacity: 1, transform: "scale(1)", offset: 0.2 }, { opacity: 1, transform: "scale(1.1)", offset: 0.4 }, { opacity: 0, transform: "scale(1.6)" }], { duration: 1300 });
    var n = 6 + t * 2;
    for (var i = 0; i < n; i++) {
      var a = (i / n) * 6.283,
        len = 26 + (i % 3) * 8,
        e = mfx(g, "path", { d: "M" + x + " " + y + " q" + (Math.cos(a) * len * 0.5 + 6).toFixed(0) + " " + (Math.sin(a) * len * 0.5 - 6).toFixed(0) + " " + (Math.cos(a) * len).toFixed(0) + " " + (Math.sin(a) * len).toFixed(0), fill: "none", stroke: i % 2 ? PPC[1] : PPC[2], "stroke-width": 1.8, "stroke-linecap": "round", opacity: 0, pathLength: 1, "stroke-dasharray": 1, "stroke-dashoffset": 1 });
      an(e, [{ opacity: 1, strokeDashoffset: 1 }, { opacity: 1, strokeDashoffset: 0, offset: 0.4 }, { opacity: 0 }], { duration: 1300, delay: 450, easing: "ease-out" });
    }
    ppFlash(g, x, y, 20, an, 450);
    ppLayers(g, x, y, an, Math.max(t, 2), 450, si);
  },
  /* gold coins and a few turning leaves rain down in the lilac light */
  "pact-fae-gold": function (g, x, y, an, fx, si) {
    var t = ppT(),
      n = 4 + t * 2;
    for (var i = 0; i < n; i++) ppCoin(g, x - 22 + (i / (n - 1)) * 44 + rnd(-4, 4), y + rnd(-2, 8), 5 + (i % 2), i % 3 === 0 ? PPC[1] : "#f4d27a", an, i * 130, 34 + rnd(0, 14));
    for (var j = 0; j < 4; j++) ppStar(g, x - 18 + j * 12, y - 6 + (j % 2) * 8, 3, PPC[0], an, 400 + j * 160, rnd(-6, 6), -14, 900);
    ppLayers(g, x, y, an, t, 500, si);
  },
  /* a glass orb clouds over and an eye opens in it, whispers ripple out */
  "pact-whispering-glass": function (g, x, y, an, fx, si) {
    var t = ppT(),
      o = mfx(g, "circle", { cx: x, cy: y - 2, r: 15, fill: "rgba(251,234,255,.16)", stroke: PPC[1], "stroke-width": 1.8, opacity: 0 });
    an(o, [{ opacity: 0, transform: "scale(.4)" }, { opacity: 1, transform: "scale(1)", offset: 0.2 }, { opacity: 1, offset: 0.8 }, { opacity: 0, transform: "scale(1.1)" }], { duration: 2000, easing: "ease-out" });
    var eye = ppFill(mfx(g, "g", { opacity: 0 }));
    mfx(eye, "path", { d: "M" + (x - 10) + " " + (y - 2) + " q10 -9 20 0 q-10 9 -20 0z", fill: PPC[0] });
    mfx(eye, "circle", { cx: x, cy: y - 2, r: 3.2, fill: PPC[4] });
    an(eye, [{ opacity: 0, transform: "scaleY(.1)" }, { opacity: 0, transform: "scaleY(.1)", offset: 0.35 }, { opacity: 1, transform: "scaleY(1)", offset: 0.5 }, { opacity: 1, offset: 0.8 }, { opacity: 0, transform: "scaleY(.2)" }], { duration: 2000 });
    for (var i = 0; i < 3; i++) {
      var r = mfx(g, "path", { d: "M" + (x + 18 + i * 5) + " " + (y - 10) + " q6 8 0 16", fill: "none", stroke: PPC[2], "stroke-width": 1.4, "stroke-linecap": "round", opacity: 0 });
      an(r, [{ opacity: 0, transform: "translateX(-4px)" }, { opacity: 0.9, offset: 0.4 }, { opacity: 0, transform: "translateX(10px)" }], { duration: 1200, delay: 700 + i * 200, easing: "ease-out" });
    }
    ppLayers(g, x, y, an, t, 700, si);
  },
};
Object.keys(FXPACT).forEach(function (cid) {
  FXKIT[cid] = FXPACT[cid];
  FXNOSC[cid] = 1;
});
window.RealmPactMapFx = { T: ppT, picts: FXPACT };
