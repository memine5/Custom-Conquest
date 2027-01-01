/* ===== Move preview and the reason for every "no" (Request JA) =====
   mvSay(ids, n) = what would happen at a space the picked units can reach; mvWhy(ids, n) = why they can't get there. Both only look at
   units this player can see (erSee, 998-enemy-reach). When something hidden is what stops the move, mvWhy answers "" and the old
   general message stays. The label #mvtip is one still box above the space, written once per new space (never per pointer move); one
   long reach per selection (MVW.far) answers "too far" for every space. */
var MVW = { sig: "", far: null, vis: null, free: null, runs: 0, tip: null, hov: -1, tm: 0 };
function mvPicked(ids) {
  return G.units.filter(function (u) {
    return ids[u.id] && !u.dead && u.owner === acting;
  });
}
/* the reach of the picked units in the world this player sees: x = extra moves, noFoe = without the enemies */
function mvWorld(ids, x, noFoe) {
  var all = G.units,
    keep = [];
  MVW.runs++;
  try {
    G.units = all.filter(function (u) {
      return u.owner === acting || (erSee(u) && !(noFoe && foe(u.owner, acting)));
    });
    if (x)
      mvPicked(ids).forEach(function (u) {
        keep.push([u, u.left]);
        u.left += x;
      });
    var r = computeReach(ids, acting);
    return r ? r.dist : {};
  } finally {
    G.units = all;
    keep.forEach(function (k) {
      k[0].left = k[1];
    });
  }
}
/* what was worked out holds until the next redraw (every change of the board redraws) or another selection */
function mvSig(ids) {
  return acting + "|" + G.ph + "|" + Object.keys(ids).filter(function (i) { return ids[i]; }).join();
}
function mvMore(n) {
  return n + (n === 1 ? " move" : " moves") + " too far";
}
function mvWhy(ids, n) {
  if (!G || !cells[n]) return "";
  if (!moveOn()) return "Units move during the Move phase";
  var us = mvPicked(ids);
  if (!us.length) return "";
  var at = us[0].at,
    lead = us.filter(function (u) {
      return !(u.on && ids[u.on]);
    }),
    one = us.length === 1,
    these = one ? "This unit" : "These units";
  function any(f) {
    return lead.some(f);
  }
  if (any(function (u) { return hasSt(u, "Frozen"); })) return these + (one ? " is" : " are") + " Frozen";
  if (any(function (u) { return u.left <= 0; }))
    return lead.every(function (u) { return mvOf(u) <= 0; }) ? these + " can’t move" : these + (one ? " has" : " have") + " already moved";
  if (
    !sbFree() &&
    any(function (u) { return !hasSt(u, "Slippery"); }) &&
    G.units.some(function (x) { return x.at === at && !x.dead && !x.cd && foe(x.owner, acting); })
  )
    /* held by enemy units: only said when one of them can be seen */
    return G.units.some(function (x) { return x.at === at && !x.dead && foe(x.owner, acting) && erSee(x); }) ? "Enemy units hold " + (one ? "it" : "them") + " here" : "";
  if (any(function (u) { return !canStep(u); })) return "";
  var c = cells[n],
    hero = lead.every(function (u) { return kw(u, "hero"); }),
    fly = lead.every(function (u) { return kw(u, "flying"); }),
    ships = lead.filter(isSeaU).length;
  if (c.dungeon && !hero) return "Only heroes can enter dungeons";
  if (c.dungeon && dClosed(n)) return "This dungeon is sealed";
  if (ships && ships < lead.length && !fly) return "Ships and land units move separately";
  var sig = mvSig(ids);
  if (MVW.sig !== sig) {
    MVW.sig = sig;
    MVW.far = MVW.vis = MVW.free = null;
  }
  MVW.vis = MVW.vis || mvWorld(ids, 0, false);
  /* it would work with the units this player sees: something hidden is in the way */
  if (MVW.vis[n] > 0) return "";
  if (!fly && !ships && c.sea && !walkSea(n, acting) && seatsAt(n, acting) < 1)
    return G.units.some(function (t) { return t.at === n && t.owner === acting && !t.dead && !t.on && kw(t, "transportation"); })
      ? "That ship is full"
      : "Needs a ship";
  if (ships && !fly && !c.sea && !bfxBog(n)) return "Ships stay at sea";
  MVW.free = MVW.free || mvWorld(ids, 0, true);
  if (MVW.free[n] > 0) return "Enemy units block the way";
  MVW.far = MVW.far || mvWorld(ids, 40, false);
  var left = Math.min.apply(null, lead.map(function (u) { return u.left; }));
  if (MVW.far[n] > left) return mvMore(MVW.far[n] - left);
  if (mvWorld(ids, 40, true)[n] > 0) return "Enemy units block the way";
  if (!fly && !ships && !c.sea) return "Needs a ship";
  return "There is no way there";
}
function mvSay(ids, n) {
  if (!G || !cells[n]) return "";
  var c = cells[n],
    us = mvPicked(ids),
    foes = G.units.filter(function (u) {
      return u.at === n && !u.dead && !u.cd && erSee(u) && foe(u.owner, acting);
    }),
    men = foes.filter(function (u) {
      return u.def !== "castle";
    }).length;
  if (c.dungeon) return "Enters dungeon";
  if (foes.length) {
    if (truceBlock(acting, n)) return "Truce: no entry this turn";
    if (foes.length === 1 && isBoss(foes[0])) return "Battle: " + def(foes[0].def).name;
    return men ? "Battle: " + men + " enemy unit" + (men === 1 ? "" : "s") : "Battle: enemy castle";
  }
  if (c.sea && !walkSea(n, acting) && us.some(function (u) { return !u.on && !isSeaU(u) && !kw(u, "flying") && !kw(u, "amphibious"); })) return "Boards ship";
  if (ownC(c, acting)) return "";
  if (allyTarget(acting, n)) return "Allied space";
  if (fatedAt(n)) return "";
  var r = rgnOf(n);
  if (r >= 0 && !holdsR(r, acting)) {
    var has = function (z) {
      return z === n || ownC(cells[z], acting);
    };
    if (rgnHeld(r, acting, has)) return "Completes region +" + rgnBonus(r, acting);
  }
  return "Captures";
}
function mvTipHide() {
  clearTimeout(MVW.tm);
  if (MVW.tip) MVW.tip.hidden = true;
}
/* the label above space n (above the finger on a phone); ms = goes away by itself */
function mvTipSay(n, t, bad, ms) {
  clearTimeout(MVW.tm);
  if (!t || !cells[n] || !cells[n].g) return mvTipHide();
  if (!MVW.tip) {
    MVW.tip = document.createElement("div");
    MVW.tip.id = "mvtip";
    MVW.tip.setAttribute("role", "status");
    document.body.appendChild(MVW.tip);
  }
  var T = MVW.tip,
    r = cells[n].g.getBoundingClientRect(),
    mob = mobOn();
  T.textContent = t;
  T.className = bad ? "bad" : /^Battle/.test(t) ? "war" : /^Completes/.test(t) ? "gain" : "";
  T.hidden = false;
  var w = T.offsetWidth,
    h = T.offsetHeight,
    x = r.left + r.width / 2 - w / 2,
    y = r.top + r.height / 2 - h - (mob ? 58 : 34);
  if (y < 6) y = r.top + r.height / 2 + (mob ? 58 : 38);
  T.style.transform = "translate(" + Math.round(Math.max(6, Math.min(VPS.w - w - 6, x))) + "px," + Math.round(y) + "px)";
  /* the very first time it only gets the letters of the deck look a moment later: place it once more */
  if (!MVW.ok) {
    MVW.ok = 1;
    setTimeout(function () {
      if (!T.hidden && T.textContent === t) mvTipSay(n, t, bad, ms);
    }, 60);
  }
  if (ms) MVW.tm = setTimeout(mvTipHide, ms);
}
function mvTipFor(n, ids) {
  if (reach && reach[n] > 0) mvTipSay(n, mvSay(ids, n), false);
  else {
    var w = mvWhy(ids, n);
    mvTipSay(n, w, true);
  }
}
(function () {
  /* while dragging: 710 redraws the path once per new space */
  var pd0 = mvPathDraw;
  mvPathDraw = function (from, to) {
    var r = pd0.apply(this, arguments);
    try {
      if (DRAG && DRAG.on) {
        if (to === from || !(to >= 0)) mvTipHide();
        else mvTipFor(to, moveSel);
      }
    } catch (e) {
      mvTipHide();
    }
    return r;
  };
  var de0 = dragEnd;
  dragEnd = function () {
    mvTipHide();
    return de0.apply(this, arguments);
  };
  /* pointing at a space with a stack selected (mouse only): mouseover fires once per new element */
  document.addEventListener("mouseover", function (e) {
    if (!G || DRAG || CDRAG || fxSt || RTSEL || !reach || (e.sourceCapabilities && e.sourceCapabilities.firesTouchEvents) || mobOn()) {
      if (MVW.hov >= 0) {
        MVW.hov = -1;
        mvTipHide();
      }
      return;
    }
    var t = e.target && e.target.closest ? e.target.closest("[data-tok],[data-cell]") : null,
      n = !t ? -1 : t.hasAttribute("data-tok") ? +t.getAttribute("data-tok").split("|")[0] : +t.getAttribute("data-cell");
    if (n === MVW.hov) return;
    MVW.hov = n;
    if (n < 0 || n === sel || !Object.keys(moveSel).some(function (i) { return moveSel[i]; })) return mvTipHide();
    mvTipFor(n, moveSel);
  });
  var r0 = render;
  render = function () {
    MVW.sig = "";
    if (MVW.hov >= 0) {
      MVW.hov = -1;
      mvTipHide();
    }
    return r0.apply(this, arguments);
  };
})();
window.RealmMovePreview = { st: MVW, say: mvSay, why: mvWhy };
