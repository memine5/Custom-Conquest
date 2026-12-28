/* ===== Boss race (Request JT) =====
   Win condition `w_race` (G.win.m.race = the last turn). Points in G.win.race[seat], counted from bossRewards (998-world-bosses):
   a lair boss 1, the Worldbound boss 2, or 1 while it hunts a player. The winner is picked at the end of the last turn (winCheck, 160).
   Lair bosses return after RACERET turns instead of 5. */
var RACERET = 3;
WSET.splice(WSET.length - 1, 0, {
  k: "w_race",
  t: "Boss race",
  d: "Beat bosses to score points. A lair boss is worth 1 point, the Worldbound boss 2, or 1 while it hunts a player. The most points after this many turns wins, and gold breaks ties. Lair bosses return after 3 turns instead of 5. Needs World bosses or the Worldbound boss.",
  def: false,
  n: "w_race_n",
  nl: "turns",
  v: 12,
  min: 3,
  max: 50,
  chg: function (on) {
    if (on) raceNeed(NET.lobby.set);
  },
});
/* a race without bosses can't be won: switch World bosses on */
function raceNeed(set) {
  if (set.w_race && !set.bosses && !set.bigboss) set.bosses = true;
}
["bosses", "bigboss"].forEach(function (k) {
  LSET.filter(function (o) {
    return o.k === k;
  })[0].chg = function () {
    raceNeed(NET.lobby.set);
  };
});
function raceOn() {
  return !!(G && G.win && G.win.m && G.win.m.race);
}
function racePts(k) {
  return (G && G.win && G.win.race && G.win.race[k]) || 0;
}
function racePoint(k, L, hunting) {
  if (!raceOn() || G.win.over || !isSeat(k)) return;
  var n = L.big && !hunting ? 2 : 1;
  G.win.race = G.win.race || seatArr(0);
  G.win.race[k] = racePts(k) + n;
  log(F[k].name + " scores " + n + " boss point" + (n === 1 ? "" : "s") + " (" + G.win.race[k] + " in total).");
}
function raceOrder(ks) {
  return ks.slice().sort(function (a, b) {
    return racePts(b) - racePts(a) || G.gold[b] - G.gold[a] || spaceScore(b) - spaceScore(a);
  });
}
/* the kingdom that leads on points alone, 0 = nobody does */
function raceLead() {
  var o = raceOrder(actSeats());
  return o.length && racePts(o[0]) && racePts(o[0]) > racePts(o[1]) ? o[0] : 0;
}
function raceEnd(ks) {
  var w = raceOrder(ks)[0];
  if (!w) return;
  var n = racePts(w);
  winEnd(w, "most boss points after turn " + G.win.m.race + " (" + n + " point" + (n === 1 ? "" : "s") + ", " + G.gold[w] + "g).", "race");
}
function raceBar(k) {
  var ld = raceOrder(actSeats())[0],
    me = isSeat(k) && !isOff(k);
  return (
    "Boss points: " +
    (me ? "you " + racePts(k) : "") +
    (ld && ld !== k && (!me || racePts(ld) > racePts(k)) ? (me ? " (leader " : "leader ") + F[ld].name + " " + racePts(ld) + (me ? ")" : "") : "") +
    " · Turn " +
    Math.min(G.turn, G.win.m.race) +
    "/" +
    G.win.m.race
  );
}
(function () {
  var s0 = startLobby;
  startLobby = function () {
    if (NET.lobby && NET.lobby.set && NET.role !== "guest") raceNeed(NET.lobby.set);
    return s0.apply(this, arguments);
  };
})();
window.RealmRace = { point: racePoint, pts: racePts, lead: raceLead, end: raceEnd, ret: RACERET };
