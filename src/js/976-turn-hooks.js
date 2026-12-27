/* ===== Turn flow and gold sounds (request CC): the hook ===
   One render wrapper with its own memory. It reads the same state the pictures read (phase and turn, gold per seat, lock-in, alliance
   offers, votes, the end of the game), so it also works for guests. The first look at a game is silent; a new game object (a guest gets one
   with every update) is only a new game when fxNewGame says so. Sounds are for the "turn" kind in Settings and also play with reduced motion. */
var T976 = { g: null, ok: false, ph: "", turn: 0, gold: {}, ready: {}, alli: 0, vote: 0, over: false, off: false };
function t976Snap() {
  var s = { ph: PH[G.ph] || "", turn: G.turn || 0, gold: {}, ready: {}, alli: 0, vote: 0, over: !!(G.win && G.win.over), off: false };
  actSeats().forEach(function (k) {
    s.gold[k] = (G.gold || [])[k];
    s.ready[k] = !!(G.ready && G.ready[k]);
  });
  (G.allyReq || []).forEach(function (r) {
    if (ctl(r.to) && !ctl(r.f)) s.alli++;
  });
  Object.keys(G.endVote || {}).forEach(function (k) {
    if (G.endVote[k]) s.vote++;
  });
  s.off = actSeats().filter(ctl).length === 0 && seatKs().some(ctl);
  return s;
}
function t976Check() {
  if (!G || typeof PH === "undefined") return;
  if (G !== T976.g) {
    T976.g = G;
    if (fxNewGame()) T976.ok = false;
  }
  var s = t976Snap(),
    o = T976;
  if (o.ok && sndOk("turn") && !(G.sandbox && sbFree())) {
    if (s.over && !o.over) {
      var w = G.win.over.w;
      /* the end scene plays it when it starts */
      if (!momHas("end")) setTimeout(function () {
        if (sndOk("turn")) uiSound(G.win.over.kind === "ally" || (G.win.over.cr && !crGpMe()) || (w && ctl(w)) ? "win" : "lose");
      }, 600);
    } else if (s.off && !o.off && !s.over) uiSound("lose");
    else if (!s.over) {
      if (s.turn > o.turn) uiSound("turn");
      else if (s.ph !== o.ph && s.ph) uiSound("phase", s.ph);
      if (!G.sandbox)
        actSeats().forEach(function (k) {
          var a = o.gold[k],
            b = s.gold[k];
          if (!ctl(k) || a === undefined || b === undefined || a === b) return;
          if (b > a) {
            /* coins under way: the sound plays when the first one lands */
            var cl = k === COIN.k ? coinLead() : 0;
            if (cl)
              setTimeout(function () {
                if (sndOk("turn")) uiSound("goldUp", b - a);
              }, cl);
            else if (PH[G.ph] !== "Setup" && o.ph !== "Setup") uiSound("goldUp", b - a);
          }
          else uiSound("goldDown");
        });
      actSeats().forEach(function (k) {
        if (o.ready[k] === undefined || o.ready[k] === s.ready[k]) return;
        if (ctl(k)) uiSound(s.ready[k] ? "lock" : "unlock");
        else if (s.ready[k]) uiSound("otherLock");
      });
      if (s.alli > o.alli) uiSound("ally");
      if (s.vote > o.vote) uiSound("vote");
    }
  }
  T976.ok = true;
  T976.ph = s.ph;
  T976.turn = s.turn;
  T976.gold = s.gold;
  T976.ready = s.ready;
  T976.alli = s.alli;
  T976.vote = s.vote;
  /* the win / lose sound waits until the last fight has been played */
  T976.over = s.over && !o.over && arBusy() ? o.over : s.over;
  T976.off = s.off;
}
(function () {
  var r0 = render;
  render = function () {
    var r = r0.apply(this, arguments);
    try {
      t976Check();
    } catch (e) {}
    return r;
  };
})();
window.RealmTurnSound = { check: t976Check, st: T976, snap: t976Snap };
