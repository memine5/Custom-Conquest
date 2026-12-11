/* ===== Ctrl-click selects units on several spaces (Request DP) =====
   Ctrl (or Cmd) + click on a stack adds it to the selection without dropping the units picked on other spaces.
   The destinations are the spaces every group can reach, and one click sends each group there with its own move. */
function msOrigins(idm) {
  var at = {};
  (G ? G.units : []).forEach(function (u) {
    if (idm[u.id] && !u.dead && u.owner === acting && !(u.on && idm[u.on])) at[u.at] = 1;
  });
  return Object.keys(at).map(Number);
}
function msGroup(idm, a) {
  var g = {};
  G.units.forEach(function (u) {
    if (idm[u.id] && !u.dead && u.at === a) g[u.id] = true;
  });
  return g;
}
(function () {
  var rc0 = reachCore;
  reachCore = function (idm) {
    var os = G && idm ? msOrigins(idm) : [];
    if (os.length < 2) return rc0.apply(this, arguments);
    var rs = os.map(function (a) {
      return rc0.call(this, msGroup(idm, a));
    }, this);
    if (
      rs.some(function (r) {
        return !r;
      })
    )
      return null;
    var out = {};
    for (var k in rs[0]) out[k] = rs[0][k];
    out.dist = {};
    out.par = {};
    var cand = {};
    rs.forEach(function (r) {
      Object.keys(r.dist).forEach(function (z) {
        cand[z] = 1;
      });
    });
    os.forEach(function (a) {
      cand[a] = 1;
    });
    /* a group is already at its own space, so that space counts as reachable for it (the others can join it there) */
    Object.keys(cand).forEach(function (z) {
      var n = +z,
        dd = rs.map(function (r, i) {
          return os[i] === n ? 0 : r.dist[n];
        }),
        ok = dd.every(function (x) {
          return x !== undefined;
        }),
        far = Math.max.apply(null, dd);
      if (!ok || far <= 0) return;
      out.dist[n] = far;
      for (var i = 0; i < rs.length; i++)
        if (os[i] !== n && rs[i].dist[n] > 0 && rs[i].par[n] !== undefined) {
          out.par[n] = rs[i].par[n];
          break;
        }
    });
    return out;
  };
  var mt0 = moveTo;
  moveTo = function (n) {
    var ids = {};
    Object.keys(moveSel).forEach(function (k) {
      if (moveSel[k]) ids[k] = true;
    });
    var os = G ? msOrigins(ids) : [];
    if (os.length < 2) return mt0.apply(this, arguments);
    var go = function (atk) {
      moveSel = {};
      reach = null;
      sel = n;
      MVVIA = null;
      MVBOARD = false;
      var err = "";
      os.forEach(function (a) {
        if (a === n || err) return;
        err = perform({ a: "move", ids: msGroup(ids, a), to: n, atk: atk ? 1 : 0 }) || "";
      });
      if (err) bmsg = err;
      render();
    };
    var ao = allyTarget(acting, n);
    if (ao && arguments[1] === undefined) allyChoice(n, ao, go);
    else go(arguments[1]);
  };
  /* the unit list title says how many more units are picked on other spaces */
  var r0 = render;
  render = function () {
    var r = r0.apply(this, arguments);
    try {
      var t = document.getElementById("upn");
      if (G && t && sel >= 0) {
        var more = 0,
          sp = 0;
        msOrigins(moveSel).forEach(function (a) {
          if (a === sel) return;
          sp++;
          G.units.forEach(function (u) {
            if (moveSel[u.id] && u.at === a && !u.dead) more++;
          });
        });
        if (more) t.textContent += " · +" + more + " selected on " + sp + (sp === 1 ? " other space" : " other spaces");
      }
    } catch (e) {}
    return r;
  };
})();
window.RealmMultiSel = { origins: msOrigins };
