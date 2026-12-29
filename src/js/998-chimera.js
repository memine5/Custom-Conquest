/* ===== The Chimera (Request DA stage 2): an elite built with points. =====
   Starts as 1d20 / 1 move / 1 HP. When recruited the owner spends 20 points (+1 HP = 1, +1 die = 3, +1 move = 2, a keyword = 2,
   3 for Flying / First strike / Powerful attack). After it wins a battle up to 5 points can be moved to other stats.
   u.cb = { hp, dice, mv, kws[] } (lowercase keyword names), u.cbn = 'new' | 'respec' while a build is waiting. */
var CHPOOL = 20,
  CHRES = 5,
  CHMAX = { hp: 10, dice: 5, mv: 4 },
  CHBAD = { "one per game": 1, durable: 1, transportation: 1, seaborne: 1, "manned guns": 1, capturable: 1, "place pieces": 1, unstable: 1 };
function chKws() {
  var seen = {},
    out = [];
  roster().forEach(function (d) {
    if (d.elite) return;
    d.kw.forEach(function (x) {
      var n = x.n.toLowerCase();
      if (seen[n] || /^d\d+$/.test(n) || /^the /.test(n) || CHBAD[n]) return;
      seen[n] = 1;
      out.push({ n: n, t: x.n, d: x.d || "", c: n === "flying" || n === "first strike" || n === "powerful attack" ? 3 : 2 });
    });
  });
  return out;
}
function chKwCost(n) {
  var l = chKws().filter(function (x) {
    return x.n === n;
  })[0];
  return l ? l.c : 0;
}
function chCost(b) {
  var c = b.hp - 1 + (b.dice - 1) * 3 + (b.mv - 1) * 2;
  b.kws.forEach(function (n) {
    c += chKwCost(n);
  });
  return c;
}
function chMoved(o, b) {
  var c = Math.max(0, o.hp - b.hp) + Math.max(0, o.dice - b.dice) * 3 + Math.max(0, o.mv - b.mv) * 2;
  o.kws.forEach(function (n) {
    if (b.kws.indexOf(n) < 0) c += chKwCost(n);
  });
  return c;
}
/* the HP a unit heals back to at the end of Conquest: a built Chimera has its own, everyone else the roster HP (or less) */
function chBaseHp(u, d) {
  if (u && u.def === "chimera" && u.cb) return u.cb.hp;
  return Math.min(d ? d.hp : 1, u.mhp || (d ? d.hp : 1));
}
/* the move a unit has before cards and statuses: a built Chimera has its own, everyone else the roster move */
function chMove(u) {
  if (u && u.def === "chimera" && u.cb) return u.cb.mv;
  if (u && u.def === "abomination" && u.ab) return u.ab.mv;
  var d = u && def(u.def);
  return d ? d.move : 0;
}
/* the unit popup shows what the Chimera was built with: its HP, dice and move, and the keywords it picked */
function chTipDef(u, d) {
  if (!u || u.def !== "chimera" || !u.cb) return d;
  var kws = window.RealmKW ? window.RealmKW() : [],
    o = {};
  for (var q in d) o[q] = d[q];
  o.hp = u.cb.hp;
  o.move = u.cb.mv;
  o.dmg = u.cb.dice + "d20";
  o.kw = (d.kw || []).concat(
    u.cb.kws.map(function (x) {
      var t = kws.filter(function (z) {
        return z[0].toLowerCase() === x;
      })[0];
      return { n: x.replace(/\b\w/g, function (c) { return c.toUpperCase(); }), d: t ? t[1] : "" };
    }),
  );
  return o;
}
function chimeras(k) {
  return G
    ? G.units.filter(function (u) {
        return !u.dead && !u.cd && u.def === "chimera" && (k === undefined || u.owner === k);
      })
    : [];
}
function doChimera(k, it) {
  var u = chimeras(k).filter(function (x) {
    return x.id === +it.uid;
  })[0];
  if (!u || !u.cbn) return "That Chimera has nothing to build.";
  if (it.skip) {
    if (u.cbn === "new") return "Spend the points to build the Chimera.";
    delete u.cbn;
    return "";
  }
  var ok = chKws().map(function (x) {
      return x.n;
    }),
    b = {
      hp: Math.round(+it.hp),
      dice: Math.round(+it.dice),
      mv: Math.round(+it.mv),
      kws: (Array.isArray(it.kws) ? it.kws : []).filter(function (n, i, a) {
        return ok.indexOf(n) >= 0 && a.indexOf(n) === i;
      }),
    };
  if (!(b.hp >= 1 && b.hp <= CHMAX.hp && b.dice >= 1 && b.dice <= CHMAX.dice && b.mv >= 1 && b.mv <= CHMAX.mv)) return "Those stats are out of range.";
  if (chCost(b) > CHPOOL) return "The Chimera has " + CHPOOL + " points to spend.";
  var o = u.cb || { hp: 1, dice: 1, mv: 1, kws: [] };
  if (u.cbn === "respec" && chMoved(o, b) > CHRES) return "You can move up to " + CHRES + " points.";
  u.cb = b;
  u.mhp = b.hp;
  u.hp = u.cbn === "new" ? b.hp : Math.min(b.hp, (u.hp || 1) + Math.max(0, b.hp - o.hp));
  if (u.id < 0) u.left = 0;
  else if (u.cbn === "new") u.left = mvOf(u);
  else u.left = Math.min(u.left || 0, mvOf(u));
  log(F[k].name + "’s Chimera is " + (u.cbn === "new" ? "built" : "rebuilt") + ": " + b.dice + "d20, " + b.mv + " move, " + b.hp + " HP" + (b.kws.length ? ", " + b.kws.join(", ") : "") + ".");
  delete u.cbn;
  abNote("chimera", { at: u.at, o: u.owner, d: u.def });
  return "";
}
(function () {
  var a0 = applyIntent;
  applyIntent = function (from, it) {
    if (G && it && it.a === "chimera") return doChimera(from || +it.as || acting, it);
    return a0.apply(this, arguments);
  };
  var db0 = doBuy;
  doBuy = function (id, k, z) {
    var r = db0.apply(this, arguments);
    if (!r && id === "chimera") {
      var u = chimeras(k)
        .filter(function (x) {
          return !x.cb;
        })
        .pop();
      if (u) {
        u.cb = { hp: 1, dice: 1, mv: 1, kws: [] };
        u.cbn = "new";
      }
    }
    return r;
  };
  var mv0 = mvOf;
  mvOf = function (u) {
    if (u && u.def === "chimera" && u.cb) {
      var m = u.cb.mv;
      return m;
    }
    return mv0.apply(this, arguments);
  };
  var kw0 = kw;
  kw = function (u, k) {
    if (u && u.def === "chimera" && u.cb && u.cb.kws.indexOf(k) >= 0 && !(hasSt(u, "Silenced") && !SILKEEP[k])) return true;
    return kw0.apply(this, arguments);
  };
  var st0 = settle;
  settle = function (b) {
    var was = b.done,
      r = st0.apply(this, arguments);
    if (!was && b.done) {
      var win = b.sum && b.sum.win;
      if (win)
        chimeras(win).forEach(function (u) {
          if (u.at === b.at && u.cb && !u.cbn) {
            u.cbw = 1;
            log(F[win].name + "’s Chimera can move up to " + CHRES + " points in the next Draw phase.");
          }
        });
    }
    return r;
  };
})();
/* the rebuild after a win opens when the next Draw phase starts */
(function () {
  var dp = drawPhase;
  drawPhase = function () {
    try {
      if (G)
        chimeras().forEach(function (u) {
          if (u.cbw && u.cb && !u.cbn) {
            u.cbn = "respec";
            delete u.cbw;
          }
        });
    } catch (e) {}
    return dp.apply(this, arguments);
  };
})();
/* the build panel */
var CHD = null;
function chDraw(bar, u, k) {
  var d = CHD,
    cost = chCost(d),
    o = u.cb || { hp: 1, dice: 1, mv: 1, kws: [] },
    moved = u.cbn === "respec" ? chMoved(o, d) : 0,
    left = CHPOOL - cost;
  bar.innerHTML = "";
  var hd = mk("div", null, "pkhd");
  hd.appendChild(mk("b", "👹 " + (u.chm && NET.role === "solo" ? F[u.chm].name + ": " : "") + (u.cbn === "new" ? "Build the Chimera" : "Rebuild the Chimera")));
  hd.appendChild(
    mk(
      "span",
      u.cbn === "new" ? "Spend " + CHPOOL + " points." : "Move up to " + CHRES + " points (moved " + moved + ").",
    ),
  );
  bar.appendChild(hd);
  var row = mk("div", null, "chrow");
  [
    ["hp", "❤ HP", 1],
    ["dice", "🎲 Dice (d20)", 3],
    ["mv", "👣 Move", 2],
  ].forEach(function (s) {
    var c = mk("div", null, "chst");
    c.appendChild(mk("span", s[1] + " · " + s[2] + " each"));
    var m = mk("button", "−"),
      v = mk("b", String(d[s[0]])),
      p = mk("button", "+");
    m.type = p.type = "button";
    m.disabled = d[s[0]] <= 1;
    p.disabled = d[s[0]] >= CHMAX[s[0]] || left < s[2];
    m.addEventListener("click", function () {
      d[s[0]]--;
      chDraw(bar, u, k);
    });
    p.addEventListener("click", function () {
      d[s[0]]++;
      chDraw(bar, u, k);
    });
    c.appendChild(m);
    c.appendChild(v);
    c.appendChild(p);
    row.appendChild(c);
  });
  bar.appendChild(row);
  var kr = mk("div", null, "chkw");
  chKws().forEach(function (x) {
    var on = d.kws.indexOf(x.n) >= 0,
      b = mk("button", x.t + " · " + x.c, on ? "chon" : "");
    b.type = "button";
    b.title = x.d || x.t;
    b.disabled = !on && left < x.c;
    b.addEventListener("click", function () {
      if (on) d.kws.splice(d.kws.indexOf(x.n), 1);
      else d.kws.push(x.n);
      chDraw(bar, u, k);
    });
    kr.appendChild(b);
  });
  bar.appendChild(kr);
  var ft = mk("div", null, "chft");
  ft.appendChild(mk("span", "Points left: " + left));
  var go = mk("button", "Confirm");
  go.type = "button";
  go.disabled = u.cbn === "respec" && moved > CHRES;
  go.addEventListener("click", function () {
    var er = perform({ a: "chimera", as: k, uid: u.id, hp: d.hp, dice: d.dice, mv: d.mv, kws: d.kws });
    if (er) {
      bmsg = er;
      logs.unshift("⚠ " + er);
    }
    render();
  });
  ft.appendChild(go);
  if (u.cbn === "respec") {
    var sk = mk("button", "Keep as is");
    sk.type = "button";
    sk.addEventListener("click", function () {
      perform({ a: "chimera", as: k, uid: u.id, skip: 1 });
      render();
    });
    ft.appendChild(sk);
  }
  bar.appendChild(ft);
}
(function () {
  var r0 = render;
  render = function () {
    var r = r0.apply(this, arguments);
    try {
      var bar = document.getElementById("chbar"),
        u =
          UI && UI.screen === "game" && G
            ? chimeras().filter(function (x) {
                return x.cbn && (x.chm ? ctl(x.chm) : ctl(x.owner));
              })[0]
            : null;
      if (!u) {
        if (bar) bar.remove();
        CHD = null;
        return r;
      }
      if (!bar) {
        bar = document.createElement("div");
        bar.id = "chbar";
        document.body.appendChild(bar);
      }
      if (!CHD || CHD.uid !== u.id || CHD.n !== u.cbn) {
        var o = u.cb || { hp: 1, dice: 1, mv: 1, kws: [] };
        CHD = { uid: u.id, n: u.cbn, hp: o.hp, dice: o.dice, mv: o.mv, kws: o.kws.slice() };
        chDraw(bar, u, u.chm || u.owner);
      }
    } catch (e) {}
    return r;
  };
})();
window.RealmChimera = { tipDef: chTipDef, doChimera: doChimera, cost: chCost, kws: chKws, pool: CHPOOL, res: CHRES };
