/* ===== Elite stage 3 (Request DA): the Juggernaut and the Citadel. =====
   Juggernaut: u.jm = 'ram' (default) | 'art'. Switch once per turn in the Move phase (intent `jmode`).
     Ram: enemy Walls, Shields, Fortifications and castles in the space it attacks are destroyed at the start of combat; can only be hit on 7+.
     Artillery: move 0; joins battles up to 2 spaces away (the remote join in 150) and cannot be hit while it is away.
   Citadel: bought on a castle space it replaces that castle. At the start of every turn it restores Walls (10 HP) around its
   adjacent land spaces and a Shield (15 HP) over its own space, and it gives +10g income. */
function jugMode(u) {
  return u && u.def === "juggernaut" ? (u.jm === "art" ? "art" : "ram") : "";
}
function juggernauts(k) {
  return G
    ? G.units.filter(function (u) {
        return !u.dead && !u.cd && u.def === "juggernaut" && (k === undefined || u.owner === k);
      })
    : [];
}
function citadels(k) {
  return G
    ? G.units.filter(function (u) {
        return !u.dead && !u.cd && u.def === "citadel" && (k === undefined || u.owner === k);
      })
    : [];
}
function doJMode(k, it) {
  var u = juggernauts(k).filter(function (x) {
    return x.id === +it.uid;
  })[0];
  if (!u) return "You have no Juggernaut.";
  if (PH[G.ph] !== "Move") return "Switch the Juggernaut’s mode in the Move phase.";
  if (u.jsw === G.turn) return "The Juggernaut already switched mode this turn.";
  if (jugMode(u) === "ram" && u.left !== mvOf(u)) return "The Juggernaut has already moved this turn.";
  u.jm = jugMode(u) === "ram" ? "art" : "ram";
  u.jsw = G.turn;
  u.left = mvOf(u);
  log(F[k].name + "’s Juggernaut switches to " + (u.jm === "art" ? "Artillery" : "Ram") + " mode.");
  return "";
}
/* Ram: destroy enemy constructions and castles in the space at the start of combat */
function jugRam(b) {
  G.units
    .filter(function (j) {
      return !j.dead && !j.cd && j.at === b.at && jugMode(j) === "ram" && b.att && b.att[j.owner];
    })
    .forEach(function (j) {
      var out = [],
        f = G.fx;
      G.units.forEach(function (x) {
        if (x.dead || x.cd || x.at !== b.at || !foe(x.owner, j.owner)) return;
        if (isCastle(x) || x.def === "fort") {
          x.dead = true;
          out.push(def(x.def).name);
        }
      });
      if (f) {
        var nw = (f.iwall || []).length,
          nd = (f.dome || []).length;
        f.iwall = (f.iwall || []).filter(function (w) {
          return !(foe(w.o, j.owner) && (w.a === b.at || (w.ns || []).indexOf(b.at) >= 0));
        });
        f.dome = (f.dome || []).filter(function (d) {
          return !(foe(d.o, j.owner) && (d.cells || []).indexOf(b.at) >= 0);
        });
        if (f.iwall.length < nw) out.push("Walls");
        if (f.dome.length < nd) out.push("Shields");
      }
      if (out.length) log("🔨 " + F[j.owner].name + "’s Juggernaut smashes " + out.join(", ") + " at " + cells[b.at].name + ".");
    });
  purge();
}
(function () {
  var a0 = applyIntent;
  applyIntent = function (from, it) {
    if (G && it && it.a === "jmode") return doJMode(from || +it.as || acting, it);
    return a0.apply(this, arguments);
  };
  var mv0 = mvOf;
  mvOf = function (u) {
    if (jugMode(u) === "art") return 0;
    return mv0.apply(this, arguments);
  };
  var kw0 = kw;
  kw = function (u, k) {
    if (k === "grit" && jugMode(u) === "ram" && !hasSt(u, "Silenced")) return true;
    return kw0.apply(this, arguments);
  };
  var sb0 = startBattles;
  startBattles = function () {
    var r = sb0.apply(this, arguments);
    try {
      (G.battles || []).forEach(jugRam);
    } catch (e) {}
    return r;
  };
  /* the Citadel: Walls, Shield and income */
  var es0 = expireSummons;
  expireSummons = function () {
    var r = es0.apply(this, arguments);
    try {
      var f = ensureFx(),
        ids = {};
      f.iwall = f.iwall || [];
      f.dome = f.dome || [];
      citadels().forEach(function (c) {
        ids[c.id] = 1;
        var k = c.owner;
        cells[c.at].nb.forEach(function (n) {
          if (cells[n].sea || cells[n].dungeon || !slWallOK(k, n)) return;
          var ns = slWallNs(k, n),
            w = f.iwall.filter(function (x) {
              return x.o === k && x.a === n;
            })[0];
          if (w) {
            w.hp = Math.max(w.hp, 10);
            w.ns = ns;
            w.cit = w.cit || c.id;
          } else f.iwall.push({ id: G.nid++, a: n, ns: ns, hp: 10, o: k, cit: c.id });
        });
        var d = f.dome.filter(function (x) {
          return x.o === k && x.c === c.at;
        })[0];
        if (d) {
          d.hp = Math.max(d.hp, 15);
          d.cit = d.cit || c.id;
        } else
          f.dome.push({
            id: G.nid++,
            c: c.at,
            cells: [c.at].concat(
              cells[c.at].nb.filter(function (w) {
                return !cells[w].dungeon;
              }),
            ),
            hp: 15,
            o: k,
            cit: c.id,
          });
      });
      /* Walls and Shields of a Citadel that is gone */
      f.iwall = f.iwall.filter(function (w) {
        return !w.cit || ids[w.cit];
      });
      f.dome = f.dome.filter(function (d) {
        return !d.cit || ids[d.cit];
      });
    } catch (e) {}
    return r;
  };
  var inc0 = income;
  income = function (k) {
    var v = inc0.apply(this, arguments);
    return isOff(k) ? v : v + 10 * citadels(k).length;
  };
  /* buying a Citadel on a castle replaces that castle */
  var db0 = doBuy;
  doBuy = function (id, k, z) {
    var r = db0.apply(this, arguments);
    if (!r && id === "citadel") {
      var nu = citadels(k)
        .filter(function (x) {
          return x.at === z;
        })
        .pop();
      G.units = G.units.filter(function (x) {
        return !(x !== nu && x.def === "castle" && x.owner === k && x.at === z);
      });
    }
    return r;
  };
})();
/* the mode switch for the Juggernaut */
(function () {
  var r0 = render;
  render = function () {
    var r = r0.apply(this, arguments);
    try {
      var bar = document.getElementById("jbar"),
        js =
          UI && UI.screen === "game" && G
            ? juggernauts().filter(function (x) {
                return ctl(x.owner);
              })
            : [];
      if (!js.length) {
        if (bar) bar.remove();
        return r;
      }
      if (!bar) {
        bar = document.createElement("div");
        bar.id = "jbar";
        document.body.appendChild(bar);
      }
      var sig = js
        .map(function (u) {
          return u.id + jugMode(u) + (u.jsw === G.turn ? 1 : 0) + PH[G.ph] + u.left;
        })
        .join("|");
      if (bar.__sig === sig) return r;
      bar.__sig = sig;
      bar.innerHTML = "";
      js.forEach(function (u) {
        var m = jugMode(u),
          b = mk("button", "🚜 Juggernaut: " + (m === "art" ? "Artillery" : "Ram") + " · switch");
        b.type = "button";
        b.title =
          m === "art"
            ? "Artillery: move 0. It joins battles up to 2 spaces away and cannot be hit while away. Switch to Ram in the Move phase."
            : "Ram: destroys enemy Walls, Shields, Fortifications and castles in the space it attacks, and can only be hit on 7+. Switch to Artillery in the Move phase.";
        b.addEventListener("click", function () {
          var er = perform({ a: "jmode", as: u.owner, uid: u.id });
          if (er) {
            bmsg = er;
            logs.unshift("⚠ " + er);
          }
          render();
        });
        bar.appendChild(b);
      });
    } catch (e) {}
    return r;
  };
})();
window.RealmJug = { mode: jugMode, doJMode: doJMode, ram: jugRam };
