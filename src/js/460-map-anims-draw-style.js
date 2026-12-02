/* ===== card-draw style map animations: change of plans, reroll, mounting dread ===== */
function zoomCard(L, a, b, dur, dl, col, lines, fadeEnd) {
  var g = mfx(L, "g", {}),
    c = cardG(g, 0, 0, col);
  var dx = b[0] - a[0],
    dy = b[1] - a[1],
    ln = Math.hypot(dx, dy) || 1,
    ux = dx / ln,
    uy = dy / ln;
  if (lines) {
    for (var i = -1; i <= 1; i++) {
      var l = el(
        "line",
        {
          x1: -ux * 8 - uy * i * 4,
          y1: -uy * 8 + ux * i * 4,
          x2: -ux * (26 - Math.abs(i) * 6) - uy * i * 4,
          y2: -uy * (26 - Math.abs(i) * 6) + ux * i * 4,
          stroke: "#e8f6ff",
          "stroke-width": 1.4,
          "stroke-linecap": "round",
          "stroke-opacity": 0.85,
        },
        g,
      );
      g.insertBefore(l, c);
    }
  }
  g.setAttribute("transform", "translate(" + a[0] + " " + a[1] + ")");
  var st = null,
    ease = function (t) {
      return 1 - Math.pow(1 - t, 3);
    };
  g.style.opacity = 0;
  setTimeout(function () {
    g.style.opacity = 1;
    st = performance.now();
    (function f(now) {
      var t = Math.min(1, (now - st) / dur),
        e = ease(t);
      g.setAttribute("transform", "translate(" + (a[0] + dx * e).toFixed(1) + " " + (a[1] + dy * e).toFixed(1) + ")");
      if (lines)
        Array.prototype.forEach.call(g.querySelectorAll("line"), function (z) {
          z.setAttribute("stroke-opacity", (0.85 * (1 - t)).toFixed(2));
        });
      if (t < 1 && g.isConnected) requestAnimationFrame(f);
      else if (fadeEnd && g.animate) g.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: "forwards" });
    })(st);
  }, dl);
  return g;
}
function changePlans(L, me, far, col) {
  var s = far || 1,
    c = col || "#2e86c1",
    a1 = [me[0] - 150 * s, me[1] - 36 * s],
    a2 = [me[0] - 160 * s, me[1] + 14 * s],
    t1 = [me[0] - 7, me[1] - 18],
    t2 = [me[0] + 7, me[1] - 18];
  var g1 = zoomCard(L, a1, t1, 600, 0, c, 1),
    g2 = zoomCard(L, a2, t2, 600, 180, c, 1);
  setTimeout(function () {
    if (g1.animate) g1.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 500, fill: "forwards" });
    var g3 = zoomCard(L, t2, [me[0] + 170 * s, me[1] - 70 * s], 650, 0, c, 1, 1);
    g2.remove();
    setTimeout(function () {
      g3.remove();
      g1.remove();
    }, 900);
  }, 1500);
  setTimeout(function () {
    g1.remove();
    g2.remove();
  }, 3200);
}
function rerollFx(L, me, far, col) {
  var s = far || 1,
    c = col || "#f2f2f2",
    gs = [];
  for (var i = 0; i < 4; i++) {
    (function (i) {
      var a = -Math.PI / 2 + (i - 1.5) * 0.75,
        to = [me[0] + Math.cos(a) * 56 * s, me[1] + Math.sin(a) * 40 * s - 6],
        g = mfx(L, "g", {}),
        cd = cardG(g, me[0], me[1], c);
      try {
        cd.firstChild.setAttribute("fill", "#161a22");
      } catch (e) {}
      g.style.transformBox = "fill-box";
      g.style.transformOrigin = "center";
      gs.push(g);
      var dx = to[0] - me[0],
        dy = to[1] - me[1],
        rot = (i - 1.5) * 40;
      g.animate &&
        g.animate(
          [
            { transform: "translate(0,0) rotate(0) scale(.4)", opacity: 0 },
            {
              transform:
                "translate(" +
                (dx * 0.6).toFixed(1) +
                "px," +
                (dy * 0.6).toFixed(1) +
                "px) rotate(" +
                rot * 0.7 +
                "deg) scale(1.1)",
              opacity: 1,
              offset: 0.12,
            },
            {
              transform:
                "translate(" +
                (dx * 0.9).toFixed(1) +
                "px," +
                (dy * 0.9).toFixed(1) +
                "px) rotate(" +
                rot * 0.95 +
                "deg) scale(1.15)",
              opacity: 1,
              offset: 0.25,
            },
            {
              transform:
                "translate(" + dx.toFixed(1) + "px," + dy.toFixed(1) + "px) rotate(" + rot + "deg) scale(1.15)",
              opacity: 1,
              offset: 0.42,
            },
            {
              transform:
                "translate(" + dx.toFixed(1) + "px," + dy.toFixed(1) + "px) rotate(" + rot + "deg) scale(1.15)",
              opacity: 1,
              offset: 0.52,
              easing: "steps(6,jump-none)",
            },
            { transform: "translate(0,0) rotate(0) scale(.5)", opacity: 1, offset: 0.82 },
            { transform: "translate(0,0) scale(.3)", opacity: 0 },
          ],
          { duration: 2600, delay: i * 70, fill: "both" },
        );
      setTimeout(
        function () {
          if (!g.isConnected) return;
          g.style.filter = "drop-shadow(2px 0 0 rgba(255,0,200,.9)) drop-shadow(-2px 0 0 rgba(0,255,255,.9))";
          var n = 0,
            iv = setInterval(function () {
              if (++n > 8 || !g.isConnected) {
                clearInterval(iv);
                g.style.filter = "";
                return;
              }
              g.style.filter =
                n % 2
                  ? "drop-shadow(-3px 0 0 rgba(255,0,200,.9)) drop-shadow(3px 0 0 rgba(0,255,255,.9))"
                  : "drop-shadow(2px 0 0 rgba(255,0,200,.9)) drop-shadow(-2px 0 0 rgba(0,255,255,.9))";
            }, 90);
        },
        1350 + i * 70,
      );
    })(i);
  }
  for (var k = 0; k < 4; k++)
    (function (k) {
      setTimeout(
        function () {
          if (L.isConnected) flipNum(L, me[0] + rnd(-14, 14), me[1] - 10, 0);
        },
        1400 + k * 120,
      );
    })(k);
  setTimeout(function () {
    gs.forEach(function (g) {
      g.remove();
    });
  }, 2900);
}
function dreadFx(L, me, far, col) {
  var s = far || 1,
    c = col || "#8e44ad";
  [
    [-1, 0],
    [1, 250],
  ].forEach(function (q) {
    var a = [me[0] + q[0] * 120 * s, me[1] - 80 * s],
      g = mfx(L, "g", {}),
      cd = cardG(g, 0, 0, c);
    cd.setAttribute("transform", "translate(0 6)");
    for (var i = 0; i < 9; i++) {
      var f = el(
        "text",
        {
          x: rnd(-9, 9),
          y: rnd(-9, 1),
          "text-anchor": "middle",
          style: "font-size:" + (i % 3 ? 3.5 : 6) + "px;fill:#1b1b12",
        },
        g,
      );
      f.textContent = i % 3 ? "●" : "🪰";
      f.setAttribute("class", "dfo");
      f.style.animationDelay = (-rnd(0, 0.6)).toFixed(2) + "s";
      f.style.animationDuration = rnd(0.25, 0.45).toFixed(2) + "s";
    }
    var kf = [],
      N = 12;
    for (var k = 0; k <= N; k++) {
      var t = k / N,
        e = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2,
        x = a[0] + (me[0] - a[0]) * e + Math.sin(t * 9 + q[0]) * 7 * s * (1 - t),
        y = a[1] + (me[1] - 14 - a[1]) * e + Math.cos(t * 7) * 5 * s * (1 - t);
      kf.push({ transform: "translate(" + x.toFixed(1) + "px," + y.toFixed(1) + "px)", opacity: k === 0 ? 0 : 1 });
    }
    kf.push({ transform: "translate(" + me[0] + "px," + (me[1] - 8) + "px) scale(.3)", opacity: 0 });
    g.animate && g.animate(kf, { duration: 2400, delay: q[1], fill: "both", easing: "linear" });
    setTimeout(function () {
      g.remove();
      if (L.isConnected) fliesFx(L, me[0], me[1] - 8, 1400, 0, 8, 14);
    }, q[1] + 2400);
  });
}
/* Land swap: deed popup the same size as the truce treaty */
function deedPop(k, pl) {
  if (CUTIN) return;
  centerTreaty(k, pl, "Deed of Exchange", "🏞︎");
}
function centerGfx(fn, ms) {
  if (CUTIN) return;
  var w = document.createElement("div");
  w.className = "cftc";
  try {
    updSideVar();
  } catch (e) {}
  w.style.cssText =
    "position:fixed;left:var(--mapcx,50%);top:var(--mapcy,50%);width:0;height:0;z-index:81;pointer-events:none";
  document.body.appendChild(w);
  try {
    fn(w);
    var pw = w.lastElementChild;
    if (pw) pw.style.top = -pw.offsetHeight / 2 + "px";
  } catch (e) {}
  setTimeout(function () {
    w.remove();
  }, ms || 4300);
}
function centerTreaty(k, pl, ttl, sc) {
  var w = document.createElement("div");
  try {
    updSideVar();
  } catch (e) {}
  w.className = "cftc";
  w.style.cssText =
    "position:fixed;left:var(--mapcx,50%);top:var(--mapcy,50%);width:0;height:0;z-index:81;pointer-events:none";
  document.body.appendChild(w);
  try {
    trucePop(w, { offsetLeft: 45, offsetTop: 175 }, k, pl, ttl, sc);
    var pw = w.lastElementChild;
    if (pw) pw.style.top = -pw.offsetHeight / 2 + "px";
  } catch (e) {}
  setTimeout(function () {
    w.remove();
  }, 4300);
}
/* contract preview shared by Truce and Land Swap */
function pvContract(S, title, shake) {
  var g = pvG(S),
    pp = el("g", {}, g);
  el("rect", { x: 78, y: 26, width: 64, height: 50, rx: 2, fill: "#efdcae", stroke: "#a88b55" }, pp);
  var tt = el(
    "text",
    { x: 110, y: 36, "text-anchor": "middle", style: "font:700 6.5px Georgia,serif;fill:#5b3a12" },
    pp,
  );
  tt.textContent = title;
  [42, 47].forEach(function (y) {
    el("line", { x1: 84, y1: y, x2: 136, y2: y, stroke: "rgba(90,60,20,.3)", "stroke-width": 1 }, pp);
  });
  pp.style.transformBox = "fill-box";
  pp.style.transformOrigin = "center";
  pp.animate(
    [
      { transform: "translateY(14px) rotate(8deg)", opacity: 0 },
      { transform: "rotate(-3deg)", opacity: 1, offset: 0.12 },
      { transform: "rotate(-3deg)", opacity: 1, offset: 0.85 },
      { transform: "rotate(-3deg)", opacity: 0 },
    ],
    { duration: 3600, fill: "both" },
  );
  [
    [PV_BLUE, 56, 400],
    [PV_RED, 66, 1300],
  ].forEach(function (q) {
    var d = "M86 " + q[1] + " ";
    for (var j = 0; j < 6; j++) d += "q 2.5 " + (j % 2 ? -6 : 5) + " 5 " + (j % 2 ? -1 : 1) + " ";
    var p = el("path", { d: d, fill: "none", stroke: q[0], "stroke-width": 1.4, "stroke-linecap": "round" }, pp),
      L = p.getTotalLength ? p.getTotalLength() : 60;
    p.setAttribute("stroke-dasharray", L);
    p.animate([{ strokeDashoffset: L }, { strokeDashoffset: 0 }], { duration: 700, delay: q[2], fill: "both" });
  });
  var sl = el("circle", { cx: 132, cy: 66, r: 6, fill: "#c0392b", stroke: "#7b241c" }, pp);
  sl.style.transformBox = "fill-box";
  sl.style.transformOrigin = "center";
  sl.animate(
    [
      { transform: "scale(2.2)", opacity: 0 },
      { transform: "scale(2.2)", opacity: 0, offset: 0.7 },
      { transform: "scale(1)", opacity: 1 },
    ],
    { duration: 2300, fill: "both" },
  );
  if (shake) {
    shakeAbove(g, PV_C.A[0], PV_C.A[1], 2300);
    shakeAbove(g, PV_C.C[0], PV_C.C[1], 2450);
  }
  return g;
}
(function () {
  var B = PV_BLUE,
    R = PV_RED,
    A = PV_C.A,
    ALL = { A: B, B: B, C: B };
  PREVS["momentum-change-of-plans"] = {
    cells: ALL,
    cap: "A",
    toks: {},
    run: function (S) {
      changePlans(pvG(S), [A[0] + 8, A[1] + 6], 0.7);
      return 3400;
    },
    cap2: "Two Event cards zoom in to your capital, then one zooms off again.",
  };
  PREVS["fate-reroll"] = {
    cells: ALL,
    cap: "A",
    toks: {},
    run: function (S) {
      rerollFx(pvG(S), [PV_C.B[0], PV_C.B[1] + 14], 1);
      return 3300;
    },
    cap2: "Your hand is tossed out, then rewinds back as new Event cards.",
  };
  PREVS["undead-mounting-dread"] = {
    cells: ALL,
    cap: "B",
    toks: {},
    run: function (S) {
      dreadFx(pvG(S), [PV_C.B[0], PV_C.B[1] + 6], 0.6);
      return 4400;
    },
    cap2: "Flies carry two Event cards to your capital.",
  };
  PREVS["greed-land-swap"] = {
    cells: { A: B, B: "#4a4a52", C: R },
    cap: "A",
    cap3: "C",
    toks: {},
    run: function (S) {
      var g = pvContract(S, "Deed of Exchange", 1);
      setTimeout(function () {
        if (!S.svg.isConnected) return;
        var a = S.svg.querySelector('path[d="' + PV_SH.A + '"]'),
          c = S.svg.querySelector('path[d="' + PV_SH.C + '"]');
        if (a && c) {
          [a, c].forEach(function (p, i) {
            var col = i ? B : R;
            p.animate(
              [
                { fill: p.getAttribute("fill"), stroke: p.getAttribute("stroke") },
                { fill: col, stroke: col },
              ],
              { duration: 500, fill: "forwards" },
            );
          });
        }
      }, 2900);
      return 4400;
    },
    cap2: "Both rulers sign the deed, shake hands, and the lands change hands.",
  };
  PREVS["greed-truce"] = {
    cells: { A: B, B: "#4a4a52", C: R },
    cap: "A",
    cap3: "C",
    toks: {},
    run: function (S) {
      var g = pvContract(S, "Treaty of Truce", 0);
      ["A", "C"].forEach(function (k, i) {
        var h = el("text", { x: PV_C[k][0], y: PV_C[k][1] - 14, "text-anchor": "middle", style: "font-size:14px" }, g);
        h.textContent = "🤝";
        h.style.transformBox = "fill-box";
        h.style.transformOrigin = "center";
        h.animate(
          [
            { transform: "translateY(8px) scale(.4)", opacity: 0 },
            { transform: "translateY(8px) scale(.4)", opacity: 0, offset: 0.55 },
            { transform: "translateY(-2px) scale(1.1)", opacity: 1, offset: 0.7 },
            { transform: "translateY(-6px)", opacity: 1, offset: 0.85 },
            { transform: "translateY(-6px)", opacity: 0, offset: 0.95 },
            { opacity: 0 },
          ],
          { duration: 3400, delay: i * 150, fill: "both" },
        );
        setTimeout(function () {
          if (S.svg.isConnected) {
            var b = emojiBadge(g, PV_C[k][0] - 12, PV_C[k][1] - 18, "🤝");
            b.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 500, fill: "backwards" });
          }
        }, 3200);
      });
      return 5000;
    },
    cap2: "Both rulers sign the treaty, and a handshake marks each capital for the round.",
  };
  function tail(id, extra, fn) {
    var P = PREVS[id];
    if (!P) return;
    var r0 = P.run;
    P.run = function (S) {
      var d = r0(S) || 4000;
      try {
        fn(S, d);
      } catch (e) {}
      return d + extra;
    };
  }
  tail("greed-inflation", 1200, function (S, d) {
    setTimeout(function () {
      if (S.svg.isConnected) {
        var b = badgeG(pvG(S), PV_C.C[0] + 12, PV_C.C[1] - 18, "↑", "#ff5a4a");
        b.animate(
          [
            { opacity: 0, transform: "scale(.3)" },
            { opacity: 1, transform: "none" },
          ],
          { duration: 400, fill: "backwards" },
        );
      }
    }, d - 600);
  });
  tail("greed-market-crash", 1200, function (S, d) {
    setTimeout(function () {
      if (S.svg.isConnected)
        ["A", "C"].forEach(function (k) {
          var b = badgeG(pvG(S), PV_C[k][0] + 12, PV_C[k][1] - 18, "↓", "#ff5a4a");
          b.animate(
            [
              { opacity: 0, transform: "scale(.3)" },
              { opacity: 1, transform: "none" },
            ],
            { duration: 400, fill: "backwards" },
          );
        });
    }, d - 600);
  });
  tail("greed-bulk-order", 1200, function (S, d) {
    setTimeout(function () {
      if (S.svg.isConnected) {
        var b = emojiBadge(pvG(S), A[0] - 12, A[1] - 18, "📦");
        b.animate(
          [
            { opacity: 0, transform: "scale(.3)" },
            { opacity: 1, transform: "none" },
          ],
          { duration: 400, fill: "backwards" },
        );
      }
    }, d - 700);
  });
  tail("blood-boiling-blood", 1600, function (S, d) {
    setTimeout(function () {
      var t = S.tok.B && S.tok.B[1];
      if (t && S.svg.isConnected) {
        t.style.opacity = "";
        t.classList.add("bldup");
      }
    }, 1600);
  });
  tail("blood-blinding-blood", 1600, function (S, d) {
    setTimeout(function () {
      if (!S.svg.isConnected) return;
      Array.prototype.forEach.call(S.svg.querySelectorAll('circle[stroke="' + R + '"]'), function (c) {
        c.parentNode.classList.add("blddn");
      });
    }, 1600);
  });
  ["momentum-reflexes", "momentum-flanking-maneuvers"].forEach(function (id) {
    tail(id, 1400, function (S, d) {
      setTimeout(function () {
        if (!S.svg.isConnected) return;
        var x = PV_C.B[0] - (id === "momentum-reflexes" ? 0 : 9),
          y = PV_C.B[1] - (id === "momentum-reflexes" ? 18 : 22);
        var e = smallEye(pvG(S), x, y);
        e.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 400, fill: "backwards" });
      }, 2500);
    });
  });
  tail("undead-famine", 1600, function (S, d) {
    setTimeout(function () {
      if (S.svg.isConnected)
        ["A", "C"].forEach(function (k) {
          deadCrops(pvG(S), PV_C[k][0], PV_C[k][1] - 16);
        });
    }, 5300);
  });
})();
