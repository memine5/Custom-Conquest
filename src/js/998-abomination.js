/* ===== The Abomination (Request EV): the Blood card Create Abomination fuses up to 10 units into one. =====
   u.ab = { hp, mv, dice[], kws[] } (kws are lowercase keyword names). The unit has the highest move of the fused units, their combined HP,
   one die for every die they had and all their keywords. Unstable: it never heals. It is not buyable and never chosen by random unit pools. */
var ABMAX = 10;
function isFusedForm(d) {
  return !!d && d.id === "abomination";
}
/* can this unit of seat k at space `at` be fused? */
function abFusable(u, k, at) {
  var d = def(u.def);
  if (!d || u.dead || u.cd || u.owner !== k || u.at !== at || d.elite || u.dice || u.rv || u.pc || u.stow) return false;
  if (u.def === "castle" || u.def === "fort" || u.def === "guardian") return false;
  if (typeof isBoss === "function" && isBoss(u)) return false;
  if (hasKw(d, "seaborne") || isSeaU(u)) return false;
  return true;
}
function abGroup(k, at) {
  return G.units
    .filter(function (u) {
      return abFusable(u, k, at);
    })
    .sort(function (a, b) {
      return b.hp - a.hp || a.id - b.id;
    });
}
/* spaces where at least 2 units can be fused */
function abSpaces(k) {
  var s = {},
    out = [];
  G.units.forEach(function (u) {
    if (u.dead || u.owner !== k || cells[u.at].sea || s[u.at]) return;
    s[u.at] = 1;
    if (abGroup(k, u.at).length >= 2) out.push(u.at);
  });
  return out;
}
function abDice(u) {
  if (u.def === "abomination" && u.ab) return u.ab.dice.slice();
  var d = def(u.def),
    m = /(\d+)\s*d\s*(\d+)/i.exec(((d ? d.dmg : "") || "").split(/\s+or\s+/i)[0] || ""),
    n = m ? +m[1] : 1,
    f = m ? +m[2] : 6,
    r = [];
  for (var i = 0; i < n; i++) r.push(f);
  return r;
}
function abKws(u) {
  if (u.def === "abomination" && u.ab) return u.ab.kws.slice();
  var d = def(u.def),
    ok = chKws().map(function (x) {
      return x.n;
    });
  return (d ? d.kw : [])
    .map(function (x) {
      return x.n.toLowerCase();
    })
    .filter(function (n) {
      return ok.indexOf(n) >= 0;
    });
}
function abDiceText(dice) {
  var c = {},
    o = [];
  dice.forEach(function (f) {
    if (!c[f]) {
      c[f] = 0;
      o.push(f);
    }
    c[f]++;
  });
  return o
    .sort(function (a, b) {
      return a - b;
    })
    .map(function (f) {
      return c[f] + "d" + f;
    })
    .join(" + ");
}
/* the units a Fuse pick takes: counts per unit type, the healthiest of each type first. Returns a list or an error text */
function abPick(k, at, fuse) {
  var g = abGroup(k, at),
    by = {},
    out = [],
    tot = 0;
  g.forEach(function (u) {
    (by[u.def] = by[u.def] || []).push(u);
  });
  for (var id in fuse || {}) {
    var c = Math.floor(+fuse[id] || 0);
    if (c <= 0) continue;
    if (!by[id] || c > by[id].length) return "You do not have that many of those units on the space.";
    tot += c;
    out = out.concat(by[id].slice(0, c));
  }
  if (tot < 2) return "Pick at least 2 units to fuse.";
  if (tot > ABMAX) return "Pick up to " + ABMAX + " units to fuse.";
  return out;
}
function doFuse(k, at, fuse) {
  if (!cells[at] || cells[at].sea) return "Pick a land space.";
  var us = abPick(k, at, fuse);
  if (typeof us === "string") return us;
  var hp = 0,
    mv = 0,
    dice = [],
    kws = [],
    left = 99;
  us.forEach(function (u) {
    hp += u.hp;
    mv = Math.max(mv, mvOf(u));
    left = Math.min(left, u.left === undefined ? mvOf(u) : u.left);
    dice = dice.concat(abDice(u));
    abKws(u).forEach(function (n) {
      if (kws.indexOf(n) < 0) kws.push(n);
    });
  });
  us.forEach(function (u) {
    u.dead = true;
  });
  purge();
  var a = addUnit("abomination", k, at) || G.units[G.units.length - 1];
  a.ab = { hp: hp, mv: mv, dice: dice, kws: kws };
  a.hp = hp;
  a.mhp = hp;
  a.left = Math.min(left, mv);
  log(F[k].name + " fuses " + us.length + " units into an Abomination at " + cells[at].name + ": " + abDiceText(dice) + ", " + mv + " move, " + hp + " HP.");
  return "";
}
(function () {
  var mv0 = mvOf;
  mvOf = function (u) {
    if (u && u.def === "abomination" && u.ab) return u.ab.mv;
    return mv0.apply(this, arguments);
  };
  var kw0 = kw;
  kw = function (u, k) {
    if (u && u.def === "abomination" && u.ab && u.ab.kws.indexOf(k) >= 0 && !(hasSt(u, "Silenced") && !SILKEEP[k])) return true;
    return kw0.apply(this, arguments);
  };
})();
/* the unit popup shows what the Abomination was fused from: its HP, dice, move and keywords */
function abTipDef(u, d) {
  if (!u || u.def !== "abomination" || !u.ab) return d;
  var kws = window.RealmKW ? window.RealmKW() : [],
    o = {};
  for (var q in d) o[q] = d[q];
  o.hp = u.ab.hp;
  o.move = u.ab.mv;
  o.dmg = abDiceText(u.ab.dice);
  o.kw = (d.kw || []).concat(
    u.ab.kws.map(function (x) {
      var t = kws.filter(function (z) {
        return z[0].toLowerCase() === x;
      })[0];
      return {
        n: x.replace(/\b\w/g, function (c) {
          return c.toUpperCase();
        }),
        d: t ? t[1] : "",
      };
    }),
  );
  return o;
}
window.RealmAbomination = { fuse: doFuse, group: abGroup, spaces: abSpaces, diceText: abDiceText, max: ABMAX };
