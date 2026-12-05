/* ===== unit pick list for the card box: rows with icon, HP and badges (copies, attachments, disguises...),
   grouped by space, and picking a unit by clicking it on the map ===== */
var UNITK = { uid: 1, euid: 1, muid: 1, auid: 1, xuid: 1, il_u: 1, il_eu: 1, fuid: 1 };
/* what the viewer is allowed to see of a unit: its real kind if it is theirs, otherwise whatever it looks like */
function unitLook(u, v) {
  var id = u.owner === v ? u.def : (typeof ilLook === "function" && ilLook(u, v)) || u.def;
  return def(id) || def(u.def);
}
function unitBadges(u, v) {
  var b = [],
    mine = u.owner === v,
    d = def(u.def) || {};
  if (mine && u.ph) b.push({ c: "copy", t: "Copy of " + (d.name || "unit") });
  if (mine && u.hid && u.ilc) b.push({ c: "hid", t: "Hidden (a copy stands in)" });
  else if (mine && u.hid) b.push({ c: "hid", t: "Hidden" });
  if (mine && u.gl && def(u.gl)) b.push({ c: "disg", t: "Disguised as " + def(u.gl).name });
  try {
    foOn(u).forEach(function (a) {
      var c = cardById(a.c);
      /* a replica copy is lost with its unit: it carries the Destroyed seal's flame */
      b.push({
        c: "att",
        t: (c ? c.name : "Equipment") + (a.d ? " (replica)" : ""),
        s: a.d ? "\ud83d\udd25" : "",
        tip: a.d ? "Replica: lost if this unit dies" : "",
      });
    });
  } catch (e) {}
  if (u.on) {
    var sh = unitById(u.on);
    b.push({ c: "boat", t: "Aboard " + ((sh && def(sh.def) && def(sh.def).name) || "a ship") });
  }
  if (u.exp) b.push({ c: "temp", t: "Temporary" });
  if (d.elite) b.push({ c: "elite", t: "Elite" });
  if (u.stuck === G.turn) b.push({ c: "stuck", t: "Frozen: can’t move this turn" });
  return b;
}
/* the small icon in front of each kind of badge (hover tips, summaries) */
var BADGEIC = {
  copy: "\ud83d\udc65",
  hid: "\ud83e\udee5",
  disg: "\ud83c\udfad",
  att: "\ud83d\udd17",
  boat: "\u26f5",
  temp: "\u23f3",
  elite: "\u2605",
  stuck: "\ud83e\uddca",
};
function badgeLabel(bd) {
  return (bd.s ? bd.s + " " : "") + bd.t;
}
/* badge chips for one unit, ready to append (used by every screen that lists units) */
function badgeEls(u, v) {
  return unitBadges(u, v).map(function (bd) {
    var e = mk("span", badgeLabel(bd), "upb up-" + bd.c);
    e.title = bd.tip || bd.t;
    return e;
  });
}
/* "Foot Soldier ×3, Fighter (Masterwork Plate, Copy of Fighter)" for a list of units, as the viewer may see them */
function unitGroupLine(units, v) {
  var order = [],
    g = {};
  units.forEach(function (u) {
    var l = unitLook(u, v) || {},
      bt = unitBadges(u, v)
        .map(function (x) {
          return x.t;
        })
        .join(", "),
      key = (l.id || u.def) + "|" + bt;
    if (!g[key]) {
      g[key] = { n: 0, name: l.name || "Unit", bt: bt };
      order.push(key);
    }
    g[key].n++;
  });
  return order
    .map(function (k) {
      var e = g[k];
      return e.name + (e.n > 1 ? " \u00d7" + e.n : "") + (e.bt ? " (" + e.bt + ")" : "");
    })
    .join(", ");
}
/* one row's worth of text the same units share, so identical units can be grouped */
function unitSig(u, v) {
  var l = unitLook(u, v);
  return [
    u.at,
    l && l.id,
    u.hp,
    unitBadges(u, v)
      .map(function (x) {
        return x.t;
      })
      .join(","),
  ].join("|");
}
/* the list for one unit choice. Returns the element, or null when the options are not units. */
function unitPickBlock(k, kind, spec) {
  var P = fxSt.p,
    op = isUK(kind) ? fxOptsBase(k, kind, fxSt.id, P) : fxOpts(k, kind, fxSt.id, P),
    units = op.map(function (x) {
      return unitById(x[0]);
    });
  if (units.some(function (u) {
    return !u;
  }))
    return null;
  fxSt.ukinds = fxSt.ukinds || [];
  fxSt.ukinds.push(kind);
  var narrow = fxSt.narrowAt;
  if (narrow !== undefined)
    units = units.filter(function (u) {
      return u.at === narrow;
    });
  var wrap = mk("div", null, "upwrap"),
    chosen = unitById(P[kind]);
  if (chosen && units.indexOf(chosen) < 0 && narrow === undefined) chosen = null;
  if (!chosen && units.length === 1 && narrow === undefined) {
    chosen = units[0];
    P[kind] = chosen.id;
    if (isUK(kind)) P.usp = chosen.at;
  }
  if (!units.length) {
    wrap.appendChild(mk("span", " no valid unit available"));
    return wrap;
  }
  /* the map picks for the first unit choice that still has no answer (or the first one, to change it) */
  if (!chosen && !fxSt.ukOpen) {
    fxSt.ukind = kind;
    fxSt.cands = units;
    fxSt.ukOpen = true;
  } else if (!fxSt.ukind) {
    fxSt.ukind = kind;
    fxSt.cands = units;
  }
  wrap.appendChild(
    mk(
      "div",
      chosen ? "Chosen: " + (unitLook(chosen, k).name || "unit") + " at " + cells[chosen.at].name : "Click a unit below or on the map",
      "uphint",
    ),
  );
  if (narrow !== undefined) {
    var all = mk("button", "Show all units");
    all.type = "button";
    all.className = "upall";
    all.addEventListener("click", function () {
      delete fxSt.narrowAt;
      renderFx();
    });
    wrap.appendChild(all);
  }
  var list = mk("div", null, "upick"),
    byAt = {},
    order = [];
  list.setAttribute("role", "radiogroup");
  units.forEach(function (u) {
    if (!byAt[u.at]) {
      byAt[u.at] = [];
      order.push(u.at);
    }
    byAt[u.at].push(u);
  });
  order.forEach(function (at) {
    var groups = {},
      gl = [];
    byAt[at].forEach(function (u) {
      var s = unitSig(u, k);
      if (!groups[s]) {
        groups[s] = [];
        gl.push(s);
      }
      groups[s].push(u);
    });
    list.appendChild(mk("div", cells[at].name + " (" + byAt[at].length + ")", "uphead"));
    gl.forEach(function (s) {
      var us = groups[s],
        u0 = us[0],
        look = unitLook(u0, k) || {},
        isC = chosen && us.indexOf(chosen) >= 0,
        row = document.createElement("button");
      row.type = "button";
      row.className = "uprow" + (isC ? " chosen" : "");
      row.setAttribute("role", "radio");
      row.setAttribute("aria-checked", isC ? "true" : "false");
      row.appendChild(mk("span", look.icon || "⚔️", "upi"));
      var nm = mk("span", look.name || "Unit", "upn");
      if (us.length > 1) nm.appendChild(mk("i", " ×" + us.length, "upx"));
      row.appendChild(nm);
      var mhp = typeof maxHp === "function" ? maxHp(u0) : u0.hp;
      row.appendChild(mk("span", "❤ " + u0.hp + (mhp && mhp > u0.hp ? "/" + mhp : ""), "uph"));
      unitBadges(u0, k).forEach(function (bd) {
        row.appendChild(mk("span", badgeLabel(bd), "upb up-" + bd.c));
      });
      row.addEventListener("click", function () {
        P[kind] = isC ? chosen.id : u0.id;
        if (isUK(kind)) P.usp = (unitById(P[kind]) || u0).at;
        fxSt.err = "";
        fxSt.pick = nextPick(spec, P);
        renderFx();
        setTimeout(function () {
          var r = document.querySelector("#cd-fx .uprow.chosen");
          if (r) r.focus();
        }, 0);
      });
      list.appendChild(row);
    });
  });
  list.addEventListener("keydown", function (e) {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    var rows = Array.prototype.slice.call(list.querySelectorAll(".uprow")),
      i = rows.indexOf(document.activeElement);
    if (i < 0) return;
    e.preventDefault();
    var n = rows[i + (e.key === "ArrowDown" ? 1 : -1)];
    if (n) n.focus();
  });
  wrap.appendChild(list);
  return wrap;
}
/* units you may pick glow on the map while a card waits for one */
function unitPickGlow() {
  if (!tokG) return;
  Array.prototype.forEach.call(tokG.querySelectorAll(".fxtok"), function (t) {
    t.classList.remove("fxtok");
  });
  if (!fxSt || !fxSt.cands || !G) return;
  fxSt.cands.forEach(function (u) {
    var t = tokAt(u.at, u.owner, unitLook(u, acting).id);
    if (t) t.classList.add("fxtok");
  });
}
/* clicking a unit stack on the map while a card waits for a unit */
function unitPickFromToken(at, o, d) {
  if (!fxSt || !fxSt.ukind || !fxSt.cands) return false;
  var c = fxSt.cands.filter(function (u) {
    return u.at === at && u.owner === o && unitLook(u, acting).id === d;
  });
  if (!c.length) {
    fxSt.err = "That unit can’t be chosen for this card — pick one of the glowing units.";
    renderFx();
    return true;
  }
  var sigs = {};
  c.forEach(function (u) {
    sigs[unitSig(u, acting)] = 1;
  });
  fxSt.err = "";
  if (Object.keys(sigs).length === 1) {
    fxSt.p[fxSt.ukind] = c[0].id;
    if (isUK(fxSt.ukind)) fxSt.p.usp = c[0].at;
    fxSt.pick = nextPick(specOf(fxSt.id), fxSt.p);
  } else {
    /* a stack of different units (for example a real one and its copies): narrow the list to this space */
    fxSt.narrowAt = at;
    fxSt.err = "Several different units are here — choose the exact one from the list.";
  }
  renderFx();
  return true;
}
(function () {
  var t0 = tokClick;
  tokClick = function (at, o, d) {
    if (unitPickFromToken(at, o, d)) return;
    return t0.apply(this, arguments);
  };
  var d0 = drawTokens;
  drawTokens = function () {
    var r = d0.apply(this, arguments);
    try {
      unitPickGlow();
    } catch (e) {}
    return r;
  };
})();
