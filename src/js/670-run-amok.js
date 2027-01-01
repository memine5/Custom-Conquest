/* ===== Run amok: chosen destination, battle starts at once ===== */
function amokOpts(u) {
  var fly = kw(u, "flying"),
    sea = isSeaU(u);
  return cells[u.at].nb.filter(function (w) {
    var z = cells[w];
    if (!z) return false;
    if (z.dungeon) return false;
    if (!fly && sea !== z.sea) return false;
    return G.units.some(function (x) {
      return (
        x.at === w &&
        !x.dead &&
        !x.cd &&
        foe(x.owner, u.owner) &&
        !(typeof truced === "function" && truced(u.owner, x.owner))
      );
    });
  });
}
function amokGo(ids, w) {
  var us = G.units.filter(function (u) {
    return ids.indexOf(u.id) >= 0 && !u.dead;
  });
  if (!us.length) return;
  var from = us[0].at,
    o = us[0].owner,
    so = cells[w].owner;
  G.mvseq = (G.mvseq || 0) + 1;
  var mv = { s: G.mvseq, r: [from, w], tp: 0 };
  us.forEach(function (u) {
    u.amok = false;
    u.amkd = G.turn;
    u.mv = mv;
    carriedBy(u.id).forEach(function (c) {
      c.mv = mv;
      c.at = w;
      c.moved = true;
    });
    u.on = 0;
    u.at = w;
    u.moved = true;
    u.left = 0;
  });
  abNote("amok", { at: w, from: from, o: o, d: us[0].def });
  var nm = us.length > 1 ? us.length + " " + def(us[0].def).name + "s" : def(us[0].def).name;
  log(F[o].name + "’s " + nm + " run" + (us.length > 1 ? "" : "s") + " amok into " + cells[w].name + "!");
  G.battles = G.battles || [];
  var b = G.battles.filter(function (x) {
    return x.at === w && !x.done;
  })[0];
  if (!b) {
    b = {
      at: w,
      sides: [],
      att: {},
      round: 0,
      done: false,
      retreating: 0,
      reinf: 0,
      log: [],
      remote: {},
      assist: {},
      ct: G.turn,
    };
    G.battles.push(b);
  }
  b.att[o] = 1;
  b.sides = sidesOf(b);
  b.log.push(F[o].name + "’s " + nm + " crash" + (us.length > 1 ? "" : "es") + " in, running amok!");
  G.units.forEach(function (u) {
    if (u.def === "guardian" && u.at === w) u.rev = true;
  });
}
function amokCheck() {
  if (!G || !G.units) return;
  if (PH[G.ph] !== "Combat" || sbFree()) return;
  /* Run Amok moves happen after every battle of the phase is finished */
  if (
    (G.battles || []).some(function (x) {
      return !xDone(x) || x.rs;
    })
  )
    return;
  var grp = {};
  G.units.forEach(function (u) {
    if (!u.amok || u.dead) return;
    var bb = battleAt(u.at);
    if (bb && !bb.done) return;
    if (u.amkd === G.turn) {
      u.amok = false;
      return;
    }
    var key = u.owner + "|" + u.at;
    (grp[key] = grp[key] || []).push(u);
  });
  G.amokQ = (G.amokQ || []).filter(function (q) {
    return G.units.some(function (u) {
      return q.ids.indexOf(u.id) >= 0 && !u.dead && u.at === q.at;
    });
  });
  Object.keys(grp).forEach(function (key) {
    var us = grp[key];
    if (
      G.amokQ.some(function (q) {
        return q.at === us[0].at && q.o === us[0].owner;
      })
    )
      return;
    var opts = amokOpts(us[0]);
    if (!opts.length) {
      us.forEach(function (u) {
        u.amok = false;
        u.amkd = G.turn;
      });
      log(
        F[us[0].owner].name +
          "’s " +
          def(us[0].def).name +
          " looks for another fight, but no enemies are next to " +
          cells[us[0].at].name +
          ".",
      );
      return;
    }
    var ids = us.map(function (u) {
      return u.id;
    });
    us.forEach(function (u) {
      u.amok = false;
    });
    /* bosses, Delirious units and kingdoms that are out: nobody can answer for them, so they charge at once */
    if (noSeat(us[0].owner) || isOff(us[0].owner)) return amokGo(ids, opts[Math.floor(Math.random() * opts.length)]);
    G.amokQ.push({ o: us[0].owner, at: us[0].at, ids: ids, opts: opts, d: us[0].def });
  });
}
function amokMine() {
  if (!G || !G.amokQ || !G.amokQ.length) return null;
  return (
    G.amokQ.filter(function (q) {
      return ctl(q.o);
    })[0] || null
  );
}
(function () {
  var c0 = commit;
  commit = function () {
    try {
      amokCheck();
    } catch (e) {}
    return c0.apply(this, arguments);
  };
})();
(function () {
  var a0 = applyIntent;
  applyIntent = function (from, it) {
    if (G && it && it.a === "amok") {
      var k = from || +it.as || acting;
      var q = (G.amokQ || []).filter(function (x) {
        return x.o === k && x.at === +it.at;
      })[0];
      if (!q) return "Nothing of yours is running amok.";
      if (it.skip) {
        /* the player chooses to stay put: nobody runs amok this time */
        G.amokQ = G.amokQ.filter(function (x) {
          return x !== q;
        });
        G.units.forEach(function (u) {
          if (q.ids.indexOf(u.id) >= 0) {
            u.amok = false;
            u.amkd = G.turn;
          }
        });
        log(F[k].name + "\u2019s " + (def(q.d) ? def(q.d).name : "unit") + (q.ids.length > 1 ? "s hold" : " holds") + " back instead of running amok.");
        return "";
      }
      if (q.opts.indexOf(+it.to) < 0) return "Pick one of the glowing spaces next to " + cells[q.at].name + ".";
      G.amokQ = G.amokQ.filter(function (x) {
        return x !== q;
      });
      amokGo(q.ids, +it.to);
      return "";
    }
    if (G && it && (it.a === "next" || it.a === "ready") && G.amokQ && G.amokQ.length) {
      var q0 = G.amokQ[0];
      return (
        "Waiting for " +
        F[q0.o].name +
        " to choose where their " +
        (def(q0.d) ? def(q0.d).name : "unit") +
        " runs amok."
      );
    }
    return a0.apply(this, arguments);
  };
})();
function amokPick(n) {
  var q = amokMine();
  if (!q || q.opts.indexOf(n) < 0) return false;
  var e = perform({ a: "amok", as: q.o, at: q.at, to: n });
  if (e) {
    bmsg = e;
    render();
  }
  return true;
}
(function () {
  var s0 = select;
  select = function (n) {
    if (amokMine()) {
      if (amokPick(n)) return;
    }
    return s0.apply(this, arguments);
  };
})();
(function () {
  var t0 = tokClick;
  tokClick = function (at) {
    if (amokMine() && amokPick(at)) return;
    return t0.apply(this, arguments);
  };
})();
function amokUI() {
  var bar = document.getElementById("amokbar");
  var q = G && UI && UI.screen === "game" && G.amokQ && G.amokQ.length ? amokMine() || G.amokQ[0] : null;
  cells.forEach(function (c) {
    if (c.g && c.g.classList) c.g.classList.remove("amokok");
  });
  if (!q) {
    if (bar) bar.hidden = true;
    return;
  }
  if (!bar) {
    bar = document.createElement("div");
    bar.id = "amokbar";
    bar.setAttribute("role", "status");
    document.body.appendChild(bar);
  }
  var mine = ctl(q.o),
    d = def(q.d),
    nm = (d ? d.name : "unit") + (q.ids.length > 1 ? "s" : "");
  bar.innerHTML = "";
  bar.style.borderColor = (PAL[FC[q.o]] || PAL[0]).c;
  if (mine) {
    bar.appendChild(mk("b", "💢 Your " + nm + " " + (q.ids.length > 1 ? "run" : "runs") + " amok!"));
    bar.appendChild(mk("span", " Click a glowing space to charge into. The battle starts right away."));
    var row = mk("div", null, "amr");
    q.opts.forEach(function (w) {
      var bt = mk("button", cells[w].name);
      bt.type = "button";
      bt.addEventListener("click", function () {
        amokPick(w);
      });
      bt.addEventListener("mouseenter", function () {
        try {
          polPing(w);
        } catch (e) {}
      });
      row.appendChild(bt);
    });
    var st = mk("button", "Stay put");
    st.type = "button";
    st.title = "Don't run amok: the " + nm + " stay where they are.";
    st.addEventListener("click", function () {
      var e = perform({ a: "amok", as: q.o, at: q.at, skip: 1 });
      if (e) {
        bmsg = e;
        render();
      }
    });
    row.appendChild(st);
    bar.appendChild(row);
    q.opts.forEach(function (w) {
      var c = cells[w];
      if (c && c.g && c.g.classList) c.g.classList.add("amokok");
    });
  } else
    bar.appendChild(
      mk(
        "span",
        "Waiting for " +
          F[q.o].name +
          " to choose where their " +
          nm +
          " " +
          (q.ids.length > 1 ? "run" : "runs") +
          " amok…",
      ),
    );
  bar.hidden = false;
}
(function () {
  var r0 = render;
  render = function () {
    var r = r0.apply(this, arguments);
    try {
      amokUI();
    } catch (e) {}
    return r;
  };
})();
