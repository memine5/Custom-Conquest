/* ===== Weight when moving (Request JA) =====
   When a slide ends the stack squashes once, dust puffs out (ripples at sea) and a thud plays: one thud per batch of moves, by the
   heaviest group in it (mwMass: 1 per unit plus a quarter of its cost). Picking a stack up is in 130 (mwLift). */
var MWST = { n: 0, last: null };
function mwTier(m) {
  return m >= 16 ? 3 : m >= 5 ? 2 : 1;
}
function mwMass(at, o, d) {
  var m = 0;
  G.units.forEach(function (u) {
    if (u.at === at && u.owner === o && u.def === d && !u.dead) m += 1 + ((def(u.def) || {}).cost || 0) / 4;
  });
  return m;
}
SNDMV.land = function (t, sea) {
  sndPlay("mv-land", 0, function () {
    var g = [0.05, 0.08, 0.12][t - 1];
    if (sea) sndNoise({ at: 0, dur: 160 + t * 80, type: "bandpass", f0: 900, f1: 350, q: 0.8, gain: g * 0.6, atk: 0.01 });
    else sndNoise({ at: 0, dur: 50 + t * 25, type: "lowpass", f0: 1000 - t * 150, f1: 220, q: 0.8, gain: g * 0.6, atk: 0.002 });
    sndTone({ at: 0, dur: 100 + t * 70, type: "sine", f0: 150 - t * 22, f1: 72 - t * 12, gain: g, atk: 0.002 });
  });
};
/* the picked-up stack: the token under the pointer grows a little and gets a plain shadow (no blur: that was redrawn every frame) */
function mwLift(tk) {
  var x = +tk.getAttribute("data-x"),
    y = +tk.getAttribute("data-y"),
    g = el("g", { class: "dragghost" }),
    i = tk.cloneNode(true);
  i.removeAttribute("data-tok");
  el("ellipse", { cx: x + 2, cy: y + 15, rx: 14, ry: 5, fill: "#000", "fill-opacity": 0.4 }, g);
  g.appendChild(i);
  g.style.pointerEvents = "none";
  g.style.opacity = ".92";
  i.style.transformBox = "fill-box";
  i.style.transformOrigin = "50% 100%";
  i.style.transform = "translateY(-4px) scale(1.14)";
  if (i.animate && !reduceMo()) i.animate([{ transform: "none" }, { transform: "translateY(-4px) scale(1.14)" }], { duration: 130, easing: "ease-out" });
  return g;
}
function mwDust(n, x, y, t, sea, fly) {
  var lvl = fxLevel();
  if (fly || !lvl || (lvl < 2 && t < 3) || !fxSlot(500)) return;
  var L = polLayer();
  if (!L) return;
  var g = el("g", { class: "mwdust", "pointer-events": "none" }, L),
    k = sea ? 1 : lvl < 2 ? 2 : 1 + t;
  for (var i = 0; i < k; i++) {
    var e = sea
        ? mfx(g, "ellipse", { cx: x, cy: y + 11, rx: 12, ry: 5, fill: "none", stroke: "#bfe6f5", "stroke-width": 1.6, opacity: 0 })
        : mfx(g, "ellipse", { cx: x, cy: y + 12, rx: 4 + t, ry: 2.6 + t * 0.5, fill: "#cdb891", opacity: 0 }),
      s = i % 2 ? 1 : -1,
      dx = s * (9 + t * 3 + Math.floor(i / 2) * 7);
    e.animate(
      sea
        ? [{ opacity: 0.8, transform: "scale(.6)" }, { opacity: 0, transform: "scale(" + (1.5 + t * 0.3) + ")" }]
        : [{ opacity: 0.7, transform: "scale(.6)" }, { opacity: 0, transform: "translate(" + dx + "px,-4px) scale(1.5)" }],
      { duration: 420, easing: "ease-out" },
    );
  }
  polKill(g, 460 * gqK());
}
function mwLand(list) {
  if (!G || !tokG) return;
  var best = 0,
    sea = false,
    shown = 0;
  list.forEach(function (q) {
    var a = q.key.split("|"),
      at = +a[0],
      o = +a[1],
      t;
    if (fogged(at)) return;
    var tk = tokG.querySelector('[data-tok^="' + q.key + '"]');
    /* gone or hidden by now: nothing lands */
    if (!tk) return;
    t = mwTier(mwMass(at, o, a[2]));
    if (t > best) {
      best = t;
      sea = !!cells[at].sea;
    }
    if (shown++ >= 4) return;
    var d = def(a[2]),
      x = +tk.getAttribute("data-x") || cells[at].p[0],
      y = +tk.getAttribute("data-y") || cells[at].p[1],
      s = [0.07, 0.13, 0.2][t - 1];
    /* a figure comes to a stop by itself */
    if (tk.__fig) return;
    /* squashed towards its feet, 12 below the middle */
    tk.animate(
      [
        { transform: "none" },
        { transform: "translateY(" + 12 * s + "px) scale(" + (1 + s) + "," + (1 - s) + ")", offset: 0.35 },
        { transform: "none" },
      ],
      { duration: 170 + t * 30, easing: "ease-out" },
    );
    mwDust(at, x, y, t, !!cells[at].sea, !!d && hasKw(d, "flying"));
  });
  MWST.last = { t: best, sea: sea, shown: Math.min(4, shown) };
  if (best) {
    MWST.n++;
    mvPlay("land", best, sea);
  }
}
(function () {
  var s0 = startGlides;
  startGlides = function () {
    var keep = GLIDES.slice(),
      r = s0.apply(this, arguments);
    try {
      var by = {};
      GLIDES.forEach(function (g) {
        if (keep.indexOf(g) >= 0 || g.tp || g.mp || g.ug || g.rf || !g.r || g.r.length < 2 || fogged(g.r[g.r.length - 1])) return;
        (by[g.dur] = by[g.dur] || []).push(g);
      });
      Object.keys(by).forEach(function (d) {
        setTimeout(
          function () {
            try {
              /* a stack that has been sent on meanwhile does not land here */
              mwLand(
                by[d].filter(function (g) {
                  return GLIDES.indexOf(g) >= 0 || !glideFor.apply(null, g.key.split("|"));
                }),
              );
            } catch (e) {}
          },
          +d * gqK(),
        );
      });
    } catch (e) {}
    return r;
  };
})();
window.RealmWeight = { st: MWST, tier: mwTier, mass: mwMass, land: mwLand, lift: mwLift };
