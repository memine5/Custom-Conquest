/* ===== Decorations rest (Request GW) =====
   An endless animation on any map shape makes the browser redraw the whole map every frame (and pushes everything above it into
   extra graphics layers). Looping map decorations and hand-card glows therefore play for PANREST ms after something changes
   (a new screen state, a card picture, the hand changing or being hovered) and then hold still. Pick pulses on spaces you can pick
   (.cell.fxok / .cell.amokok) and the live move-path dashes in the Plan step keep going. While the camera slides (body.camslide)
   every map loop is paused. Finished one-off map animations that hold their last frame are written into the element's style and
   released, so they stop holding a graphics layer. Map decorations must not count on looping forever: this module rests them. */
var PANREST = 6000,
  PANIM = { map: 0, hand: 0, sig: "", n: 0, paused: [], log: [] };
function panTarget(a) {
  var t = a.effect && a.effect.target;
  if (t && !t.closest && t.element) t = t.element;
  return t && t.closest ? t : null;
}
function panKind(a) {
  var tm;
  try {
    tm = a.effect.getTiming();
  } catch (e) {
    return "";
  }
  var t = panTarget(a);
  if (!t) return "";
  if (tm.iterations !== Infinity) return "";
  if (t.closest("#map")) {
    if (t.closest(".cell.fxok,.cell.amokok")) return "keep";
    if (t.closest(".mvdash") && typeof msOn === "function" && msOn()) return "keep";
    return "map";
  }
  if (t.closest(".hcard")) return "hand";
  return "";
}
function mapAmbWake() {
  PANIM.map = Date.now();
  panTick();
}
function handAmbWake() {
  PANIM.hand = Date.now();
  panTick();
}
function panTick() {
  if (!document.getAnimations) return;
  var now = Date.now(),
    slide = document.body.classList.contains("camslide"),
    A = document.getAnimations(),
    loops = 0;
  for (var i = 0; i < A.length; i++) {
    var a = A[i],
      k = panKind(a);
    if (k === "map") loops++;
    if (k === "map" || k === "hand") {
      var rest = k === "map" ? slide || now - PANIM.map > PANREST : now - PANIM.hand > PANREST;
      try {
        if (rest && a.playState === "running") {
          a.pause();
          a.__pr = 1;
        } else if (!rest && a.playState === "paused" && a.__pr) {
          a.__pr = 0;
          a.play();
        }
      } catch (e) {}
    } else if (!k && a.playState === "finished" && !a.animationName) {
      /* a finished one-off map animation that keeps its last frame: keep the look, drop the animation */
      try {
        var f = a.effect.getTiming().fill,
          t = panTarget(a);
        if ((f === "forwards" || f === "both") && t && t.isConnected && t.closest("#map")) {
          a.commitStyles();
          a.cancel();
          PANIM.n++;
        }
      } catch (e) {}
    }
  }
  /* new looping decorations on the map (a castle levelled up, a flame lit) play their window too */
  if (loops > PANIM.loops && !slide) PANIM.map = now;
  PANIM.loops = loops;
}
function panSig() {
  if (!G || !G.units) return "";
  var s = 0;
  for (var i = 0; i < G.units.length; i++) s = (s * 31 + (G.units[i].at | 0) + (G.units[i].owner | 0) * 7) | 0;
  return [G.turn, G.ph, G.ms || "", G.units.length, s, G.mvseq || 0].join("|");
}
(function () {
  var r0 = render;
  render = function () {
    var r = r0.apply(this, arguments);
    try {
      var s = panSig();
      if (s !== PANIM.sig) {
        PANIM.sig = s;
        PANIM.map = Date.now();
      }
    } catch (e) {}
    return r;
  };
  var m0 = mapFx;
  mapFx = function () {
    PANIM.map = Date.now();
    return m0.apply(this, arguments);
  };
  var h0 = renderHandBar;
  var hsig = "";
  renderHandBar = function () {
    var r = h0.apply(this, arguments);
    try {
      var H = document.getElementById("handbar"),
        s = H ? H.querySelectorAll(".hcard").length + "|" + H.className : "";
      if (s !== hsig) {
        hsig = s;
        PANIM.hand = Date.now();
      }
    } catch (e) {}
    return r;
  };
  /* the camera starts sliding: freeze the map loops at once; it stops: let them finish their window */
  var c0 = camSet;
  camSet = function () {
    var was = document.body.classList.contains("camslide");
    var r = c0.apply(this, arguments);
    if (!was && document.body.classList.contains("camslide")) panTick();
    return r;
  };
  var p0 = pcamCommit;
  pcamCommit = function () {
    var r = p0.apply(this, arguments);
    try {
      panTick();
    } catch (e) {}
    return r;
  };
  document.addEventListener(
    "pointerover",
    function (e) {
      if (e.target && e.target.closest && e.target.closest("#handbar") && Date.now() - PANIM.hand > 1000) handAmbWake();
    },
    true,
  );
  setInterval(function () {
    try {
      if (perfGame()) panTick();
    } catch (e) {}
  }, 1000);
})();
window.RealmPerfAnim = { tick: panTick, wake: mapAmbWake, handWake: handAmbWake, st: PANIM, kind: panKind };
