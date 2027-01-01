/* ===== Walkable sea (Root Bridge now, Frozen Sea later) =====
   G.fx.wsea = [{ cells:[sea ids], o, u, kind, a, b }]: those sea spaces are walkable and can be stopped on
   through turn u. kind "root": only the owner o's land units use it. Land units still on one when it ends drown.
   walkSea(n, seat) is read by reachCore, the move executor and strandFix in the core files. */
function wsEntries() {
  var f = G && G.fx;
  return (f && f.wsea) || [];
}
function walkSea(n, seat) {
  if (!G || !cells[n] || !cells[n].sea) return false;
  if (stBridgeCells()[n]) return true; /* Stone Road pontoons never sink */
  return wsEntries().some(function (e) {
    return G.turn <= e.u && e.cells.indexOf(n) >= 0 && (e.kind !== "root" || e.o === seat);
  });
}
/* a space with a pontoon (built, or under a Stone Road). With a seat: only one that slows that seat's ships, so a pontoon of an enemy
   (they pay 1 extra move to enter it; the owner and their allies pass freely) */
function pontoonAt(n, seat) {
  if (!G || !cells[n] || !cells[n].sea) return false;
  var R = (G.fx && G.fx.roads) || [];
  function slow(o) {
    return !seat || foe(o, seat);
  }
  for (var o = 1; o < R.length; o++)
    if (
      R[o] &&
      R[o].length &&
      slow(o) &&
      R[o].some(function (e) {
        return e[0] === n || e[1] === n;
      })
    )
      return true;
  return wsEntries().some(function (e) {
    return e.kind === "ice" && G.turn <= e.u && e.cells.indexOf(n) >= 0 && slow(e.o);
  });
}
SPACEK.push("sp_rb1", "sp_rb2");
/* the shortest chain of 1 or 2 sea spaces joining two land spaces (empty when they aren't separated like that) */
function rbChain(a, b) {
  var ca = cells[a],
    cb = cells[b];
  if (a === b || !ca || !cb || ca.sea || cb.sea || ca.nb.indexOf(b) >= 0) return [];
  var one = ca.nb.filter(function (s) {
    return cells[s].sea && cb.nb.indexOf(s) >= 0;
  });
  if (one.length) return [one[0]];
  for (var i = 0; i < ca.nb.length; i++) {
    var s1 = ca.nb[i];
    if (!cells[s1].sea) continue;
    for (var j = 0; j < cells[s1].nb.length; j++) {
      var s2 = cells[s1].nb[j];
      if (s2 !== s1 && cells[s2].sea && cb.nb.indexOf(s2) >= 0) return [s1, s2];
    }
  }
  return [];
}
function rbSpace(k, n) {
  var c = cells[n];
  return !!c && !c.sea && !c.dungeon && (ownC(c, k) || (!!c.owner && allied(c.owner, k)));
}
(function () {
  var o2 = fxOpts2;
  fxOpts2 = function (k, kind, id, P, o) {
    if (kind === "sp_rb1") {
      cells.forEach(function (c, n) {
        if (!rbSpace(k, n)) return;
        var ok = cells.some(function (c2, m) {
          return m !== n && rbSpace(k, m) && rbChain(n, m).length;
        });
        if (ok) o.push([n, c.name]);
      });
      return true;
    }
    if (kind === "sp_rb2") {
      var a = +P.sp_rb1;
      cells.forEach(function (c, n) {
        if (n !== a && rbSpace(k, n) && rbChain(a, n).length) o.push([n, c.name]);
      });
      return true;
    }
    return o2(k, kind, id, P, o);
  };
  var w0 = fxWhyNot;
  fxWhyNot = function (kind, id, n) {
    if (kind === "sp_rb1") return "Choice: an allied land space with another allied land space across 1 or 2 sea spaces.";
    if (kind === "sp_rb2") return "Choice: an allied land space across 1 or 2 sea spaces from the first space.";
    return w0(kind, id, n);
  };
})();
FX["nature-root-bridge"] = function (k, p) {
  var a = +p.sp_rb1,
    b = +p.sp_rb2;
  if (!rbSpace(k, a) || !rbSpace(k, b)) return "Pick two allied land spaces.";
  var ch = rbChain(a, b);
  if (!ch.length) return "Those spaces are not separated by 1 or 2 sea spaces.";
  var f = ensureFx();
  f.wsea = (f.wsea || []).filter(function (e) {
    return G.turn <= e.u;
  });
  f.wsea.push({ cells: ch, o: k, u: G.turn + 2, kind: "root", a: a, b: b });
  log(
    "🌉 " + F[k].name + " grows a root bridge between " + cells[a].name + " and " + cells[b].name +
      " for 3 turns. Land units still on it when it ends will drown.",
  );
  return "";
};
FXSPEC["nature-root-bridge"] = ["sp_rb1", "sp_rb2"];


/* ===== No stopping where a land unit would drown before it can move again =====
   A bridge or frozen sea on its last turn can still be crossed but not stopped on. Units whose Flying only comes from
   a this-turn effect cannot stop on open sea either (a ship that carries them or a bridge that stays open is fine).
   Flying from the unit's own keywords, a Treasure card or an item is permanent and still lets a unit stop. */
function permFly(u) {
  if (hasKw(def(u.def), "flying") || u.gk === "flying" || tGrant(u, "flying")) return true;
  if (u.fkw && u.fkw.indexOf("flying") >= 0) return true;
  return u.def === "archmage" && u.el === "enc";
}
function tempFlyOnly(u) {
  return !permFly(u) && !!kw(u, "flying");
}
/* the reason the selected units may not stop on n ("" = they may) */
function seaNoStop(idm, n, seat) {
  var c = cells[n];
  if (!c || !c.sea || !G) return "";
  var sl = G.units.filter(function (u) {
    return idm[u.id] && u.owner === seat && !u.dead && !(u.on && idm[u.on]);
  });
  if (!sl.length || sl.some(isSeaU)) return "";
  var last = wsEntries().some(function (e) {
      return e.cells.indexOf(n) >= 0 && G.turn >= e.u && (e.kind !== "root" || e.o === seat);
    }),
    open =
      !!stBridgeCells()[n] ||
      wsEntries().some(function (e) {
        return e.cells.indexOf(n) >= 0 && G.turn < e.u && (e.kind !== "root" || e.o === seat);
      });
  var bad = sl.filter(function (u) {
    if (permFly(u) || hasSt(u,"Primed")) return false;
    if (last && !open) return true;
    return !open && tempFlyOnly(u) && seatsAt(n, seat) <= 0;
  });
  if (!bad.length) return "";
  return last && !open
    ? "That bridge or frozen sea ends this turn: units can cross it but not stop on it."
    : "Units whose Flying ends this turn cannot stop on the sea.";
}
(function () {
  var cr = calcReach;
  calcReach = function () {
    cr.apply(this, arguments);
    try {
      if (!reach || !moveOn()) return;
      Object.keys(reach).forEach(function (k) {
        if (seaNoStop(moveSel, +k, acting)) delete reach[k];
      });
    } catch (e) {}
  };
  var dm = doMove;
  doMove = function (idm, n, seat) {
    try {
      if (moveOn()) {
        var m = seaNoStop(idm, n, seat);
        if (m) return m;
      }
    } catch (e) {}
    return dm.apply(this, arguments);
  };
})();

/* the turn a bridge ends there is a warning; the turn after, land units still on it drown (unless a ship is there) */
(function () {
  var s0 = strandFix;
  strandFix = function () {
    try {
      if (G && G.units) {
        wsEntries().forEach(function (e) {
          if (e.u === G.turn && !e.warned) {
            e.warned = 1;
            log(
              "⚠ The " + (e.kind === "root" ? "root bridge" : "frozen sea") + " at " +
                e.cells.map(function (n) { return cells[n].name; }).join(" and ") +
                " ends this turn. Land units still on it will drown.",
            );
          }
        });
        var dead = wsEntries().filter(function (e) {
          return G.turn > e.u;
        });
        if (dead.length) {
          var lost = 0;
          G.units.forEach(function (u) {
            if (u.dead || u.on || noSeat(u.owner) || isSeaU(u) || kw(u, "flying")) return;
            if (
              !dead.some(function (e) {
                return e.cells.indexOf(u.at) >= 0;
              }) ||
              walkSea(u.at, u.owner)
            )
              return;
            var t = G.units.filter(function (x) {
              return !x.dead && x !== u && x.owner === u.owner && x.at === u.at && capOf(def(x.def)) > 0 && freeCap(x) > 0;
            })[0];
            if (t) {
              u.on = t.id;
              log(F[u.owner].name + "’s " + def(u.def).name + " climbs aboard a ship as " + slEndName(u.at) + ".");
            } else {
              u.dead = true;
              lost++;
              log(F[u.owner].name + "’s " + def(u.def).name + " drowns as " + slEndName(u.at) + " at " + cells[u.at].name + ".");
            }
          });
          if (lost) purge();
          G.fx.wsea = G.fx.wsea.filter(function (e) {
            return G.turn <= e.u;
          });
        }
      }
    } catch (e) {}
    return s0.apply(this, arguments);
  };
})();

var rbSeen = {};
/* the bridge on the map: planks between the land spaces, a red ring on the last turn */
(function () {
  var d0 = drawTrapIcons;
  drawTrapIcons = function () {
    d0.apply(this, arguments);
    try {
      if (!tokG || !G || mtOn()) return;
      wsEntries().forEach(function (e) {
        if (G.turn > e.u) return;
        if (e.kind === "mevice") return; /* drawn by the map events layer */
        if (e.kind === "ice") {
          slIceDraw(e);
          return;
        }
        var path = [e.a].concat(e.cells, [e.b]),
          vis = path.some(function (n) {
            return !fogged(n);
          });
        if (!vis) return;
        var last = e.u === G.turn,
          left = e.u - G.turn + 1;
        var key = e.a + "-" + e.b + "-" + e.u,
          grow = !rbSeen[key] && !reduceMo();
        rbSeen[key] = 1;
        var tip =
          "Root bridge (" + F[e.o].name + "): " + left + (left === 1 ? " turn" : " turns") + " left" +
          (last ? ". It ends this turn: land units still on it will drown." : ".");
        /* like the Codex preview: five wavy roots side by side with small leaves along them */
        for (var i = 0; i + 1 < path.length; i++) {
          var p = cells[path[i]].p,
            q = cells[path[i + 1]].p,
            dx = q[0] - p[0],
            dy = q[1] - p[1],
            ln = Math.sqrt(dx * dx + dy * dy) || 1,
            nx = -dy / ln,
            ny = dx / ln,
            g = el("g", { class: "rb-roots" }, tokG);
          for (var j = 0; j < 5; j++) {
            var off = (j - 2) * 3,
              wob = ((((e.a * 31 + e.b * 17 + i * 13 + j * 7) % 9) - 4) / 2) + 4,
              mx = (p[0] + q[0]) / 2 + nx * (off + wob),
              my = (p[1] + q[1]) / 2 + ny * (off + wob),
              rt = el(
                "path",
                {
                  d: "M" + (p[0] + nx * off).toFixed(1) + " " + (p[1] + ny * off).toFixed(1) + " Q" + mx.toFixed(1) + " " + my.toFixed(1) + " " + (q[0] + nx * off).toFixed(1) + " " + (q[1] + ny * off).toFixed(1),
                  fill: "none",
                  stroke: last ? (j % 2 ? "#7a2a22" : "#a8392d") : j % 2 ? "#6e4b2a" : "#8b5e34",
                  "stroke-width": j % 3 ? 3 : 4,
                  "stroke-linecap": "round",
                },
                g,
              );
            if (grow && rt.animate && rt.getTotalLength) {
              var L = rt.getTotalLength();
              rt.setAttribute("stroke-dasharray", L);
              rt.animate([{ strokeDashoffset: L }, { strokeDashoffset: 0 }], { duration: 700, delay: j * 60, easing: "ease-out", fill: "backwards" });
            }
          }
          for (var k = 0; k < 5; k++) {
            var t = (k + 1) / 6,
              lf = el(
                "ellipse",
                {
                  cx: (p[0] + dx * t + nx * (k % 2 ? -6 : 6)).toFixed(1),
                  cy: (p[1] + dy * t + ny * (k % 2 ? -6 : 6)).toFixed(1),
                  rx: 3.5,
                  ry: 1.8,
                  transform: "rotate(" + ((Math.atan2(dy, dx) * 180) / Math.PI).toFixed(0) + " " + (p[0] + dx * t).toFixed(1) + " " + (p[1] + dy * t).toFixed(1) + ")",
                  fill: last ? "#e08a2c" : "#2ecc71",
                },
                g,
              );
            if (grow && lf.animate) lf.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, delay: 300 + k * 90, fill: "backwards" });
          }
          if (last) g.setAttribute("style", "filter:drop-shadow(0 0 3px #d94b3a)");
          var tt = el("title", {}, g);
          tt.textContent = tip;
        }
      });
    } catch (x) {}
  };
})();
window.RealmBridge = {
  walkSea: walkSea,
  rbChain: rbChain,
  entries: wsEntries,
  seaNoStop: seaNoStop,
  tempFlyOnly: tempFlyOnly,
  strandFix: function () {
    return strandFix();
  },
};
