/* ===== Bots retreat from lost battles (Request CW) =====
   Easy never retreats. Normal pulls back when its side is under half the enemy's strength, Hard when it is under
   three quarters (but never from its capital or a castle). The bot joins the round menu only when it wants out. */
var BOTRET = { normal: 0.5, hard: 0.75 };
function botRetreat(b, k) {
  var lv = botLevel(k),
    thr = BOTRET[lv];
  if (!thr || !isBot(k) || b.done || b.round < 1) return -1;
  var inb = inB(b),
    mine = inb.filter(function (u) {
      return u.owner === k || allied(k, u.owner);
    }),
    foes = inb.filter(function (u) {
      return foe(k, u.owner);
    });
  if (!mine.length || !foes.length) return -1;
  var ep = botPow(foes);
  if (!(botPow(mine) < thr * ep)) return -1;
  if (
    lv === "hard" &&
    (cells[b.at].cap === k ||
      castlesOf(k).some(function (u) {
        return u.at === b.at;
      }))
  )
    return -1;
  var op = retreatOptions(b, k);
  if (!op.length) return -1;
  if (lv === "hard") {
    var h = homeIdx(k),
      d = {},
      q = [];
    if (h >= 0) {
      d[h] = 0;
      q.push(h);
      for (var i = 0; i < q.length; i++)
        cells[q[i]].nb.forEach(function (w) {
          if (d[w] === undefined) {
            d[w] = d[q[i]] + 1;
            q.push(w);
          }
        });
      op = op.slice().sort(function (a, c) {
        return (d[a] === undefined ? 99 : d[a]) - (d[c] === undefined ? 99 : d[c]);
      });
    }
  }
  return op[0];
}
(function () {
  var rn0 = rwNeed;
  rwNeed = function (b) {
    var r = rn0.apply(this, arguments);
    if (!G || !G.bot || b.done || b.rs) return r;
    (b.sides || []).forEach(function (o) {
      if (isBot(o) && r.indexOf(o) < 0 && botRetreat(b, o) >= 0) r = r.concat([o]);
    });
    return r;
  };
})();
/* the bots' answers to an open round menu: retreat when they want to, otherwise fight on */
function botRound() {
  var R = G.rwin,
    did = false;
  if (!R) return false;
  (R.need || []).forEach(function (o) {
    if (!isBot(o) || R.ok[o]) return;
    var b = bAt(R.at),
      dest = b ? botRetreat(b, o) : -1,
      e = dest >= 0 ? applyIntent(o, { a: "retreat", at: R.at, dest: dest }) : "x";
    if (e) e = applyIntent(o, { a: "rwgo", at: R.at });
    if (!e) did = true;
  });
  return did;
}
function botOwesRound() {
  var R = G && G.rwin;
  return !!(
    R &&
    (R.need || []).some(function (o) {
      return isBot(o) && !R.ok[o];
    })
  );
}
