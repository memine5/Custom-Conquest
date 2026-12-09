/* ===== statuses: negative and positive keywords derived from the flags units already carry ===== */
var STATUS = {
  Frozen: { ic: "🧊", kind: "neg", t: "Can’t move." },
  Slowed: { ic: "🐌", kind: "neg", t: "−1 move." },
  Blighted: { ic: "🥀", kind: "neg", t: "Durable units don’t heal." },
  Silenced: { ic: "🔇", kind: "neg", t: "Its keywords are disabled." },
  Bribed: { ic: "💰", kind: "neg", t: "Can’t rejoin the battle." },
  Delirious: { ic: "🌀", kind: "neg", t: "Neutral: can’t move and anyone can attack it." },
};
/* [{n: name, left: turns remaining or 0 while it lasts without a set end}] */
function statusInfo(u) {
  var o = [],
    T = G && G.turn;
  if (!u || u.dead) return o;
  function A(n, left) {
    for (var i = 0; i < o.length; i++) if (o[i].n === n) return void (left > o[i].left && (o[i].left = left));
    o.push({ n: n, left: left || 0 });
  }
  if (u.stuck === T || u.unr === T) A("Frozen", 1);
  try {
    ((G.fx && G.fx.wells) || []).forEach(function (w) {
      if (w.q === u.owner && u.bt === w.t && u.def !== "castle" && (T === w.t || T === w.t + 1)) A("Frozen", w.t + 2 - T);
    });
  } catch (e) {}
  if (u.enf === T) A("Slowed", 1);
  if (u.blt === T) A("Blighted", 1);
  if (u.sil) A("Silenced", 0);
  if (u.brb === T) A("Bribed", 1);
  if (u.dlr) A("Delirious", Math.max(1, (u.dlr.until || T) - T + 1));
  return o;
}
function unitStatuses(u) {
  return statusInfo(u).map(function (x) {
    return x.n;
  });
}
function hasStatus(u, n) {
  return unitStatuses(u).indexOf(n) >= 0;
}
var SUPN = "\u2070\u00b9\u00b2\u00b3\u2074\u2075\u2076\u2077\u2078\u2079";
function supNum(n) {
  return String(n)
    .split("")
    .map(function (d) {
      return SUPN.charAt(+d);
    })
    .join("");
}
/* chips in every unit list, after the other badges; the old Frozen badge is replaced */
(function () {
  var b0 = unitBadges;
  unitBadges = function (u, v) {
    var b = b0.apply(this, arguments).filter(function (x) {
      return x.c !== "stuck";
    });
    statusInfo(u).forEach(function (x) {
      b.push({ c: STATUS[x.n].kind, t: x.n, s: STATUS[x.n].ic, n: x.left, tip: x.n + ": " + STATUS[x.n].t });
    });
    return b;
  };
  var f0 = unitFxList;
  unitFxList = function (u) {
    var o = f0.apply(this, arguments).filter(function (x) {
      return !STATUS[x[1]];
    });
    statusInfo(u).forEach(function (x) {
      o.push([STATUS[x.n].ic + (x.left ? supNum(x.left) : ""), x.n, STATUS[x.n].t]);
    });
    return o;
  };
  /* the remaining turns sit on the icon's top corner; no number = no set end */
  var e0 = badgeEls;
  badgeEls = function (u, v) {
    var bs = unitBadges(u, v);
    return bs.map(function (bd) {
      var e = mk("span", null, "upb up-" + bd.c);
      e.title = bd.tip || bd.t;
      if (STATUS[bd.t] && bd.s) {
        var ic = mk("span", bd.s, "stic");
        if (bd.n) ic.appendChild(mk("span", String(bd.n), "stn"));
        e.appendChild(ic);
        e.appendChild(document.createTextNode(" " + bd.t));
      } else e.textContent = badgeLabel(bd);
      return e;
    });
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
window.RealmStatus = { statusInfo: statusInfo, badgeEls: function (u, v) { return badgeEls(u, v); }, unitStatuses: unitStatuses, hasStatus: hasStatus, STATUS: STATUS };
