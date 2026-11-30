/* ===== Win conditions ===== */
var WSET = [
  {
    k: "w_cap",
    t: "Capital capture",
    d: "Win by holding every capital on the map: yours and all your enemies’.",
    def: true,
  },
  {
    k: "w_dom",
    t: "Domination",
    d: "Win by controlling this share of the map’s land spaces at the end of a Conquest phase. The goal is never lower than your starting share plus 10% (e.g. 60% in a 2-player game), and you must hold more land than anyone else.",
    def: false,
    n: "w_dom_n",
    nl: "% of land spaces",
    v: 60,
    min: 30,
    max: 100,
  },
  {
    k: "w_koth",
    t: "King of the hill",
    d: "A flag marks the most central land space. Hold it for this many turns in total (they do not need to be in a row) to win.",
    def: false,
    n: "w_koth_n",
    nl: "turns held",
    v: 5,
    min: 1,
    max: 20,
  },
  {
    k: "w_turn",
    t: "Turn limit",
    d: "When this turn ends, the player with the most spaces wins. Gold breaks ties.",
    def: false,
    n: "w_turn_n",
    nl: "turns",
    v: 12,
    min: 3,
    max: 50,
  },
];
function renderWSet() {
  var L = NET.lobby,
    box = $g("l-win");
  if (!L || !box) return;
  L.set = L.set || { elites: true };
  if (!box.children.length)
    WSET.forEach(function (o) {
      var lb = document.createElement("label"),
        cb = document.createElement("input");
      cb.type = "checkbox";
      cb.id = "ls-" + o.k;
      var tx = document.createElement("span");
      tx.appendChild(document.createTextNode(o.t));
      var sm = document.createElement("small");
      sm.textContent = o.d;
      tx.appendChild(sm);
      if (o.n) {
        var ni = document.createElement("input");
        ni.type = "number";
        ni.id = "ls-" + o.n;
        ni.min = o.min;
        ni.max = o.max;
        ni.style.cssText = "width:70px;margin-top:4px";
        var nl = document.createElement("small");
        nl.textContent = " " + o.nl;
        var wr = document.createElement("div");
        wr.appendChild(ni);
        wr.appendChild(nl);
        tx.appendChild(wr);
        ni.addEventListener("change", function () {
          if (NET.role === "guest" || !NET.lobby) return;
          var v = Math.max(o.min, Math.min(o.max, Math.floor(+ni.value || o.v)));
          NET.lobby.set[o.n] = v;
          render();
          broadcast();
        });
      }
      lb.appendChild(cb);
      lb.appendChild(tx);
      box.appendChild(lb);
      cb.addEventListener("change", function () {
        if (NET.role === "guest" || !NET.lobby) return;
        NET.lobby.set[o.k] = cb.checked;
        render();
        broadcast();
      });
    });
  var on = 0;
  WSET.forEach(function (o) {
    var cb = $g("ls-" + o.k);
    cb.checked = L.set[o.k] !== undefined ? !!L.set[o.k] : !!o.def;
    cb.disabled = NET.role === "guest";
    if (cb.checked) on++;
    if (o.n) {
      var ni = $g("ls-" + o.n);
      ni.value = L.set[o.n] !== undefined ? L.set[o.n] : o.v;
      ni.disabled = NET.role === "guest";
    }
  });
  var wn = $g("ws-n");
  if (wn) wn.textContent = on ? on + " active" : "None (play until you stop)";
}
function winInit(set) {
  var m = {},
    st = set || {};
  WSET.forEach(function (o) {
    if (st[o.k] === undefined ? !o.def : !st[o.k]) return;
    m[o.k.slice(2)] = o.n ? (st[o.n] !== undefined ? st[o.n] : o.v) : 1;
  });
  if (!Object.keys(m).length) return null;
  var hill = -1,
    reg = -1;
  if (m.koth) {
    var land = cells
      .map(function (c, n) {
        return n;
      })
      .filter(function (n) {
        return !cells[n].sea && !cells[n].dungeon && !cells[n].cap;
      });
    var cx = 0,
      cy = 0;
    cells.forEach(function (c) {
      cx += c.p[0];
      cy += c.p[1];
    });
    cx /= cells.length;
    cy /= cells.length;
    var free = land.filter(function (n) {
        return !cells[n].owner;
      }),
      pool = free.length ? free : land;
    var caps = cells
        .map(function (c, n) {
          return c.cap ? n : -1;
        })
        .filter(function (n) {
          return n >= 0;
        }),
      DS = caps.map(function (c0) {
        var d = cells.map(function () {
            return 1e9;
          }),
          q = [c0];
        d[c0] = 0;
        for (var qi = 0; qi < q.length; qi++) {
          var x = q[qi];
          cells[x].nb.forEach(function (y) {
            if (d[y] > d[x] + 1) {
              d[y] = d[x] + 1;
              q.push(y);
            }
          });
        }
        return d;
      });
    var best = 1e18;
    pool.forEach(function (n) {
      var ds = DS.map(function (d) {
        return d[n];
      });
      if (
        ds.some(function (v) {
          return v >= 1e9;
        })
      )
        return;
      var spread = Math.max.apply(null, ds) - Math.min.apply(null, ds),
        sum = ds.reduce(function (a, b) {
          return a + b;
        }, 0),
        geo = Math.pow(cells[n].p[0] - cx, 2) + Math.pow(cells[n].p[1] - cy, 2),
        sc = spread * 1e9 + sum * 1e6 + geo;
      if (sc < best) {
        best = sc;
        hill = n;
      }
    });
    if (hill < 0)
      pool.forEach(function (n) {
        var d = Math.pow(cells[n].p[0] - cx, 2) + Math.pow(cells[n].p[1] - cy, 2);
        if (d < best) {
          best = d;
          hill = n;
        }
      });
    if (hill >= 0) cells[hill].owner = 0;
  }
  return { m: m, hill: hill, reg: reg, hold: { t: [0, 0, 0, 0, 0] }, over: null };
}
function domGoal() {
  var m = G && G.win && G.win.m;
  if (!m || !m.dom) return 0;
  return Math.max(m.dom, Math.min(95, Math.floor(100 / Math.max(1, actSeats().length)) + 10));
}
function landCount(k) {
  var t = 0,
    o = 0;
  cells.forEach(function (c) {
    if (c.sea || c.dungeon) return;
    t++;
    if (ownC(c, k)) o++;
  });
  return { t: t, o: o };
}
function winEnd(w, why) {
  G.win.over = { w: w, why: why };
  log("★ Game over: " + (w ? F[w].name + " wins — " : "") + why);
}
function winCheck(stage) {
  var W = G && G.win;
  if (!W || W.over) return;
  var m = W.m,
    ks = actSeats();
  if (stage === "conquest") {
    if (m.cap) {
      var caps = cells.filter(function (c) {
          return c.cap;
        }),
        o = caps.length ? caps[0].owner : 0;
      if (
        o &&
        caps.every(function (c) {
          return c.owner === o;
        })
      )
        return winEnd(o, "holds every capital.");
    }
    if (m.dom) {
      var ls = {};
      ks.forEach(function (k) {
        ls[k] = landCount(k);
      });
      var goal = domGoal(),
        dw = ks
          .filter(function (k) {
            return ls[k].o * 100 >= goal * ls[k].t;
          })
          .sort(function (a, b) {
            return ls[b].o - ls[a].o;
          })[0];
      if (
        dw &&
        !ks.some(function (q) {
          return q !== dw && ls[q].o >= ls[dw].o;
        })
      )
        return winEnd(
          dw,
          "controls " +
            Math.floor((ls[dw].o * 100) / ls[dw].t) +
            "% of the land (" +
            ls[dw].o +
            " of " +
            ls[dw].t +
            " spaces).",
        );
    }
    if (m.koth && W.hill >= 0 && W.hold && W.hold.t) {
      var ho = cells[W.hill].owner;
      if (ho) {
        W.hold.t[ho]++;
        if (W.hold.t[ho] >= m.koth)
          return winEnd(ho, "held the hill for " + m.koth + " turn" + (m.koth === 1 ? "" : "s") + " in total.");
      }
    }
  }
  if (stage === "end" && m.turn && G.turn >= m.turn) {
    var sc = ks
      .map(function (k) {
        return {
          k: k,
          n: cells.filter(function (c) {
            return ownC(c, k) && !c.sea;
          }).length,
          g: G.gold[k],
        };
      })
      .sort(function (a, b) {
        return b.n - a.n || b.g - a.g;
      });
    winEnd(sc[0].k, "most spaces after turn " + m.turn + " (" + sc[0].n + " spaces, " + sc[0].g + "g).");
  }
}
function syncOnlineTab() {
  var t = document.getElementById("tab-online");
  if (!t) return;
  var on = NET.role === "host" || NET.role === "guest";
  t.hidden = !on;
  if (!on && curTab === "online") showTab("zone");
}
function renderWin() {
  syncOnlineTab();
  var hud = document.getElementById("hud");
  if (!hud || !G) return;
  var bar = document.getElementById("winbar");
  if (!bar) {
    bar = document.createElement("div");
    bar.id = "winbar";
    bar.style.cssText =
      "font-size:12px;padding:4px 10px;border:1px solid var(--line);background:var(--panel);margin:4px 8px";
    (document.getElementById("winslot") || hud.parentNode).appendChild(bar);
  }
  var W = G.win;
  if (!W) {
    bar.hidden = true;
    return;
  }
  bar.hidden = false;
  if (W.over) {
    bar.textContent = "★ Game over: " + (W.over.w ? F[W.over.w].name + " wins — " : "") + W.over.why;
    bar.style.color = "#ffd877";
    bar.style.fontWeight = "700";
    return;
  }
  bar.style.color = "";
  bar.style.fontWeight = "";
  var m = W.m,
    k = acting,
    p = [];
  if (m.cap) {
    var n = cells.filter(function (c) {
        return c.cap && ownC(c, k);
      }).length,
      t = cells.filter(function (c) {
        return c.cap;
      }).length;
    p.push("Capitals: " + n + "/" + t);
  }
  if (m.dom) {
    var lc = landCount(k);
    p.push("Domination: " + Math.floor((lc.o * 100) / lc.t) + "% (goal " + domGoal() + "%)");
  }
  if (m.koth && W.hold && W.hold.t) {
    var ht = W.hold.t,
      ld = [1, 2, 3, 4].sort(function (a, b) {
        return ht[b] - ht[a];
      })[0],
      hh = W.hill >= 0 ? cells[W.hill].owner : 0;
    p.push(
      "Hill: you " +
        ht[k] +
        "/" +
        m.koth +
        (ht[ld] > ht[k] ? " (leader " + F[ld].name + " " + ht[ld] + ")" : "") +
        (hh ? ", held by " + F[hh].name : ", unclaimed"),
    );
  }
  if (m.turn) p.push("Turn " + Math.min(G.turn, m.turn) + "/" + m.turn);
  bar.textContent = "Win: " + p.join(" · ");
}

function isOff(k) {
  return !!(G && G.off && G.off[k]);
}
function actSeats() {
  return [1, 2, 3, 4].filter(function (k) {
    return !isOff(k);
  });
}
