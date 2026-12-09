/* ===== "Everyone's ready, waiting for you" popup + chime (online only) =====
   Shown (same banner style as the phase banner) when every other player has locked in for the next
   phase and you haven't. Once more after 30 s if you still haven't. */
var RNUDGE = { sig: "", at: 0, again: 0 };
function readyChime() {
  uiChime("ready");
}
/* true when everyone else is locked in and you are not */
function waitingForMe() {
  if (!G || !multi() || G.sandbox || !G.ready) return false;
  var me = NET.role === "guest" ? NET.seat : 1,
    others = humanSeats().filter(function (k) {
      return k !== me;
    });
  return (
    !!others.length &&
    !G.ready[me] &&
    others.every(function (k) {
      return G.ready[k];
    })
  );
}
function readyNudge() {
  if (!UI || UI.screen !== "game" || !waitingForMe()) {
    RNUDGE.sig = "";
    return;
  }
  var sig = G.turn + "|" + G.ph + "|" + (G.cs || "") + "|" + (G.ms || ""),
    now = Date.now();
  if (sig !== RNUDGE.sig) {
    RNUDGE = { sig: sig, at: now, again: 0 };
  } else if (!RNUDGE.again && now - RNUDGE.at > 30000) {
    RNUDGE.again = 1;
  } else return;
  polBanner("⏳  Everyone’s ready", "Waiting for you");
  readyChime();
}
(function () {
  var r0 = render;
  render = function () {
    var r = r0.apply(this, arguments);
    try {
      readyNudge();
    } catch (e) {}
    return r;
  };
  setInterval(function () {
    try {
      if (G) readyNudge();
    } catch (e) {}
  }, 5000);
})();
