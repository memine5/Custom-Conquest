/* ===== Illusion deck (stage magic: phantoms, disguises and mind games) ===== */
var ILLC = "#2b2433";
BDECKS.push([
  "illusion",
  "Illusion",
  "Now you see them, now you don’t: conjure illusory armies, disguise your troops, make whole groups vanish and win gold with a little sleight of hand.",
  ILLC,
]);
BC.illusion = [
  [
    2,
    "Move",
    "Stunt Double",
    "Played in secret: one of your units becomes hidden and an illusory copy of it takes its place. Illusory copies look real to other players, deal no damage, and vanish when hit or when a battle starts. When the copy vanishes, your unit is revealed in a puff of smoke",
  ],
  [
    2,
    "Any",
    "Doppelgangers",
    "Create 2 illusory copies of one of your units in its space. Only you can tell them apart; they deal no damage and vanish when hit or when a battle starts",
  ],
  [
    1,
    "Any",
    "Glamor",
    "Each of the next 5 units you buy can be disguised as a different unit type: other players see the disguise, you see the real unit",
  ],
  [
    1,
    "Income",
    "Parlour Game",
    "Challenge another player to rock, paper, scissors: if you win you gain 10g; if they win you both gain 5g. Draws are replayed",
  ],
  [
    1,
    "Recruit",
    "Sleight of Hand",
    "Played in secret: each of the next 5 units you buy is hidden, and an illusory copy of it appears in its place. Each hidden unit is revealed in a puff of smoke when its copy vanishes",
  ],
  [1, "Move", "Levitation", "One of your groups gains Flying until the end of the turn"],
  [
    1,
    "Move",
    "Banish",
    "One group of any kingdom (yours or an enemy’s) vanishes until the start of the next turn, then reappears in the same space. It can’t be attacked or targeted while it’s gone",
  ],
  [
    1,
    "Combat",
    "Misdirection",
    "Pick an enemy group in a battle: only half of its units (rounded up) roll this combat turn",
  ],
  [
    2,
    "Any",
    "Masquerade",
    "One of your units turns into a different unit type that costs the same or less until the end of the round",
  ],
  [
    3,
    "Any",
    "Encore!",
    "Play the last card you played again, with new targets (in your hand it turns into a copy of that card). It follows that card’s phase, and stays secret if that card was secret",
  ],
  [1, "Any", "Polymorph", "Turn an enemy unit on land into a foot soldier until the end of the turn"],
  [
    1,
    "Draw",
    "Smoke and Mirrors",
    "Until the end of the round, every unit on the map looks like a random unit type to everyone but you",
  ],
  [
    1,
    "Income",
    "Pick a Card",
    "Pick a player: their hand is revealed to you and you pick one of their cards. They then pick one of their own cards: if they picked a different card you steal yours (it is destroyed when you use it, and they keep a copy in their discard pile); if it’s the same card you both gain 5g",
  ],
  [
    1,
    "Income",
    "Mind Reader",
    "Secretly pick a number from 1 to 6 and have another player guess it. If they guess right you both gain that much gold; if not you gain double",
  ],
  [
    1,
    "Any",
    "Hall of Mirrors",
    "Pick one of your groups: illusory copies of it appear on up to 2 free adjacent spaces, and the real group is secretly shuffled into one of the spaces. The group can’t move this turn and the copies vanish at the end of the turn",
  ],
];
BUILTIN_LIB = builtinLib();
(function () {
  var ll = loadLib;
  loadLib = function () {
    ll();
    try {
      if (LIB && LIB.decks && LIB.cards && !LIB.cleared && !LIB.fix22) {
        if (
          !LIB.decks.some(function (d) {
            return d.id === "illusion";
          })
        ) {
          var bd = BUILTIN_LIB.decks.filter(function (d) {
              return d.id === "illusion";
            })[0],
            ci = LIB.decks.findIndex(function (d) {
              return d.kind;
            });
          if (bd) {
            if (ci < 0) LIB.decks.push(Object.assign({}, bd));
            else LIB.decks.splice(ci, 0, Object.assign({}, bd));
          }
          BUILTIN_LIB.cards.forEach(function (c) {
            if (
              c.deck === "illusion" &&
              !LIB.cards.some(function (x) {
                return x.id === c.id;
              })
            )
              LIB.cards.push(Object.assign({}, c));
          });
        }
        LIB.fix22 = 1;
      }
    } catch (e) {}
  };
})();
Object.assign(FLAV, {
  "illusion-stunt-double": "Same hat, same walk. Shame about the arrow.",
  "illusion-doppelgangers": "Now count them again.",
  "illusion-glamor": "A little paint, a little nerve, and a pike becomes a dragon.",
  "illusion-parlour-game": "Best of one. No take-backs.",
  "illusion-sleight-of-hand": "Watch the left hand. No, the other left hand.",
  "illusion-levitation": "No wires, no strings, no refunds.",
  "illusion-banish": "And for my next trick: nobody.",
  "illusion-misdirection": "Half of them are looking at the wrong thing. That’s the trick.",
  "illusion-masquerade": "Tonight, everyone is somebody else.",
  "illusion-encore": "The crowd demands it!",
  "illusion-polymorph": "You look ridiculous. That’s the point.",
  "illusion-smoke-and-mirrors": "What you see is what you don’t get.",
  "illusion-pick-a-card": "Any card. Go on.",
  "illusion-mind-reader": "I’m thinking of a number…",
  "illusion-hall-of-mirrors": "Which one is real? Choose carefully.",
});
SPACEK.push("il_grp");
Object.assign(TEXTFIX, {
  "illusion-stunt-double": [
    "Played in secret: make one of your units hidden and leave a phantom copy of it in its place. The card is only revealed when the phantom dies",
    "Played in secret: make one of your units hidden and leave an illusory copy of it in its place. The card is only revealed when the illusory copy dies",
  ],
  "illusion-doppelgangers": [
    "Create 2 phantom copies of one of your units in its space",
    "Create 2 illusory copies of one of your units in its space",
  ],
  "illusion-sleight-of-hand": [
    "Played in secret: the next 5 units you buy are hidden, and a phantom copy of each appears in its place",
    "Played in secret: the next 5 units you buy are hidden, and an illusory copy of each appears in its place",
  ],
  "illusion-hall-of-mirrors": [
    "Pick one of your groups: it can’t move this turn. Phantom copies of it appear on 2 adjacent spaces, then the real group is shuffled into one of the three spaces. The phantoms vanish at the end of the turn",
    "Pick one of your groups: it can’t move this turn. Illusory copies of it appear on 2 adjacent spaces, then the real group is shuffled into one of the three spaces. The illusory copies vanish at the end of the turn",
  ],
});

(function () {
  var sc = secretCard;
  secretCard = function (cid) {
    return (
      cid === "illusion-stunt-double" ||
      cid === "illusion-sleight-of-hand" ||
      (cid === "illusion-encore" && !!(G && G._ilEncSec)) ||
      sc(cid)
    );
  };
})();
(function () {
  var ac = annCard;
  annCard = function (k, cid, force) {
    var r = ac(k, cid, force);
    if (cid === "illusion-encore" && G) G._ilEncSec = 0;
    return r;
  };
})();
(function () {
  var uk = isUK;
  isUK = function (q) {
    return q === "il_u" || q === "il_eu" || uk(q);
  };
})();
function ilF(key, k) {
  var f = ensureFx();
  f[key] = f[key] || seatArr(0);
  return f[key];
}
function ilMobile(u) {
  return !!u && !u.dead && !u.cd && !u.dice && !isCastle(u) && u.def !== "fort" && u.def !== "guardian";
}
function ilGrp(k, n) {
  return G.units.filter(function (u) {
    return u.at === n && u.owner === k && ilMobile(u);
  });
}
function ilPhantom(src, at) {
  var u = addUnit(src.def, src.owner, at);
  u.ph = 1;
  u.hp = src.hp;
  u.left = src.left || 0;
  if (src.gl) u.gl = src.gl;
  return u;
}
/* phantoms: they look real to everyone else, never deal damage and vanish the moment they are hit */
(function () {
  var d0 = dealHit0;
  dealHit0 = function (x, t, res, amt) {
    if (t && t.ph && !t.dice && !t.dead) {
      t.hp = 0;
      t.dead = true;
      var d = def(t.def);
      log("Poof! " + F[t.owner].name + "’s " + (d ? d.name : "unit") + " was only an illusory copy.");
      try {
        ilGone(t);
      } catch (e) {}
      return;
    }
    return d0(x, t, res, amt);
  };
})();
/* illusory copies never count as kills or losses */
(function () {
  var dh = dealHit;
  dealHit = function (x, t, res, amt) {
    if (t && t.ph && !t.dice && !t.dead) return dealHit0(x, t, res, amt);
    return dh(x, t, res, amt);
  };
})();
/* extra pause before the first roll while a battle's illusions are about to pop (pop at ~1.3s, then the smoke clears) */
function ilWait(at) {
  try {
    return (G.ilpf || []).some(function (p) {
      return p.bt && p.at === at && Date.now() - parseInt(String(p.t).slice(0, -3), 36) < 8000;
    })
      ? 1000
      : 0;
  } catch (e) {
    return 0;
  }
}
/* every illusory copy in a battle vanishes in a puff of smoke before the first attack */
function ilWas(u) {
  return { d: u.def, o: u.owner, gl: u.gl || "", hp: u.hp, i: u.id };
}
function ilBattlePoof(b) {
  var ps = G.units.filter(function (u) {
    return u.at === b.at && u.ph && !u.dead;
  });
  if (!ps.length) return;
  var us = ps.map(function (u) {
    return ilWas(u);
  });
  ps.forEach(function (u) {
    u.dead = true;
    try {
      ilGone(u, true);
    } catch (e) {}
  });
  (G.ilpf = G.ilpf || []).push({
    t: Date.now().toString(36) + Math.random().toString(36).slice(2, 5),
    at: b.at,
    us: us,
    bt: 1,
  });
  if (G.ilpf.length > 8) G.ilpf.shift();
  log(
    "Poof! " +
      ps.length +
      " illusory cop" +
      (ps.length === 1 ? "y vanishes" : "ies vanish") +
      " from " +
      cells[b.at].name +
      " before the fighting starts.",
  );
  purge();
}
(function () {
  var fr = fightRound0;
  fightRound0 = function (b, auto) {
    try {
      if (b && !b.done) ilBattlePoof(b);
    } catch (e) {}
    return fr.apply(this, arguments);
  };
})();
(function () {
  var fr = fightRound;
  fightRound = function (b, auto) {
    try {
      if (b && !b.done) ilBattlePoof(b);
    } catch (e) {}
    return fr.apply(this, arguments);
  };
})();
function ilGone(t, quiet) {
  if (!quiet) {
    (G.ilpf = G.ilpf || []).push({ t: Date.now().toString(36) + Math.random().toString(36).slice(2, 5), at: t.at, us: [ilWas(t)] });
    if (G.ilpf.length > 8) G.ilpf.shift();
  }
}
(function () {
  var ah = applyHits;
  applyHits = function (b, rolls, only) {
    if (
      !rolls ||
      !rolls.some(function (x) {
        return x && x.u && x.u.ph;
      })
    )
      return ah(b, rolls, only);
    var n0 = b.rx ? b.rx.length : 0,
      r2 = rolls.map(function (x) {
        return x && x.u && x.u.ph && x.hit ? Object.assign({}, x, { hit: false }) : x;
      }),
      res = ah(b, r2, only);
    try {
      if (b.rx)
        rolls.forEach(function (x, i) {
          if (x && x.u && x.u.ph && b.rx[n0 + i]) b.rx[n0 + i].hit = !!x.hit;
        });
    } catch (e) {}
    return res;
  };
})();
(function () {
  var su = sacUnits;
  sacUnits = function (k) {
    return su(k).filter(function (u) {
      return !u.ph;
    });
  };
})();
(function () {
  var k0 = kw;
  kw = function (u, k) {
    if (u && G && !u.dice) {
      if (k === "hero" && u.ph) return false;
      if (k === "flying" && u.ifly === G.turn) return true;
    }
    return k0(u, k);
  };
})();
(function () {
  var m0 = mvOf;
  mvOf = function (u) {
    if (u && u.ilfz === G.turn) return 0;
    return m0(u);
  };
})();
/* Misdirection: only half of one enemy group rolls */
(function () {
  var rs = rollSet;
  rollSet = function (b, us) {
    try {
      var h = G.fx && G.fx.ilhalf;
      if (h && us && us.length)
        h.forEach(function (x) {
          if (x.t !== G.turn || x.at !== b.at) return;
          var mine = us.filter(function (u) {
              return u.owner === x.o;
            }),
            drop = mine.slice(Math.ceil(mine.length / 2));
          if (drop.length)
            us = us.filter(function (u) {
              return drop.indexOf(u) < 0;
            });
        });
    } catch (e) {}
    return rs(b, us);
  };
})();
/* temporary transformations, banished groups and mirror phantoms all end when the turn changes */
function ilMorph(u, to, k) {
  if (!u.ilo) u.ilo = { d: u.def, hp: u.hp, t: G.turn, k: k };
  var d = def(to);
  u.def = to;
  u.hp = d ? d.hp : 1;
  u.left = Math.min(u.left || 0, d ? d.move : 0);
}
function ilUnmorph(u) {
  var o = u.ilo;
  delete u.ilo;
  u.def = o.d;
  u.hp = Math.max(1, Math.min(o.hp, maxHp(u)));
}
function ilTurnTick() {
  var n = 0,
    fade = {};
  G.units.forEach(function (u) {
    if (u.ilo && G.turn > u.ilo.t && !u.dead) ilUnmorph(u);
    if (u.ph && u.phx !== undefined && G.turn > u.phx && !u.dead) {
      u.dead = true;
      n++;
      (fade[u.at] = fade[u.at] || []).push(ilWas(u));
    }
  });
  /* fd = fades away: only shown with figures */
  Object.keys(fade).forEach(function (z) {
    (G.ilpf = G.ilpf || []).push({ t: Date.now().toString(36) + (100 + (+z % 900)), at: +z, us: fade[z], fd: 1 });
    if (G.ilpf.length > 8) G.ilpf.shift();
  });
  if (n) log(n + " mirror illusory cop" + (n === 1 ? "y fades" : "ies fade") + " away.");
  if (G.ilban && G.ilban.length) {
    var back = G.ilban.filter(function (b) {
      return b.back <= G.turn;
    });
    G.ilban = G.ilban.filter(function (b) {
      return b.back > G.turn;
    });
    var at = {};
    back.forEach(function (b) {
      b.u.at = b.at;
      G.units.push(b.u);
      at[b.at] = (at[b.at] || 0) + 1;
    });
    Object.keys(at).forEach(function (z) {
      log(
        "With a puff of smoke, " +
          at[z] +
          " banished unit" +
          (at[z] === 1 ? "" : "s") +
          " reappear" +
          (at[z] === 1 ? "s" : "") +
          " at " +
          cells[z].name +
          ".",
      );
      (G.ilpf = G.ilpf || []).push({ t: Date.now().toString(36) + z, at: +z });
    });
  }
}
(function () {
  var rt = revertTransforms;
  revertTransforms = function () {
    try {
      ilTurnTick();
    } catch (e) {}
    rt();
  };
})();
try {
  (function () {
    var fs = foSweep;
    foSweep = function () {
      var bu = (G && G.ilban) || [];
      if (bu.length)
        bu.forEach(function (b) {
          G.units.push(b.u);
        });
      try {
        fs();
      } finally {
        if (bu.length)
          G.units = G.units.filter(function (u) {
            return !bu.some(function (b) {
              return b.u === u;
            });
          });
      }
    };
  })();
} catch (e) {}
/* disguises: Glamor and Smoke and Mirrors change how units look to other players */
function ilRandDef(u, turn) {
  var sea = isSeaU(u),
    L = roster().filter(function (d) {
      return !d.elite && !isAscForm(d) && !isFusedForm(d) && d.lvl !== 4 && d.id !== "fort" && d.id !== "guardian" && hasKw(d, "seaborne") === sea;
    });
  if (!L.length) return null;
  var h = Math.abs(((u.lid || u.id) * 2654435761 + (turn || G.turn || 1) * 97) | 0);
  return L[h % L.length].id;
}
function ilSmoke(v) {
  var f = G && G.fx;
  if (!f || !f.ilsmk || f.ilsmk[v] === G.turn) return false;
  for (var c = 1; c <= MAXP; c++) if (f.ilsmk[c] === G.turn) return true;
  return false;
}
function ilLook(u, v) {
  if (!u || !G || neut(u) || u.dice || rvAll(v)) return null;
  if (ilSmoke(v) && !isCastle(u) && u.def !== "fort" && u.def !== "guardian") return ilRandDef(u);
  if (u.owner === v) return null;
  if (u.gl && def(u.gl)) return u.gl;
  return null;
}
(function () {
  var d0 = def;
  def = function (id) {
    if (typeof id === "string" && id.indexOf("~") > 0) return d0(id.slice(0, id.indexOf("~")));
    return d0(id);
  };
})();
var ILA = { mas: "🛡️", ber: "👢", war: "🚩", cha: "👑" };
function ilView(u, v) {
  var d = ilLook(u, v),
    t = "";
  if (!d) {
    d = u.def;
    if (u.owner === v) {
      if (u.ph) t += "~ph";
      if (u.gl && def(u.gl)) t += "~g" + u.gl;
    }
  }
  try {
    var at = foOn(u)
      .map(function (a) {
        return a.c.replace(/^forge-/, "").slice(0, 3);
      })
      .sort()
      .join("");
    if (at) t += "~a" + at;
  } catch (e) {}
  return d + t;
}
function ilDecor() {
  if (!tokG) return;
  Array.prototype.forEach.call(tokG.querySelectorAll("[data-tok*='~']"), function (g) {
    var d = g.getAttribute("data-tok").split("|")[2],
      x = +g.getAttribute("data-x"),
      y = +g.getAttribute("data-y"),
      ics = [];
    var gm = /~g([a-z]+)/.exec(d),
      gd = gm && !g.__fig && def(gm[1]);
    if (gd) {
      var gg = el("g", { class: "ildis" }, g);
      el(
        "circle",
        {
          cx: x + 8.5,
          cy: y + 8.5,
          r: 5,
          fill: "#1a1424",
          stroke: "#c9b3ff",
          "stroke-width": 1,
          "stroke-dasharray": "1.6 1",
        },
        gg,
      );
      var gt = el(
        "text",
        { x: x + 8.5, y: y + 10.6, "text-anchor": "middle", style: "font-size:6px;pointer-events:none" },
        gg,
      );
      gt.textContent = gd.icon || "?";
      var gti = el("title", {}, gg);
      gti.textContent = "Disguised: looks like a " + gd.name + " to everyone else";
    }
    var m = /~a([a-z]+)/.exec(d);
    if (m) for (var i = 0; i < m[1].length; i += 3) ics.push(ILA[m[1].slice(i, i + 3)] || "⚒️");
    /* a figure shows it itself: cardboard and mask (998-disguise-play) */
    if (d.indexOf("~ph") >= 0 && !g.__fig) {
      var h = el(
        "text",
        { x: x, y: y - 7.5, "text-anchor": "middle", class: "ilhat", style: "font-size:10px;pointer-events:none" },
        g,
      );
      h.textContent = "🎩";
      var ti = el("title", {}, g);
      ti.textContent = "Illusory copy (only you can tell)";
    }
    ics.forEach(function (ic, i) {
      var t = el(
        "text",
        { x: x - 9 - i * 7, y: y + 10, "text-anchor": "middle", style: "font-size:7px;pointer-events:none" },
        g,
      );
      t.textContent = ic;
    });
  });
}
var ILSWON = 0;
function ilSwap(fn) {
  return function () {
    /* called inside another one: the looks are set already */
    if (ILSWON) return fn.apply(this, arguments);
    var sw = [];
    ILSWON = 1;
    try {
      if (G && G.units) {
        var v = acting;
        G.units.forEach(function (u) {
          if (u.dead) return;
          var d = ilView(u, v);
          if (d && d !== u.def) {
            sw.push([u, u.def, u.hp]);
            u.def = d;
          }
        });
      }
    } catch (e) {}
    try {
      return fn.apply(this, arguments);
    } finally {
      ILSWON = 0;
      sw.forEach(function (s) {
        s[0].def = s[1];
        s[0].hp = s[2];
      });
    }
  };
}
drawTokens = ilSwap(drawTokens);
_renderUnits = ilSwap(_renderUnits);
tokClick = ilSwap(tokClick);
tokDown = ilSwap(tokDown);
function capDecor() {
  if (!tokG || !G || !G.units) return;
  G.units.forEach(function (u) {
    if (u.dead || u.def !== "castle" || !capCastle(u) || !F[u.ofo]) return;
    var g = tokG.querySelector('[data-tok="' + u.at + "|" + u.owner + '|castle"]');
    if (!g || g.querySelector(".capflag")) return;
    var x = +g.getAttribute("data-x"),
      y = +g.getAttribute("data-y"),
      f = el("g", { class: "capflag", style: "pointer-events:none" }, g);
    el(
      "line",
      {
        x1: x - 9,
        y1: y - 3,
        x2: x - 9,
        y2: y - 16,
        stroke: "#2a2118",
        "stroke-width": 1.3,
        "stroke-linecap": "round",
      },
      f,
    );
    el(
      "path",
      {
        d: "M" + (x - 8.4) + " " + (y - 16) + "l8 2.8l-8 3z",
        style: "fill:" + F[u.ofo].c,
        stroke: "#111",
        "stroke-width": 0.6,
        "stroke-linejoin": "round",
      },
      f,
    );
    var t = el("title", {}, g);
    t.textContent = "Captured castle: originally " + F[u.ofo].name + "’s";
  });
}
(function () {
  var dt = drawTokens;
  drawTokens = function () {
    var r = dt.apply(this, arguments);
    try {
      ilDecor();
    } catch (e) {}
    try {
      capDecor();
    } catch (e) {}
    return r;
  };
})();
(function () {
  var pf = perform;
  perform = function (it) {
    try {
      if (it && it.a === "hitpick" && typeof it.d === "string" && G) {
        var v = acting,
          u = G.units.filter(function (x) {
            return x.at === +it.at && x.owner === +it.o && !x.dead && ilView(x, v) === it.d;
          })[0];
        if (u) it = Object.assign({}, it, { d: u.def });
        else if (it.d.indexOf("~") > 0) it = Object.assign({}, it, { d: it.d.split("~")[0] });
      }
    } catch (e) {}
    return pf(it);
  };
})();
(function () {
  var sn = snapshot;
  snapshot = function (forSeat) {
    var R = sn(forSeat);
    if (!forSeat || !R || !R.G) return R;
    var g = R.G;
    try {
      if (g === G) {
        g = JSON.parse(JSON.stringify(G));
        R.G = g;
      }
      (g.units || []).forEach(function (u) {
        if (u.owner === forSeat) return;
        var lu = unitById(u.id),
          d = lu && ilLook(lu, forSeat);
        if (d) u.def = d;
        delete u.gl;
        delete u.ph;
        delete u.sd;
        delete u.phx;
      });
      disCut(g, forSeat);
      if (g.ilq)
        g.ilq = g.ilq
          .filter(function (e) {
            return e.k === forSeat || e.q === forSeat;
          })
          .map(function (e) {
            if (e.k !== forSeat) {
              e = Object.assign({}, e);
              e.a = null;
            }
            return e;
          });
      if (g.ilgq)
        g.ilgq = g.ilgq.filter(function (e) {
          return e.k === forSeat;
        });
      if (g.fx) {
        if (g.fx.ilsl)
          g.fx.ilsl = g.fx.ilsl.map(function (v, i) {
            return i === forSeat ? v : 0;
          });
      }
    } catch (e) {}
    return R;
  };
})();
/* purchases: Sleight of Hand hides them behind illusory copies, Glamor lets you pick a disguise */
(function () {
  var db = doBuy;
  doBuy = function (id, k, z) {
    if (G.ilgq && G.ilgq.length) {
      G.ilgq = G.ilgq.filter(function (e) {
        var gu = unitById(e.u);
        return gu && !gu.dead;
      });
      if (
        G.ilgq.some(function (e) {
          return e.k === k;
        })
      )
        return "Choose a disguise for your last new unit first (in the Illusion box), then buy more.";
    }
    var n0 = G.units.length,
      r = db(id, k, z);
    if (r) return r;
    try {
      var u = G.units[G.units.length - 1];
      if (u && u.owner === k && G.units.length > n0 && ilMobile(u)) {
        var sl = G.fx && G.fx.ilsl,
          gl = G.fx && G.fx.ilgl;
        if (sl && sl[k] > 0) {
          sl[k]--;
          u.hid = true;
          var p = ilPhantom(u, u.at);
          p.bt = G.turn;
          u.ilc = p.id;
          plog(
            k,
            "Sleight of Hand: your new " +
              def(u.def).name +
              " is hidden and an illusory copy stands in for it (" +
              sl[k] +
              " left).",
          );
        } else if (gl && gl[k] > 0) {
          gl[k]--;
          (G.ilgq = G.ilgq || []).push({ k: k, u: u.id });
        }
      }
    } catch (e) {}
    return r;
  };
})();
/* --- option lists --- */
(function () {
  var o2 = fxOpts2;
  fxOpts2 = function (k, kind, id, P, o) {
    if (kind === "il_u") {
      G.units.forEach(function (u) {
        if (u.owner !== k || !ilMobile(u) || u.ph || u.ilo) return;
        o.push([u.id, def(u.def).name + " at " + cells[u.at].name]);
      });
      return true;
    }
    if (kind === "il_eu") {
      G.units.forEach(function (u) {
        if (
          u.owner === k ||
          neut(u) ||
          !ilMobile(u) ||
          hidU(u) ||
          crStrong(u) ||
          u.def === "foot" ||
          u.ilo ||
          cells[u.at].sea ||
          carriedBy(u.id).length ||
          !foe(k, u.owner)
        )
          return;
        var d = def(ilLook(u, k) || u.def);
        o.push([u.id, F[u.owner].name + "’s " + (d ? d.name : "unit") + " at " + cells[u.at].name]);
      });
      return true;
    }
    if (kind === "il_bg") {
      /* any group you can see: yours or an enemy's */
      var seen = {};
      G.units.forEach(function (u) {
        if (u.dead || u.cd || offT(u, k) || u.ph || !ilMobile(u)) return;
        if (u.owner !== k && hidU(u)) return;
        var key = u.at + "|" + u.owner;
        if (seen[key]) return;
        seen[key] = 1;
        var n2 = ilGrp(u.owner, u.at).filter(function (x) {
          return x.owner === k || (!hidU(x) && !crStrong(x));
        }).length;
        if (n2) o.push([key, (u.owner === k ? "Your" : F[u.owner].name + "\u2019s") + " group at " + cells[u.at].name + " (" + n2 + " unit" + (n2 === 1 ? "" : "s") + ")"]);
      });
      return true;
    }
    if (kind === "il_grp") {
      var sn = {};
      G.units.forEach(function (u) {
        if (u.owner !== k || !ilMobile(u) || u.ph || sn[u.at]) return;
        if (id === "illusion-hall-of-mirrors" && ilMirrorSpots(k, u.at).length < 1) return;
        sn[u.at] = 1;
        var n = ilGrp(k, u.at).length;
        o.push([u.at, cells[u.at].name + " (" + n + " unit" + (n === 1 ? "" : "s") + ")"]);
      });
      return true;
    }
    if (kind === "il_to") {
      var u = unitById(P.il_u),
        ud = u && def(u.def);
      if (!ud) return true;
      roster().forEach(function (d) {
        if (
          d.id === u.def ||
          d.elite ||
          d.lvl === 4 ||
          d.id === "fort" ||
          d.id === "guardian" ||
          isAscForm(d) ||
          isFusedForm(d) ||
          (d.cost || 0) > (ud.cost || 0) ||
          hasKw(d, "seaborne") !== isSeaU(u)
        )
          return;
        o.push([d.id, d.name + " (cost " + d.cost + ")"]);
      });
      return true;
    }
    if (kind === "il_eg") {
      (G.battles || []).forEach(function (b) {
        if (b.done) return;
        var os = {};
        inB(b).forEach(function (u) {
          if (u.owner !== k && !neut(u) && foe(k, u.owner)) os[u.owner] = 1;
        });
        Object.keys(os).forEach(function (q) {
          o.push([b.at + "|" + q, F[q].name + " at " + cells[b.at].name]);
        });
      });
      return true;
    }
    if (kind === "il_pl") {
      actSeats().forEach(function (q) {
        if (q !== k) o.push([q, F[q].name]);
      });
      return true;
    }
    if (kind === "il_rps") {
      o.push(["r", "✊ Rock"], ["p", "✋ Paper"], ["s", "✌️ Scissors"]);
      return true;
    }
    if (kind === "il_ci") {
      var q = +P.il_pl,
        h = (G.cards && G.cards.hand[q]) || [];
      h.forEach(function (x, i) {
        o.push([i, "Face-down card " + (i + 1)]);
      });
      return true;
    }
    if (kind === "il_n") {
      for (var i = 1; i <= 6; i++) o.push([i, String(i)]);
      return true;
    }
    return o2(k, kind, id, P, o);
  };
})();
/* Encore! borrows the target and options of the last card you played (reactions and Encore itself can't be copied) */
var ENCNO = { "illusion-encore": 1, "fate-counterspell": 1, "stars-counterspell": 1, "pact-unweave": 1 };
function ilLastOf(k) {
  return (G && G.ilLast && G.ilLast[k]) || "";
}
(function () {
  var so = specOf;
  specOf = function (id) {
    if (id === "illusion-encore" && G) {
      var l = ilLastOf(acting);
      if (l) return so(l);
    }
    return so(id);
  };
})();
(function () {
  var fo = fxOpts;
  fxOpts = function (k, kind, id, P) {
    if (id === "illusion-encore" && G) {
      var l = ilLastOf(k);
      if (l) id = l;
    }
    return fo(k, kind, id, P);
  };
})();
(function () {
  var dpf = doPlayFx;
  doPlayFx = function (k, i, p, src) {
    var C = ensureCards(),
      L = src === "th" ? (C.th && C.th[k]) || [] : C.hand[k],
      id = L[i];
    if (id === "illusion-encore") {
      var last = ilLastOf(k);
      if (!last || !FX[last]) return "You haven’t played a card to repeat yet.";
      var lc = cardById(last);
      if (lc && lc.phase && lc.phase !== "Any" && lc.phase !== PH[G.ph] && !sbFree())
        return "Encore! repeats " + lc.name + ": play it during the " + lc.phase + " phase.";
      var sec = last === "illusion-stunt-double" || last === "illusion-sleight-of-hand";
      if (sec) G._ilEncSec = 1;
      var f0 = FX["illusion-encore"];
      FX["illusion-encore"] = function (k2, q) {
        if (G.cfxNext) G.cfxNext.cid = last;
        var e;
        try {
          e = FX[last](k2, q);
        } finally {
          if (G.cfxNext) G.cfxNext.cid = "illusion-encore";
        }
        if (!e) {
          if (G.cfxNext) {
            G.cfxNext.x = G.cfxNext.x || {};
            G.cfxNext.x.as = last;
          }
          (sec
            ? function (m) {
                plog(k2, m);
              }
            : log)("Encore! " + F[k2].name + " repeats " + (lc ? lc.name : "their last trick") + ".");
        }
        return e;
      };
      var r;
      try {
        r = dpf(k, i, p, src);
      } finally {
        FX["illusion-encore"] = f0;
      }
      if (r) G._ilEncSec = 0;
      return r;
    }
    var r2 = dpf(k, i, p, src);
    if (!r2 && id && !ENCNO[id]) {
      G.ilLast = G.ilLast || seatArr(0);
      G.ilLast[k] = id;
    }
    return r2;
  };
})();
/* --- mini-games against another player --- */
function ilQ(kind, k, q, a) {
  var e = {
    id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
    kind: kind,
    k: k,
    q: q,
    a: a,
    b: null,
    need: [q],
    r: 1,
  };
  (G.ilq = G.ilq || []).push(e);
  return e;
}
function ilBeats(a, b) {
  return (a === "r" && b === "s") || (a === "p" && b === "r") || (a === "s" && b === "p");
}
var ILRPS = { r: "✊ Rock", p: "✋ Paper", s: "✌️ Scissors" };
function ilRes(o) {
  G.ilres = Object.assign({ t: Date.now().toString(36) + Math.random().toString(36).slice(2, 5) }, o);
  /* the scene of the card comes now that the answer is known (998-card-later) */
  var cid = { rps: "illusion-parlour-game", pick: "illusion-pick-a-card", guess: "illusion-mind-reader" }[o.kind],
    h = homeIdx(o.k),
    v = o.kind === "rps" ? (o.a === o.b ? 2 : ilBeats(o.a, o.b) ? 0 : 1) : o.kind === "pick" ? (o.same ? 1 : 0) : o.a === o.b ? 0 : 1;
  if (h >= 0) G.ilres.cs = csNote(cid, o.k, h, { x: { q: o.q, v: v, a: o.a, b: o.b } }).id;
}
function ilAnswer(k, it) {
  var e = (G.ilq || []).filter(function (x) {
    return x.id === it.id;
  })[0];
  if (!e) return "That challenge is already over.";
  if (e.need.indexOf(k) < 0) return "You don’t need to answer that.";
  var v = it.v;
  if (e.kind === "rps") {
    if (!ILRPS[v]) return "Pick rock, paper or scissors.";
    if (k === e.q) e.b = v;
    else e.a = v;
  } else if (e.kind === "pick") {
    var h = G.cards.hand[e.q] || [];
    if (!(+v >= 0 && +v < h.length)) return "Pick one of your cards.";
    e.b = h[+v];
  } else if (e.kind === "guess") {
    if (!(+v >= 1 && +v <= 6)) return "Guess a number from 1 to 6.";
    e.b = +v;
  }
  e.need = e.need.filter(function (s) {
    return s !== k;
  });
  if (e.need.length) return "";
  var K = F[e.k].name,
    Q = F[e.q].name;
  if (e.kind === "rps") {
    if (e.a === e.b) {
      log(K + " and " + Q + " both throw " + ILRPS[e.a] + ": a draw, so they go again.");
      ilRes({ kind: "rps", k: e.k, q: e.q, a: e.a, b: e.b, out: "Draw! Go again." });
      e.a = null;
      e.b = null;
      e.r++;
      e.need = [e.k, e.q];
      return "";
    }
    if (ilBeats(e.a, e.b)) {
      G.gold[e.k] += 10;
      log(K + "’s " + ILRPS[e.a] + " beats " + Q + "’s " + ILRPS[e.b] + ": " + K + " wins 10g.");
      ilRes({ kind: "rps", k: e.k, q: e.q, a: e.a, b: e.b, out: K + " wins 10g" });
    } else {
      G.gold[e.k] += 5;
      G.gold[e.q] += 5;
      log(Q + "’s " + ILRPS[e.b] + " beats " + K + "’s " + ILRPS[e.a] + ": they both gain 5g.");
      ilRes({ kind: "rps", k: e.k, q: e.q, a: e.a, b: e.b, out: Q + " wins: both gain 5g" });
    }
  } else if (e.kind === "pick") {
    if (e.b === e.a) {
      G.gold[e.k] += 5;
      G.gold[e.q] += 5;
      log(Q + " picked the very same card! " + K + " and " + Q + " both gain 5g.");
      ilRes({ kind: "pick", k: e.k, q: e.q, same: 1, out: "Same card! Both gain 5g" });
    } else {
      var h2 = G.cards.hand[e.q],
        j = h2.indexOf(e.a);
      if (j >= 0) {
        h2.splice(j, 1);
        /* they keep a copy in their discard pile; the stolen card goes to your bonus slot (destroyed after use) */
        G.cards.disc[e.q] = G.cards.disc[e.q] || [];
        G.cards.disc[e.q].push(e.a);
        G.cards.th = G.cards.th || seatArr(newList);
        G.cards.th[e.k] = G.cards.th[e.k] || [];
        G.cards.th[e.k].push(e.a);
        var c = cardById(e.a);
        log(Q + " picked a different card, so " + K + " steals one of their cards.");
        plog(e.k, "You steal " + (c ? c.name : "a card") + " from " + Q + ".");
        ilRes({ kind: "pick", k: e.k, q: e.q, out: K + " steals a card" });
      } else {
        log(Q + " picked a different card, but the card " + K + " chose is gone.");
        ilRes({ kind: "pick", k: e.k, q: e.q, out: "The card has vanished!" });
      }
    }
  } else if (e.kind === "guess") {
    if (e.b === e.a) {
      G.gold[e.k] += e.a;
      G.gold[e.q] += e.a;
      log(Q + " reads " + K + "’s mind: it was " + e.a + "! They both gain " + e.a + "g.");
      ilRes({ kind: "guess", k: e.k, q: e.q, a: e.a, b: e.b, out: "Correct! Both gain " + e.a + "g" });
    } else {
      G.gold[e.k] += 2 * e.a;
      log(Q + " guessed " + e.b + ", but it was " + e.a + ": " + K + " gains " + 2 * e.a + "g.");
      ilRes({ kind: "guess", k: e.k, q: e.q, a: e.a, b: e.b, out: "Wrong! " + K + " gains " + 2 * e.a + "g" });
    }
  }
  G.ilq = G.ilq.filter(function (x) {
    return x !== e;
  });
  return "";
}
function ilGlam(k, it) {
  var j = (G.ilgq || []).findIndex(function (x) {
    return x.k === k && x.u === +it.u;
  });
  if (j < 0) return "That unit has no disguise to choose.";
  var u = unitById(it.u);
  G.ilgq.splice(j, 1);
  if (!u || u.dead) return "";
  var d = it.d && def(it.d);
  if (d && d.id !== u.def && !d.elite && d.lvl !== 4 && d.id !== "fort" && hasKw(d, "seaborne") === isSeaU(u)) {
    u.gl = d.id;
    plog(k, "Your new " + def(u.def).name + " will look like a " + d.name + " to everyone else.");
  } else delete u.gl;
  return "";
}
(function () {
  var a0 = applyIntent0;
  applyIntent0 = function (from, it) {
    if (it && (it.a === "ilans" || it.a === "ilgl") && G) {
      var k = from || +it.as || acting;
      if (!from && !localOK(k)) return "That faction is played by someone else.";
      return it.a === "ilans" ? ilAnswer(k, it) : ilGlam(k, it);
    }
    return a0(from, it);
  };
})();
/* --- card effects --- */
function ilMine(k, p, key) {
  var u = unitById(p[key || "il_u"]);
  return u && u.owner === k && ilMobile(u) && !u.ph ? u : null;
}
FX["illusion-stunt-double"] = function (k, p) {
  var u = ilMine(k, p);
  if (!u || u.hid) return "Pick one of your units that isn’t already hidden.";
  u.hid = true;
  var ph = ilPhantom(u, u.at);
  ph.sd = 1;
  u.ilc = ph.id;
  plog(
    k,
    F[k].name + "’s " + def(u.def).name + " at " + cells[u.at].name + " slips away; a stunt double takes its place.",
  );
  return "";
};
FXSPEC["illusion-stunt-double"] = ["il_u"];
FX["illusion-doppelgangers"] = function (k, p) {
  var u = ilMine(k, p);
  if (!u) return "Pick one of your units.";
  ilPhantom(u, u.at);
  ilPhantom(u, u.at);
  sX("illusion-doppelgangers", { at: [u.at], ud: u.gl || u.def });
  log(F[k].name + " conjures two doppelgangers of a " + def(u.gl || u.def).name + " at " + cells[u.at].name + ".");
  return "";
};
FXSPEC["illusion-doppelgangers"] = ["il_u"];
FX["illusion-glamor"] = function (k, p) {
  ilF("ilgl", k)[k] = 5;
  log(F[k].name + " casts a Glamor: their next 5 new units can look like anything.");
  return "";
};
FXSPEC["illusion-glamor"] = [];
FX["illusion-parlour-game"] = function (k, p) {
  var q = +p.il_pl;
  if (!isSeat(q) || q === k || isOff(q)) return "Pick another player.";
  if (!ILRPS[p.il_rps]) return "Pick rock, paper or scissors.";
  ilQ("rps", k, q, p.il_rps);
  sX("illusion-parlour-game", { q: q, later: 1 });
  log(F[k].name + " challenges " + F[q].name + " to rock, paper, scissors!");
  return "";
};
FXSPEC["illusion-parlour-game"] = ["il_pl", "il_rps"];
FX["illusion-sleight-of-hand"] = function (k, p) {
  ilF("ilsl", k)[k] = 5;
  plog(k, F[k].name + " readies a Sleight of Hand: the next 5 units they buy are hidden behind illusory copies.");
  return "";
};
FXSPEC["illusion-sleight-of-hand"] = [];
FX["illusion-levitation"] = function (k, p) {
  var n = +p.il_grp,
    g = ilGrp(k, n).filter(function (u) {
      return !u.ph || true;
    });
  if (!g.length) return "Pick a space with your units.";
  g.forEach(function (u) {
    u.ifly = G.turn;
  });
  log(F[k].name + "’s group at " + cells[n].name + " levitates: Flying for the rest of the turn.");
  return "";
};
FXSPEC["illusion-levitation"] = ["il_grp"];
FX["illusion-banish"] = function (k, p) {
  var pr = String(p.il_bg !== undefined ? p.il_bg : p.il_grp + "|" + k).split("|"),
    n = +pr[0],
    q = pr[1] === undefined ? k : +pr[1];
  if (!cells[n] || !(isSeat(q) || q === CRS)) return "Pick a group to banish.";
  if (crOn() && isSeat(q) && q !== k) return "Pick your own group or an enemy group.";
  var sv = acting;
  acting = k;
  var g;
  try {
    g = ilGrp(q, n).filter(function (u) {
      return q === k || (!hidU(u) && !crStrong(u));
    });
  } finally {
    acting = sv;
  }
  if (!g.length) return "Pick a group you can see.";
  g.forEach(function (u) {
    carriedBy(u.id).forEach(function (c) {
      if (g.indexOf(c) < 0) g.push(c);
    });
  });
  if (G.cfxNext) {
    G.cfxNext.at = [n];
    G.cfxNext.x = G.cfxNext.x || {};
    G.cfxNext.x.q = q;
  }
  G.ilban = G.ilban || [];
  g.forEach(function (u) {
    G.ilban.push({ u: u, at: n, back: G.turn + 1, k: k });
  });
  G.units = G.units.filter(function (u) {
    return g.indexOf(u) < 0;
  });
  /* a banished group leaves any battle it was in */
  var bt = battleAt(n);
  if (bt) {
    var oc = CTX;
    CTX = bt;
    try {
      bt.sides = sidesOf(bt);
      settle(bt);
    } catch (e) {}
    CTX = oc;
  }
  log(
    F[k].name +
      " banishes " +
      (q === k ? "" : F[q].name + "\u2019s ") +
      g.length +
      " unit" +
      (g.length === 1 ? "" : "s") +
      " at " +
      cells[n].name +
      ": they vanish until the start of next turn" +
      (bt ? ", leaving the battle" : "") +
      ".",
  );
  return "";
};
FXSPEC["illusion-banish"] = ["il_bg"];
FX["illusion-misdirection"] = function (k, p) {
  var s = String(p.il_eg || "").split("|"),
    at = +s[0],
    o = +s[1];
  if (!battleAt(at) || !foeSide(o, k, at)) return "Pick an enemy group in a battle.";
  var f = ensureFx();
  f.ilhalf = (f.ilhalf || []).filter(function (h) {
    return h.t === G.turn;
  });
  f.ilhalf.push({ at: at, o: o, t: G.turn });
  sX("illusion-misdirection", { at: [at] });
  log(
    F[k].name +
      " misdirects " +
      F[o].name +
      " at " +
      cells[at].name +
      ": only half of that group can roll this combat.",
  );
  return "";
};
FXSPEC["illusion-misdirection"] = ["il_eg"];
FX["illusion-masquerade"] = function (k, p) {
  var u = ilMine(k, p),
    d = def(p.il_to);
  if (!u || u.ilo) return "Pick one of your units.";
  var ud = def(u.def);
  if (
    !d ||
    d.id === u.def ||
    d.elite ||
    d.lvl === 4 ||
    d.id === "fort" ||
    isAscForm(d) ||
    isFusedForm(d) ||
    (d.cost || 0) > (ud.cost || 0) ||
    hasKw(d, "seaborne") !== isSeaU(u)
  )
    return "Pick a different unit type that costs the same or less.";
  if (carriedBy(u.id).length && !hasKw(d, "transportation")) return "Unload the units it carries first.";
  var nm = ud.name;
  ilMorph(u, d.id, k);
  sX("illusion-masquerade", { at: [u.at] });
  log(F[k].name + "’s " + nm + " at " + cells[u.at].name + " becomes a " + d.name + " this turn.");
  return "";
};
FXSPEC["illusion-masquerade"] = ["il_u", "il_to"];
FX["illusion-encore"] = function (k, p) {
  return "You haven’t played a card to repeat yet.";
};
FXSPEC["illusion-encore"] = [];
FX["illusion-polymorph"] = function (k, p) {
  var u = unitById(p.il_eu);
  if (
    !u ||
    u.owner === k ||
    neut(u) ||
    crStrong(u) ||
    !ilMobile(u) ||
    u.def === "foot" ||
    u.ilo ||
    cells[u.at].sea ||
    carriedBy(u.id).length ||
    !foe(k, u.owner)
  )
    return "Pick an enemy unit on land (not a castle, Fortification or foot soldier).";
  var nm = def(u.def).name;
  ilMorph(u, "foot", k);
  sX("illusion-polymorph", { at: [u.at] });
  log(
    F[k].name +
      " polymorphs " +
      F[u.owner].name +
      "’s " +
      nm +
      " at " +
      cells[u.at].name +
      " into a Foot Soldier this turn.",
  );
  return "";
};
FXSPEC["illusion-polymorph"] = ["il_eu"];
FX["illusion-smoke-and-mirrors"] = function (k, p) {
  ilF("ilsmk", k)[k] = G.turn;
  var at = [];
  G.units.forEach(function (u) {
    if (u.owner === k && ilMobile(u) && at.indexOf(u.at) < 0) at.push(u.at);
  });
  sX("illusion-smoke-and-mirrors", { at: at.slice(0, 10) });
  log(F[k].name + " fills the field with Smoke and Mirrors: their units look like anything to anyone else this turn.");
  return "";
};
FXSPEC["illusion-smoke-and-mirrors"] = [];
FX["illusion-pick-a-card"] = function (k, p) {
  var q = +p.il_pl;
  if (!isSeat(q) || q === k || isOff(q)) return "Pick another player.";
  var h = G.cards.hand[q] || [],
    i = +p.il_ci;
  if (!h.length) return F[q].name + " has no Event cards in hand.";
  if (!(i >= 0 && i < h.length)) return "Pick one of their face-down Event cards.";
  ilQ("pick", k, q, h[i]);
  sX("illusion-pick-a-card", { q: q, later: 1 });
  log(F[k].name + " fans out " + F[q].name + "’s Event cards: pick a card, any card…");
  return "";
};
FXSPEC["illusion-pick-a-card"] = ["il_pl", "il_ci"];
FX["illusion-mind-reader"] = function (k, p) {
  var q = +p.il_pl,
    n = +p.il_n;
  if (!isSeat(q) || q === k || isOff(q)) return "Pick another player.";
  if (!(n >= 1 && n <= 6)) return "Pick a number from 1 to 6.";
  ilQ("guess", k, q, n);
  sX("illusion-mind-reader", { q: q, later: 1 });
  log(F[k].name + " thinks of a number from 1 to 6. " + F[q].name + " must read their mind!");
  return "";
};
FXSPEC["illusion-mind-reader"] = ["il_pl", "il_n"];
function ilMirrorSpots(k, n) {
  var g = ilGrp(k, n);
  if (!g.length) return [];
  var sea = g.every(isSeaU),
    fly = g.every(function (u) {
      return kw(u, "flying");
    });
  return cells[n].nb.filter(function (w) {
    var c = cells[w];
    if (c.dungeon) return false;
    if (!fly && !!c.sea !== !!sea) return false;
    return !G.units.some(function (u) {
      return u.at === w && !u.dead && u.owner !== k;
    });
  });
}
FX["illusion-hall-of-mirrors"] = function (k, p) {
  var n = +p.il_grp,
    g = ilGrp(k, n).filter(function (u) {
      return !u.ph;
    });
  if (!g.length) return "Pick a space with your units.";
  if (battleAt(n)) return "That group is in the middle of a battle.";
  var sp = shuffleArr(ilMirrorSpots(k, n).slice()).slice(0, 2);
  if (!sp.length) return "There’s no free space next to that group for the mirrors.";
  var all = [n].concat(sp),
    real = all[Math.floor(Math.random() * all.length)];
  g.forEach(function (u) {
    carriedBy(u.id).forEach(function (c) {
      if (g.indexOf(c) < 0) g.push(c);
    });
  });
  all.forEach(function (z) {
    if (z === real) return;
    g.forEach(function (u) {
      if (u.on) return;
      var ph = ilPhantom(u, z);
      ph.phx = G.turn;
      ph.ilfz = G.turn;
      ph.left = 0;
    });
  });
  g.forEach(function (u) {
    u.at = real;
    u.ilfz = G.turn;
    u.left = 0;
  });
  G.ilmir = (G.ilmir || []).filter(function (m) {
    return m.t === G.turn;
  });
  G.ilmir.push({ t: G.turn, k: k, at: all });
  sX("illusion-hall-of-mirrors", { at: all, sp: all });
  plog(k, "Hall of Mirrors: your real group is at " + cells[real].name + ".");
  log(
    F[k].name +
      "’s group at " +
      cells[n].name +
      " splits into a Hall of Mirrors across " +
      all.length +
      " spaces. Which one is real?",
  );
  return "";
};
FXSPEC["illusion-hall-of-mirrors"] = ["il_grp"];
window.RealmIllusion = function () {
  return {
    LIB: LIB,
    randDef: ilRandDef,
    FX: FX,
    rollSet: rollSet,
    ilLook: ilLook,
    snapshot: snapshot,
    revertTransforms: revertTransforms,
    specOf: specOf,
    mvOf: mvOf,
    ilSmokeScreen: ilSmokeScreen,
    hidSweep: hidSweep,
    maKDeck: maKDeck,
    MADT: MADT,
    cityTick: cityTick,
    cityHome: cityHome,
    citySpread: citySpread,
    maColTy: maColTy,
    diePts: diePts,
    ilWait: ilWait,
    TDEF: TDEF,
    LSET: LSET,
    WSET: WSET,
    CUSET: CUSET,
    GTERMS: GTERMS,
    BDEFS: BDEFS,
    cuSnap: cuSnap,
    cuScale: cuScale,
    cuIncome: cuIncome,
    cuLeader: cuLeader,
    dealHit: dealHit,
    dungeons: dungeons,
    conquest: conquest,
    winInit: winInit,
    maxHp: maxHp,
    doMove: doMove,
    stormSurge: stormSurge,
    reinfOptions: reinfOptions,
    joinFrom: joinFrom,
    inB: inB,
    pres: pres,
    hpLabel: hpLabel,
    joinPending: joinPending,
    stagingFor: stagingFor,
    hpNow: hpNow,
    planLocked: planLocked,
    planMove: planMove,
    declaredBattles: declaredBattles,
    doDeck: doDeck,
    pick1: pick1,
    rwNeed: rwNeed,
    rwSideBtns: rwSideBtns,
    retreatOptions: retreatOptions,
    fightRound: fightRound,
    rollSet: rollSet,
    waits: waits,
    settle: settle,
    drawPhase: drawPhase,
    hmax: hmax,
    tmax: tmax,
    doDiscard: doDiscard,
    cityScore: cityScore,
    cityDraw: function () {
      MACITYSIG = "";
      cityDraw();
    },
  };
};

/* --- Illusion visuals --- */
var ILV = "#c9b3ff",
  ILR = "#b0213a";
DRAWDUR.illusion = 1800;
DFX.illusion = { c: [ILLC, ILV, "#ffffff"] };
function ilPuff(L, x, y, dl, s) {
  s = s || 1;
  dl = dl || 0;
  for (var i = 0; i < 9; i++) {
    var a = (i / 9) * 6.283 + rnd(-0.3, 0.3),
      d = rnd(6, 13) * s,
      c = mfx(L, "circle", {
        cx: x,
        cy: y,
        r: rnd(4, 7) * s,
        fill: pk(["#f2eff7", "#dcd6e6", "#c7c0d4"]),
        "fill-opacity": 0.9,
      });
    sAn(
      c,
      [
        { transform: "translate(0,0) scale(.2)", opacity: 0 },
        {
          transform:
            "translate(" +
            (Math.cos(a) * d * 0.6).toFixed(1) +
            "px," +
            (Math.sin(a) * d * 0.5).toFixed(1) +
            "px) scale(1)",
          opacity: 0.95,
          offset: 0.25,
        },
        {
          transform:
            "translate(" +
            (Math.cos(a) * d).toFixed(1) +
            "px," +
            (Math.sin(a) * d * 0.7 - 6 * s).toFixed(1) +
            "px) scale(1.6)",
          opacity: 0,
        },
      ],
      { duration: 1100, delay: dl + rnd(0, 80), easing: "ease-out" },
    );
    sRm(c, dl + 1300);
  }
  for (var j = 0; j < 5; j++)
    sTwinkle(L, x + rnd(-14, 14) * s, y + rnd(-12, 8) * s, 2.2 * s, dl + 150 + j * 90, pk(["#fff", ILV, "#ffe9a8"]));
}
function ilHatP(L, x, y, s) {
  var G0 = mfx(L, "g", {}),
    g = mfx(G0, "g", { transform: "translate(0 " + (2 * (y - 5.5 * s)).toFixed(2) + ") scale(1 -1)" });
  mfx(g, "ellipse", { cx: x, cy: y, rx: 9 * s, ry: 2.4 * s, fill: "#141018", stroke: "#000", "stroke-width": 0.4 * s });
  mfx(g, "rect", {
    x: x - 5.5 * s,
    y: y - 11 * s,
    width: 11 * s,
    height: 11 * s,
    rx: 1 * s,
    fill: "#1c1722",
    stroke: "#000",
    "stroke-width": 0.4 * s,
  });
  mfx(g, "rect", { x: x - 5.5 * s, y: y - 3.6 * s, width: 11 * s, height: 2.2 * s, fill: ILR });
  mfx(g, "ellipse", { cx: x, cy: y - 11 * s, rx: 5.5 * s, ry: 1.3 * s, fill: "#2a2331" });
  mfx(g, "ellipse", { cx: x, cy: y, rx: 5.8 * s, ry: 1.6 * s, fill: "#050307" });
  return G0;
}
function ilWand(L, x, y, s) {
  var g = mfx(L, "g", {});
  mfx(g, "line", {
    x1: x,
    y1: y,
    x2: x + 14 * s,
    y2: y - 10 * s,
    stroke: "#111",
    "stroke-width": 1.8 * s,
    "stroke-linecap": "round",
  });
  mfx(g, "line", {
    x1: x,
    y1: y,
    x2: x + 2.6 * s,
    y2: y - 1.9 * s,
    stroke: "#fff",
    "stroke-width": 1.9 * s,
    "stroke-linecap": "round",
  });
  g.style.transformBox = "view-box";
  g.style.transformBox = "view-box";
  g.style.transformOrigin = (x + 14 * s).toFixed(1) + "px " + (y - 10 * s).toFixed(1) + "px";
  return g;
}
/* a top hat appears and a wand taps it twice; returns the time of the last tap */
function ilHat(L, x, y, dl, s, dur) {
  s = s || 1;
  dl = dl || 0;
  dur = dur || 2400;
  var h = ilHatP(L, x, y, s);
  h.style.transformBox = "fill-box";
  h.style.transformOrigin = "50% 100%";
  sAn(
    h,
    [
      { transform: "scaleY(0)", opacity: 0 },
      { transform: "scaleY(1.1)", opacity: 1, offset: 0.1 },
      { transform: "scaleY(1)", opacity: 1, offset: 0.16 },
      { transform: "scaleY(1)", opacity: 1, offset: 0.85 },
      { transform: "scaleY(0)", opacity: 0 },
    ],
    { duration: dur, delay: dl, easing: "ease-out" },
  );
  sRm(h, dl + dur + 50);
  var w = ilWand(L, x + 3 * s, y - 13 * s, s);
  sAn(
    w,
    [
      { transform: "rotate(-30deg)", opacity: 0 },
      { transform: "rotate(-30deg)", opacity: 1, offset: 0.12 },
      { transform: "rotate(8deg)", offset: 0.2 },
      { transform: "rotate(-20deg)", offset: 0.27 },
      { transform: "rotate(8deg)", offset: 0.34 },
      { transform: "rotate(-24deg)", opacity: 1, offset: 0.45 },
      { transform: "rotate(-24deg)", opacity: 0, offset: 0.55 },
      { opacity: 0 },
    ],
    { duration: dur, delay: dl, easing: "ease-in-out" },
  );
  sRm(w, dl + dur + 50);
  [0.2, 0.34].forEach(function (t) {
    for (var i = 0; i < 4; i++)
      sTwinkle(
        L,
        x + 3 * s + rnd(-6, 6) * s,
        y - 13 * s + rnd(-6, 4) * s,
        2 * s,
        dl + t * dur + i * 40,
        pk(["#fff", ILV, "#ffe9a8"]),
      );
  });
  return dl + 0.34 * dur;
}
function ilGhost(L, x, y, ic, dl, s, dx, dy) {
  s = s || 1;
  var g = mfx(L, "g", {});
  mfx(g, "circle", {
    cx: x,
    cy: y,
    r: 7 * s,
    fill: "#17130b",
    stroke: ILV,
    "stroke-width": 1.2 * s,
    "stroke-dasharray": "2 1.2",
  });
  mfx(
    g,
    "text",
    { x: x, y: y + 2.8 * s, "text-anchor": "middle", style: "font-size:" + (8 * s).toFixed(1) + "px" },
    ic || "👻",
  );
  g.style.transformBox = "fill-box";
  g.style.transformOrigin = "center";
  sAn(
    g,
    [
      { transform: "translate(0,0) scale(.2)", opacity: 0 },
      {
        transform:
          "translate(" + ((dx || 0) * 0.6).toFixed(1) + "px," + ((dy || 0) * 0.6).toFixed(1) + "px) scale(1.1)",
        opacity: 0.85,
        offset: 0.3,
      },
      { transform: "translate(" + (dx || 0) + "px," + (dy || 0) + "px) scale(1)", opacity: 0.75, offset: 0.8 },
      { transform: "translate(" + (dx || 0) + "px," + (dy || 0) + "px) scale(1)", opacity: 0 },
    ],
    { duration: 2000, delay: dl || 0, easing: "ease-out" },
  );
  sRm(g, (dl || 0) + 2100);
  return g;
}
function ilCardP(L, x, y, s, suit) {
  var g = mfx(L, "g", {});
  mfx(g, "rect", {
    x: x - 3.6 * s,
    y: y - 5 * s,
    width: 7.2 * s,
    height: 10 * s,
    rx: 1 * s,
    fill: "#faf7f0",
    stroke: "#2a2a30",
    "stroke-width": 0.4 * s,
  });
  mfx(
    g,
    "text",
    {
      x: x,
      y: y + 2.2 * s,
      "text-anchor": "middle",
      style: "font-size:" + (6 * s).toFixed(1) + "px;fill:" + (suit === "♥" || suit === "♦" ? ILR : "#111"),
    },
    suit,
  );
  return g;
}
function ilFan(L, x, y, dl, s) {
  s = s || 1;
  dl = dl || 0;
  ["♠", "♥", "♣", "♦", "♥"].forEach(function (su, i) {
    var c = ilCardP(L, x, y, s, su),
      a = (i - 2) * 22;
    c.style.transformBox = "view-box";
    c.style.transformBox = "view-box";
    c.style.transformOrigin = x + "px " + (y + 8 * s) + "px";
    sAn(
      c,
      [
        { transform: "rotate(0) scale(.3)", opacity: 0 },
        { transform: "rotate(" + a + "deg) scale(1)", opacity: 1, offset: 0.25, easing: "ease-out" },
        { transform: "rotate(" + a + "deg) scale(1)", opacity: 1, offset: 0.7 },
        { transform: "rotate(" + (a + 180) + "deg) scale(.4)", opacity: 0 },
      ],
      { duration: 2200, delay: dl + i * 60, easing: "ease-in-out" },
    );
    sRm(c, dl + 2400);
  });
}
function ilMirrorP(L, x, y, dl, s) {
  s = s || 1;
  dl = dl || 0;
  var g = mfx(L, "g", {});
  mfx(g, "ellipse", {
    cx: x,
    cy: y - 10 * s,
    rx: 7 * s,
    ry: 10 * s,
    fill: "#cfd6e4",
    stroke: "#b8952a",
    "stroke-width": 1.6 * s,
  });
  mfx(g, "ellipse", { cx: x, cy: y - 10 * s, rx: 5.4 * s, ry: 8.4 * s, fill: "#8d9bb5" });
  var sh = mfx(g, "line", {
    x1: x - 4 * s,
    y1: y - 14 * s,
    x2: x + 1 * s,
    y2: y - 19 * s,
    stroke: "#fff",
    "stroke-width": 1.2 * s,
    "stroke-linecap": "round",
    "stroke-opacity": 0.9,
  });
  g.style.transformBox = "fill-box";
  g.style.transformOrigin = "50% 100%";
  sAn(
    g,
    [
      { transform: "scaleY(0)", opacity: 0 },
      { transform: "scaleY(1)", opacity: 1, offset: 0.15 },
      { transform: "scaleY(1)", opacity: 1, offset: 0.85 },
      { opacity: 0 },
    ],
    { duration: 2600, delay: dl, easing: "ease-out" },
  );
  sAn(
    sh,
    [
      { transform: "translateX(-3px)", opacity: 0 },
      { transform: "translateX(-3px)", opacity: 0, offset: 0.3 },
      { transform: "translateX(6px)", opacity: 1, offset: 0.5 },
      { transform: "translateX(10px)", opacity: 0, offset: 0.7 },
      { opacity: 0 },
    ],
    { duration: 2600, delay: dl },
  );
  sRm(g, dl + 2700);
  return g;
}
function ilEmo(L, x, y, e, dl, s, dur) {
  var t = mfx(
    L,
    "text",
    { x: x, y: y, "text-anchor": "middle", style: "font-size:" + (12 * (s || 1)).toFixed(1) + "px" },
    e,
  );
  sAn(
    t,
    [
      { transform: "scale(.2)", opacity: 0 },
      { transform: "scale(1.25)", opacity: 1, offset: 0.25 },
      { transform: "scale(1)", opacity: 1, offset: 0.75 },
      { transform: "scale(1) translateY(-6px)", opacity: 0 },
    ],
    { duration: dur || 1800, delay: dl || 0, easing: "ease-out" },
  );
  sRm(t, (dl || 0) + (dur || 1800) + 60);
  return t;
}
function ilIconAt(n, k) {
  var u = G.units.filter(function (x) {
    return x.at === n && x.owner === k && !x.dead;
  })[0];
  return u ? icon(u) : "⚔️";
}
function ilSmokeScreen() {
  try {
    /* the smoke covers the map area only, not the whole window */
    var mw = document.querySelector(".mapwrap"),
      sv = document.getElementById("map"),
      mr = mw && mw.getBoundingClientRect(),
      sr = sv && sv.getBoundingClientRect(),
      W = sr ? Math.round(sr.width) : 0,
      H = sr ? Math.round(sr.height) : 0;
    if (!W || !H) return;
    var old = document.getElementById("ilsm");
    if (old) old.remove();
    var ov = document.createElement("div");
    ov.id = "ilsm";
    /* exactly over the map picture: the hand tab underneath stays clear */
    ov.style.cssText =
      "position:absolute;z-index:60;pointer-events:none;overflow:hidden;left:" +
      Math.round(sr.left - mr.left) +
      "px;top:" +
      Math.round(sr.top - mr.top) +
      "px;width:" +
      W +
      "px;height:" +
      H +
      "px";
    mw.appendChild(ov);
    var dpr = 0.5,
      cv = document.createElement("canvas");
    cv.width = W * dpr;
    cv.height = H * dpr;
    cv.style.cssText = "position:absolute;inset:0;width:100%;height:100%";
    ov.appendChild(cv);
    var cx = cv.getContext && cv.getContext("2d");
    if (!cx) {
      ov.remove();
      return;
    }
    cx.scale(dpr, dpr);
    var ox = W / 2,
      oy = H * 0.55,
      D = Math.hypot(W, H),
      P = [],
      cols = [
        [214, 206, 228],
        [168, 152, 196],
        [120, 104, 150],
        [236, 232, 244],
        [92, 78, 118],
      ];
    for (var i = 0; i < 110; i++) {
      var a = Math.random() * Math.PI * 2,
        sp = (0.25 + Math.random() * 0.9) * D * 0.0009,
        c = cols[i % cols.length];
      P.push({
        x: ox + (Math.random() - 0.5) * 40,
        y: oy + (Math.random() - 0.5) * 40,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - 0.03,
        r: 14 + Math.random() * 30,
        g: (0.12 + Math.random() * 0.2) * D * 0.0006,
        c: c,
        a: 0.28 + Math.random() * 0.3,
        d: Math.random() * 260,
        s: Math.random() * 6,
      });
    }
    var t0 = performance.now(),
      T_SH = 1650,
      done = false;
    function draw(now) {
      if (done || !ov.isConnected) return;
      var t = now - t0;
      cx.clearRect(0, 0, W, H);
      var base = Math.min(1, Math.max(0, (t - 250) / 700));
      if (base > 0) {
        var bg = cx.createRadialGradient(ox, oy, 0, ox, oy, D * 0.75);
        bg.addColorStop(0, "rgba(150,136,178," + 0.92 * base + ")");
        bg.addColorStop(1, "rgba(52,42,70," + 0.95 * base + ")");
        cx.fillStyle = bg;
        cx.fillRect(0, 0, W, H);
      }
      P.forEach(function (p) {
        var lt = t - p.d;
        if (lt < 0) return;
        var e = Math.min(lt, 1300),
          k = 1 - Math.exp(-e / 420);
        var x = p.x + p.vx * 420 * k * (1 + e / 900) + Math.sin((t + p.s * 300) / 500) * 6,
          y = p.y + p.vy * 420 * k * (1 + e / 900),
          r = p.r + p.g * e * 1.6,
          al = p.a * Math.min(1, lt / 120);
        var g = cx.createRadialGradient(x, y, 0, x, y, r);
        g.addColorStop(0, "rgba(" + p.c + "," + al + ")");
        g.addColorStop(0.55, "rgba(" + p.c + "," + al * 0.55 + ")");
        g.addColorStop(1, "rgba(" + p.c + ",0)");
        cx.fillStyle = g;
        cx.beginPath();
        cx.arc(x, y, r, 0, 7);
        cx.fill();
      });
      if (t < 180) {
        cx.fillStyle = "rgba(255,250,255," + 0.5 * (1 - t / 180) + ")";
        cx.fillRect(0, 0, W, H);
      }
      if (t < T_SH) requestAnimationFrame(draw);
      else {
        done = true;
        shatter();
      }
    }
    requestAnimationFrame(draw);
    /* cracks just before the shatter */
    var ix = W * (0.42 + Math.random() * 0.16),
      iy = H * (0.4 + Math.random() * 0.2),
      NS = "http://www.w3.org/2000/svg";
    setTimeout(function () {
      if (!ov.isConnected) return;
      var sv = document.createElementNS(NS, "svg");
      sv.setAttribute("width", W);
      sv.setAttribute("height", H);
      sv.style.cssText = "position:absolute;inset:0;z-index:2";
      ov.appendChild(sv);
      ov._cr = sv;
      for (var j = 0; j < 16; j++) {
        var a = (j / 16) * Math.PI * 2 + (Math.random() - 0.5) * 0.3,
          x = ix,
          y = iy,
          d = "M" + x + " " + y,
          L = D * (0.25 + Math.random() * 0.5),
          st = 6 + Math.floor(Math.random() * 4);
        for (var q = 0; q < st; q++) {
          a += (Math.random() - 0.5) * 0.5;
          x += (Math.cos(a) * L) / st;
          y += (Math.sin(a) * L) / st;
          d += " L" + x.toFixed(1) + " " + y.toFixed(1);
        }
        var pa = document.createElementNS(NS, "path");
        pa.setAttribute("d", d);
        pa.setAttribute("fill", "none");
        pa.setAttribute("stroke", "rgba(255,255,255,.95)");
        pa.setAttribute("stroke-width", j % 3 ? 1.2 : 2.2);
        pa.setAttribute("stroke-linecap", "round");
        pa.style.filter = "drop-shadow(0 0 3px rgba(220,210,255,.9))";
        sv.appendChild(pa);
        var ln = pa.getTotalLength ? pa.getTotalLength() : 800;
        pa.style.strokeDasharray = ln;
        pa.style.strokeDashoffset = ln;
        pa.animate([{ strokeDashoffset: ln }, { strokeDashoffset: 0 }], {
          duration: 260 + Math.random() * 120,
          delay: j * 8,
          easing: "cubic-bezier(.2,.8,.3,1)",
          fill: "forwards",
        });
      }
      for (var m = 1; m <= 2; m++) {
        var c = document.createElementNS(NS, "circle");
        c.setAttribute("cx", ix);
        c.setAttribute("cy", iy);
        c.setAttribute("r", m * D * 0.07);
        c.setAttribute("fill", "none");
        c.setAttribute("stroke", "rgba(255,255,255,.7)");
        c.setAttribute("stroke-width", 1);
        c.setAttribute("stroke-dasharray", "14 9 4 12");
        c.style.opacity = 0;
        c.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 120, delay: 120 + m * 60, fill: "forwards" });
        sv.appendChild(c);
      }
      var fl = document.createElement("div");
      fl.style.cssText =
        "position:absolute;inset:0;z-index:3;background:radial-gradient(circle at " +
        ix +
        "px " +
        iy +
        "px,rgba(255,255,255,.9),rgba(255,255,255,0) 40%)";
      ov.appendChild(fl);
      fl.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: "forwards" });
    }, T_SH - 420);
    function shatter() {
      if (!ov.isConnected) return;
      var A = 11 + Math.floor(Math.random() * 3),
        angs = [],
        rings = [0, D * 0.08, D * 0.22, D * 0.42, D * 1.1];
      for (var i = 0; i < A; i++) angs.push(((i + (Math.random() - 0.5) * 0.6) / A) * Math.PI * 2);
      var R = angs.map(function () {
        return rings.map(function (r, ri) {
          return ri && ri < rings.length - 1 ? r * (0.75 + Math.random() * 0.5) : r;
        });
      });
      function pt(ai, ri) {
        var a = angs[ai % A],
          r = R[ai % A][ri];
        return [ix + Math.cos(a) * r, iy + Math.sin(a) * r];
      }
      for (var ai = 0; ai < A; ai++)
        for (var ri = 0; ri < rings.length - 1; ri++) {
          var ps =
            ri === 0
              ? [pt(ai, 0), pt(ai, 1), pt(ai + 1, 1)]
              : [pt(ai, ri), pt(ai, ri + 1), pt(ai + 1, ri + 1), pt(ai + 1, ri)];
          var mx = 0,
            my = 0;
          ps.forEach(function (p) {
            mx += p[0];
            my += p[1];
          });
          mx /= ps.length;
          my /= ps.length;
          var bx0 = Math.max(
              0,
              Math.floor(
                Math.min.apply(
                  0,
                  ps.map(function (p) {
                    return p[0];
                  }),
                ),
              ),
            ),
            by0 = Math.max(
              0,
              Math.floor(
                Math.min.apply(
                  0,
                  ps.map(function (p) {
                    return p[1];
                  }),
                ),
              ),
            ),
            bx1 = Math.min(
              W,
              Math.ceil(
                Math.max.apply(
                  0,
                  ps.map(function (p) {
                    return p[0];
                  }),
                ),
              ),
            ),
            by1 = Math.min(
              H,
              Math.ceil(
                Math.max.apply(
                  0,
                  ps.map(function (p) {
                    return p[1];
                  }),
                ),
              ),
            );
          var bw = bx1 - bx0,
            bh = by1 - by0;
          if (bw < 2 || bh < 2) continue;
          var wr = document.createElement("div");
          wr.style.cssText =
            "position:absolute;left:" +
            bx0 +
            "px;top:" +
            by0 +
            "px;width:" +
            bw +
            "px;height:" +
            bh +
            "px;z-index:1;will-change:transform,opacity";
          var sh = document.createElement("div");
          sh.style.cssText =
            "position:absolute;inset:0;clip-path:polygon(" +
            ps
              .map(function (p) {
                return (p[0] - bx0).toFixed(1) + "px " + (p[1] - by0).toFixed(1) + "px";
              })
              .join(",") +
            ")";
          var c2 = document.createElement("canvas");
          c2.width = Math.round(bw * dpr);
          c2.height = Math.round(bh * dpr);
          c2.style.cssText = "position:absolute;inset:0;width:100%;height:100%";
          var x2 = c2.getContext("2d");
          if (x2) {
            x2.drawImage(cv, bx0 * dpr, by0 * dpr, c2.width, c2.height, 0, 0, c2.width, c2.height);
            x2.beginPath();
            ps.forEach(function (q, qi) {
              x2[qi ? "lineTo" : "moveTo"]((q[0] - bx0) * dpr, (q[1] - by0) * dpr);
            });
            x2.closePath();
            x2.strokeStyle = "rgba(255,255,255,.95)";
            x2.lineWidth = 1.6;
            x2.stroke();
          }
          sh.appendChild(c2);
          var gl = document.createElement("i");
          var ga = Math.floor(Math.random() * 360);
          gl.style.cssText =
            "position:absolute;inset:0;background:linear-gradient(" +
            ga +
            "deg,rgba(255,255,255,0) 35%,rgba(255,255,255,.35) 48%,rgba(255,255,255,0) 60%)";
          sh.appendChild(gl);
          wr.appendChild(sh);
          ov.appendChild(wr);
          var dx = mx - ix,
            dy = my - iy,
            dd = Math.hypot(dx, dy) || 1,
            push = (60 + Math.random() * 120) * (ri === 0 ? 1.6 : 1),
            rot = (Math.random() - 0.5) * (ri === 0 ? 120 : 70),
            fall = H * (0.5 + Math.random() * 0.6),
            dl = ri * 45 + Math.random() * 60,
            du = 900 + Math.random() * 500;
          wr.style.transformOrigin = mx - bx0 + "px " + (my - by0) + "px";
          wr.animate(
            [
              { transform: "none", opacity: 1 },
              {
                transform:
                  "translate(" +
                  (dx / dd) * push * 0.35 +
                  "px," +
                  (dy / dd) * push * 0.35 +
                  "px) rotate(" +
                  rot * 0.15 +
                  "deg)",
                opacity: 1,
                offset: 0.12,
              },
              {
                transform:
                  "translate(" +
                  (dx / dd) * push +
                  "px," +
                  ((dy / dd) * push + fall) +
                  "px) rotate(" +
                  rot +
                  "deg) scale(.85)",
                opacity: 0,
              },
            ],
            { duration: du, delay: dl, easing: "cubic-bezier(.35,0,.8,.6)", fill: "forwards" },
          );
        }
      cv.remove();
      if (ov._cr) ov._cr.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, fill: "forwards" });
      setTimeout(function () {
        ov.remove();
      }, 1800);
    }
    setTimeout(function () {
      if (ov.isConnected) ov.remove();
    }, 6000);
  } catch (e) {
    var o = document.getElementById("ilsm");
    if (o) o.remove();
  }
}
function illusionSpecial(fx) {
  var cid = fx && fx.cid;
  if (!cid || cid.indexOf("illusion-") !== 0 || !G) return;
  var L = pfxTop() || polLayer();
  if (!L) return;
  var q = fx.q || {},
    x = fx.x || {},
    me = sHome(fx.k);
  function each(list, fn) {
    (list || []).forEach(function (n, i) {
      var p = sP(n);
      if (p) fn(p, i, n);
    });
  }
  if (cid === "illusion-encore") {
    var c0 = (fx.at || [])[0],
      p0 = sP(c0) || me;
    if (p0) {
      var sp = mfx(L, "path", {
        d:
          "M" +
          (p0[0] - 6) +
          " " +
          (p0[1] - 60) +
          " L" +
          (p0[0] + 6) +
          " " +
          (p0[1] - 60) +
          " L" +
          (p0[0] + 22) +
          " " +
          (p0[1] + 8) +
          " L" +
          (p0[0] - 22) +
          " " +
          (p0[1] + 8) +
          " Z",
        fill: "#fff6c8",
        "fill-opacity": 0.22,
      });
      sAn(sp, [{ opacity: 0 }, { opacity: 1, offset: 0.2 }, { opacity: 1, offset: 0.8 }, { opacity: 0 }], {
        duration: 2600,
      });
      sRm(sp, 2700);
      var t = mfx(
        L,
        "text",
        {
          x: p0[0],
          y: p0[1] - 26,
          "text-anchor": "middle",
          style: "font:italic 800 11px Georgia,serif;fill:#ffe9a8;stroke:#1a1205;stroke-width:2.5px;paint-order:stroke",
        },
        "Encore!",
      );
      sAn(
        t,
        [
          { transform: "scale(.3)", opacity: 0 },
          { transform: "scale(1.2)", opacity: 1, offset: 0.25 },
          { transform: "scale(1)", opacity: 1, offset: 0.8 },
          { opacity: 0 },
        ],
        { duration: 1800 },
      );
      sRm(t, 1900);
    }
    if (x.as && x.as !== "illusion-stunt-double" && x.as !== "illusion-sleight-of-hand") {
      var f2 = Object.assign({}, fx, { cid: x.as });
      setTimeout(function () {
        try {
          illusionSpecial(f2);
        } catch (e) {}
      }, 500);
    }
    return;
  }
  if (cid === "illusion-stunt-double")
    each(fx.at, function (p) {
      ilPuff(L, p[0], p[1], 0, 1.2);
      ilEmo(L, p[0], p[1] - 18, "🎭", 200, 1.2);
    });
  if (cid === "illusion-doppelgangers")
    each(fx.at, function (p, i, n) {
      var ic = ilIconAt(n, fx.k),
        tt = ilHat(L, p[0], p[1] + 10, 0, 1.1);
      [-1, 1].forEach(function (sd, j) {
        setTimeout(
          function () {
            ilPuff(L, p[0] + sd * 16, p[1], 0, 0.8);
            ilGhost(L, p[0], p[1], ic, 0, 1.2, sd * 16, -2);
          },
          tt + 100 + j * 150,
        );
      });
    });
  if (cid === "illusion-glamor" && me) {
    ilMirrorP(L, me[0] - 10, me[1] + 4, 0, 1.2);
    ilEmo(L, me[0] + 10, me[1] - 14, "🎭", 400, 1.2, 2200);
    for (var i = 0; i < 6; i++)
      sTwinkle(L, me[0] + rnd(-18, 18), me[1] + rnd(-24, 4), 2.2, 300 + i * 150, pk(["#fff", ILV, "#ffe9a8"]));
  }
  if ((cid === "illusion-parlour-game" || cid === "illusion-pick-a-card" || cid === "illusion-mind-reader") && me) {
    ctrFx(
      me[0],
      me[1] - 10,
      function (L2) {
        if (cid === "illusion-pick-a-card") ilFan(L2, me[0], me[1] - 10, 0, 2.2);
        else if (cid === "illusion-mind-reader") {
          ilEmo(L2, me[0], me[1] - 4, "🔮", 0, 2.6, 2600);
          for (var j = 0; j < 5; j++)
            ilEmo(
              L2,
              me[0] + Math.cos(j * 1.256) * 22,
              me[1] - 12 + Math.sin(j * 1.256) * 14,
              "❓",
              300 + j * 180,
              1,
              1400,
            );
        } else {
          var hs = ["✊", "✋", "✌️"];
          hs.forEach(function (h, j) {
            [0, 1].forEach(function (r) {
              ilEmo(L2, me[0] + (r ? 18 : -18), me[1] - 6, h, j * 450 + r * 60, 2, 500);
            });
          });
          ilEmo(L2, me[0], me[1] - 6, "⚡", 1400, 1.6, 900);
        }
      },
      2800,
      60,
    );
  }
  if (cid === "illusion-levitation")
    each(fx.at, function (p, i, n) {
      var ic = ilIconAt(n, fx.k);
      ilHat(L, p[0] + 14, p[1] + 10, 0, 0.8, 2000);
      ilGhost(L, p[0], p[1] + 4, ic, 300, 1.1, 0, -16);
      for (var j = 0; j < 6; j++) sTwinkle(L, p[0] + rnd(-12, 12), p[1] + rnd(0, 10), 2, 400 + j * 120, ILV);
    });
  if (cid === "illusion-banish")
    each(fx.at, function (p, i, n) {
      var tt = ilHat(L, p[0], p[1] + 10, 0, 1.3, 2400);
      ilGhost(L, p[0], p[1] - 12, ilIconAt(n, (fx.x && fx.x.q) || fx.k) === "⚔️" ? "🎩" : ilIconAt(n, (fx.x && fx.x.q) || fx.k), 0, 1, 0, 18);
      setTimeout(function () {
        ilPuff(L, p[0], p[1] + 2, 0, 1.4);
      }, tt + 80);
    });
  if (cid === "illusion-misdirection")
    each(fx.at, function (p) {
      ilFan(L, p[0], p[1] - 6, 0, 1.3);
      for (var j = 0; j < 4; j++) ilEmo(L, p[0] + rnd(-18, 18), p[1] + rnd(-20, 6), "❓", 200 + j * 200, 1, 1400);
    });
  if (cid === "illusion-masquerade" || cid === "illusion-polymorph")
    each(fx.at, function (p) {
      var w = ilWand(L, p[0] + 8, p[1] - 14, 1.2);
      sAn(
        w,
        [
          { transform: "rotate(-30deg)", opacity: 0 },
          { transform: "rotate(-30deg)", opacity: 1, offset: 0.2 },
          { transform: "rotate(10deg)", opacity: 1, offset: 0.4 },
          { opacity: 0 },
        ],
        { duration: 1200 },
      );
      sRm(w, 1300);
      setTimeout(function () {
        ilPuff(L, p[0], p[1], 0, 1.3);
        ilEmo(L, p[0], p[1] - 16, cid === "illusion-polymorph" ? "🐑" : "🎭", 250, 1.3);
      }, 420);
    });
  if (cid === "illusion-smoke-and-mirrors") ilSmokeScreen();
  if (cid === "illusion-smoke-and-mirrors")
    each(fx.at, function (p, i) {
      if (i < 8) {
        ilPuff(L, p[0], p[1], i * 150, 1.1);
        ilMirrorP(L, p[0] + 12, p[1] + 6, i * 150 + 200, 0.7);
      }
    });
  if (cid === "illusion-hall-of-mirrors")
    each(x.sp || fx.at, function (p, i) {
      ilMirrorP(L, p[0], p[1] + 8, i * 200, 1.3);
      ilPuff(L, p[0], p[1], 600 + i * 200, 1);
    });
}
/* lasting markers: your phantoms (only you see them), banished groups and the hall of mirrors */
function illusionPers(L, W, f) {
  var v = acting,
    by = {};
  G.units.forEach(function (u) {
    if (!u.ph || u.dead || u.owner !== v || fogged(u.at)) return;
    by[u.at] = (by[u.at] || 0) + 1;
  });
  Object.keys(by).forEach(function (at) {
    if (1) return;
    W("ilph|" + v + "|" + at + "|" + by[at], function () {
      var c = grpCenter(+at, v);
      if (!c) return null;
      var b = emojiBadge(L, c[0] - 16, c[1] + 10, "👻"),
        t = el(
          "text",
          {
            x: c[0] - 9,
            y: c[1] + 6,
            style: "font:800 6px system-ui,sans-serif;fill:#fff;stroke:#000;stroke-width:1.5px;paint-order:stroke",
          },
          b,
        );
      t.textContent = by[at];
      var ti = el("title", {}, b);
      ti.textContent = by[at] + " of these are illusory copies (only you can tell)";
      return b;
    });
  });
  var ban = {};
  (G.ilban || []).forEach(function (b) {
    if (!fogged(b.at)) ban[b.at] = 1;
  });
  Object.keys(ban).forEach(function (at) {
    if (csCan()) return;
    W("ilbn|" + at, function () {
      var p = cells[at].p,
        b = emojiBadge(L, p[0], p[1] - 14, "🎩"),
        ti = el("title", {}, b);
      ti.textContent = "A banished group will reappear here next turn";
      return b;
    });
  });
  (G.ilmir || []).forEach(function (m) {
    if (m.t !== G.turn) return;
    m.at.forEach(function (at) {
      if (fogged(at)) return;
      W("ilmr|" + at, function () {
        var p = cells[at].p;
        return emojiBadge(L, p[0] + 16, p[1] - 20, "🪞");
      });
    });
  });
  var mo = {};
  G.units.forEach(function (u) {
    if (u.ilo && !u.dead && !hidU(u) && !fogged(u.at)) mo[u.at + "|" + u.owner] = 1;
  });
  Object.keys(mo).forEach(function (key) {
    if (csCan()) return;
    var pr = key.split("|");
    W("ilmo|" + key, function () {
      var c = grpCenter(+pr[0], +pr[1]);
      return c ? emojiBadge(L, c[0] + 16, c[1] - 20, "🌀") : null;
    });
  });
}
/* puffs of smoke whenever a phantom pops or a banished group returns */
var ILPF = {},
  ILTMP = {},
  ILPEND = {};
function ilStartPop(at, ms) {
  /* the battle may start in the same moment as the copies are noted */
  if (ms) ilPuffWatch();
  var l = ILPEND[at];
  if (!l || !l.length) return;
  delete ILPEND[at];
  setTimeout(
    function () {
      l.forEach(function (f) {
        f();
      });
    },
    ms || 1300,
  );
}
function ilPuffWatch() {
  if (!G || !G.ilpf) return;
  var L = pfxTop() || polLayer();
  if (!L) return;
  var redraw = false;
  G.ilpf.forEach(function (p) {
    if (ILPF[p.t]) return;
    ILPF[p.t] = 1;
    var age = Date.now() - parseInt(String(p.t).slice(0, -3), 36);
    if (!(age < 8000)) return;
    var c = sP(p.at);
    if (p.bt && p.us && !reduceMo()) {
      var key = p.t,
        fired = false,
        fire = function () {
          if (fired) return;
          fired = true;
          if (disPop(p, key)) return;
          var pts = [];
          try {
            var os = {};
            p.us.forEach(function (x) {
              os[x.o] = 1;
            });
            Array.prototype.forEach.call(tokG.querySelectorAll('[data-tok^="' + p.at + '|"]'), function (t) {
              var kk = t.getAttribute("data-tok").split("|");
              if (os[kk[1]] && (+kk[1] !== acting || kk[2].indexOf("~ph") >= 0))
                pts.push([+t.getAttribute("data-x"), +t.getAttribute("data-y")]);
            });
          } catch (e) {}
          delete ILTMP[key];
          try {
            var L2 = pfxTop() || polLayer(),
              c2 = sP(p.at);
            if (L2) {
              if (!pts.length && c2) pts.push(c2);
              pts.forEach(function (q) {
                ilPuff(L2, q[0], q[1], 0, 1.9);
              });
            }
            drawTokens();
          } catch (e) {}
        };
      ILTMP[key] = { at: p.at, us: p.us };
      redraw = true;
      /* the phantoms pop when THEIR battle's animation starts (ilStartPop), or after 12 s if it never plays */
      (ILPEND[p.at] = ILPEND[p.at] || []).push(fire);
      setTimeout(fire, 12000);
      return;
    }
    if (p.us && disGone(p)) return;
    if (c && !reduceMo() && !p.fd) ilPuff(L, c[0], c[1], 0, 1.2);
  });
  if (redraw)
    try {
      drawTokens();
    } catch (e) {}
}
(function () {
  var dt = drawTokens;
  drawTokens = function () {
    var tmp = [];
    try {
      if (G && G.units)
        Object.keys(ILTMP).forEach(function (k) {
          ILTMP[k].us.forEach(function (x, i) {
            var u = { id: -1 - tmp.length, def: x.d, owner: x.o, at: ILTMP[k].at, hp: x.hp, left: 0, ph: 1, lid: x.i };
            if (x.gl) u.gl = x.gl;
            tmp.push(u);
          });
        });
      if (tmp.length) G.units = G.units.concat(tmp);
    } catch (e) {}
    try {
      return dt.apply(this, arguments);
    } finally {
      if (tmp.length && G)
        G.units = G.units.filter(function (u) {
          return tmp.indexOf(u) < 0;
        });
    }
  };
})();
/* deck draw ("From the hat") and discard ("Vanishing act") */
var ILLKF = [
  { opacity: 0 },
  { opacity: 0, offset: 0.44 },
  { opacity: 1, transform: "translateY(52%) scale(.22)", offset: 0.45, easing: "cubic-bezier(.2,.8,.3,1.15)" },
  { opacity: 1, transform: "translateY(-5%) scale(1.04)", offset: 0.68 },
  { opacity: 1, transform: "none" },
];
/* draw ("From the hat"): an upturned top hat appears, a wand taps its rim twice, and the card springs up out of it */
function illusionDrawFx(L, W, H, dur) {
  var hw = W * 0.92,
    hy = H * 0.62,
    hat = dfxEl(
      L,
      "dhat",
      "left:" +
        (W / 2 - hw / 2).toFixed(0) +
        "px;top:" +
        hy.toFixed(0) +
        "px;width:" +
        hw.toFixed(0) +
        "px;height:" +
        (H * 0.5).toFixed(0) +
        "px",
    );
  hat.innerHTML = "<i></i><u></u><b></b>";
  hat.animate(
    [
      { opacity: 0, transform: "translateY(14px) scaleY(.2)" },
      { opacity: 1, transform: "none", offset: 0.1 },
      { opacity: 1, transform: "none", offset: 0.44 },
      { transform: "scaleY(.9) scaleX(1.06)", offset: 0.47 },
      { opacity: 1, transform: "none", offset: 0.52 },
      { opacity: 0, transform: "translateY(24px) scaleY(.5)", offset: 0.6 },
      { opacity: 0 },
    ],
    { duration: dur, easing: "linear", fill: "both" },
  );
  var wd = dfxEl(
    L,
    "dwand",
    "left:" +
      (W * 0.62).toFixed(0) +
      "px;top:" +
      (hy - H * 0.22).toFixed(0) +
      "px;width:" +
      (W * 0.55).toFixed(0) +
      "px;height:6px",
  );
  wd.animate(
    [
      { opacity: 0, transform: "rotate(-50deg)" },
      { opacity: 1, transform: "rotate(-50deg)", offset: 0.1 },
      { transform: "rotate(-15deg)", offset: 0.2 },
      { transform: "rotate(-45deg)", offset: 0.27 },
      { transform: "rotate(-15deg)", offset: 0.34 },
      { transform: "rotate(-50deg)", opacity: 1, offset: 0.44 },
      { opacity: 0, offset: 0.52 },
      { opacity: 0 },
    ],
    { duration: dur, easing: "ease-in-out", fill: "both" },
  );
  [0.2, 0.34, 0.46].forEach(function (t, j) {
    for (var k = 0; k < (j === 2 ? 16 : 6); k++) {
      var a = j === 2 ? rnd(3.4, 6) : rnd(0, 6.283),
        r = (j === 2 ? rnd(30, 75) : rnd(8, 22)) * (W / 120),
        cx = j === 2 ? W / 2 : W * 0.64,
        cy = j === 2 ? hy : hy + H * 0.02,
        sp = dfxEl(L, "dsprk", "left:" + cx.toFixed(0) + "px;top:" + cy.toFixed(0) + "px", pk(["✦", "✧", "★"]));
      sp.style.color = pk(["#fff", "#c9b3ff", "#ffe9a8", "#ff9ad1"]);
      sp.animate(
        [
          { opacity: 0, transform: "translate(-50%,-50%) scale(.3)" },
          { opacity: 0, offset: t },
          { opacity: 1, transform: "translate(-50%,-50%) scale(1.2)", offset: t + 0.02 },
          {
            opacity: 0,
            transform:
              "translate(calc(-50% + " +
              (Math.cos(a) * r).toFixed(0) +
              "px),calc(-50% + " +
              (Math.sin(a) * r).toFixed(0) +
              "px)) scale(.5) rotate(180deg)",
            offset: Math.min(0.99, t + 0.2),
          },
          { opacity: 0 },
        ],
        { duration: dur, easing: "linear", fill: "both" },
      );
    }
  });
  for (var c = 0; c < 10; c++) {
    var cf = dfxEl(
        L,
        "dconf",
        "left:" +
          (W / 2).toFixed(0) +
          "px;top:" +
          hy.toFixed(0) +
          "px;background:" +
          pk(["#ff5a8a", "#ffd84a", "#7fd8ff", "#9be37a", "#c9b3ff"]),
      ),
      a2 = rnd(3.6, 5.8),
      r2 = rnd(40, 90) * (W / 120);
    cf.animate(
      [
        { opacity: 0, transform: "translate(-50%,-50%) rotate(0)" },
        { opacity: 0, offset: 0.46 },
        { opacity: 1, transform: "translate(-50%,-50%) rotate(0)", offset: 0.47 },
        {
          opacity: 1,
          transform:
            "translate(calc(-50% + " +
            (Math.cos(a2) * r2).toFixed(0) +
            "px),calc(-50% + " +
            (Math.sin(a2) * r2).toFixed(0) +
            "px)) rotate(" +
            rnd(-400, 400).toFixed(0) +
            "deg)",
          offset: 0.66,
        },
        {
          opacity: 0,
          transform:
            "translate(calc(-50% + " +
            (Math.cos(a2) * r2 * 1.1).toFixed(0) +
            "px),calc(-50% + " +
            (Math.sin(a2) * r2 + 40).toFixed(0) +
            "px)) rotate(" +
            rnd(-600, 600).toFixed(0) +
            "deg)",
          offset: 0.9,
        },
        { opacity: 0 },
      ],
      { duration: dur, easing: "ease-out", fill: "both" },
    );
  }
}
function illusionDisc(c, L, W, H, A, E) {
  var T = 1900,
    CV = 0.28,
    PF = 0.6;
  A(
    c,
    [{ opacity: 1, transform: "none" }, { opacity: 1, offset: CV - 0.01 }, { opacity: 0, offset: CV }, { opacity: 0 }],
    { duration: T, easing: "linear" },
  );
  var cl = E(
    "dcloth",
    "left:" +
      (-W * 0.08).toFixed(0) +
      "px;top:" +
      (-H * 0.06).toFixed(0) +
      "px;width:" +
      (W * 1.16).toFixed(0) +
      "px;height:" +
      (H * 1.12).toFixed(0) +
      "px",
  );
  A(
    cl,
    [
      { opacity: 0, transform: "translateY(" + (-H * 1.3).toFixed(0) + "px) scaleY(.6)" },
      { opacity: 1, transform: "translateY(" + (-H * 0.9).toFixed(0) + "px) scaleY(.7)", offset: 0.06 },
      { opacity: 1, transform: "none", offset: CV, easing: "ease-out" },
      { opacity: 1, transform: "scale(1.02,.98)", offset: CV + 0.04 },
      { opacity: 1, transform: "none", offset: 0.5 },
      { opacity: 1, transform: "scaleY(.12)", offset: PF, easing: "ease-in" },
      { opacity: 0, transform: "scaleY(.05)", offset: PF + 0.03 },
      { opacity: 0 },
    ],
    { duration: T, easing: "ease-in" },
  );
  var wd = E(
    "dwand",
    "left:" +
      (W * 0.6).toFixed(0) +
      "px;top:" +
      (H * 0.18).toFixed(0) +
      "px;width:" +
      (W * 0.55).toFixed(0) +
      "px;height:6px",
  );
  A(
    wd,
    [
      { opacity: 0, transform: "rotate(-50deg)" },
      { opacity: 0, offset: CV },
      { opacity: 1, transform: "rotate(-50deg)", offset: CV + 0.04 },
      { transform: "rotate(-15deg)", offset: 0.4 },
      { transform: "rotate(-45deg)", offset: 0.46 },
      { transform: "rotate(-15deg)", offset: 0.52 },
      { opacity: 1, transform: "rotate(-40deg)", offset: 0.58 },
      { opacity: 0, offset: 0.64 },
      { opacity: 0 },
    ],
    { duration: T, easing: "ease-in-out" },
  );
  for (var k = 0; k < 14; k++) {
    var a = rnd(0, 6.283),
      r = rnd(15, 50) * (W / 120),
      pf = E(
        "dpuff",
        "left:" + (W / 2 + rnd(-W * 0.3, W * 0.3)).toFixed(0) + "px;top:" + (H * rnd(0.6, 0.95)).toFixed(0) + "px",
      );
    A(
      pf,
      [
        { opacity: 0, transform: "translate(-50%,-50%) scale(.3)" },
        { opacity: 0, offset: PF },
        {
          opacity: 0.95,
          transform:
            "translate(calc(-50% + " +
            (Math.cos(a) * r * 0.5).toFixed(0) +
            "px),calc(-50% + " +
            (Math.sin(a) * r * 0.4).toFixed(0) +
            "px)) scale(1)",
          offset: PF + 0.08,
        },
        {
          opacity: 0,
          transform:
            "translate(calc(-50% + " +
            (Math.cos(a) * r).toFixed(0) +
            "px),calc(-50% + " +
            (Math.sin(a) * r * 0.6 - 20).toFixed(0) +
            "px)) scale(1.7)",
          offset: Math.min(1, PF + 0.34),
        },
        { opacity: 0 },
      ],
      { duration: T, easing: "ease-out" },
    );
  }
  var dv = E(
    "ddove",
    "left:" +
      (W / 2).toFixed(0) +
      "px;top:" +
      (H * 0.8).toFixed(0) +
      "px;font-size:" +
      Math.max(20, W * 0.24).toFixed(0) +
      "px",
    "🕊️",
  );
  A(
    dv,
    [
      { opacity: 0, transform: "translate(-50%,-50%) scale(.3)" },
      { opacity: 0, offset: PF + 0.02 },
      { opacity: 1, transform: "translate(-50%,-50%) scale(1)", offset: PF + 0.08 },
      {
        opacity: 1,
        transform:
          "translate(calc(-50% + " +
          (W * 0.7).toFixed(0) +
          "px),calc(-50% - " +
          (H * 0.9).toFixed(0) +
          "px)) scale(.8)",
        offset: 0.95,
      },
      {
        opacity: 0,
        transform:
          "translate(calc(-50% + " + (W * 0.8).toFixed(0) + "px),calc(-50% - " + H.toFixed(0) + "px)) scale(.7)",
      },
    ],
    { duration: T, easing: "ease-in" },
  );
  [0.4, 0.52].forEach(function (t) {
    for (var j = 0; j < 5; j++) {
      var s2 = E("dsprk", "left:" + (W * 0.62).toFixed(0) + "px;top:" + (H * 0.2).toFixed(0) + "px", pk(["✦", "✧"]));
      s2.style.color = pk(["#fff", "#c9b3ff", "#ffe9a8"]);
      var a3 = rnd(0, 6.283),
        r3 = rnd(8, 22) * (W / 120);
      A(
        s2,
        [
          { opacity: 0, transform: "translate(-50%,-50%)" },
          { opacity: 0, offset: t },
          { opacity: 1, transform: "translate(-50%,-50%) scale(1.1)", offset: t + 0.02 },
          {
            opacity: 0,
            transform:
              "translate(calc(-50% + " +
              (Math.cos(a3) * r3).toFixed(0) +
              "px),calc(-50% + " +
              (Math.sin(a3) * r3).toFixed(0) +
              "px)) scale(.4)",
            offset: t + 0.14,
          },
          { opacity: 0 },
        ],
        { duration: T, easing: "linear" },
      );
    }
  });
  return T + 300;
}
function illusionMapBurst(g, x, y, anim) {
  try {
    var T = pfxTop();
    if (T && g.parentNode !== T) T.appendChild(g);
  } catch (e) {}
  for (var i = 0; i < 10; i++) {
    var a = (i / 10) * 6.283,
      d = rnd(10, 24),
      c = mfx(g, "circle", { cx: x, cy: y, r: rnd(2.5, 4.5), fill: pk(["#f2eff7", "#dcd6e6", ILV]) });
    anim(
      c,
      [
        { transform: "translate(0,0) scale(.3)", opacity: 0 },
        {
          transform:
            "translate(" +
            (Math.cos(a) * d * 0.6).toFixed(1) +
            "px," +
            (Math.sin(a) * d * 0.5).toFixed(1) +
            "px) scale(1)",
          opacity: 0.9,
          offset: 0.3,
        },
        {
          transform:
            "translate(" +
            (Math.cos(a) * d).toFixed(1) +
            "px," +
            (Math.sin(a) * d * 0.6 - 6).toFixed(1) +
            "px) scale(1.5)",
          opacity: 0,
        },
      ],
      { duration: 1100, easing: "ease-out" },
    );
  }
}
/* prompts for the mini-games and Glamor, and the result flourish */
function ilUI() {
  var box = document.getElementById("ilp");
  var v = acting,
    items = [];
  if (G && !G.noCards) {
    (G.ilq || []).forEach(function (e) {
      if (e.need.indexOf(v) >= 0) items.push({ e: e });
    });
    (G.ilgq || []).forEach(function (e) {
      if (e.k === v) items.push({ g: e });
    });
  }
  if (!items.length) {
    if (box) box.hidden = true;
    return;
  }
  if (!box) {
    box = document.createElement("div");
    box.id = "ilp";
    box.setAttribute("role", "dialog");
    box.setAttribute("aria-label", "Illusion");
    document.body.appendChild(box);
  }
  var sig =
    v +
    "|" +
    items
      .map(function (it) {
        return it.e ? it.e.id + ":" + it.e.need.join(",") + ":" + it.e.r : "g" + it.g.u;
      })
      .join(";") +
    "|" +
    ((G.cards && G.cards.hand[v]) || []).join(",");
  box.hidden = false;
  if (box.dataset.sig === sig) return;
  box.dataset.sig = sig;
  box.innerHTML = "";
  var it = items[0];
  var hd = mk("div", null, "ilph");
  hd.appendChild(mk("span", "🎩", "ilpi"));
  var tt = mk("b");
  hd.appendChild(tt);
  box.appendChild(hd);
  var row = mk("div", null, "ilpr");
  box.appendChild(row);
  function btn(lbl, a, cls) {
    var b = mk("button", lbl, cls || "");
    b.type = "button";
    b.addEventListener("click", function () {
      var er = perform(a);
      if (er) {
        logs.unshift("⚠ " + er);
      }
      render();
    });
    row.appendChild(b);
    return b;
  }
  if (it.e) {
    var e = it.e,
      K = F[e.k].name,
      Q = F[e.q].name;
    if (e.kind === "rps") {
      tt.textContent =
        (v === e.q ? K + " challenges you" : "Go again against " + Q) +
        " to rock, paper, scissors!" +
        (e.r > 1 ? " (round " + e.r + ")" : "");
      ["r", "p", "s"].forEach(function (x) {
        btn(ILRPS[x], { a: "ilans", id: e.id, v: x }, "ilbig");
      });
    } else if (e.kind === "pick") {
      tt.textContent =
        K +
        " has picked one of your cards face down. Pick one of your own: if it’s the same card you both gain 5g, if not they steal theirs.";
      (G.cards.hand[v] || []).forEach(function (cid, i) {
        var c = cardById(cid);
        btn(c ? c.name : "Card " + (i + 1), { a: "ilans", id: e.id, v: i }, "ilcard");
      });
    } else if (e.kind === "guess") {
      tt.textContent = K + " is thinking of a number from 1 to 6. Read their mind!";
      for (var n = 1; n <= 6; n++) btn(String(n), { a: "ilans", id: e.id, v: n }, "ilbig");
    }
  } else {
    var u = unitById(it.g.u),
      ud = u && def(u.def);
    tt.textContent = "Glamor: how should your new " + (ud ? ud.name : "unit") + " look to everyone else?";
    var sel2 = document.createElement("select");
    sel2.setAttribute("aria-label", "Disguise");
    var o0 = mk("option", "As itself");
    o0.value = "";
    sel2.appendChild(o0);
    roster().forEach(function (d) {
      if (
        !u ||
        d.id === u.def ||
        d.elite ||
        d.lvl === 4 ||
        d.id === "fort" ||
        d.id === "guardian" ||
        hasKw(d, "seaborne") !== isSeaU(u)
      )
        return;
      var o = mk("option", (d.icon || "") + " " + d.name);
      o.value = d.id;
      sel2.appendChild(o);
    });
    row.appendChild(sel2);
    var ok = mk("button", "Disguise it");
    ok.type = "button";
    ok.addEventListener("click", function () {
      var er = perform({ a: "ilgl", u: it.g.u, d: sel2.value });
      if (er) logs.unshift("⚠ " + er);
      render();
    });
    row.appendChild(ok);
  }
}
var ILRS = null;
function ilResFx() {
  if (!G || !G.ilres || G.ilres.t === ILRS) return;
  var first = ILRS === null;
  /* the answer waits for the moment the scene shows it */
  if (Date.now() - parseInt(G.ilres.t.slice(0, -3), 36) < 8000 && csIlWait(G.ilres)) return void setTimeout(ilResFx, 250);
  ILRS = G.ilres.t;
  if (first && Date.now() - parseInt(G.ilres.t.slice(0, -3), 36) > 8000) return;
  var r = G.ilres,
    ov = document.getElementById("ilres");
  if (ov) ov.remove();
  ov = mk("div", null, "ilres");
  ov.id = "ilres";
  ov.setAttribute("role", "status");
  var top = mk("div", null, "ilrt");
  if (r.kind === "rps") {
    top.appendChild(mk("span", (ILRPS[r.a] || "?").split(" ")[0], "ilh l"));
    top.appendChild(mk("small", "vs"));
    top.appendChild(mk("span", (ILRPS[r.b] || "?").split(" ")[0], "ilh r"));
  } else if (r.kind === "guess") {
    top.appendChild(mk("span", "🔮", "ilh"));
    top.appendChild(mk("span", String(r.a), "iln"));
  } else top.appendChild(mk("span", "🃏", "ilh"));
  ov.appendChild(top);
  ov.appendChild(mk("b", r.out || ""));
  ov.appendChild(mk("small", F[r.k].name + " vs " + F[r.q].name));
  document.body.appendChild(ov);
  setTimeout(function () {
    ov.classList.add("out");
    setTimeout(function () {
      ov.remove();
    }, 500);
  }, 2800);
}
(function () {
  var r0 = render;
  render = function () {
    r0.apply(this, arguments);
    try {
      ilUI();
    } catch (e) {}
    try {
      ilResFx();
    } catch (e) {}
    try {
      ilPuffWatch();
    } catch (e) {}
  };
})();
/* stylised event deck picker in the lobby */
function dkText(h) {
  if (!/^#[0-9a-f]{6}$/i.test(h)) return h;
  var n = parseInt(h.slice(1), 16),
    r = n >> 16,
    g = (n >> 8) & 255,
    b = n & 255,
    a = 0.45;
  return (
    "#" +
    (
      (1 << 24) |
      (Math.round(r + (255 - r) * a) << 16) |
      (Math.round(g + (255 - g) * a) << 8) |
      Math.round(b + (255 - b) * a)
    )
      .toString(16)
      .slice(1)
  );
}
function openCodexDeck(id) {
  helpOpen("cx");
  var tb = document.querySelector('#helpov [data-cx="decks"]');
  if (tb) tb.click();
  setTimeout(function () {
    var ds = document.querySelectorAll("#helpov details.cxdeck"),
      t = null;
    Array.prototype.forEach.call(ds, function (d) {
      var m = d.dataset.dk === id;
      d.open = m;
      if (m) t = d;
    });
    if (t && t.scrollIntoView) t.scrollIntoView({ block: "start" });
  }, 30);
}
showDeckCards = function (id) {
  openCodexDeck(id);
};
function lobbyTiles() {
  if (!LOBW || !NET.lobby) return;
  var L = NET.lobby;
  for (var k = 1; k <= MAXP; k++) {
    var w = LOBW[k];
    if (!w || !w.dk) continue;
    var lab = w.dk.parentNode;
    if (!w.tiles) {
      w.dk.classList.add("dksel");
      var t = document.createElement("div");
      t.className = "dktiles";
      t.setAttribute("role", "radiogroup");
      t.setAttribute("aria-label", "Event deck for kingdom " + k);
      lab.parentNode.insertBefore(t, lab.nextSibling);
      w.tiles = t;
      w.tsig = "";
    }
    var c = L.cfg[k] || {},
      sig = LIB.decks
        .map(function (d) {
          return d.id;
        })
        .join("|");
    if (w.tsig !== sig) {
      w.tsig = sig;
      w.tiles.innerHTML = "";
      LIB.decks.forEach(function (d) {
        var b = document.createElement("button");
        b.type = "button";
        b.className = "dkt";
        b.dataset.id = d.id;
        b.setAttribute("role", "radio");
        var n = LIB.cards
          .filter(function (x) {
            return x.deck === d.id;
          })
          .reduce(function (a, x) {
            return a + (x.amount || 1);
          }, 0);
        b.style.setProperty("--dk", d.kind === "none" ? "#6b6048" : d.color || "#888");
        b.style.setProperty("--dkt", d.kind === "none" ? "#cfc4a8" : dkText(d.color || "#888"));
        if (deckGrad(d)) b.style.setProperty("--dkg", deckGrad(d));
        var bar = mk("i");
        bar.style.background =
          d.kind === "none" ? "repeating-linear-gradient(135deg,#3a3326 0 4px,#2a2418 4px 8px)" : deckBg(d);
        b.appendChild(bar);
        b.appendChild(mk("b", d.name));
        b.appendChild(mk("small", d.kind === "none" ? "Treasure only" : d.kind === "chaos" ? "every deck" : n + " cards"));
        b.title = d.tagline || d.name;
        (function (id, kk) {
          b.addEventListener("click", function () {
            if (b.disabled) return;
            lobbyEdit(kk, { dk: id });
          });
        })(d.id, k);
        w.tiles.appendChild(b);
      });
    }
    var cur = c.dk || "none";
    Array.prototype.forEach.call(w.tiles.children, function (b) {
      b.setAttribute("aria-checked", String(b.dataset.id === cur));
      b.disabled = w.dk.disabled;
    });
    w.tiles.style.opacity = w.dk.parentNode.style.opacity;
  }
}
(function () {
  var rl = renderLobby;
  renderLobby = function () {
    rl.apply(this, arguments);
    try {
      lobbyTiles();
    } catch (e) {}
  };
})();

/* codex previews */
(function () {
  var B = PV_BLUE,
    R = PV_RED,
    A = PV_C.A,
    Bc = PV_C.B,
    C = PV_C.C,
    ALL = { A: B, B: B, C: B };
  function tk(S, p, e, n, col, hid) {
    var t = pvTok(S, p[0], p[1], e, n || "", col || B);
    S.tmp.push(t);
    if (hid) t.style.opacity = 0;
    return t;
  }
  function fade(t, a, b, dl, d) {
    t.animate([{ opacity: a }, { opacity: b }], { duration: d || 400, delay: dl || 0, fill: "forwards" });
  }
  function hatOn(t) {
    var c = t.querySelector("circle"),
      x = +c.getAttribute("cx"),
      y = +c.getAttribute("cy"),
      h = el("text", { x: x, y: y - 7, "text-anchor": "middle", style: "font-size:9px" }, t);
    h.textContent = "🎩";
    return t;
  }
  function disg(t, ic) {
    var c = t.querySelector("circle"),
      x = +c.getAttribute("cx") + 8,
      y = +c.getAttribute("cy") + 8,
      g = el("g", {}, t);
    el(
      "circle",
      { cx: x, cy: y, r: 5, fill: "#1a1424", stroke: "#c9b3ff", "stroke-width": 1, "stroke-dasharray": "1.6 1" },
      g,
    );
    var e = el("text", { x: x, y: y + 2.1, "text-anchor": "middle", style: "font-size:6px" }, g);
    e.textContent = ic;
    g.style.transformBox = "fill-box";
    g.style.transformOrigin = "center";
    g.animate(
      [
        { opacity: 0, transform: "scale(.2)" },
        { opacity: 1, transform: "scale(1.3)", offset: 0.6 },
        { opacity: 1, transform: "none" },
      ],
      { duration: 450, fill: "both" },
    );
    return g;
  }
  PREVS["illusion-stunt-double"] = {
    cells: { A: B, B: B, C: R },
    cap: "A",
    toks: { B: [["⚔️", ""]] },
    run: function (S) {
      var g = pvG(S),
        t = S.tok.B[0];
      fade(t, 1, 0.25, 300);
      var p = hatOn(tk(S, [Bc[0] + 16, Bc[1] + 4], "⚔️", "", B, 1));
      fade(p, 0, 1, 300);
      ilPuff(g, Bc[0] + 8, Bc[1] + 4, 250, 0.9);
      setTimeout(function () {
        if (!S.svg.isConnected) return;
        var c = cardG(g, C[0], C[1], "#c0392b");
        flyArc(c, C, [Bc[0] + 16, Bc[1]], 600, 0, 16, 0);
        setTimeout(function () {
          if (!S.svg.isConnected) return;
          fade(p, 1, 0, 0, 200);
          ilPuff(g, Bc[0] + 16, Bc[1] + 4, 0, 0.9);
          ilEmo(g, Bc[0] + 16, Bc[1] - 12, "🎭", 200, 1);
        }, 600);
      }, 1300);
      return 3400;
    },
    cap2: "Your unit slips into hiding and a stunt double takes the hit.",
  };
  PREVS["illusion-doppelgangers"] = {
    cells: ALL,
    cap: "A",
    toks: { B: [["🐴", ""]] },
    run: function (S) {
      var g = pvG(S),
        tt = ilHat(g, Bc[0], Bc[1] + 18, 0, 1);
      var ps = [];
      [-1, 1].forEach(function (sd, i) {
        var p = hatOn(tk(S, [Bc[0] + sd * 20, Bc[1] + 4], "🐴", "", B, 1));
        ps.push([p, sd]);
        setTimeout(
          function () {
            if (!S.svg.isConnected) return;
            ilPuff(g, Bc[0] + sd * 20, Bc[1] + 4, 0, 0.8);
            fade(p, 0, 1, 0, 250);
          },
          tt + 100 + i * 150,
        );
      });
      var en = tk(S, [C[0] + 30, C[1] + 4], "👹", "", R, 1);
      setTimeout(function () {
        if (!S.svg.isConnected) return;
        fade(en, 0, 1, 0, 200);
        pvMove(S, en, [C[0] + 30, C[1] + 4], [Bc[0], Bc[1] + 22], 700, 0);
      }, 2100);
      setTimeout(function () {
        if (!S.svg.isConnected) return;
        ps.forEach(function (q) {
          ilPuff(g, Bc[0] + q[1] * 20, Bc[1] + 4, 0, 0.9);
          fade(q[0], 1, 0, 0, 150);
        });
      }, 3000);
      return 4300;
    },
    cap2: "Two illusory copies pop out of the hat (the 🎩 marks them for you). When a battle starts, they vanish in a puff of smoke.",
  };
  PREVS["illusion-glamor"] = {
    cells: ALL,
    cap: "A",
    toks: {},
    run: function (S) {
      var g = pvG(S),
        t = tk(S, [Bc[0], Bc[1] + 4], "🗡️", "", B, 1);
      fade(t, 0, 1, 100);
      ilMirrorP(g, Bc[0] + 18, Bc[1] + 14, 300, 1);
      setTimeout(function () {
        if (!S.svg.isConnected) return;
        ilPuff(g, Bc[0], Bc[1] + 4, 0, 0.9);
        disg(t, "🐉");
      }, 1300);
      return 3200;
    },
    cap2: "Your new recruit looks like a dragon to everyone else; you still see the real unit with its disguise in the corner.",
  };
  PREVS["illusion-parlour-game"] = {
    cells: { A: B, B: B, C: R },
    cap: "A",
    cap3: "C",
    toks: {},
    run: function (S) {
      var g = pvG(S);
      ["✊", "✋", "✌️"].forEach(function (h, j) {
        ilEmo(g, A[0] + 30, A[1], h, j * 400, 1.5, 420);
        ilEmo(g, C[0] - 30, C[1], h, j * 400 + 60, 1.5, 420);
      });
      setTimeout(function () {
        if (!S.svg.isConnected) return;
        ilEmo(g, A[0] + 30, A[1], "✋", 0, 1.5, 1600);
        ilEmo(g, C[0] - 30, C[1], "✊", 0, 1.5, 1600);
        coinFlight(g, Bc, A, 5, 600);
      }, 1300);
      return 3400;
    },
    cap2: "Rock, paper, scissors: win and pocket 10g.",
  };
  PREVS["illusion-sleight-of-hand"] = {
    cells: ALL,
    cap: "A",
    toks: { A: [["🏰", ""]] },
    run: function (S) {
      var g = pvG(S),
        t = tk(S, [A[0] + 16, A[1] + 4], "⚔️", "", B, 1);
      fade(t, 0, 1, 300);
      setTimeout(function () {
        if (!S.svg.isConnected) return;
        ilPuff(g, A[0] + 16, A[1] + 4, 0, 0.8);
        fade(t, 1, 0.3, 0, 300);
        var p = hatOn(tk(S, [A[0] + 30, A[1] + 4], "⚔️", "", B, 1));
        fade(p, 0, 1, 200);
      }, 1000);
      return 3000;
    },
    cap2: "New recruits slip out of sight while illusory copies stand in their place.",
  };
  PREVS["illusion-levitation"] = {
    cells: { A: B, B: "#2a5a7a", C: B },
    cap: "A",
    toks: { A: [["⚔️", "2×"]] },
    run: function (S) {
      var g = pvG(S);
      ilHat(g, A[0] + 14, A[1] + 18, 0, 0.8, 1600);
      for (var i = 0; i < 5; i++) sTwinkle(g, A[0] + rnd(-10, 10), A[1] + 12, 2, 300 + i * 100, ILV);
      pvMove(S, S.tok.A[0], [A[0], A[1] + 4], [C[0], C[1] + 4], 1400, 800);
      return 3200;
    },
    cap2: "Your group floats over anything in its way: Flying this turn.",
  };
  PREVS["illusion-banish"] = {
    cells: { A: B, B: B, C: R },
    cap: "A",
    toks: { B: [["🐴", "2×"]] },
    run: function (S) {
      var g = pvG(S),
        tt = ilHat(g, Bc[0], Bc[1] + 18, 0, 1.1, 2200);
      setTimeout(function () {
        if (!S.svg.isConnected) return;
        ilPuff(g, Bc[0], Bc[1] + 4, 0, 1);
        fade(S.tok.B[0], 1, 0, 0, 200);
      }, tt + 60);
      setTimeout(function () {
        if (!S.svg.isConnected) return;
        var c = cardG(g, C[0], C[1], "#c0392b");
        flyArc(c, C, Bc, 600, 0, 16, 0);
        setTimeout(function () {
          if (S.svg.isConnected) ilEmo(g, Bc[0], Bc[1] - 8, "❌", 0, 1.2, 800);
        }, 600);
      }, 1400);
      setTimeout(function () {
        if (!S.svg.isConnected) return;
        ilPuff(g, Bc[0], Bc[1] + 4, 0, 1);
        fade(S.tok.B[0], 0, 1, 0, 250);
      }, 2900);
      return 3700;
    },
    cap2: "Your group vanishes in a puff of smoke, untouchable until next turn.",
  };
  PREVS["illusion-misdirection"] = {
    cells: { A: B, B: R, C: B },
    cap: "A",
    toks: { B: [["👹", "4×"]] },
    run: function (S) {
      var g = pvG(S);
      ilFan(g, Bc[0], Bc[1] - 4, 0, 1.1);
      for (var j = 0; j < 4; j++) ilEmo(g, Bc[0] + rnd(-16, 16), Bc[1] + rnd(-16, 6), "❓", 200 + j * 200, 0.9, 1400);
      return 2800;
    },
    cap2: "Half the enemy group is too busy watching the cards to fight.",
  };
  PREVS["illusion-masquerade"] = {
    cells: ALL,
    cap: "A",
    toks: { B: [["🐴", ""]] },
    run: function (S) {
      var g = pvG(S);
      setTimeout(function () {
        if (!S.svg.isConnected) return;
        ilPuff(g, Bc[0], Bc[1] + 4, 0, 1);
        ilEmo(g, Bc[0], Bc[1] - 12, "🎭", 200, 1);
        var tx = S.tok.B[0].querySelector("text");
        if (tx) tx.textContent = "🧙";
      }, 500);
      return 2600;
    },
    cap2: "Your unit puts on a different face: a new unit type of equal or lower cost.",
  };
  PREVS["illusion-encore"] = {
    cells: ALL,
    cap: "A",
    toks: { B: [["🐴", ""]] },
    run: function (S) {
      var g = pvG(S),
        sp = el(
          "path",
          {
            d:
              "M" +
              (Bc[0] - 5) +
              " " +
              (Bc[1] - 50) +
              " L" +
              (Bc[0] + 5) +
              " " +
              (Bc[1] - 50) +
              " L" +
              (Bc[0] + 22) +
              " " +
              (Bc[1] + 16) +
              " L" +
              (Bc[0] - 22) +
              " " +
              (Bc[1] + 16) +
              " Z",
            fill: "#fff6c8",
            "fill-opacity": 0.2,
          },
          g,
        );
      var t = el(
        "text",
        {
          x: Bc[0],
          y: Bc[1] - 20,
          "text-anchor": "middle",
          style: "font:italic 800 10px Georgia,serif;fill:#ffe9a8;stroke:#1a1205;stroke-width:2.5px;paint-order:stroke",
        },
        g,
      );
      t.textContent = "Encore!";
      setTimeout(function () {
        if (!S.svg.isConnected) return;
        var tt = ilHat(g, Bc[0], Bc[1] + 18, 0, 1);
        [-1, 1].forEach(function (sd, i) {
          var p = hatOn(tk(S, [Bc[0] + sd * 20, Bc[1] + 4], "🐴", "", B, 1));
          setTimeout(
            function () {
              if (S.svg.isConnected) {
                ilPuff(g, Bc[0] + sd * 20, Bc[1] + 4, 0, 0.8);
                fade(p, 0, 1, 0, 250);
              }
            },
            tt + 100 + i * 150,
          );
        });
      }, 700);
      return 3600;
    },
    cap2: "The crowd wants more: Encore turns into your last played card, which plays again.",
  };
  PREVS["illusion-polymorph"] = {
    cells: { A: B, B: R, C: B },
    cap: "A",
    toks: { B: [["🐉", ""]] },
    run: function (S) {
      var g = pvG(S);
      setTimeout(function () {
        if (!S.svg.isConnected) return;
        ilPuff(g, Bc[0], Bc[1] + 4, 0, 1.1);
        ilEmo(g, Bc[0], Bc[1] - 12, "🐑", 200, 1);
        var tx = S.tok.B[0].querySelector("text");
        if (tx) tx.textContent = "🗡️";
      }, 600);
      return 2800;
    },
    cap2: "Zap! An enemy is turned into a humble foot soldier for the turn.",
  };
  PREVS["illusion-smoke-and-mirrors"] = {
    cells: { A: B, B: B, C: R },
    cap: "A",
    toks: { A: [["🗡️", ""]], B: [["🐴", ""]] },
    run: function (S) {
      var g = pvG(S);
      [
        ["A", "🐉"],
        ["B", "🚢"],
      ].forEach(function (q, i) {
        var p = PV_C[q[0]];
        setTimeout(
          function () {
            if (!S.svg.isConnected) return;
            ilPuff(g, p[0], p[1] + 4, 0, 0.9);
            var tx = S.tok[q[0]][0].querySelector("text");
            if (tx) tx.textContent = q[1];
          },
          400 + i * 300,
        );
      });
      ilMirrorP(g, C[0], C[1] + 14, 200, 1);
      return 3000;
    },
    cap2: "To your enemies, your whole army looks like something else entirely.",
  };
  PREVS["illusion-pick-a-card"] = {
    cells: { A: B, B: B, C: R },
    cap: "A",
    cap3: "C",
    toks: {},
    run: function (S) {
      var g = pvG(S);
      ilFan(g, C[0], C[1] - 4, 0, 1.4);
      setTimeout(function () {
        if (!S.svg.isConnected) return;
        var c = cardG(g, C[0], C[1], "#8e44ad");
        flyArc(c, C, A, 800, 0, 26, 0);
      }, 1500);
      return 3000;
    },
    cap2: "Pick a card, any card. Pick differently and it’s yours.",
  };
  PREVS["illusion-mind-reader"] = {
    cells: { A: B, B: B, C: R },
    cap: "A",
    cap3: "C",
    toks: {},
    run: function (S) {
      var g = pvG(S);
      ilEmo(g, A[0] + 28, A[1], "🔮", 0, 1.6, 2600);
      for (var j = 0; j < 4; j++) ilEmo(g, C[0] - 26 + rnd(-8, 8), C[1] + rnd(-10, 6), "❓", 300 + j * 250, 1, 1200);
      setTimeout(function () {
        if (S.svg.isConnected) coinFlight(g, Bc, A, 6, 0);
      }, 1800);
      return 3400;
    },
    cap2: "Pick a number from 1 to 6. A wrong guess pays you double.",
  };
  PREVS["illusion-hall-of-mirrors"] = {
    cells: ALL,
    cap: "A",
    toks: { B: [["🐴", "2×"]] },
    run: function (S) {
      var g = pvG(S);
      [A, Bc, C].forEach(function (p, i) {
        ilMirrorP(g, p[0], p[1] + 16, i * 200, 1.1);
      });
      setTimeout(function () {
        if (!S.svg.isConnected) return;
        [A, C].forEach(function (p) {
          ilPuff(g, p[0], p[1] + 4, 0, 0.9);
          var t = hatOn(tk(S, [p[0], p[1] + 4], "🐴", "2×", B, 1));
          fade(t, 0, 1, 0, 250);
        });
      }, 900);
      return 3200;
    },
    cap2: "Your group is copied into two neighbouring spaces (only you see the 🎩 on the copies). Which one is real?",
  };
})();

/* card text refresh: saved libraries pick up the clearer texts of the newer decks */
var NEWTXT = {
  "blood-blood-gate": [
    "Sacrifice 1 foot soldier to teleport a group of units in the same space as the sacrifice to a friendly castle",
  ],
  "forge-blunted-blades": [
    "Pick a dungeon: set all of its guardians’ dice to d6",
    "Pick a dungeon: set all of its guardians’ dice to d6 and reveal the dungeon to you",
  ],
  "forge-corrode": [
    "Pick a dungeon: its guardians lose their keywords",
    "Pick a dungeon: its guardians lose their keywords and the dungeon is revealed to you",
  ],
  "stars-shooting-star": ["Deal 1d4 hits of 2 damage against a space"],
  "stars-meteor-shower": ["Deal 1d4 hits to a space and half that amount (rounded down) to each adjacent enemy space"],
  "stars-moonlit-path": ["Teleport a group up to 2 spaces (instantly ends its combat)"],
  "stars-silence": ["Pick a player: they can’t play event cards this turn"],
  "stars-aurora-veil": ["Your units and spaces can’t be targeted by other players’ cards until the end of the round"],
  "stars-supernova": ["All your wizards gain Powerful attack for one combat turn"],
  "stars-stargazing": ["Pick one of three random event cards from any deck and permanently add it to yours"],
  "stars-constellation": [
    "Link up to 3 friendly spaces: they count as adjacent to each other (not for movement) until the end of the round",
  ],
  "stars-starlight": ["Reveal all hidden traps and hidden units within 2 spaces of your units"],
  "stars-wishing-star": ["Pick one of three cards from your discard pile to add back to your hand"],
  "stars-black-hole": ["Pick a space: all units on adjacent spaces are pulled into it (this can start battles)"],
  "stars-wormhole": [
    "Open portals on two friendly spaces for 3 rounds: your units can move between them as if they were adjacent",
  ],
  "stars-starfall": ["Pick a space: gain a free wizard on each adjacent space you control"],
  "stars-starlance": ["Pick a space: each of your wizards there rolls an attack against an adjacent space"],
  "stars-counterspell": [
    "When another player plays a card: cancel it and gain a copy that doesn’t count toward your hand size. Their card returns to their hand and can’t be played again until next turn",
  ],
  "stars-celestial-alignment": ["Permanently increase your event hand size by 1. This card is destroyed when used"],
  "stone-master-builder": ["Lasting. You can build constructions for 10g each in your Recruit phase"],
  "stone-trench-line": [
    "Enemy units must stop when they enter any space next to your castles or Fortifications until the end of the turn",
  ],
  "stone-garrison": ["All your Fortifications gain Place pieces until the end of the round"],
  "stone-annexation": ["Capture each space with no units on it next to your castles or Fortifications (not capitals)"],
  "stone-muster": ["Pick one of your castles or Fortifications: all your units on the spaces next to it move into it"],
  "stone-unyielding": [
    "Played in secret: your units can’t be moved or converted by other players’ cards until the end of the turn. It’s only revealed when it stops a card",
  ],
  "stone-dig-in": ["All your units gain +1 hp but can’t start battles until the end of the turn"],
  "stone-watchtowers": [
    "Reveal all hidden units and destroy all enemy traps within 2 spaces of your castles and Fortifications",
  ],
  "stone-boiling-oil": ["Enemy siege engines lose their keywords until the end of the turn"],
  "stone-high-ground": [
    "Your units on or next to your castles and Fortifications gain Arcane sight until the end of the turn",
  ],
  "stone-quarry": ["Draw 1 card and 1 Raise Fortifications"],
  "stone-entrench": ["Pick a group: it gains Fortress until it next moves"],
  "forge-masterwork-plate": ["Attach to 1 unit: its hp becomes 5 and it can only be hit on a roll of 7+"],
  "forge-tempering": [
    "Discard a Treasure card to permanently give its effect to the eligible units in one of your groups",
  ],
  "forge-berserker-greaves": ["Attach to 1 unit that isn’t a castle or Fortification: +2 move score and Run amok"],
  "forge-war-standard": ["Attach to 1 unit: your units in its space get +1 to their attack rolls"],
  "forge-champion-s-crown": ["Attach to 1 unit: it gains Hero, and you gain +2g income while it lives"],
  "forge-commission": ["Draw 1 attach card from your deck. It doesn’t count towards your hand size"],
  "forge-master-s-order": [
    "Pay 10g: search the Treasure deck for a card of your choice",
    "Pay 10g: take any card you choose from the Treasure deck",
  ],
  "forge-replica": [
    "Copy an attachment from one of your units onto another of your units in the same space. The copy is destroyed if its unit dies",
  ],
  "forge-delver-s-anvil": [
    "Permanent: each time you conquer a dungeon, gain an attach card from any deck. It doesn’t count towards your hand size and is destroyed after use. This card is destroyed when played",
  ],
  "forge-reclaim": ["Return an attachment from one of your units to your hand"],
  "forge-prospector-s-claim": ["The next dungeon you conquer gives double gold"],
  "illusion-stunt-double": [
    "Played in secret: one of your units becomes hidden and an illusory copy of it takes its place. Illusory copies look real to other players, deal no damage, and vanish when hit or when a battle starts. The card is revealed when the copy vanishes",
    "Played in secret: make one of your units hidden and leave an illusory copy of it in its place. The card is only revealed when the illusory copy dies",
  ],
  "illusion-doppelgangers": ["Create 2 illusory copies of one of your units in its space"],
  "illusion-glamor": [
    "The next 5 units you buy can each be made to look like a different unit to other players (you choose after each purchase)",
  ],
  "illusion-sleight-of-hand": [
    "Played in secret: each of the next 5 units you buy is hidden, and an illusory copy of it appears in its place",
    "Played in secret: the next 5 units you buy are hidden, and an illusory copy of each appears in its place",
  ],
  "illusion-levitation": ["One of your groups gains Flying for the rest of the turn"],
  "illusion-misdirection": ["Only half (rounded up) of the units in one enemy group can roll this combat turn"],
  "illusion-masquerade": [
    "One of your units becomes a different unit type of equal or lower cost until the end of the round",
  ],
  "illusion-encore": ["Play the last card you used again (in that card’s phase)"],
  "illusion-polymorph": ["Transform an enemy unit into a foot soldier until the end of the turn"],
  "illusion-smoke-and-mirrors": [
    "Until the end of the round, all your units look like random unit types to other players",
  ],
  "illusion-hall-of-mirrors": [
    "Pick one of your groups: it can’t move this turn. Illusory copies of it appear on 2 adjacent spaces, then the real group is shuffled into one of the three spaces. The illusory copies vanish at the end of the turn",
  ],
};
(function () {
  var ll = loadLib;
  loadLib = function () {
    ll();
    try {
      if (LIB && LIB.cards)
        LIB.cards.forEach(function (c) {
          var o = NEWTXT[c.id];
          if (!o || o.indexOf(c.text) < 0) return;
          var b = BUILTIN_LIB.cards.filter(function (x) {
            return x.id === c.id;
          })[0];
          if (b) c.text = b.text;
        });
      if (LIB && LIB.decks)
        LIB.decks.forEach(function (d) {
          if (
            d.id === "fate" &&
            (d.tagline ===
              "Bend chance to your will: reroll the dice, glimpse what is coming and always hold one more option than your enemy." ||
              d.tagline ===
                "Bend chance to your will: reroll the dice, glimpse what is coming, turn back time to undo your moves and always hold one more option than your enemy.")
          )
            d.tagline =
              "Bend chance to your will: reroll the dice, glimpse what is coming and turn back time to undo your moves.";
        });
    } catch (e) {}
  };
})();

/* fade into the main menu only when leaving a game (never on first load) */
var MENUBOOT = true;
(function () {
  var ss = showScreen;
  showScreen = function (n) {
    var m = $g("menu"),
      was = UI.screen;
    if (m && n === "menu" && !MENUBOOT && was !== "menu") {
      m.classList.remove("fadein");
      void m.offsetWidth;
      m.classList.add("fadein");
    }
    var r = ss.apply(this, arguments);
    if (n === "menu") MENUBOOT = false;
    /* the game area stays hidden behind the menu and lobby (their fade-in would show the map through it) */
    if (n === "game") document.body.classList.add("booted");
    return r;
  };
})();
