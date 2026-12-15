/* ===== Manned guns: a ship with 5+ Foot Soldiers aboard declares a land attack by moving onto the enemy land space.
   The ship stays at sea; the move only declares the fight (u.mg = {at, turn}). Dropping on the same space again cancels it. ===== */
/* land spaces next to the ship that hold enemy units */
function mgTargets(w) {
  var out = [];
  if (!w || !cells[w.at]) return out;
  cells[w.at].nb.forEach(function (n) {
    var c = cells[n];
    if (c.sea || c.dungeon) return;
    if (
      G.units.some(function (u) {
        return u.at === n && foe(u.owner, w.owner) && !u.dead && !u.cd && !truced(w.owner, u.owner);
      })
    )
      out.push(n);
  });
  return out;
}
/* is this ship's land attack declared for this turn (and still next to the space)? */
function mgOn(w) {
  return (
    !!w &&
    !w.dead &&
    !!w.mg &&
    w.mg.turn === G.turn &&
    mannedOK(w) &&
    !!cells[w.at] &&
    cells[w.at].nb.indexOf(w.mg.at) >= 0 &&
    mgTargets(w).indexOf(w.mg.at) >= 0
  );
}
/* the manned ships of this seat among the selected units (a stack may hold unmanned ships; they are ignored) */
function mgSel(idm, seat) {
  var sl = G.units.filter(function (u) {
    return idm[u.id] && !u.dead;
  });
  if (!sl.length) return null;
  /* anything selected that is not a ship at sea of this seat means an ordinary move */
  if (
    sl.some(function (u) {
      return u.owner !== seat || u.on || !(u.left > 0) || !kw(u, "transportation") || !cells[u.at] || !cells[u.at].sea;
    })
  )
    return null;
  var m = sl.filter(mannedOK);
  return m.length ? m : null;
}
(function () {
  var rc = reachCore;
  reachCore = function (idm) {
    var r = rc.apply(this, arguments);
    try {
      if (!r || !moveOn()) return r;
      var sl = mgSel(idm, acting);
      if (!sl) return r;
      var from = sl[0].at;
      if (
        sl.some(function (u) {
          return u.at !== from;
        })
      )
        return r;
      mgTargets(sl[0]).forEach(function (n) {
        if (!(r.dist[n] > 0)) {
          r.dist[n] = 1;
          r.par[n] = from;
        }
      });
    } catch (e) {}
    return r;
  };
  var dm = doMove;
  doMove = function (idm, n, seat) {
    try {
      if (moveOn() && cells[n] && !cells[n].sea) {
        var sl = mgSel(idm, seat);
        if (sl && mgTargets(sl[0]).indexOf(n) >= 0 && sl.every(function (u) { return u.at === sl[0].at; })) {
          var off = sl.every(function (u) {
            return u.mg && u.mg.turn === G.turn && u.mg.at === n;
          });
          sl.forEach(function (u) {
            u.mg = off ? null : { at: n, turn: G.turn };
          });
          log(
            F[seat].name +
              (off ? " stands down: the ship no longer attacks " : " declares an attack: the ship fires on ") +
              cells[n].name +
              ".",
          );
          return "";
        }
      }
    } catch (e) {}
    return dm.apply(this, arguments);
  };
  /* the indicator: a red dashed line from the ship to the target space and a crosshair on the ship */
  var d0 = drawTrapIcons;
  drawTrapIcons = function () {
    d0.apply(this, arguments);
    try {
      if (!tokG || !G) return;
      G.units.forEach(function (w) {
        if (!mgOn(w) || hidU(w) || fogged(w.at)) return;
        var a = cells[w.at].p,
          b = cells[w.mg.at].p,
          g = el("g", { class: "mg-ind" }, tokG);
        el(
          "line",
          { x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: "#e23a2e", "stroke-width": 2.5, "stroke-dasharray": "6 5", opacity: 0.9, "stroke-linecap": "round" },
          g,
        );
        el("circle", { cx: b[0], cy: b[1], r: 13, fill: "none", stroke: "#e23a2e", "stroke-width": 2.5, opacity: 0.9 }, g);
        var t = el("text", { x: a[0] + 16, y: a[1] - 12, "text-anchor": "middle", style: "font-size:15px;paint-order:stroke;stroke:#000;stroke-width:3px" }, g);
        t.textContent = "🎯";
        var tt = el("title", {}, g);
        tt.textContent = F[w.owner].name + "’s ship attacks " + cells[w.mg.at].name + " with its guns.";
      });
    } catch (e) {}
  };
})();
window.RealmManned = { mgTargets: mgTargets, mgOn: mgOn };
