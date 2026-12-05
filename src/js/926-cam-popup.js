/* ===== Action cam: effects play inside the cam, and card popups wait until the cam has gone ===== */
/* while the damage cam is open, map and card effects draw into its own layer (same trick as the battle arena) */
(function () {
  var pt0 = pfxTop,
    pl0 = polLayer;
  pfxTop = function () {
    if (INSET && INSET.fxl && INSET.fxl.isConnected) return INSET.fxl;
    return pt0.apply(this, arguments);
  };
  polLayer = function () {
    if (INSET && INSET.fxl && INSET.fxl.isConnected) return INSET.fxl;
    return pl0.apply(this, arguments);
  };
})();
/* a card popup that would sit under the cam waits in its queue and plays when the cam has gone */
var CAMWAIT = 0;
function camPopWait() {
  if (CAMWAIT) return;
  CAMWAIT = setTimeout(function () {
    CAMWAIT = 0;
    if (INSET) camPopWait();
    else showCardPop();
  }, 200);
}
(function () {
  var sc0 = showCardPop;
  showCardPop = function () {
    if (INSET && !CPBUSY && CPQ.length) {
      camPopWait();
      return;
    }
    return sc0.apply(this, arguments);
  };
  var io0 = insetOpen;
  insetOpen = function () {
    var r = io0.apply(this, arguments);
    try {
      var p = document.getElementById("cpop");
      if (p && INSET) {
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
