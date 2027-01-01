/* ===== Action cam: effects play on the map, and the cam gets its own copy; card popups wait until the cam has gone ===== */
/* an effect function runs once on the map layers and, while the damage cam is open, once more into the cam's own effect layer
   (script animations are not carried by the cam's mirrored copy of the map) */
var CAMDUP = false;
(function () {
  var pt0 = pfxTop,
    pl0 = polLayer;
  pfxTop = function () {
    if (CAMDUP && INSET && INSET.fxl && INSET.fxl.isConnected) return INSET.fxl;
    return pt0.apply(this, arguments);
  };
  polLayer = function () {
    if (CAMDUP && INSET && INSET.fxl && INSET.fxl.isConnected) return INSET.fxl;
    return pl0.apply(this, arguments);
  };
  function dup(f0) {
    return function () {
      var r = f0.apply(this, arguments);
      try {
        if (!CAMDUP && INSET && INSET.fxl && INSET.fxl.isConnected) {
          CAMDUP = true;
          try {
            f0.apply(this, arguments);
          } finally {
            CAMDUP = false;
          }
        }
      } catch (e) {}
      return r;
    };
  }
  mapFx = dup(mapFx);
  fxTeleport = dup(fxTeleport);
  bzTrail = dup(bzTrail);
  slHitFx = dup(slHitFx);
  var bp0 = bzPlay;
  bzPlay = function (n) {
    var r = bp0.apply(this, arguments);
    try {
      if (!CAMDUP && INSET && INSET.fxl && INSET.fxl.isConnected) {
        CAMDUP = true;
        try {
          bp0.apply(this, arguments);
        } finally {
          CAMDUP = false;
        }
      }
    } catch (e) {}
    return r;
  };
})();
/* a card popup that would sit under the cam waits in its queue and plays when the cam has gone */
var CAMWAIT = 0;
function camPopWait() {
  if (CAMWAIT) return;
  CAMWAIT = setTimeout(function () {
    CAMWAIT = 0;
    if (INSET && !INSET.card) camPopWait();
    else showCardPop();
  }, 200);
}
(function () {
  var sc0 = showCardPop;
  showCardPop = function () {
    if (INSET && !INSET.card && !CPBUSY && CPQ.length) {
      camPopWait();
      return;
    }
    return sc0.apply(this, arguments);
  };
  var io0 = insetOpen;
  insetOpen = function () {
    var r = io0.apply(this, arguments);
    try {
      var p = document.getElementById("cpstack");
      if (p && INSET && !INSET.card) {
        p.style.visibility = "hidden";
        INSET.hidPop = p;
      }
    } catch (e) {}
    return r;
  };
  var ic0 = insetClose;
  insetClose = function () {
    var hp = INSET && INSET.hidPop;
    var r = ic0.apply(this, arguments);
    try {
      if (hp && hp.isConnected) hp.style.visibility = "";
      if (CPQ.length && !CPBUSY) camPopWait();
    } catch (e) {}
    return r;
  };
})();
window.RealmCamPop = { camPopWait: camPopWait };
