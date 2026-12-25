/* ===== Battle and dice sounds (request CD): the hooks =====
   Wrappers on the arena functions that already draw each moment (905 / 913 / 330 / 700), gated by the "battle" kind in Settings.
   Everyone hears the battle sounds. They also play with reduced motion (the pictures' timing is then 0, so the sounds play at once).
   Each wrapper is in a try/catch so a sound problem can never stop a battle. */
var BTH = { played: false, menu: "" };
function bthOk() {
  return sndOk("battle");
}
function bthPlay() {
  try {
    if (bthOk()) btSound.apply(null, arguments);
  } catch (e) {}
}
/* arena opens for a battle (not for the castle or dungeon scenes): a war drum */
(function () {
  var a0 = arShell;
  arShell = function (at, title) {
    var r = a0.apply(this, arguments);
    if (typeof title === "string" && title.indexOf("Battle of") >= 0) bthPlay("open");
    return r;
  };
})();
/* dice: a rattle while the numbers flip, the landing clatter and one clink per hit */
(function () {
  var a0 = arRolls;
  arRolls = function (at, rs, nf) {
    var r = a0.apply(this, arguments);
    try {
      if (ARN && rs && rs.length && bthOk()) {
        var hits = 0,
          side = 6;
        rs.forEach(function (x) {
          if (x.hit) hits++;
          if (x.s > side) side = x.s;
        });
        btSound("dice", rs.length, side, reduceMo() || nf ? 0 : 750, hits);
      }
    } catch (e) {}
    return r;
  };
})();
/* an attack: the swing and the impact at the picture's own lead time */
function bthAttack(h, lead) {
  var id = h.ad === "guardian" && window.RealmBashFx && RealmBashFx.guardKind ? RealmBashFx.guardKind(h.au) : h.ad,
    weight = (h.a || 1) > 1 || h.k ? 2 : 1;
  bthPlay("attack", sndFamily(id), weight, lead, !!SNDBTELITE[id]);
}
(function () {
  var b0 = bfxPlay;
  bfxPlay = function (h, Atk, T, sp) {
    var r = b0.apply(this, arguments);
    if (r) {
      BTH.played = true;
      try {
        bthAttack(h, r.lead);
      } catch (e) {}
    }
    return r;
  };
  var h0 = arHit;
  arHit = function (h, sp) {
    BTH.played = false;
    var r = h0.apply(this, arguments);
    try {
      /* no unit animation for this attacker: a plain hit (and the same under reduced motion, where there is none) */
      var hasT = ARN && h && (ARN.tok[h.to + "|" + h.td + (h.tu ? "#" + h.tu : "")] || ARN.tok[h.to + "|" + h.td]);
      if (hasT && !BTH.played && !h.ic && !h.ph) bthAttack(h, reduceMo() ? 0 : 200 / (sp || 1));
    } catch (e) {}
    return r;
  };
})();
/* a unit dies: a low pop, castles and big units rumble */
(function () {
  var d0 = arDie;
  arDie = function (T, sp) {
    try {
      var id = T && T.e ? T.e.d : "";
      bthPlay("die", !!(T && T.e && (T.e.el || sndFamily(id) === "siege" || sndFamily(id) === "dragon")));
    } catch (e) {}
    return d0.apply(this, arguments);
  };
})();
/* retreat roll: rattle, then the result 100 ms after the numbers settle */
(function () {
  var r0 = arenaRetreat;
  arenaRetreat = function (b, R, cb) {
    try {
      if (bthOk()) {
        var fast = reduceMo(),
          ms = fast ? 0 : 800;
        btSound("retreatRoll", ms);
        setTimeout(
          function () {
            if (!bthOk()) return;
            var win = R.rr || R.r1 + R.f1 >= R.r2 + R.f2;
            btSound(win ? "retreatWin" : "retreatFail");
          },
          ms + 100,
        );
      }
    } catch (e) {}
    return r0.apply(this, arguments);
  };
})();
/* castle captured: gate crash, drums, then a fanfare for the new owner / a sour note for the old one */
(function () {
  var c0 = arCastle;
  arCastle = function (at, A, cb) {
    try {
      var n = G.units.filter(function (u) {
        return u.at === at && !u.dead && u.owner === A.n && !isCastle(u);
      }).slice(0, 8).length;
      bthPlay("castle", ctl(A.n) ? "new" : ctl(A.o) ? "old" : "other", 500 + n * 130 + 850);
    } catch (e) {}
    return c0.apply(this, arguments);
  };
  var g0 = arDungeon;
  arDungeon = function (x, cb) {
    bthPlay("dungeon");
    return g0.apply(this, arguments);
  };
})();
/* battle summary bar: paper rustle, a lift if I won, a low note if I lost */
(function () {
  var s0 = showSum;
  showSum = function (b, sm, cb) {
    try {
      if (bthOk()) {
        var ws = (sm && (sm.wins || [sm.win]) || []).filter(function (o) {
            return o && F[o];
          }),
          all = (sm && sm.all) || [],
          mine = seatKs().filter(ctl),
          took = mine.some(function (o) {
            return all.indexOf(o) >= 0 || ws.indexOf(o) >= 0;
          }),
          win = ws.some(ctl) ? true : took ? false : null;
        btSound("summary", win);
      }
    } catch (e) {}
    return s0.apply(this, arguments);
  };
})();
/* the round menu (Fight on / Retreat / Reinforce) appears for a seat I control: a short horn */
(function () {
  var w0 = rwUI;
  rwUI = function () {
    var r = w0.apply(this, arguments);
    try {
      var w = G && UI && UI.screen === "game" && G.rwin ? G.rwin : null,
        bar = document.getElementById("rwbar"),
        key = "";
      if (w && bar && !bar.hidden) {
        var mine = (w.need || []).filter(function (o) {
          return ctl(o) && !w.ok[o] && !fteOn(o, w.at);
        });
        if (mine.length) key = w.at + "|" + w.t;
      }
      if (key && key !== BTH.menu) bthPlay("menu");
      BTH.menu = key;
    } catch (e) {}
    return r;
  };
})();
/* test hooks: the wrapped functions */
window.RealmBattleSound = {
  st: BTH,
  play: btSound,
  family: sndFamily,
  snd: SNDBT,
  shell: function (a, t, l) { return arShell(a, t, l); },
  rolls: function (a, r, n) { return arRolls(a, r, n); },
  hit: function (h, sp) { return arHit(h, sp); },
  die: function (T, sp) { return arDie(T, sp); },
  retreat: function (b, R, cb) { return arenaRetreat(b, R, cb); },
  castle: function (a, A, cb) { return arCastle(a, A, cb); },
  dungeon: function (x, cb) { return arDungeon(x, cb); },
  sum: function (b, sm, cb) { return showSum(b, sm, cb); },
  menu: function () { return rwUI(); },
};
