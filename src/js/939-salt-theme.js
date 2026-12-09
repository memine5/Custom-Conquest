/* ===== Salt theme pass: the older Salt cards get the eyes-and-tentacles look (later FXKIT entries replace the 929 ones) ===== */
/* a ring of n eyes opening one after another around a point */
function sthEyeRing(g, x, y, n, r, an, dl, col) {
  for (var i = 0; i < n; i++) {
    var a = (i / n) * 6.2832 + rnd(-0.15, 0.15);
    fxEye(g, x + Math.cos(a) * r, y + Math.sin(a) * r * 0.7, rnd(0.34, 0.5), an, (dl || 0) + i * 90, col);
  }
}
/* n small almond eyes (the ones in Gaze of the Deep) opening one after another at random spots round a point */
function sthEyes(g, x, y, n, an, dl, col) {
  for (var i = 0; i < n; i++) fxEye(g, x + rnd(-24, 24), y + rnd(-14, 14), rnd(0.34, 0.5), an, (dl || 0) + i * 130, col);
}
/* tentacles curling in from a ring round a point towards it (holding / dragging) */
function sthGrip(g, x, y, n, r, an, dl, col) {
  for (var i = 0; i < n; i++) {
    var a = (i / n) * 6.2832 + 0.4;
    fxTentacle(g, x + Math.cos(a) * r, y + Math.sin(a) * r * 0.8, a + 3.1416, r * 1.1, an, (dl || 0) + i * 100, col || "#2a6a52");
  }
}
/* Gaze of the Deep: many eyes open over the group, tentacles close round it, a dark ring of water */
FXKIT["sleet-frozen-gaze"] = function (g, x, y, an) {
  var dim = mfx(g, "circle", { cx: x, cy: y, r: 40, fill: "rgba(4,22,18,.55)", opacity: 0 });
  dim.style.transformBox = "fill-box";
  dim.style.transformOrigin = "50% 50%";
  an(dim, [{ opacity: 0, transform: "scale(.3)" }, { opacity: 1, transform: "scale(1)", offset: 0.3 }, { opacity: 1, offset: 0.75 }, { opacity: 0, transform: "scale(1.1)" }], { duration: 2400, easing: "ease-out" });
  fxEye(g, x, y - 6, 1.9, an, 100, "#8ff0d0");
  sthEyeRing(g, x, y, 8, 34, an, 350, "#8ff0d0");
  sthGrip(g, x, y + 4, 5, 34, an, 700);
  fxRing(g, x, y, 14, 46, an, 900, "#8ff0d0", 2.5, 1100);
  fxWater(g, x, y + 4, 28, an, 1000, "#8fd8e8");
};
/* Whispering Tide: a dark tide sweeps across with drifting eyes and runes */
FXKIT["sleet-whispering-blizzard"] = function (g, x, y, an) {
  var t = mfx(g, "path", { d: "M" + (x - 46) + " " + (y + 10) + "Q" + (x - 24) + " " + (y - 14) + " " + x + " " + (y + 6) + "T" + (x + 46) + " " + (y + 4) + "L" + (x + 46) + " " + (y + 30) + "L" + (x - 46) + " " + (y + 30) + "Z", fill: "rgba(20,70,62,.6)", stroke: "#8ff0d0", "stroke-width": 1.4, opacity: 0 });
  an(t, [{ opacity: 0, transform: "translateX(-60px)" }, { opacity: 0.95, transform: "translateX(0)", offset: 0.4 }, { opacity: 0.8, transform: "translateX(10px)", offset: 0.75 }, { opacity: 0, transform: "translateX(40px)" }], { duration: 2200, easing: "ease-out" });
  sthEyes(g, x, y - 6, 6, an, 200, "#8ff0d0");
  fxStreaks(g, x, y, 5, an, 100, 54, "#8fd8e8");
  fxRunes(g, x, y, 26, an, 500, "#8ff0d0");
  fxTentacle(g, x - 24, y + 20, -1.4, 22, an, 600, "#2a6a52");
  fxTentacle(g, x + 24, y + 20, -1.7, 22, an, 700, "#2a6a52");
};
/* Sunken Spire: a barnacled black spire heaves out of the sea, ringed by eyes and tentacles */
FXKIT["sleet-iceberg"] = function (g, x, y, an) {
  fxWater(g, x, y, 36, an, 0, "#8fd8e8");
  var b = mfx(g, "path", { d: "M" + (x - 16) + " " + (y + 14) + "L" + (x - 9) + " " + (y - 8) + "L" + (x - 4) + " " + (y - 18) + "L" + (x + 1) + " " + (y - 30) + "L" + (x + 6) + " " + (y - 16) + "L" + (x + 11) + " " + (y - 6) + "L" + (x + 17) + " " + (y + 14) + "Z", fill: "#0f1f1b", stroke: "#8ff0d0", "stroke-width": 1.2, opacity: 0 });
  b.style.transformBox = "fill-box";
  b.style.transformOrigin = "50% 100%";
  an(b, [{ opacity: 0, transform: "translateY(26px) scaleY(.15)" }, { opacity: 1, transform: "translateY(0) scaleY(1)", offset: 0.4 }, { opacity: 1, offset: 0.75 }, { opacity: 0, transform: "translateY(20px) scaleY(.4)" }], { duration: 2200, delay: 150, easing: "ease-out" });
  fxEye(g, x, y - 8, 0.9, an, 900, "#8ff0d0");
  sthEyeRing(g, x, y, 6, 30, an, 700, "#8ff0d0");
  fxTentacles(g, x, y, 4, 30, an, 500, "#2a6a52");
  fxRunes(g, x, y, 28, an, 300, "#8ff0d0");
};
/* Tsunami: a dark wave with eyes in its crest and tentacles over the hit spaces */
FXKIT["sleet-tsunami"] = function (g, x, y, an) {
  var w = mfx(g, "path", { d: "M" + (x - 36) + " " + (y + 14) + "Q" + (x - 16) + " " + (y - 26) + " " + x + " " + (y - 6) + "Q" + (x + 16) + " " + (y - 32) + " " + (x + 36) + " " + (y + 14) + "Z", fill: "#14403a", stroke: "#8ff0d0", "stroke-width": 2, opacity: 0 });
  an(w, [{ opacity: 0, transform: "translateY(30px) scale(.5)" }, { opacity: 0.95, transform: "translateY(0) scale(1.1)", offset: 0.5 }, { opacity: 0, transform: "translateY(-8px) scale(1.4)" }], { duration: 1700, delay: 0 });
  sthEyes(g, x, y - 12, 4, an, 450, "#8ff0d0");
  fxTentacles(g, x, y, 5, 36, an, 400, "#2a6a52");
  fxWater(g, x, y, 46, an, 700);
};
/* Tentacle Snare: a ring of tentacles rises and drags, watched by eyes */
FXKIT["sleet-tentacle-snare"] = function (g, x, y, an) {
  sthGrip(g, x, y, 6, 30, an, 0);
  fxRunes(g, x, y, 22, an, 200);
  sthEyeRing(g, x, y, 4, 22, an, 500, "#8ff0d0");
  fxWater(g, x, y, 30, an, 400);
};
/* Abyssal Aid: bubbles and a ring of runes, tentacles lift a ship from the deep, eyes watch from the water */
FXKIT["sleet-abyssal-aid"] = function (g, x, y, an) {
  fxWater(g, x, y, 40, an, 0, "#8fd8e8");
  fxRunes(g, x, y, 26, an, 100);
  fxTentacle(g, x - 24, y + 8, -1.2, 32, an, 400);
  fxTentacle(g, x + 24, y + 8, -1.9, 32, an, 500);
  fxTentacle(g, x, y + 14, -1.57, 28, an, 600);
  var s = mfx(g, "text", { x: x, y: y + 6, "text-anchor": "middle", style: "font-size:16px", opacity: 0 }, "🚢");
  an(s, [{ opacity: 0, transform: "translateY(18px) scale(.4)" }, { opacity: 1, transform: "translateY(0) scale(1)", offset: 0.5 }, { opacity: 0.9, offset: 0.8 }, { opacity: 0 }], { duration: 1900, delay: 700, easing: "ease-out" });
  sthEyeRing(g, x, y, 4, 30, an, 800, "#8ff0d0");
};
/* Deep Ones Landing: tentacles set a Foot Soldier on every shore while eyes open in the surf */
FXKIT["sleet-deep-ones-landing"] = function (g, x, y, an, fx, si) {
  fxRunes(g, x, y, 24, an, si * 40);
  fxWater(g, x, y + 8, 30, an, 150, "#8fd8e8");
  fxTentacle(g, x - 20, y + 14, -0.9, 28, an, 300);
  fxTentacle(g, x + 20, y + 14, -2.2, 28, an, 380);
  sthEyes(g, x, y + 10, 3, an, 550, "#8ff0d0");
  var t = mfx(g, "text", { x: x, y: y + 4, "text-anchor": "middle", style: "font-size:13px" }, "🗡️");
  an(t, [{ opacity: 0, transform: "translateY(14px) scale(.4)" }, { opacity: 1, transform: "translateY(0) scale(1)", offset: 0.6 }, { opacity: 0.9, transform: "translateY(0) scale(1)" }], { duration: 1500, delay: 500 });
};
/* Gift of the Deep: eyes glint under the water and coins rise */
FXKIT["sleet-gift-of-the-deep"] = function (g, x, y, an) {
  fxRunes(g, x, y, 22, an, 0);
  fxWater(g, x, y, 30, an, 100);
  sthEyes(g, x, y + 6, 4, an, 150, "#ffd27a");
  fxTentacle(g, x - 14, y + 16, -1.3, 24, an, 250);
  fxTentacle(g, x + 14, y + 16, -1.8, 24, an, 330);
  fxCoins(g, x, y + 6, 5, an, 450);
};
/* Trawl: a net of tentacles drops, hauls a glowing card out of the sea while eyes watch */
FXKIT["sleet-trawl"] = function (g, x, y, an) {
  fxRunes(g, x, y, 26, an, 0, "#8ff0d0");
  sthGrip(g, x, y + 4, 5, 28, an, 150);
  fxTentacle(g, x, y + 14, -1.57, 36, an, 450);
  sthEyes(g, x, y, 3, an, 700, "#8ff0d0");
  var c = mfx(g, "rect", { x: x - 6, y: y - 24, width: 12, height: 17, rx: 2, fill: "#d8f6ff", stroke: "#2a6a82", "stroke-width": 1.2, opacity: 0 });
  an(c, [{ opacity: 0, transform: "translateY(24px)" }, { opacity: 1, transform: "translateY(0)", offset: 0.5 }, { opacity: 0, transform: "translateY(-14px)" }], { duration: 1800, delay: 600 });
};
window.RealmSaltTheme = { sthEyes: sthEyes, sthEyeRing: sthEyeRing, sthGrip: sthGrip };
