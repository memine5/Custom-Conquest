/* ===== statuses: negative and positive keywords derived from the flags units already carry ===== */
var STATUS = {
  Frozen: { ic: "🧊", kind: "neg", t: "Can’t move this turn." },
  Slowed: { ic: "🐌", kind: "neg", t: "−1 to its move score this turn." },
  Blighted: { ic: "🥀", kind: "neg", t: "Durable units don’t heal this turn." },
  Silenced: { ic: "🔇", kind: "neg", t: "Its keywords are disabled." },
  Bribed: { ic: "💰", kind: "neg", t: "Can’t rejoin the battle this turn." },
  Delirious: { ic: "🌀", kind: "neg", t: "Neutral: can’t move and anyone can attack it." },
};
function unitStatuses(u) {
  var o = [],
    T = G && G.turn;
  if (!u || u.dead) return o;
  function A(n) {
    if (o.indexOf(n) < 0) o.push(n);
  }
  if (u.stuck === T || u.unr === T) A("Frozen");
  try {
    ((G.fx && G.fx.wells) || []).forEach(function (w) {
      if (w.q === u.owner && u.bt === w.t && u.def !== "castle" && (T === w.t || T === w.t + 1)) A("Frozen");
    });
  } catch (e) {}
  if (u.enf === T) A("Slowed");
  if (u.blt === T) A("Blighted");
  if (u.sil) A("Silenced");
  if (u.brb === T) A("Bribed");
  if (u.dlr) A("Delirious");
  return o;
}
function hasStatus(u, n) {
  return unitStatuses(u).indexOf(n) >= 0;
}
/* chips in every unit list, after the other badges; the old Frozen badge is replaced */
(function () {
  var b0 = unitBadges;
  unitBadges = function (u, v) {
    var b = b0.apply(this, arguments).filter(function (x) {
      return x.c !== "stuck";
    });
    unitStatuses(u).forEach(function (n) {
      b.push({ c: STATUS[n].kind, t: n, s: STATUS[n].ic, tip: n + ": " + STATUS[n].t });
    });
    return b;
  };
  var f0 = unitFxList;
  unitFxList = function (u) {
    var o = f0.apply(this, arguments).filter(function (x) {
      return !STATUS[x[1]];
    });
    unitStatuses(u).forEach(function (n) {
      o.push([STATUS[n].ic, n, STATUS[n].t]);
    });
    return o;
  };
})();
(function () {
  var g = GTERMS;
  Object.keys(STATUS).forEach(function (n) {
    var s = STATUS[n];
    if (n === "Frozen") return;
    g.push([n, "A " + (s.kind === "neg" ? "negative" : "positive") + " status. " + s.t]);
  });
})();
window.RealmStatus = { unitStatuses: unitStatuses, hasStatus: hasStatus, STATUS: STATUS };
