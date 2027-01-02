/* ===== Recruit animations (request CE): every unit type has its own picture when it is bought =====
   RCP[defId](g, x, y, col, A) draws about 1 to 1.4 s of SVG around the space centre, in the buyer's colour (A = anim helper with fill "both").
   Elites add a gold ring and a short flash. doBuy (110) pushes {id, at, def, o} on G.fx.rcq; the render wrapper below plays each entry once
   (silent on the first look at a game and for a new game object, skipped under reduced motion and for fogged spaces). The sound for the
   same moment is played from here too (rcSound in 980). The unit's own token keeps its small pop-in; the picture plays around it. */
var RCELITE = { lich: 1, infiltrator: 1, juggernaut: 1, chimera: 1, raider: 1, general: 1, archmage: 1, faceless: 1, citadel: 1, airship: 1, hydra: 1, maelstrom: 1 };
function rcA(e, kf, o) {
  o.fill = "both";
  if (e.animate)
    try {
      e.animate(kf, o);
    } catch (er) {}
}
function rcT(g, x, y, txt, sz, extra) {
  return mfx(g, "text", { x: x, y: y, "text-anchor": "middle", style: "font-size:" + sz + "px;font-family:'Segoe UI Emoji','Apple Color Emoji','Noto Color Emoji',sans-serif;" + (extra || "") }, txt);
}
function rcDust(g, x, y, n, dl, col) {
  for (var i = 0; i < n; i++) {
    var dx = (i - (n - 1) / 2) * 9 + rnd(-3, 3),
      e = mfx(g, "circle", { cx: x + dx, cy: y + 12, r: rnd(3, 5.5), fill: col || "#cdbf9a", opacity: 0 });
    rcA(e, [{ opacity: 0, transform: "translate(0,0) scale(.4)" }, { opacity: 0.7, offset: 0.25 }, { opacity: 0, transform: "translate(" + (dx * 0.9).toFixed(0) + "px,-9px) scale(1.5)" }], { duration: rnd(600, 900), delay: dl + rnd(0, 120), easing: "ease-out" });
  }
}
function rcRing(g, x, y, r1, dl, col, w) {
  var e = mfx(g, "circle", { cx: x, cy: y, r: 6, fill: "none", stroke: col, "stroke-width": w || 2.5, opacity: 0 });
  rcA(e, [{ opacity: 0.9, transform: "scale(1)" }, { opacity: 0, transform: "scale(" + (r1 / 6).toFixed(2) + ")" }], { duration: 800, delay: dl, easing: "ease-out" });
}
function rcFlash(g, x, y, r, dl, col) {
  var e = mfx(g, "circle", { cx: x, cy: y, r: r, fill: col || "#fff", opacity: 0 });
  rcA(e, [{ opacity: 0, transform: "scale(.2)" }, { opacity: 0.9, transform: "scale(.9)", offset: 0.3 }, { opacity: 0, transform: "scale(1.5)" }], { duration: 480, delay: dl, easing: "ease-out" });
}
/* something drops or slides in and settles: from (dx,dy) offset */
function rcIn(e, dx, dy, dl, dur, sc) {
  rcA(e, [{ opacity: 0, transform: "translate(" + dx + "px," + dy + "px) scale(" + (sc || 1) + ")" }, { opacity: 1, offset: 0.2 }, { opacity: 1, transform: "translate(0,0) scale(1)" }], { duration: dur || 600, delay: dl, easing: "cubic-bezier(.3,.9,.4,1)" });
}
function rcBubbles(g, x, y, n, dl, col) {
  for (var i = 0; i < n; i++) {
    var b = mfx(g, "circle", { cx: x + rnd(-16, 16), cy: y + 10, r: rnd(1.5, 3.2), fill: "none", stroke: col || "#8ff0d0", "stroke-width": 1 });
    rcA(b, [{ opacity: 0, transform: "translate(0,0)" }, { opacity: 0.9, offset: 0.2 }, { opacity: 0, transform: "translate(" + rnd(-6, 6).toFixed(0) + "px,-" + rnd(18, 34).toFixed(0) + "px)" }], { duration: rnd(700, 1100), delay: dl + rnd(0, 400) });
  }
}
function rcHead(g, x, y, col, dl, ang) {
  var p = mfx(g, "path", { d: "M" + x + " " + (y + 8) + "Q" + (x + ang) + " " + (y - 6) + " " + (x + ang * 1.4) + " " + (y - 16), fill: "none", stroke: col, "stroke-width": 4, "stroke-linecap": "round" });
  rcA(p, [{ opacity: 0, transform: "scaleY(.1)" }, { opacity: 1, transform: "scaleY(1)" }], { duration: 420, delay: dl, easing: "ease-out" });
  var h = mfx(g, "circle", { cx: x + ang * 1.4, cy: y - 17, r: 4.2, fill: col, stroke: "#000", "stroke-width": 0.8 });
  rcA(h, [{ opacity: 0, transform: "scale(.2)" }, { opacity: 1, transform: "scale(1)" }], { duration: 380, delay: dl + 200, easing: "ease-out" });
}
var RCP = {
  foot: function (g, x, y, col) {
    [-1, 0, 1].forEach(function (i) {
      var s = mfx(g, "circle", { cx: x + i * 13, cy: y, r: 6, fill: col, stroke: "#000", "stroke-width": 1 });
      rcIn(s, i * 46, i ? 4 : -22, Math.abs(i) * 110, 560);
      var t = rcT(g, x + i * 13, y + 4, "🗡️", 9);
      rcIn(t, i * 46, i ? 4 : -22, Math.abs(i) * 110, 560);
    });
    rcDust(g, x, y, 5, 300, "#cdbf9a");
  },
  rogue: function (g, x, y, col) {
    rcDust(g, x, y, 10, 0, "#8a8f9c");
    var h = rcT(g, x, y + 6, "🥷", 22);
    rcA(h, [{ opacity: 0, transform: "scale(.6)" }, { opacity: 1, transform: "scale(1.15)", offset: 0.6 }, { transform: "scale(1)" }], { duration: 900, delay: 250, easing: "ease-out", fill: "both" });
    rcRing(g, x, y, 28, 700, col);
  },
  priest: function (g, x, y, col) {
    rcRing(g, x, y + 4, 34, 0, "#ffe9a8", 4);
    rcDust(g, x, y, 8, 100, "#ffe9a8");
    var p = rcT(g, x, y + 6, "📿", 22);
    rcA(p, [{ opacity: 0, transform: "translate(0,-24px)" }, { opacity: 1, transform: "translate(0,0)" }], { duration: 850, delay: 150, easing: "ease-out", fill: "both" });
    rcRing(g, x, y, 28, 650, col);
  },
  fighter: function (g, x, y, col) {
    var h = rcT(g, x, y + 6, "🐴", 22);
    rcA(h, [{ opacity: 0, transform: "translate(-70px,0)" }, { opacity: 1, transform: "translate(-30px,-3px)", offset: 0.3 }, { transform: "translate(0,0) rotate(0deg)", offset: 0.6 }, { transform: "translate(0,-6px) rotate(-18deg)", offset: 0.8 }, { transform: "translate(0,0) rotate(0deg)" }], { duration: 1100, easing: "ease-out" });
    rcDust(g, x - 18, y, 6, 250, "#c9b48a");
    rcRing(g, x, y, 28, 650, col);
  },
  rogue: function (g, x, y, col) {
    rcDust(g, x, y, 9, 0, "#8a8f9c");
    var s = rcT(g, x, y + 6, "🥷", 22);
    rcA(s, [{ opacity: 0, transform: "scale(.6)" }, { opacity: 1, transform: "scale(1.15)", offset: 0.6 }, { transform: "scale(1)" }], { duration: 800, delay: 250, easing: "ease-out", fill: "both" });
    rcRing(g, x, y, 28, 650, col);
  },
  lich: function (g, x, y, col) {
    rcRing(g, x, y + 4, 34, 0, "#7dffb0", 5);
    rcDust(g, x, y, 10, 100, "#3c5a46");
    var s = rcT(g, x, y + 6, "💀", 24);
    rcA(s, [{ opacity: 0, transform: "translate(0,14px) scale(.5)" }, { opacity: 1, transform: "translate(0,-3px) scale(1.15)", offset: 0.65 }, { transform: "translate(0,0) scale(1)" }], { duration: 900, delay: 200, easing: "ease-out", fill: "both" });
    rcRing(g, x, y, 28, 700, col);
  },
  infiltrator: function (g, x, y, col) {
    rcRing(g, x, y + 4, 34, 0, "#b48aff", 5);
    rcDust(g, x, y, 10, 0, "#3a2f52");
    var s = rcT(g, x, y + 6, "🥷", 24);
    rcA(s, [{ opacity: 0, transform: "scale(.4)" }, { opacity: 1, transform: "scale(1.2)", offset: 0.6 }, { transform: "scale(1)" }], { duration: 800, delay: 200, easing: "ease-out", fill: "both" });
    rcRing(g, x, y, 28, 650, col);
  },
  juggernaut: function (g, x, y, col) {
    rcRing(g, x, y + 4, 34, 0, "#9a9486", 5);
    var s = rcT(g, x, y + 6, "💣", 22);
    rcA(s, [{ opacity: 0, transform: "translate(-60px,0)" }, { opacity: 1, transform: "translate(0,0)", offset: 0.6 }, { transform: "translate(0,0)" }], { duration: 700, delay: 100, easing: "ease-out", fill: "both" });
    rcDust(g, x, y, 8, 250, "#9a9486");
  },
  chimera: function (g, x, y, col) {
    rcRing(g, x, y + 4, 32, 0, "#c9a24a", 4);
    var s = rcT(g, x, y + 6, "👹", 22);
    rcA(s, [{ opacity: 0, transform: "scale(.3)" }, { opacity: 1, transform: "scale(1.25)", offset: 0.55 }, { transform: "scale(1)" }], { duration: 700, delay: 100, easing: "ease-out", fill: "both" });
    rcDust(g, x, y, 7, 100, "#c9a24a");
  },
  abomination: function (g, x, y, col) {
    rcRing(g, x, y + 4, 30, 0, "#7bd36a", 4);
    var s = rcT(g, x, y + 6, "🧟", 22);
    rcA(s, [{ opacity: 0, transform: "scale(.3) rotate(-20deg)" }, { opacity: 1, transform: "scale(1.2) rotate(6deg)", offset: 0.55 }, { transform: "scale(1)" }], { duration: 650, easing: "ease-out", fill: "both" });
    rcDust(g, x, y, 7, 100, "#7bd36a");
  },
  raider: function (g, x, y, col) {
    rcRing(g, x, y + 4, 34, 0, "#d9bd78", 5);
    var s = rcT(g, x, y + 6, "⚔️", 20);
    rcA(s, [{ opacity: 0, transform: "scale(.2) rotate(-90deg)" }, { opacity: 1, transform: "scale(1.2) rotate(0deg)", offset: 0.6 }, { transform: "scale(1)" }], { duration: 700, delay: 150, easing: "ease-out" });
    rcDust(g, x, y, 7, 100, "#d9bd78");
  },
  general: function (g, x, y, col) {
    var pole = mfx(g, "line", { x1: x, y1: y + 14, x2: x, y2: y - 16, stroke: "#d9c8a0", "stroke-width": 2.4, "stroke-linecap": "round" });
    rcA(pole, [{ transform: "scaleY(0)", opacity: 0 }, { transform: "scaleY(1)", opacity: 1 }], { duration: 450, easing: "ease-out" });
    var f = mfx(g, "path", { d: "M" + x + " " + (y - 16) + " l18 5 l-18 6 Z", fill: col, stroke: "#1a1206", "stroke-width": 1 });
    f.style.transformBox = "view-box";
    f.style.transformOrigin = x + "px " + (y - 16) + "px";
    rcA(f, [{ opacity: 0, transform: "scaleX(0)" }, { opacity: 1, transform: "scaleX(1)" }], { duration: 450, delay: 350, easing: "ease-out" });
    rcRing(g, x, y + 4, 30, 500, "#d9bd78", 3);
    rcDust(g, x, y, 5, 200, "#cdbf9a");
  },
  wizard: function (g, x, y, col) {
    fxRunes(g, x, y, 22, rcA2, 0, col);
    rcFlash(g, x, y, 16, 450, "#ffffff");
    fxSparks(g, x, y, 8, rcA2, 450, 26, ["#ffffff", col, "#c9a8ff"]);
  },
  archmage: function (g, x, y, col) {
    fxRunes(g, x, y, 26, rcA2, 0, "#c9a8ff");
    fxRunes(g, x, y, 15, rcA2, 150, col);
    rcFlash(g, x, y, 20, 550, "#ffffff");
    fxSparks(g, x, y, 12, rcA2, 550, 32, ["#ffffff", "#c9a8ff", "#ffe27a"]);
  },
  abherald: function (g, x, y, col) {
    fxWater(g, x, y + 4, 22, rcA2, 0, "#1f6f56");
    fxTentacles(g, x, y, 2, 20, rcA2, 150, "#2a6a52");
    rcBubbles(g, x, y, 6, 0);
  },
  abvessel: function (g, x, y, col) {
    fxWater(g, x, y + 4, 26, rcA2, 0, "#1f6f56");
    fxTentacles(g, x, y, 3, 24, rcA2, 150, "#2a6a52");
    rcBubbles(g, x, y, 9, 0);
    rcRing(g, x, y, 32, 400, "#8ff0d0");
  },
  abmanif: function (g, x, y, col) {
    fxWater(g, x, y + 4, 30, rcA2, 0, "#1f6f56");
    fxTentacles(g, x, y, 4, 28, rcA2, 100, "#2a6a52");
    rcBubbles(g, x, y, 12, 0);
    rcRing(g, x, y, 36, 350, "#8ff0d0");
    fxEyes(g, x, y, 2, rcA2, 500, "#8ff0d0");
  },
  faceless: function (g, x, y, col) {
    fxWater(g, x, y + 4, 34, rcA2, 0, "#103f33");
    fxTentacles(g, x, y, 5, 32, rcA2, 80, "#1b4d3c");
    rcBubbles(g, x, y, 14, 0);
    fxEye(g, x, y - 4, 1.1, rcA2, 450, "#37e08a");
  },
  siege: function (g, x, y, col) {
    [[-10, 8, 20, 4], [-12, 0, 4, 12], [8, 0, 4, 12], [-12, -8, 24, 3]].forEach(function (r, i) {
      var b = mfx(g, "rect", { x: x + r[0], y: y + r[1] - 2, width: r[2], height: r[3], fill: "#8a6a3c", stroke: "#2a1a08", "stroke-width": 1 });
      rcIn(b, (i % 2 ? 1 : -1) * 20, -26, i * 150, 380);
    });
    rcFlash(g, x + 4, y + 2, 7, 520, "#ffd27a");
    fxSparks(g, x, y, 7, rcA2, 540, 20, ["#ffe08a", "#ffb02e"]);
    rcDust(g, x, y, 4, 500);
  },
  castle: function (g, x, y, col) {
    rcBlocks(g, x, y, 3, "#8e8a80");
    rcRing(g, x, y + 8, 30, 520, "#cdbf9a", 3);
  },
  fort: function (g, x, y, col) {
    rcBlocks(g, x, y, 4, "#7d796f");
    rcRing(g, x, y + 8, 32, 600, "#cdbf9a", 3);
    rcDust(g, x, y, 6, 500);
  },
  citadel: function (g, x, y, col) {
    rcBlocks(g, x, y, 6, "#9a958a");
    var f = mfx(g, "path", { d: "M" + x + " " + (y - 20) + " l16 5 l-16 6 Z", fill: col, stroke: "#1a1206", "stroke-width": 1 });
    rcA(f, [{ opacity: 0, transform: "translateY(10px)" }, { opacity: 1, transform: "translateY(0)" }], { duration: 400, delay: 800, easing: "ease-out" });
    rcFlash(g, x, y, 20, 850, "#ffe27a");
    rcDust(g, x, y, 7, 600);
  },
  monster: function (g, x, y, col) {
    rcCrack(g, x, y);
    var c = rcT(g, x, y + 4, "🦖", 20);
    rcA(c, [{ opacity: 0, transform: "translateY(18px) scale(.5)" }, { opacity: 1, transform: "translateY(-6px) scale(1.15)", offset: 0.7 }, { transform: "translateY(0) scale(1)" }], { duration: 800, delay: 250, easing: "ease-out" });
    rcDust(g, x, y, 7, 300, "#8a7a5a");
  },
  hydra: function (g, x, y, col) {
    rcWaterish(g, x, y);
    [-12, 0, 12].forEach(function (a, i) {
      rcHead(g, x + a * 0.8, y, "#4a9a3a", 200 + i * 200, a * 0.5);
    });
    fxSparks(g, x, y, 6, rcA2, 900, 22, ["#7aff4a", "#b6ff9a"]);
  },
  dragon: function (g, x, y, col) {
    var sh = mfx(g, "ellipse", { cx: x, cy: y + 10, rx: 20, ry: 6, fill: "#000", opacity: 0 });
    rcA(sh, [{ opacity: 0, transform: "translateX(-60px) scale(.5)" }, { opacity: 0.45, transform: "translateX(0) scale(1.1)", offset: 0.6 }, { opacity: 0, transform: "translateX(40px) scale(.6)" }], { duration: 1000 });
    ["M0 0 q-14 -12 -26 -4 q10 2 14 10 z", "M0 0 q14 -12 26 -4 q-10 2 -14 10 z"].forEach(function (d, i) {
      var wg = mfx(g, "g", { transform: "translate(" + x + " " + (y - 2) + ")" }),
        w = mfx(wg, "path", { d: d, fill: "#5a1a1a", stroke: "#220808", "stroke-width": 1 });
      w.style.transformBox = "view-box";
      w.style.transformOrigin = "0px 0px";
      w.style.transformBox = "view-box";
      rcA(w, [{ opacity: 0, transform: "scaleY(.2)" }, { opacity: 1, transform: "scaleY(1.2)", offset: 0.35 }, { opacity: 1, transform: "scaleY(.3)", offset: 0.6 }, { opacity: 1, transform: "scaleY(1)", offset: 0.8 }, { opacity: 0, transform: "scaleY(.5)" }], { duration: 1100, delay: 200 });
    });
    var c = rcT(g, x, y + 4, "🐉", 22);
    rcA(c, [{ opacity: 0, transform: "translateY(-40px) scale(1.4)" }, { opacity: 1, transform: "translateY(2px) scale(1)", offset: 0.6 }, { transform: "translateY(0) scale(1)" }], { duration: 800, delay: 250, easing: "cubic-bezier(.3,.9,.4,1)" });
    rcFlash(g, x, y, 14, 800, "#ffae3a");
    fxEmbers(g, x, y, 8, rcA2, 800, 12, 26);
    rcDust(g, x, y, 5, 800, "#cdbf9a");
  },
  storm: function (g, x, y, col) {
    rcCloud(g, x, y - 12);
    rcBolt(g, x, y - 6, 450);
    rcFlash(g, x, y + 6, 14, 520, "#d6ecff");
    fxSparks(g, x, y + 6, 6, rcA2, 540, 20, ["#d6ecff", "#ffffff"]);
  },
  maelstrom: function (g, x, y, col) {
    rcCloud(g, x, y - 14);
    rcBolt(g, x - 8, y - 8, 400);
    rcBolt(g, x + 9, y - 8, 560);
    var w = mfx(g, "circle", { cx: x, cy: y + 6, r: 18, fill: "none", stroke: "#6ac0ff", "stroke-width": 3, "stroke-dasharray": "8 6", opacity: 0 });
    rcA(w, [{ opacity: 0.9, transform: "rotate(0deg) scale(.4)" }, { opacity: 0, transform: "rotate(260deg) scale(1.4)" }], { duration: 1200, delay: 300, easing: "ease-out" });
    rcRing(g, x, y + 6, 36, 700, "#6ac0ff", 3);
  },
  warship: function (g, x, y, col) {
    fxWater(g, x, y + 8, 22, rcA2, 0, "#2a6aa0");
    var h = mfx(g, "path", { d: "M" + (x - 16) + " " + (y + 4) + " h32 l-6 9 h-20 z", fill: "#6a4a28", stroke: "#2a1a08", "stroke-width": 1 });
    rcA(h, [{ opacity: 0, transform: "translateY(16px)" }, { opacity: 1, transform: "translateY(0)" }], { duration: 650, delay: 150, easing: "ease-out" });
    var s = mfx(g, "path", { d: "M" + x + " " + (y + 3) + " v-22 l14 14 z", fill: col, stroke: "#222", "stroke-width": 1 });
    s.style.transformBox = "view-box";
    s.style.transformOrigin = x + "px " + (y + 3) + "px";
    rcA(s, [{ opacity: 0, transform: "scaleX(0)" }, { opacity: 1, transform: "scaleX(1)" }], { duration: 450, delay: 650, easing: "ease-out" });
    rcBubbles(g, x, y + 6, 6, 100, "#cfe8ff");
  },
  airship: function (g, x, y, col) {
    var rope = mfx(g, "line", { x1: x, y1: y - 40, x2: x, y2: y - 8, stroke: "#d6ecff", "stroke-width": 1.5, "stroke-dasharray": "3 3" });
    rcA(rope, [{ opacity: 0 }, { opacity: 0.9, offset: 0.3 }, { opacity: 0 }], { duration: 900 });
    var b = mfx(g, "ellipse", { cx: x, cy: y - 6, rx: 17, ry: 9, fill: col, stroke: "#222", "stroke-width": 1.2 });
    rcA(b, [{ opacity: 0, transform: "translateY(-50px)" }, { opacity: 1, transform: "translateY(2px)", offset: 0.7 }, { transform: "translateY(0)" }], { duration: 850, easing: "cubic-bezier(.3,.9,.4,1)" });
    var p = mfx(g, "line", { x1: x + 17, y1: y - 12, x2: x + 17, y2: y, stroke: "#eee", "stroke-width": 2 });
    rcA(p, [{ transform: "scaleY(1)" }, { transform: "scaleY(.15)" }, { transform: "scaleY(1)" }], { duration: 120, iterations: 8 });
    fxWisps(g, x, y, 5, rcA2, 100, 16, 18, ["#e8f0ff", "#cfd8ea"]);
  },
};
function rcA2(e, kf, o) {
  rcA(e, kf, o);
}
function rcBlocks(g, x, y, n, col) {
  for (var i = 0; i < n; i++) {
    var bx = x - 16 + (i % 3) * 11,
      by = y + 8 - Math.floor(i / 3) * 9 - (n > 3 && i % 3 === 1 ? 0 : 0),
      b = mfx(g, "rect", { x: bx, y: by - 8, width: 10, height: 8, fill: col, stroke: "#2a2823", "stroke-width": 1 });
    rcA(b, [{ opacity: 0, transform: "translateY(-30px)" }, { opacity: 1, transform: "translateY(0)", offset: 0.6 }, { transform: "translateY(-2px)", offset: 0.8 }, { transform: "translateY(0)" }], { duration: 420, delay: i * 110, easing: "ease-in" });
  }
  rcDust(g, x, y, 5, 350);
}
function rcCrack(g, x, y) {
  var c = mfx(g, "path", { d: "M" + (x - 18) + " " + (y + 12) + " L" + (x - 6) + " " + (y + 6) + " L" + (x - 2) + " " + (y + 12) + " L" + (x + 8) + " " + (y + 5) + " L" + (x + 18) + " " + (y + 12), fill: "none", stroke: "#2a2018", "stroke-width": 2.4, "stroke-linejoin": "round" });
  rcA(c, [{ opacity: 0 }, { opacity: 1, offset: 0.2 }, { opacity: 0.9, offset: 0.8 }, { opacity: 0 }], { duration: 1100 });
}
function rcWaterish(g, x, y) {
  fxWater(g, x, y + 6, 24, rcA2, 0, "#2a5a3a");
  rcBubbles(g, x, y, 6, 0, "#9ad08a");
}
function rcCloud(g, x, y) {
  [[-10, 2, 8], [0, -3, 10], [10, 2, 8], [0, 4, 9]].forEach(function (c, i) {
    var e = mfx(g, "circle", { cx: x + c[0], cy: y + c[1], r: c[2], fill: "#5a6578", opacity: 0 });
    rcA(e, [{ opacity: 0, transform: "scale(.3)" }, { opacity: 0.95, transform: "scale(1)", offset: 0.4 }, { opacity: 0.9, offset: 0.8 }, { opacity: 0 }], { duration: 1200, delay: i * 70 });
  });
}
function rcBolt(g, x, y, dl) {
  var p = mfx(g, "polyline", { points: x + "," + y + " " + (x - 4) + "," + (y + 8) + " " + (x + 3) + "," + (y + 10) + " " + (x - 2) + "," + (y + 20), fill: "none", stroke: "#fff3a0", "stroke-width": 2.6, "stroke-linejoin": "round", opacity: 0 });
  rcA(p, [{ opacity: 0 }, { opacity: 1, offset: 0.1 }, { opacity: 0.3, offset: 0.3 }, { opacity: 1, offset: 0.45 }, { opacity: 0 }], { duration: 420, delay: dl });
}
/* the picture for one bought unit at map position (x, y) */
function rcPlay(def, o, x, y) {
  var L = polLayer();
  if (!L || reduceMo()) return false;
  var col = (F[o] && F[o].c) || "#cfc6e8",
    g = mfx(L, "g", { "pointer-events": "none" });
  try {
    var T = pfxTop();
    if (T && g.parentNode !== T) T.appendChild(g);
  } catch (e) {}
  setTimeout(function () {
    g.remove();
  }, 2600);
  var fn = RCP[def];
  if (fn) fn(g, x, y, col);
  else {
    rcRing(g, x, y, 26, 0, col);
    rcDust(g, x, y, 5, 100);
  }
  if (RCELITE[def]) {
    rcRing(g, x, y + 2, 40, 100, "#ffd25a", 4);
    rcFlash(g, x, y, 22, 250, "#ffe9a0");
  }
  return true;
}
/* ---- Request DK: a bought unit's real map token does the entrance (RCT recipes); only a small ground effect is drawn.
   The big RCP drawings above are only used by the clips page (docs/effect-clips.html). ---- */
/* [keyframes, duration ms, easing, origin y offset] per unit type; the offset moves the pivot to the token's feet */
var RCT = {
  foot: [[{ opacity: 0, transform: "translate(-34px,0)" }, { opacity: 1, transform: "translate(-26px,-5px)", offset: 0.12 }, { transform: "translate(-17px,0)", offset: 0.3 }, { transform: "translate(-9px,-5px)", offset: 0.5 }, { transform: "translate(0,0)", offset: 0.7 }, { transform: "translate(0,-4px)", offset: 0.82 }, { transform: "translate(0,0)" }], 1000, "linear", 0],
  fighter: [[{ opacity: 0, transform: "translate(46px,0)" }, { opacity: 1, transform: "translate(34px,-5px)", offset: 0.1 }, { transform: "translate(20px,0)", offset: 0.25 }, { transform: "translate(8px,-5px)", offset: 0.4 }, { transform: "translate(0,0)", offset: 0.55 }, { transform: "rotate(-16deg)", offset: 0.72 }, { transform: "rotate(0deg)" }], 900, "ease-out", 8],
  rogue: [[{ opacity: 0, transform: "scale(.8)", filter: "brightness(0) blur(4px)" }, { opacity: 0.6, transform: "scale(1)", filter: "brightness(.3) blur(2px)", offset: 0.5 }, { opacity: 1, transform: "scale(1)", filter: "brightness(1) blur(0px)" }], 900, "ease-out", 0],
  priest: [[{ opacity: 0, transform: "translate(0,-22px)", filter: "brightness(2.6)" }, { opacity: 1, transform: "translate(0,0)", filter: "brightness(1.6)", offset: 0.7 }, { transform: "translate(0,0)", filter: "brightness(1)" }], 1000, "ease-out", 0],
  wizard: [[{ opacity: 0, transform: "scale(.2) rotate(-200deg)", filter: "brightness(3)" }, { opacity: 1, transform: "scale(1.15) rotate(10deg)", filter: "brightness(1.8)", offset: 0.6 }, { transform: "scale(1) rotate(0deg)", filter: "brightness(1)" }], 900, "ease-out", 0],
  warship: [[{ opacity: 1, clipPath: "inset(100% 0 0 0)", transform: "translateY(14px)" }, { clipPath: "inset(0 0 0 0)", transform: "translateY(-4px) rotate(-5deg)", offset: 0.65 }, { transform: "translateY(1px) rotate(3deg)", offset: 0.82 }, { clipPath: "inset(0 0 0 0)", transform: "translateY(0) rotate(0deg)" }], 1100, "ease-out", 0],
  monster: [[{ opacity: 0, transform: "scale(.2,.05)" }, { opacity: 1, transform: "scale(.9,1.35)", offset: 0.45 }, { transform: "scale(1.15,.9)", offset: 0.65 }, { transform: "scale(1,1)" }], 800, "ease-out", 8],
  siege: [[{ opacity: 1, clipPath: "inset(100% 0 0 0)", transform: "translateY(6px)" }, { clipPath: "inset(0 0 0 0)", transform: "translateY(0)", offset: 0.7 }, { transform: "translateY(-3px)", offset: 0.84 }, { clipPath: "inset(0 0 0 0)", transform: "translateY(0)" }], 700, "ease-out", 8],
  storm: [[{ opacity: 0, transform: "rotate(540deg) scale(.1)" }, { opacity: 1, transform: "rotate(180deg) scale(1.2)", offset: 0.6 }, { transform: "rotate(0deg) scale(1)" }], 900, "ease-out", 0],
  dragon: [[{ opacity: 0, transform: "translate(0,-70px) scale(1.7)" }, { opacity: 1, transform: "translate(0,-40px) scale(1.5)", offset: 0.15 }, { transform: "translate(0,0) scale(1,1)", offset: 0.55, easing: "ease-in" }, { transform: "scale(1.25,.75)", offset: 0.62 }, { transform: "translate(0,-6px) scale(.95,1.08)", offset: 0.78 }, { transform: "translate(0,0) scale(1,1)" }], 1000, "ease-out", 10],
  castle: [[{ opacity: 1, clipPath: "inset(100% 0 0 0)", transform: "translateY(16px)" }, { clipPath: "inset(0 0 0 0)", transform: "translateY(-2px)", offset: 0.7 }, { transform: "translateY(1px)", offset: 0.85 }, { clipPath: "inset(0 0 0 0)", transform: "translateY(0)" }], 1100, "ease-out", 0],
  airship: [[{ opacity: 0, transform: "translateY(-44px) rotate(-6deg)" }, { opacity: 1, transform: "translateY(-24px) rotate(5deg)", offset: 0.3 }, { transform: "translateY(-8px) rotate(-3deg)", offset: 0.65 }, { transform: "translateY(0) rotate(0deg)" }], 1100, "ease-out", 0],
  rise: [[{ opacity: 0, transform: "translateY(12px) scale(.6)", filter: "brightness(.3)" }, { opacity: 1, transform: "translateY(-3px) scale(1.05)", filter: "brightness(1.4)", offset: 0.7 }, { transform: "translateY(0) scale(1)", filter: "brightness(1)" }], 1000, "ease-out", 8],
};
var RCTMAP = { fort: "castle", citadel: "castle", general: "foot", raider: "fighter", infiltrator: "rogue", lich: "priest", archmage: "wizard", maelstrom: "storm", hydra: "dragon", chimera: "monster", abomination: "monster", juggernaut: "siege", abherald: "rise", abvessel: "rise", abmanif: "rise", faceless: "rise" };
function rcRecipe(id) {
  var d = def(id);
  return RCT[RCTMAP[id] || id] || RCT[RCTMAP[d && d.base]] || RCT[d && d.base] || RCT.rise;
}
/* ---- Request DL: card-style entrances. Intensity follows the unit's BASE cost (roster cost, never the discounted price) and each unit
   only gets the layers its own theme needs: tier 0 = up to 3g, tier 1 = 4 to 19g, tier 2 = 20 to 49g, tier 3 = elites (50g). ---- */
var RCDM = [0.75, 0.9, 1.05, 1.3],
  RCTD = { wizard: 0.35, storm: 0.3, siege: 0.9 };
function rcTier(id) {
  if (RCELITE[id]) return 3;
  var d = def(id) || {},
    c = d.cost;
  if (!c) {
    var m = def(RCTMAP[id] || d.base);
    c = (m && m.cost) || 0;
  }
  return c >= 50 ? 3 : c >= 20 ? 2 : c >= 4 ? 1 : 0;
}
function rcType(id) {
  var d = def(id) || {};
  return RCTMAP[id] ? RCTMAP[id] : RCT[id] ? id : RCT[RCTMAP[d.base]] ? RCTMAP[d.base] : RCT[d.base] ? d.base : "rise";
}
function rcLater(g, ms, fn) {
  setTimeout(function () {
    try {
      if (g.isConnected !== false) fn();
    } catch (e) {}
  }, ms);
}
function rcDim(g, D, a) {
  var r = mfx(g, "rect", { x: -9000, y: -9000, width: 18000, height: 18000, fill: "#000", opacity: 0 });
  rcA(r, [{ opacity: 0 }, { opacity: a, offset: 0.2 }, { opacity: a, offset: 0.7 }, { opacity: 0 }], { duration: D });
}
/* a bat-like wing that flaps while it comes down; side -1 = left, +1 = right */
function rcWing(g, x, y, side, D, col) {
  var w = mfx(g, "path", {
    d: "M" + x + " " + (y - 4) + " Q" + (x + side * 19) + " " + (y - 26) + " " + (x + side * 32) + " " + (y - 8) + " Q" + (x + side * 28) + " " + (y - 12) + " " + (x + side * 25) + " " + (y - 2) + " Q" + (x + side * 18) + " " + (y - 8) + " " + (x + side * 13) + " " + (y + 4) + " Q" + (x + side * 7) + " " + (y - 2) + " " + x + " " + (y + 2) + " Z",
    fill: "#2b2438",
    stroke: col,
    "stroke-width": 1.4,
    opacity: 0,
  });
  w.style.transformBox = "fill-box";
  w.style.transformOrigin = (side > 0 ? "0%" : "100%") + " 85%";
  var up = "rotate(" + -side * 32 + "deg)",
    dn = "rotate(" + side * 26 + "deg)";
  rcA(
    w,
    [
      { opacity: 0, transform: "translateY(-70px) " + up },
      { opacity: 1, transform: "translateY(-54px) " + dn, offset: 0.12 },
      { transform: "translateY(-40px) " + up, offset: 0.3 },
      { transform: "translateY(-22px) " + dn, offset: 0.5 },
      { transform: "translateY(-6px) " + up, offset: 0.7 },
      { opacity: 1, transform: "translateY(0) " + dn, offset: 0.88 },
      { opacity: 0, transform: "translateY(0) rotate(0deg)" },
    ],
    { duration: D * 0.7 },
  );
}
function rcGold(id, g, x, y) {
  if (!RCELITE[id]) return;
  rcRing(g, x, y + 2, 40, 100, "#ffd25a", 4);
  rcFlash(g, x, y, 22, 250, "#ffe9a0");
}
/* the scene around the token for each unit type; D = token duration, T = tier. Only layers that fit the unit are drawn. */
var RCSC = {
  foot: function (g, x, y, col, T, D) {
    [0.15, 0.35, 0.6].forEach(function (f, i) {
      rcDust(g, x - 26 + i * 13, y, 2, f * D);
    });
    rcRing(g, x, y + 6, 22, D * 0.6, col);
    if (T >= 3) {
      var fl = rcT(g, x, y - 8, "🚩", 16);
      rcA(fl, [{ opacity: 0, transform: "translateY(10px)" }, { opacity: 1, transform: "translateY(-14px)", offset: 0.6 }, { opacity: 0, transform: "translateY(-22px)" }], { duration: 1200, delay: D * 0.7 });
      fxSparks(g, x, y, 8, rcA, D * 0.7, 30, ["#fff3b0", "#ffd25a"]);
    }
  },
  fighter: function (g, x, y, col, T, D) {
    [0.1, 0.25, 0.4, 0.55].forEach(function (f, i) {
      rcDust(g, x + 38 - i * 12, y, 2, f * D);
    });
    rcDust(g, x - 4, y, 4, D * 0.6);
    rcRing(g, x, y + 6, 26, D * 0.6, col);
    if (T >= 3) {
      fxStreaks(g, x, y, 5, rcA, 0, 60, col);
      fxSparks(g, x, y, 8, rcA, D * 0.6, 30, ["#fff3b0", "#ffd25a"]);
    }
  },
  rogue: function (g, x, y, col, T, D) {
    rcDust(g, x, y, 6, 0, "#8a8f9c");
    rcDust(g, x - 10, y, 4, D * 0.2, "#6d7280");
    rcDust(g, x + 10, y, 4, D * 0.35, "#6d7280");
    rcRing(g, x, y + 6, 24, D * 0.6, col);
  },
  priest: function (g, x, y, col, T, D) {
    rcFlash(g, x, y, 20, D * 0.3, "#fff6d0");
    rcRing(g, x, y + 4, 30, D * 0.45, "#ffe9a8");
    rcRing(g, x, y + 4, 24, D * 0.65, col);
  },
  wizard: function (g, x, y, col, T, D) {
    var n = T >= 1 ? 3 : 2;
    for (var i = 0; i < n; i++) {
      var r = mfx(g, "circle", { cx: x, cy: y, r: 30 - i * 7, fill: "none", stroke: i % 2 ? "#ffffff" : col, "stroke-width": 2.2, "stroke-dasharray": "6 7", opacity: 0 });
      rcA(r, [{ opacity: 0.9, transform: "scale(1.3) rotate(0deg)" }, { opacity: 0, transform: "scale(.1) rotate(" + (200 + i * 80) + "deg)" }], { duration: D * 0.4, delay: i * 70, easing: "ease-in" });
    }
    rcFlash(g, x, y, 22, D * 0.33, "#ffffff");
    rcRing(g, x, y, 34, D * 0.35, col);
    if (T >= 1) fxSparks(g, x, y, 10, rcA, D * 0.35, 30, ["#ffffff", col]);
    if (T >= 3) {
      fxRunes(g, x, y, 30, rcA, 0, col);
      rcDim(g, D * 1.3, 0.35);
    }
  },
  warship: function (g, x, y, col, T, D) {
    fxWater(g, x, y, 28 + T * 6, rcA, 0, "#8fd1ff");
    rcLater(g, D * 0.5, function () {
      fxSparks(g, x, y, 8 + T * 3, rcA, 0, 28, ["#ffffff", "#bfeaff", "#8fd1ff"]);
      rcRing(g, x, y + 6, 40, 0, "#ffffff", 2);
    });
    rcBubbles(g, x, y, 8, 0, "#bfeaff");
  },
  monster: function (g, x, y, col, T, D) {
    rcCrack(g, x, y);
    rcDust(g, x, y, 5, D * 0.25, "#7a6a5a");
    fxWisps(g, x, y + 4, 3 + T * 2, rcA, D * 0.3, 14, 12, ["#2b2438", "#3c3150"]);
    rcRing(g, x, y + 6, 32, D * 0.4, col);
    if (T >= 3) {
      rcFlash(g, x, y, 26, D * 0.4, "#ffffff");
      fxSparks(g, x, y, 12, rcA, D * 0.4, 34, [col, "#ffffff"]);
      rcDim(g, D * 1.2, 0.35);
    }
  },
  siege: function (g, x, y, col, T, D) {
    /* a workshop: wheels and timbers drop in, hammers tap sparks and sawdust, then the scaffold fades as the finished engine rises */
    var tb = D * 0.9,
      sc = mfx(g, "g", {}),
      wood = "#9a7440",
      dark = "#6e5028";
    rcA(sc, [{ opacity: 1 }, { opacity: 1, offset: 0.8 }, { opacity: 0 }], { duration: tb * 1.5 });
    function drop(e, dl, from) {
      rcA(e, [{ opacity: 0, transform: "translateY(-" + from + "px)" }, { opacity: 1, offset: 0.25 }, { opacity: 1, transform: "translateY(0)", offset: 0.7 }, { transform: "translateY(-2px)", offset: 0.85 }, { transform: "translateY(0)" }], { duration: tb * 0.3, delay: dl, easing: "ease-in" });
    }
    function plank(px, py, w, h, dl, c) {
      var r = mfx(sc, "rect", { x: px, y: py, width: w, height: h, fill: c || wood, stroke: "#2a2318", "stroke-width": 0.8, opacity: 0 });
      drop(r, dl, 26);
      return r;
    }
    [-12, 12].forEach(function (dx, i) {
      var wh = mfx(sc, "g", { opacity: 0 });
      mfx(wh, "circle", { cx: x + dx, cy: y + 8, r: 5.5, fill: "#3a2c1a", stroke: dark, "stroke-width": 1.6 });
      mfx(wh, "circle", { cx: x + dx, cy: y + 8, r: 1.6, fill: "#cdbf9a" });
      drop(wh, i * tb * 0.1, 22);
    });
    plank(x - 15, y + 2, 30, 3.5, tb * 0.18);
    plank(x - 11, y - 9, 3.5, 11, tb * 0.3, dark);
    plank(x + 8, y - 9, 3.5, 11, tb * 0.36, dark);
    var arm = mfx(sc, "rect", { x: x - 12, y: y - 12, width: 26, height: 3.5, fill: wood, stroke: "#2a2318", "stroke-width": 0.8, opacity: 0 });
    arm.style.transformOrigin = "0% 50%";
    rcA(arm, [{ opacity: 0, transform: "rotate(-70deg)" }, { opacity: 1, offset: 0.15 }, { opacity: 1, transform: "rotate(0deg)", offset: 0.7 }, { transform: "rotate(-6deg)", offset: 0.85 }, { transform: "rotate(0deg)" }], { duration: tb * 0.35, delay: tb * 0.45, easing: "ease-in" });
    if (T >= 3) {
      plank(x - 15, y - 2, 30, 3, tb * 0.5, dark);
      [-6, 6].forEach(function (dx, i) {
        var b = mfx(sc, "rect", { x: x + dx - 1, y: y - 10, width: 2, height: 13, fill: "#cfd6e0", opacity: 0 });
        rcA(b, [{ opacity: 0 }, { opacity: 1, offset: 0.4 }, { opacity: 0.2 }], { duration: tb * 0.3, delay: tb * 0.55 + i * 40 });
      });
    }
    [0.35, 0.55, 0.75].forEach(function (f, i) {
      var hx = x - 8 + i * 8;
      fxSparks(g, hx, y - 4, 4 + T * 2, rcA, tb * f, 14, ["#fff3b0", "#ffb02e"]);
      rcDust(g, hx, y - 2, 2, tb * f, "#d9c08a");
    });
    rcDust(g, x, y, 5, tb);
    rcRing(g, x, y + 6, 32, tb, col);
    if (T >= 3) {
      rcFlash(g, x, y, 24, tb, "#fff3b0");
      rcDim(g, D * 1.6, 0.3);
    }
  },
  storm: function (g, x, y, col, T, D) {
    rcCloud(g, x, y - 30);
    var hits = T >= 3 ? [0, 120, 260] : [0],
      td = D * 0.3;
    hits.forEach(function (h, i) {
      rcLater(g, td - 100 + h, function () {
        lightning(g, x + (i ? (i % 2 ? 14 : -14) : 0), y);
      });
    });
    rcFlash(g, x, y, 24, td, "#ffffff");
    rcRing(g, x, y, 34, td, col);
    if (T >= 1) fxSparks(g, x, y, 10, rcA, td, 30, ["#ffffff", "#aee3ff", col]);
    if (T >= 3) {
      rcRing(g, x, y, 48, td + 120, "#aee3ff", 2);
      rcDim(g, D * 1.3, 0.4);
    }
  },
  dragon: function (g, x, y, col, T, D) {
    rcWing(g, x, y, -1, D, col);
    rcWing(g, x, y, 1, D, col);
    var land = D * 0.55;
    rcRing(g, x, y + 6, 36, land, col);
    rcDust(g, x, y, 6, land);
    if (T >= 2) {
      fxStreaks(g, x, y - 20, 5, rcA, 0, 50, "#cfc6e8");
      fxSparks(g, x, y + 6, 8, rcA, land, 30, ["#cdbf9a", "#ffffff"]);
    }
    if (T >= 3) {
      rcDim(g, D * 1.2, 0.35);
      rcFlash(g, x, y, 26, land, "#ffffff");
      fxEmbers(g, x, y + 6, 8, rcA, land, 16, 28);
    }
  },
  castle: function (g, x, y, col, T, D) {
    rcBlocks(g, x, y, T >= 3 ? 9 : 6, col);
    rcDust(g, x, y, 5, D * 0.55);
    rcRing(g, x, y + 6, 34, D * 0.6, col);
    if (T >= 3) {
      fxShards(g, x, y + 6, 8, rcA, D * 0.6, 26);
      rcFlash(g, x, y, 26, D * 0.6, "#ffffff");
      rcDim(g, D * 1.2, 0.3);
    }
  },
  airship: function (g, x, y, col, T, D) {
    fxWisps(g, x, y - 10, 8, rcA, 0, 24, 14, ["#e8eef8", "#c8d4e8", "#a8b8d0"]);
    rcRing(g, x, y, 30, D * 0.6, col);
    rcRing(g, x, y, 44, D * 0.7, col, 2);
    rcDim(g, D * 1.2, 0.25);
  },
  rise: function (g, x, y, col, T, D) {
    rcRing(g, x, y + 6, 28, 0, "#6a5a8a");
    fxWisps(g, x, y + 4, 3 + T * 2, rcA, 0, 14, 12, ["#2b2438", "#3c3150"]);
    fxEyes(g, x, y - 4, 2 + T * 2, rcA, D * 0.3, "#ffe08a");
    if (T >= 3) rcDim(g, D * 1.2, 0.4);
  },
};
function rcScene(id, g, x, y, col, D) {
  var T = rcTier(id),
    f = RCSC[rcType(id)] || RCSC.rise;
  f(g, x, y, col, T, D);
  rcGold(id, g, x, y);
}
/* entrances still running, so a re-render that replaces the token can carry on with the rest of the entrance */
var RCACT = [];
function rcResume() {
  var now = Date.now();
  RCACT = RCACT.filter(function (e) {
    return !e.done;
  });
  RCACT.forEach(function (e) {
    if (e.el && !e.el.isConnected) e.play(e.t0 - now);
  });
}
/* play one entrance on the real token (a ghost copy when the unit joins a stack that is already on the map) */
function rcEnter(id, o, at, dl) {
  if (!G || !tokG || !cells[at] || reduceMo()) return false;
  var key = at + "|" + o + "|" + id,
    col = (F[o] && F[o].c) || "#cfc6e8",
    T = rcTier(id),
    r = rcRecipe(id),
    D = r[1] * RCDM[T],
    td = (RCTD[rcType(id)] || 0) * D,
    x = cells[at].p[0],
    y = cells[at].p[1],
    ent = { el: null, ghost: null, done: false, t0: Date.now() + dl + td };
  ent.play = function (delay) {
    var tk = tokG.querySelector('[data-tok^="' + key + '"]');
    if (!tk) return;
    x = +tk.getAttribute("data-x") || x;
    y = +tk.getAttribute("data-y") || y;
    var n = G.units.filter(function (u) {
        return !u.dead && u.at === at && u.owner === o && u.def === id;
      }).length,
      el = tk;
    if (n > 1 && tk.parentNode) {
      var gh = tk.cloneNode(true);
      gh.removeAttribute("data-tok");
      gh.style.pointerEvents = "none";
      Array.prototype.forEach.call(gh.querySelectorAll("text.lbl"), function (t) {
        t.remove();
      });
      tk.parentNode.appendChild(gh);
      ent.ghost = gh;
      el = gh;
    }
    var kf = r[0].map(function (f) {
      var o2 = { transformOrigin: x + "px " + (y + r[3]) + "px" };
      for (var k in f) o2[k] = f[k];
      return o2;
    });
    try {
      el.animate(kf, { duration: D, delay: delay, easing: r[2], fill: "backwards" });
    } catch (er) {}
    ent.el = el;
  };
  ent.play(dl + td);
  RCACT.push(ent);
  setTimeout(function () {
    ent.done = true;
    if (ent.ghost) ent.ghost.remove();
  }, dl + td + D + 120);
  setTimeout(function () {
    try {
      var L = polLayer();
      if (!L || !G) return;
      var g = mfx(L, "g", { "pointer-events": "none" });
      try {
        var Tp = pfxTop();
        if (Tp && g.parentNode !== Tp) Tp.appendChild(g);
      } catch (e) {}
      setTimeout(function () {
        g.remove();
      }, 3200);
      rcScene(id, g, x, y, col, D);
    } catch (e) {}
  }, dl);
  return true;
}
/* one render wrapper with its own memory: plays each new entry of G.fx.rcq once */
var RC979 = { g: null, last: -1 };
var RCLAST = {};
/* the simple entrance: the token pops, with one ring in the kingdom's colour if asked */
function rcPop(id, o, at, dl, ring) {
  if (!G || !tokG || !cells[at] || reduceMo()) return;
  setTimeout(function () {
    try {
      var tk = tokG.querySelector('[data-tok^="' + at + "|" + o + "|" + id + '"]');
      if (!tk || !tk.animate) return;
      var x = +tk.getAttribute("data-x"),
        y = +tk.getAttribute("data-y"),
        z = { transformOrigin: x + "px " + y + "px" };
      tk.animate(
        [
          Object.assign({ transform: "scale(.6)" }, z),
          Object.assign({ transform: "scale(1.25)", offset: 0.5 }, z),
          Object.assign({ transform: "scale(1)" }, z),
        ],
        { duration: 280, easing: "ease-out" },
      );
      var L = ring && polLayer();
      if (!L) return;
      var g = mfx(L, "g", { class: "rcpop", "pointer-events": "none" });
      rcRing(g, x, y, 26, 0, (F[o] && F[o].c) || "#cfc6e8");
      polKill(g, 900 * gqK());
    } catch (e) {}
  }, dl);
}
function rcCheck() {
  if (!G) return;
  if (G !== RC979.g) {
    RC979.g = G;
    if (fxNewGame()) RC979.last = -1;
  }
  var q = (G.fx && G.fx.rcq) || [],
    top = q.reduce(function (m, e) {
      return Math.max(m, e.id);
    }, 0);
  if (RC979.last < 0) {
    RCLAST = {};
    RC979.last = top;
    return;
  }
  var n = 0,
    now = Date.now(),
    fk = {},
    came = {};
  q.forEach(function (e) {
    if (e.id > RC979.last) fk[e.at + "|" + e.o + "|" + e.def] = (fk[e.at + "|" + e.o + "|" + e.def] || 0) + 1;
  });
  q.slice().sort(function (a, b) {
    return rcTier(b.def) - rcTier(a.def);
  }).forEach(function (e) {
    if (e.id <= RC979.last || !cells[e.at]) return;
    if (!ctl(e.o) && fogged(e.at)) return;
    var fkey = e.at + "|" + e.o + "|" + e.def;
    if (came[fkey] || abTook(e, "rcq")) return;
    var d = 120 * n++;
    try {
      /* a figure arrives with its own scene: one for all that were bought together */
      var ftk = fmCan() && tokG && tokG.querySelector('[data-tok="' + fkey + '"]');
      if (ftk && ftk.__fig && fmCome(ftk, fk[fkey], ftk.__fgn || 1, d)) {
        came[fkey] = 1;
        if (!e.fig)
          setTimeout(function () {
            rcSound(e.def, e.o);
          }, d);
        return;
      }
      if (e.fig) return;
      /* one full scene per kingdom and space while it plays, for the most expensive unit; the others pop */
      var k = e.o + "|" + e.at,
        T = rcTier(e.def),
        L = RCLAST[k],
        full = !L || now - L.t > 1500 || T > L.T;
      if (full) RCLAST[k] = { t: now, T: T };
      var lv = fxLevel();
      if (lv === 2 && full && fxSlot(1600)) rcEnter(e.def, e.o, e.at, d);
      else rcPop(e.def, e.o, e.at, d, lv > 0 && full);
    } catch (er) {}
    setTimeout(function () {
      try {
        if (typeof rcSound === "function") rcSound(e.def, e.o);
      } catch (er) {}
    }, d);
  });
  RC979.last = Math.max(RC979.last, top);
}
(function () {
  var r0 = render;
  render = function () {
    var r = r0.apply(this, arguments);
    try {
      rcCheck();
      rcResume();
    } catch (e) {}
    return r;
  };
})();
window.RealmRecruit = { tier: rcTier, type: rcType, scene: rcScene, SC: RCSC, enter: rcEnter, RCT: RCT, recipe: rcRecipe, play: rcPlay, check: rcCheck, st: RC979, RCP: RCP, elite: RCELITE };
