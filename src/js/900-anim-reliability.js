/* ===== Animation reliability: forget old animation memory on a new game / join, never stay "busy" forever ===== */
function animForget() {
  MVSEEN = -1;
  ANIMSEEN = {};
  AQ = [];
  GHOST = {};
  BLAY = {};
  WBI = 0;
  OASEEN = -1;
  SUMSEEN = {};
  DFXSEEN = -1;
  ILPEND = {};
  ABUSY = false;
  try {
    document.body.classList.remove("inbattle");
  } catch (e) {}
}
(function () {
  var n0 = newGame;
  newGame = function () {
    animForget();
    return n0.apply(this, arguments);
  };
  var m0 = importMap;
  importMap = function () {
    animForget();
    return m0.apply(this, arguments);
  };
  var c0 = commit;
  commit = function () {
    if (G) G.cseq = (G.cseq || 0) + 1;
    return c0.apply(this, arguments);
  };
  var r0 = render;
  render = function () {
    try {
      return r0.apply(this, arguments);
    } catch (e) {
      /* an error while drawing must not swallow this snapshot's battle animation */
      try {
        watchBattles();
      } catch (e2) {}
      throw e;
    }
  };
  var u0 = runAnims;
  runAnims = function () {
    try {
      return u0.apply(this, arguments);
    } catch (e) {
      ABUSY = false;
      throw e;
    }
  };
  /* watchdog: if the animation queue makes no progress for 30 s, release it */
  var sig = "",
    since = Date.now();
  setInterval(function () {
    var s = ABUSY + ":" + AQ.length + ":" + Object.keys(BLAY).join(",");
    if (s !== sig) {
      sig = s;
      since = Date.now();
      return;
    }
    if (ABUSY && Date.now() - since > 30000) {
      ABUSY = false;
      BLAY = {};
      try {
        document.body.classList.remove("inbattle");
        drawTokens();
        if (AQ.length) runAnims();
      } catch (e) {}
      since = Date.now();
    }
  }, 5000);
  window.RealmAnim = function () {
    return {
      forget: animForget,
      state: function () {
        return { MVSEEN: MVSEEN, ANIMSEEN: ANIMSEEN, AQ: AQ, ABUSY: ABUSY, WBI: WBI, GHOST: GHOST, BLAY: BLAY };
      },
      setBusy: function (v) {
        ABUSY = v;
      },
      watchBattles: watchBattles,
      runAnims: runAnims,
    };
  };
})();
