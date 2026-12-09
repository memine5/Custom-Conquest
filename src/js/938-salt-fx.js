/* ===== Salt effects: bigger map effects for the six new cards, Herald evolution effects and the Faceless One's eye ===== */
function sfxAn(e, kf, o) {
  o = o || {};
  o.fill = "both";
  if (e.animate) e.animate(kf, o);
}
/* a pillar of sea-green light */
function sfxPillar(g, x, y, an, dl, h) {
  var p = mfx(g, "rect", { x: x - 10, y: y - h, width: 20, height: h, rx: 8, fill: "#8ff0d0", opacity: 0 });
  p.style.transformBox = "fill-box";
  p.style.transformOrigin = "50% 100%";
  an(p, [{ opacity: 0, transform: "scaleY(.05)" }, { opacity: 0.75, transform: "scaleY(1)", offset: 0.25 }, { opacity: 0.5, transform: "scaleY(1) scaleX(.6)", offset: 0.7 }, { opacity: 0, transform: "scaleY(1.1) scaleX(.2)" }], { duration: 1600, delay: dl || 0, easing: "ease-out" });
}
function sfxNotes(g, x, y, n, an, dl) {
  for (var i = 0; i < n; i++) {
    var t = mfx(g, "text", { x: x + rnd(-14, 14), y: y, "text-anchor": "middle", style: "font-size:" + rnd(10, 15).toFixed(0) + "px;fill:#bff5e6;filter:drop-shadow(0 0 3px #8ff0d0)", opacity: 0 }, pk(["♪", "♫", "♬"]));
    an(t, [{ opacity: 0, transform: "translate(0,6px)" }, { opacity: 1, transform: "translate(" + rnd(-10, 10).toFixed(0) + "px,-14px)", offset: 0.3 }, { opacity: 0, transform: "translate(" + rnd(-24, 24).toFixed(0) + "px,-44px)" }], { duration: 1800, delay: (dl || 0) + i * 140, easing: "ease-out" });
  }
}
/* ---------- Siren Song: sound rings, notes and a pale siren rising from the sea ---------- */
FXKIT["sleet-siren-song"] = function (g, x, y, an, fx, si) {
  fxRunes(g, x, y, 28, an, 0, "#8ff0d0");
  for (var i = 0; i < 4; i++) fxRing(g, x, y, 8, 70, an, i * 260, i % 2 ? "#bfe6f0" : "#8ff0d0", 2.5, 1300);
  sfxNotes(g, x, y - 4, 7, an, 150);
  var s = mfx(g, "text", { x: x, y: y + 4, "text-anchor": "middle", style: "font-size:26px;filter:drop-shadow(0 0 6px #8ff0d0)", opacity: 0 }, "🧜");
  an(s, [{ opacity: 0, transform: "translateY(14px) scale(.5)" }, { opacity: 0.95, transform: "translateY(-6px) scale(1)", offset: 0.35 }, { opacity: 0.9, transform: "translateY(-10px) scale(1.05)", offset: 0.7 }, { opacity: 0, transform: "translateY(-22px) scale(1.1)" }], { duration: 2000, delay: 200, easing: "ease-out" });
  fxWater(g, x, y + 4, 30, an, 100, "#8fd8e8");
};
/* ---------- Delirium: a turning purple-green spiral, spinning eyes and a shiver ring ---------- */
FXKIT["sleet-delirium"] = function (g, x, y, an) {
  var sp = mfx(g, "g", {});
  sp.style.transformOrigin = x + "px " + y + "px";
  for (var k = 0; k < 3; k++) {
    var r = mfx(sp, "circle", { cx: x, cy: y, r: 10 + k * 9, fill: "none", stroke: k % 2 ? "#c88cff" : "#8ff0d0", "stroke-width": 2.4, "stroke-dasharray": "14 9", opacity: 0 });
    an(r, [{ opacity: 0, transform: "rotate(0) scale(.4)" }, { opacity: 0.95, transform: "rotate(" + (k % 2 ? -200 : 200) + "deg) scale(1)", offset: 0.35 }, { opacity: 0, transform: "rotate(" + (k % 2 ? -480 : 480) + "deg) scale(1.3)" }], { duration: 2200, delay: k * 120, easing: "ease-in-out" });
    r.style.transformOrigin = x + "px " + y + "px";
  }
  sthEyes(g, x, y, 7, an, 100, "#c88cff");
  fxRunes(g, x, y, 26, an, 150, "#c88cff");
  fxRing(g, x, y, 10, 64, an, 700, "#c88cff", 3, 1300);
  fxRing(g, x, y, 10, 84, an, 1000, "#8ff0d0", 2, 1300);
  var sw = mfx(g, "text", { x: x, y: y + 7, "text-anchor": "middle", style: "font-size:24px", opacity: 0 }, "🌀");
  an(sw, [{ opacity: 0, transform: "rotate(0) scale(.3)" }, { opacity: 1, transform: "rotate(320deg) scale(1.1)", offset: 0.5 }, { opacity: 0, transform: "rotate(640deg) scale(1.4)" }], { duration: 2200, delay: 200, easing: "ease-in-out" });
};
/* ---------- Drowned Dominion: a tide rolls over the space, foam on its edge, then it glows ---------- */
FXKIT["sleet-drowned-dominion"] = function (g, x, y, an, fx, si) {
  var dl = (si || 0) * 90;
  var tide = mfx(g, "ellipse", { cx: x, cy: y, rx: 36, ry: 24, fill: "rgba(70,170,160,.55)", opacity: 0 });
  tide.style.transformOrigin = x + "px " + y + "px";
  an(tide, [{ opacity: 0, transform: "translateX(-60px) scale(.4)" }, { opacity: 0.9, transform: "translateX(0) scale(1)", offset: 0.4 }, { opacity: 0.5, transform: "scale(1.15)", offset: 0.75 }, { opacity: 0, transform: "scale(1.3)" }], { duration: 1700, delay: dl, easing: "ease-out" });
  for (var i = 0; i < 9; i++) {
    var f = mfx(g, "circle", { cx: x + rnd(-34, 34), cy: y + rnd(-18, 18), r: rnd(2, 5), fill: "#e6fff8", opacity: 0 });
    an(f, [{ opacity: 0, transform: "translateX(-30px)" }, { opacity: 0.9, transform: "translateX(0)", offset: 0.4 }, { opacity: 0 }], { duration: 1500, delay: dl + 120 + i * 70, easing: "ease-out" });
  }
  fxRunes(g, x, y, 22, an, dl, "#8ff0d0");
  fxWater(g, x, y, 34, an, dl + 150, "#8fd8e8");
  fxTentacle(g, x - 14, y + 12, -1.2, 26, an, dl + 300, "#2a6a52");
  fxRing(g, x, y, 12, 44, an, dl + 800, "#ffd27a", 3, 1000);
};
/* ---------- Sea Monster: splash, shockwave and tentacles lashing over the shore ---------- */
FXKIT["sleet-sea-monster"] = function (g, x, y, an) {
  fxRunes(g, x, y, 20, an, 0, "#8ff0d0");
  fxWater(g, x, y, 28, an, 100, "#8fd8e8");
  fxRing(g, x, y, 8, 60, an, 200, "#e6fff8", 4, 1100);
  fxRing(g, x, y, 8, 86, an, 380, "#8fd8e8", 2.5, 1300);
  fxTentacles(g, x, y, 4, 34, an, 250, "#2a6a52");
  fxSparks(g, x, y, 16, an, 220, 40, ["#e6fff8", "#8fd8e8", "#bff5e6"]);
};
/* ---------- Spreading Madness: eyes open all around the battle, a violet ripple spreads ---------- */
FXKIT["sleet-spreading-madness"] = function (g, x, y, an) {
  sthEyes(g, x, y, 9, an, 0, "#c88cff");
  sthEyes(g, x + 8, y - 6, 6, an, 300, "#8ff0d0");
  for (var i = 0; i < 3; i++) fxRing(g, x, y, 10, 70 + i * 24, an, 250 + i * 240, "#c88cff", 3 - i * 0.6, 1400);
  fxRunes(g, x, y, 30, an, 100, "#c88cff");
  var v = mfx(g, "circle", { cx: x, cy: y, r: 46, fill: "rgba(160,90,220,.28)", opacity: 0 });
  an(v, [{ opacity: 0, transform: "scale(.3)" }, { opacity: 1, transform: "scale(1)", offset: 0.4 }, { opacity: 0, transform: "scale(1.5)" }], { duration: 1800, delay: 150, easing: "ease-out" });
  v.style.transformOrigin = x + "px " + y + "px";
};
/* ---------- Abyssal Ascension (played): a rune circle at the capital and a green pillar with tentacles ---------- */
FXKIT["sleet-abyssal-ascension"] = function (g, x, y, an) {
  fxRunes(g, x, y, 34, an, 0, "#8ff0d0");
  fxRunes(g, x, y, 22, an, 250, "#bff5e6");
  fxWater(g, x, y, 32, an, 150, "#8fd8e8");
  sfxPillar(g, x, y, an, 300, 90);
  fxTentacles(g, x, y, 5, 32, an, 400, "#2a6a52");
  fxRing(g, x, y, 10, 80, an, 900, "#8ff0d0", 3, 1200);
  fxFlash(g, x, y - 20, 36, an, 1000, "#e6fff8", 700);
  fxEye(g, x, y - 34, 1.1, an, 700, "#8ff0d0");
};
/* ---------- the Herald evolves: stage 2 Vessel, 3 Incomplete Manifestation, 4 The Faceless One ---------- */
var SFXNAME = { 1: "Abyssal Herald", 2: "Abyssal Vessel", 3: "Incomplete Manifestation" };
function fxAscStage(g, x, y, stage, an) {
  var big = stage;
  fxRunes(g, x, y, 24 + big * 5, an, 0, "#8ff0d0");
  fxTentacles(g, x, y, 2 + big * 2, 26 + big * 6, an, 150, "#2a6a52");
  for (var i = 0; i < big; i++) fxRing(g, x, y, 10, 44 + i * 22, an, 500 + i * 220, i % 2 ? "#bfe6f0" : "#8ff0d0", 3, 1200);
  if (big >= 2) sthEyes(g, x, y, 3 + big * 2, an, 300, "#8ff0d0");
  fxFlash(g, x, y, 30 + big * 8, an, 600, "#e6fff8", 700);
  fxSparks(g, x, y, 10 + big * 6, an, 600, 34 + big * 10, ["#e6fff8", "#8ff0d0", "#bff5e6"]);
  var b = mfx(g, "text", { x: x, y: y - 30 - big * 4, "text-anchor": "middle", style: "font:800 11px system-ui;fill:#e6fff8;stroke:#0a3a2a;stroke-width:3px;paint-order:stroke;letter-spacing:.5px", opacity: 0 }, SFXNAME[stage] || "");
  an(b, [{ opacity: 0, transform: "translateY(10px)" }, { opacity: 1, transform: "translateY(0)", offset: 0.2 }, { opacity: 1, transform: "translateY(-4px)", offset: 0.8 }, { opacity: 0, transform: "translateY(-12px)" }], { duration: 2200, delay: 700, easing: "ease-out" });
  return 3000;
}
/* ---------- the Faceless One awakes: a giant eye snaps open over the whole map ---------- */
function fxAwaken(g, an) {
  /* centred on what the player sees (the map may be zoomed), so the eye covers the whole view */
  var vb = null;
  try {
    var mv = document.getElementById("map").viewBox.baseVal;
    if (mv && mv.width) vb = mv;
  } catch (e) {}
  var w = vb ? vb.width : W,
    h = vb ? vb.height : H,
    cx = (vb ? vb.x : 0) + w / 2,
    cy = (vb ? vb.y : 0) + h / 2,
    rx = w * 0.56,
    ry = h * 0.44,
    AW = 3000,
    DD = 8000;
  var dim = mfx(g, "rect", { x: -9000, y: -9000, width: 18000, height: 18000, fill: "#020807", opacity: 0 });
  an(dim, [{ opacity: 0 }, { opacity: 0.95, offset: 0.25 }, { opacity: 0.95, offset: 0.875 }, { opacity: 0 }], { duration: DD });
  var eye = mfx(g, "g", { opacity: 0 });
  eye.style.transformBox = "fill-box";
  eye.style.transformOrigin = "50% 50%";
  var defs = mfx(eye, "defs", {}),
    gid = "awk" + Math.floor(rnd(0, 1e6));
  var cp = mfx(defs, "clipPath", { id: gid + "c" });
  mfx(cp, "path", { d: "M" + (cx - rx) + " " + cy + "Q" + cx + " " + (cy - ry * 2) + " " + (cx + rx) + " " + cy + "Q" + cx + " " + (cy + ry * 2) + " " + (cx - rx) + " " + cy + "Z" });
  var rg = mfx(defs, "radialGradient", { id: gid + "r" });
  [["0", "#02100b"], ["0.18", "#0a4a34"], ["0.55", "#2fbf8f"], ["0.85", "#8ff0d0"], ["1", "#0a2a20"]].forEach(function (s) {
    mfx(rg, "stop", { offset: s[0], "stop-color": s[1] });
  });
  var sg = mfx(defs, "radialGradient", { id: gid + "s" });
  [["0", "#d8f5e8"], ["1", "#4a7a68"]].forEach(function (s) {
    mfx(sg, "stop", { offset: s[0], "stop-color": s[1] });
  });
  mfx(eye, "path", { d: "M" + (cx - rx) + " " + cy + "Q" + cx + " " + (cy - ry * 2) + " " + (cx + rx) + " " + cy + "Q" + cx + " " + (cy + ry * 2) + " " + (cx - rx) + " " + cy + "Z", fill: "url(#" + gid + "s)", stroke: "#2fbf8f", "stroke-width": 6, style: "filter:drop-shadow(0 0 30px #2fbf8f)" });
  var cl = mfx(eye, "g", { "clip-path": "url(#" + gid + "c)" });
  for (var v = 0; v < 14; v++) {
    var a = (v / 14) * 6.2832,
      r0 = ry * 0.75,
      r1 = ry * 1.9,
      mx = cx + Math.cos(a) * ((r0 + r1) / 2) * 1.5 + rnd(-20, 20),
      my = cy + Math.sin(a) * ((r0 + r1) / 2) + rnd(-12, 12);
    mfx(cl, "path", { d: "M" + (cx + Math.cos(a) * r1 * 1.5).toFixed(0) + " " + (cy + Math.sin(a) * r1).toFixed(0) + "Q" + mx.toFixed(0) + " " + my.toFixed(0) + " " + (cx + Math.cos(a) * r0 * 1.4).toFixed(0) + " " + (cy + Math.sin(a) * r0).toFixed(0), fill: "none", stroke: "#7a1a2a", "stroke-width": rnd(1.5, 3.5), opacity: 0.55 });
  }
  var ir = mfx(cl, "circle", { cx: cx, cy: cy, r: ry * 0.95, fill: "url(#" + gid + "r)" });
  ir.style.transformBox = "fill-box";
  ir.style.transformOrigin = "50% 50%";
  an(ir, [{ transform: "scale(.9)" }, { transform: "scale(1.06)", offset: 0.5 }, { transform: "scale(.96)" }], { duration: 2400, delay: 700, iterations: 2, easing: "ease-in-out" });
  var pu = mfx(cl, "ellipse", { cx: cx, cy: cy, rx: ry * 0.09, ry: ry * 0.78, fill: "#01060a" });
  pu.style.transformBox = "fill-box";
  pu.style.transformOrigin = "50% 50%";
  an(pu, [{ transform: "scaleX(1)" }, { transform: "scaleX(2.4)", offset: 0.25 }, { transform: "scaleX(.8)", offset: 0.6 }, { transform: "scaleX(1.5)" }], { duration: 3000, delay: 700, easing: "ease-in-out" });
  /* a ring of runes in the eye that keeps flipping from one rune to another and turns slowly */
  var rr = mfx(eye, "g", {}),
    rn = 22,
    rrad = ry * 0.6,
    rts = [];
  rr.style.transformBox = "fill-box";
  rr.style.transformOrigin = "50% 50%";
  an(rr, [{ transform: "rotate(0)" }, { transform: "rotate(360deg)" }], { duration: 9000, iterations: Infinity, easing: "linear" });
  mfx(rr, "circle", { cx: cx, cy: cy, r: rrad - ry * 0.09, fill: "none", stroke: "#d8f5e8", "stroke-width": ry * 0.012, "stroke-dasharray": ry * 0.04 + " " + ry * 0.06, opacity: 0.8 });
  mfx(rr, "circle", { cx: cx, cy: cy, r: rrad + ry * 0.09, fill: "none", stroke: "#d8f5e8", "stroke-width": ry * 0.012, opacity: 0.6 });
  for (var ri = 0; ri < rn; ri++) {
    var ra = (ri / rn) * 6.2832;
    rts.push(mfx(rr, "text", { x: cx + Math.cos(ra) * rrad, y: cy + Math.sin(ra) * rrad + ry * 0.04, "text-anchor": "middle", style: "font:800 " + (ry * 0.13).toFixed(1) + "px system-ui;fill:#e6fff8;filter:drop-shadow(0 0 " + (ry * 0.05).toFixed(1) + "px #2fbf8f)" }, sleetRuneChar()));
  }
  var rflip = setInterval(function () {
    rts.forEach(function (t) {
      if (t.isConnected) t.textContent = sleetRuneChar();
    });
  }, 120);
  setTimeout(function () {
    clearInterval(rflip);
  }, AW + 4600);
  /* wiggling tentacles reach in from every edge of the map while the screen goes black and stay until the eye is gone */
  var tl = mfx(g, "g", {});
  [
    [0, -1, 9],
    [0, 1, 9],
    [-1, 0, 6],
    [1, 0, 6],
  ].forEach(function (E) {
    for (var ti = 0; ti < E[2]; ti++) {
      var f = (ti + 0.5 + rnd(-0.25, 0.25)) / E[2],
        px = E[0] === 0 ? cx - w / 2 + f * w : cx + (E[0] * w) / 2,
        py = E[1] === 0 ? cy - h / 2 + f * h : cy + (E[1] * h) / 2,
        ang = E[1] === -1 ? 180 : E[1] === 1 ? 0 : E[0] === -1 ? 90 : -90,
        tlen = Math.min(w, h) * rnd(0.16, 0.3),
        wg = mfx(tl, "g", { transform: "translate(" + px.toFixed(1) + " " + py.toFixed(1) + ") rotate(" + ang + ")", opacity: 0 }),
        wi = mfx(wg, "g", {}),
        d = "M0 0 q" + (tlen * 0.18).toFixed(1) + " " + (-tlen * 0.3).toFixed(1) + " 0 " + (-tlen * 0.5).toFixed(1) + " t0 " + (-tlen * 0.5).toFixed(1);
      mfx(wi, "path", { d: d, fill: "none", stroke: "#0d3a2c", "stroke-width": tlen * 0.1, "stroke-linecap": "round" });
      mfx(wi, "path", { d: d, fill: "none", stroke: "#2fbf8f", "stroke-width": tlen * 0.025, "stroke-linecap": "round", opacity: 0.8 });
      wi.style.transformBox = "fill-box";
      wi.style.transformOrigin = "50% 100%";
      an(wi, [{ transform: "rotate(-11deg)" }, { transform: "rotate(11deg)" }], { duration: rnd(1300, 2400), delay: -rnd(0, 2000), iterations: Infinity, direction: "alternate", easing: "ease-in-out" });
      an(wg, [{ opacity: 0, offset: 0 }, { opacity: 0, offset: 0.06 + ti * 0.004 }, { opacity: 1, offset: 0.25 }, { opacity: 1, offset: 0.875 }, { opacity: 0, offset: 1 }], { duration: DD });
    }
  });
  /* one animation: shut until 350 ms, then it snaps open with an overshoot, holds, and closes at 4 s (two animations on the same
     transform made the later one show its first frame early, so the eye started open) */
  an(
    eye,
    [
      { opacity: 0, transform: "scaleY(.02)", offset: 0 },
      { opacity: 0, transform: "scaleY(.02)", offset: 0.0792, easing: "cubic-bezier(.2,1.6,.4,1)" },
      { opacity: 1, transform: "scaleY(1.14)", offset: 0.1146 },
      { opacity: 1, transform: "scaleY(1)", offset: 0.138 },
      { opacity: 1, transform: "scaleY(1)", offset: 0.905, easing: "ease-in" },
      { opacity: 1, transform: "scaleY(.02)", offset: 1 },
    ],
    { duration: 4420, delay: AW },
  );
  fxFlash(g, cx, cy, Math.max(w, h) * 0.5, an, AW + 350, "#e6fff8", 650);
  var t = mfx(g, "text", { x: cx, y: cy + w * 0.014, "text-anchor": "middle", style: "font:900 " + Math.round(w * 0.042).toFixed(0) + "px system-ui,sans-serif;letter-spacing:" + (w * 0.002).toFixed(1) + "px;fill:#e6fff8;stroke:#04241a;stroke-width:" + (w * 0.006).toFixed(1) + "px;paint-order:stroke;filter:drop-shadow(0 0 22px #2fbf8f)", opacity: 0 }, "THE FACELESS ONE HAS AWOKEN");
  an(t, [{ opacity: 0, transform: "scale(.6)" }, { opacity: 1, transform: "scale(1.08)", offset: 0.12 }, { opacity: 1, transform: "scale(1)", offset: 0.8 }, { opacity: 0, transform: "scale(1.04)" }], { duration: 3000, delay: AW + 350, easing: "ease-out" });
  t.style.transformBox = "fill-box";
  t.style.transformOrigin = "50% 50%";
  return DD;
}
/* ---------- the evolution queue: every player sees it, derived from game state ---------- */
var sfxSeen = -1,
  sfxSeenG = null;
function sfxPlay(e) {
  if (reduceMo()) return;
  var big = e.s >= 4;
  if (!big && (!cells[e.at] || fogged(e.at))) return;
  var L = polLayer();
  if (!L) return;
  var g = mfx(L, "g", { "pointer-events": "none" });
  try {
    var T = pfxTop();
    if (T && g.parentNode !== T) T.appendChild(g);
  } catch (er) {}
  setTimeout(function () {
    g.remove();
  }, 7500);
  if (big) fxAwaken(g, sfxAn);
  else fxAscStage(g, cells[e.at].p[0], cells[e.at].p[1], e.s, sfxAn);
}
(function () {
  var d0 = drawTrapIcons;
  drawTrapIcons = function () {
    try {
      if (G !== sfxSeenG) {
        sfxSeenG = G;
        if (fxNewGame()) sfxSeen = -1;
      }
      var q = G && G.fx && G.fx.evq;
      if (q && q.length) {
        var first = sfxSeen < 0;
        q.forEach(function (e) {
          if (e.id > sfxSeen) {
            if (!first) sfxPlay(e);
            sfxSeen = Math.max(sfxSeen, e.id);
          }
        });
      } else if (sfxSeen < 0) sfxSeen = 0;
    } catch (e) {}
    return d0.apply(this, arguments);
  };
})();
window.RealmSaltFx = {
  fxAscStage: fxAscStage,
  fxAwaken: fxAwaken,
  sfxPlay: sfxPlay,
  an: sfxAn,
};
