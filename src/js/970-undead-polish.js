/* ===== Plague / Undead effects, reworked per size (request BZ) =====
   Undead draws its map effects in mapFx (340: green-purple mist and a skull), the 350/430/440 pieces and the plague helpers.
   This wrapper keeps those pictures and adds the size's layers on top (like Blood): Small = the picture alone, Medium = a toxic ring,
   rising bubbles and a few circling flies, Big = + a dim, a spreading green mist, a second ring and a rising skull. Nothing shakes. */
var FXUC = ["#7dcea0", "#5b8a3a", "#8e44ad", "#a9cf54"];
function fxuT(cid, fx) {
  return FXT ? FXT.t : fxTier(cid, fx || {}, "play");
}
function fxuFocus(fx) {
  var n = (fx.at || [])[0],
    p = n != null && cells[n] ? cells[n].p : sHome(fx.k);
  return p || null;
}
/* bubbles of sludge that rise and pop */
function fxuBubbles(g, x, y, n, an, dl) {
  for (var i = 0; i < n; i++) {
    var b = mfx(g, "circle", { cx: x + rnd(-18, 18), cy: y + rnd(0, 10), r: rnd(1.8, 4), fill: "none", stroke: pk(FXUC), "stroke-width": 1.2, opacity: 0 });
    an(b, [{ opacity: 0, transform: "translateY(0) scale(.5)" }, { opacity: 0.9, offset: 0.25 }, { opacity: 0.9, transform: "translateY(-18px) scale(1)", offset: 0.8 }, { opacity: 0, transform: "translateY(-22px) scale(1.6)" }], { duration: rnd(1000, 1500), delay: (dl || 0) + i * 90, easing: "ease-out" });
  }
}
/* flies circling the spot */
function fxuFlies(g, x, y, n, an, dl) {
  for (var i = 0; i < n; i++) {
    var a = rnd(0, 6.28),
      r = rnd(14, 26),
      f = mfx(g, "circle", { cx: x, cy: y - 6, r: 1.3, fill: "#222", opacity: 0 });
    an(f, [{ opacity: 0, transform: "translate(" + (Math.cos(a) * r).toFixed(0) + "px," + (Math.sin(a) * r * 0.6).toFixed(0) + "px)" }, { opacity: 1, transform: "translate(" + (Math.cos(a + 1.6) * r).toFixed(0) + "px," + (Math.sin(a + 1.6) * r * 0.6).toFixed(0) + "px)", offset: 0.3 }, { opacity: 1, transform: "translate(" + (Math.cos(a + 3.2) * r).toFixed(0) + "px," + (Math.sin(a + 3.2) * r * 0.6).toFixed(0) + "px)", offset: 0.65 }, { opacity: 0, transform: "translate(" + (Math.cos(a + 4.8) * r).toFixed(0) + "px," + (Math.sin(a + 4.8) * r * 0.6).toFixed(0) + "px)" }], { duration: 1800, delay: (dl || 0) + i * 70, easing: "linear" });
  }
}
function fxuExtras(L, p, t) {
  if (t < 2) return;
  var g = mfx(L, "g", { "pointer-events": "none" }),
    an = function (e, kf, o) {
      o.fill = "both";
      o.delay = o.delay || 0;
      if (e.animate) e.animate(kf, o);
    },
    x = p[0],
    y = p[1];
  setTimeout(function () {
    g.remove();
  }, 4200);
  fxRing(g, x, y, 8, t === 3 ? 60 : 44, an, 150, "#7dcea0", 3, 1100);
  fxuBubbles(g, x, y, t === 3 ? 12 : 7, an, 200);
  fxuFlies(g, x, y, t === 3 ? 10 : 5, an, 300);
  if (t === 3) {
    var dim = mfx(g, "rect", { x: -9000, y: -9000, width: 18000, height: 18000, fill: "#08140a", opacity: 0 });
    an(dim, [{ opacity: 0 }, { opacity: 0.34, offset: 0.2 }, { opacity: 0.34, offset: 0.6 }, { opacity: 0 }], { duration: 2600 });
    fxWisps(g, x, y, 8, an, 150, 30, 46, ["#2f4a22", "#5b8a3a", "#4a2a5a"]);
    fxRing(g, x, y, 8, 92, an, 450, "#8e44ad", 2, 1400);
    var sk = mfx(g, "text", { x: x, y: y, "text-anchor": "middle", style: "font-size:18px", opacity: 0 }, "💀");
    an(sk, [{ opacity: 0, transform: "translateY(6px) scale(.5)" }, { opacity: 0.9, transform: "translateY(-10px) scale(1)", offset: 0.35 }, { opacity: 0, transform: "translateY(-32px) scale(1.3)" }], { duration: 2000, delay: 500, easing: "ease-out" });
  }
}
/* pictures for the two Plague cards that had only the size layers: Rot (a sickly stain spreads with mould spots and bubbles) and Mounting Dread
   (a tolling bell with dark rings and rising skulls); drawn at every size, a little larger for Medium and Big */
function fxuPic(L, p, cid, t) {
  if (cid !== "undead-rot" && cid !== "undead-mounting-dread") return;
  var g = mfx(L, "g", { "pointer-events": "none" }),
    an = function (e, kf, o) {
      o.fill = "both";
      o.delay = o.delay || 0;
      if (e.animate) e.animate(kf, o);
    },
    sc = [0.85, 1.1, 1.4][(t || 2) - 1],
    x = p[0],
    y = p[1];
  setTimeout(function () {
    g.remove();
  }, 4200);
  if (cid === "undead-rot") {
    var st = mfx(g, "ellipse", { cx: x, cy: y + 8, rx: 4, ry: 2, fill: "#3d5a24", "fill-opacity": 0.85, stroke: "#5b8a3a", "stroke-width": 1 });
    an(st, [{ rx: 4, ry: 2, opacity: 0 }, { rx: 30 * sc, ry: 11 * sc, opacity: 0.9, offset: 0.35 }, { rx: 34 * sc, ry: 12 * sc, opacity: 0.85, offset: 0.75 }, { rx: 36 * sc, ry: 13 * sc, opacity: 0 }], { duration: 3000, easing: "ease-out" });
    for (var i = 0; i < 7; i++) {
      var m = mfx(g, "circle", { cx: x + rnd(-24, 24) * sc, cy: y + 8 + rnd(-7, 7) * sc, r: rnd(1.6, 3.4), fill: pk(["#7dcea0", "#8e44ad", "#a9cf54"]) });
      an(m, [{ opacity: 0, transform: "scale(.2)" }, { opacity: 1, transform: "scale(1)", offset: 0.3 }, { opacity: 0.8, offset: 0.8 }, { opacity: 0 }], { duration: 2400, delay: 500 + i * 160, easing: "ease-out" });
    }
    fxuBubbles(g, x, y + 4, 6, an, 700);
    var vi = mfx(g, "text", { x: x, y: y - 2, "text-anchor": "middle", style: "font-size:" + Math.round(14 * sc) + "px" }, "🦠");
    an(vi, [{ opacity: 0, transform: "translateY(6px) scale(.5)" }, { opacity: 1, transform: "translateY(-4px) scale(1)", offset: 0.3 }, { opacity: 1, offset: 0.7 }, { opacity: 0, transform: "translateY(-16px)" }], { duration: 2600, delay: 200, easing: "ease-out" });
    return;
  }
  var bl = mfx(g, "text", { x: x, y: y - 4, "text-anchor": "middle", style: "font-size:" + Math.round(18 * sc) + "px" }, "🔔");
  bl.style.transformBox = "fill-box";
  bl.style.transformOrigin = "50% 5%";
  an(bl, [{ opacity: 0, transform: "rotate(0)" }, { opacity: 1, transform: "rotate(-24deg)", offset: 0.12 }, { opacity: 1, transform: "rotate(24deg)", offset: 0.3 }, { opacity: 1, transform: "rotate(-20deg)", offset: 0.5 }, { opacity: 1, transform: "rotate(16deg)", offset: 0.7 }, { opacity: 0, transform: "rotate(0)" }], { duration: 3000, delay: 100, easing: "ease-in-out" });
  [250, 1000, 1750].forEach(function (d, k) {
    fxRing(g, x, y, 6, (34 + k * 6) * sc, an, d, "#8e44ad", 2.2, 1100);
  });
  [-18, 0, 18].forEach(function (dx, k) {
    var sk = mfx(g, "text", { x: x + dx, y: y + 10, "text-anchor": "middle", style: "font-size:" + Math.round(9 * sc) + "px" }, "💀");
    an(sk, [{ opacity: 0, transform: "translateY(4px)" }, { opacity: 0.9, transform: "translateY(-6px)", offset: 0.4 }, { opacity: 0, transform: "translateY(-24px)" }], { duration: 1800, delay: 600 + k * 500, easing: "ease-out" });
  });
}
(function () {
  var m0 = mapFx;
  mapFx = function (fx) {
    m0.apply(this, arguments);
    var cid = fx && fx.cid;
    if (!cid || cid.indexOf("undead-") !== 0 || !G || reduceMo()) return;
    try {
      var L = polLayer(),
        p = fxuFocus(fx);
      if (L && p) {
        var tt = fxuT(cid, fx);
        fxuExtras(L, p, tt);
        fxuPic(L, p, cid, tt);
      }
    } catch (e) {}
  };
})();
window.RealmUndeadPolish = {
  pic: fxuPic, T: fxuT, focus: fxuFocus, extras: fxuExtras };
