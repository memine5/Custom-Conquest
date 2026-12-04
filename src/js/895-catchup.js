/* ===== Catch-up mechanics (lobby: Customise rules > Catch-up). Underdog income and Bounty on the leader are on by default. ===== */
/* standing = the same score the capital art uses; "behind" = 10%+ under the players' average, "leader" = 10%+ over it.
   Every bonus is 1 at a 10% gap and reaches its full value at a 30% gap. */
function cuOn(key) {
  return !!(G && !G.sandbox && G.catchup && G.catchup[key]);
}
function cuSnap() {
  var seats = actSeats().filter(function (k) {
      return !isOff(k);
    }),
    sc = {},
    tot = 0;
  seats.forEach(function (k) {
    sc[k] = cityScore(k);
    tot += sc[k];
  });
  var avg = seats.length ? tot / seats.length : 0,
    gap = {};
  seats.forEach(function (k) {
    gap[k] = avg > 0 ? (avg - sc[k]) / avg : 0;
  });
  return { gap: gap };
}
function cuScale(g, full) {
  if (!(g >= 0.1)) return 0;
  var t = Math.min(1, (g - 0.1) / 0.2);
  return Math.max(1, Math.round(1 + (full - 1) * t));
}
function cuBehind(S, k) {
  return S.gap[k] !== undefined && S.gap[k] >= 0.1 ? S.gap[k] : 0;
}
function cuLeader(S) {
  var best = 0,
    bg = 0;
  Object.keys(S.gap).forEach(function (k) {
    if (-S.gap[k] >= 0.1 && -S.gap[k] > bg) {
      bg = -S.gap[k];
      best = +k;
    }
  });
  return best ? { k: best, lead: bg } : null;
}
function cuIncome(S, k) {
  if (!cuOn("cu1")) return 0;
  var g = cuBehind(S, k),
    b = cuScale(g, G.catchup.cu1n || 5);
  if (b > 0) log(F[k].name + " is behind and collects " + b + "g of catch-up income.");
  return b;
}
/* the catch-up bonuses a kingdom has right now, for the Players card */
function cuLine(k) {
  if (!G || G.sandbox || !G.catchup) return "";
  var S = cuSnap(),
    out = [],
    g = cuBehind(S, k);
  if (g) {
    if (cuOn("cu1")) out.push("+" + cuScale(g, G.catchup.cu1n || 5) + "g income");
    if (cuOn("cu2")) out.push((G.catchup.cu2n || 1) + " extra draw" + ((G.catchup.cu2n || 1) === 1 ? "" : "s"));
    if (cuOn("cu3")) out.push("home defence up to " + cuScale(g, G.catchup.cu3n || 5) + "g");
    return out.length ? "Underdog: " + out.join(", ") : "";
  }
  var ld = cuLeader(S);
  if (ld && ld.k === k && cuOn("cu4")) return "Leader: bounty " + cuScale(ld.lead, G.catchup.cu4n || 10) + "g";
  return "";
}
/* extra draws for a kingdom that is behind */
(function () {
  var dp = drawPhase;
  drawPhase = function () {
    var S = cuOn("cu2") ? cuSnap() : null,
      r = dp.apply(this, arguments);
    if (!S) return r;
    var n = G.catchup.cu2n || 1,
      C = ensureCards();
    [1, 2, 3, 4].forEach(function (k) {
      if (isOff(k) || !cuBehind(S, k)) return;
      var d = deckById(C.deck[k]),
        noEv = !d || d.kind === "none",
        got = 0;
      /* No deck players draw only the base Treasure count: no catch-up extras */
      for (var i = 0; i < n && !noEv; i++) {
        if (!noEv && C.hand[k].length < hmax(k)) {
          if (drawFor(k, 1)) got++;
        } else if (!G.noCards && !G.dtreas) {
          var T = ensureTr();
          if (T.hand[k].length >= tmax(k)) break;
          tDraw(k);
          got++;
        } else break;
      }
      if (got) log(F[k].name + " is behind and draws " + got + " extra card" + (got === 1 ? "" : "s") + ".");
    });
    return r;
  };
})();
/* home defence: a kingdom that is behind gains 1g for each of its units killed on its own homeland (capped per round) */
(function () {
  var dh = dealHit;
  dealHit = function (x, t, res, amt) {
    var wasD = !!(t && (t.dead || t.cd)),
      r = dh.apply(this, arguments);
    try {
      if (
        cuOn("cu3") &&
        !wasD &&
        t &&
        t.dead &&
        !t.ph &&
        !t.dice &&
        x &&
        x.u &&
        t.owner >= 1 &&
        t.owner <= 4 &&
        x.u.owner !== t.owner &&
        cells[t.at] &&
        cells[t.at].t === "home" + t.owner
      ) {
        var C3 = (G.catchup.hd = G.catchup.hd || { turn: 0, paid: [0, 0, 0, 0, 0] });
        if (C3.turn !== G.turn) {
          C3.turn = G.turn;
          C3.paid = [0, 0, 0, 0, 0];
        }
        var cap = cuScale(cuBehind(cuSnap(), t.owner), G.catchup.cu3n || 5);
        if (C3.paid[t.owner] < cap) {
          C3.paid[t.owner]++;
          G.gold[t.owner] += 1;
          log(F[t.owner].name + " is behind and gains 1g of home defence.");
        }
      }
    } catch (e) {}
    return r;
  };
})();
/* bounty: beat the leader in a fight over one of their spaces */
(function () {
  var st = settle;
  settle = function (b) {
    var was = !!(b && b.done),
      pre = b && !was && cuOn("cu4") ? cuSnap() : null,
      r = st.apply(this, arguments);
    try {
      if (pre && b.done && !b.cuB) {
        b.cuB = 1;
        var L = cuLeader(pre),
          c = cells[b.at];
        if (L && c && c.owner === L.k && (b.all || []).indexOf(L.k) >= 0 && b.sides.indexOf(L.k) < 0) {
          var amt = cuScale(L.lead, G.catchup.cu4n || 10);
          b.sides.forEach(function (w) {
            if (w >= 1 && w <= 4 && foe(w, L.k) && amt > 0) {
              G.gold[w] += amt;
              log(F[w].name + " takes " + c.name + " from the leader and collects a " + amt + "g bounty.");
            }
          });
        }
      }
    } catch (e) {}
    return r;
  };
})();
/* a small tag in the Players panel */
function cuTag(q) {
  var s = document.createElement("span");
  if (!G || G.sandbox || !G.catchup || !Object.keys(G.catchup).length) return s;
  try {
    var S = cuSnap();
    if (S.gap[q] >= 0.1) {
      s.textContent = "Behind";
      s.className = "cutag";
    } else if (-S.gap[q] >= 0.1) {
      s.textContent = "Leader";
      s.className = "cutag culdr";
    }
  } catch (e) {}
  return s;
}
