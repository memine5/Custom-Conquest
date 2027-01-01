/* ===== Combat split into Plan and Strike (internally G.cs = "prep" | "strike") ===== */
function csOn() {
  return !!(G && !sbFree() && PH[G.ph] === "Combat" && (G.cs === "prep" || G.cs === "strike"));
}
function rwSeat(o) {
  if (noSeat(o) || !F[o]) return false;
  if (multi()) return !!NET.seats[o];
  return localOK(o);
}
/* a side has a choice to make when it can retreat or call in reinforcements (otherwise it just fights on) */
function rwNeed(b) {
  if (b.done || xDone(b) || b.rs) return [];
  return b.sides.filter(function (o) {
    return rwSeat(o);
  });
}
function roundAuto(b) {
  var r0 = b.round,
    n = 0,
    acc = [],
    gg = [],
    first = null;
  while (!xDone(b) && (b.round === r0 || b.rs) && n++ < 40) {
    /* a hit that a player gets to place (Arcane sight, several eligible targets) waits for their pick instead of being auto-placed */
    if (b.pk) break;
    fightRound(b, !!b.rs && !b.pk ? true : false);
    if (b.pk) break;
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
/* opens the round menu (Retreat / Reinforce / Fight on) once per finished round; true when it is now waiting for a player */
function rwOffer(b) {
  if (b.done || xDone(b) || b.rs || b.rwAt === b.round) return false;
  b.rwAt = b.round;
  var nd = rwNeed(b);
  if (!nd.length) return false;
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
  return true;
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
          return !G.rwin.ok[o];
        })
      )
        break;
      G.rwin = null;
    }
    var b = (G.battles || []).filter(function (x) {
      return !xDone(x) || x.rs;
    })[0];
    if (!b) break;
    if (b.pk) break;
    /* a round that a hit pick just finished: both sides get the round menu before the next round starts */
    if (b.round > 0 && rwOffer(b)) break;
    roundAuto(b);
    if (b.pk) break;
    if (rwOffer(b)) break;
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
      /* one battle at a time: while a battle's round menu is open, no other battle takes retreats or reinforcements */
      if ((it.a === "retreat" || it.a === "join") && +it.at !== G.rwin.at && bAt(+it.at) && !bAt(+it.at).done)
        return "Another battle is being fought. Wait for it to finish.";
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
/* set when a swords icon is clicked: the same popup opens for that battle (Retreat / Reinforce / dice ...) */
var RWOPEN = null;
function rwOpen(at) {
  if (csOn() && G.cs === "strike" && G.rwin && G.rwin.at !== at) return;
  RWOPEN = RWOPEN && RWOPEN.at === at ? null : { at: at };
  rwUI();
}
function rwBtn(txt, cls, fn) {
  var b = mk("button", txt, cls || "");
  b.type = "button";
  b.addEventListener("click", fn);
  return b;
}
/* Retreat… and Reinforce buttons for one side of a battle */
/* why a side cannot retreat or reinforce right now (shown on the greyed-out button) */
function rtWhy(b, o, withRetreat) {
  if (!withRetreat) return "You can retreat after the first combat round.";
  if (!movers(b, o).length) return "None of your units here can retreat: they have a base move of 0.";
  return "There is no safe space next to the battle to retreat to.";
}
function rwSideBtns(row, b, o, withRetreat) {
  var rt = withRetreat && retreatOptions(b, o).length > 0,
    rb = rwBtn("🏳️ Retreat…", "", function () {
      RWOPEN = null;
      try {
        camBattle(b.at);
      } catch (e) {}
      rtStart(b, o);
    });
  rb.dataset.k = "b-ret"; /* its key is shown on it (998-shortcuts) */
  if (!rt) {
    rb.disabled = true;
    rb.title = rtWhy(b, o, withRetreat);
  } else rb.title = "Retreating does not use up moves.";
  row.appendChild(rb);
  rlButton(row, b, o);
  /* a champion fights alone */
  if (crChSeat(o)) return;
  var rf = rwBtn("➕ Reinforce", "", function () {
    RWOPEN = null;
    rfStart(b, o);
  });
  rf.dataset.k = "b-rei";
  if (!Object.keys(reinfOptions(b, o)).length) {
    rf.disabled = true;
    rf.title = "No units are close enough to join this battle.";
  }
  row.appendChild(rf);
}
function rwUI() {
  var bar = document.getElementById("rwbar");
  var w = G && UI && UI.screen === "game" && csOn() && G.rwin ? G.rwin : null,
    b = w ? bAt(w.at) : null,
    ob = null;
  if (!b && RWOPEN && G && UI && UI.screen === "game") {
    ob = bAt(RWOPEN.at);
    if (!ob || ob.done || (PH[G.ph] !== "Combat" && !sbFree())) {
      RWOPEN = null;
      ob = null;
    }
  }
  if ((!w || !b) && !ob) {
    if (bar) bar.hidden = true;
    return;
  }
  if (ABUSY || AQ.length || RTSEL || RSEL || RLB) {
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
  if (ob) {
    rwOpened(bar, ob);
    return;
  }
  var nd0 = w.need || [],
    mine = nd0.filter(function (o) {
      return ctl(o) && !w.ok[o] && !fteOn(o, w.at);
    }),
    wait = nd0.filter(function (o) {
      return !w.ok[o] && !ctl(o);
    }),
    sig =
      w.t +
      "|" +
      mine.join(",") +
      "|" +
      wait.join(",") +
      "|" +
      mine
        .map(function (o) {
          return Object.keys(reinfOptions(b, o)).length + "/" + retreatOptions(b, o).length + "/" + rlText(o, b.at);
        })
        .join(",") +
      "|" +
      fteAll()
        .map(function (x) {
          return x.o;
        })
        .join(",");
  if (!mine.length && !wait.length) {
    bar.hidden = true;
    return;
  }
  if (bar.dataset.sig === sig && !bar.hidden) return;
  bar.dataset.sig = sig;
  bar.innerHTML = "";
  bar.appendChild(mk("b", "⚔️ Battle of " + cells[b.at].name + ": round " + b.round + " is over"));
  if (mine.length) {
    mine.forEach(function (o) {
      var row = mk("div", null, "rwr");
      if (mine.length > 1 || !multi()) row.appendChild(mk("span", F[o].name + ": ", "rwk"));
      var go = rwBtn("⚔️ Fight on", "pri", function () {
        var e = perform({ a: "rwgo", as: o, at: b.at });
        if (e) {
          bmsg = e;
          render();
        }
      });
      row.appendChild(go);
      rwSideBtns(row, b, o, true);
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
  /* phones: plain short labels, so all four answers fit beside each other */
  bar.classList.toggle("rw1", mine.length === 1);
  if (document.body.classList.contains("mob"))
    bar.querySelectorAll("button").forEach(function (x) {
      x.textContent = x.textContent.replace(/^[^A-Za-z]+/, "");
    });
  /* the lock on Fight on, and the lit buttons of my sides that have it locked (in the arena its title has them) */
  Array.prototype.forEach.call(bar.querySelectorAll(".rwr"), function (r, i) {
    fteDress(r.querySelector(".pri"), mine[i], b.at);
  });
  if (!ARN || mine.length)
    fteAll().forEach(function (x) {
      if (x.at === b.at) bar.appendChild(fteLit(x));
    });
  bar.hidden = false;
  try {
    camBattle(b.at);
  } catch (e) {}
}
/* the popup opened from a battle's swords icon: Retreat, Reinforce, dice choice; sandbox free-play adds Roll / Auto-resolve */
function rwOpened(bar, b) {
  bar.dataset.sig = "";
  bar.innerHTML = "";
  var hd = mk("b", "⚔️ Battle of " + cells[b.at].name);
  var x = rwBtn("×", "", function () {
    RWOPEN = null;
    rwUI();
  });
  x.setAttribute("aria-label", "Close");
  hd.style.cssText = "display:flex;justify-content:space-between;align-items:center;gap:12px";
  hd.appendChild(x);
  bar.appendChild(hd);
  var prep = csOn() && G.cs === "prep",
    any = false;
  b.sides.forEach(function (o) {
    if (noSeat(o) || !ctl(o)) return;
    var row = mk("div", null, "rwr");
    if (b.sides.filter(ctl).length > 1 || !multi()) row.appendChild(mk("span", F[o].name + ": ", "rwk"));
    rwSideBtns(row, b, o, !!b.round);
    pres(b)
      .filter(function (u) {
        return u.owner === o && def(u.def) && /\sor\s/i.test(def(u.def).dmg || "");
      })
      .forEach(function (u) {
        row.appendChild(mk("span", icon(u) + " " + def(u.def).name + " dice:", "rww"));
        def(u.def)
          .dmg.split(/\s+or\s+/i)
          .forEach(function (op, i) {
            var bt = rwBtn(op.trim(), "", function () {
              perform({ a: "dice", uid: u.id, i: i });
            });
            bt.setAttribute("aria-pressed", String((u.dm || 0) === i));
            row.appendChild(bt);
          });
      });
    if (row.querySelector("button")) {
      bar.appendChild(row);
      any = true;
    }
  });
  if (!csOn() && !b.pk) {
    var r2 = mk("div", null, "rwr"),
      go = rwBtn(b.round ? "Press the attack (round " + (b.round + 1) + ")" : "Roll round 1", "pri", function () {
        RWOPEN = null;
        perform({ a: "fight", at: b.at });
      });
    if (xc() && b.xr === G.turn) {
      go.disabled = true;
      go.textContent = "Round " + b.round + " fought — the battle continues next turn";
    }
    r2.appendChild(go);
    r2.appendChild(
      rwBtn("Auto-resolve all battles", "", function () {
        RWOPEN = null;
        perform({ a: "auto" });
      }),
    );
    bar.appendChild(r2);
    any = true;
  }
  if (!any) bar.appendChild(mk("span", "Nothing to choose here right now.", "rww"));
  bar.hidden = false;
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
            log("Combat plan: play Event cards, reinforce or retreat, then lock in to start the Strike.");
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
          on.textContent = "Combat · " + (G.cs === "prep" ? "Plan" : "Strike");
          on.classList.toggle("csprep", G.cs === "prep");
          on.classList.toggle("csstrike", G.cs === "strike");
        }
        var phh = document.getElementById("phelp");
        if (phh && csOn())
          phh.textContent =
            G.cs === "prep"
              ? "Plan: play Event cards, bring in reinforcements or retreat. Lock in to start the Strike."
              : "Strike: battles play out round by round. After each round you can retreat or fight on. Lock in when they’re done.";
        var cn = G.csn || 0;
        if (CSNSEEN === null) CSNSEEN = cn;
        else if (cn !== CSNSEEN) {
          CSNSEEN = cn;
          if (G.cs === "strike" && !reduceMo())
            try {
              polBanner("⚔️  Combat phase", "Turn " + G.turn + " \u00b7 Strike");
            } catch (e) {}
        }
      }
    } catch (e) {}
    return r;
  };
})();
