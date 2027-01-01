/* ===== Cargo box =====
   Units aboard a ship are drawn in a small box next to their ship token instead of as loose tokens.
   When only some of your ships in a space are selected to move, a panel lets you tick which passengers
   sail with them; the rest stay on the ships that stay. Re-seating is an intent ("reseat") done just before the move. */
function cargoBoxed(u) {
  if (!u.on || u.dead || u.cd || !G) return false;
  var t = unitById(u.on);
  if (!t || t.dead || t.at !== u.at) return false;
  if (BLAY[u.at] || liveBat(u.at)) return false;
  return true;
}
/* all passengers (visible to the viewer) grouped by space + owner */
function cargoGroups() {
  var by = {};
  G.units.forEach(function (u) {
    if (!cargoBoxed(u) || hidU(u)) return;
    var k = u.at + "|" + u.owner,
      g = (by[k] = by[k] || { at: u.at, o: u.owner, defs: {}, ord: [] });
    if (!g.defs[u.def]) {
      g.defs[u.def] = { d: u.def, n: 0, sel: 0 };
      g.ord.push(u.def);
    }
    g.defs[u.def].n++;
    if (moveSel[u.id]) g.defs[u.def].sel++;
  });
  return by;
}
function cargoIcon(parent, at, o, d, x, y, n, sel) {
  var g = el(
    "g",
    {
      class: "cargoic",
      "data-tok": at + "|" + o + "|" + d,
      "data-x": x,
      "data-y": y,
      style: tokPiv(x, y) + "cursor:pointer;pointer-events:auto",
    },
    parent,
  );
  el(
    "circle",
    {
      cx: x,
      cy: y,
      r: 7,
      fill: F[o].c,
      "fill-opacity": 0.92,
      stroke: sel ? "#7fd1ff" : "#000",
      "stroke-width": sel ? 2.4 : 1,
    },
    g,
  );
  var t = el(
    "text",
    {
      x: x,
      y: y + 3.2,
      "text-anchor": "middle",
      style: "font-size:9px;font-family:'Segoe UI Emoji','Apple Color Emoji','Noto Color Emoji',sans-serif",
    },
    g,
  );
  t.textContent = icon({ def: d, owner: o });
  if (n > 1) {
    var l = el("text", { class: "lbl", x: x + 6, y: y - 4, style: "font-size:8.5px;font-weight:700" }, g);
    l.textContent = n + "×";
  }
  g.addEventListener("click", function (ev) {
    ev.stopPropagation();
    TOKMOD = { shift: ev.shiftKey, right: false, ctrl: ev.ctrlKey || ev.metaKey };
    tokClick(at, o, d);
    TOKMOD = null;
  });
  g.addEventListener("contextmenu", function (ev) {
    ev.preventDefault();
    ev.stopPropagation();
    TOKMOD = { shift: ev.shiftKey, right: true };
    tokClick(at, o, d);
    TOKMOD = null;
  });
  if (o === acting && moveOn()) {
    g.style.touchAction = "none";
    g.style.cursor = "grab";
    g.addEventListener("pointerdown", function (ev) {
      tokDown(ev, at, o, d);
    });
  }
  return g;
}
function drawCargo() {
  if (!tokG || !G) return;
  var by = cargoGroups();
  Object.keys(by).forEach(function (k) {
    var g = by[k],
      c = cells[g.at];
    if (!c) return;
    /* next to the ship token(s) of that owner, else beside the space centre */
    var tk = null,
      cand = G.units.filter(function (u) {
        return u.at === g.at && u.owner === g.o && !u.dead && !u.on && kw(u, "transportation");
      });
    for (var i = 0; i < cand.length && !tk; i++) tk = tokAt(g.at, g.o, cand[i].def);
    var x0 = tk && tk.getAttribute("data-x") !== null ? +tk.getAttribute("data-x") : c.p[0],
      y0 = tk && tk.getAttribute("data-y") !== null ? +tk.getAttribute("data-y") : c.p[1] + 14,
      perRow = Math.min(4, g.ord.length),
      rows = Math.ceil(g.ord.length / perRow),
      w = perRow * 17 + 14,
      h = rows * 17 + 6,
      /* a figure is wider than a round token */
      off = tk && tk.__fig ? 66 * tk.__fig.z + 2 : 17,
      bx = x0 + off,
      by0 = y0 - h / 2;
    if (bx + w > W - 8) bx = x0 - off - w;
    var bg = el("g", { class: "cargobox", "pointer-events": "none" }, tokG);
    el(
      "rect",
      {
        x: bx,
        y: by0,
        width: w,
        height: h,
        rx: 6,
        fill: "rgba(12,9,5,.82)",
        stroke: F[g.o].c,
        "stroke-width": 1.4,
        "stroke-dasharray": "3 2",
      },
      bg,
    );
    var bt = el("text", { x: bx + 3, y: by0 + 8, style: "font-size:7px;opacity:.85" }, bg);
    bt.textContent = "⛵";
    g.ord.forEach(function (d, j) {
      var r = Math.floor(j / perRow),
        cc = j % perRow,
        e = g.defs[d];
      cargoIcon(tokG, g.at, g.o, d, bx + 15 + cc * 17, by0 + 11 + r * 17, e.n, e.sel > 0);
    });
  });
}
(function () {
  var d0 = drawTokens;
  drawTokens = function () {
    var r = d0.apply(this, arguments);
    try {
      drawCargo();
    } catch (e) {}
    return r;
  };
})();

/* ---------- splitting ships: who sails along ---------- */
var CARGOSEL = { sig: "", want: {} };
function shipCap(t) {
  return freeCap(t) + carriedBy(t.id).length;
}
/* the situation when only some of the ships in a space are selected: { sel, rest, pas } or null */
function cargoSplit() {
  if (!G || !moveOn()) return null;
  var ships = G.units.filter(function (u) {
    return moveSel[u.id] && u.owner === acting && !u.dead && !u.on && kw(u, "transportation") && canStep(u);
  });
  if (!ships.length) return null;
  var at = ships[0].at;
  if (
    ships.some(function (u) {
      return u.at !== at;
    })
  )
    return null;
  var all = G.units.filter(function (u) {
    return u.at === at && u.owner === acting && !u.dead && !u.cd && !u.on && kw(u, "transportation");
  });
  if (all.length <= ships.length) return null;
  var rest = all.filter(function (u) {
      return !moveSel[u.id];
    }),
    pas = G.units.filter(function (u) {
      return u.on && !u.dead && all.some(function (t) {
        return t.id === u.on;
      });
    });
  if (!pas.length) return null;
  return { at: at, sel: ships, rest: rest, pas: pas };
}
/* new seating for the ticks: [[unitId, shipId]...] of passengers that must change ship, or an error text */
function cargoPlanFor(sp, want) {
  var moves = [],
    used = {};
  function seat(side, wantSide) {
    var cap = {},
      cnt = {};
    side.forEach(function (t) {
      cap[t.id] = shipCap(t);
      cnt[t.id] = 0;
    });
    var todo = [];
    sp.pas.forEach(function (u) {
      if (!!want[u.id] !== wantSide) return;
      if (cnt[u.on] !== undefined && cnt[u.on] < cap[u.on]) cnt[u.on]++;
      else todo.push(u);
    });
    for (var i = 0; i < todo.length; i++) {
      var t = side.filter(function (x) {
        return cnt[x.id] < cap[x.id];
      })[0];
      if (!t) return false;
      cnt[t.id]++;
      moves.push([todo[i].id, t.id]);
    }
    return true;
  }
  if (!seat(sp.sel, true)) return "The selected ships don’t have room for that many passengers.";
  if (!seat(sp.rest, false)) return "The other ships don’t have room for the passengers who stay.";
  return moves;
}
function cargoWantDefault(sp) {
  var w = {},
    selIds = {};
  sp.sel.forEach(function (t) {
    selIds[t.id] = 1;
  });
  sp.pas.forEach(function (u) {
    w[u.id] = !!selIds[u.on];
  });
  return w;
}
function cargoPanel() {
  var mw = document.querySelector(".mapwrap"),
    P = document.getElementById("cargopick"),
    sp = UI && UI.screen === "game" ? cargoSplit() : null;
  if (!sp || !mw) {
    CARGOHOLD = null;
    if (P) P.hidden = true;
    return;
  }
  var sig =
    sp.at +
    "|" +
    sp.sel
      .map(function (t) {
        return t.id;
      })
      .join(",") +
    "|" +
    sp.pas
      .map(function (u) {
        return u.id + ":" + u.on;
      })
      .join(",");
  if (CARGOSEL.sig !== sig) {
    CARGOSEL = { sig: sig, want: cargoWantDefault(sp) };
    CARGOHOLD = null;
  }
  if (!P) {
    P = document.createElement("div");
    P.id = "cargopick";
    P.setAttribute("role", "group");
    P.setAttribute("aria-label", "Who sails with the selected ships");
    mw.appendChild(P);
  }
  P.innerHTML = "";
  P.appendChild(mk("b", "⛵ Who sails with the selected ships?"));
  var list = mk("div", null, "cplist");
  sp.pas.forEach(function (u) {
    var lb = mk("label", null, "cpi"),
      cb = document.createElement("input");
    cb.type = "checkbox";
    cb.checked = !!CARGOSEL.want[u.id];
    cb.addEventListener("change", function () {
      CARGOSEL.want[u.id] = cb.checked;
      cargoPanel();
    });
    lb.appendChild(cb);
    lb.appendChild(document.createTextNode(" " + icon(u) + " " + (def(u.def) ? def(u.def).name : u.def)));
    list.appendChild(lb);
  });
  P.appendChild(list);
  var pl = cargoPlanFor(sp, CARGOSEL.want),
    ticked = sp.pas.filter(function (u) {
      return CARGOSEL.want[u.id];
    }).length;
  if (CARGOHOLD && sp.sel.length && (cells[CARGOHOLD.to] || {}).name) {
    P.appendChild(mk("p", "Moving to " + cells[CARGOHOLD.to].name + ".", "hint"));
  }
  P.appendChild(
    mk(
      "p",
      typeof pl === "string"
        ? pl
        : ticked + " of " + sp.pas.length + " sail along; " + (sp.pas.length - ticked) + " stay with the other ships.",
      "hint",
    ),
  );
  if (CARGOHOLD) {
    var row = mk("div", null, "cprow"),
      go = mk("button", "Move here", "pri");
    go.type = "button";
    go.disabled = typeof pl === "string";
    go.addEventListener("click", function () {
      cargoGo(CARGOHOLD);
    });
    var cn = mk("button", "Cancel");
    cn.type = "button";
    cn.addEventListener("click", function () {
      CARGOHOLD = null;
      cargoPanel();
    });
    row.appendChild(go);
    row.appendChild(cn);
    P.appendChild(row);
  }
  P.hidden = false;
}
/* a split move waits for your choice: the drop / click is remembered (CARGOHOLD) and the tick-box panel gets
   "Move here" and "Cancel"; nothing moves until you press Move here */
var CARGOHOLD = null,
  mt0 = moveTo;
function cargoGo(h) {
  var sp = cargoSplit();
  if (sp) {
    var pl = cargoPlanFor(sp, CARGOSEL.want);
    if (typeof pl === "string") {
      bmsg = pl;
      render();
      return;
    }
    if (pl.length) {
      var e = perform({ a: "reseat", moves: pl });
      if (e) {
        bmsg = e;
        render();
        return;
      }
    }
  }
  CARGOHOLD = null;
  MVVIA = h.via;
  mt0.apply(null, h.args);
}
moveTo = function (n) {
  var sp = null;
  try {
    sp = cargoSplit();
  } catch (x) {}
  if (!sp) {
    CARGOHOLD = null;
    return mt0.apply(this, arguments);
  }
  /* a split: remember where to, keep the menu open */
  CARGOHOLD = { to: n, args: Array.prototype.slice.call(arguments), via: MVVIA };
  MVVIA = null;
  bmsg = "Choose who sails along, then press Move here.";
  render();
};
(function () {
  var a0 = applyIntent;
  applyIntent = function (from, it) {
    if (it && it.a === "reseat") {
      var k = from || +it.as || acting;
      if (!G || (!moveOn() && !sbFree())) return "Passengers can only change ships during the Move phase.";
      var mvs = (it.moves || []).slice(0, 60),
        keep = [];
      var ok = mvs.every(function (m) {
        var u = unitById(+m[0]),
          t = unitById(+m[1]);
        return (
          u &&
          t &&
          u.owner === k &&
          t.owner === k &&
          !u.dead &&
          !t.dead &&
          u.on &&
          u.at === t.at &&
          !t.on &&
          kw(t, "transportation")
        );
      });
      if (!ok) return "That re-seating isn’t possible.";
      mvs.forEach(function (m) {
        var u = unitById(+m[0]);
        keep.push([u, u.on]);
        u.on = +m[1];
      });
      var over = mvs.some(function (m) {
        return freeCap(unitById(+m[1])) < 0;
      });
      if (over) {
        keep.forEach(function (x) {
          x[0].on = x[1];
        });
        return "A ship doesn’t have enough seats.";
      }
      return "";
    }
    return a0.apply(this, arguments);
  };
})();
(function () {
  var r0 = render;
  render = function () {
    var r = r0.apply(this, arguments);
    try {
      cargoPanel();
    } catch (e) {}
    return r;
  };
})();
