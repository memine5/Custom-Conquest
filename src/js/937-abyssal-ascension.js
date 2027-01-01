/* ===== Salt: Abyssal Ascension (a Herald that grows with its Worshippers, sea crossing, keyword picks) ===== */
var ASCMAX = 15;
var ASCF = [
  [15, "faceless"],
  [10, "abmanif"],
  [5, "abvessel"],
  [0, "abherald"],
];
var ASCI = { abherald: 1, abvessel: 1, abmanif: 1, faceless: 1 };
function isAscForm(d) {
  return !!d && !!ASCI[d.id];
}
var ASCL = [
  ["training", "first strike", "arcane sight"],
  ["powerful attack", "rampage", "storm surge"],
  ["shape shift", "horrifying", "forbidden knowledge"],
];
var ASCN = { 5: 1, 10: 2 };
function ascName(x) {
  return x.charAt(0).toUpperCase() + x.slice(1);
}
function ascHas(k) {
  return !!(G && G.fx && G.fx.asc && G.fx.asc[k]);
}
function ascUnits(k) {
  return G
    ? G.units.filter(function (u) {
        return !u.dead && !u.cd && ASCI[u.def] && (k === undefined || u.owner === k);
      })
    : [];
}
/* the unit popup lists the keywords picked so far, like any other unit */
function ascTipDef(u, d) {
  if (!u || !ASCI[u.def] || !u.akw || !u.akw.length) return d;
  var kws = window.RealmKW ? window.RealmKW() : [],
    o = {};
  for (var q in d) o[q] = d[q];
  o.kw = (d.kw || []).concat(
    u.akw.map(function (x) {
      var t = kws.filter(function (z) {
        return z[0].toLowerCase() === x;
      })[0];
      return { n: ascName(x), d: t ? t[1] : "" };
    }),
  );
  return o;
}
function ascCapital(k) {
  var u = G.units.filter(function (x) {
    return x.def === "castle" && x.owner === k && !x.dead && !x.cd;
  })[0];
  return u ? u.at : -1;
}
function ascForm(w) {
  for (var i = 0; i < ASCF.length; i++) if (w >= ASCF[i][0]) return ASCF[i][1];
  return "abherald";
}
function ascSpawn(k) {
  var at = ascCapital(k);
  if (at < 0 || ascUnits(k).length) return null;
  var u = addUnit("abherald", k, at);
  u.wor = 1;
  u.akw = [];
  u.apend = [0];
  return u;
}
/* the unit changes form when its Worshippers reach a milestone: HP is healed to the new maximum */
function ascEvolve(u) {
  var nd = ascForm(u.wor);
  if (nd === u.def) return;
  var od = def(u.def).name;
  u.def = nd;
  u.hp = def(nd).hp;
  var li = ASCN[u.wor];
  if (li !== undefined) u.apend.push(li);
  if (u.wor >= ASCMAX) u.apend = [];
  if (u.wor >= ASCMAX)
    [0, 1].forEach(function (i) {
      ASCL[i].forEach(function (x) {
        if (u.akw.indexOf(x) < 0) u.akw.push(x);
      });
    });
  var f = G.fx;
  f.evq = (f.evq || []).concat([{ id: G.nid++, at: u.at, s: { abherald: 1, abvessel: 2, abmanif: 3, faceless: 4 }[nd] || 1 }]).slice(-6);
  log("🐙 " + F[u.owner].name + "’s " + od + " becomes " + def(nd).name + " (" + u.wor + " Worshippers).");
}
function ascTick(k) {
  if (!ascHas(k)) return;
  var u = ascUnits(k)[0];
  if (!u) {
    u = ascSpawn(k);
    if (u) log("🐙 " + F[k].name + " summons an Abyssal Herald at " + cells[u.at].name + ".");
    return;
  }
  if (u.at === ascCapital(k) && u.wor < ASCMAX) {
    u.wor++;
    log("🐙 " + F[k].name + "’s " + def(u.def).name + " gains a Worshipper (" + u.wor + ").");
    ascEvolve(u);
  }
}
function ascPending(k) {
  return ascUnits(k).filter(function (u) {
    return u.apend && u.apend.length;
  });
}
function doAscPick(k, uid, x) {
  var u = ascPending(k).filter(function (y) {
    return y.id === uid;
  })[0];
  if (!u) return "That unit has no keyword to choose.";
  var li = u.apend[0];
  if (ASCL[li].indexOf(x) < 0) return "Pick one of the listed keywords.";
  u.apend.shift();
  u.akw.push(x);
  log("🐙 " + F[k].name + "’s " + def(u.def).name + " gains " + ascName(x) + ".");
  return "";
}
function ascAuto(k) {
  ascPending(k).forEach(function (u) {
    while (u.apend.length) {
      var x = ASCL[u.apend[0]].filter(function (y) {
        return u.akw.indexOf(y) < 0;
      })[0];
      u.apend.shift();
      if (x) u.akw.push(x);
    }
  });
}
/* ---------- the card ---------- */
FX["sleet-abyssal-ascension"] = function (k) {
  var f = ensureFx(); /* it can be the first card of the game */
  f.asc = f.asc || {};
  if (f.asc[k]) return "You already have Abyssal Ascension.";
  if (ascCapital(k) < 0) return "You need a capital to summon a Herald.";
  f.asc[k] = 1;
  var u = ascUnits(k)[0] || ascSpawn(k);
  if (G.cfxNext && u) G.cfxNext.at = [u.at];
  log("🐙 " + F[k].name + " plays Abyssal Ascension: a Herald rises with 1 Worshipper.");
  return "";
};
FXSPEC["sleet-abyssal-ascension"] = [];
SEALIDS.lasting.push("sleet-abyssal-ascension");
/* ---------- Draw phase: Worshipper, evolving and the keyword pick ---------- */
(function () {
  var dp = drawPhase;
  drawPhase = function () {
    var r = dp.apply(this, arguments);
    try {
      if (G && G.fx && G.fx.asc)
        Object.keys(G.fx.asc).forEach(function (k) {
          ascTick(+k);
        });
    } catch (e) {}
    return r;
  };
  var np = nextPhase;
  nextPhase = function () {
    try {
      if (G) for (var k = 1; k <= MAXP; k++) ascAuto(k);
    } catch (e) {}
    return np.apply(this, arguments);
  };
  var pi = phaseIdle;
  phaseIdle = function () {
    var r = pi.apply(this, arguments);
    try {
      if (
        r &&
        G &&
        PH[G.ph] === "Draw" &&
        actSeats().some(function (k) {
          return ascPending(k).length;
        })
      )
        return false;
    } catch (e) {}
    return r;
  };
  var a0 = applyIntent;
  applyIntent = function (from, it) {
    if (G && it && it.a === "ascpick") return doAscPick(from || +it.as || acting, +it.uid, it.kw);
    if (G && it && it.a === "ascdsg") return doAscDisguise(from || +it.as || acting, +it.uid, it.d);
    return a0.apply(this, arguments);
  };
  /* keywords the unit picked */
  var k0 = kw;
  kw = function (u, k) {
    var r = k0.apply(this, arguments);
    if (r || !u || !ASCI[u.def] || !u.akw || u.akw.indexOf(k) < 0 || hasSt(u,"Silenced")) return r;
    return true;
  };
})();
/* ---------- crossing the sea ---------- */
var ASCON = false;
function ascAmph(u) {
  return !!kw(u, "amphibious");
}
function ascGroup(idm, seat) {
  return G.units.filter(function (u) {
    return idm[u.id] && u.owner === seat && !u.dead && !(u.on && idm[u.on]);
  });
}
function ascCross(idm, seat) {
  if (!G) return false;
  var sl = ascGroup(idm, seat);
  if (!sl.length) return false;
  return sl.every(ascAmph) || ascHas(seat);
}
(function () {
  var rc = reachCore;
  reachCore = function (idm) {
    var sv = ASCON;
    ASCON = ascCross(idm, acting);
    try {
      return rc.apply(this, arguments);
    } finally {
      ASCON = sv;
    }
  };
  var rv = routeViaTry;
  routeViaTry = function (idm, seat) {
    var sv = ASCON;
    ASCON = ascCross(idm, seat);
    try {
      return rv.apply(this, arguments);
    } finally {
      ASCON = sv;
    }
  };
  var ws = walkSea;
  walkSea = function (n, seat) {
    if (ASCON && cells[n] && cells[n].sea && !cells[n].dungeon) return true;
    return ws.apply(this, arguments);
  };
  var sn = seaNoStop;
  seaNoStop = function (idm, n, seat) {
    var c = cells[n];
    if (!c || !c.sea || !G) return "";
    var sl = ascGroup(idm, seat);
    if (sl.length && sl.every(ascAmph)) return "";
    var m = sn.apply(this, arguments);
    if (m || !ascHas(seat) || seatsAt(n, seat) > 0) return m;
    var bad = sl.some(function (u) {
      return !ascAmph(u) && !isSeaU(u) && !permFly(u);
    });
    return bad ? "Your units can cross sea spaces but cannot stop on them." : m;
  };
})();
/* ---------- Shape shift: only hit on 7+ and a disguise; the disguise ends in a fight ---------- */
(function () {
  var wd = wardedSpace;
  wardedSpace = function (u) {
    if (u && !u.dead && !u.dice && ASCI[u.def] && kw(u, "shape shift")) return true;
    return wd.apply(this, arguments);
  };
})();
function doAscDisguise(k, uid, d) {
  if (PH[G.ph] !== "Conquest") return "You can disguise it in the Conquest phase.";
  var u = ascUnits(k).filter(function (x) {
    return x.id === uid;
  })[0];
  if (!u || !kw(u, "shape shift")) return "That unit cannot shape shift.";
  if (!d) {
    disNote(u);
    delete u.gl;
    log("🐙 " + F[k].name + "’s " + def(u.def).name + " drops its disguise.");
    return "";
  }
  var dd = def(d);
  if (!dd || dd.elite || dd.lvl === 4 || dd.id === "fort" || ASCI[dd.id] || hasKw(dd, "seaborne")) return "Pick a land unit to look like.";
  u.gl = dd.id;
  plog(k, "Your " + def(u.def).name + " now looks like a " + dd.name + " to everyone else.");
  return "";
}
function ascUnmask(u) {
  if (!u || !ASCI[u.def] || !u.gl) return;
  disNote(u);
  delete u.gl;
}
(function () {
  var dh = dealHit;
  dealHit = function (x, t, res, amt) {
    try {
      if (x && x.u) ascUnmask(x.u);
      ascUnmask(t);
    } catch (e) {}
    var wasD = !!(t && (t.dead || t.cd)),
      rv = dh.apply(this, arguments);
    try {
      /* Corrupting Madness: a unit it destroys joins its owner for good */
      if (
        !wasD &&
        t &&
        t.dead &&
        !t.dice &&
        x &&
        x.u &&
        !x.u.dead &&
        kw(x.u, "corrupting madness") &&
        t.def !== "castle" &&
        t.def !== "fort" &&
        t.def !== "guardian" &&
        !ASCI[t.def] &&
        !lichClean(t)
      ) {
        var d = def(t.def),
          was = t.owner;
        t.dead = false;
        t.owner = x.u.owner;
        t.hp = d ? d.hp : 1;
        t.left = 0;
        t.on = 0;
        clrSt(t, "Delirious");
        delete t.hid;
        setSt(t, "Converted", 0);
        saSides();
        log("🐙 " + F[x.u.owner].name + "’s Faceless One corrupts " + F[was].name + "’s " + (d ? d.name : "unit") + ": it joins them.");
      }
    } catch (e) {}
    return rv;
  };
})();
/* ---------- battles: Forbidden knowledge and Horrifying ---------- */
(function () {
  var sb = startBattles;
  startBattles = function () {
    var before = (G.battles || []).slice();
    var r = sb.apply(this, arguments);
    try {
      (G.battles || []).forEach(function (b) {
        if (b.done || before.indexOf(b) >= 0) return;
        var us = inB(b);
        us.forEach(ascUnmask);
        var fk = us.filter(function (u) {
          return ASCI[u.def] && kw(u, "forbidden knowledge");
        });
        if (!fk.length) return;
        var n = 0;
        us.forEach(function (e) {
          if (e.dice || neut(e) || e.dead || e.def === "castle" || e.def === "fort") return;
          if (
            !fk.some(function (f) {
              return foe(f.owner, e.owner);
            })
          )
            return;
          if (Math.random() < 0.2 && !lichClean(e)) {
            setSt(e, "Delirious", 1e9, { o: e.owner });
            e.fkb = b.at;
            e.owner = 9;
            n++;
          }
        });
        if (n) {
          saSides();
          log("🐙 Forbidden knowledge turns " + n + " unit" + (n === 1 ? "" : "s") + " neutral at " + cells[b.at].name + " until the battle ends.");
        }
      });
    } catch (e) {}
    return r;
  };
  /* the neutral units go back to their owners once the battle is over */
  var cm = commit;
  commit = function () {
    try {
      if (G && G.units) {
        var back = 0;
        G.units.forEach(function (u) {
          if (u.fkb === undefined) return;
          var live = (G.battles || []).some(function (b) {
            return !b.done && b.at === u.fkb && (b.sides || []).length > 1;
          });
          if (live) return;
          var dl2 = getSt(u, "Delirious", true);
          if (!u.dead && u.owner === 9 && dl2) u.owner = dl2.o;
          clrSt(u, "Delirious");
          delete u.fkb;
          back++;
        });
        if (back) saSides();
      }
    } catch (e) {}
    return cm.apply(this, arguments);
  };
  /* Horrifying: -1 to enemy attack rolls (998-d6-floor.js leaves d6 rolls out) and no reinforcements */
  function horr(b, o) {
    return inB(b).some(function (u) {
      return !u.dead && kw(u, "horrifying") && foe(u.owner, o);
    });
  }
  var rs = rollSet;
  rollSet = function (b, us) {
    var out = rs.apply(this, arguments);
    try {
      out.forEach(function (x) {
        if (horr(b, x.o) && !(x.u && priClean(x.u))) {
          x.v -= 1;
          x.hit = x.v >= RULES.hit;
        }
      });
    } catch (e) {}
    return out;
  };
  var ro = reinfOptions;
  reinfOptions = function (b, o) {
    var r = ro.apply(this, arguments);
    try {
      if (r && horr(b, o)) return {};
    } catch (e) {}
    return r;
  };
})();
/* ---------- the keyword pick bar (Draw) and the disguise bar (Conquest) ---------- */
var ASCMIN = { t: -1, open: false };
(function () {
  var pb0 = pickBar;
  pickBar = function (k) {
    var r = pb0.apply(this, arguments);
    try {
      var on = UI && UI.screen === "game" && G,
        bar = document.getElementById("pickbar"),
        mode = !on ? "" : ascPending(k).length ? "kw" : PH[G.ph] === "Conquest" ? "dsg" : "",
        us = mode === "kw" ? ascPending(k) : mode === "dsg" ? ascUnits(k).filter(function (u) { return kw(u, "shape shift"); }) : [];
      if (!us.length) {
        if (bar && bar.__asc) bar.remove();
        return r;
      }
      if (bar && !bar.__asc) return r;
      var a = us[0];
      if (ASCMIN.t !== G.turn || ASCMIN.m !== mode) ASCMIN = { t: G.turn, m: mode, open: mode === "kw" };
      var sig = "asc|" + mode + "|" + a.id + "|" + a.def + "|" + (a.apend || []).length + "|" + (a.gl || "") + "|" + (ASCMIN.open ? "o" : "m");
      if (!bar) {
        bar = document.createElement("div");
        bar.id = "pickbar";
        document.body.appendChild(bar);
      }
      bar.__asc = 1;
      if (bar.__sig !== sig) {
        bar.__sig = sig;
        bar.innerHTML = "";
        bar.classList.toggle("archmini", !ASCMIN.open);
        if (!ASCMIN.open) {
          var chip = mk("button", "🐙 " + (mode === "kw" ? "Choose a keyword" : a.gl ? "Disguised as " + def(a.gl).name : "Disguise"));
          chip.type = "button";
          chip.addEventListener("click", function () {
            ASCMIN.open = true;
            render();
          });
          bar.appendChild(chip);
          return r;
        }
        var hd = mk("div", null, "pkhd");
        hd.appendChild(mk("b", "🐙 " + (mode === "kw" ? "Choose a keyword for the " + def(a.def).name : "Shape shift")));
        hd.appendChild(
          mk("span", mode === "kw" ? "It keeps it for good." : "Pick a unit to look like. The disguise ends when it deals or takes damage or starts a battle."),
        );
        var x = mk("button", "✕");
        x.type = "button";
        x.setAttribute("aria-label", "Hide");
        x.addEventListener("click", function () {
          ASCMIN.open = false;
          render();
        });
        hd.appendChild(x);
        bar.appendChild(hd);
        var row = mk("div", null, "pkrow");
        bar.appendChild(row);
        var opts =
          mode === "kw"
            ? ASCL[a.apend[0]].map(function (y) {
                return { id: y, n: ascName(y), t: (RealmKW().filter(function (z) { return z[0].toLowerCase() === y; })[0] || ["", ""])[1] };
              })
            : [{ id: "", n: "Look like itself", t: "Drop the disguise." }].concat(
                roster()
                  .filter(function (d) {
                    return !d.elite && d.lvl !== 4 && d.id !== "fort" && !ASCI[d.id] && !hasKw(d, "seaborne");
                  })
                  .map(function (d) {
                    return { id: d.id, n: d.icon + " " + d.name, t: "Other players see a " + d.name + "." };
                  }),
              );
        opts.forEach(function (o, j) {
          var d = mk("div", null, "hcard pkcard" + (mode === "dsg" && (a.gl || "") === o.id ? " archon" : ""));
          d.appendChild(mk("b", o.n));
          d.appendChild(mk("span", o.t, "ht"));
          var hb = mk("div", null, "hb"),
            b = mk("button", mode === "kw" ? "Choose" : "Look like this");
          b.type = "button";
          b.addEventListener("click", function () {
            var er = perform(
              mode === "kw" ? { a: "ascpick", as: k, uid: a.id, kw: o.id } : { a: "ascdsg", as: k, uid: a.id, d: o.id },
            );
            if (er) {
              bmsg = er;
              logs.unshift("⚠ " + er);
            }
            ASCMIN.open = mode === "kw" && ascPending(k).length > 0;
            render();
          });
          hb.appendChild(b);
          d.appendChild(hb);
          d.style.animationDelay = j * 40 + "ms";
          row.appendChild(d);
        });
      }
      var hbx = document.getElementById("handbar");
      if (hbx && !hbx.hidden) {
        var rr = hbx.getBoundingClientRect();
        if (rr.height) {
          pbPlace(bar, rr);
        }
      }
    } catch (e) {}
    return r;
  };
})();
/* the Worshipper count sits above the token of each form (not on The Faceless One) */
(function () {
  var dk = drawTokenKw;
  drawTokenKw = function () {
    var r = dk.apply(this, arguments);
    try {
      if (!tokG || !G) return r;
      var gs = tokG.querySelectorAll("g[data-tok]");
      for (var i = 0; i < gs.length; i++) {
        var g = gs[i],
          p = g.getAttribute("data-tok").split("|");
        if (!ASCI[p[2]] || p[2] === "faceless") continue;
        var us = G.units.filter(function (u) {
          return u.at === +p[0] && u.owner === +p[1] && u.def === p[2] && !u.dead && !u.cd && !hidU(u);
        });
        if (!us.length || !us[0].wor) continue;
        var ci = g.querySelector("circle"),
          rr = g.hasAttribute("data-tp") ? +g.getAttribute("data-y") - g.getAttribute("data-tp") - 2 : ci ? +ci.getAttribute("r") || 9.5 : 9.5,
          x = +g.getAttribute("data-x"),
          y = +g.getAttribute("data-y"),
          t = el(
            "text",
            {
              class: "wor-badge",
              x: x,
              y: y - rr - 2.5,
              "text-anchor": "middle",
              style: "font-size:8px;font-weight:700;fill:#baffd8;pointer-events:none;paint-order:stroke;stroke:#06241a;stroke-width:2px",
            },
            g,
          );
        t.textContent = us[0].wor;
      }
    } catch (e) {}
    return r;
  };
})();
/* the hover list shows the Worshippers and the picked keywords */
(function () {
  var uf = unitFxList;
  unitFxList = function (u) {
    var o = uf.apply(this, arguments);
    try {
      if (u && ASCI[u.def] && u.wor) {
        o.push([
          "🐙",
          "Worshippers",
          u.wor + "/" + ASCMAX + (u.wor < ASCMAX ? ", next form at " + (u.wor < 5 ? 5 : u.wor < 10 ? 10 : 15) : "") + (u.akw && u.akw.length ? ". Keywords: " + u.akw.map(ascName).join(", ") : ""),
        ]);
      }
    } catch (e) {}
    return o;
  };
})();
/* ---------- map effect and Codex preview ---------- */
(function () {
  var R = PV_RED,
    B = PV_BLUE,
    Bc = PV_C.B,
    A = PV_C.A,
    SEA = "#2a5a7a";
  function tx(g, x, y, s, t, dl) {
    var e = el("text", { x: x, y: y, "text-anchor": "middle", style: "font-size:" + s + "px" }, g);
    e.textContent = t;
    e.animate([{ opacity: 0 }, { opacity: 1, offset: 0.3 }, { opacity: 1, offset: 0.8 }, { opacity: 0 }], { duration: 1800, delay: dl, fill: "both" });
    return e;
  }
  PREVS["sleet-abyssal-ascension"] = {
    cells: { A: SEA, B: R },
    cap: "A",
    toks: { B: [["🐙", "1"]] },
    run: function (S) {
      var g = pvG(S);
      tx(g, A[0], A[1] + 4, 14, "🌊", 200);
      tx(g, Bc[0], Bc[1] - 16, 16, "🦑", 800);
      tx(g, Bc[0], Bc[1] - 16, 18, "⛧", 1800);
      return 3400;
    },
    cap2: "Your units can cross the sea, and your Herald gains a Worshipper each Draw phase and grows into a horror.",
  };
})();
window.RealmAsc = {
  ascHas: ascHas,
  ascUnits: ascUnits,
  ascTick: ascTick,
  ascForm: ascForm,
  ascPending: ascPending,
  doAscPick: doAscPick,
  ascAuto: ascAuto,
  doAscDisguise: doAscDisguise,
  ascSpawn: ascSpawn,
  ascTipDef: ascTipDef,
  dealHit: function () {
    return dealHit.apply(this, arguments);
  },
  kw: function () {
    return kw.apply(this, arguments);
  },
  rollSet: function () {
    return rollSet.apply(this, arguments);
  },
  reinfOptions: function () {
    return reinfOptions.apply(this, arguments);
  },
  startBattles: function () {
    return startBattles.apply(this, arguments);
  },
  seaNoStop: function () {
    return seaNoStop.apply(this, arguments);
  },
  wardedSpace: function () {
    return wardedSpace.apply(this, arguments);
  },
};
