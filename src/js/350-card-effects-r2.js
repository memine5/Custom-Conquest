/* ===== Card-specific effects (round 2) ===== */

function trucePop(box, cd, k, pl, ttl, sc) {
  var pw = mk("div", null, "cftreaty");
  pw.style.left = cd.offsetLeft - 150 + "px";
  pw.style.top = cd.offsetTop - 175 + "px";
  pw.innerHTML = "<b>" + (ttl || "Treaty of Truce") + '</b><i class="tl"></i><i class="tl s"></i><i class="tl"></i>';
  var names = [k, pl].filter(function (o) {
    return o && F[o];
  });
  names.forEach(function (o, i) {
    var row = mk("div", null, "tsig");
    var sv = document.createElementNS(NS, "svg");
    sv.setAttribute("viewBox", "0 0 120 26");
    var p = document.createElementNS(NS, "path");
    var d = "M4 18 ";
    for (var j = 0; j < 9; j++) {
      d += "q " + (5 + (j % 3)) + " " + (j % 2 ? -16 : 14) + " " + (10 + (j % 4)) + " " + (j % 2 ? -2 : 2) + " ";
    }
    p.setAttribute("d", d);
    p.setAttribute("fill", "none");
    p.setAttribute("stroke", F[o].c);
    p.setAttribute("stroke-width", "2");
    p.setAttribute("stroke-linecap", "round");
    sv.appendChild(p);
    row.appendChild(sv);
    row.appendChild(mk("small", F[o].name));
    pw.appendChild(row);
    setTimeout(function () {
      var L = p.getTotalLength ? p.getTotalLength() : 300;
      p.setAttribute("stroke-dasharray", L);
      p.animate([{ strokeDashoffset: L }, { strokeDashoffset: 0 }], {
        duration: 800,
        delay: i * 900,
        easing: "ease-in-out",
        fill: "both",
      });
      var qu = mk("i", "🪶", "cfquill");
      row.appendChild(qu);
      qu.animate(
        [
          { transform: "translate(0,0) rotate(-20deg)", opacity: 0 },
          { opacity: 1, offset: 0.1 },
          { transform: "translate(100px,-4px) rotate(10deg)", opacity: 1, offset: 0.9 },
          { transform: "translate(110px,-14px) rotate(20deg)", opacity: 0 },
        ],
        { duration: 900, delay: i * 900, fill: "both" },
      );
    }, 0);
  });
  var seal = mk("i", null, "cfseal");
  seal.textContent = sc || "⚖︎";
  pw.appendChild(seal);
  box.appendChild(pw);
  pw.animate(
    [
      { transform: "translate(40px,30px) rotate(14deg)", opacity: 0 },
      { transform: "rotate(5deg)", opacity: 1 },
    ],
    { duration: 450, easing: "cubic-bezier(.2,.9,.3,1.2)", fill: "both" },
  );
  seal.animate(
    [
      { transform: "scale(2.4) rotate(-30deg)", opacity: 0 },
      { transform: "scale(2.4) rotate(-30deg)", opacity: 0, offset: 0.6 },
      { transform: "scale(.9) rotate(-10deg)", opacity: 1, offset: 0.85 },
      { transform: "scale(1) rotate(-12deg)", opacity: 1 },
    ],
    { duration: 2600, fill: "both" },
  );
  pw.animate([{ opacity: 1 }, { opacity: 1, offset: 0.88 }, { opacity: 0 }], { duration: 4000, fill: "both" });
  setTimeout(function () {
    pw.remove();
  }, 4100);
}
var CFGLK = [
  { transform: "none", filter: "none" },
  {
    transform: "translate(-7px,2px) skewX(4deg)",
    filter:
      "saturate(1.5) contrast(1.15) drop-shadow(5px 0 0 rgba(255,0,200,.75)) drop-shadow(-5px 0 0 rgba(0,255,255,.75))",
    offset: 0.12,
  },
  {
    transform: "translate(6px,-3px)",
    filter: "invert(.12) drop-shadow(-6px 0 0 rgba(255,0,200,.7)) drop-shadow(6px 0 0 rgba(0,255,255,.7))",
    offset: 0.26,
  },
  { transform: "translate(-3px,0) skewX(-5deg)", filter: "hue-rotate(-60deg) contrast(1.6)", offset: 0.4 },
  { transform: "translate(9px,1px)", filter: "drop-shadow(7px 0 0 rgba(255,0,200,.75))", offset: 0.54 },
  { transform: "none", filter: "none", offset: 0.66 },
  { transform: "translate(-4px,-2px) skewX(2deg)", filter: "drop-shadow(-4px 0 0 rgba(0,255,255,.75))", offset: 0.8 },
  { transform: "none", filter: "none" },
];
var CFEDGE = [
  { boxShadow: "0 12px 40px rgba(0,0,0,.65)", borderColor: "#ffffff" },
  {
    boxShadow: "6px 0 0 rgba(255,0,200,.85),-6px 0 0 rgba(0,255,255,.85),0 12px 40px rgba(0,0,0,.65)",
    borderColor: "#ff7a1a",
    offset: 0.12,
  },
  {
    boxShadow: "-7px 2px 0 rgba(255,0,200,.85),7px -2px 0 rgba(0,255,255,.85),0 12px 40px rgba(0,0,0,.65)",
    borderColor: "#00ffff",
    offset: 0.26,
  },
  { boxShadow: "0 0 18px rgba(0,255,255,.75),0 12px 40px rgba(0,0,0,.65)", borderColor: "#ffffff", offset: 0.4 },
  {
    boxShadow: "9px 0 0 rgba(255,0,200,.85),-3px 0 0 rgba(0,255,255,.85),0 12px 40px rgba(0,0,0,.65)",
    borderColor: "#ff7a1a",
    offset: 0.54,
  },
  { boxShadow: "0 12px 40px rgba(0,0,0,.65)", offset: 0.66 },
  {
    boxShadow: "-5px 0 0 rgba(0,255,255,.85),5px 0 0 rgba(255,0,200,.85),0 12px 40px rgba(0,0,0,.65)",
    borderColor: "#00ffff",
    offset: 0.8,
  },
  { boxShadow: "0 12px 40px rgba(0,0,0,.65)" },
];

function stepK(a) {
  return a.map(function (k) {
    var o = { easing: "steps(1,end)" };
    for (var x in k) o[x] = k[x];
    return o;
  });
}
function glitchMap() {
  if (CUTIN) {
    var cs = CUTSVG;
    if (cs) {
      cs.classList.remove("glitch");
      void cs.getBoundingClientRect();
      cs.classList.add("glitch");
      setTimeout(function () {
        cs.classList.remove("glitch");
      }, 750);
    }
    return;
  }
  var w = document.querySelector(".mapwrap"),
    m = document.getElementById("map");
  if (!w || !m) return;
  m.classList.remove("glitch");
  void m.getBoundingClientRect();
  m.classList.add("glitch");
  var ov = mk("div", null, "glitchov");
  w.appendChild(ov);
  setTimeout(function () {
    m.classList.remove("glitch");
    ov.remove();
  }, 750);
}
function rewGlitch(at, k) {
  if (CUTIN || !tokG) return;
  [1050, 1500, 1950, 2400, 2850, 3300].forEach(function (t, j) {
    setTimeout(function () {
      if (!tokG) return;
      Array.prototype.forEach.call(tokG.querySelectorAll('[data-tok^="' + at + "|" + k + '|"]'), function (e) {
        e.animate(
          stepK([
            { transform: "translate(0,0)", opacity: 1, filter: "none" },
            {
              transform: "translate(-2px,1px)",
              opacity: 0.35,
              filter: "drop-shadow(2px 0 0 rgba(255,0,200,.9)) drop-shadow(-2px 0 0 rgba(0,255,255,.9))",
              offset: 0.2,
            },
            { transform: "translate(3px,-1px)", opacity: 1, offset: 0.4 },
            { transform: "translate(0,0)", opacity: 0.15, offset: 0.55 },
            {
              transform: "translate(-1px,0)",
              opacity: 1,
              filter: "drop-shadow(-2px 0 0 rgba(255,0,200,.9))",
              offset: 0.7,
            },
            { transform: "translate(0,0)", opacity: 1, filter: "none" },
          ]),
          { duration: j < 2 ? 420 : 300, easing: "linear" },
        );
      });
    }, t);
  });
}
function flickerTokens(at, k) {
  if (CUTIN) return;
  if (!tokG) return;
  Array.prototype.forEach.call(tokG.querySelectorAll('[data-tok^="' + at + "|" + k + '|"]'), function (t) {
    t.animate(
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
      { duration: 900, easing: "linear" },
    );
  });
}
function lightning(L, x, y) {
  var pts = [[x + rnd(-6, 6), y - 60]],
    cy = y - 60;
  while (cy < y - 4) {
    cy += rnd(7, 12);
    pts.push([x + rnd(-9, 9), Math.min(cy, y)]);
  }
  var d =
    "M" +
    pts
      .map(function (q) {
        return q[0].toFixed(1) + " " + q[1].toFixed(1);
      })
      .join(" L ");
  var g = mfx(L, "g", {});
  var glow = mfx(g, "path", {
      d: d,
      fill: "none",
      stroke: "#aee3ff",
      "stroke-width": 6,
      "stroke-opacity": 0.45,
      "stroke-linejoin": "round",
    }),
    bolt = mfx(g, "path", { d: d, fill: "none", stroke: "#fff", "stroke-width": 2.2, "stroke-linejoin": "round" });
  var fl = [
    { opacity: 0 },
    { opacity: 1, offset: 0.05 },
    { opacity: 0.2, offset: 0.15 },
    { opacity: 1, offset: 0.22 },
    { opacity: 0 },
  ];
  g.animate && g.animate(fl, { duration: 700, fill: "both" });
  setTimeout(function () {
    g.remove();
  }, 800);
}
function zombieHands(L, x, y) {
  for (var i = 0; i < 5; i++) {
    var h = mfx(L, "text", { x: x + (i - 2) * 9, y: y + 12, "text-anchor": "middle", style: "font-size:11px" }, "🖐️");
    h.style.transformBox = "fill-box";
    h.style.transformOrigin = "50% 100%";
    if (h.animate)
      h.animate(
        [
          { transform: "translateY(10px) scaleY(.2)", opacity: 0 },
          { transform: "translateY(0) scaleY(1)", opacity: 1, offset: 0.3 },
          { transform: "translateY(-2px) rotate(" + (i % 2 ? 8 : -8) + "deg)", opacity: 1, offset: 0.7 },
          { transform: "translateY(10px) scaleY(.2)", opacity: 0 },
        ],
        { duration: 1800, delay: i * 120, fill: "both" },
      );
    (function (e) {
      setTimeout(function () {
        e.remove();
      }, 2200);
    })(h);
  }
}
function cardSpecial(fx) {
  var L = polLayer();
  if (!L || !G) return;
  var cid = fx.cid;
  if (cid === "fate-rewind") {
    glitchMap();
    var rd = {};
    G.units.forEach(function (u) {
      if (u.owner === fx.k && !u.dead && u.mv && u.mv.ug && !u.moved) rd[u.at] = 1;
    });
    setTimeout(function () {
      Object.keys(rd).forEach(function (n) {
        flickerTokens(+n, fx.k);
      });
    }, 60);
  }
  if (cid === "fate-recall") {
    glitchMap();
    var ca = cells.findIndex(function (c) {
      return c.cap === fx.k;
    });
    if (ca >= 0)
      setTimeout(function () {
        flickerTokens(ca, fx.k);
      }, 60);
  }
  if (cid === "fate-unravel") {
    glitchMap();
    var src = fx.q && +fx.q.uat,
      ds = {};
    if (src >= 0 && cells[src])
      G.units.forEach(function (u) {
        if (hasSt(u,"Unravelled") && !u.dead && u.mv && u.mv.ug && u.mv.r[0] === src) ds[u.at + "|" + u.owner] = 1;
      });
    setTimeout(function () {
      Object.keys(ds).forEach(function (d) {
        var q = d.split("|");
        flickerTokens(+q[0], +q[1]);
      });
    }, 60);
  }
  if (cid === "greed-truce") {
    var pl = fx.q && +fx.q.pl;
    [fx.k, pl].forEach(function (o, i) {
      var ca = homeIdx(o);
      if (ca < 0 || fogged(ca)) return;
      var c = cells[ca],
        t = mfx(L, "text", { x: c.p[0], y: c.p[1] - 10, "text-anchor": "middle", style: "font-size:20px" }, "🤝");
      if (t.animate)
        t.animate(
          [
            { transform: "translateY(8px) scale(.4)", opacity: 0 },
            { transform: "translateY(-6px) scale(1.1)", opacity: 1, offset: 0.3 },
            { transform: "translateY(-10px) scale(1)", opacity: 1, offset: 0.75 },
            { transform: "translateY(-22px)", opacity: 0 },
          ],
          { duration: 2600, delay: i * 300, fill: "both" },
        );
      setTimeout(function () {
        t.remove();
      }, 3100);
    });
  }
  if (cid === "nature-summon-storm") {
    (fx.at || []).forEach(function (n) {
      if (!cells[n] || fogged(n)) return;
      var p = cells[n].p;
      lightning(L, p[0], p[1]);
      setTimeout(function () {
        lightning(L, p[0] + 8, p[1]);
      }, 380);
      setTimeout(function () {
        lightning(L, p[0] - 6, p[1]);
      }, 900);
    });
  }
  if (cid === "undead-zombie-horde") {
    (fx.at || []).forEach(function (n) {
      if (cells[n] && !fogged(n)) zombieHands(L, cells[n].p[0], cells[n].p[1]);
    });
  }
}
/* sprint trails and root bridges, attached to movement glides */
function sprintOn(o) {
  var f = G && G.fx;
  return !!(f && f.spr && f.spr[o] === G.turn);
}
function tokPos(key) {
  var t = tokG && tokG.querySelector('[data-tok="' + key + '"]');
  if (!t) return null;
  var c = t.querySelector("circle");
  if (!c) return null;
  var r = c.getBoundingClientRect(),
    m = document.getElementById("map");
  if (!r.width) return null;
  var pt = m.createSVGPoint();
  pt.x = r.left + r.width / 2;
  pt.y = r.top + r.height / 2;
  var q = pt.matrixTransform(m.getScreenCTM().inverse());
  return [q.x, q.y];
}
function sprintTrail(key, o, dur) {
  var L = polLayer();
  if (!L || reduceMo()) return;
  var t0 = performance.now(),
    last = null,
    col = F[o] ? F[o].c : "#fff";
  (function step(now) {
    var p = tokPos(key);
    if (p) {
      if (last && Math.hypot(p[0] - last[0], p[1] - last[1]) > 1.5) {
        var c = mfx(L, "circle", { cx: p[0], cy: p[1], r: 10, fill: col, "fill-opacity": 0.4 });
        c.animate &&
          c.animate(
            [
              { opacity: 1, r: 10 },
              { opacity: 0, r: 5 },
            ],
            { duration: 420, fill: "both" },
          );
        (function (e) {
          setTimeout(function () {
            e.remove();
          }, 450);
        })(c);
        var dx = p[0] - last[0],
          dy = p[1] - last[1],
          ln = Math.hypot(dx, dy) || 1;
        for (var i = -1; i <= 1; i++) {
          var ox = (-dy / ln) * i * 6,
            oy = (dx / ln) * i * 6,
            s = mfx(L, "line", {
              x1: p[0] + ox - (dx / ln) * 6,
              y1: p[1] + oy - (dy / ln) * 6,
              x2: p[0] + ox - (dx / ln) * (26 + Math.abs(i) * -8),
              y2: p[1] + oy - (dy / ln) * (26 + Math.abs(i) * -8),
              stroke: "#e8f6ff",
              "stroke-width": 1.6,
              "stroke-linecap": "round",
            });
          s.animate && s.animate([{ opacity: 0.85 }, { opacity: 0 }], { duration: 260, fill: "both" });
          (function (e) {
            setTimeout(function () {
              e.remove();
            }, 280);
          })(s);
        }
      }
      last = p;
    }
    if (now - t0 < dur + 60) requestAnimationFrame(step);
  })(t0);
}
function rootBridge(r, dur) {
  var L = polLayer();
  if (!L || reduceMo()) return;
  for (var i = 1; i < r.length - 1; i++) {
    var c = cells[r[i]];
    if (!c || !c.sea) continue;
    var a = cells[r[i - 1]].p,
      b = c.p,
      e = cells[r[i + 1]].p,
      s = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2],
      t = [(b[0] + e[0]) / 2, (b[1] + e[1]) / 2];
    s = [a[0] + (b[0] - a[0]) * 0.35, a[1] + (b[1] - a[1]) * 0.35];
    t = [e[0] + (b[0] - e[0]) * 0.35, e[1] + (b[1] - e[1]) * 0.35];
    var g = mfx(L, "g", {}),
      dl = (dur * (i - 0.6)) / (r.length - 1);
    for (var j = 0; j < 5; j++) {
      var off = (j - 2) * 3.2,
        mx = b[0] + rnd(-3, 3),
        my = b[1] + off + rnd(-2, 2),
        d =
          "M" +
          s[0].toFixed(1) +
          " " +
          (s[1] + off).toFixed(1) +
          " Q" +
          mx.toFixed(1) +
          " " +
          my.toFixed(1) +
          " " +
          t[0].toFixed(1) +
          " " +
          (t[1] + off).toFixed(1),
        p = mfx(g, "path", {
          d: d,
          fill: "none",
          stroke: j % 2 ? "#6e4b2a" : "#8b5e34",
          "stroke-width": j % 3 ? 3.4 : 4.4,
          "stroke-linecap": "round",
        });
      var Lg = p.getTotalLength ? p.getTotalLength() : 80;
      p.setAttribute("stroke-dasharray", Lg);
      p.animate &&
        p.animate([{ strokeDashoffset: Lg }, { strokeDashoffset: 0 }], {
          duration: 420,
          delay: Math.max(0, dl - 260) + j * 40,
          easing: "ease-out",
          fill: "both",
        });
    }
    for (var k = 0; k < 4; k++) {
      var tt = (k + 1) / 5,
        lx = s[0] + (t[0] - s[0]) * tt,
        ly = s[1] + (t[1] - s[1]) * tt,
        lf = mfx(g, "ellipse", { cx: lx + rnd(-2, 2), cy: ly + rnd(-6, 6), rx: 3.2, ry: 1.6, fill: "#2ecc71" });
      lf.animate &&
        lf.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, delay: Math.max(0, dl) + k * 60, fill: "both" });
    }
    g.animate &&
      g.animate([{ opacity: 1 }, { opacity: 1, offset: 0.8 }, { opacity: 0 }], { duration: dur + 2400, fill: "both" });
    (function (e) {
      setTimeout(function () {
        e.remove();
      }, dur + 2500);
    })(g);
  }
}
function glideFx(u, m, dur) {
  try {
    if (m.tp || m.rf || m.rt || m.ug) return;
    var key = u.at + "|" + u.owner + "|" + u.def;
    if (sprintOn(u.owner) || m.spd || u.fl === G.turn || hasSt(u,"Driven") || hasSt(u,"Slippery"))
      setTimeout(function () {
        sprintTrail(key, u.owner, dur);
      }, 20);
    if (btOn(u.owner))
      setTimeout(function () {
        btTrail(key, dur);
      }, 20);
    if (
      hasSt(u,"Bridging") &&
      m.r.some(function (n) {
        return cells[n] && cells[n].sea;
      })
    )
      rootBridge(m.r, dur);
  } catch (e) {}
}
