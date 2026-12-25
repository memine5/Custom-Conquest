/* ===== Fight to the end (Request IZ): one press answers "Fight on" for the rest of a battle =====
   G.fte[seat] = {at, t}: this side fights on by itself in the battle at `at` this turn. The round menu still opens for the other
   sides; the host (or solo game) answers for such a seat with the normal `rwgo` once the round has been shown. Stop (in the arena
   title) brings the menu back. Other players never get to see it (snapshot). The button and the filter are in rwUI (700). */
function fteOn(o, at) {
  var x = G && G.fte && G.fte[o];
  return !!(x && x.at === at && x.t === G.turn && PH[G.ph] === "Combat");
}
function fteSet(k, at, on) {
  var b = bAt(at);
  if (!on) {
    if (G.fte) delete G.fte[k];
    return "";
  }
  if (!csOn() || G.cs !== "strike" || !b || b.done || b.sides.indexOf(k) < 0) return "That battle is not being fought.";
  G.fte = G.fte || {};
  G.fte[k] = { at: at, t: G.turn };
  return "";
}
/* the battle (space) one of my own seats fights to the end in, with that seat; null = none */
function fteMine() {
  if (!G || !G.fte) return null;
  var r = null;
  Object.keys(G.fte).forEach(function (o) {
    o = +o;
    if (r || !ctl(o) || !fteOn(o, G.fte[o].at)) return;
    var b = bAt(G.fte[o].at);
    if (b && !b.done && !xDone(b)) r = { o: o, at: b.at };
  });
  return r;
}
var FTE = { key: "", since: 0 };
/* answers the open round menu for the seats that fight to the end; waits until the round has been shown here (at most 20 s) */
function fteTick(now) {
  if (!G || NET.role === "guest" || !G.fte || !G.rwin) {
    FTE.key = "";
    return false;
  }
  var w = G.rwin,
    key = w.at + "|" + w.t;
  if (key !== FTE.key) {
    FTE.key = key;
    FTE.since = now;
  }
  var who = (w.need || []).filter(function (o) {
    return !w.ok[o] && fteOn(o, w.at);
  });
  if (!who.length || ((ABUSY || AQ.length) && now - FTE.since < 20000) || now - FTE.since < 500) return false;
  who.forEach(function (o) {
    applyIntent(o, { a: "rwgo", at: w.at });
  });
  commit();
  return true;
}
function fteStopBtn() {
  var m = fteMine(),
    hd = ARN && m && ARN.at === m.at ? ARN.root.querySelector(".arhd") : null,
    b = document.getElementById("ftestop");
  if (!hd) {
    if (b) b.remove();
    return;
  }
  if (b && b.parentNode === hd) return;
  if (b) b.remove();
  b = document.createElement("button");
  b.type = "button";
  b.id = "ftestop";
  b.textContent = document.body.classList.contains("mob") ? "✋ Stop" : "✋ Stop fighting on";
  b.title = "Fighting to the end. Press to choose again after each combat round.";
  b.addEventListener("click", function (e) {
    e.stopPropagation();
    var x = fteMine();
    if (x) perform({ a: "fte", as: x.o, at: x.at, on: false });
    fteStopBtn();
  });
  hd.appendChild(b);
}
(function () {
  var a0 = applyIntent;
  applyIntent = function (from, it) {
    if (G && it && it.a === "fte") {
      var k = from || +it.as || acting;
      if (!from && !ctl(k)) return "That faction is played by someone else.";
      return fteSet(k, +it.at, !!it.on);
    }
    return a0.apply(this, arguments);
  };
  var s0 = snapshot;
  snapshot = function (forSeat) {
    var s = s0.apply(this, arguments);
    if (forSeat && s && s.G && s.G.fte) {
      if (s.G === G) s.G = Object.assign({}, G);
      var mine = G.fte[forSeat];
      s.G.fte = {};
      if (mine) s.G.fte[forSeat] = mine;
    }
    return s;
  };
  var np0 = nextPhase;
  nextPhase = function () {
    var r = np0.apply(this, arguments);
    if (G && G.fte && PH[G.ph] !== "Combat") delete G.fte;
    return r;
  };
  setInterval(function () {
    try {
      if (!G || !G.fte) {
        if (document.getElementById("ftestop")) fteStopBtn();
        return;
      }
      fteTick(Date.now());
      if (perfGame()) fteStopBtn();
    } catch (e) {}
  }, 400);
})();
window.RealmFightOn = { on: fteOn, tick: fteTick, mine: fteMine, stop: fteStopBtn, ui: function () { return rwUI(); }, snap: function (k) { return snapshot(k); }, run: function () { return strikeRun(); }, now: FTE };
