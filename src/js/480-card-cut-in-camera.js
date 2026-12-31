/* ===== card "cut-in" camera: split-screen close-ups of the affected spaces ===== */
var CUTIN = 0,
  CUTSVG = null,
  CUTCUR = null,
  CUTDUR = {
    "greed-truce": 3800,
    "greed-land-swap": 4000,
    "undead-cannibalise": 4600,
    "undead-mounting-dread": 3600,
    "fate-reroll": 3000,
    "momentum-change-of-plans": 3200,
    "sleet-tsunami": 3600,
    "nature-verdant-growth": 3600,
    "blood-blood-gate": 3800,
    "greed-shared-wealth": 3600,
    "greed-treasure-broker": 3400,
    "undead-famine": 5200,
  };
function cutFocus(fx) {
  var k = fx.k,
    q = fx.q || {},
    cid = fx.cid,
    pts = [],
    others = actSeats().filter(function (o) {
      return o !== k;
    });
  function add(n, o) {
    n = +n;
    if (
      n >= 0 &&
      cells[n] &&
      !fogged(n) &&
      !pts.some(function (x) {
        return x.n === n;
      })
    )
      pts.push({ n: n, o: o });
  }
  function cap(o) {
    var n = homeIdx(o);
    if (n >= 0) add(n, o);
  }
  if (cid === "fate-counterspell") return [];
  if (cid === "greed-truce") {
    cap(k);
    cap(+q.pl);
  } else if (["fate-scry", "undead-poisoned-wells", "nature-locust-swarm", "greed-black-market"].indexOf(cid) >= 0) {
    cap(+q.pl);
    cap(k);
  } else if (typeof GSTEAL !== "undefined" && GSTEAL[cid]) {
    cap(k);
    (fx.gl || []).forEach(cap);
  } else if (cid === "greed-shared-wealth" || cid === "greed-treasure-broker") {
    cap(k);
    (fx.gw && fx.gw.length ? fx.gw : others).forEach(cap);
  } else if (cid === "undead-wither" || cid === "greed-inflation") others.forEach(cap);
  else if (cid === "undead-famine" || cid === "greed-market-crash") {
    cap(k);
    others.forEach(cap);
  } else if (cid === "greed-land-swap") {
    if (!fx.acc) return [];
    add(q.a, k);
    add(q.b, +q.pl);
  } else if (cid === "momentum-rapid-deployment")
    myCastleSpaces(k).forEach(function (n) {
      add(n, k);
    });
  else if (cid === "momentum-sprint") {
    var gs = {};
    G.units.forEach(function (u) {
      if (!u.dead && u.owner === k && u.def !== "castle" && cells[u.at]) gs[u.at] = (gs[u.at] || 0) + 1;
    });
    Object.keys(gs)
      .sort(function (a, b) {
        return gs[b] - gs[a];
      })
      .slice(0, 3)
      .forEach(function (n) {
        add(n, k);
      });
  } else {
    var hn = homeIdx(k),
      tgt = (fx.at || []).filter(function (n) {
        return n !== hn || (fx.aff || []).indexOf(n) >= 0;
      });
    (fx.aff || []).forEach(function (n) {
      add(n);
    });
    tgt.forEach(function (n) {
      add(n);
    });
    if (!pts.length)
      (fx.at || []).forEach(function (n) {
        add(n);
      });
    if (!pts.length) cap(k);
  }
  var cl = [];
  pts.forEach(function (p) {
    var c = cells[p.n].p,
      hit = cl.filter(function (g) {
        return Math.hypot(g.x - c[0], g.y - c[1]) < 90;
      })[0];
    if (hit) {
      hit.m.push(p);
      var xs = hit.m.map(function (m) {
          return cells[m.n].p[0];
        }),
        ys = hit.m.map(function (m) {
          return cells[m.n].p[1];
        });
      hit.x = (Math.min.apply(null, xs) + Math.max.apply(null, xs)) / 2;
      hit.y = (Math.min.apply(null, ys) + Math.max.apply(null, ys)) / 2;
      hit.w = Math.max.apply(null, xs) - Math.min.apply(null, xs);
      hit.h = Math.max.apply(null, ys) - Math.min.apply(null, ys);
    } else cl.push({ x: c[0], y: c[1], w: 0, h: 0, m: [p] });
  });
  return cl.slice(0, 3);
}
function cutLabel(g) {
  var o = null,
    n = g.m[0].n;
  g.m.forEach(function (m) {
    if (m.o) o = m.o;
  });
  if (!o) {
    var c = cells[n];
    if (c.owner && F[c.owner]) o = c.owner;
  }
  var nm = cells[n].name || "";
  if (o && F[o]) {
    var home = homeIdx(o) === n;
    return { t: F[o].name + (home ? "" : " · " + nm), c: F[o].c };
  }
  return { t: nm, c: "#c9a227" };
}
function cutClose(now) {
  var w = CUTCUR;
  CUTCUR = null;
  if (!w) return;
  if (now || !w.animate) {
    w.remove();
    return;
  }
  w.classList.add("out");
  setTimeout(function () {
    w.remove();
  }, 380);
}
function ctrFx(cx, cy, fn, ms, R) {
  if (reduceMo()) return;
  R = R || 70;
  var pxu = 1.6;
  try {
    var m = document.getElementById("map"),
      a = m.getScreenCTM().a;
    pxu = Math.max(2, Math.min(3.4, a * 2.3));
  } catch (e) {}
  var S = Math.round(2 * R * pxu),
    w = document.createElement("div");
  try {
    updSideVar();
  } catch (e) {}
  w.className = "ctrfx";
  w.style.cssText =
    "position:fixed;left:var(--mapcx,50%);top:var(--mapcy,50%);width:" +
    S +
    "px;height:" +
    S +
    "px;margin:" +
    -S / 2 +
    "px 0 0 " +
    -S / 2 +
    "px;z-index:81;pointer-events:none";
  var sv = document.createElementNS(NS, "svg");
  sv.setAttribute("viewBox", cx - R + " " + (cy - R) + " " + 2 * R + " " + 2 * R);
  sv.style.cssText = "width:100%;height:100%;overflow:visible";
  w.appendChild(sv);
  document.body.appendChild(w);
  var LB = el("g", {}, sv),
    LT = el("g", {}, sv);
  var oT = pfxTop,
    oP = polLayer,
    oST = window.setTimeout;
  function ST2(cb, t) {
    if (typeof cb !== "function") return oST(cb, t);
    var rest = Array.prototype.slice.call(arguments, 2);
    return oST(function () {
      var a1 = pfxTop,
        a2 = polLayer,
        a3 = window.setTimeout;
      pfxTop = function () {
        return LT;
      };
      polLayer = function () {
        return LB;
      };
      window.setTimeout = ST2;
      try {
        cb.apply(this, rest);
      } finally {
        pfxTop = a1;
        polLayer = a2;
        window.setTimeout = a3;
      }
    }, t);
  }
  pfxTop = function () {
    return LT;
  };
  polLayer = function () {
    return LB;
  };
  window.setTimeout = ST2;
  try {
    fn(LT, LB);
  } catch (e) {
  } finally {
    pfxTop = oT;
    polLayer = oP;
    window.setTimeout = oST;
  }
  oST(function () {
    w.remove();
  }, ms || 4800);
  return w;
}
function cutRun(fx, layerB, layerT, svg) {
  var oT = pfxTop,
    oP = polLayer,
    oST = window.setTimeout;
  function enter() {
    var sv = { t: pfxTop, p: polLayer, c: CUTIN, s: CUTSVG, st: window.setTimeout };
    CUTIN = 1;
    CUTSVG = svg;
    pfxTop = function () {
      return layerT;
    };
    polLayer = function () {
      return layerB;
    };
    window.setTimeout = ST2;
    return sv;
  }
  function leave(sv) {
    pfxTop = sv.t;
    polLayer = sv.p;
    CUTIN = sv.c;
    CUTSVG = sv.s;
    window.setTimeout = sv.st;
  }
  function ST2(cb, ms) {
    if (typeof cb !== "function") return oST(cb, ms);
    var rest = Array.prototype.slice.call(arguments, 2);
    return oST(function () {
      var sv = enter();
      try {
        cb.apply(this, rest);
      } finally {
        leave(sv);
      }
    }, ms);
  }
  var sv0 = enter();
  try {
    try {
      mapFx(fx);
    } catch (e) {}
    try {
      cardSpecial(fx);
    } catch (e) {}
    try {
      greedSpecial(fx);
    } catch (e) {}
    try {
      greedSpecial2(fx);
    } catch (e) {}
    try {
      natureSpecial(fx);
    } catch (e) {}
    try {
      mfsSpecial(fx);
    } catch (e) {}
  } finally {
    leave(sv0);
  }
}
var CUTIN_ON = false;
function cutIn(fx) {
  if (!CUTIN_ON) return;
  if (!fx || reduceMo() || !G || !UI || UI.screen !== "game") return;
  var foc = cutFocus(fx);
  if (!foc.length) return;
  var map = document.getElementById("map"),
    wrapEl = document.body;
  if (!map) return;
  cutClose(true);
  var src = [];
  Array.prototype.forEach.call(map.children, function (c, i) {
    if (c.tagName === "defs" || mlHides(c) || c.id === "pfx" || c.id === "pfxt" || c.classList.contains("rolls")) return;
    if (!c.id) c.id = "cmap" + i;
    src.push(c.id);
  });
  var c = cardById(fx.cid),
    dd = c && deckById(c.deck),
    col = dd && dd.color ? dd.color : "#c9a227",
    kc = F[fx.k] ? F[fx.k].c : "#c9a227";
  var w = document.createElement("div");
  w.id = "cutin";
  w.style.setProperty("--cc", col);
  w.style.setProperty("--kc", kc);
  var hd = mk("div", null, "cuthd");
  var sw = mk("i");
  sw.style.background = kc;
  hd.appendChild(sw);
  hd.appendChild(mk("span", (F[fx.k] ? F[fx.k].name + " plays " : "") + (c ? c.name : "a card")));
  w.appendChild(hd);
  var row = mk("div", null, "cutrow");
  w.appendChild(row);
  wrapEl.appendChild(w);
  CUTCUR = w;
  var cpe = document.getElementById("cpstack"),
    pr = cpe && !cpe.hidden ? cpe.getBoundingClientRect() : null;
  w.style.bottom = (pr && pr.height > 40 ? Math.max(innerHeight - pr.top + 34, 140) : 320) + "px";
  var PW = foc.length === 1 ? 320 : foc.length === 2 ? 230 : 180,
    PH = foc.length === 1 ? 190 : foc.length === 2 ? 160 : 140;
  foc.forEach(function (g, i) {
    var p = mk("div", null, "cutp");
    p.style.animationDelay = 120 + i * 110 + "ms";
    var sv = document.createElementNS(NS, "svg");
    var vw = Math.max(200, g.w + 120),
      vh = (vw * PH) / PW;
    if (g.h + 90 > vh) {
      vh = g.h + 90;
      vw = (vh * PW) / PH;
    }
    sv.setAttribute(
      "viewBox",
      (g.x - vw / 2).toFixed(1) + " " + (g.y - vh / 2 - 6).toFixed(1) + " " + vw.toFixed(1) + " " + vh.toFixed(1),
    );
    sv.setAttribute("preserveAspectRatio", "xMidYMid slice");
    sv.style.width = "min(" + PW + "px," + Math.floor(92 / foc.length) + "vw)";
    sv.style.aspectRatio = PW + "/" + PH;
    sv.style.height = "auto";
    var tokId = tokG && tokG.id,
      LB = null,
      LT = null;
    src.forEach(function (id) {
      if (id === tokId) {
        LB = el("g", {}, sv);
      }
      var u = document.createElementNS(NS, "use");
      u.setAttribute("href", "#" + id);
      sv.appendChild(u);
    });
    if (!LB) LB = el("g", {}, sv);
    mlCrop(sv, [g.x - vw, g.y - vh, 2 * vw, 2 * vh]);
    LT = el("g", {}, sv);
    var lab = cutLabel(g);
    g.m.forEach(function (m) {
      var cp = cells[m.n].p,
        ring = el(
          "circle",
          {
            cx: cp[0],
            cy: cp[1],
            r: 26,
            fill: "none",
            stroke: m.o && F[m.o] ? F[m.o].c : lab.c,
            "stroke-width": 2.2,
            class: "cutring",
          },
          LB,
        );
      ring.style.transformBox = "fill-box";
      ring.style.transformOrigin = "center";
    });
    p.appendChild(sv);
    var lb = mk("div", null, "cutlb");
    var s2 = mk("i");
    s2.style.background = lab.c;
    lb.appendChild(s2);
    lb.appendChild(mk("span", lab.t));
    p.appendChild(lb);
    row.appendChild(p);
    (function (sv, LB, LT) {
      setTimeout(
        function () {
          if (CUTCUR === w) cutRun(fx, LB, LT, sv);
        },
        260 + i * 110,
      );
    })(sv, LB, LT);
  });
  var D = (CUTDUR[fx.cid] || 3200) + 400;
  setTimeout(function () {
    if (CUTCUR === w) cutClose();
  }, D);
}

function updSideVar() {
  try {
    var sd = document.querySelector(".side"),
      r = document.documentElement,
      sl = innerWidth;
    if (sd && sd.offsetParent) {
      var sr = sd.getBoundingClientRect();
      if (sr.left > innerWidth * 0.3 && sr.top < innerHeight * 0.5) sl = sr.left;
    }
    r.style.setProperty("--sidel", sl + "px");
    var mw = document.querySelector(".mapwrap");
    if (mw && mw.offsetParent) {
      var mr = mw.getBoundingClientRect();
      r.style.setProperty("--mapl", Math.max(0, mr.left) + "px");
      r.style.setProperty("--mapt", Math.max(0, mr.top) + "px");
      r.style.setProperty("--mapcx", (mr.left + Math.min(mr.width, sl - mr.left) / 2).toFixed(0) + "px");
      r.style.setProperty("--mapcy", (mr.top + mr.height / 2).toFixed(0) + "px");
    }
    var hb = document.getElementById("handbar"),
      hh = 16;
    if (hb && !hb.hidden && sl < innerWidth) {
      var hr = hb.getBoundingClientRect();
      if (hr.height) hh = Math.max(16, innerHeight - hr.top + 12);
    }
    r.style.setProperty("--handh", hh + "px");
  } catch (e) {}
}
addEventListener("resize", updSideVar);
/* it also runs when the panel, map or hand changes: see 998-perf-start.js */

function cxAmb() {
  var ds = document.querySelectorAll(".cxdeck");
  if (!ds.length) return;
  Array.prototype.forEach.call(ds, function (det) {
    if (!det.offsetParent || reduceMo()) return;
    var r = det.getBoundingClientRect(),
      pn = det.closest(".hpnl") || document.body,
      pr = pn.getBoundingClientRect(),
      vt = Math.max(0, pr.top - r.top),
      vb = Math.min(det.clientHeight, pr.bottom - r.top);
    if (vb - vt < 30) return;
    var nsp = Math.max(1, Math.round((vb - vt) / 350));
    for (var si = 0; si < nsp; si++) {
      if (Math.random() > 0.45) continue;
      (function () {
        var k = det.dataset.dk;
        if (!k || k === "none") return;
        if (k === "chaos")
          k = ["blood", "greed", "nature", "momentum", "fate", "undead", "stars", "stone", "forge", "illusion", "spark", "sleet"][
            Math.floor(Math.random() * 12)
          ];
        var W = det.clientWidth,
          H = vb - vt,
          e = document.createElement("i");
        e.className = "cxa";
        det.appendChild(e);
        var x = rnd(10, W - 20),
          y = vt + rnd(10, Math.max(20, H - 30)),
          an = null,
          T = 2000;
        if (k === "blood") {
          e.className = "cxa cxdrip";
          e.style.left = x + "px";
          e.style.top = vt + rnd(0, Math.max(1, H * 0.6)) + "px";
          T = 2600;
          an = e.animate(
            [
              { height: "0px", opacity: 0 },
              { height: "6px", opacity: 1, offset: 0.15 },
              { height: rnd(30, 90).toFixed(0) + "px", opacity: 1, offset: 0.75 },
              { height: rnd(60, 110).toFixed(0) + "px", opacity: 0 },
            ],
            { duration: T, easing: "ease-in", fill: "both" },
          );
        } else if (k === "illusion") {
          e.className = "cxa cxsuit";
          e.textContent = ["♠", "♥", "♣", "♦"][Math.floor(Math.random() * 4)];
          e.style.color = /[♥♦]/.test(e.textContent) ? "#e0566f" : "#d8d0e8";
          e.style.left = x + "px";
          e.style.top = vt - 8 + "px";
          T = 3000;
          an = e.animate(
            [
              { transform: "translateY(0) rotate(0)", opacity: 0 },
              { opacity: 0.85, offset: 0.12 },
              {
                transform:
                  "translate(" +
                  (Math.random() * 40 - 20).toFixed(0) +
                  "px," +
                  (vb - vt + 8) +
                  "px) rotate(" +
                  (Math.random() * 540 - 270).toFixed(0) +
                  "deg)",
                opacity: 0.85,
                offset: 0.9,
              },
              { opacity: 0 },
            ],
            { duration: T, easing: "ease-in", fill: "both" },
          );
        } else if (k === "forge" || k === "spark") {
          e.className = "cxa cxspk";
          e.style.left = x + "px";
          e.style.top = vb - 6 + "px";
          T = 2400;
          var dxs = (Math.random() * 40 - 20).toFixed(0);
          an = e.animate(
            [
              { transform: "translate(0,0) scale(1)", opacity: 0 },
              { opacity: 1, offset: 0.1 },
              {
                transform: "translate(" + dxs + "px," + (-(vb - vt) * 0.6).toFixed(0) + "px) scale(.8)",
                opacity: 0.9,
                offset: 0.6,
              },
              {
                transform:
                  "translate(" + (dxs * 1.6).toFixed(0) + "px," + (-(vb - vt) * 0.95).toFixed(0) + "px) scale(.3)",
                opacity: 0,
              },
            ],
            { duration: T, easing: "ease-out", fill: "both" },
          );
        } else if (k === "stone") {
          e.className = "cxa cxpeb";
          e.style.left = x + "px";
          e.style.top = vt - 8 + "px";
          T = 2600;
          an = e.animate(
            [
              { transform: "translateY(0) rotate(0)", opacity: 0 },
              { opacity: 0.9, offset: 0.1 },
              {
                transform:
                  "translateY(" + (vb - vt + 10) + "px) rotate(" + (Math.random() * 400 - 200).toFixed(0) + "deg)",
                opacity: 0.9,
                offset: 0.92,
              },
              { opacity: 0 },
            ],
            { duration: T, easing: "cubic-bezier(.5,0,.9,.6)", fill: "both" },
          );
        } else if (k === "stars") {
          e.className = "cxa cxstar";
          e.textContent = "\u2726";
          e.style.left = x + "px";
          e.style.top = y + "px";
          T = 2000;
          an = e.animate(
            [
              { opacity: 0, transform: "scale(.2) rotate(0)" },
              { opacity: 0.95, transform: "scale(1.2) rotate(45deg)", offset: 0.35 },
              { opacity: 0.7, transform: "scale(.9) rotate(70deg) translateY(-4px)", offset: 0.7 },
              { opacity: 0, transform: "scale(.3) rotate(90deg) translateY(-10px)" },
            ],
            { duration: T, fill: "both" },
          );
        } else if (k === "fate") {
          e.className = "cxa cxnum";
          e.style.left = x + "px";
          e.style.top = y + "px";
          e.textContent = 1 + Math.floor(Math.random() * 20);
          T = 1600;
          var iv = setInterval(function () {
            e.textContent = 1 + Math.floor(Math.random() * 20);
          }, 70);
          setTimeout(function () {
            clearInterval(iv);
          }, T);
          an = e.animate(
            [
              { opacity: 0, transform: "translateY(4px)" },
              { opacity: 0.8, offset: 0.2 },
              { opacity: 0.8, offset: 0.7 },
              { opacity: 0, transform: "translateY(-16px)" },
            ],
            { duration: T, fill: "both" },
          );
        } else if (k === "nature") {
          e.className = "cxa cxemo";
          e.textContent = Math.random() < 0.5 ? "🍃" : "🌿";
          e.style.left = "-20px";
          e.style.top = y + "px";
          T = 4200;
          an = e.animate(
            [
              { transform: "translate(0,0) rotate(0)", opacity: 0 },
              { opacity: 0.85, offset: 0.1 },
              { transform: "translate(" + W * 0.5 + "px,24px) rotate(160deg)", offset: 0.5 },
              { transform: "translate(" + (W + 30) + "px,4px) rotate(340deg)", opacity: 0 },
            ],
            { duration: T, easing: "ease-in-out", fill: "both" },
          );
        } else if (k === "momentum") {
          e.className = "cxa cxln";
          e.style.left = W + "px";
          e.style.top = y + "px";
          e.style.width = rnd(60, 160) + "px";
          T = 700;
          an = e.animate(
            [
              { transform: "translateX(0)", opacity: 0 },
              { opacity: 0.9, offset: 0.2 },
              { transform: "translateX(" + -(W + 200) + "px)", opacity: 0 },
            ],
            { duration: T, easing: "cubic-bezier(.3,0,.7,1)", fill: "both" },
          );
        } else if (k === "greed") {
          e.className = "cxa cxcoin";
          e.style.left = x + "px";
          e.style.top = vt - 16 + "px";
          T = 1800;
          an = e.animate(
            [
              { transform: "translateY(0) rotateY(0)", opacity: 0 },
              { opacity: 0.9, offset: 0.15 },
              { transform: "translateY(" + (H * 0.7).toFixed(0) + "px) rotateY(900deg)", opacity: 0 },
            ],
            { duration: T, easing: "ease-in", fill: "both" },
          );
        } else if (k === "undead") {
          e.className = "cxa cxfly";
          e.style.left = x + "px";
          e.style.top = y + "px";
          T = 2200;
          var kf = [{ opacity: 0, transform: "translate(0,0)" }];
          for (var q = 1; q < 9; q++)
            kf.push({
              opacity: 0.9,
              transform: "translate(" + rnd(-40, 40).toFixed(0) + "px," + rnd(-26, 26).toFixed(0) + "px)",
            });
          kf.push({
            opacity: 0,
            transform: "translate(" + rnd(-60, 60).toFixed(0) + "px," + rnd(-40, 40).toFixed(0) + "px)",
          });
          an = e.animate(kf, { duration: T, easing: "linear", fill: "both" });
        }
        setTimeout(function () {
          e.remove();
        }, T + 60);
      })();
    }
  });
}
setInterval(function () {
  try {
    if (perfGame()) cxAmb();
  } catch (e) {}
}, 900);

var BTSEEN = null;
setInterval(function () {
  try {
    if (!perfGame()) return;
    var b = btCur(),
      key = b ? b.k + "|" + b.t : "";
    if (BTSEEN === null) {
      BTSEEN = key;
      return;
    }
    if (b && key !== BTSEEN) btFreeze();
    BTSEEN = key;
  } catch (e) {}
}, 250);
function btTrail(key, dur) {
  var L = polLayer();
  if (!L || reduceMo()) return;
  var t = tokG && tokG.querySelector('[data-tok="' + key + '"]');
  if (!t) return;
  var bx = +t.getAttribute("data-x"),
    by = +t.getAttribute("data-y"),
    t0 = performance.now(),
    lastT = 0;
  (function step(now) {
    var gl = glideFor(+key.split("|")[0], +key.split("|")[1], key.split("|").slice(2).join("|")),
      p = gl && now - gl.t0 < gl.dur * gqK() ? glidePos(gl, now) : null;
    if (p && now - lastT > 70) {
      lastT = now;
      var tk = tokG && tokG.querySelector('[data-tok="' + key + '"]');
      if (tk) {
        var c = tk.cloneNode(true);
        c.removeAttribute("data-tok");
        c.setAttribute("class", "btghost");
        c.getAnimations && 0;
        c.style.transform = "translate(" + p[0].toFixed(1) + "px," + p[1].toFixed(1) + "px)";
        c.style.animation = "none";
        L.appendChild(c);
        c.animate(
          [
            { opacity: 0.6, filter: "grayscale(0)" },
            { opacity: 0.45, filter: "grayscale(.75)", offset: 0.55 },
            { opacity: 0, filter: "grayscale(1)" },
          ],
          { duration: 1000, fill: "forwards" },
        );
        setTimeout(function () {
          c.remove();
        }, 1050);
      }
    }
    if (now - t0 < dur + 40) requestAnimationFrame(step);
  })(t0);
}
function btFreeze() {
  if (reduceMo()) return;
  var mw = document.querySelector(".mapwrap"),
    m = document.getElementById("map");
  if (!mw || !m) return;
  var ov = document.createElement("div");
  ov.className = "btov";
  ov.innerHTML = '<div class="btclock"><i class="bth"></i><i class="btm"></i></div><b>BULLET TIME</b>';
  document.body.appendChild(ov);
  m.animate(
    [
      { filter: "grayscale(0)" },
      { filter: "grayscale(.55)", offset: 0.3 },
      { filter: "grayscale(1) brightness(.88)", offset: 0.5 },
      { filter: "grayscale(1) brightness(.88)", offset: 0.8 },
      { filter: "grayscale(0)" },
    ],
    { duration: 2600, easing: "ease-in-out" },
  );
  var rp = document.createElement("i");
  rp.className = "btripple";
  document.body.appendChild(rp);
  rp.animate(
    [
      { transform: "translate(-50%,-50%) scale(.1)", opacity: 0.9 },
      { transform: "translate(-50%,-50%) scale(3)", opacity: 0 },
    ],
    { duration: 1300, delay: 1100, easing: "cubic-bezier(.2,.7,.4,1)", fill: "both" },
  );
  var hh = ov.querySelector(".bth"),
    mm = ov.querySelector(".btm");
  mm.animate(
    [
      { transform: "rotate(0)" },
      { transform: "rotate(720deg)", offset: 0.25 },
      { transform: "rotate(900deg)", offset: 0.45 },
      { transform: "rotate(940deg)", offset: 0.55 },
      { transform: "rotate(945deg)" },
    ],
    { duration: 2600, easing: "cubic-bezier(.2,.6,.4,1)", fill: "both" },
  );
  hh.animate(
    [{ transform: "rotate(0)" }, { transform: "rotate(60deg)", offset: 0.45 }, { transform: "rotate(80deg)" }],
    { duration: 2600, fill: "both" },
  );
  ov.animate(
    [
      { opacity: 0, scale: "1.3" },
      { opacity: 1, scale: "1", offset: 0.15 },
      { opacity: 1, offset: 0.75 },
      { opacity: 0 },
    ],
    { duration: 2600, fill: "both" },
  );
  setTimeout(function () {
    ov.remove();
    rp.remove();
  }, 2700);
}

(function () {
  var B = PV_BLUE,
    A = PV_C.A,
    Bc = PV_C.B,
    C = PV_C.C;
  PREVS["momentum-bullet-time"] = {
    cells: { A: B, B: B, C: PV_RED },
    cap: "A",
    toks: { C: [["🐺", "2×"]] },
    run: function (S) {
      var g = pvG(S),
        ck = el("g", {}, g);
      el("circle", { cx: 110, cy: 40, r: 18, fill: "rgba(8,20,32,.6)", stroke: "#85c1e9", "stroke-width": 2.5 }, ck);
      var hm = el(
        "line",
        { x1: 110, y1: 40, x2: 110, y2: 26, stroke: "#e8f6ff", "stroke-width": 2, "stroke-linecap": "round" },
        ck,
      );
      hm.style.transformBox = "view-box";
      hm.style.transformOrigin = "110px 40px";
      hm.animate(
        [
          { transform: "rotate(0)" },
          { transform: "rotate(720deg)", offset: 0.3 },
          { transform: "rotate(810deg)", offset: 0.5 },
          { transform: "rotate(815deg)" },
        ],
        { duration: 2600, fill: "both" },
      );
      ck.animate([{ opacity: 0 }, { opacity: 1, offset: 0.1 }, { opacity: 1, offset: 0.8 }, { opacity: 0 }], {
        duration: 2600,
        fill: "both",
      });
      S.svg.animate(
        [
          { filter: "none" },
          { filter: "saturate(.2) hue-rotate(170deg) brightness(.85)", offset: 0.4 },
          { filter: "saturate(.2) hue-rotate(170deg) brightness(.85)", offset: 0.85 },
          { filter: "none" },
        ],
        { duration: 3800 },
      );
      var t = pvTok(S, A[0], A[1] + 8, "🐴", "3×", B);
      S.tmp.push(t);
      var dx = Bc[0] - A[0],
        dy = Bc[1] - A[1];
      setTimeout(function () {
        if (!S.svg.isConnected) return;
        t.animate([{ transform: "translate(0,0)" }, { transform: "translate(" + dx + "px," + dy + "px)" }], {
          duration: 900,
          easing: "ease-in-out",
          fill: "forwards",
        });
        for (var i = 1; i <= 8; i++) {
          (function (i) {
            setTimeout(function () {
              if (!S.svg.isConnected) return;
              var f = i / 9,
                e = f < 0.5 ? 2 * f * f : 1 - Math.pow(-2 * f + 2, 2) / 2,
                gh = t.cloneNode(true);
              gh.setAttribute("class", "btghost");
              gh.style.transform = "translate(" + (dx * e).toFixed(1) + "px," + (dy * e).toFixed(1) + "px)";
              g.appendChild(gh);
              gh.animate([{ opacity: 0.55 }, { opacity: 0 }], { duration: 1000, fill: "forwards" });
            }, i * 100);
          })(i);
        }
      }, 1400);
      return 4000;
    },
    cap2: "Time freezes; your units move first, leaving after-images behind.",
  };
})();

(function () {
  var B = PV_BLUE,
    R = PV_RED,
    A = PV_C.A,
    Bc = PV_C.B,
    C = PV_C.C,
    P = PREVS,
    ALL = { A: B, B: B, C: B },
    BAT = { A: B, B: B, C: R },
    TWO = { A: B, B: "#4a4a52", C: R };
  function tk(S, p, ic, lb, col, dx) {
    return pvTok(S, p[0] + (dx || 0), p[1] + 4, ic, lb, col || B);
  }
  function bat(S, k) {
    var b = tk(S, PV_C[k], "⚔️", "2×", B, -9),
      r = tk(S, PV_C[k], "🐺", "", R, 9);
    var g = pvG(S),
      x = el("text", { x: PV_C[k][0], y: PV_C[k][1] - 12, "text-anchor": "middle", style: "font-size:9px" }, g);
    x.textContent = "⚔";
    return [b, r];
  }
  function pop(e, dl) {
    e.animate(
      [
        { opacity: 0, transform: "translateY(6px) scale(.6)" },
        { opacity: 1, transform: "none" },
      ],
      { duration: 500, delay: dl || 0, fill: "backwards", easing: "cubic-bezier(.2,.8,.3,1.3)" },
    );
    e.style.transformBox = "fill-box";
    e.style.transformOrigin = "center";
  }
  function later(S, ms, fn) {
    setTimeout(function () {
      if (S.svg.isConnected) fn();
    }, ms);
  }
  function jit(t, dl) {
    var kf = [];
    for (var j = 0; j < 10; j++) kf.push({ transform: "translate(" + (j % 2 ? 1.8 : -1.8) + "px,0)" });
    kf.push({ transform: "none" });
    t.animate(kf, { duration: 450, delay: dl });
  }
  P["fate-rewrite"] = {
    cells: BAT,
    cap: "A",
    toks: {},
    run: function (S) {
      bat(S, "B");
      var g = pvG(S),
        boxes = [];
      for (var i = 0; i < 3; i++) {
        var bx = el("g", {}, g),
          x = Bc[0] - 9 + (i - 1) * 17,
          y = Bc[1] - 24;
        el(
          "rect",
          { x: x - 7, y: y - 9, width: 14, height: 14, rx: 3, fill: "#1a1408", stroke: "#e8d6a0", "stroke-width": 0.9 },
          bx,
        );
        var tx = el(
          "text",
          { x: x, y: y + 2, "text-anchor": "middle", style: "font:700 9px system-ui,sans-serif;fill:#e8d6a0" },
          bx,
        );
        tx.textContent = "?";
        bx.style.transformBox = "fill-box";
        bx.style.transformOrigin = "center";
        boxes.push([bx, tx]);
      }
      var n = 0,
        iv = setInterval(function () {
          if (!S.svg.isConnected) {
            clearInterval(iv);
            return;
          }
          boxes.forEach(function (b) {
            b[1].textContent = String(1 + Math.floor(Math.random() * 6));
          });
          if (++n > 10) {
            clearInterval(iv);
            boxes.forEach(function (b, j) {
              b[0].animate(
                stepK([
                  { transform: "none" },
                  { transform: "translate(-2px,0) skewX(12deg)", offset: 0.15 },
                  { transform: "translate(2px,-1px)", offset: 0.3 },
                  { transform: "scale(1.4)", offset: 0.5 },
                  { transform: "translate(-1px,1px) scale(1.2)", offset: 0.7 },
                  { transform: "none" },
                ]),
                { duration: 700, delay: j * 90, easing: "linear" },
              );
            });
            var m = 0,
              iv2 = setInterval(function () {
                if (!S.svg.isConnected) {
                  clearInterval(iv2);
                  return;
                }
                boxes.forEach(function (b) {
                  b[1].textContent = String(1 + Math.floor(Math.random() * 6));
                });
                if (++m > 9) {
                  clearInterval(iv2);
                  boxes.forEach(function (b) {
                    b[1].textContent = "6";
                    b[0].firstChild.setAttribute("fill", "#2f6b1f");
                    b[0].firstChild.setAttribute("stroke", "#9fe07a");
                    b[1].style.fill = "#eaffd8";
                  });
                }
              }, 65);
          }
        }, 70);
      return 3200;
    },
    cap2: "A unit’s next roll glitches, and every one of its dice lands on its highest value.",
  };
  P["fate-rewind"] = {
    cells: { A: B, B: B, C: R },
    cap: "A",
    toks: {},
    run: function (S) {
      var t = pvTok(S, A[0], A[1] + 8, "🐴", "3×", B);
      S.tmp.push(t);
      var dx = Bc[0] - A[0],
        dy = Bc[1] - A[1];
      later(S, 300, function () {
        t.animate([{ transform: "translate(0,0)" }, { transform: "translate(" + dx + "px," + dy + "px)" }], {
          duration: 800,
          easing: "ease-in-out",
          fill: "forwards",
        });
      });
      later(S, 1700, function () {
        S.svg.classList.remove("glitch");
        void S.svg.getBoundingClientRect();
        S.svg.classList.add("glitch");
        t.style.opacity = 0;
        var n = pvTok(S, A[0], A[1] + 8, "🐴", "3×", B);
        n.animate(
          stepK([
            { opacity: 0 },
            { opacity: 0, offset: 0.3 },
            { opacity: 1, offset: 0.36 },
            { opacity: 0.1, offset: 0.44 },
            { opacity: 1, offset: 0.52 },
            { opacity: 0, offset: 0.6 },
            { opacity: 1, offset: 0.7 },
            { opacity: 0.4, offset: 0.8 },
            { opacity: 1 },
          ]),
          { duration: 900, easing: "linear", fill: "both" },
        );
        S.tmp.push(n);
        setTimeout(function () {
          S.svg.classList.remove("glitch");
        }, 750);
      });
      return 3600;
    },
    cap2: "The map glitches, and your units reappear where the Move phase began, free to move again.",
  };
  P["momentum-momentum"] = {
    cells: ALL,
    cap: "A",
    toks: { B: [["⚔️", "3×"]] },
    run: function (S) {
      var t = S.tok.B[0];
      jit(t, 300);
      later(S, 800, function () {
        var b = emojiBadge(pvG(S), Bc[0], Bc[1] - 16, "✊");
        pop(b);
      });
      return 3000;
    },
    cap2: "Your group surges forward and a fist marks it: it runs amok this turn.",
  };
  P["momentum-preemptive-strike"] = {
    cells: BAT,
    cap: "A",
    toks: {},
    run: function (S) {
      var q = bat(S, "B");
      jit(q[0], 300);
      later(S, 700, function () {
        var g = pvG(S),
          b = emojiBadge(g, Bc[0] - 9, Bc[1] - 15, "✨");
        pop(b);
        for (var i = 0; i < 6; i++) {
          var a = (i / 6) * 6.283,
            s = el(
              "text",
              { x: Bc[0] - 9, y: Bc[1] - 12, "text-anchor": "middle", style: "font-size:6px;fill:#ffe9a0" },
              g,
            );
          s.textContent = "✦";
          s.animate(
            [
              { transform: "translate(0,0) scale(.4)", opacity: 1 },
              {
                transform:
                  "translate(" + (Math.cos(a) * 14).toFixed(1) + "px," + (Math.sin(a) * 14).toFixed(1) + "px) scale(1)",
                opacity: 0,
              },
            ],
            { duration: 700, fill: "both", easing: "ease-out" },
          );
        }
      });
      return 3000;
    },
    cap2: "A sparkle marks your group: it strikes first in the next combat round.",
  };
  P["momentum-blink"] = {
    cells: ALL,
    cap: "A",
    toks: { B: [["🛡️", "3×"]] },
    run: function (S) {
      var g = pvG(S);
      for (var i = 0; i < 5; i++) {
        var y = Bc[1] - 22 + i * 8,
          p = el(
            "path",
            {
              d: "M" + (Bc[0] - 60) + " " + y + " q 22 -6 44 0 t 44 0",
              fill: "none",
              stroke: "rgba(220,240,255,.8)",
              "stroke-width": 1.4,
              "stroke-linecap": "round",
            },
            g,
          );
        var L = p.getTotalLength ? p.getTotalLength() : 90;
        p.setAttribute("stroke-dasharray", (L * 0.4).toFixed(0) + " " + L.toFixed(0));
        p.animate(
          [
            { strokeDashoffset: L * 0.4, opacity: 0 },
            { opacity: 1, offset: 0.2 },
            { strokeDashoffset: -L, opacity: 0 },
          ],
          { duration: 900, delay: 200 + i * 70, fill: "both", easing: "ease-in-out" },
        );
      }
      later(S, 900, function () {
        var b = emojiBadge(pvG(S), Bc[0], Bc[1] - 16, "💨");
        pop(b);
      });
      return 3000;
    },
    cap2: "A gust of wind sweeps through: your units gain Blink this turn.",
  };

  P["fate-future-sight"].cap2 = "From now on every Event card you draw is chosen: look at the top 3 of your deck, keep 1 and shuffle the rest back. You also see every other player’s move plans.";
  var bt = P["momentum-bullet-time"];
  if (bt) {
    var r0 = bt.run;
    bt.run = function (S) {
      var o = S.svg.animate;
      S.svg.animate = function (kf, op) {
        if (kf && kf.length && kf[1] && kf[1].filter && /hue-rotate\(170deg\)/.test(kf[1].filter))
          kf = [
            { filter: "grayscale(0)" },
            { filter: "grayscale(1) brightness(.88)", offset: 0.4 },
            { filter: "grayscale(1) brightness(.88)", offset: 0.85 },
            { filter: "grayscale(0)" },
          ];
        return o.call(this, kf, op);
      };
      var r;
      try {
        r = r0(S);
      } finally {
        S.svg.animate = o;
      }
      Array.prototype.forEach.call(S.fx.querySelectorAll('[stroke="#85c1e9"]'), function (e) {
        e.setAttribute("stroke", "#d5d8dc");
      });
      Array.prototype.forEach.call(S.fx.querySelectorAll('[fill="rgba(8,20,32,.6)"]'), function (e) {
        e.setAttribute("fill", "rgba(20,20,20,.6)");
      });
      var mo = new MutationObserver(function (ms) {
        ms.forEach(function (m) {
          Array.prototype.forEach.call(m.addedNodes, function (n) {
            if (n.getAttribute && n.getAttribute("class") === "btghost" && n.animate)
              n.animate([{ filter: "grayscale(0)" }, { filter: "grayscale(1)" }], { duration: 1000, fill: "forwards" });
          });
        });
      });
      mo.observe(S.fx, { childList: true, subtree: true });
      setTimeout(function () {
        mo.disconnect();
      }, r || 4000);
      return r;
    };
    bt.cap2 = "Time slows and the map fades to grey; your units move first, leaving after-images that drain to grey.";
  }
})();

(function () {
  var C = PV_C,
    P = PREVS;
  function ctr(id, ax, ay, k) {
    var p = P[id];
    if (!p || !p.run || p.__ctr) return;
    p.__ctr = 1;
    var r0 = p.run;
    p.run = function (S) {
      S.fx.setAttribute("transform", "translate(110 58) scale(" + k + ") translate(" + -ax + " " + -ay + ")");
      return r0(S);
    };
  }
  ctr("greed-bulk-order", C.B[0], C.B[1] + 6, 1.45);
  ctr("nature-forage", C.B[0], C.B[1] - 4, 1.4);
  ctr("nature-scavenge", C.B[0], C.B[1] - 4, 1.4);
  ctr("momentum-change-of-plans", C.A[0] + 8, C.A[1], 1.3);
  ctr("fate-omen", C.A[0], C.A[1] - 26, 1.6);
  ctr("fate-scry", C.C[0], C.C[1] - 26, 1.6);
  ctr("fate-reroll", C.B[0], C.B[1] + 6, 1.3);
  ctr("undead-cannibalise", C.B[0], C.B[1] + 2, 1.4);
  ctr("undead-mounting-dread", C.B[0], C.B[1], 1.3);
  P["undead-famine"] = {
    cells: { A: PV_BLUE, B: "#4a4a52", C: PV_RED },
    cap: "A",
    cap3: "C",
    toks: {},
    run: function (S) {
      S.fx.setAttribute("transform", "translate(110 58) scale(1.7) translate(-110 -58)");
      var g = pvG(S);
      cropsWither(g, 110, 58, 100, 1.6, 1.7);
      return 5600;
    },
    cap2: "The crops slowly wither and crumble to dust: no one earns income this turn.",
  };
  [
    ["fate-omen", "An eye snaps open as you glimpse your future."],
    ["momentum-change-of-plans", "Two Event cards zoom in, then one zooms off again."],
    ["undead-mounting-dread", "Flies carry two Event cards in to you."],
  ].forEach(function (q) {
    if (P[q[0]]) P[q[0]].cap2 = q[1];
  });
  var bt = P["momentum-bullet-time"];
  if (bt && !bt.__ctr) {
    bt.__ctr = 1;
    var b0 = bt.run;
    bt.run = function (S) {
      var r = b0(S);
      try {
        var ck = S.fx.querySelector('circle[r="18"]');
        if (ck && ck.parentNode) {
          var g = ck.parentNode;
          g.setAttribute("transform", "translate(110 58) scale(1.4) translate(-110 -40)");
        }
      } catch (e) {}
      return r;
    };
  }
})();

try {
  window.cardPreview = cardPreview;
} catch (e) {}
