/* ===== Combat split into Prep and Strike ===== */
function csOn() {
  return !!(G && !sbFree() && PH[G.ph] === "Combat" && (G.cs === "prep" || G.cs === "strike"));
}
function rwSeat(o) {
  if (o === 9 || !F[o]) return false;
  if (multi()) return !!NET.seats[o];
  return localOK(o);
}
function rwNeed(b) {
  if (b.done || xDone(b) || b.rs) return [];
  return b.sides.filter(function (o) {
    return rwSeat(o) && retreatOptions(b, o).length > 0;
  });
}
function roundAuto(b) {
  var r0 = b.round,
    n = 0,
    acc = [],
    gg = [],
    first = null;
  while (!xDone(b) && (b.round === r0 || b.rs) && n++ < 40) {
    fightRound(b, true);
    if (b.anim) {
      if (first === null) first = b.anim.n;
      (b.anim.st || []).forEach(function (x) {
        acc.push(x);
      });
      gg = gg.concat(b.anim.g || []);
    }
  }
  if (n > 1 && b.anim) {
    var all = [];
    acc.forEach(function (x) {
      all = all.concat(x.h);
    });
    b.anim = { n: b.anim.n, h: all.slice(0, 60), r: [], g: gg.slice(0, 80), nf: 0, st: acc.slice(-24) };
  }
}
function strikeRun() {
  if (!G || G.cs !== "strike" || PH[G.ph] !== "Combat") return;
  var guard = 0;
  while (guard++ < 60) {
    try {
      amokCheck();
    } catch (e) {}
    if (G.amokQ && G.amokQ.length) break;
    if (G.rwin) {
      var bw = bAt(G.rwin.at);
      if (
        bw &&
        !bw.done &&
        !xDone(bw) &&
        (G.rwin.need || []).some(function (o) {
          return !G.rwin.ok[o] && retreatOptions(bw, o).length;
        })
      )
        break;
      G.rwin = null;
    }
    var b = (G.battles || []).filter(function (x) {
      return !xDone(x) || x.rs;
    })[0];
    if (!b) break;
    roundAuto(b);
    if (!b.done && !xDone(b)) {
      var nd = rwNeed(b);
      if (nd.length) {
        G.rwin = {
          at: b.at,
          need: nd,
          ok: {},
          t: Date.now().toString(36) + Math.random().toString(36).slice(2, 5),
          rd: b.round,
        };
        b.log.push(
          "Round " +
            b.round +
            " is over. " +
            nd
              .map(function (o) {
                return F[o].name;
              })
              .join(" and ") +
            (nd.length > 1 ? " choose" : " chooses") +
            " whether to retreat or fight on.",
        );
        break;
      }
    }
  }
  try {
    render();
    save();
  } catch (e) {}
}
(function () {
  var a0 = applyIntent;
  applyIntent = function (from, it) {
    if (G && it && G.rwin && csOn()) {
      var k = from || +it.as || acting;
      if (it.a === "rwgo") {
        if (+it.at !== G.rwin.at) return "";
        G.rwin.ok[k] = 1;
        return "";
      }
      if (it.a === "retreat" && +it.at === G.rwin.at) {
        var e = a0.apply(this, arguments);
        if (!e && G.rwin) G.rwin.ok[k] = 1;
        return e;
      }
      if (it.a === "ready" || it.a === "next") {
        var bw = bAt(G.rwin.at);
        return (
          "Waiting for " +
          (bw
            ? (G.rwin.need || [])
                .filter(function (o) {
                  return !G.rwin.ok[o];
                })
                .map(function (o) {
                  return F[o].name;
                })
                .join(" and ")
            : "a player") +
          " to retreat or fight on at " +
          cells[G.rwin.at].name +
          "."
        );
      }
    }
    if (G && it && it.a === "rwgo") return "";
    return a0.apply(this, arguments);
  };
})();
function rwUI() {
  var bar = document.getElementById("rwbar");
  var w = G && UI && UI.screen === "game" && csOn() && G.rwin ? G.rwin : null,
    b = w ? bAt(w.at) : null;
  if (!w || !b || ABUSY || AQ.length || RTSEL) {
    if (bar) bar.hidden = true;
    return;
  }
  if (!bar) {
    bar = document.createElement("div");
    bar.id = "rwbar";
    bar.setAttribute("role", "status");
    document.body.appendChild(bar);
  }
  try {
    var mr = (document.getElementById("map") || document.body).getBoundingClientRect();
    bar.style.left = (mr.left + mr.width / 2).toFixed(0) + "px";
    bar.style.top = (Math.max(0, mr.top) + 10).toFixed(0) + "px";
    bar.style.maxWidth = Math.max(240, mr.width - 24).toFixed(0) + "px";
  } catch (e) {}
  var nd0 = w.need || [],
    mine = nd0.filter(function (o) {
      return ctl(o) && !w.ok[o];
    }),
    wait = nd0.filter(function (o) {
      return !w.ok[o] && !ctl(o);
    }),
    sig = w.t + "|" + mine.join(",") + "|" + wait.join(",");
  if (bar.dataset.sig === sig && !bar.hidden) return;
  bar.dataset.sig = sig;
  bar.innerHTML = "";
  bar.appendChild(mk("b", "⚔️ Battle of " + cells[b.at].name + ": round " + b.round + " is over"));
  if (mine.length) {
    mine.forEach(function (o) {
      var row = mk("div", null, "rwr");
      if (mine.length > 1 || !multi()) row.appendChild(mk("span", F[o].name + ": ", "rwk"));
      var r1 = mk("button", "🏳️ Retreat…");
      r1.type = "button";
      r1.addEventListener("click", function () {
        try {
          camBattle(b.at);
        } catch (e) {}
        rtStart(b, o);
      });
      var r2 = mk("button", "⚔️ Fight on", "pri");
      r2.type = "button";
      r2.addEventListener("click", function () {
        var e = perform({ a: "rwgo", as: o, at: b.at });
        if (e) {
          bmsg = e;
          render();
        }
      });
      row.appendChild(r2);
      row.appendChild(r1);
      bar.appendChild(row);
    });
  }
  if (wait.length)
    bar.appendChild(
      mk(
        "span",
        (mine.length ? " " : "") +
          "Waiting for " +
          wait
            .map(function (o) {
              return F[o].name;
            })
            .join(" and ") +
          " to retreat or fight on…",
        "rww",
      ),
    );
  bar.hidden = false;
  try {
    camBattle(b.at);
  } catch (e) {}
}
(function () {
  var r0 = render;
  render = function () {
    var r = r0.apply(this, arguments);
    try {
      rwUI();
    } catch (e) {}
    return r;
  };
})();
setInterval(function () {
  try {
    if (G && G.rwin) rwUI();
  } catch (e) {}
}, 400);
(function () {
  var np0 = nextPhase;
  nextPhase = function () {
    if (
      G &&
      !sbFree() &&
      PH[G.ph] === "Combat" &&
      G.cs === "prep" &&
      (G.battles || []).some(function (b) {
        return !xDone(b) || b.rs;
      })
    ) {
      G.cs = "strike";
      G.ready = {};
      G.csn = (G.csn || 0) + 1;
      log("⚔️ Strike! Every battle now plays out, one by one.");
      strikeRun();
      return;
    }
    var r = np0.apply(this, arguments);
    if (G) {
      if (PH[G.ph] === "Combat" && !sbFree()) {
        if ((G.cs !== "prep" && G.cs !== "strike") || G.csT !== G.turn) {
          G.cs = "prep";
          G.csT = G.turn;
          if ((G.battles || []).length)
            log("Combat prep: play cards, reinforce or retreat, then lock in to start the Strike.");
        }
      } else {
        G.cs = null;
      }
    }
    return r;
  };
})();
(function () {
  var c0 = commit;
  commit = function () {
    try {
      if (G && G.cs === "strike" && PH[G.ph] === "Combat" && !sbFree()) strikeRun();
    } catch (e) {}
    return c0.apply(this, arguments);
  };
})();
(function () {
  var pi0 = phaseIdle;
  phaseIdle = function () {
    if (G && !sbFree() && PH[G.ph] === "Combat" && G.cs === "strike") return false;
    return pi0.apply(this, arguments);
  };
})();
(function () {
  var a0 = applyIntent;
  applyIntent = function (from, it) {
    if (it && csOn() && (it.a === "fight" || it.a === "auto"))
      return G.cs === "prep"
        ? "Battles are fought in the Strike step. Lock in when you’re ready."
        : "The battles are already playing out.";
    return a0.apply(this, arguments);
  };
})();
(function () {
  var nl0 = nextLabel;
  nextLabel = function () {
    var r = nl0.apply(this, arguments);
    try {
      if (csOn() && G.cs === "prep") {
        var b = document.getElementById("nextph");
        if (b) b.textContent = b.textContent.replace(/Conquest/, "Strike");
      }
    } catch (e) {}
    return r;
  };
})();
var CSNSEEN = null;
(function () {
  var r0 = render;
  render = function () {
    var r = r0.apply(this, arguments);
    try {
      if (G && UI && UI.screen === "game") {
        var on = document.querySelector("#phases .ph.on");
        if (on && csOn()) {
          on.textContent = "Combat · " + (G.cs === "prep" ? "Prep" : "Strike");
          on.classList.toggle("csprep", G.cs === "prep");
          on.classList.toggle("csstrike", G.cs === "strike");
        }
        var phh = document.getElementById("phelp");
        if (phh && csOn())
          phh.textContent =
            G.cs === "prep"
              ? "Prep: play cards, bring in reinforcements or retreat. Lock in to start the Strike."
              : "Strike: battles play out round by round. After each round you can retreat or fight on. Lock in when they’re done.";
        var cn = G.csn || 0;
        if (CSNSEEN === null) CSNSEEN = cn;
        else if (cn !== CSNSEEN) {
          CSNSEEN = cn;
          if (G.cs === "strike" && !reduceMo())
            try {
              polBanner("⚔️  Strike", "Turn " + G.turn);
            } catch (e) {}
        }
      }
    } catch (e) {}
    return r;
  };
})();
