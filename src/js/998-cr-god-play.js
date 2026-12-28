/* ===== Corruption, step 5: what a player god can choose =====
   Everything comes in as one intent {a: "crgod", c: ...}, is checked here on the host and uses the rules every god follows:
     heart {i, kd} (Setup) · glow {from, to} (Draw) · cast {id, v: [answers]} (any step with spells) · put {d, at, n}, wyrm {at}, drop {i},
     atk {k, i} (Recruit) · quit
   A spell asks its questions one after another (CRASK[id].q). Each one lists its valid answers from the answers before it, so the screen
   and the host agree. go(L, v) turns the answers into the target that CRSPELL[id].run wants.
   Heart kinds, glow and attack are changed at once and only kept secret (crHid). Minions wait in G.cr.gq = {buy: [{d, at}], sh: [{at, n}],
   wy: space of a Heart} until the phase ends. G.cr.late = what crAfter left for the end of the phase (crGpLeave). */
var CRKNIT = { "cr-lurker": 5, "cr-watcher": 5, "cr-hulk": 10 };
function crGpStep() {
  if (!crOn() || (G.win && G.win.over)) return "";
  var ph = PH[G.ph];
  if (!G.ph) return "setup";
  if (ph === "Draw") return "draw";
  if (ph === "Move") return G.ms === "prep" ? "go" : "";
  if (ph === "Combat") return G.cs === "prep" ? "fight" : "";
  return ph === "Conquest" ? "conq" : ph === "Recruit" ? "recruit" : ph === "Income" ? "income" : "";
}
/* ---- questions ---- */
function crCorAll(dun) {
  return Object.keys(G.cr.cor)
    .map(Number)
    .filter(function (n) {
      return dun || !cells[n].dungeon;
    });
}
function crMinAt(L, f) {
  return Object.keys(L.mins)
    .map(Number)
    .filter(function (n) {
      return f(L.mins[n], n);
    });
}
function crNs(a) {
  return crUniq(a.map(Number));
}
/* one group of the team: its space, then whose it is when several players share the space */
function crAskGrp(say, list) {
  return [
    {
      t: say,
      sp: function (L) {
        return crNs(list(L).map(crGn));
      },
    },
    {
      t: "Whose units?",
      op: function (L, v) {
        return list(L)
          .filter(function (g) {
            return g.n === v[0];
          })
          .map(function (g) {
            return { v: g.k, n: F[g.k].name, d: g.us.length + (g.us.length === 1 ? " unit" : " units") };
          });
      },
    },
  ];
}
function crGrpOf(L, v) {
  return L.grp.filter(function (g) {
    return g.n === v[0] && g.k === v[1];
  })[0];
}
function crPackAt(L, n) {
  return crPacks(L).filter(function (p) {
    return p.n === n;
  })[0];
}
var CRQPACK = {
  t: "Pick a group of minions.",
  sp: function (L) {
    return crPacks(L).map(crGn);
  },
};
/* a region: any of its corrupted spaces will do */
function crAskArea(say, from) {
  return {
    t: say,
    sp: function (L) {
      var m = {};
      from(L).forEach(function (n) {
        crArea(n).forEach(function (w) {
          m[w] = 1;
        });
      });
      return crNs(Object.keys(m));
    },
  };
}
function crGoArea(L, v) {
  var a = crArea(v[0]);
  return { at: a, c: v[0], ks: crSeats(L, a) };
}
var CRASK = {
  creep: {
    q: [0, 1, 2].map(function (i) {
      return {
        t: "Pick a space next to corruption (" + (i + 1) + " of 3).",
        more: i > 0,
        sp: function (L, v) {
          return crTideAt().filter(function (n) {
            return v.indexOf(n) < 0;
          });
        },
      };
    }),
    go: function (L, v) {
      return { at: v, ks: [] };
    },
  },
  fog: { q: [crAskArea("Pick a region.", function () { return crCorAll(1); })], go: crGoArea },
  root: {
    q: [
      {
        t: "Pick a corrupted space.",
        sp: function () {
          return crCorAll(1);
        },
      },
    ],
    go: function (L, v) {
      var a = v.concat(cells[v[0]].nb.filter(crCor));
      return { at: a, ks: crSeats(L, a) };
    },
  },
  road: {
    q: [
      CRQPACK,
      {
        t: "Pick the corrupted space it moves to.",
        sp: function (L, v) {
          return crCorAll().filter(function (n) {
            return n !== v[0];
          });
        },
      },
    ],
    go: function (L, v) {
      return { from: v[0], at: [v[1]], ks: crSeats(L, [v[1]]), us: crPackAt(L, v[0]).us };
    },
  },
  tide: {
    q: [],
    go: function () {
      return { at: crTideAt(), ks: [] };
    },
  },
  knit: {
    q: [
      {
        t: "Pick a space with 5 Shades or more.",
        sp: function (L) {
          return crMinAt(L, function (us, n) {
            return crCount1("cr-shade")(us) >= 5 && !crHeld(n);
          });
        },
      },
      {
        t: "What do they become?",
        op: function (L, v) {
          var c = crCount1("cr-shade")(L.mins[v[0]] || []);
          return Object.keys(CRKNIT)
            .filter(function (id) {
              return c >= CRKNIT[id];
            })
            .map(function (id) {
              return { v: id, n: def(id).name, ic: def(id).icon, d: CRKNIT[id] + " Shades" };
            });
        },
      },
      {
        t: "Pick the corrupted space where it appears.",
        sp: function () {
          return crCorAll().filter(function (n) {
            return !crHeldSeen(n);
          });
        },
      },
    ],
    go: function (L, v) {
      return { from: v[0], d: v[1], at: [v[2]], ks: [] };
    },
  },
  burst: {
    q: [
      {
        t: "Pick a space with a Lurker, a Watcher or a Dread Hulk.",
        sp: function (L) {
          return crMinAt(L, function (us, n) {
            return (
              !cells[n].dungeon &&
              us.some(function (u) {
                return CRKNIT[u.def];
              })
            );
          });
        },
      },
      {
        t: "Which one?",
        op: function (L, v) {
          return Object.keys(CRKNIT)
            .filter(function (id) {
              return crCount1(id)(L.mins[v[0]] || []);
            })
            .map(function (id) {
              return { v: id, n: def(id).name, ic: def(id).icon, d: CRKNIT[id] + " Shades" };
            });
        },
      },
    ],
    go: function (L, v) {
      /* the one with the fewest HP left */
      var u = L.mins[v[0]]
        .filter(function (x) {
          return x.def === v[1];
        })
        .sort(function (a, b) {
          return a.hp - b.hp || a.id - b.id;
        })[0];
      return { uid: u.id, d: v[1], at: [v[0]], ks: [], us: [u] };
    },
  },
  feed: {
    q: [
      {
        t: "Pick a space with Shades.",
        sp: function (L) {
          return crMinAt(L, crCount1("cr-shade"));
        },
      },
    ],
    go: function (L, v) {
      return { from: v[0], at: [v[0]], ks: [] };
    },
  },
  grave: {
    q: [
      crAskArea("Pick a region with dead.", function () {
        return G.cr.dead
          .map(function (x) {
            return x.n;
          })
          .filter(crCor);
      }),
    ],
    go: crGoArea,
  },
  command: {
    q: [
      CRQPACK,
      {
        t: "What is the order?",
        op: function (L, v) {
          var p = crPackAt(L, v[0]),
            o = [
              { v: "go", n: "Go", ic: "👣", d: "To any space" },
              { v: "hunt", n: "Hunt", ic: "🎯", d: "Follow one group" },
              { v: "def", n: "Guard", ic: "🛡️", d: "Walk to a space and stay there" },
              { v: "dun", n: "Dungeon", ic: "🕳️", d: "Take it from its guardians" },
              { v: "scatter", n: "Scatter", ic: "💨", d: "Each hunts a different group" },
            ];
          return o.filter(function (x) {
            return x.v === "scatter" ? p.us.length > 1 && L.grp.length > 1 : x.v === "hunt" ? L.grp.length : x.v === "dun" ? crDunAsk().length : true;
          });
        },
      },
      {
        t: "Pick the target.",
        if: function (v) {
          return v[1] !== "scatter";
        },
        sp: function (L, v) {
          if (v[1] === "hunt") return crNs(L.grp.map(crGn));
          if (v[1] === "dun") return crDunAsk();
          return cells
            .map(function (c, n) {
              return n;
            })
            .filter(function (n) {
              return !cells[n].dungeon && L.near[n] !== undefined && n !== v[0];
            });
        },
        pre: function (L, v) {
          L.near = crDist([v[0]]);
        },
      },
      {
        t: "Whose units?",
        if: function (v) {
          return v[1] === "hunt";
        },
        op: function (L, v) {
          return L.grp
            .filter(function (g) {
              return g.n === v[2];
            })
            .map(function (g) {
              return { v: g.k, n: F[g.k].name, d: g.us.length + (g.us.length === 1 ? " unit" : " units") };
            });
        },
      },
    ],
    go: function (L, v) {
      var us = crPackAt(L, v[0]).us,
        t = { from: v[0], o: v[1], us: us, ks: [], at: [v[2]], to: v[2] };
      if (v[1] === "hunt") {
        t.ks = [v[3]];
        t.ids = crIds(crGrpOf(L, [v[2], v[3]]).us);
      } else if (v[1] === "scatter") {
        var d = crDist([v[0]]),
          prey = L.grp
            .filter(function (g) {
              return d[g.n] !== undefined;
            })
            .sort(function (a, b) {
              return d[a.n] - d[b.n];
            })
            .slice(0, us.length);
        t.at = crUniq(prey.map(crGn));
        delete t.to;
        t.ks = crUniq(
          prey.map(function (g) {
            return g.k;
          }),
        );
        t.sets = prey.map(function (g) {
          return crIds(g.us);
        });
      }
      return t;
    },
  },
  gift: {
    q: [CRQPACK],
    go: function (L, v) {
      return { from: v[0], at: [v[0]], ks: [], us: crPackAt(L, v[0]).us };
    },
  },
  rotb: {
    q: [],
    go: function (L) {
      var g = crCorGroups(L);
      return {
        at: crUniq(g.map(crGn)),
        ks: crUniq(
          g.map(function (x) {
            return x.k;
          }),
        ),
        us: crAll(g),
      };
    },
  },
  swallow: {
    q: crAskGrp("Pick a group on corruption.", crCorGroups),
    go: function (L, v) {
      return { at: [v[0]], ks: [v[1]], us: crGrpOf(L, v).us };
    },
  },
  star: {
    q: crAskGrp("Pick the group it follows.", crOmenGroups),
    go: function (L, v) {
      var a = [v[0]].concat(cells[v[0]].nb);
      return { at: a, c: v[0], ks: crSeats(L, a), k: v[1], us: crGrpOf(L, v).us };
    },
  },
};
CRASK.grasp = CRASK.sink = {
  q: [
    crAskArea("Pick a region with a group on its corruption.", function (L) {
      return crCorGroups(L).map(crGn);
    }),
  ],
  go: crGoArea,
};
CRASK.judge = {
  q: CRASK.star.q,
  go: function (L, v) {
    return { at: [v[0]], c: v[0], ks: crSeats(L, [v[0]]), k: v[1], us: crGrpOf(L, v).us };
  },
};
CRASK.possess = {
  q: crAskGrp("Pick a group on corruption.", function (L) {
    return crCorGroups(L).filter(function (g) {
      return crTakable(g.us).length && !stOn("immov", g.k);
    });
  }),
  go: CRASK.swallow.go,
};
function crDunAsk() {
  return cells
    .map(function (c, n) {
      return n;
    })
    .filter(function (n) {
      return cells[n].dungeon && !crCor(n) && !crHeld(n) && crGuards(n).length;
    });
}
/* one look at the map for a round of questions */
function crAskLook() {
  CRLOOK = null;
  var L = crLook();
  CRLOOK = null;
  return L;
}
/* the next question after the answers v: {i, q, o: valid answers} or null when all are answered; "" = nothing to pick */
function crAskNext(id, L, v) {
  var Q = CRASK[id].q;
  for (var i = 0, j = 0; i < Q.length; i++) {
    var q = Q[i];
    if (q.if && !q.if(v)) continue;
    if (j++ < v.length) continue;
    if (q.pre) q.pre(L, v);
    var o = q.sp ? q.sp(L, v) : q.op(L, v);
    return o.length ? { q: q, o: o } : q.more ? null : "";
  }
  return null;
}
/* are these answers allowed? they are asked again one by one */
function crAskOk(id, L, v) {
  for (var i = 0; i < v.length; i++) {
    var x = crAskNext(id, L, v.slice(0, i));
    if (
      !x ||
      !x.o.some(function (o) {
        return (x.q.sp ? o : o.v) === v[i];
      })
    )
      return false;
  }
  var e = crAskNext(id, L, v);
  return e === null || !!(e && e.q.more);
}
/* why a spell can't be cast now, "" = it can. L = a look at the map */
function crGpNo(id, L) {
  var S = CRSPELL[id],
    m = crGpStep(),
    C = G.cr;
  if (S.m.indexOf(m) < 0)
    return S.m
      .map(function (x) {
        return CRSTEPN[x];
      })
      .join(" or ");
  if (C.barg) return "The contract is still open";
  if (C.run) return "Another spell is being cast";
  if (S.once && C.cast && C.cast.t === G.turn && C.cast.ids[id]) return "Once a turn";
  if (crManaLeft() < crCost(id)) return "Not enough mana";
  if (S.omen && C.sp) return "One Omen at a time";
  if (
    S.omen &&
    !C.hearts.some(function (h) {
      return h.dead;
    })
  )
    return "Needs a broken Heart";
  if (!S.omen && sSilenced(CRS)) return "The god is Silenced";
  if (S.open && !S.open()) return { fog: "The Heart of Veils already hides them", feed: "The god has had enough", rotb: "The Heart of Rot is broken", judge: "The god is still asleep", bargain: crLosing() ? "Nothing to offer now" : "Only while the god is losing", debt: "Nobody took a bargain" }[id] || "Not now";
  if (id === "tide" && !crTideAt().length) return "Nothing is left to corrupt";
  if (id === "rotb" && !crCorGroups(L).length) return "No target";
  return crAskNext(id, L, []) === "" ? "No target" : "";
}
function crGpCast(id, v) {
  if (!CRSPELL[id]) return "Unknown spell.";
  if (!Array.isArray(v)) v = [];
  v = v.slice(0, 6);
  var L = crAskLook(),
    no = crGpNo(id, L);
  if (no) return CRSPELL[id].n + ": " + no + ".";
  if (!crAskOk(id, L, v)) return "Pick a valid target for " + CRSPELL[id].n + ".";
  var t = CRASK[id].go(L, v),
    m = crGpStep();
  /* the same way as for the game's god: shown, may be countered, happens (998-cr-spells) */
  G.cr.run = { m: m, me: 1 };
  G.cr.run.p = crCastNow(id, t);
  if (!crLive()) crDrive();
  else crArm(crCtrOpen(G.cr.run) || (G.cr.run.p ? 450 : 1900) * gqK());
  return "";
}
/* ---- the glow: every Heart keeps as many spaces as it would get ---- */
function crGlowOf(h) {
  var d = {},
    q = [h.at],
    out = [];
  d[h.at] = 1;
  for (var i = 0; i < q.length; i++)
    cells[q[i]].nb.forEach(function (w) {
      if (d[w]) return;
      d[w] = 1;
      if (crCor(w)) q.push(w);
      else if (crMay(w)) out.push(w);
    });
  return out;
}
/* can the Hearts reach all these spaces together? each space needs a free place of a Heart that reaches it */
function crGlowFit(list) {
  var pl = [];
  crHearts().forEach(function (h) {
    var a = crGlowOf(h);
    for (var i = 0; i < (h.kd === "growth" ? 2 : 1); i++) pl.push({ a: a, n: -1 });
  });
  function put(n, seen) {
    return pl.some(function (p, i) {
      if (seen[i] || p.a.indexOf(n) < 0) return false;
      seen[i] = 1;
      if (p.n >= 0 && !put(p.n, seen)) return false;
      p.n = n;
      return true;
    });
  }
  return list.every(function (n) {
    return put(n, {});
  });
}
/* where one glowing space may go instead */
function crGlowTo(from) {
  var rest = G.cr.next.filter(function (n) {
      return n !== from;
    }),
    m = {};
  crHearts().forEach(function (h) {
    crGlowOf(h).forEach(function (n) {
      m[n] = 1;
    });
  });
  return Object.keys(m)
    .map(Number)
    .filter(function (n) {
      return G.cr.next.indexOf(n) < 0 && crGlowFit(rest.concat([n]));
    });
}
/* in-place hook of crSpreadPlan: the chosen spaces that are still possible */
function crGlowKeep() {
  var g = G.cr.gl;
  if (!g || g.t !== G.turn) return [];
  var out = [];
  g.at.forEach(function (n) {
    if (crMay(n) && crGlowFit(out.concat([n]))) out.push(n);
  });
  return out;
}
/* ---- minions ---- */
function crGq() {
  var C = G.cr;
  if (!C.gq || C.gq.t !== G.turn) C.gq = { t: G.turn, buy: [], sh: [], wy: -1 };
  return C.gq;
}
function crGqCost() {
  var q = G.cr.gq;
  if (!q || q.t !== G.turn) return 0;
  return (
    q.buy.reduce(function (a, b) {
      return a + crPrice(b.d);
    }, 0) + (crWyDue() ? crPrice("cr-wyrm") : 0)
  );
}
/* mana that is not spoken for */
function crManaLeft() {
  return G.cr.mana - (crGpStep() === "recruit" ? crGqCost() : 0);
}
/* the Wyrm shown last turn comes in this Recruit */
function crWyDue() {
  var o = G.cr.omen;
  return !!(
    o &&
    o.t === G.turn &&
    crHearts().some(function (h) {
      return h.at === o.at;
    })
  );
}
function crShN() {
  return G.cr.n === 1 ? CRSH * 2 : CRSH;
}
function crFreeSh() {
  return Math.floor(crCount() / crShN());
}
function crShLeft() {
  return (
    crFreeSh() -
    crGq().sh.reduce(function (a, x) {
      return a + x.n;
    }, 0)
  );
}
function crSpotAll(real) {
  return crUniq(
    [].concat.apply(
      [],
      crSpots(!real).map(function (s) {
        return s.c;
      }),
    ),
  );
}
/* Hearts that may get the next Wyrm, or [] with the reason in crWyNo */
function crWyAt() {
  return crWyNo()
    ? []
    : crHearts().map(function (h) {
        return h.at;
      });
}
function crWyNo() {
  var nw = crStacks("cr-wyrm").reduce(function (a, s) {
      return a + s.length;
    }, 0) + (crWyDue() ? 1 : 0);
  if (!crHearts().length) return "Needs a living Heart";
  if (G.turn + 1 < CRWYRM) return "From turn " + (CRWYRM - 1) + " on";
  return nw >= crHearts().length ? "One for each living Heart" : "";
}
function crGpPut(it) {
  var at = +it.at,
    q = crGq();
  if (crGpStep() !== "recruit") return "Minions are chosen in Recruit.";
  if (it.d === "cr-wyrm") {
    if (at < 0) {
      q.wy = -1;
      return "";
    }
    var no = crWyNo();
    if (no) return "Nightmare Wyrm: " + no + ".";
    if (crWyAt().indexOf(at) < 0) return "Pick a living Heart.";
    q.wy = at;
    return "";
  }
  if (crSpotAll().indexOf(at) < 0) return "Pick a living Heart or the god, without units of the team on it.";
  if (it.d === "cr-shade") {
    var n = Math.min(Math.floor(+it.n) || 1, crShLeft());
    if (n < 1) return "All free Shades are placed.";
    var e = q.sh.filter(function (x) {
      return x.at === at;
    })[0];
    if (e) e.n += n;
    else q.sh.push({ at: at, n: n });
    return "";
  }
  if (!CRMANA[it.d]) return "Unknown minion.";
  if (crManaLeft() < crPrice(it.d)) return "Not enough mana.";
  q.buy.push({ d: it.d, at: at });
  return "";
}
/* the end of Recruit: the Wyrm that was shown, the chosen minions, the free Shades */
function crGpRaise() {
  var C = G.cr,
    q = crGq(),
    new0 = [],
    /* a hidden group may stand on a chosen Heart: the minion appears at the next one */
    ok = crSpotAll(true),
    say = {},
    spot = function (n) {
      if (ok.indexOf(n) >= 0) return n;
      var d = crDist([n]);
      return ok.slice().sort(function (a, b) {
        return (d[a] === undefined ? 99 : d[a]) - (d[b] === undefined ? 99 : d[b]) || a - b;
      })[0];
    },
    put = function (id, at, n) {
      at = spot(at);
      if (at === undefined) return false;
      crSpawn(id, at, n);
      new0.push([at, id]);
      return true;
    };
  if (crWyDue()) {
    var c = C.omen.at;
    if (C.mana < crPrice("cr-wyrm") || ok.indexOf(c) < 0) log("🐉 The Nightmare Wyrm does not come.");
    else {
      C.mana -= crPrice("cr-wyrm");
      crSpawn("cr-wyrm", c, 1);
      crFx({ k: "wyrm", at: [c] });
      log("🐉 A Nightmare Wyrm appears at " + cells[c].name + ".");
    }
  }
  C.omen = null;
  q.buy.forEach(function (b) {
    if (C.mana < crPrice(b.d) || !put(b.d, b.at, 1)) return;
    C.mana -= crPrice(b.d);
    if (b.d !== "cr-lurker") say[b.d] = (say[b.d] || 0) + 1;
  });
  var left = crFreeSh();
  q.sh.forEach(function (x) {
    var n = Math.min(x.n, left);
    if (n > 0 && put("cr-shade", x.at, n)) left -= n;
  });
  /* the rest goes where the game would put it */
  if (left > 0) crShades(left).forEach(function (n) { new0.push([n, "cr-shade"]); });
  if (new0.length)
    crFx({
      k: "spawn",
      at: new0.map(function (x) {
        return x[0];
      }),
      d: new0.map(function (x) {
        return x[1];
      }),
    });
  crSayGain(say);
  if (q.wy >= 0 && crWyAt().indexOf(q.wy) >= 0) C.omen = { at: q.wy, t: G.turn + 1 };
  C.gq = null;
}
/* ---- the intent ---- */
function crGpIntent(it) {
  var C = G.cr,
    m = crGpStep();
  switch (it.c) {
    case "heart":
      var h = C.hearts[+it.i];
      if (m !== "setup") return "The Hearts are open.";
      if (!h || !CRKIND[it.kd]) return "Pick a Heart.";
      /* no kind twice: they trade places */
      C.hearts.forEach(function (x) {
        if (x !== h && x.kd === it.kd) x.kd = h.kd;
      });
      h.kd = it.kd;
      crSpreadPlan();
      return "";
    case "part":
      var p = crPartOpen();
      if (!p) return "Parts are picked in Draw on turns 3, 6 and 9.";
      if (crRowParts(p.r).indexOf(it.id) < 0) return "Pick one of the three parts.";
      p.id = it.id;
      return "";
    case "glow":
      var f = +it.from,
        to = +it.to,
        i = C.next.indexOf(f);
      if (m !== "draw") return "The glow is moved in Draw.";
      if (i < 0) return "Pick a glowing space.";
      if (crGlowTo(f).indexOf(to) < 0) return "The glow can’t go there.";
      C.next[i] = to;
      C.gl = { t: G.turn, at: C.next.slice() };
      return "";
    case "cast":
      return crGpCast(String(it.id), it.v);
    case "put":
      return crGpPut(it);
    case "drop":
      if (m !== "recruit") return "Minions are chosen in Recruit.";
      var l = crGq()[it.w === "sh" ? "sh" : "buy"];
      if (l[+it.i]) l.splice(+it.i, 1);
      return "";
    case "atk":
      if (m !== "recruit" || !crGod()) return "The attack is chosen in Recruit, once the god walks.";
      var o = crAtkOpts().filter(function (x) {
        return x.k === it.k && (x.k !== "gaze" || x.at[0] === +it.at);
      })[0];
      if (!o) return "That attack isn’t possible.";
      C.god.atk = { k: o.k, at: o.at, t: G.turn + 1 };
      return "";
  }
  return "";
}
/* ---- does the god have something to decide in this step? ---- */
function crGpWant(m) {
  if (!G || !G.cr || (G.win && G.win.over)) return false;
  if (m === "setup") return true;
  /* Income only opens for the debts */
  if (m === "income") return !crGpNo("debt", crAskLook());
  if (m === "draw" && (G.cr.next.length || crPartOwed())) return true;
  if (m === "recruit" && ((crFreeSh() > 0 && crSpotAll().length) || crGod() || !crWyNo() || (crManaLeft() >= crPrice("cr-lurker") && crSpotAll().length))) return true;
  var L = crAskLook();
  return Object.keys(CRSPELL).some(function (id) {
    return !crGpNo(id, L);
  });
}
/* ---- the end of a phase: what waited for the last spell ---- */
function crGpLeave() {
  var C = G.cr,
    l = C.late;
  if (!l || (G.win && G.win.over)) return;
  delete C.late;
  if (l === "conq" && PH[G.ph] === "Conquest") crConquest();
  if (l === "recruit" && PH[G.ph] === "Recruit") {
    if (crGpOn()) crGpRaise();
    else crRaise();
  }
}
window.RealmGod = {
  ask: CRASK,
  next: crAskNext,
  look: crAskLook,
  no: crGpNo,
  want: crGpWant,
  step: crGpStep,
  on: crGpOn,
  here: crGpHere,
  me: crGpMe,
  hid: crHid,
  left: crManaLeft,
  spots: crSpotAll,
  shLeft: crShLeft,
  wyNo: crWyNo,
  glowTo: crGlowTo,
  leave: crGpLeave,
  keep: crGpKeep,
};
