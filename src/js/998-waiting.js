/* ===== Who we are waiting for (Request IZ) =====
   After you lock in, the button names the kingdoms that are not ready yet: up to two by name on a wide screen, else colour dots
   and the count (always dots in Mobile mode, so the button keeps its size). The browser tab reads "Your turn!" while everyone is
   waiting for this player. */
var WTTL = { base: null };
function waitingOn() {
  if (!G || !multi() || !G.ready) return [];
  return humanSeats().filter(function (k) {
    return !G.ready[k];
  });
}
function waitLabel() {
  var b = document.getElementById("nextph");
  if (!b) return;
  if (b.title && b.dataset.wt) {
    b.title = "";
    delete b.dataset.wt;
  }
  if (!/^Waiting for others/.test(b.textContent)) return;
  var ks = waitingOn(),
    n = (/\(\d+\/\d+\)/.exec(b.textContent) || [""])[0];
  if (!ks.length) return;
  var names = ks.map(function (k) {
      return F[k].name;
    }),
    small = document.body.classList.contains("mob") || ks.length > 2;
  b.textContent = "";
  b.appendChild(mk("span", small ? "Waiting for " : "Waiting for", "wtx"));
  ks.forEach(function (k, i) {
    var d = mk("span", null, "wtd");
    d.style.background = F[k].c;
    b.appendChild(d);
    if (!small) b.appendChild(mk("span", names[i] + (i < ks.length - 1 ? ", " : ""), "wtn"));
  });
  b.appendChild(mk("span", " " + n, "wtc"));
  b.title = "Waiting for " + names.join(", ") + " to lock in.";
  b.dataset.wt = "1";
}
/* true while the game cannot go on without this player */
function tabNeedsMe() {
  if (!G || !UI || UI.screen !== "game" || !multi() || G.sandbox || (G.win && G.win.over) || document.body.classList.contains("spec")) return false;
  var me = NET.role === "guest" ? NET.seat : 1;
  if (isOff(me) && !crMe()) return false;
  if (G.rwin && (G.rwin.need || []).indexOf(me) >= 0 && !G.rwin.ok[me] && !fteOn(me, G.rwin.at)) return true;
  if ((G.battles || []).some(function (b) { return !b.done && b.pk && b.pk.o === me; })) return true;
  return waitingForMe();
}
function tabTitle() {
  if (WTTL.base === null) WTTL.base = document.title;
  var t = tabNeedsMe() ? "⏳ Your turn!" : WTTL.base;
  if (document.title !== t) document.title = t;
}
(function () {
  var nl0 = nextLabel;
  nextLabel = function () {
    var r = nl0.apply(this, arguments);
    try {
      waitLabel();
    } catch (e) {}
    return r;
  };
  var r0 = render;
  render = function () {
    var r = r0.apply(this, arguments);
    try {
      /* the small button of a sideways phone shows the same dots */
      var x = document.getElementById("nextph"),
        n = document.getElementById("mobl-next");
      if (x && n && x.dataset.wt && document.body.classList.contains("moblan") && n.innerHTML !== x.innerHTML) n.innerHTML = x.innerHTML;
      tabTitle();
    } catch (e) {}
    return r;
  };
  setInterval(function () {
    try {
      if (NET && (NET.role !== "solo" || document.title !== WTTL.base)) tabTitle();
    } catch (e) {}
  }, 1000);
})();
window.RealmWaiting = { on: waitingOn, label: waitLabel, needs: tabNeedsMe, title: tabTitle };
