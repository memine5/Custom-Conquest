/* ===== Chord card effects on the map (request FD): bard and music themed =====
   One hand-made picture per card, read from the tier (FXT.t: 1 Small, 2 Medium, 3 Big): Small = the picture alone, Medium adds
   notes and a ring of sound, Big adds a dim and more of everything. Ids are in FXNOSC (no generic scale/extras).
   A card played with a Song going runs one tier higher (set in 998-chord-deck.js through fx.tier). */
var CHV = "#8be04e",
  CHL = "#eef9c8",
  CHM = "#cfe97a",
  CHG = "#f2c46a",
  CHR = "#c0392b";
function chT() {
  return FXT ? FXT.t : 1;
}
/* a musical note that floats up from (x, y) */
function chNote(g, x, y, sz, an, dl, col, dx, dy) {
  var n = mfx(g, "text", { x: x, y: y, "font-size": sz, fill: col || CHL, "text-anchor": "middle", opacity: 0 }, pk(["♪", "♫", "♩", "♬"]));
  an(
    n,
    [
      { opacity: 0, transform: "translate(0,0) scale(.4)" },
      { opacity: 1, transform: "translate(" + ((dx || 0) * 0.4).toFixed(0) + "px," + ((dy || -16) * 0.4).toFixed(0) + "px) scale(1)", offset: 0.25 },
      { opacity: 0, transform: "translate(" + (dx || 0) + "px," + (dy || -16) + "px) scale(.9)" },
    ],
    { duration: 1400, delay: dl || 0, easing: "ease-out" },
  );
  return n;
}
/* five staff lines drawn left to right */
function chStaff(g, x, y, w, an, dl) {
  for (var i = 0; i < 5; i++) {
    var p = mfx(g, "path", { d: "M" + (x - w / 2) + " " + (y + i * 5 - 10) + " h" + w, fill: "none", stroke: CHM, "stroke-width": 1.2, opacity: 0, pathLength: 1, "stroke-dasharray": 1, "stroke-dashoffset": 1 });
    an(p, [{ opacity: 1, strokeDashoffset: 1 }, { opacity: 1, strokeDashoffset: 0, offset: 0.35 }, { opacity: 1, offset: 0.75 }, { opacity: 0 }], { duration: 1500, delay: (dl || 0) + i * 40, easing: "ease-out" });
  }
}
/* rings of sound spreading from the space */
function chRings(g, x, y, r, n, an, dl, col) {
  for (var i = 0; i < n; i++) {
    var e = mfx(g, "circle", { cx: x, cy: y, r: r, fill: "none", stroke: col || CHM, "stroke-width": 2.2, opacity: 0 });
    an(e, [{ opacity: 0.9, transform: "scale(.2)" }, { opacity: 0, transform: "scale(1.9)" }], { duration: 1000, delay: (dl || 0) + i * 230, easing: "ease-out" });
  }
}
function chDim(g, an, dur) {
  var dim = mfx(g, "rect", { x: -9000, y: -9000, width: 18000, height: 18000, fill: "#0a1405", opacity: 0 });
  an(dim, [{ opacity: 0 }, { opacity: 0.35, offset: 0.2 }, { opacity: 0.35, offset: 0.65 }, { opacity: 0 }], { duration: dur || 2200 });
}
/* what a higher tier adds to every picture */
function chLayers(g, x, y, an, t, dl, si) {
  if (t >= 2) {
    chRings(g, x, y, 14, t === 3 ? 3 : 2, an, dl || 0);
    for (var i = 0; i < (t === 3 ? 8 : 4); i++) chNote(g, x + rnd(-24, 24), y + rnd(-4, 10), rnd(12, 17), an, (dl || 0) + 200 + i * 110, pk([CHL, CHM, CHG]), rnd(-18, 18), -rnd(24, 44));
  }
  if (t === 3 && !si) chDim(g, an);
}
/* a drum skin: an ellipse that thumps, with ripples */
function chDrum(g, x, y, r, an, dl) {
  var d = mfx(g, "ellipse", { cx: x, cy: y + 3, rx: r, ry: r * 0.55, fill: "#8b5a2b", stroke: "#5a3818", "stroke-width": 2, opacity: 0 });
  an(d, [{ opacity: 0, transform: "scale(.6)" }, { opacity: 1, transform: "scale(1)", offset: 0.15 }, { opacity: 1, transform: "scale(1.12)", offset: 0.25 }, { opacity: 1, transform: "scale(1)", offset: 0.35 }, { opacity: 1, offset: 0.75 }, { opacity: 0 }], { duration: 1500, delay: dl || 0 });
  for (var i = 0; i < 2; i++) {
    var e = mfx(g, "ellipse", { cx: x, cy: y + 3, rx: r, ry: r * 0.55, fill: "none", stroke: CHG, "stroke-width": 2, opacity: 0 });
    an(e, [{ opacity: 0.9, transform: "scale(.4)" }, { opacity: 0, transform: "scale(1.9)" }], { duration: 800, delay: (dl || 0) + 150 + i * 260, easing: "ease-out" });
  }
}
var FXCHORD = {
  "chord-take-the-stage": function (g, x, y, an, fx, si) {
    var t = chT();
    var cone = mfx(g, "polygon", { points: x - 4 + "," + (y - 90) + " " + (x + 4) + "," + (y - 90) + " " + (x + 34) + "," + (y + 14) + " " + (x - 34) + "," + (y + 14), fill: "rgba(255,240,190,.38)", opacity: 0 });
    an(cone, [{ opacity: 0 }, { opacity: 1, offset: 0.25 }, { opacity: 1, offset: 0.75 }, { opacity: 0 }], { duration: 2000 });
    [-1, 1].forEach(function (s) {
      var c = mfx(g, "rect", { x: x + (s < 0 ? -34 : 0), y: y - 40, width: 34, height: 54, fill: "#8e1f2c", opacity: 0 });
      c.style.transformOrigin = s < 0 ? "0% 50%" : "100% 50%";
      an(c, [{ opacity: 1, transform: "scaleX(1)" }, { opacity: 1, transform: "scaleX(1)", offset: 0.15 }, { opacity: 1, transform: "scaleX(.1)", offset: 0.45 }, { opacity: 1, transform: "scaleX(.1)", offset: 0.8 }, { opacity: 0 }], { duration: 2000 });
    });
    chNote(g, x, y + 4, 22, an, 800, CHG, 0, -30);
    chLayers(g, x, y, an, t, 700, si);
  },
  "chord-tuning-fork": function (g, x, y, an) {
    var t = chT(),
      f = mfx(g, "path", { d: "M" + (x - 5) + " " + (y - 16) + " v14 q5 6 10 0 v-14 M" + x + " " + (y - 2) + " v18", fill: "none", stroke: "#cfd8e0", "stroke-width": 2.6, "stroke-linecap": "round", opacity: 0 });
    an(f, [{ opacity: 1, transform: "translateX(0)" }, { opacity: 1, transform: "translateX(-1.5px)", offset: 0.12 }, { opacity: 1, transform: "translateX(1.5px)", offset: 0.24 }, { opacity: 1, transform: "translateX(-1px)", offset: 0.36 }, { opacity: 1, offset: 0.75 }, { opacity: 0 }], { duration: 1500 });
    chRings(g, x, y - 12, 8, 3, an, 200, CHL);
    chLayers(g, x, y, an, t, 400);
  },
  "chord-war-drums": function (g, x, y, an) {
    var t = chT();
    chDrum(g, x, y, 18, an, 0);
    [-1, 1].forEach(function (s, i) {
      var st = mfx(g, "path", { d: "M" + (x + s * 20) + " " + (y - 24) + " L" + (x + s * 4) + " " + (y - 4), fill: "none", stroke: "#d9b17a", "stroke-width": 2.4, "stroke-linecap": "round", opacity: 0 });
      an(st, [{ opacity: 1, transform: "translateY(-6px)" }, { opacity: 1, transform: "translateY(0)", offset: 0.15 }, { opacity: 1, transform: "translateY(-6px)", offset: 0.3 }, { opacity: 1, transform: "translateY(0)", offset: 0.45 }, { opacity: 1, offset: 0.75 }, { opacity: 0 }], { duration: 1500, delay: i * 120 });
    });
    chLayers(g, x, y, an, t, 300);
  },
  "chord-busker-s-purse": function (g, x, y, an) {
    var t = chT();
    var hat = mfx(g, "path", { d: "M" + (x - 14) + " " + (y + 6) + " h28 l-4 -10 h-20 z", fill: "#46601a", stroke: CHM, "stroke-width": 1.4, opacity: 0 });
    an(hat, [{ opacity: 0 }, { opacity: 1, offset: 0.12 }, { opacity: 1, offset: 0.8 }, { opacity: 0 }], { duration: 1700 });
    for (var i = 0; i < 6; i++) {
      var c = mfx(g, "circle", { cx: x + rnd(-8, 8), cy: y - 34, r: 2.8, fill: "#ffd23a", stroke: "#b7950b", "stroke-width": 1, opacity: 0 });
      an(c, [{ opacity: 0, transform: "translateY(0)" }, { opacity: 1, offset: 0.1 }, { opacity: 1, transform: "translateY(34px)", offset: 0.8 }, { opacity: 0, transform: "translateY(34px)" }], { duration: 900, delay: 200 + i * 150, easing: "ease-in" });
    }
    chNote(g, x + 16, y - 6, 16, an, 500, CHM, 6, -26);
    chLayers(g, x, y, an, t, 500);
  },
  "chord-crescendo": function (g, x, y, an) {
    var t = chT();
    [0, 1, 2].forEach(function (i) {
      var n = mfx(g, "text", { x: x - 22 + i * 22, y: y + 8, "font-size": 12 + i * 8, fill: [CHM, CHL, "#fff"][i], "text-anchor": "middle", opacity: 0 }, "♪");
      an(n, [{ opacity: 0, transform: "scale(.3)" }, { opacity: 1, transform: "scale(1)", offset: 0.2 }, { opacity: 1, offset: 0.7 }, { opacity: 0, transform: "scale(1.4)" }], { duration: 1400, delay: i * 220, easing: "ease-out" });
    });
    chRings(g, x, y, 8, 3, an, 500, CHR);
    chLayers(g, x, y, an, t, 600);
  },
  "chord-scout-s-ballad": function (g, x, y, an) {
    var t = chT();
    for (var i = 0; i < 4; i++) chNote(g, x - 40 + i * 14, y + 6 - i * 3, 15, an, i * 140, CHL, 40 - i * 8, -10);
    for (var k = 0; k < 3; k++) {
      var s = mfx(g, "text", { x: x + (k - 1) * 12, y: y - 16, "font-size": 12, fill: CHG, "text-anchor": "middle", opacity: 0 }, "★");
      an(s, [{ opacity: 0, transform: "translateY(4px) rotate(0)" }, { opacity: 1, transform: "translateY(0) rotate(120deg)", offset: 0.3 }, { opacity: 1, offset: 0.75 }, { opacity: 0 }], { duration: 1500, delay: 600 + k * 120 });
    }
    chLayers(g, x, y, an, t, 700);
  },
  "chord-bardic-inspiration": function (g, x, y, an, fx, si) {
    var t = chT();
    for (var i = 0; i < 3; i++) {
      var c = mfx(g, "path", { d: "M" + (x - 10) + " " + (y + 4 - i * 10) + " l10 -8 l10 8", fill: "none", stroke: CHG, "stroke-width": 2.6, "stroke-linecap": "round", opacity: 0 });
      an(c, [{ opacity: 0, transform: "translateY(10px)" }, { opacity: 1, transform: "translateY(0)", offset: 0.3 }, { opacity: 0, transform: "translateY(-14px)" }], { duration: 1200, delay: i * 200, easing: "ease-out" });
    }
    for (var j = 0; j < 5; j++) chNote(g, x + (j - 2) * 11, y + 8, 14, an, 200 + j * 120, CHG, 0, -30);
    chLayers(g, x, y, an, t, 300, si);
  },
  "chord-verse": function (g, x, y, an) {
    var t = chT();
    chStaff(g, x, y, 56, an, 0);
    for (var i = 0; i < 3; i++) {
      var n = mfx(g, "text", { x: x - 18 + i * 18, y: y + 8 - i * 4, "font-size": 18, fill: CHL, "text-anchor": "middle", opacity: 0 }, "♪");
      an(n, [{ opacity: 0, transform: "translateY(-10px)" }, { opacity: 1, transform: "translateY(0)", offset: 0.2 }, { opacity: 1, offset: 0.75 }, { opacity: 0 }], { duration: 1500, delay: 300 + i * 260, easing: "ease-out" });
    }
    chLayers(g, x, y, an, t, 700);
  },
  "chord-march": function (g, x, y, an) {
    var t = chT();
    for (var i = 0; i < 3; i++) {
      var c = mfx(g, "path", { d: "M" + (x - 22 + i * 10) + " " + (y - 8) + " l8 8 l-8 8", fill: "none", stroke: CHG, "stroke-width": 3, "stroke-linecap": "round", opacity: 0 });
      an(c, [{ opacity: 0, transform: "translateX(-10px)" }, { opacity: 1, transform: "translateX(0)", offset: 0.3 }, { opacity: 1, transform: "translateX(12px)", offset: 0.65 }, { opacity: 0, transform: "translateX(26px)" }], { duration: 1300, delay: i * 140, easing: "ease-out" });
    }
    chDrum(g, x - 8, y + 12, 12, an, 100);
    chLayers(g, x, y, an, t, 300);
  },
  "chord-harmony": function (g, x, y, an) {
    var t = chT();
    [CHM, CHG, CHL].forEach(function (c, i) {
      var r = mfx(g, "circle", { cx: x, cy: y, r: 30 - i * 8, fill: "none", stroke: c, "stroke-width": 2.6, opacity: 0 });
      an(r, [{ opacity: 0, transform: "scale(1.5)" }, { opacity: 1, transform: "scale(1)", offset: 0.4 }, { opacity: 1, offset: 0.75 }, { opacity: 0 }], { duration: 1500, delay: i * 140, easing: "ease-out" });
    });
    chNote(g, x - 8, y + 6, 16, an, 400, CHL, -6, -20);
    chNote(g, x + 8, y + 6, 16, an, 520, CHG, 6, -20);
    chLayers(g, x, y, an, t, 600);
  },
  "chord-call-to-arms": function (g, x, y, an) {
    var t = chT();
    var h = mfx(g, "path", { d: "M" + (x - 16) + " " + (y + 2) + " h14 l14 -12 v24 l-14 -12", fill: "#d9b17a", stroke: "#8b5a2b", "stroke-width": 1.6, "stroke-linejoin": "round", opacity: 0 });
    an(h, [{ opacity: 0, transform: "scale(.6)" }, { opacity: 1, transform: "scale(1)", offset: 0.2 }, { opacity: 1, offset: 0.75 }, { opacity: 0 }], { duration: 1500 });
    for (var i = 0; i < 3; i++) {
      var a = mfx(g, "path", { d: "M" + (x + 16 + i * 6) + " " + (y - 8) + " q6 10 0 20", fill: "none", stroke: CHG, "stroke-width": 2, "stroke-linecap": "round", opacity: 0 });
      an(a, [{ opacity: 0, transform: "translateX(-4px)" }, { opacity: 1, transform: "translateX(0)", offset: 0.4 }, { opacity: 0, transform: "translateX(8px)" }], { duration: 900, delay: 250 + i * 160 });
    }
    chLayers(g, x, y, an, t, 400);
  },
  "chord-key-change": function (g, x, y, an) {
    var t = chT();
    var s = mfx(g, "text", { x: x, y: y + 8, "font-size": 30, fill: CHG, "text-anchor": "middle", opacity: 0 }, "♯");
    an(s, [{ opacity: 0, transform: "scale(.4) rotate(-90deg)" }, { opacity: 1, transform: "scale(1.2) rotate(0)", offset: 0.35 }, { opacity: 1, transform: "scale(1) rotate(0)", offset: 0.5 }, { opacity: 1, offset: 0.8 }, { opacity: 0 }], { duration: 1500, easing: "ease-out" });
    var l = mfx(g, "path", { d: "M" + (x - 40) + " " + y + " L" + x + " " + y, stroke: "#fff", "stroke-width": 3, "stroke-linecap": "round", opacity: 0, pathLength: 1, "stroke-dasharray": 1, "stroke-dashoffset": 1 });
    an(l, [{ opacity: 1, strokeDashoffset: 1 }, { opacity: 1, strokeDashoffset: 0, offset: 0.4 }, { opacity: 0, strokeDashoffset: 0 }], { duration: 700, delay: 100 });
    chLayers(g, x, y, an, t, 400);
  },
  "chord-dissonance": function (g, x, y, an) {
    var t = chT();
    for (var i = 0; i < 3; i++) {
      var z = mfx(g, "path", { d: "M" + (x - 30) + " " + (y - 10 + i * 10) + " l8 -7 l8 14 l8 -14 l8 14 l8 -14 l8 14", fill: "none", stroke: pk([CHR, "#e74c3c", CHM]), "stroke-width": 2.2, "stroke-linejoin": "round", opacity: 0, pathLength: 1, "stroke-dasharray": 1, "stroke-dashoffset": 1 });
      an(z, [{ opacity: 1, strokeDashoffset: 1 }, { opacity: 1, strokeDashoffset: 0, offset: 0.3 }, { opacity: 1, transform: "translateX(2px)", offset: 0.45 }, { opacity: 1, transform: "translateX(-2px)", offset: 0.55 }, { opacity: 1, offset: 0.75 }, { opacity: 0 }], { duration: 1400, delay: i * 90 });
    }
    chNote(g, x, y + 4, 22, an, 500, CHR, 0, -20);
    chLayers(g, x, y, an, t, 500);
  },
  "chord-tune": function (g, x, y, an) {
    var t = chT();
    chNote(g, x, y + 6, 24, an, 0, CHL, 0, -34);
    chRings(g, x, y, 10, 2, an, 150, CHG);
    chLayers(g, x, y, an, t, 300);
  },
};
Object.keys(FXCHORD).forEach(function (cid) {
  FXKIT[cid] = FXCHORD[cid];
  FXNOSC[cid] = 1;
});
window.RealmChordMapFx = { T: chT, picts: FXCHORD };
