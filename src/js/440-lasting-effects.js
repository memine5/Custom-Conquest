/* ===== lasting effects: visuals persist until the effect ends ===== */
var PERS = {},
  PCLS = {},
  PCLASSES = ["tglt", "bldup", "blddn", "wthr"];
function pclsMark() {
  if (!tokG) return;
  Object.keys(PCLS).forEach(function (k) {
    var t = tokG.querySelector('[data-tok="' + k + '"]');
    if (t)
      PCLS[k].forEach(function (c) {
        t.classList.add(c);
      });
  });
}
function smallEye(L, x, y, col) {
  var g = mfx(L, "g", { class: "peye" }),
    c = col || "#f5d77a";
  mfx(g, "ellipse", { cx: x, cy: y, rx: 8, ry: 4.5, fill: "#fff8e6", stroke: c, "stroke-width": 1.3 });
  mfx(g, "circle", { cx: x, cy: y, r: 3, fill: c });
  mfx(g, "circle", { cx: x, cy: y, r: 1.4, fill: "#120c05" });
  return g;
}
function bannerG(L, x, y, col) {
  var g = mfx(L, "g", { class: "pban" });
  mfx(g, "line", {
    x1: x,
    y1: y,
    x2: x,
    y2: y - 24,
    stroke: "#d9c58a",
    "stroke-width": 1.6,
    "stroke-linecap": "round",
  });
  mfx(g, "circle", { cx: x, cy: y - 25, r: 1.6, fill: "#f5d77a" });
  var f = mfx(g, "path", {
    d:
      "M" +
      x +
      " " +
      (y - 23) +
      " L" +
      (x + 15) +
      " " +
      (y - 20) +
      " L" +
      (x + 11) +
      " " +
      (y - 15.5) +
      " L" +
      (x + 15) +
      " " +
      (y - 11) +
      " L" +
      x +
      " " +
      (y - 13) +
      " Z",
    fill: col,
    stroke: "#1b1206",
    "stroke-width": 0.8,
  });
  f.setAttribute("class", "pflag");
  f.style.transformOrigin = "0% 50%";
  return g;
}
function badgeG(L, x, y, txt, col) {
  var g = mfx(L, "g", { class: "pbadge" });
  mfx(g, "circle", { cx: x, cy: y, r: 7, fill: "#140f08", stroke: col, "stroke-width": 1.4 });
  mfx(
    g,
    "text",
    { x: x, y: y + 3.4, "text-anchor": "middle", style: "font:800 9px system-ui,sans-serif;fill:" + col },
    txt,
  );
  return g;
}
function noCoin(L, x, y) {
  var g = mfx(L, "g", { class: "pbadge" });
  mfx(g, "circle", { cx: x, cy: y, r: 8, fill: "#f1c40f", stroke: "#9a7d0a", "stroke-width": 1.4 });
  mfx(g, "circle", { cx: x, cy: y, r: 5.6, fill: "none", stroke: "#b7950b", "stroke-width": 0.8 });
  mfx(
    g,
    "text",
    { x: x, y: y + 3.2, "text-anchor": "middle", style: "font:800 8.5px system-ui,sans-serif;fill:#7d6608" },
    "$",
  );
  mfx(g, "path", {
    d:
      "M" +
      (x - 7) +
      " " +
      (y - 7) +
      " L" +
      (x + 7) +
      " " +
      (y + 7) +
      " M" +
      (x + 7) +
      " " +
      (y - 7) +
      " L" +
      (x - 7) +
      " " +
      (y + 7),
    stroke: "#e53935",
    "stroke-width": 2.6,
    "stroke-linecap": "round",
  });
  return g;
}
function emojiBadge(L, x, y, e) {
  var g = mfx(L, "g", { class: "pbadge" });
  mfx(g, "circle", { cx: x, cy: y, r: 7.5, fill: "rgba(20,15,8,.85)", stroke: "#d4ac0d", "stroke-width": 1 });
  mfx(g, "text", { x: x, y: y + 3.4, "text-anchor": "middle", style: "font-size:9px" }, e);
  return g;
}
function deadCrops(L, x, y) {
  var g = mfx(L, "g", { class: "pcrop" });
  for (var i = 0; i < 4; i++) {
    var e = mfx(
      g,
      "text",
      {
        x: x + (i - 1.5) * 7,
        y: y + (i % 2) * 2,
        "text-anchor": "middle",
        style: "font-size:11px;filter:sepia(1) saturate(1.3) brightness(.85)",
      },
      "🌾",
    );
    e.style.transformOrigin = "50% 100%";
    e.style.transform = "rotate(" + (i % 2 ? 1 : -1) * (28 + i * 6) + "deg)";
  }
  return g;
}
function poolG(L, x, y) {
  var g = mfx(L, "g", { class: "ppool" });
  mfx(g, "ellipse", { cx: x, cy: y, rx: 9, ry: 3.4, fill: "#6e0b10", "fill-opacity": 0.85 });
  mfx(g, "ellipse", { cx: x - 2, cy: y - 0.8, rx: 3.5, ry: 1.1, fill: "#c0392b", "fill-opacity": 0.7 });
  return g;
}
function capIdx(o) {
  return homeIdx(o);
}
function persTick(L, L0) {
  var f = G.fx || {},
    want = {},
    cls = {},
    now = performance.now(),
    T = AMB.tick,
    fresh = now - (AMB.cfxT || 0);
  function W(key, mk) {
    want[key] = mk;
  }
  function C(at, o, c) {
    grpToks(at, o).forEach(function (t) {
      var k = t.getAttribute("data-tok");
      (cls[k] = cls[k] || []).indexOf(c) < 0 && cls[k].push(c);
    });
  }
  var live = G.units.filter(function (u) {
      return !u.dead && !hidU(u) && cells[u.at] && !fogged(u.at);
    }),
    grp = {};
  live.forEach(function (u) {
    var k = u.at + "|" + u.owner;
    (grp[k] = grp[k] || []).push(u);
  });
  function groupsWhere(fn) {
    return Object.keys(grp)
      .filter(function (k) {
        return grp[k].some(fn);
      })
      .map(function (k) {
        var a = k.split("|");
        return [+a[0], +a[1]];
      });
  }
  /* momentum */
  actSeats().forEach(function (k) {
    if (f.rd && f.rd[k] === G.turn)
      myCastleSpaces(k).forEach(function (n) {
        if (fogged(n)) return;
        W("ban|" + n + "|" + k, function () {
          var p = cells[n].p;
          return bannerG(L, p[0] + 9, p[1] - 4, F[k] ? F[k].c : "#fff");
        });
      });
  });
  groupsWhere(function (u) {
    return u.alertT === G.turn;
  }).forEach(function (g) {
    W("eye|" + g[0] + "|" + g[1], function () {
      var c = grpCenter(g[0], g[1]);
      return c ? emojiBadge(L, c[0], c[1] - 20, "\ud83d\udca8") : null;
    });
  });
  groupsWhere(function (u) {
    return hasSt(u,"Granted: Run amok");
  }).forEach(function (g) {
    W("amok|" + g[0] + "|" + g[1], function () {
      var c = grpCenter(g[0], g[1]);
      return c
        ? emojiBadge(
            L,
            c[0] +
              (groupsWhere(function (u) {
                return u.alertT === G.turn && u.at === g[0] && u.owner === g[1];
              }).length
                ? 16
                : 0),
            c[1] - 20,
            "\u270a",
          )
        : null;
    });
  });
  groupsWhere(function (u) {
    return !!u.el && u.def === "archmage";
  }).forEach(function (g) {
    W("sch|" + g[0] + "|" + g[1], function () {
      var c = grpCenter(g[0], g[1]),
        a = archmages(g[1]).filter(function (x) {
          return x.at === g[0];
        })[0];
      return c && a && SCHOOLS[a.el] ? emojiBadge(L, c[0], c[1] + 18, SCHOOLS[a.el].i) : null;
    });
  });
  groupsWhere(function (u) {
    return hasSt(u,"Granted: First strike");
  }).forEach(function (g) {
    W("pret|" + g[0] + "|" + g[1], function () {
      var c = grpCenter(g[0], g[1]);
      return c ? emojiBadge(L, c[0] - 16, c[1] - 20, "\u2728") : null;
    });
  });
  groupsWhere(function (u) {
    return hasSt(u,"Granted: Arcane sight");
  }).forEach(function (g) {
    W("flkt|" + g[0] + "|" + g[1], function () {
      var c = grpCenter(g[0], g[1]);
      return c ? smallEye(L, c[0] + 16, c[1] - 20) : null;
    });
  });
  (G.battles || []).forEach(function (b) {
    if (b.done || !cells[b.at] || fogged(b.at)) return;
    var own = function (m) {
      var s = {};
      Object.keys(m || {}).forEach(function (id) {
        var u = unitById(+id);
        if (u && !u.dead) s[u.owner] = 1;
      });
      return Object.keys(s).map(Number);
    };
    own(b.flk).forEach(function (o) {
      W("feye|" + b.at + "|" + o, function () {
        var c = grpCenter(b.at, o);
        return c ? smallEye(L, c[0], c[1] - 20) : null;
      });
    });
    own(b.pre).forEach(function (o) {
      W("pre|" + b.at + "|" + o, function () {
        var c = grpCenter(b.at, o);
        return c ? emojiBadge(L, c[0] - 16, c[1] - 20, "\u2728") : null;
      });
    });
    if (T % 3 === 1) {
      Object.keys(b.evade || {}).forEach(function (o) {
        vibrate(b.at, +o);
      });
    }
    Object.keys(b.fav || {}).forEach(function (o) {
      if (b.fav[o]) C(b.at, +o, "tglt");
    });
    Object.keys(b.unl || {}).forEach(function (o) {
      if (b.unl[o]) C(b.at, +o, "tglt");
    });
    (b.mods || []).forEach(function (m) {
      C(b.at, m.o, m.v > 0 ? "bldup" : "blddn");
    });
  });
  try {
    starPers(L, W, f);
  } catch (e) {}
  try {
    stonePers(L, W, f);
  } catch (e) {}
  try {
    forgePers(L, W, f);
  } catch (e) {}
  try {
    illusionPers(L, W, f);
  } catch (e) {}
  /* fate */
  var me = csSeat();
  if (rvAll(me) && !csCan())
    G.units.forEach(function (u) {
      if (!u.dead && u.hid && u.owner !== me && cells[u.at] && !fogged(u.at)) C(u.at, u.owner, "tglt");
    });
  /* plague */
  if (T % 4 === 0)
    groupsWhere(function (u) {
      var e = getSt(u, "Slowed");
      return e && !(e.pg && csCan());
    }).forEach(function (g) {
      grpToks(g[0], g[1])
        .slice(0, 3)
        .forEach(function (t) {
          var q = tokXY(t);
          zombieHands(L, q[0], q[1] + 4);
        });
    });
  if (T % 4 === 2)
    groupsWhere(function (u) {
      return (
        (hasSt(u,"Blighted") && !csCan()) ||
        (u.def !== "castle" &&
          (f.wells || []).some(function (w) {
            return w.q === u.owner && u.bt === w.t && G.turn <= w.t + 1;
          }))
      );
    }).forEach(function (g) {
      var c = grpCenter(g[0], g[1]);
      if (c) fliesFx(L, c[0], c[1], 2900, 0, 10, 14);
    });
  if (T % 4 === 1)
    actSeats().forEach(function (k) {
      if (f.decay && f.decay[k] && !csCan()) {
        var c = capPos(k);
        if (c && !fogged(capIdx(k))) fliesFx(L, c[0], c[1] - 4, 2900, 0, 12, 18);
      }
    });
  if (f.famine === G.turn)
    actSeats().forEach(function (k) {
      var n = capIdx(k);
      if (n >= 0 && !fogged(n))
        W("crop|" + k, function () {
          var p = cells[n].p;
          return noCoin(L, p[0] + 19, p[1] - 20);
        });
    });
  /* greed */
  (f.truce || []).forEach(function (t) {
    if (t.t !== G.turn) return;
    [t.a, t.b].forEach(function (o) {
      var n = capIdx(o);
      if (n >= 0 && !fogged(n))
        W("truce|" + o, function () {
          var p = cells[n].p;
          return emojiBadge(L, p[0] - 12, p[1] - 20, "🤝");
        });
    });
  });
  var inf = (f.infl || []).filter(function (x) {
    return x.t === G.turn && x.left > 0;
  });
  inf.forEach(function (x) {
    actSeats().forEach(function (o) {
      if (o === x.by) return;
      var n = capIdx(o);
      if (n >= 0 && !fogged(n))
        W("infl|" + o, function () {
          var p = cells[n].p;
          return badgeG(L, p[0] + 12, p[1] - 20, "↑", "#ff5a4a");
        });
    });
  });
  if (f.crash === G.turn)
    actSeats().forEach(function (o) {
      var n = capIdx(o);
      if (n >= 0 && !fogged(n))
        W("crash|" + o, function () {
          var p = cells[n].p;
          return badgeG(L, p[0] + 12, p[1] - 30, "↓", "#ff5a4a");
        });
    });
  (f.bulk || []).forEach(function (x) {
    if (x.t !== G.turn || !(x.left > 0)) return;
    var n = capIdx(x.k);
    if (n >= 0 && !fogged(n))
      W("bulk|" + x.k, function () {
        var p = cells[n].p;
        return emojiBadge(L, p[0] - 12, p[1] - 30, "📦");
      });
  });
  /* nature */
  if (f.locust && f.locust.t === G.turn && T % 4 === 3)
    regs.forEach(function (g, r) {
      if (g.cells.length && holder(r) === f.locust.q) {
        var p = regionPt(r);
        if (p) fliesFx(L, p[0], p[1], 2900, (r * 40) % 400, 12, 20, "🦗", "#3d4a12");
      }
    });
  if (T % 4 === 0) {
    var sw = {};
    G.units.forEach(function (u) {
      if (!u.dead && hasSt(u,"Granted: Storm surge") && cells[u.at] && !fogged(u.at) && !sw[u.at + "|" + u.owner]) {
        sw[u.at + "|" + u.owner] = 1;
        var t = tokG && tokG.querySelector('[data-tok="' + u.at + "|" + u.owner + "|" + u.def + '"]');
        var p = t ? tokXY(t) : cells[u.at].p;
        swirlFx(L, p[0], p[1], 0);
      }
    });
  }
  if (T % 5 === 2)
    G.units.forEach(function (u) {
      if (!u.dead && u.def === "storm" && u.exp === G.turn && cells[u.at] && !fogged(u.at)) {
        var t = tokG && tokG.querySelector('[data-tok="' + u.at + "|" + u.owner + "|storm" + '"]');
        var p = t ? tokXY(t) : cells[u.at].p;
        lightning(L, p[0] + rnd(-6, 6), p[1]);
      }
    });
  /* blood */
  actSeats().forEach(function (k) {
    if (f.fresh && f.fresh[k] > 0)
      myCastleSpaces(k).forEach(function (n) {
        if (!fogged(n))
          W("pool|" + n + "|" + k, function () {
            var p = cells[n].p;
            return poolG(L0, p[0] - 10, p[1] + 14);
          });
      });
  });
  /* reconcile persistent elements */
  Object.keys(want).forEach(function (k) {
    if (PERS[k] && PERS[k].isConnected) return;
    var e = null;
    try {
      e = want[k]();
    } catch (x) {}
    if (!e) return;
    PERS[k] = e;
    var dl = /^(eye|feye)\|/.test(k) && fresh < 2600 ? 2600 - fresh : 0;
    if (e.animate)
      e.animate(
        [
          { opacity: 0, transform: /^ban/.test(k) ? "translateY(14px)" : "none" },
          { opacity: 1, transform: "none" },
        ],
        { duration: /^ban/.test(k) ? 900 : 600, delay: dl, easing: "cubic-bezier(.2,.8,.3,1.2)", fill: "backwards" },
      );
  });
  Object.keys(PERS).forEach(function (k) {
    if (want[k]) return;
    var e = PERS[k];
    delete PERS[k];
    if (e && e.animate && e.isConnected) {
      e.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 700, fill: "forwards" });
      setTimeout(function () {
        e.remove();
      }, 720);
    } else if (e) e.remove();
  });
  /* reconcile token classes */
  PCLS = cls;
  if (tokG)
    Array.prototype.forEach.call(tokG.querySelectorAll("." + PCLASSES.join(",.")), function (t) {
      var k = t.getAttribute("data-tok"),
        w = cls[k] || [];
      PCLASSES.forEach(function (c) {
        if (c === "tglt" && TGL[k]) return;
        if (w.indexOf(c) < 0) t.classList.remove(c);
      });
    });
  pclsMark();
}

setInterval(function () {
  try {
    if (perfGame()) ambTick();
  } catch (e) {}
}, 700);
function mfsTrap(e) {
  var L = pfxTop(),
    c = cells[e.at];
  if (!L || !c || fogged(e.at)) return;
  if (e.k === "rot") {
    var ts = grpToks(e.at).filter(function (t) {
      return t.getAttribute("data-tok").split("|")[1] !== String(e.o);
    });
    (ts.length ? ts.map(tokXY) : [c.p]).slice(0, 4).forEach(function (q, i) {
      setTimeout(function () {
        zombieHands(L, q[0], q[1] + 4);
      }, i * 150);
    });
  }
  if (e.k === "gas") {
    var g = gasCloud(L, c.p[0], c.p[1], 1);
    g.animate &&
      g.animate(
        [
          { transform: "scale(.2)", opacity: 0 },
          { transform: "scale(1.3)", opacity: 1, offset: 0.3 },
          { transform: "scale(1.1)", opacity: 1, offset: 0.7 },
          { transform: "scale(1)", opacity: 0 },
        ],
        { duration: 2400, fill: "both" },
      );
    g.style.transformBox = "fill-box";
    g.style.transformOrigin = "center";
    setTimeout(function () {
      g.remove();
    }, 2500);
  }
}
function mfsSpecial(fx) {
  AMB.cfxT = performance.now();
  try {
    if (!reduceMo()) starSpecial(fx);
  } catch (e) {}
  try {
    if (!reduceMo()) stoneSpecial(fx);
  } catch (e) {}
  try {
    if (!reduceMo()) forgeSpecial(fx);
  } catch (e) {}
  try {
    if (!reduceMo()) illusionSpecial(fx);
  } catch (e) {}
  var L = pfxTop();
  if (!L || !G || reduceMo()) return;
  var cid = fx.cid,
    q = fx.q || {},
    me = capPos(fx.k),
    at = (fx.at || [])[0];
  if (cid === "fate-omen" && me)
    ctrFx(me[0], me[1] - 26, function (L2) {
      eyeFx(L2, me[0], me[1] - 26, 0, "#f2f2f2");
    });
  if (cid === "momentum-change-of-plans" && me)
    ctrFx(me[0], me[1] - 14, function (L2) {
      changePlans(L2, me, 0.5);
    });
  if (cid === "fate-reroll" && me)
    ctrFx(me[0], me[1] - 14, function (L2) {
      rerollFx(L2, me, 0.5);
    });
  if (cid === "undead-mounting-dread" && me)
    ctrFx(me[0], me[1] - 14, function (L2) {
      dreadFx(L2, me, 0.5);
    });
  if (cid === "momentum-taxes" && me) {
    var tf = G.fx && G.fx.cap && G.fx.cap.t === G.turn && G.fx.cap.l ? G.fx.cap.l[fx.k] || [] : [];
    tf.slice(0, 10).forEach(function (n, i) {
      if (cells[n]) coinFlight(L, cells[n].p, me, 1, i * 140);
    });
  }
  if (cid === "blood-offering" && cells[at] && !fogged(at))
    domCardsToHand(cells[at].p, 2, csSeat() === fx.k, "#c0392b");
  /* momentum */
  if (cid === "momentum-momentum" || cid === "momentum-preemptive-strike" || cid === "momentum-evasive-maneuvers") {
    var a1 = cid === "momentum-evasive-maneuvers" ? +q.bbat : +q.gat;
    if (cells[a1] && !fogged(a1))
      setTimeout(function () {
        vibrate(a1, fx.k);
      }, 250);
  }
  if (cid === "momentum-flanking-maneuvers") {
    var a2 = +q.gat;
    if (cells[a2] && !fogged(a2)) {
      var c2 = grpCenter(a2, fx.k);
      if (c2) eyeFx(L, c2[0], c2[1] - 26, 0);
    }
  }
  /* fate */
  if (cid === "fate-scry") {
    var sc = capPos(+q.pl);
    if (sc)
      ctrFx(sc[0], sc[1] - 24, function (L2) {
        eyeFx(L2, sc[0], sc[1] - 24, 0, "#f2f2f2");
      });
  }
  if (cid === "fate-favoured" && cells[+q.bbat]) tokGlitch(+q.bbat, fx.k, 1700);
  if (cid === "fate-unlucky" && cells[+q.bbat]) tokGlitch(+q.bbat, +q.bpl, 1700);
  if (cid === "fate-dimension-hop" && cells[+q.bbat]) {
    setTimeout(function () {
      tokGlitch(+q.bbat, null, 1700);
    }, 60);
    glitchBurst(L, cells[+q.bbat].p[0], cells[+q.bbat].p[1], 0);
  }
  if (cid === "fate-reversal-of-fortune" && csSeat() === fx.k) {
    var sn = {};
    G.units.forEach(function (u) {
      if (u.hid && !u.dead && u.owner !== fx.k && !sn[u.at]) {
        sn[u.at] = 1;
        setTimeout(function () {
          tokGlitch(u.at, null, 1700);
        }, 80);
      }
    });
  }
  if (cid === "fate-future-sight" && cells[+q.dun]) {
    var fsn = +q.dun;
    cellGlitch(fsn, true);
    glitchBurst(L, cells[fsn].p[0], cells[fsn].p[1], 0);
    glitchBurst(L, cells[fsn].p[0], cells[fsn].p[1], 700);
    setTimeout(function () {
      if (!AMB.fc[fsn]) cellGlitch(fsn, false);
    }, 1800);
  }
  if (cid === "fate-fated-ground" && cells[+q.own]) {
    var fg = cells[+q.own].p;
    glitchBurst(L, fg[0], fg[1], 0);
    for (var i = 0; i < 6; i++) flipNum(L, fg[0] + rnd(-18, 18), fg[1] + rnd(-10, 10), i * 90);
    setTimeout(ambTick, 50);
  }
  /* plague */
  if ((cid === "undead-enfeeble" || cid === "undead-reanimate") && cells[at] && !fogged(at)) {
    var ts = grpToks(at).filter(function (t) {
      return cid === "undead-reanimate" || t.getAttribute("data-tok").split("|")[1] !== String(fx.k);
    });
    (ts.length ? ts.map(tokXY) : [cells[at].p]).slice(0, 4).forEach(function (p, i) {
      setTimeout(function () {
        zombieHands(L, p[0], p[1] + 4);
      }, i * 160);
    });
  }
  if (cid === "undead-wither")
    actSeats().forEach(function (o, i) {
      if (o === fx.k) return;
      var c = capPos(o);
      if (c) coinDust(L, c[0], c[1] - 6, i * 180);
    });
  if (cid === "undead-silence" || cid === "undead-blight") {
    if (cells[at] && !fogged(at)) {
      var p3 =
        cid === "undead-silence"
          ? (function () {
              var u = unitById(q.auid);
              return u ? grpCenter(u.at, u.owner) : cells[at].p;
            })()
          : grpCenter(at);
      fliesFx(L, p3[0], p3[1], 2600, 0, 14, 16);
    }
  }
  if (cid === "undead-poisoned-wells") {
    var wq = +q.pl,
      ws = {};
    G.units.forEach(function (u) {
      if (!u.dead && u.owner === wq && u.bt === G.turn && !fogged(u.at)) ws[u.at] = 1;
    });
    var wl = Object.keys(ws).slice(0, 5);
    if (!wl.length) {
      var wc = capPos(wq);
      if (wc) fliesFx(L, wc[0], wc[1], 2600, 0, 14, 18);
    } else
      wl.forEach(function (n, i) {
        var p = grpCenter(+n, wq);
        fliesFx(L, p[0], p[1], 2600, i * 120, 12, 15);
      });
  }
  if (cid === "undead-pandemic")
    (fx.at || []).slice(0, 8).forEach(function (n, i) {
      if (cells[n] && !fogged(n)) {
        var p = grpCenter(n);
        fliesFx(L, p[0], p[1], 2600, i * 110, 11, 15);
      }
    });
  if ((cid === "undead-decay" || cid === "undead-restoring-decay") && me) fliesFx(L, me[0], me[1], 3000, 0, 18, 22);
  if (cid === "undead-touch-of-death") {
    var tu = unitById(q.xuid),
      tp = tu ? grpCenter(tu.at, tu.owner) : cells[at] ? cells[at].p : null;
    if (tp && !(tu && fogged(tu.at))) skullBite(L, tp[0], tp[1], 0, 1);
  }
  if (cid === "undead-famine")
    ctrFx(
      0,
      -8,
      function (L2) {
        cropsWither(L2, 0, -4, 0, 2.4, 1.7);
      },
      5800,
      50,
    );
  if (cid === "undead-cannibalise" && me) {
    ctrFx(
      me[0],
      me[1] - 26,
      function (L) {
        var defs = roster().filter(function (d) {
          return d.icon && !d.elite && d.cost > 0 && d.id !== "castle";
        });
        for (var j = 0; j < 5; j++) {
          (function (j) {
            var x = me[0] + (j - 2) * 15,
              y = me[1] - 30,
              ic = defs.length ? pk(defs).icon : "⚔️",
              g = mfx(L, "g", {});
            mfx(g, "circle", {
              cx: x,
              cy: y,
              r: 6.5,
              fill: "#17130b",
              stroke: F[fx.k] ? F[fx.k].c : "#888",
              "stroke-width": 1.4,
            });
            mfx(g, "text", { x: x, y: y + 2.6, "text-anchor": "middle", style: "font-size:7px" }, ic);
            g.animate &&
              g.animate(
                [
                  { opacity: 0, transform: "translateY(6px)" },
                  { opacity: 1, transform: "translateY(0)", offset: 0.1 },
                  { opacity: 1, offset: 0.55 },
                  { opacity: 0, transform: "scale(.3)", offset: 0.7 },
                  { opacity: 0 },
                ],
                { duration: 3600, delay: j * 360, fill: "both" },
              );
            g.style.transformBox = "fill-box";
            g.style.transformOrigin = "center";
            skullBite(L, x, y + 6, j * 360 + 500, 0.6);
            setTimeout(
              function () {
                g.remove();
              },
              j * 360 + 3700,
            );
          })(j);
        }
      },
      5600,
      80,
    );
  }
  if (
    cid === "fate-counterspell" &&
    q.vic &&
    CPSHOW.some(function (x) {
      return x.cid === q.vic && x.el;
    })
  ) {
    var vcur = CPSHOW.filter(function (x) {
      return x.cid === q.vic && x.el;
    })[0];
    var ccd = vcur.el.querySelector(".cphc") || vcur.el.querySelector(".cpc");
    if (ccd) {
      CSD = fx.t;
      var cur = vcur;
      var cw = document.createElement("div");
      cw.className = "cftc";
      cw.style.cssText =
        "position:fixed;left:var(--mapcx,50%);top:var(--mapcy,50%);width:0;height:0;z-index:81;pointer-events:none;transform:scale(1.4)";
      document.body.appendChild(cw);
      var cl = ccd.cloneNode(true);
      cl.getAnimations && 0;
      cl.style.cssText += ";position:absolute;margin:0;animation:none";
      cw.appendChild(cl);
      cl.style.left = -cl.offsetWidth / 2 + "px";
      cl.style.top = -cl.offsetHeight / 2 + "px";
      ccd.style.visibility = "hidden";
      cur.cdel = null;
      csDust(cw, cl, q.vic, 1);
      setTimeout(function () {
        cw.remove();
      }, 3600);
      setTimeout(function () {
        cur.hold = 0;
        cur.cancel = 0;
        cpDismiss(cur);
      }, 2700);
    }
  }
  /* blood money: gold to capital */
  if (cid === "blood-blood-money" && me && cells[at] && !fogged(at)) coinFlight(L, cells[at].p, me, 7, 900);
}
/* counterspell: the countered card glitches, then turns to dust */
var CSD = null;
function csDust(ov, cd, vic, real) {
  var c = cardById(vic);
  if (!c || !cd || !ov) return;
  var dd = deckById(c.deck),
    m = real ? cd : mk("div", null, "cpc csv");
  if (!real) {
    m.style.borderColor = dd && dd.color ? dd.color : "#f2f2f2";
    var hd = mk("div", null, "cph");
    hd.appendChild(mk("b", c.name));
    m.appendChild(hd);
    var tg = mk("div", null, "cptags");
    tg.appendChild(mk("span", c.phase || "Any", "pb"));
    if (dd) {
      var dn = mk("span", dd.name, "pb");
      dn.style.borderColor = dd.color;
      dn.style.color = dd.color;
      tg.appendChild(dn);
    }
    m.appendChild(tg);
    m.appendChild(mk("p", c.text || ""));
    m.style.cssText +=
      ";position:absolute;margin:0;left:" +
      cd.offsetLeft +
      "px;top:" +
      cd.offsetTop +
      "px;width:" +
      cd.offsetWidth +
      "px;height:" +
      cd.offsetHeight +
      "px;box-sizing:border-box;z-index:6;border-color:" +
      (dd && dd.color ? dd.color : "#f2f2f2");
    ov.appendChild(m);
  }
  try {
    m.animate(stepK(CFGLK), { duration: 700, delay: 150, easing: "linear" });
    setTimeout(function () {
      try {
        m.animate(stepK(CFGLK), { duration: 400, easing: "linear" });
      } catch (e) {}
    }, 650);
  } catch (e) {}
  var ST = 850;
  setTimeout(function () {
    if (!m.isConnected) return;
    var par = m.parentNode,
      W = m.offsetWidth,
      H = m.offsetHeight,
      X0 = m.offsetLeft,
      Y0 = m.offsetTop;
    var NS2 = "http://www.w3.org/2000/svg",
      ck = document.createElementNS(NS2, "svg");
    ck.setAttribute("viewBox", "0 0 100 100");
    ck.setAttribute("preserveAspectRatio", "none");
    ck.style.cssText =
      "position:absolute;left:" +
      X0 +
      "px;top:" +
      Y0 +
      "px;width:" +
      W +
      "px;height:" +
      H +
      "px;z-index:8;pointer-events:none;overflow:visible";
    par.appendChild(ck);
    var cx = rnd(38, 62),
      cy = rnd(35, 60),
      cracks = [];
    for (var a = 0; a < 7; a++) {
      var ang = (a / 7) * 6.283 + rnd(-0.3, 0.3),
        d = "M" + cx.toFixed(1) + " " + cy.toFixed(1),
        px = cx,
        py = cy;
      for (var st = 0; st < 4; st++) {
        px += Math.cos(ang + rnd(-0.5, 0.5)) * rnd(9, 18);
        py += Math.sin(ang + rnd(-0.5, 0.5)) * rnd(9, 18);
        d += " L" + px.toFixed(1) + " " + py.toFixed(1);
      }
      var pth = document.createElementNS(NS2, "path");
      pth.setAttribute("d", d);
      pth.setAttribute("fill", "none");
      pth.setAttribute("stroke", a % 2 ? "#ffe2b0" : "#fff");
      pth.setAttribute("stroke-width", "1.1");
      pth.setAttribute("vector-effect", "non-scaling-stroke");
      pth.style.filter = "drop-shadow(0 0 2px rgba(0,255,255,.9))";
      ck.appendChild(pth);
      var L = pth.getTotalLength ? pth.getTotalLength() : 60;
      pth.setAttribute("stroke-dasharray", L);
      pth.animate([{ strokeDashoffset: L }, { strokeDashoffset: 0 }], {
        duration: 260,
        delay: a * 35,
        easing: "ease-out",
        fill: "both",
      });
      cracks.push(pth);
    }
    try {
      m.animate(
        [
          { transform: "none" },
          { transform: "translate(-3px,1px)" },
          { transform: "translate(2px,-1px)" },
          { transform: "none" },
        ],
        { duration: 180, delay: 120 },
      );
    } catch (e) {}
    setTimeout(function () {
      if (!m.isConnected) {
        ck.remove();
        return;
      }
      var C = 4,
        Rr = 3,
        P = [];
      for (var r = 0; r <= Rr; r++) {
        P[r] = [];
        for (var q = 0; q <= C; q++) {
          var x = (q / C) * 100,
            y = (r / Rr) * 100;
          if (q > 0 && q < C) x += rnd(-8, 8);
          if (r > 0 && r < Rr) y += rnd(-9, 9);
          P[r][q] = [x, y];
        }
      }
      for (var r2 = 0; r2 < Rr; r2++)
        for (var q2 = 0; q2 < C; q2++) {
          var a1 = P[r2][q2],
            b1 = P[r2][q2 + 1],
            c1 = P[r2 + 1][q2 + 1],
            d1 = P[r2 + 1][q2],
            tris =
              (r2 + q2) % 2
                ? [
                    [a1, b1, c1],
                    [a1, c1, d1],
                  ]
                : [
                    [a1, b1, d1],
                    [b1, c1, d1],
                  ];
          tris.forEach(function (t, ti) {
            var sh = m.cloneNode(true);
            sh.style.cssText +=
              ";position:absolute;margin:0;box-sizing:border-box;left:" +
              X0 +
              "px;top:" +
              Y0 +
              "px;width:" +
              W +
              "px;height:" +
              H +
              "px;z-index:7;pointer-events:none;visibility:visible;opacity:1;-webkit-mask-image:none;mask-image:none";
            sh.style.clipPath =
              "polygon(" +
              t
                .map(function (v) {
                  return v[0].toFixed(1) + "% " + v[1].toFixed(1) + "%";
                })
                .join(",") +
              ")";
            var mx = (t[0][0] + t[1][0] + t[2][0]) / 3,
              my = (t[0][1] + t[1][1] + t[2][1]) / 3,
              vx = ((mx - cx) / 50) * rnd(70, 150),
              vy = ((my - cy) / 50) * rnd(40, 90) - rnd(10, 40),
              rot = rnd(-70, 70),
              g = rnd(160, 260),
              gl = Math.random() < 0.35;
            if (gl)
              sh.style.filter =
                Math.random() < 0.5
                  ? "drop-shadow(3px 0 0 rgba(255,0,200,.9))"
                  : "drop-shadow(-3px 0 0 rgba(0,255,255,.9))";
            sh.style.transformOrigin = mx.toFixed(0) + "% " + my.toFixed(0) + "%";
            par.appendChild(sh);
            var kf = [];
            for (var k = 0; k <= 8; k++) {
              var tt = k / 8;
              kf.push({
                transform:
                  "translate(" +
                  (vx * tt).toFixed(1) +
                  "px," +
                  (vy * tt + g * tt * tt).toFixed(1) +
                  "px) rotate(" +
                  (rot * tt).toFixed(1) +
                  "deg) scale(" +
                  (1 - 0.25 * tt).toFixed(2) +
                  ")",
                opacity: tt < 0.55 ? 1 : 1 - (tt - 0.55) / 0.45,
              });
            }
            sh.animate(kf, {
              duration: rnd(1100, 1500),
              delay: rnd(0, 90),
              easing: "cubic-bezier(.15,.6,.4,1)",
              fill: "forwards",
            });
            setTimeout(function () {
              sh.remove();
            }, 1800);
          });
        }
      var fl = document.createElement("div");
      fl.style.cssText =
        "position:absolute;left:" +
        X0 +
        "px;top:" +
        Y0 +
        "px;width:" +
        W +
        "px;height:" +
        H +
        "px;z-index:9;pointer-events:none;border-radius:14px;background:radial-gradient(circle at " +
        cx +
        "% " +
        cy +
        "%,rgba(255,255,255,.9),rgba(0,255,255,.35) 30%,transparent 65%)";
      par.appendChild(fl);
      fl.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 420, fill: "forwards" });
      setTimeout(function () {
        fl.remove();
      }, 460);
      ck.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, fill: "forwards" });
      setTimeout(function () {
        ck.remove();
      }, 220);
      if (real) m.style.visibility = "hidden";
      else m.style.opacity = "0";
      setTimeout(function () {
        if (!real) m.remove();
      }, 1900);
    }, 560);
  }, ST);
}
