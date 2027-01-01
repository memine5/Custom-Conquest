/* ===== Effect kit: one map effect per Spark / Sleet / Smoke card, and the smoke fill animation =====
   Every helper draws SVG into `g` at map coordinates and animates through `anim(el, keyframes, opts)` (the mapFx helper,
   which adds the per-space delay). The Codex previews call the same helpers, so the picture matches the game. */
var FXRUNES = "ᚠᚢᚦᚨᚱᚲᚷᚹᚺᛁᛃᛇᛉᛋᛏᛒᛖᛗᛚᛜᛞᛟ";
function fxTf(e, x, y) {
  e.setAttribute("transform", "translate(" + x.toFixed(1) + " " + y.toFixed(1) + ")");
  return e;
}
function fxFlash(g, x, y, r, anim, dl, col, dur) {
  var e = mfx(g, "circle", { cx: x, cy: y, r: r, fill: col || "#ffffff", opacity: 0 });
  anim(e, [{ opacity: 0, transform: "scale(.2)" }, { opacity: 0.95, transform: "scale(.8)", offset: 0.25 }, { opacity: 0, transform: "scale(1.5)" }], { duration: dur || 600, delay: dl || 0, easing: "ease-out" });
  return e;
}
function fxRing(g, x, y, r0, r1, anim, dl, col, w, dur) {
  var e = mfx(g, "circle", { cx: x, cy: y, r: r0, fill: "none", stroke: col || "#ffd27a", "stroke-width": w || 3, opacity: 0 });
  anim(e, [{ opacity: 0.95, transform: "scale(1)" }, { opacity: 0, transform: "scale(" + (r1 / r0).toFixed(2) + ")" }], { duration: dur || 900, delay: dl || 0, easing: "ease-out" });
  return e;
}
function fxSparks(g, x, y, n, anim, dl, dist, cols) {
  for (var i = 0; i < n; i++) {
    var a = rnd(0, 6.2832),
      d = dist * rnd(0.5, 1.1),
      e = mfx(g, "circle", { cx: x, cy: y, r: rnd(1, 2.6), fill: pk(cols || ["#fff3b0", "#ffb02e", "#ff7a1a"]) });
    anim(e, [{ transform: "translate(0,0)", opacity: 1 }, { transform: "translate(" + (Math.cos(a) * d).toFixed(0) + "px," + (Math.sin(a) * d + 8).toFixed(0) + "px) scale(.3)", opacity: 0 }], { duration: rnd(600, 1200), delay: (dl || 0) + rnd(0, 120), easing: "ease-out" });
  }
}
function fxEmbers(g, x, y, n, anim, dl, spread, rise) {
  for (var i = 0; i < n; i++) {
    var e = mfx(g, "circle", { cx: x + rnd(-spread, spread), cy: y, r: rnd(1, 2.4), fill: pk(["#ffe08a", "#ffb02e", "#ff7a1a"]) });
    anim(e, [{ transform: "translate(0,0)", opacity: 0 }, { opacity: 1, offset: 0.15 }, { transform: "translate(" + rnd(-14, 14).toFixed(0) + "px," + -(rise * rnd(0.6, 1.2)).toFixed(0) + "px) scale(.3)", opacity: 0 }], { duration: rnd(900, 1600), delay: (dl || 0) + rnd(0, 500), easing: "ease-out" });
  }
}
function fxFlames(g, x, y, n, sc, anim, dl, spread, dur) {
  for (var i = 0; i < n; i++) {
    var fx = x + (n > 1 ? rnd(-spread, spread) : 0),
      fy = y + 10 + rnd(-4, 4),
      h = mfx(g, "g", {}),
      s = sc * rnd(0.8, 1.4);
    fxTf(h, fx, fy);
    var o = mfx(h, "path", { d: "M0 -14C7 -6 9 0 5 6C3 9.5 -3 9.5 -5 6C-9 0 -7 -6 0 -14Z", fill: pk(["#f0701c", "#ffb02e", "#e2571f"]) }),
      c = mfx(h, "path", { d: "M0 -8C4 -3 5 1 2.5 4.5C1 6.5 -1 6.5 -2.5 4.5C-5 1 -4 -3 0 -8Z", fill: "#fff0a8" });
    [o, c].forEach(function (e) {
      e.style.transformOrigin = "50% 100%";
      anim(e, [{ transform: "scale(.1)", opacity: 0 }, { transform: "scale(" + s + ")", opacity: 1, offset: 0.25 }, { transform: "scale(" + s * 0.85 + "," + s * 1.25 + ")", opacity: 1, offset: 0.55 }, { transform: "scale(" + s * 0.3 + "," + s * 0.5 + ")", opacity: 0 }], { duration: dur || 1400, delay: (dl || 0) + i * 70, easing: "ease-out" });
    });
  }
}
function fxBlast(g, x, y, sc, anim, dl) {
  dl = dl || 0;
  fxFlash(g, x, y, 34 * sc, anim, dl, "#ffffff", 450);
  [["#7a1c08", 30], ["#e2571f", 24], ["#ffb02e", 17], ["#fff3b0", 9]].forEach(function (q, i) {
    var e = mfx(g, "circle", { cx: x, cy: y, r: q[1] * sc, fill: q[0], opacity: 0 });
    anim(e, [{ opacity: 0, transform: "scale(.1)" }, { opacity: 1, transform: "scale(1)", offset: 0.3 }, { opacity: 0.9, transform: "scale(1.15)", offset: 0.55 }, { opacity: 0, transform: "scale(1.4)" }], { duration: 1000 + i * 80, delay: dl + i * 40, easing: "ease-out" });
  });
  fxRing(g, x, y, 10 * sc, 56 * sc, anim, dl + 60, "#ffe08a", 4, 800);
  fxSparks(g, x, y, Math.round(14 * sc), anim, dl + 60, 46 * sc);
  for (var i = 0; i < 4; i++) {
    var p = mfx(g, "circle", { cx: x + rnd(-10, 10) * sc, cy: y - 8, r: rnd(6, 10) * sc, fill: "#5a5048", opacity: 0 });
    anim(p, [{ opacity: 0, transform: "translate(0,0) scale(.3)" }, { opacity: 0.6, offset: 0.3 }, { opacity: 0, transform: "translate(" + rnd(-12, 12).toFixed(0) + "px," + -rnd(26, 50).toFixed(0) + "px) scale(1.7)" }], { duration: 1600, delay: dl + 300 + i * 90 });
  }
}
/* Blaze of Glory: deliberately over the top (the damage is only 5 hits) */
function fxStar(g, x, y, anim, dl, dur) {
  var pts = [];
  for (var i = 0; i < 16; i++) {
    var a = (i / 16) * 6.2832 - 1.5708,
      r = i % 2 ? 7 : 19;
    pts.push((x + Math.cos(a) * r).toFixed(1) + "," + (y + Math.sin(a) * r).toFixed(1));
  }
  /* the whole star vibrates harder and harder */
  var vg = mfx(g, "g", {}),
    jit = [];
  for (var j = 0; j < 40; j++) {
    var amp = 0.4 + (j / 39) * 3.2;
    jit.push({ transform: "translate(" + rnd(-amp, amp).toFixed(2) + "px," + rnd(-amp, amp).toFixed(2) + "px)" });
  }
  anim(vg, jit, { duration: dur, delay: dl, easing: "linear" });
  anim(vg, [{ opacity: 1 }, { opacity: 0 }], { duration: 150, delay: dl + dur, easing: "linear" });
  /* glow and colour: orange at first, white-hot at the end */
  [["#ff5a1a", "#ffd27a", "#ffffff", 1.7, 0.55], ["#ffb02e", "#fff3b0", "#ffffff", 1.25, 0.85], ["#fff3b0", "#ffffff", "#ffffff", 0.8, 1]].forEach(function (q) {
    var st = mfx(vg, "polygon", { points: pts.join(" "), fill: q[0], opacity: 0 });
    anim(st, [{ opacity: 0, transform: "scale(.2) rotate(0)", fill: q[0] }, { opacity: q[4], transform: "scale(" + q[3] * 0.6 + ") rotate(60deg)", fill: q[0], offset: 0.12 }, { opacity: q[4], transform: "scale(" + q[3] * 0.8 + ") rotate(180deg)", fill: q[1], offset: 0.55 }, { opacity: 1, transform: "scale(" + q[3] * 1.05 + ") rotate(300deg)", fill: q[2] }], { duration: dur, delay: dl, easing: "ease-in" });
  });
  /* soft glow with no edge: an orange one that fades as a white one swells */
  ["#ff7a1a", "#ffffff"].forEach(function (col, gi) {
    var gid = "bzg" + gi + "-" + ++smkFillId,
      rg = el("radialGradient", { id: gid }, vg);
    el("stop", { offset: "0", "stop-color": col, "stop-opacity": "0.9" }, rg);
    el("stop", { offset: "0.55", "stop-color": col, "stop-opacity": "0.35" }, rg);
    el("stop", { offset: "1", "stop-color": col, "stop-opacity": "0" }, rg);
    var gl = mfx(vg, "circle", { cx: x, cy: y, r: 40, fill: "url(#" + gid + ")", opacity: 0 });
    anim(gl, gi ? [{ opacity: 0, transform: "scale(.5)" }, { opacity: 0, transform: "scale(.8)", offset: 0.4 }, { opacity: 0.9, transform: "scale(1.8)", offset: 0.85 }, { opacity: 1, transform: "scale(3.2)" }] : [{ opacity: 0.4, transform: "scale(.6)" }, { opacity: 0.8, transform: "scale(1.3)", offset: 0.5 }, { opacity: 0.2, transform: "scale(2)" }], { duration: dur, delay: dl, easing: "ease-in" });
  });
}
/* the Wizard is about to blow: the screen dims, the Wizard becomes a swelling star in a moment of stillness, then BOOM */
function fxMega(g, x, y, anim, dl) {
  dl = dl || 0;
  var svg = document.getElementById("map"),
    STILL = 2000,
    CLOUD = 3600,
    DD = STILL + CLOUD + 200;
  var dim = mfx(g, "rect", { x: -9000, y: -9000, width: 18000, height: 18000, fill: "#000", opacity: 0 });
  anim(dim, [{ opacity: 0 }, { opacity: 0.82, offset: 400 / DD }, { opacity: 0.82, offset: (DD - 800) / DD }, { opacity: 0 }], { duration: DD, delay: dl });
  fxStar(g, x, y, anim, dl, STILL);
  /* the blast parts are made only when the blast starts: a delayed animation would show its first frame (ring, debris) over the star */
  var Tret = dl + STILL;
  setTimeout(function () {
  if (g.isConnected === false) return;
  var T0 = 0;
  fxFlash(g, x, y, 420, anim, T0, "#ffffff", 700);
  var cr = mfx(g, "circle", { cx: x, cy: y + 4, r: 40, fill: "#1a0f08", opacity: 0 });
  anim(cr, [{ opacity: 0 }, { opacity: 0.85, offset: 0.1 }, { opacity: 0.85, offset: 0.85 }, { opacity: 0 }], { duration: CLOUD, delay: T0 + 100 });
  var cg = mfx(g, "circle", { cx: x, cy: y + 4, r: 34, fill: "none", stroke: "#ff5a1a", "stroke-width": 4, opacity: 0 });
  anim(cg, [{ opacity: 0 }, { opacity: 1, offset: 0.2 }, { opacity: 0.2, offset: 0.35 }, { opacity: 0.9, offset: 0.5 }, { opacity: 0.4, offset: 0.8 }, { opacity: 0 }], { duration: CLOUD, delay: T0 + 100 });
  [["#4a0e04", 150], ["#a8230a", 120], ["#e2571f", 96], ["#ffb02e", 66], ["#fff3b0", 36]].forEach(function (q, i) {
    var e = mfx(g, "circle", { cx: x, cy: y, r: q[1], fill: q[0], opacity: 0 });
    anim(e, [{ opacity: 0, transform: "scale(.05)" }, { opacity: 1, transform: "scale(.7)", offset: 0.25 }, { opacity: 0.95, transform: "scale(1)", offset: 0.5 }, { opacity: 0, transform: "scale(1.25)" }], { duration: 1500 + i * 110, delay: T0 + i * 50, easing: "ease-out" });
  });
  for (var r = 0; r < 4; r++) fxRing(g, x, y, 12, 190 + r * 40, anim, T0 + r * 170, r % 2 ? "#ffe08a" : "#ffffff", 7 - r, 1200);
  var pil = mfx(g, "rect", { x: x - 12, y: y - 150, width: 24, height: 150, rx: 10, fill: "#ff8a2a", opacity: 0 });
  pil.style.transformOrigin = "50% 100%";
  anim(pil, [{ opacity: 0, transform: "scaleY(.05)" }, { opacity: 0.95, transform: "scaleY(1)", offset: 0.12 }, { opacity: 0.85, transform: "scaleY(1.05) scaleX(.8)", offset: 0.45 }, { opacity: 0.6, transform: "scaleY(1.1) scaleX(.6)", offset: 0.8 }, { opacity: 0, transform: "scaleY(1.1) scaleX(.4)" }], { duration: CLOUD, delay: T0 + 120, easing: "ease-out" });
  [[0, -150, 50], [-34, -128, 36], [34, -128, 36], [-20, -176, 34], [22, -176, 34]].forEach(function (q, i) {
    var cap = mfx(g, "circle", { cx: x + q[0], cy: y + q[1], r: q[2], fill: pk(["#e2571f", "#5a2a14", "#ffb02e", "#3a1a0e"]), opacity: 0 });
    anim(cap, [{ opacity: 0, transform: "translate(0," + (150 + q[1] * -0.3).toFixed(0) + "px) scale(.2)" }, { opacity: 0.95, transform: "translate(0,0) scale(1)", offset: 0.18 }, { opacity: 0.9, transform: "translate(" + (i % 2 ? 6 : -6) + "px,-14px) scale(1.2)", offset: 0.55 }, { opacity: 0.75, transform: "translate(" + (i % 2 ? 10 : -10) + "px,-26px) scale(1.45)", offset: 0.8 }, { opacity: 0, transform: "translate(" + (i % 2 ? 12 : -12) + "px,-34px) scale(1.6)" }], { duration: CLOUD - 200, delay: T0 + 250 + i * 60, easing: "ease-out" });
  });
  fxSparks(g, x, y, 46, anim, T0, 190, ["#ffffff", "#fff3b0", "#ffb02e", "#ff7a1a"]);
  for (var d = 0; d < 14; d++) {
    var a = rnd(0, 6.28),
      dist = rnd(80, 190),
      db = mfx(g, "rect", { x: x - 3, y: y - 3, width: rnd(4, 9), height: rnd(3, 6), fill: pk(["#3a2a1a", "#6a5a48", "#2a2018"]), opacity: 0 });
    anim(db, [{ opacity: 1, transform: "translate(0,0) rotate(0)" }, { opacity: 1, transform: "translate(" + (Math.cos(a) * dist).toFixed(0) + "px," + (Math.sin(a) * dist - 50).toFixed(0) + "px) rotate(" + rnd(-540, 540).toFixed(0) + "deg)", offset: 0.55 }, { opacity: 0, transform: "translate(" + (Math.cos(a) * dist * 1.2).toFixed(0) + "px," + (Math.sin(a) * dist + 60).toFixed(0) + "px) rotate(" + rnd(-720, 720).toFixed(0) + "deg)" }], { duration: 1700, delay: T0 + 30, easing: "ease-out" });
  }
  var bm = mfx(g, "text", { x: x, y: y - 8, "text-anchor": "middle", style: "font:900 40px system-ui;fill:#fff3b0;stroke:#c42a08;stroke-width:5px;paint-order:stroke;letter-spacing:2px", opacity: 0 }, "BOOM!");
  anim(bm, [{ opacity: 0, transform: "scale(.2) rotate(-12deg)" }, { opacity: 1, transform: "scale(1.5) rotate(-6deg)", offset: 0.25 }, { opacity: 1, transform: "scale(1.2) rotate(-6deg)", offset: 0.7 }, { opacity: 0, transform: "scale(1.5) rotate(-6deg)" }], { duration: 1500, delay: T0 + 150, easing: "ease-out" });
  fxEmbers(g, x, y, 30, anim, T0 + 300, 70, 140);
  fxFlames(g, x, y, 8, 1.8, anim, T0 + 500, 50, 1600);
  if (svg && svg.animate && !reduceMo()) {
    var sh = [];
    for (var s = 0; s < 14; s++) sh.push({ transform: "translate(" + rnd(-7, 7).toFixed(1) + "px," + rnd(-7, 7).toFixed(1) + "px)" });
    sh.push({ transform: "none" });
    svg.animate(sh, { duration: 900, delay: T0, easing: "linear" });
  }
  }, Tret);
  return Tret + CLOUD + 200;
}
/* the card is played: the Wizard ignites (red flash, flames, heat ring); the explosion comes at the start of Combat */
function fxIgnite(g, x, y, anim, dl) {
  dl = dl || 0;
  fxFlash(g, x, y, 30, anim, dl, "#ff5a1a", 600);
  fxRing(g, x, y, 8, 52, anim, dl, "#ff3a10", 4, 1000);
  fxFlames(g, x, y, 6, 1.3, anim, dl + 100, 12, 1500);
  fxSparks(g, x, y, 18, anim, dl + 100, 44);
  fxEmbers(g, x, y, 12, anim, dl + 300, 14, 50);
}
function fxLava(g, x, y, anim, dl, r) {
  r = r || 24;
  for (var i = 0; i < 6; i++) {
    var a = i * 1.05 + rnd(-0.3, 0.3),
      d = r * rnd(0.7, 1.1),
      mx = x + Math.cos(a) * d * 0.5 + rnd(-4, 4),
      my = y + Math.sin(a) * d * 0.5 + rnd(-4, 4),
      p = mfx(g, "path", { d: "M" + x + " " + y + "L" + mx.toFixed(1) + " " + my.toFixed(1) + "L" + (x + Math.cos(a) * d).toFixed(1) + " " + (y + Math.sin(a) * d).toFixed(1), fill: "none", stroke: "#ff7a1a", "stroke-width": 2.4, "stroke-linecap": "round", opacity: 0, pathLength: 1, "stroke-dasharray": 1, "stroke-dashoffset": 1 });
    anim(p, [{ opacity: 1, strokeDashoffset: 1 }, { opacity: 1, strokeDashoffset: 0, offset: 0.4 }, { opacity: 0.9, strokeDashoffset: 0, offset: 0.75 }, { opacity: 0, strokeDashoffset: 0 }], { duration: 2200, delay: (dl || 0) + i * 60, easing: "ease-out" });
  }
  var gl = mfx(g, "circle", { cx: x, cy: y, r: r, fill: "#ff5a1a", opacity: 0 });
  anim(gl, [{ opacity: 0 }, { opacity: 0.3, offset: 0.3 }, { opacity: 0 }], { duration: 2200, delay: dl || 0 });
}
function fxFlameLine(g, x1, y1, x2, y2, anim, dl) {
  var n = Math.max(3, Math.round(Math.hypot(x2 - x1, y2 - y1) / 14));
  for (var i = 0; i < n; i++) {
    var t = (i + 0.5) / n;
    fxFlames(g, x1 + (x2 - x1) * t, y1 + (y2 - y1) * t - 6, 1, 0.9 + (i % 2) * 0.3, anim, (dl || 0) + i * 70, 0, 1500);
  }
  var l = mfx(g, "line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: "#ff8a2a", "stroke-width": 5, "stroke-linecap": "round", opacity: 0 });
  anim(l, [{ opacity: 0 }, { opacity: 0.6, offset: 0.3 }, { opacity: 0 }], { duration: 1500, delay: dl || 0 });
}
function fxTorch(g, x1, y1, x2, y2, anim, dl) {
  var t = mfx(g, "g", {}),
    f = mfx(t, "path", { d: "M0 -12C5 -5 7 0 4 4C2 7 -2 7 -4 4C-7 0 -5 -5 0 -12Z", fill: "#ff7a1a" });
  mfx(t, "rect", { x: -1.6, y: 3, width: 3.2, height: 12, rx: 1, fill: "#6a4a2a" });
  fxTf(t, 0, 0);
  anim(t, [{ transform: "translate(" + x1 + "px," + y1 + "px) rotate(0)", opacity: 1 }, { transform: "translate(" + ((x1 + x2) / 2).toFixed(0) + "px," + (Math.min(y1, y2) - 40).toFixed(0) + "px) rotate(360deg)", opacity: 1, offset: 0.5 }, { transform: "translate(" + x2 + "px," + y2 + "px) rotate(720deg)", opacity: 1, offset: 0.9 }, { transform: "translate(" + x2 + "px," + y2 + "px) rotate(720deg)", opacity: 0 }], { duration: 900, delay: dl || 0, easing: "ease-in-out" });
  return f;
}
/* ---- Sleet ---- */
function fxRunes(g, x, y, r, anim, dl, col) {
  var ring = mfx(g, "g", {}),
    n = 8;
  ring.style.transformBox = "view-box";
  ring.style.transformOrigin = x + "px " + y + "px";
  for (var i = 0; i < n; i++) {
    var a = (i / n) * 6.2832,
      t = mfx(g, "text", { x: x + Math.cos(a) * r, y: y + Math.sin(a) * r + 3, "text-anchor": "middle", style: "font:800 9px system-ui;fill:" + (col || "#8ff0d0") + ";filter:drop-shadow(0 0 3px " + (col || "#8ff0d0") + ")", opacity: 0 }, FXRUNES.charAt((i * 3 + Math.floor(rnd(0, 6))) % FXRUNES.length));
    anim(t, [{ opacity: 0, transform: "scale(.3)" }, { opacity: 1, transform: "scale(1.2)", offset: 0.3 }, { opacity: 1, transform: "scale(1)", offset: 0.75 }, { opacity: 0, transform: "scale(1.3)" }], { duration: 1800, delay: (dl || 0) + i * 70, easing: "ease-out" });
  }
  /* the runes keep swapping places like Fate's numbers, then stop on one each */
  var rt = ring.parentNode ? Array.prototype.slice.call(g.querySelectorAll("text")).slice(-n) : [];
  var rv = setInterval(function () {
    rt.forEach(function (t) {
      if (t.isConnected) t.textContent = sleetRuneChar();
    });
  }, 70);
  setTimeout(function () {
    clearInterval(rv);
  }, (dl || 0) + 1500);
  var c = mfx(g, "circle", { cx: x, cy: y, r: r - 4, fill: "none", stroke: col || "#8ff0d0", "stroke-width": 1.2, "stroke-dasharray": "3 4", opacity: 0 });
  anim(c, [{ opacity: 0, transform: "rotate(0) scale(.6)" }, { opacity: 0.9, transform: "rotate(90deg) scale(1)", offset: 0.3 }, { opacity: 0, transform: "rotate(220deg) scale(1.1)" }], { duration: 1800, delay: dl || 0 });
}
function fxEye(g, x, y, sc, anim, dl, col) {
  var eg = mfx(g, "g", { opacity: 0 });
  /* open and close in place: without this the squash runs towards the top-left of the map and the eye looks like it falls */
  eg.style.transformBox = "fill-box";
  eg.style.transformOrigin = "50% 50%";
  mfx(eg, "path", { d: "M" + (x - 18 * sc) + " " + y + "Q" + x + " " + (y - 15 * sc) + " " + (x + 18 * sc) + " " + y + "Q" + x + " " + (y + 15 * sc) + " " + (x - 18 * sc) + " " + y + "Z", fill: "#0a1612", stroke: col || "#8ff0d0", "stroke-width": 1.6 });
  mfx(eg, "ellipse", { cx: x, cy: y, rx: 8 * sc, ry: 8 * sc, fill: col || "#8ff0d0" });
  var pu = mfx(eg, "ellipse", { cx: x, cy: y, rx: 1.8 * sc, ry: 7 * sc, fill: "#05100c" });
  anim(pu, [{ transform: "scaleX(1)" }, { transform: "scaleX(2.6)", offset: 0.5 }, { transform: "scaleX(1)" }], { duration: 1200, delay: (dl || 0) + 300, easing: "ease-in-out" });
  anim(eg, [{ opacity: 0, transform: "scaleY(.05)" }, { opacity: 1, transform: "scaleY(1)", offset: 0.25 }, { opacity: 1, transform: "scaleY(1)", offset: 0.75 }, { opacity: 0, transform: "scaleY(.05)" }], { duration: 1800, delay: dl || 0, easing: "ease-out" });
}
function fxTentacle(g, x, y, ang, len, anim, dl, col) {
  var cx = Math.cos(ang),
    cy = Math.sin(ang),
    nx = -cy,
    ny = cx,
    ex = x + cx * len,
    ey = y + cy * len,
    d = "M" + x.toFixed(1) + " " + y.toFixed(1) + "C" + (x + cx * len * 0.3 + nx * len * 0.45).toFixed(1) + " " + (y + cy * len * 0.3 + ny * len * 0.45).toFixed(1) + " " + (x + cx * len * 0.65 - nx * len * 0.45).toFixed(1) + " " + (y + cy * len * 0.65 - ny * len * 0.45).toFixed(1) + " " + ex.toFixed(1) + " " + ey.toFixed(1),
    p = mfx(g, "path", { d: d, fill: "none", stroke: col || "#2a6a52", "stroke-width": 5, "stroke-linecap": "round", pathLength: 1, "stroke-dasharray": 1, "stroke-dashoffset": 1, opacity: 0 }),
    hi = mfx(g, "path", { d: d, fill: "none", stroke: "#8ff0d0", "stroke-width": 1.4, "stroke-linecap": "round", pathLength: 1, "stroke-dasharray": "0.03 0.07", opacity: 0 });
  anim(p, [{ opacity: 1, strokeDashoffset: 1 }, { opacity: 1, strokeDashoffset: 0, offset: 0.4 }, { opacity: 1, strokeDashoffset: 0, offset: 0.75 }, { opacity: 0, strokeDashoffset: -1 }], { duration: 1900, delay: dl || 0, easing: "ease-in-out" });
  anim(hi, [{ opacity: 0 }, { opacity: 0.9, offset: 0.4 }, { opacity: 0, offset: 0.9 }], { duration: 1900, delay: dl || 0 });
  anim(p, [{ transform: "rotate(-3deg)" }, { transform: "rotate(3deg)" }, { transform: "rotate(-3deg)" }], { duration: 900, delay: dl || 0, iterations: 2, easing: "ease-in-out" });
}
function fxTentacles(g, x, y, n, len, anim, dl, col) {
  for (var i = 0; i < n; i++) fxTentacle(g, x + rnd(-8, 8), y + 12, -1.57 + (i - (n - 1) / 2) * 0.7, len * rnd(0.8, 1.1), anim, (dl || 0) + i * 110, col);
}
function fxShards(g, x, y, n, anim, dl, dist) {
  for (var i = 0; i < n; i++) {
    var a = rnd(0, 6.2832),
      d = dist * rnd(0.5, 1.1),
      s = mfx(g, "path", { d: "M0 -6 L3 0 L0 6 L-3 0 Z", fill: pk(["#e8fbff", "#9fd8ee", "#bfe6f0"]), opacity: 0, transform: "translate(" + x.toFixed(1) + " " + y.toFixed(1) + ")" });
    anim(s, [{ transform: "translate(" + x + "px," + y + "px) scale(.3)", opacity: 1 }, { transform: "translate(" + (x + Math.cos(a) * d).toFixed(1) + "px," + (y + Math.sin(a) * d).toFixed(1) + "px) rotate(" + rnd(-200, 200).toFixed(0) + "deg) scale(1)", opacity: 0 }], { duration: rnd(800, 1300), delay: (dl || 0) + rnd(0, 150), easing: "ease-out" });
  }
}
function fxFrost(g, x, y, r, anim, dl) {
  for (var i = 0; i < 9; i++) {
    var a = (i / 9) * 6.2832 + rnd(-0.2, 0.2),
      d = r * rnd(0.2, 1),
      /* the group holds the position and angle; the crystal inside grows from its foot */
      grp = mfx(g, "g", { transform: "translate(" + (x + Math.cos(a) * d).toFixed(1) + " " + (y + Math.sin(a) * d).toFixed(1) + ") rotate(" + ((a * 57.3 + 90) | 0) + ")" }),
      c = mfx(grp, "path", { d: "M0 -9 L3.4 0 L0 9 L-3.4 0 Z", fill: "rgba(200,240,255,.75)", stroke: "#ffffff", "stroke-width": 0.8, opacity: 0 });
    c.style.transformOrigin = "50% 100%";
    anim(c, [{ opacity: 0, transform: "scale(.1)" }, { opacity: 1, transform: "scale(1.1)", offset: 0.4 }, { opacity: 0.95, transform: "scale(1)", offset: 0.8 }, { opacity: 0, transform: "scale(1)" }], { duration: 2000, delay: (dl || 0) + i * 80, easing: "ease-out" });
  }
  var fz = mfx(g, "circle", { cx: x, cy: y, r: r, fill: "rgba(190,235,250,.3)", stroke: "#d8f6ff", "stroke-width": 2, opacity: 0 });
  anim(fz, [{ opacity: 0, transform: "scale(.2)" }, { opacity: 0.9, transform: "scale(1)", offset: 0.4 }, { opacity: 0.7, offset: 0.8 }, { opacity: 0 }], { duration: 2000, delay: dl || 0, easing: "ease-out" });
}
function fxSnow(g, x, y, r, n, anim, dl) {
  for (var j = 0; j < n; j++) {
    var f = mfx(g, "text", { x: x + rnd(-r, r), y: y - r * 0.8, "text-anchor": "middle", style: "font-size:8px;fill:#fff", opacity: 0 }, "❄");
    anim(f, [{ transform: "translate(0,0) rotate(0)", opacity: 0 }, { opacity: 0.95, offset: 0.2 }, { transform: "translate(" + rnd(-20, 20).toFixed(0) + "px," + (r * 1.6).toFixed(0) + "px) rotate(" + rnd(-180, 180).toFixed(0) + "deg)", opacity: 0 }], { duration: rnd(1300, 2000), delay: (dl || 0) + rnd(0, 700) });
  }
}
function fxWater(g, x, y, r, anim, dl, col) {
  for (var i = 0; i < 3; i++) fxRing(g, x, y + 6, 8, r, anim, (dl || 0) + i * 260, col || "#8fd8e8", 2, 1200);
  for (var j = 0; j < 7; j++) {
    var b = mfx(g, "circle", { cx: x + rnd(-r * 0.6, r * 0.6), cy: y + 8, r: rnd(1.2, 3), fill: "none", stroke: "#cfeef6", "stroke-width": 0.9, opacity: 0 });
    anim(b, [{ opacity: 0, transform: "translateY(0)" }, { opacity: 0.9, offset: 0.2 }, { opacity: 0, transform: "translateY(-30px)" }], { duration: rnd(1000, 1700), delay: (dl || 0) + rnd(0, 700) });
  }
}
/* ---- Smoke ---- */
function fxWisps(g, x, y, n, anim, dl, spread, rise, cols) {
  for (var i = 0; i < n; i++) {
    var p = mfx(g, "circle", { cx: x + rnd(-spread, spread), cy: y + rnd(-4, 8), r: rnd(6, 12), fill: pk(cols || ["#2b2438", "#3c3150", "#6a5a8a"]), opacity: 0 });
    anim(p, [{ transform: "translate(0,0) scale(.3)", opacity: 0 }, { transform: "translate(" + rnd(-6, 6).toFixed(0) + "px," + -rnd(4, 10).toFixed(0) + "px) scale(1)", opacity: 0.8, offset: 0.35 }, { transform: "translate(" + rnd(-18, 18).toFixed(0) + "px," + -rnd(rise * 0.6, rise).toFixed(0) + "px) scale(1.8)", opacity: 0 }], { duration: rnd(1300, 1900), delay: (dl || 0) + i * 80, easing: "ease-out" });
  }
}
function fxStreaks(g, x, y, n, anim, dl, len, col) {
  for (var i = 0; i < n; i++) {
    var yy = y + rnd(-16, 16),
      l = mfx(g, "line", { x1: x - len / 2, y1: yy, x2: x + len / 2, y2: yy, stroke: col || "#cfc6e8", "stroke-width": rnd(1, 2), "stroke-linecap": "round", opacity: 0 });
    anim(l, [{ opacity: 0, transform: "translateX(-26px)" }, { opacity: 0.85, offset: 0.3 }, { opacity: 0, transform: "translateX(34px)" }], { duration: rnd(700, 1100), delay: (dl || 0) + i * 90, easing: "ease-out" });
  }
}
function fxBlade(g, x, y, ang, anim, dl, col) {
  var l = mfx(g, "line", { x1: x - Math.cos(ang) * 22, y1: y - Math.sin(ang) * 22, x2: x + Math.cos(ang) * 22, y2: y + Math.sin(ang) * 22, stroke: col || "#ffffff", "stroke-width": 3, "stroke-linecap": "round", opacity: 0 });
  anim(l, [{ opacity: 0, transform: "scaleX(.1)" }, { opacity: 1, transform: "scaleX(1)", offset: 0.25 }, { opacity: 0, transform: "scaleX(1.1)" }], { duration: 420, delay: dl || 0, easing: "ease-out" });
  var s = mfx(g, "line", { x1: x - Math.cos(ang) * 16, y1: y - Math.sin(ang) * 16 + 4, x2: x + Math.cos(ang) * 16, y2: y + Math.sin(ang) * 16 + 4, stroke: "#c4283a", "stroke-width": 2, "stroke-linecap": "round", opacity: 0 });
  anim(s, [{ opacity: 0 }, { opacity: 0.9, offset: 0.4 }, { opacity: 0 }], { duration: 900, delay: (dl || 0) + 120 });
}
function fxEyes(g, x, y, n, anim, dl, col) {
  for (var i = 0; i < n; i++) {
    var ex = x + rnd(-22, 22),
      ey = y + rnd(-14, 12),
      e = mfx(g, "g", { opacity: 0 });
    mfx(e, "ellipse", { cx: ex - 4, cy: ey, rx: 3, ry: 1.8, fill: col || "#ffe08a" });
    mfx(e, "ellipse", { cx: ex + 4, cy: ey, rx: 3, ry: 1.8, fill: col || "#ffe08a" });
    anim(e, [{ opacity: 0 }, { opacity: 1, offset: 0.2 }, { opacity: 0.1, offset: 0.32 }, { opacity: 1, offset: 0.45 }, { opacity: 1, offset: 0.75 }, { opacity: 0 }], { duration: 1700, delay: (dl || 0) + i * 160 });
  }
}
function fxCoins(g, x, y, n, anim, dl) {
  for (var i = 0; i < n; i++) {
    var a = rnd(-2.6, -0.5),
      v = rnd(20, 44),
      cg = mfx(g, "g", {});
    mfx(cg, "circle", { cx: x, cy: y, r: 4.2, fill: "#f1c40f", stroke: "#9a7d0a", "stroke-width": 1.2 });
    mfx(cg, "text", { x: x, y: y + 2.6, "text-anchor": "middle", style: "font-size:6px;font-weight:800;fill:#7d6608" }, "$");
    anim(cg, [{ transform: "translate(0,0)", opacity: 0 }, { opacity: 1, offset: 0.15 }, { transform: "translate(" + (Math.cos(a) * v).toFixed(0) + "px," + (Math.sin(a) * v).toFixed(0) + "px)", opacity: 0 }], { duration: 1500, delay: (dl || 0) + i * 90, easing: "ease-out" });
  }
}
function fxGhost(g, x, y, anim, dl, col) {
  var h = mfx(g, "path", { d: "M-8 8 L-8 -2 Q-8 -12 0 -12 Q8 -12 8 -2 L8 8 L4 5 L0 8 L-4 5 Z", fill: col || "rgba(220,210,245,.8)", opacity: 0, transform: "translate(" + x + " " + y + ")" });
  anim(h, [{ opacity: 0, transform: "translate(" + x + "px," + (y + 10) + "px) scale(.4)" }, { opacity: 0.9, transform: "translate(" + x + "px," + (y - 4) + "px) scale(1.3)", offset: 0.4 }, { opacity: 0, transform: "translate(" + x + "px," + (y - 22) + "px) scale(1.6)" }], { duration: 1500, delay: dl || 0, easing: "ease-out" });
}
/* ---- per-card dispatch ---- */
function fxOther(fx, si) {
  var n = fx && fx.at && fx.at[si === 0 ? 1 : 0];
  return cells[n] ? cells[n].p : null;
}
/* ---- region helpers, burnt houses, teleport, fireball launch ---- */
function fxRegLand(n) {
  var r = cells[n] ? cells[n].reg : -1;
  return (regs[r] ? regs[r].cells : [n]).filter(function (q) {
    return cells[q] && !cells[q].sea && !cells[q].dungeon;
  });
}
/* a small burnt ruin: broken walls with a doorway, a charred beam and rubble; mk(tag, attrs, parent) draws it (el for lasting marks, mfx inside a play effect) */
function fxBurntShape(mk, g, x, y, s) {
  var h = mk("g", { transform: "translate(" + x.toFixed(1) + " " + y.toFixed(1) + ") scale(" + s + ")" }, g);
  mk("ellipse", { cx: 0, cy: 1, rx: 11, ry: 2.6, fill: "#1c1612", opacity: 0.55 }, h);
  mk("path", { d: "M-8 0V-9L-6 -11.5L-4 -8L-2 -12.5L0 -7V0Z", fill: "#4a4038", stroke: "#1c1612", "stroke-width": 0.8 }, h);
  mk("path", { d: "M3 0V-6L5 -9L8 -5V0Z", fill: "#3e342e", stroke: "#1c1612", "stroke-width": 0.8 }, h);
  mk("rect", { x: 0.4, y: -3, width: 2.2, height: 3, fill: "#ff7a1a", opacity: 0.8 }, h);
  mk("path", { d: "M-7 -10L4 -2.5", fill: "none", stroke: "#1c1612", "stroke-width": 1.7, "stroke-linecap": "round" }, h);
  mk("path", { d: "M-10.5 1L-9 -1.5L-6.5 0.6ZM5 1.2L6.8 -0.8L9.5 1.2ZM-3 1.6L-1.4 0L0.6 1.6Z", fill: "#5a5048", stroke: "#1c1612", "stroke-width": 0.5 }, h);
  mk("path", { d: "M-1.5 -13q-2.5 -4 1 -7", fill: "none", stroke: "#8a847c", "stroke-width": 1.2, "stroke-linecap": "round", opacity: 0.7 }, h);
  return h;
}
function fxMk(tag, attrs, parent) {
  return mfx(parent, tag, attrs);
}
/* one ruin per space at a random (but fixed for that space) spot inside it, away from the middle where the units stand */
function fxHouseAt(n) {
  var h = Math.sin(n * 12.9898 + 78.233) * 43758.5453,
    h2 = Math.sin(n * 39.346 + 11.135) * 24634.6345,
    a = (h - Math.floor(h)) * 6.2832,
    f = h2 - Math.floor(h2),
    c = cells[n],
    rad = Math.min(30, Math.max(14, Math.sqrt((c && c.area) || 1200) * 0.45)),
    d = rad * (0.4 + 0.5 * f);
  return [Math.cos(a) * d, Math.sin(a) * d * 0.8];
}
/* every teleporting group: a swirl of light where the units vanish, a streak across, a burst where they appear */
function fxTeleport(a, b, o) {
  if (reduceMo() || !cells[a] || !cells[b] || fogged(a) || fogged(b)) return;
  var L = polLayer();
  if (!L) return;
  var g = mfx(L, "g", { "pointer-events": "none" }),
    col = (F[o] && F[o].c) || "#cfc6e8",
    an = function (e, kf, op) {
      op.fill = "both";
      if (e.animate) e.animate(kf, op);
    };
  try {
    var T = pfxTop();
    if (T && g.parentNode !== T) T.appendChild(g);
  } catch (e) {}
  setTimeout(function () {
    g.remove();
  }, 2600);
  var A = cells[a].p,
    B = cells[b].p;
  [0, 1, 2].forEach(function (i) {
    var r = mfx(g, "circle", { cx: A[0], cy: A[1], r: 30 - i * 7, fill: "none", stroke: i % 2 ? "#ffffff" : col, "stroke-width": 2.2, "stroke-dasharray": "6 7", opacity: 0 });
    r.style.transformBox = "view-box";
    r.style.transformOrigin = A[0] + "px " + A[1] + "px";
    an(r, [{ opacity: 0.9, transform: "scale(1.25) rotate(0deg)" }, { opacity: 0, transform: "scale(.1) rotate(" + (200 + i * 80) + "deg)" }], { duration: 650, delay: i * 70, easing: "ease-in" });
  });
  fxFlash(g, A[0], A[1], 22, an, 450, "#ffffff", 300);
  for (var i = 0; i < 10; i++) {
    var ang = rnd(0, 6.283),
      d = rnd(24, 40),
      sp = mfx(g, "circle", { cx: A[0] + Math.cos(ang) * d, cy: A[1] + Math.sin(ang) * d, r: rnd(1.2, 2.4), fill: pk(["#ffffff", col]), opacity: 0 });
    an(sp, [{ opacity: 0, transform: "translate(0,0)" }, { opacity: 1, offset: 0.3 }, { opacity: 0, transform: "translate(" + (-Math.cos(ang) * d).toFixed(0) + "px," + (-Math.sin(ang) * d).toFixed(0) + "px)" }], { duration: 600, delay: rnd(0, 150) });
  }
  var ln = mfx(g, "line", { x1: A[0], y1: A[1], x2: B[0], y2: B[1], stroke: col, "stroke-width": 3, "stroke-linecap": "round", "stroke-dasharray": "5 9", opacity: 0 });
  an(ln, [{ opacity: 0 }, { opacity: 0.8, offset: 0.4 }, { opacity: 0 }], { duration: 520, delay: 380 });
  fxRing(g, B[0], B[1], 8, 50, an, 560, col, 3, 800);
  fxRing(g, B[0], B[1], 5, 34, an, 640, "#ffffff", 2, 700);
  fxFlash(g, B[0], B[1], 24, an, 560, "#ffffff", 520);
  for (var j = 0; j < 12; j++) {
    var sx = B[0] + rnd(-16, 16),
      st = mfx(g, "circle", { cx: sx, cy: B[1] + 8, r: rnd(1.2, 2.6), fill: pk(["#ffffff", col]), opacity: 0 });
    an(st, [{ opacity: 0, transform: "translate(0,0)" }, { opacity: 1, offset: 0.2 }, { opacity: 0, transform: "translate(" + rnd(-8, 8).toFixed(0) + "px," + -rnd(24, 46).toFixed(0) + "px)" }], { duration: 1000, delay: 600 + rnd(0, 200) });
  }
}
/* the casting player's capital space (where a fireball is launched from) */
function fxCapital(k) {
  var u = G && G.units.filter(function (x) {
    return x.def === "castle" && x.owner === k && !x.dead;
  })[0];
  return u && cells[u.at] ? u.at : -1;
}
var FXKIT = {
  "spark-ignite": function (g, x, y, an) {
    fxFlash(g, x, y, 20, an, 0, "#fff3b0", 400);
    fxFlames(g, x, y, 5, 1.2, an, 100, 14, 1600);
    fxEmbers(g, x, y, 12, an, 300, 14, 50);
  },
  "spark-hurl-torch": function (g, x, y, an) {
    var q = fxNearUnit(x, y);
    fxTorch(g, q[0], q[1], x, y, an, 0);
    fxFlames(g, x, y, 6, 1.1, an, 850, 14, 1500);
    fxSparks(g, x, y, 10, an, 850, 30);
  },
  "spark-wildfire": function (g, x, y, an) {
    fxFlash(g, x, y, 24, an, 0, "#ffe08a", 450);
    fxFlames(g, x, y, 4, 1.2, an, 100, 12, 1500);
    fxRing(g, x, y, 10, 56, an, 100, "#ff8a2a", 3, 1000);
    fxSparks(g, x, y, 16, an, 150, 54);
    fxEmbers(g, x, y, 10, an, 300, 16, 40);
  },
  "spark-scorched-earth": function (g, x, y, an, fx) {
    var rn = fx && fx.at && fx.at[0];
    if (cells[rn])
      fxRegLand(rn).forEach(function (q, i) {
        if (fogged(q)) return;
        var cp = cells[q].p,
          h = fxBurntShape(fxMk, g, cp[0] + fxHouseAt(q)[0], cp[1] + fxHouseAt(q)[1], 1);
        h.style.transformBox = "view-box";
        h.style.transformOrigin = cp[0] + fxHouseAt(q)[0] + "px " + (cp[1] + fxHouseAt(q)[1]) + "px";
        an(h, [{ opacity: 0, transform: h.getAttribute("transform") + " translate(0,6px) scale(.2)" }, { opacity: 1, transform: h.getAttribute("transform"), offset: 0.4 }, { opacity: 1, transform: h.getAttribute("transform") }], { duration: 3000, delay: 150 + i * 90, easing: "ease-out" });
        fxEmbers(g, cp[0], cp[1], 5, an, 250 + i * 90, 14, 28);
      });
    fxLava(g, x, y, an, 0, 26);
    fxEmbers(g, x, y, 9, an, 200, 18, 36);
    fxWisps(g, x, y, 3, an, 300, 10, 24, ["#4a443e", "#6a645c"]);
  },
  "spark-wall-of-fire": function (g, x, y, an, fx, si) {
    var o = fxOther(fx, si);
    if (o && si === 0) fxFlameLine(g, x, y, o[0], o[1], an, 0);
    fxFlames(g, x, y, 4, 1.4, an, 150, 12, 1600);
    fxEmbers(g, x, y, 8, an, 300, 14, 50);
  },
  "spark-fireball": function (g, x, y, an, fx, si) {
    var cap = fxCapital(fx && fx.k),
      from = cap >= 0 && cells[cap].p[0] !== x ? cells[cap].p : fxNearUnit(x, y),
      T = Math.min(1100, 500 + Math.hypot(x - from[0], y - from[1]) * 2.2);
    if (si !== 0) {
      fxBlast(g, x, y, 0.8, an, T + 250);
      return;
    }
    fxFlash(g, from[0], from[1], 18, an, 0, "#ffb02e", 350);
    var ball = mfx(g, "g", {});
    mfx(ball, "circle", { cx: 0, cy: 0, r: 9, fill: "#e2571f" });
    mfx(ball, "circle", { cx: 0, cy: 0, r: 5.5, fill: "#ffb02e" });
    mfx(ball, "circle", { cx: 0, cy: 0, r: 2.8, fill: "#fff3b0" });
    var mx = (from[0] + x) / 2,
      my = Math.min(from[1], y) - 40;
    an(ball, [{ opacity: 1, transform: "translate(" + from[0] + "px," + from[1] + "px) scale(.7)" }, { opacity: 1, transform: "translate(" + mx.toFixed(0) + "px," + my.toFixed(0) + "px) scale(1)", offset: 0.5 }, { opacity: 1, transform: "translate(" + x + "px," + y + "px) scale(1.15)", offset: 0.97 }, { opacity: 0, transform: "translate(" + x + "px," + y + "px) scale(1.2)" }], { duration: T, delay: 60, easing: "ease-in" });
    for (var i = 1; i <= 9; i++) {
      var t = i / 10,
        px = (1 - t) * (1 - t) * from[0] + 2 * (1 - t) * t * mx + t * t * x,
        py = (1 - t) * (1 - t) * from[1] + 2 * (1 - t) * t * my + t * t * y,
        tr = mfx(g, "circle", { cx: px, cy: py, r: rnd(3, 5), fill: pk(["#ff7a1a", "#ffb02e", "#5a5048"]), opacity: 0 });
      an(tr, [{ opacity: 0.9, transform: "scale(1)" }, { opacity: 0, transform: "scale(.2)" }], { duration: 500, delay: 60 + T * t * 0.9 });
    }
    fxBlast(g, x, y, 1.5, an, T + 60);
  },
  "spark-firestorm": function (g, x, y, an, fx) {
    for (var i = 0; i < 9; i++) {
      var fx0 = x + rnd(-24, 24),
        r = mfx(g, "path", { d: "M0 -6C3 -2 4 1 2 3.5C1 5 -1 5 -2 3.5C-4 1 -3 -2 0 -6Z", fill: "#ff7a1a", opacity: 0 });
      anim_(an, r, [{ opacity: 1, transform: "translate(" + fx0 + "px," + (y - 50) + "px)" }, { opacity: 1, transform: "translate(" + (fx0 + 8) + "px," + (y + 8) + "px)", offset: 0.8 }, { opacity: 0, transform: "translate(" + (fx0 + 8) + "px," + (y + 8) + "px) scale(2)" }], 1000, i * 110);
    }
    var rn2 = fx && fx.at && fx.at[0];
    if (cells[rn2])
      fxRegLand(rn2).forEach(function (q, i) {
        if (fogged(q)) return;
        var cp = cells[q].p;
        fxFlames(g, cp[0], cp[1], 3, 0.8, an, 250 + i * 90, 12, 1700);
        fxEmbers(g, cp[0], cp[1], 4, an, 350 + i * 90, 12, 26);
      });
    fxFlames(g, x, y, 5, 1.1, an, 300, 18, 1600);
    fxSparks(g, x, y, 14, an, 500, 36);
    fxWisps(g, x, y, 3, an, 500, 14, 36, ["#4a443e", "#6a645c"]);
  },
  "spark-ember-trap": function (g, x, y, an) {
    fxFlash(g, x, y, 14, an, 0, "#ffe08a", 350);
    fxEmbers(g, x, y, 10, an, 100, 8, 30);
  },
  "spark-rising-heat": function (g, x, y, an) {
    for (var i = 0; i < 4; i++) {
      var w = mfx(g, "path", { d: "M" + (x - 16 + i * 10) + " " + (y + 10) + "q4 -8 0 -16 q-4 -8 0 -16", fill: "none", stroke: "#ffb02e", "stroke-width": 2, "stroke-linecap": "round", opacity: 0 });
      anim_(an, w, [{ opacity: 0, transform: "translateY(10px)" }, { opacity: 0.8, offset: 0.3 }, { opacity: 0, transform: "translateY(-14px)" }], 1500, i * 150);
    }
    fxFlames(g, x, y + 4, 3, 0.7, an, 200, 16, 1400);
  },
  "spark-kindle": function (g, x, y, an) {
    fxFlames(g, x, y, 3, 0.9, an, 0, 10, 1400);
    fxCoins(g, x, y - 4, 3, an, 300);
  },
  "spark-blaze-of-glory": function (g, x, y, an) {
    fxIgnite(g, x, y, an, 0);
  },
  "spark-volcanic-fumes": function (g, x, y, an) {
    fxFlash(g, x, y, 16, an, 0, "#f3e38a", 350);
    fxWisps(g, x, y, 7, an, 100, 12, 40, ["#8a8a3a", "#a9a040", "#5a5a30"]);
    fxEmbers(g, x, y, 6, an, 200, 10, 30);
  },
  "spark-smouldering-ruins": function (g, x, y, an) {
    fxWisps(g, x, y - 10, 6, an, 0, 14, 30, ["#5a554f", "#7a746c", "#3a3632"]);
    fxEmbers(g, x, y, 12, an, 100, 16, 40);
    fxFlames(g, x, y, 2, 0.7, an, 900, 8, 1200);
  },
  "spark-backflash": function (g, x, y, an) {
    fxRing(g, x, y, 8, 50, an, 0, "#ff8a2a", 4, 900);
    fxFlash(g, x, y, 22, an, 250, "#ffe08a", 450);
    fxFlames(g, x, y, 4, 1.2, an, 300, 12, 1400);
    fxSparks(g, x, y, 14, an, 300, 44);
  },
  "spark-napalm": function (g, x, y, an) {
    for (var i = 0; i < 8; i++) {
      var a = rnd(0, 6.28),
        d = rnd(10, 30),
        b = mfx(g, "circle", { cx: x, cy: y - 20, r: rnd(2.5, 4.5), fill: "#ff7a1a", opacity: 0 });
      anim_(an, b, [{ opacity: 1, transform: "translate(0,0)" }, { opacity: 1, transform: "translate(" + (Math.cos(a) * d).toFixed(0) + "px," + (Math.sin(a) * d * 0.5 + 24).toFixed(0) + "px)", offset: 0.5 }, { opacity: 0.3, transform: "translate(" + (Math.cos(a) * d).toFixed(0) + "px," + (Math.sin(a) * d * 0.5 + 24).toFixed(0) + "px) scale(2)" }], 1200, i * 50);
    }
    var pool = mfx(g, "ellipse", { cx: x, cy: y + 6, rx: 28, ry: 14, fill: "#c83a08", opacity: 0 });
    anim_(an, pool, [{ opacity: 0, transform: "scale(.2)" }, { opacity: 0.8, transform: "scale(1)", offset: 0.4 }, { opacity: 0 }], 2200, 500);
    fxFlames(g, x, y, 6, 1.2, an, 600, 20, 1600);
    fxBlast(g, x - 12, y, 0.8, an, 900);
    fxBlast(g, x + 12, y, 0.8, an, 1150);
  },
  /* Sleet */
  "sleet-abyssal-aid": function (g, x, y, an) {
    fxWater(g, x, y, 40, an, 0, "#8fd8e8");
    fxRunes(g, x, y, 26, an, 100);
    fxTentacle(g, x + 24, y + 6, -0.6, 30, an, 600);
  },
  "sleet-deep-ones-landing": function (g, x, y, an, fx, si) {
    fxRunes(g, x, y, 24, an, si * 40);
    fxWater(g, x, y + 8, 30, an, 150, "#8fd8e8");
    fxTentacle(g, x - 18, y + 12, -0.9, 26, an, 300);
    var t = mfx(g, "text", { x: x, y: y + 4, "text-anchor": "middle", style: "font-size:13px" }, "🗡️");
    anim_(an, t, [{ opacity: 0, transform: "translateY(14px) scale(.4)" }, { opacity: 1, transform: "translateY(0) scale(1)", offset: 0.6 }, { opacity: 0.9, transform: "translateY(0) scale(1)" }], 1500, 500);
  },
  "sleet-rime-of-r-lyeh": function (g, x, y, an) {
    fxRunes(g, x, y, 28, an, 0);
    fxFrost(g, x, y, 30, an, 300);
    fxSnow(g, x, y, 24, 6, an, 400);
  },
  "sleet-ice-wall": function (g, x, y, an, fx, si) {
    var o = fxOther(fx, si);
    fxRunes(g, x, y, 22, an, 0);
    if (o && si === 0) {
      for (var i = 0; i < 6; i++) {
        var t = (i + 0.5) / 6;
        fxFrost(g, x + (o[0] - x) * t, y + (o[1] - y) * t, 9, an, 250 + i * 90);
      }
    }
    fxShards(g, x, y, 8, an, 400, 26);
  },
  "sleet-tsunami": function (g, x, y, an) {
    var w = mfx(g, "path", { d: "M" + (x - 34) + " " + (y + 14) + "Q" + (x - 16) + " " + (y - 24) + " " + x + " " + (y - 6) + "Q" + (x + 16) + " " + (y - 30) + " " + (x + 34) + " " + (y + 14) + "Z", fill: "#1f5a52", stroke: "#8ff0d0", "stroke-width": 2, opacity: 0 });
    anim_(an, w, [{ opacity: 0, transform: "translateY(30px) scale(.5)" }, { opacity: 0.95, transform: "translateY(0) scale(1.1)", offset: 0.5 }, { opacity: 0, transform: "translateY(-8px) scale(1.4)" }], 1700, 0);
    fxTentacles(g, x, y, 3, 34, an, 400, "#2a6a52");
    fxWater(g, x, y, 46, an, 700);
  },
  "sleet-tentacle-snare": function (g, x, y, an) {
    fxTentacles(g, x, y, 4, 30, an, 0, "#2a6a52");
    fxRunes(g, x, y, 22, an, 200);
    fxWater(g, x, y, 30, an, 400);
  },
  "sleet-frozen-gaze": function (g, x, y, an) {
    fxEye(g, x, y - 20, 1.5, an, 0);
    fxFrost(g, x, y + 4, 24, an, 600);
    fxShards(g, x, y + 10, 8, an, 900, 24);
  },
  "sleet-whispering-blizzard": function (g, x, y, an) {
    fxSnow(g, x, y, 34, 16, an, 0);
    fxStreaks(g, x, y, 6, an, 100, 50, "#e8fbff");
    fxRunes(g, x, y, 24, an, 500, "#bfe6f0");
  },
  "sleet-snowglobe": function (g, x, y, an) {
    fxRunes(g, x, y, 28, an, 0);
    var d = mfx(g, "circle", { cx: x, cy: y, r: 32, fill: "rgba(200,240,255,.28)", stroke: "#e8fbff", "stroke-width": 3, opacity: 0 });
    anim_(an, d, [{ opacity: 0, transform: "scale(.2)" }, { opacity: 1, transform: "scale(1.1)", offset: 0.4 }, { opacity: 0.9, transform: "scale(1)", offset: 0.75 }, { opacity: 0 }], 2000, 400);
    fxSnow(g, x, y, 22, 8, an, 800);
    fxRing(g, x, y, 12, 60, an, 400, "#e8fbff", 3, 900);
  },
  "sleet-iceberg": function (g, x, y, an) {
    var b = mfx(g, "path", { d: "M" + (x - 18) + " " + (y + 12) + "L" + (x - 8) + " " + (y - 16) + "L" + (x + 2) + " " + (y - 4) + "L" + (x + 10) + " " + (y - 22) + "L" + (x + 20) + " " + (y + 12) + "Z", fill: "#cfeef8", stroke: "#ffffff", "stroke-width": 1.4, opacity: 0 });
    b.style.transformOrigin = "50% 100%";
    anim_(an, b, [{ opacity: 0, transform: "translateY(24px) scaleY(.2)" }, { opacity: 1, transform: "translateY(0) scaleY(1)", offset: 0.4 }, { opacity: 1, offset: 0.75 }, { opacity: 0 }], 2000, 100);
    fxWater(g, x, y, 34, an, 0);
    fxRunes(g, x, y, 24, an, 300);
    fxEye(g, x + 2, y - 4, 0.6, an, 800);
  },
  "sleet-shatter": function (g, x, y, an) {
    fxFlash(g, x, y, 28, an, 0, "#e8fbff", 450);
    fxShards(g, x, y, 22, an, 50, 54);
    fxRunes(g, x, y, 22, an, 0);
    fxRing(g, x, y, 10, 52, an, 100, "#bfe6f0", 3, 900);
  },
  "sleet-defrost": function (g, x, y, an) {
    fxFrost(g, x, y, 24, an, 0);
    fxWater(g, x, y, 34, an, 500, "#8fd8e8");
    for (var i = 0; i < 6; i++) {
      var d = mfx(g, "circle", { cx: x + rnd(-18, 18), cy: y - 6, r: 1.8, fill: "#9fe0f2", opacity: 0 });
      anim_(an, d, [{ opacity: 0.9, transform: "translateY(0)" }, { opacity: 0, transform: "translateY(22px)" }], 1000, 300 + i * 120);
    }
  },
  "sleet-gift-of-the-deep": function (g, x, y, an) {
    fxRunes(g, x, y, 22, an, 0);
    fxWater(g, x, y, 30, an, 100);
    fxCoins(g, x, y + 6, 4, an, 400);
  },
  "sleet-trawl": function (g, x, y, an) {
    fxRunes(g, x, y, 26, an, 0, "#8ff0d0");
    fxTentacle(g, x, y + 14, -1.57, 34, an, 300);
    var c = mfx(g, "rect", { x: x - 6, y: y - 24, width: 12, height: 17, rx: 2, fill: "#d8f6ff", stroke: "#2a6a82", "stroke-width": 1.2, opacity: 0 });
    anim_(an, c, [{ opacity: 0, transform: "translateY(24px)" }, { opacity: 1, transform: "translateY(0)", offset: 0.5 }, { opacity: 0, transform: "translateY(-14px)" }], 1800, 600);
  },
  "sleet-spreading-madness": function (g, x, y, an) {
    sthEyes(g, x, y, 5, an, 0, "#c88cff");
    fxRunes(g, x, y, 26, an, 150, "#c88cff");
    fxFlash(g, x, y, 30, an, 600, "#8a5ab0", 700);
    fxTentacle(g, x - 14, y + 12, -2.2, 24, an, 400, "#4a2a6a");
    fxTentacle(g, x + 14, y + 12, -0.9, 24, an, 520, "#4a2a6a");
  },
  /* Smoke */
  "smoke-shroud-of-night": function (g, x, y, an) {
    fxWisps(g, x, y, 10, an, 0, 22, 30);
    fxStreaks(g, x, y, 4, an, 50, 50, "#6a5a8a");
  },
  "smoke-smoke-bomb": function (g, x, y, an) {
    var c = mfx(g, "rect", { x: x - 4, y: y - 8, width: 8, height: 12, rx: 2, fill: "#444", opacity: 0 });
    anim_(an, c, [{ opacity: 1, transform: "translateY(-40px)" }, { opacity: 1, transform: "translateY(0)", offset: 0.6 }, { opacity: 0 }], 700, 0);
    fxFlash(g, x, y, 24, an, 600, "#ffffff", 400);
    fxRing(g, x, y, 8, 44, an, 600, "#9a8ac0", 3, 900);
    fxWisps(g, x, y, 10, an, 650, 16, 36);
  },
  "smoke-creeping-shadow": function (g, x, y, an) {
    for (var i = 0; i < 5; i++) {
      var a = rnd(0, 6.28),
        t = mfx(g, "path", { d: "M" + x + " " + y + "q" + (Math.cos(a) * 14) + " " + (Math.sin(a) * 14) + " " + (Math.cos(a + 0.8) * 30) + " " + (Math.sin(a + 0.8) * 30), fill: "none", stroke: "#2b2438", "stroke-width": 4, "stroke-linecap": "round", pathLength: 1, "stroke-dasharray": 1, "stroke-dashoffset": 1, opacity: 0 });
      anim_(an, t, [{ opacity: 1, strokeDashoffset: 1 }, { opacity: 1, strokeDashoffset: 0, offset: 0.5 }, { opacity: 0, strokeDashoffset: 0 }], 1600, i * 100);
    }
    fxWisps(g, x, y, 6, an, 300, 12, 26);
  },
  "smoke-smoke-trail": function (g, x, y, an) {
    for (var i = 0; i < 6; i++) fxWisps(g, x - 30 + i * 10, y + 6 - Math.sin(i) * 8, 1, an, i * 90, 4, 20);
    fxWisps(g, x, y, 5, an, 500, 14, 30);
  },
  "smoke-choking-smoke": function (g, x, y, an) {
    fxWisps(g, x, y, 10, an, 0, 18, 34, ["#4a5a3a", "#6a7a4a", "#2b2438"]);
    for (var i = 0; i < 3; i++) {
      var t = mfx(g, "text", { x: x + rnd(-14, 14), y: y - 10, "text-anchor": "middle", style: "font:700 9px system-ui;fill:#cfe0a8", opacity: 0 }, "*cough*");
      anim_(an, t, [{ opacity: 0, transform: "translateY(0)" }, { opacity: 1, offset: 0.3 }, { opacity: 0, transform: "translateY(-18px)" }], 1400, 500 + i * 250);
    }
  },
  "smoke-shadow-walk": function (g, x, y, an) {
    fxStreaks(g, x, y, 5, an, 0, 56);
    for (var i = 0; i < 3; i++) {
      var f = mfx(g, "ellipse", { cx: x - 20 + i * 20, cy: y + 12, rx: 3, ry: 5, fill: "#6a5a8a", opacity: 0 });
      anim_(an, f, [{ opacity: 0 }, { opacity: 0.8, offset: 0.3 }, { opacity: 0 }], 1400, 150 + i * 280);
    }
    fxWisps(g, x, y, 4, an, 200, 16, 22);
  },
  "smoke-night-wind": function (g, x, y, an) {
    fxStreaks(g, x, y, 9, an, 0, 64, "#e8e0ff");
    fxEmbers(g, x, y, 8, an, 100, 22, 30);
  },
  "smoke-vanish": function (g, x, y, an) {
    fxWisps(g, x, y, 9, an, 0, 14, 40);
    var o = mfx(g, "ellipse", { cx: x, cy: y, rx: 12, ry: 15, fill: "none", stroke: "#cfc6e8", "stroke-width": 1.5, "stroke-dasharray": "3 3", opacity: 0 });
    anim_(an, o, [{ opacity: 0.9 }, { opacity: 0.5, offset: 0.5 }, { opacity: 0 }], 1800, 100);
  },
  "smoke-shadow-step": function (g, x, y, an) {
    fxWisps(g, x, y, 6, an, 0, 12, 30);
    fxFlash(g, x, y, 20, an, 100, "#9a8ac0", 400);
    fxRing(g, x, y, 6, 36, an, 150, "#cfc6e8", 2, 800);
  },
  "smoke-shadow-leap": function (g, x, y, an) {
    fxWisps(g, x, y, 8, an, 0, 14, 36);
    fxStreaks(g, x, y, 5, an, 100, 54, "#cfc6e8");
    fxGhost(g, x, y, an, 700);
  },
  "smoke-backstab": function (g, x, y, an) {
    fxWisps(g, x, y, 5, an, 0, 12, 26);
    fxBlade(g, x, y, -0.6, an, 350);
    fxFlash(g, x, y, 14, an, 380, "#ffffff", 300);
  },
  "smoke-assassinate": function (g, x, y, an) {
    for (var i = 0; i < 4; i++) fxBlade(g, x + rnd(-8, 8), y + rnd(-6, 6), -1 + i * 0.7, an, 100 + i * 190);
    fxEye(g, x, y - 22, 0.9, an, 0, "#ff5a6a");
    fxWisps(g, x, y, 4, an, 0, 14, 24);
  },
  "smoke-cloak-of-shadows": function (g, x, y, an) {
    var h = mfx(g, "path", { d: "M-10 14 Q-12 -4 0 -14 Q12 -4 10 14 Z", fill: "#2b2438", stroke: "#9a5ac8", "stroke-width": 1.6, opacity: 0, transform: "translate(" + x + " " + y + ")" });
    anim_(an, h, [{ opacity: 0, transform: "translate(" + x + "px," + (y + 8) + "px) scale(.4)" }, { opacity: 1, transform: "translate(" + x + "px," + y + "px) scale(1.3)", offset: 0.4 }, { opacity: 0 }], 1800, 0);
    fxRing(g, x, y, 8, 34, an, 200, "#9a5ac8", 3, 900);
    fxWisps(g, x, y, 5, an, 100, 12, 22);
  },
  "smoke-watching-eyes": function (g, x, y, an) {
    fxWisps(g, x, y, 4, an, 0, 14, 20);
    fxEyes(g, x, y, 3, an, 150);
  },
  "smoke-jumpscare": function (g, x, y, an) {
    fxEyes(g, x, y, 4, an, 0, "#ff5a6a");
    fxFlash(g, x, y, 24, an, 450, "#ffffff", 300);
    fxGhost(g, x - 10, y, an, 500);
    fxGhost(g, x + 10, y + 4, an, 650);
    fxWisps(g, x, y, 5, an, 400, 14, 28);
  },
  "smoke-thieves-cut": function (g, x, y, an) {
    fxWisps(g, x, y, 4, an, 0, 12, 20);
    fxCoins(g, x, y, 5, an, 150);
  },
  "smoke-twin-shadows": function (g, x, y, an) {
    fxWisps(g, x, y, 5, an, 0, 12, 24);
    var c = mfx(g, "rect", { x: x - 6, y: y - 20, width: 12, height: 17, rx: 2, fill: "#d8d0f0", stroke: "#4a3a6a", "stroke-width": 1.2, opacity: 0 }),
      s = mfx(g, "rect", { x: x - 6, y: y - 20, width: 12, height: 17, rx: 2, fill: "#2b2438", opacity: 0 });
    anim_(an, c, [{ opacity: 0, transform: "translateY(10px)" }, { opacity: 1, offset: 0.3 }, { opacity: 0, transform: "translateY(-12px)" }], 1700, 150);
    anim_(an, s, [{ opacity: 0, transform: "translate(0,0)" }, { opacity: 0.8, transform: "translate(10px,-2px)", offset: 0.55 }, { opacity: 0, transform: "translate(16px,-10px)" }], 1700, 600);
  },
};
function anim_(an, e, kf, dur, dl) {
  an(e, kf, { duration: dur, delay: dl || 0, easing: "ease-out" });
}
/* the player's own unit nearest to a space (where a thrown torch starts); falls back to the space itself, offset */
function fxNearUnit(x, y) {
  var best = null,
    bd = 1e9;
  try {
    cells.forEach(function (c) {
      var k = acting;
      if (c && c.units && c.units.length && c.units.some && c.units.some(function (u) { return u.o === k; })) {
        var d = Math.hypot(c.p[0] - x, c.p[1] - y);
        if (d > 1 && d < bd) {
          bd = d;
          best = c.p;
        }
      }
    });
  } catch (e) {}
  return best || [x - 50, y - 36];
}
/* called by mapFx for every picked space; true = this card has its own effect */
function fxCardBurst(g, x, y, anim, cid, fx, si) {
  var f = FXKIT[cid];
  if (!f) return false;
  try {
    var T = pfxTop();
    if (T && g.parentNode !== T) T.appendChild(g);
  } catch (e) {}
  /* the tier scales the whole picture around the space and adds its own extras (942) */
  var t = FXT ? FXT.t : 2,
    S = FXNOSC[cid] ? 1 : [0.72, 1, 1.4][t - 1] || 1,
    h = g;
  if (S !== 1) h = mfx(g, "g", { transform: "translate(" + x + " " + y + ") scale(" + S + ") translate(" + -x + " " + -y + ")" });
  f(h, x, y, anim, fx, si);
  if (FXT) fxTierExtras(g, x, y, anim, t, cid, fx, si);
  return true;
}
/* ---- smoke fill: created smoke grows from the centre, spread smoke from the edge facing the closest older smoke ---- */
var smkFillN = {},
  smkSeen = null,
  smkSeenG = null,
  smkFillId = 0,
  fxGameN = 0,
  fxGameT = 0,
  fxGameG = null,
  fxGameR = false;
/* a guest gets a new game object with every update from the host, so the object changing is not a new game:
   it is one only when the turn or the id counter goes backwards (or there was no game before) */
function fxNewGame() {
  if (!G) return false;
  if (G === fxGameG) return fxGameR;
  var fresh = !fxGameN || G.nid < fxGameN || G.turn < fxGameT;
  fxGameN = G.nid || 1;
  fxGameT = G.turn || 0;
  fxGameG = G;
  fxGameR = fresh;
  return fresh;
}
function fxSmokeFill(n, src, dur) {
  if (reduceMo() || !cells[n]) return 0;
  var L = polLayer();
  if (!L) return 0;
  var c = cells[n],
    f0 = c.g && c.g.firstChild,
    d = f0 && f0.getAttribute && f0.getAttribute("d"),
    bb = null;
  try {
    bb = f0 && f0.getBBox && f0.getBBox();
  } catch (e) {}
  var R = bb && bb.width ? Math.hypot(bb.width, bb.height) * 0.6 : 56,
    ox = c.p[0],
    oy = c.p[1];
  if (src) {
    var dx = src[0] - ox,
      dy = src[1] - oy,
      dl = Math.hypot(dx, dy) || 1,
      er = bb && bb.width ? Math.min(bb.width, bb.height) * 0.45 : 30;
    ox += (dx / dl) * er;
    oy += (dy / dl) * er;
  }
  dur = dur || 1500;
  var g = mfx(L, "g", { "pointer-events": "none" });
  try {
    var T = pfxTop();
    if (T && g.parentNode !== T) T.appendChild(g);
  } catch (e) {}
  var clipId = "smkfc" + ++smkFillId;
  if (d) {
    var cp = el("clipPath", { id: clipId }, g);
    el("path", { d: d }, cp);
    g.setAttribute("clip-path", "url(#" + clipId + ")");
  }
  var cl = mfx(g, "g", {});
  [[1, "#2b2438", 0.9], [0.8, "#3c3150", 0.8], [0.6, "#6a5a8a", 0.6]].forEach(function (q, i) {
    var e = mfx(cl, "circle", { cx: ox, cy: oy, r: R * q[0], fill: q[1], opacity: 0 });
    e.style.transformBox = "view-box";
    e.style.transformOrigin = ox + "px " + oy + "px";
    e.animate([{ opacity: q[2], transform: "scale(.05)" }, { opacity: q[2], transform: "scale(1)", offset: 0.75 }, { opacity: 0, transform: "scale(1)" }], { duration: dur + 300, delay: i * 90, easing: "ease-out", fill: "both" });
  });
  for (var i = 0; i < 8; i++) {
    var p = mfx(cl, "circle", { cx: ox, cy: oy, r: rnd(6, 11), fill: pk(["#3c3150", "#6a5a8a", "#2b2438"]), opacity: 0 }),
      a = rnd(0, 6.28),
      dd = R * rnd(0.3, 0.9);
    p.animate([{ opacity: 0.8, transform: "translate(0,0) scale(.4)" }, { opacity: 0.8, transform: "translate(" + (Math.cos(a) * dd).toFixed(0) + "px," + (Math.sin(a) * dd).toFixed(0) + "px) scale(1.4)", offset: 0.7 }, { opacity: 0, transform: "translate(" + (Math.cos(a) * dd).toFixed(0) + "px," + (Math.sin(a) * dd).toFixed(0) + "px) scale(1.6)" }], { duration: dur + 300, delay: i * 50, easing: "ease-out", fill: "both" });
  }
  setTimeout(function () {
    g.remove();
  }, dur + 700);
  return dur;
}
(function () {
  var d0 = drawTrapIcons;
  drawTrapIcons = function () {
    try {
      var s = G && G.fx && G.fx.smoke;
      if (G !== smkSeenG) {
        smkSeenG = G;
        if (fxNewGame()) {
          smkSeen = null;
          smkFillN = {};
        }
      }
      if (s) {
        var now = {},
          fresh = [];
        for (var n in s) {
          now[n] = true;
          if (smkSeen && !smkSeen[n]) fresh.push(+n);
        }
        if (fresh.length && !reduceMo()) {
          var olds = Object.keys(smkSeen)
            .map(Number)
            .filter(function (q) {
              return s[q] && fresh.indexOf(q) < 0 && cells[q];
            });
          fresh.forEach(function (q) {
            if (smkHid(q)) return;
            var src = null,
              bd = 1e9;
            olds.forEach(function (o) {
              var dd = Math.hypot(cells[o].p[0] - cells[q].p[0], cells[o].p[1] - cells[q].p[1]);
              if (dd < bd) {
                bd = dd;
                src = cells[o].p;
              }
            });
            var t = fxSmokeFill(q, src, 1500);
            if (t) smkFillN[q] = Date.now() + t + 700;
          });
          setTimeout(function () {
            try {
              render();
            } catch (e) {}
          }, 2300);
        }
        smkSeen = now;
      } else smkSeen = {};
    } catch (e) {}
    d0.apply(this, arguments);
  };
})();
/* ---- Blaze of Glory: explosion queue, flame trail and flame marks, all derived from game state so every player sees them ---- */
var bzSeen = -1,
  bzPos = {},
  bzSeenG = null;
function bzPlay(n) {
  if (reduceMo() || !cells[n] || fogged(n)) return;
  var L = polLayer();
  if (!L) return;
  var g = mfx(L, "g", { "pointer-events": "none" });
  try {
    var T = pfxTop();
    if (T && g.parentNode !== T) T.appendChild(g);
  } catch (e) {}
  setTimeout(function () {
    g.remove();
  }, 8500);
  fxMega(g, cells[n].p[0], cells[n].p[1], function (e, kf, o) {
    o.fill = "both";
    if (e.animate) e.animate(kf, o);
  }, 0);
}
function bzTrail(a, b) {
  if (reduceMo() || !cells[a] || !cells[b] || (fogged(a) && fogged(b))) return;
  var L = polLayer();
  if (!L) return;
  var g = mfx(L, "g", { "pointer-events": "none" });
  try {
    var T = pfxTop();
    if (T && g.parentNode !== T) T.appendChild(g);
  } catch (e) {}
  setTimeout(function () {
    g.remove();
  }, 2600);
  var an = function (e, kf, o) {
    o.fill = "both";
    if (e.animate) e.animate(kf, o);
  };
  var x1 = cells[a].p[0],
    y1 = cells[a].p[1],
    x2 = cells[b].p[0],
    y2 = cells[b].p[1];
  fxFlameLine(g, x1, y1, x2, y2, an, 0);
  for (var i = 0; i < 6; i++) {
    var t = (i + 0.5) / 6;
    fxWisps(g, x1 + (x2 - x1) * t, y1 + (y2 - y1) * t, 1, an, i * 90, 5, 26, ["#4a443e", "#6a645c", "#ff7a1a"]);
  }
  fxSparks(g, x2, y2, 10, an, 300, 26);
}
(function () {
  var d0 = drawTrapIcons;
  drawTrapIcons = function () {
    try {
      if (G !== bzSeenG) {
        bzSeenG = G;
        if (fxNewGame()) {
          bzSeen = -1;
          bzPos = {};
        }
      }
      var q = G && G.fx && G.fx.bzq;
      if (q && q.length) {
        var first = bzSeen < 0;
        q.forEach(function (e) {
          if (e.id > bzSeen) {
            if (!first) bzPlay(e.at);
            bzSeen = Math.max(bzSeen, e.id);
          }
        });
      } else if (bzSeen < 0) bzSeen = 0;
      var now = {};
      (G ? G.units : []).forEach(function (u) {
        if (u.dead || !hasSt(u,"Primed")) return;
        now[u.id] = u.at;
        if (bzPos[u.id] !== undefined && bzPos[u.id] !== u.at) bzTrail(bzPos[u.id], u.at);
      });
      bzPos = now;
    } catch (e) {}
    d0.apply(this, arguments);
    try {
      if (!tokG || !G) return;
      var done = {};
      G.units.forEach(function (u) {
        if (u.dead || !hasSt(u,"Primed") || done[u.at] || !cells[u.at] || fogged(u.at)) return;
        done[u.at] = 1;
        var c = cells[u.at],
          g = el("g", { class: "bz-mark", "pointer-events": "none" }, tokG);
        if (reduceMo()) return;
        var o = spFlameSvg(g, c.p[0] - 6, c.p[1] + 4, 0.9);
        o.style.animationDelay = "-.2s";
        o.nextSibling.style.animationDelay = "-.2s";
        var o2 = spFlameSvg(g, c.p[0] + 7, c.p[1] + 6, 0.75);
        o2.style.animationDelay = "-.4s";
        o2.nextSibling.style.animationDelay = "-.4s";
        for (var i = 0; i < 4; i++) {
          var e = el("circle", { cx: c.p[0] + (i - 1.5) * 6, cy: c.p[1] - 4, r: 1.6, fill: "#ffb02e", class: "sp-em" }, g);
          e.style.animationDelay = i * 0.5 + "s";
        }
      });
    } catch (e) {}
  };
})();
/* Codex previews play the same effect on top of their picture, on the middle space */
(function () {
  if (typeof PREVS === "undefined") return;
  Object.keys(FXKIT).forEach(function (id) {
    var P = PREVS[id];
    if (!P || !P.run) return;
    var r0 = P.run;
    P.run = function (S) {
      var T = r0.apply(this, arguments);
      try {
        var g = el("g", { "pointer-events": "none" }, S.fx);
        S.tmp.push(g);
        FXKIT[id](g, PV_C.B[0], PV_C.B[1], function (e, kf, o) {
          o.fill = "both";
          if (e.animate) e.animate(kf, o);
        }, { at: [], cid: id }, 0);
        if (id === "spark-blaze-of-glory") {
          fxMega(g, PV_C.B[0], PV_C.B[1], function (e, kf, o) {
            o.fill = "both";
            if (e.animate) e.animate(kf, o);
          }, 1900);
          return Math.max(T || 0, 7900);
        }
      } catch (e) {}
      return T;
    };
  });
})();
window.RealmFx = { swapG: function (g) { G = g; }, bzPlay: bzPlay, bzTrail: bzTrail, FXKIT: FXKIT, fxCardBurst: fxCardBurst, fxMega: fxMega, fxBlast: fxBlast, fxTeleport: fxTeleport, fxRegLand: fxRegLand, fxSmokeFill: fxSmokeFill, drawTrapIcons: function () { return drawTrapIcons.apply(this, arguments); } };

/* lasting marks while the card's effect lasts: small flames (Firestorm) and burnt houses (Scorched Earth) on every land space of the region */
(function () {
  var d0 = drawTrapIcons;
  drawTrapIcons = function () {
    d0.apply(this, arguments);
    try {
      if (!tokG || !G || !G.fx || mtOn()) return;
      (G.fx.fstorm || []).forEach(function (e) {
        if (G.turn > e.u) return;
        (regs[e.r] ? regs[e.r].cells : []).forEach(function (n) {
          var c = cells[n];
          if (!c || c.sea || c.dungeon || fogged(n)) return;
          var g = el("g", { class: "sp-fstorm" }, tokG),
            o = fxHouseAt(n + 500);
          tokG.insertBefore(g, tokG.firstChild);
          spFlameSvg(g, c.p[0] + o[0], c.p[1] + o[1] + 6, 0.85); /* one small flame at a random spot, so it does not look ignited */
          el("title", {}, g).textContent = "Firestorm (" + F[e.o].name + "): units moving within it take an attack.";
        });
      });
      (G.fx.scorch || []).forEach(function (e) {
        if (G.turn > e.u) return;
        (regs[e.r] ? regs[e.r].cells : []).forEach(function (n) {
          var c = cells[n];
          if (!c || c.sea || c.dungeon || fogged(n)) return;
          var g = el("g", { class: "sp-scorch" }, tokG);
          tokG.insertBefore(g, tokG.firstChild);
          var o = fxHouseAt(n);
          fxBurntShape(el, g, c.p[0] + o[0], c.p[1] + o[1], 1);
          el("title", {}, g).textContent = "Scorched earth (" + F[e.o].name + "): enemy units moving through pay 1g.";
        });
      });
    } catch (e) {}
  };
})();
