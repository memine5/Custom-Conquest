/* ===== How much is drawn on the map (Settings > Gameplay: Effects, Effects at once) =====
   fxLevel(): 2 = Full, 1 = Light (card pictures without extra layers, recruits pop with a ring, no speed trails), 0 = Minimal (small
   pops and rings only). fxSlot(ms, n) books n places for ms milliseconds, or says no when "Effects at once" is reached; the caller
   then draws its simple version right away. Counted: recruit scenes, speed trails, teleports, card pictures (one per space).
   Sounds, slides, dice, battles and draw or discard animations are not touched. Reduce motion and Skip card pictures win. */
var FXBUSY = [];
function fxLevel() {
  var v = SETST.fxl;
  if (v === "full") return 2;
  if (v === "light") return 1;
  if (v === "min") return 0;
  return mobOn() ? 1 : 2;
}
function fxCap() {
  var v = SETST.fxn;
  return v === "none" ? Infinity : v === "auto" ? (mobOn() ? 6 : 12) : +v;
}
function fxSlot(ms, n) {
  var now = Date.now(),
    i;
  n = n || 1;
  FXBUSY = FXBUSY.filter(function (t) {
    return t > now;
  });
  /* one card on many spaces may still play when nothing else does */
  if (FXBUSY.length && FXBUSY.length + n > fxCap()) return false;
  for (i = 0; i < n; i++) FXBUSY.push(now + ms * gqK());
  return true;
}
function fxTrailOk(ms) {
  return fxLevel() === 2 && fxSlot(ms);
}
/* the simple version of any map effect: one ring */
function fxMini(n, col, dl) {
  var L = pfxTop(),
    c = cells[n];
  if (!L || !c || fogged(n)) return;
  var g = mfx(L, "g", { class: "fxmini", "pointer-events": "none" });
  rcRing(g, c.p[0], c.p[1], 34, dl || 0, col, 3.5);
  polKill(g, (900 + (dl || 0)) * gqK());
}
(function () {
  var m0 = mapFx;
  mapFx = function (fx) {
    var at = ((fx && fx.at) || []).filter(function (n) {
      return cells[n] && !fogged(n);
    });
    if (!fx || !G || !at.length || reduceMo() || SETST.skipfx) return m0.apply(this, arguments);
    if (fxLevel() > 0 && fxSlot(2200, Math.min(6, at.length))) return m0.apply(this, arguments);
    /* the card's own code runs as with Skip card pictures (sound, marks), then one ring per space */
    var r;
    GQSKIP = true;
    try {
      r = m0.apply(this, arguments);
    } finally {
      GQSKIP = false;
    }
    var d = deckById((cardById(fx.cid) || {}).deck);
    at.slice(0, 6).forEach(function (n, i) {
      fxMini(n, (d && d.color) || "#ffe08a", i * 60);
    });
    return r;
  };
  var t0 = fxTeleport;
  fxTeleport = function (a, b, o) {
    if (reduceMo() || (fxLevel() > 0 && fxSlot(1400))) return t0.apply(this, arguments);
    fxMini(b, (F[o] && F[o].c) || "#cfc6e8");
  };
  /* Light: the extra layers around a card picture (rings, sparks, screen dimming) are left out */
  function lite(fn) {
    return function () {
      if (fxLevel() < 2) return;
      return fn.apply(this, arguments);
    };
  }
  fxTierExtras = lite(fxTierExtras);
  fxuExtras = lite(fxuExtras);
  fxbExtras = lite(fxbExtras);
  fxgExtras = lite(fxgExtras);
  fgExtras = lite(fgExtras);
  ftExtras = lite(ftExtras);
  stpExtras = lite(stpExtras);
  strExtras = lite(strExtras);
  ilpExtras = lite(ilpExtras);
  arDim = lite(arDim);
  olDim = lite(olDim);
  olDimFor = lite(olDimFor);
  bsDim = lite(bsDim);
  fgDim = lite(fgDim);
  ecDim = lite(ecDim);
  fxnDim = lite(fxnDim);
  fxmDim = lite(fxmDim);
  fxsmDim = lite(fxsmDim);
  ftDim = lite(ftDim);
  chDim = lite(chDim);
  stpDim = lite(stpDim);
  ppDim = lite(ppDim);
  strDim = lite(strDim);
  ilpDim = lite(ilpDim);
  arLayers = lite(arLayers);
  olLayers = lite(olLayers);
  bsLayers = lite(bsLayers);
  ecLayers = lite(ecLayers);
  fxnLayers = lite(fxnLayers);
  fxmLayers = lite(fxmLayers);
  chLayers = lite(chLayers);
  ppLayers = lite(ppLayers);
  nbLayers = lite(nbLayers);
})();
window.RealmFxLevel = { level: fxLevel, cap: fxCap, slot: fxSlot, busy: function () { return FXBUSY.length; }, clear: function () { FXBUSY = []; }, set: SETST };
