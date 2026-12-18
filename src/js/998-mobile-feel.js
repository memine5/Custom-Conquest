/* ===== Mobile mode, stage 3 (Request GT): haptics =====
   navigator.vibrate (skipped where the browser has none, e.g. iPhone Safari), only in Mobile mode and with Settings > Vibration on.
   Buzzes: your phase or turn starts (short), a battle opens (medium), your units take hits (short, one buzz per batch of hits). */
var MOBVIB = { log: [], t: 0, g: null, ok: false, ph: -1, turn: 0 };
function mobBuzz(pat, key) {
  try {
    if (!SETST.vib || !document.body.classList.contains("mob")) return;
    var now = Date.now();
    if (now - MOBVIB.t < 250 && key !== "battle" && key !== "rumble") return;
    MOBVIB.t = now;
    MOBVIB.log.push(key);
    if (MOBVIB.log.length > 50) MOBVIB.log.shift();
    if (navigator.vibrate) navigator.vibrate(pat);
  } catch (e) {}
}
(function () {
  var r0 = render;
  render = function () {
    var r = r0.apply(this, arguments);
    try {
      if (G && G.ph !== undefined) {
        if (G !== MOBVIB.g) {
          MOBVIB.g = G;
          MOBVIB.ok = false;
        }
        if (MOBVIB.ok && !(G.sandbox && sbFree()) && UI.screen === "game" && (G.ph !== MOBVIB.ph || G.turn !== MOBVIB.turn)) mobBuzz(G.turn !== MOBVIB.turn ? [60, 40, 60] : 40, "phase");
        MOBVIB.ph = G.ph;
        MOBVIB.turn = G.turn;
        MOBVIB.ok = true;
      }
    } catch (e) {}
    return r;
  };
  var a0 = arShell;
  arShell = function (at, title) {
    var r = a0.apply(this, arguments);
    if (typeof title === "string" && title.indexOf("Battle of") >= 0) mobBuzz(120, "battle");
    return r;
  };
  var h0 = arHit;
  arHit = function (h, sp) {
    var r = h0.apply(this, arguments);
    try {
      if (h && h.to !== undefined && ctl(h.to) && !h.ic && !h.ph) mobBuzz(50, "hit");
    } catch (e) {}
    return r;
  };
})();
/* a card effect on the map: none for Small, a little rumble for Medium, a strong one for Big (same tier as the picture and the sound) */
var MOBRUMBLE = { 2: [70, 40, 70, 40, 60], 3: [200, 50, 150, 50, 100, 50, 80] };
(function () {
  var f0 = fxSound;
  fxSound = function (fx) {
    try {
      if (fx && SETST.vib && document.body.classList.contains("mob")) {
        var f2 = fx.cid === "illusion-encore" && fx.x && fx.x.as ? Object.assign({}, fx, { cid: fx.x.as }) : fx,
          cid = f2.cid,
          tr = typeof TRAPT !== "undefined" && TRAPT[cid];
        if (cid && !(tr && tr.hid && !f2.trig)) {
          var t = fxTier(cid, f2, f2.trig ? "trig" : f2.spawn || f2.tick ? "tick" : "play");
          if (MOBRUMBLE[t]) mobBuzz(MOBRUMBLE[t], "rumble");
        }
      }
    } catch (e) {}
    return f0.apply(this, arguments);
  };
})();
window.RealmMobileFeel = { fx: function (f) { return fxSound(f); }, buzz: mobBuzz, state: MOBVIB, wake: mobWake };
