/* ===== Nature & misc effects (round 3) ===== */
function cardG(L, x, y, col) {
  var g = el("g", {}, L);
  el(
    "rect",
    {
      x: x - 5,
      y: y - 7,
      width: 10,
      height: 14,
      rx: 1.5,
      fill: "#2a1f10",
      stroke: col || "#e8c06a",
      "stroke-width": 1.2,
    },
    g,
  );
  el(
    "rect",
    {
      x: x - 3,
      y: y - 5,
      width: 6,
      height: 10,
      rx: 1,
      fill: "none",
      stroke: col || "#e8c06a",
      "stroke-width": 0.6,
      "stroke-opacity": 0.6,
    },
    g,
  );
  var t = el(
    "text",
    { x: x, y: y + 2.2, "text-anchor": "middle", style: "font-size:5px;fill:" + (col || "#e8c06a") },
    g,
  );
  t.textContent = "✦";
  return g;
}
function flyArc(e, a, b, dur, dl, lift, spin) {
  var dx = b[0] - a[0],
    dy = b[1] - a[1],
    h = lift !== undefined ? lift : Math.min(70, Math.hypot(dx, dy) * 0.4) + 10;
  e.style.transformBox = "fill-box";
  e.style.transformOrigin = "center";
  if (e.animate)
    e.animate(
      [
        { transform: "translate(0,0) rotate(0) scale(.4)", opacity: 0 },
        { transform: "translate(0,0) rotate(0) scale(1.1)", opacity: 1, offset: 0.1 },
        {
          transform:
            "translate(" +
            (dx * 0.5).toFixed(1) +
            "px," +
            (dy * 0.5 - h).toFixed(1) +
            "px) rotate(" +
            (spin || 0) / 2 +
            "deg) scale(1.3)",
          opacity: 1,
          offset: 0.5,
        },
        {
          transform:
            "translate(" + dx.toFixed(1) + "px," + dy.toFixed(1) + "px) rotate(" + (spin || 0) + "deg) scale(1)",
          opacity: 1,
          offset: 0.9,
        },
        { transform: "translate(" + dx.toFixed(1) + "px," + dy.toFixed(1) + "px) scale(.8)", opacity: 0 },
      ],
      { duration: dur, delay: dl, easing: "ease-in-out", fill: "both" },
    );
}
function bushG(L, x, y, dl, dur) {
  var g = el("g", {}, L),
    t = el("text", { x: x, y: y + 6, "text-anchor": "middle", style: "font-size:20px" }, g);
  t.textContent = "🌳";
  g.style.transformBox = "fill-box";
  g.style.transformOrigin = "50% 100%";
  if (g.animate)
    g.animate(
      [
        { transform: "scale(0)", opacity: 0 },
        { transform: "scale(1.15)", opacity: 1, offset: 0.1 },
        { transform: "scale(1)", offset: 0.16 },
        { transform: "rotate(-8deg)", offset: 0.24 },
        { transform: "rotate(8deg)", offset: 0.32 },
        { transform: "rotate(-6deg)", offset: 0.38 },
        { transform: "rotate(0)", opacity: 1, offset: 0.85 },
        { transform: "scale(.6)", opacity: 0 },
      ],
      { duration: dur || 2800, delay: dl || 0, fill: "both" },
    );
  for (var i = 0; i < 7; i++) {
    var lf = el("text", { x: x, y: y, "text-anchor": "middle", style: "font-size:7px" }, L);
    lf.textContent = pk(["🍃", "🍂"]);
    lf.style.transformBox = "fill-box";
    lf.style.transformOrigin = "center";
    var a = rnd(-2.8, -0.3);
    lf.animate &&
      lf.animate(
        [
          { transform: "translate(0,0)", opacity: 0 },
          { transform: "translate(0,0)", opacity: 0, offset: 0.3 },
          {
            transform:
              "translate(" +
              (Math.cos(a) * 20).toFixed(1) +
              "px," +
              (Math.sin(a) * 16).toFixed(1) +
              "px) rotate(200deg)",
            opacity: 1,
            offset: 0.6,
          },
          {
            transform:
              "translate(" +
              (Math.cos(a) * 26).toFixed(1) +
              "px," +
              (Math.sin(a) * 8 + 8).toFixed(1) +
              "px) rotate(320deg)",
            opacity: 0,
          },
        ],
        { duration: 1800, delay: (dl || 0) + 300, fill: "both" },
      );
    (function (z) {
      setTimeout(
        function () {
          z.remove();
        },
        (dl || 0) + 2200,
      );
    })(lf);
  }
  setTimeout(
    function () {
      g.remove();
    },
    (dl || 0) + (dur || 2800) + 100,
  );
  return g;
}
/* DOM card flight into the hand bar */
function domCardsToHand(mapPt, n, mine, col, scr) {
  if (CUTIN) return;
  var m = document.getElementById("map");
  if (!m) return;
  var pt = m.createSVGPoint();
  pt.x = mapPt[0];
  pt.y = mapPt[1];
  var s = scr || pt.matrixTransform(m.getScreenCTM()),
    hb = document.getElementById("handbar"),
    hr = hb && !hb.hidden ? hb.getBoundingClientRect() : null;
  for (var i = 0; i < n; i++) {
    var c = document.createElement("div");
    c.className = "flycard";
    c.style.borderColor = col || "#27ae60";
    c.innerHTML = "<i>✦</i>";
    c.style.left = s.x + "px";
    c.style.top = s.y + "px";
    fxRoot().appendChild(c);
    var tx = mine && hr ? hr.left + 60 + i * 90 - s.x : rnd(-60, 60),
      ty = mine && hr ? hr.top + 30 - s.y : -120;
    c.animate(
      [
        { transform: "translate(-50%,-50%) scale(.2) rotate(0)", opacity: 0 },
        {
          transform:
            "translate(-50%,-50%) translate(" +
            rnd(-30, 30).toFixed(0) +
            "px,-50px) scale(1.2) rotate(" +
            (i ? 20 : -20) +
            "deg)",
          opacity: 1,
          offset: 0.3,
        },
        {
          transform:
            "translate(-50%,-50%) translate(" +
            tx.toFixed(0) +
            "px," +
            ty.toFixed(0) +
            "px) scale(1) rotate(" +
            (i ? 380 : -380) +
            "deg)",
          opacity: 1,
          offset: 0.92,
        },
        {
          transform: "translate(-50%,-50%) translate(" + tx.toFixed(0) + "px," + ty.toFixed(0) + "px) scale(.6)",
          opacity: 0,
        },
      ],
      { duration: 1300, delay: 500 + i * 260, easing: "cubic-bezier(.3,.6,.4,1)", fill: "both" },
    );
    (function (z) {
      setTimeout(
        function () {
          z.remove();
        },
        2200 + i * 260,
      );
    })(c);
  }
}
function riseShip(L, x, y, dl) {
  for (var i = 0; i < 3; i++) {
    var r = el(
      "ellipse",
      { cx: x, cy: y + 8, rx: 3, ry: 1.2, fill: "none", stroke: "#aee3ff", "stroke-width": 1.2 },
      L,
    );
    r.animate &&
      r.animate(
        [
          { rx: 3, ry: 1.2, opacity: 0.9 },
          { rx: 24, ry: 8, opacity: 0 },
        ],
        { duration: 1100, delay: dl + i * 300, fill: "both" },
      );
    (function (z) {
      setTimeout(
        function () {
          z.remove();
        },
        dl + 1500 + i * 300,
      );
    })(r);
  }
  for (var j = 0; j < 10; j++) {
    var a = rnd(-2.9, -0.25),
      d = el("circle", { cx: x, cy: y + 6, r: rnd(1, 2), fill: "#d6f1ff" }, L);
    d.animate &&
      d.animate(
        [
          { transform: "translate(0,0)", opacity: 0 },
          { transform: "translate(0,0)", opacity: 1, offset: 0.05 },
          {
            transform: "translate(" + (Math.cos(a) * 16).toFixed(1) + "px," + (Math.sin(a) * 20).toFixed(1) + "px)",
            opacity: 1,
            offset: 0.5,
          },
          { transform: "translate(" + (Math.cos(a) * 22).toFixed(1) + "px,8px)", opacity: 0 },
        ],
        { duration: 1000, delay: dl + 500 + j * 40, fill: "both" },
      );
    (function (z) {
      setTimeout(function () {
        z.remove();
      }, dl + 1700);
    })(d);
  }
}
function waveFx(L, a, b, dl) {
  var dx = b[0] - a[0],
    dy = b[1] - a[1],
    ang = (Math.atan2(dy, dx) * 180) / Math.PI,
    g = el("g", { transform: "translate(" + a[0] + " " + a[1] + ") rotate(" + ang.toFixed(0) + ")" }, L),
    w = el("g", {}, g);
  el(
    "path",
    {
      d: "M-4 -16 Q 10 -10 6 0 Q 10 10 -4 16 Q 4 0 -4 -16 Z",
      fill: "#2e86c1",
      "fill-opacity": 0.85,
      stroke: "#d6f1ff",
      "stroke-width": 1.4,
    },
    w,
  );
  el(
    "path",
    {
      d: "M2 -14 Q 14 -8 10 0 Q 14 8 2 14",
      fill: "none",
      stroke: "#ffffff",
      "stroke-width": 1.6,
      "stroke-linecap": "round",
    },
    w,
  );
  var dist = Math.hypot(dx, dy);
  w.animate &&
    w.animate(
      [
        { transform: "translateX(0) scaleY(.3)", opacity: 0 },
        { transform: "translateX(" + (dist * 0.2).toFixed(0) + "px) scaleY(1)", opacity: 1, offset: 0.25 },
        { transform: "translateX(" + (dist * 0.85).toFixed(0) + "px) scaleY(1.25)", opacity: 1, offset: 0.75 },
        { transform: "translateX(" + (dist * 1.1).toFixed(0) + "px) scaleY(.6)", opacity: 0 },
      ],
      { duration: 1200, delay: dl, easing: "ease-in", fill: "both" },
    );
  for (var i = 0; i < 8; i++) {
    var sp = el("circle", { cx: b[0], cy: b[1], r: rnd(1, 2.2), fill: "#d6f1ff" }, L),
      aa = rnd(0, 6.28);
    sp.animate &&
      sp.animate(
        [
          { transform: "translate(0,0)", opacity: 0 },
          { transform: "translate(0,0)", opacity: 0, offset: 0.6 },
          {
            transform:
              "translate(" + (Math.cos(aa) * 16).toFixed(1) + "px," + (Math.sin(aa) * 12 - 6).toFixed(1) + "px)",
            opacity: 1,
            offset: 0.8,
          },
          { opacity: 0 },
        ],
        { duration: 1500, delay: dl, fill: "both" },
      );
    (function (z) {
      setTimeout(function () {
        z.remove();
      }, dl + 1600);
    })(sp);
  }
  setTimeout(function () {
    g.remove();
  }, dl + 1300);
}
function bushBurst(L, x, y, toks) {
  bushG(L, x, y, 0, 2600);
  (toks || []).forEach(function (t, i) {
    var tx = +t.getAttribute("data-x"),
      ty = +t.getAttribute("data-y");
    if (!isFinite(tx)) return;
    t.animate &&
      t.animate(
        [
          { transform: "translate(" + (x - tx).toFixed(1) + "px," + (y - ty).toFixed(1) + "px) scale(.2)", opacity: 0 },
          {
            transform: "translate(" + (x - tx).toFixed(1) + "px," + (y - ty).toFixed(1) + "px) scale(.2)",
            opacity: 0,
            offset: 0.35,
          },
          {
            transform:
              "translate(" + ((x - tx) * 0.3).toFixed(1) + "px," + ((y - ty) * 0.3 - 14).toFixed(1) + "px) scale(1.2)",
            opacity: 1,
            offset: 0.7,
          },
          { transform: "none", opacity: 1 },
        ],
        { duration: 1400, delay: i * 120, easing: "ease-out", fill: "backwards" },
      );
  });
}
function thornsFx(L, n, dl) {
  var c = cells[n];
  if (!c) return;
  var g = el("g", {}, L),
    x = c.p[0],
    y = c.p[1];
  for (var i = 0; i < 7; i++) {
    var a = (i / 7) * 6.283 + rnd(-0.3, 0.3),
      len = rnd(16, 26),
      d = "M" + x + " " + (y + 4),
      px = x,
      py = y + 4;
    for (var j = 1; j <= MAXP; j++) {
      var t = j / 4,
        nx = x + Math.cos(a) * len * t + Math.sin(j * 1.7 + i) * 3,
        ny = y + 4 + Math.sin(a) * len * t * 0.75 + Math.cos(j * 1.3 + i) * 3;
      d +=
        " Q" +
        ((px + nx) / 2 + rnd(-3, 3)).toFixed(1) +
        " " +
        ((py + ny) / 2 + rnd(-3, 3)).toFixed(1) +
        " " +
        nx.toFixed(1) +
        " " +
        ny.toFixed(1);
      var sp = el(
        "path",
        {
          d:
            "M" +
            nx.toFixed(1) +
            " " +
            ny.toFixed(1) +
            " l" +
            (Math.cos(a + 1.4) * 3.5).toFixed(1) +
            " " +
            (Math.sin(a + 1.4) * 3.5).toFixed(1),
          stroke: "#3d2a12",
          "stroke-width": 1.1,
          "stroke-linecap": "round",
        },
        g,
      );
      sp.animate &&
        sp.animate([{ opacity: 0 }, { opacity: 1 }], {
          duration: 150,
          delay: dl + 200 + j * 160 + i * 40,
          fill: "both",
        });
      px = nx;
      py = ny;
    }
    var p = el(
        "path",
        { d: d, fill: "none", stroke: i % 2 ? "#2d5a1b" : "#3e7a26", "stroke-width": 2.4, "stroke-linecap": "round" },
        g,
      ),
      Lg = p.getTotalLength ? p.getTotalLength() : 60;
    p.setAttribute("stroke-dasharray", Lg);
    p.animate &&
      p.animate([{ strokeDashoffset: Lg }, { strokeDashoffset: 0 }], {
        duration: 800,
        delay: dl + i * 40,
        easing: "ease-out",
        fill: "both",
      });
    g.insertBefore(p, g.firstChild);
  }
  g.animate &&
    g.animate([{ opacity: 1 }, { opacity: 1, offset: 0.85 }, { opacity: 0 }], {
      duration: 3200,
      delay: dl,
      fill: "both",
    });
  setTimeout(function () {
    g.remove();
  }, dl + 3300);
}
function sinkholeFx(L, x, y, dl) {
  var g = el("g", {}, L),
    hole = el("ellipse", { cx: x, cy: y + 6, rx: 1, ry: 1, fill: "#0b0703", stroke: "#5e3d1e", "stroke-width": 2 }, g);
  hole.animate &&
    hole.animate(
      [
        { rx: 1, ry: 1, opacity: 0 },
        { rx: 20, ry: 8, opacity: 1, offset: 0.25 },
        { rx: 22, ry: 9, opacity: 1, offset: 0.8 },
        { rx: 20, ry: 8, opacity: 0 },
      ],
      { duration: 3000, delay: dl, fill: "both" },
    );
  for (var i = 0; i < 4; i++) {
    var cr = el(
      "path",
      {
        d:
          "M" +
          x +
          " " +
          (y + 6) +
          " l" +
          (Math.cos(i * 1.6) * 24).toFixed(1) +
          " " +
          (Math.sin(i * 1.6) * 10).toFixed(1),
        stroke: "#3d2a12",
        "stroke-width": 1.2,
      },
      g,
    );
    var Lg = 26;
    cr.setAttribute("stroke-dasharray", Lg);
    cr.animate &&
      cr.animate([{ strokeDashoffset: Lg }, { strokeDashoffset: 0 }], {
        duration: 300,
        delay: dl + i * 60,
        fill: "both",
      });
  }
  for (var j = 0; j < 12; j++) {
    var a = rnd(0, 6.28),
      r = rnd(14, 26),
      dbs = el(
        "rect",
        {
          x: x + Math.cos(a) * r,
          y: y + 6 + Math.sin(a) * r * 0.4,
          width: rnd(2, 4),
          height: rnd(2, 4),
          fill: pk(["#6e4b2a", "#8b5e34", "#4a2f15"]),
        },
        g,
      );
    dbs.animate &&
      dbs.animate(
        [
          { transform: "translate(0,0)", opacity: 1 },
          {
            transform:
              "translate(" +
              (-Math.cos(a) * r).toFixed(1) +
              "px," +
              (-Math.sin(a) * r * 0.4).toFixed(1) +
              "px) scale(.2)",
            opacity: 0,
          },
        ],
        { duration: 800, delay: dl + 200 + j * 50, easing: "ease-in", fill: "both" },
      );
  }
  setTimeout(function () {
    g.remove();
  }, dl + 3100);
}
function swarmFx(L, a, b, dl) {
  for (var i = 0; i < 16; i++) {
    var d = el("text", { x: a[0], y: a[1], "text-anchor": "middle", style: "font-size:6px" }, L);
    d.textContent = i % 3 ? "•" : "🦗";
    if (i % 3) d.style.fill = "#3d4a12";
    var dx = b[0] - a[0],
      dy = b[1] - a[1],
      kf = [{ transform: "translate(0,0)", opacity: 0 }];
    for (var k = 1; k <= 6; k++) {
      var t = k / 6;
      kf.push({
        transform:
          "translate(" +
          (dx * t + rnd(-14, 14)).toFixed(1) +
          "px," +
          (dy * t + rnd(-14, 14) - Math.sin(t * 3.14) * 20).toFixed(1) +
          "px)",
        opacity: 1,
      });
    }
    for (var k2 = 0; k2 < 4; k2++)
      kf.push({
        transform: "translate(" + (dx + rnd(-16, 16)).toFixed(1) + "px," + (dy + rnd(-12, 12)).toFixed(1) + "px)",
        opacity: 1,
      });
    kf.push({ transform: "translate(" + dx.toFixed(1) + "px," + dy.toFixed(1) + "px)", opacity: 0 });
    d.animate && d.animate(kf, { duration: 3000, delay: dl + i * 40, easing: "ease-in-out", fill: "both" });
    (function (z) {
      setTimeout(function () {
        z.remove();
      }, dl + 3200);
    })(d);
  }
}
function swirlFx(L, x, y, dl) {
  var g = el("g", {}, L),
    sp = el("g", {}, g);
  for (var i = 0; i < 3; i++) {
    var r0 = 8 + i * 5;
    el(
      "path",
      {
        d: "M" + (x + r0) + " " + y + " A" + r0 + " " + r0 * 0.6 + " 0 1 1 " + (x - r0) + " " + (y + 2),
        fill: "none",
        stroke: i === 1 ? "#aee3ff" : "#5dade2",
        "stroke-width": 1.6,
        "stroke-linecap": "round",
        "stroke-opacity": 0.85,
      },
      sp,
    );
  }
  sp.style.transformBox = "fill-box";
  sp.style.transformOrigin = "center";
  sp.animate &&
    sp.animate([{ transform: "rotate(0)" }, { transform: "rotate(-720deg)" }], {
      duration: 2600,
      delay: dl,
      easing: "linear",
      fill: "both",
    });
  for (var m = 0; m < 5; m++) {
    var c = el("circle", { cx: x + rnd(-14, 14), cy: y + rnd(-6, 6), r: rnd(5, 9), fill: "rgba(214,241,255,.28)" }, g);
    c.animate &&
      c.animate([{ opacity: 0 }, { opacity: 1, offset: 0.3 }, { opacity: 0 }], {
        duration: 2400,
        delay: dl + m * 150,
        fill: "both",
      });
  }
  g.animate &&
    g.animate([{ opacity: 0 }, { opacity: 1, offset: 0.12 }, { opacity: 1, offset: 0.85 }, { opacity: 0 }], {
      duration: 2800,
      delay: dl,
      fill: "both",
    });
  setTimeout(function () {
    g.remove();
  }, dl + 2900);
}
function vineSpace(L, n, dl) {
  var c = cells[n];
  if (!c) return;
  var g = el("g", {}, L),
    p = el(
      "path",
      {
        d: c.bd || c.d,
        fill: "none",
        stroke: "#27ae60",
        "stroke-width": 3,
        "stroke-linecap": "round",
        "stroke-linejoin": "round",
      },
      g,
    ),
    VL = p.getTotalLength ? p.getTotalLength() : 200;
  p.setAttribute("stroke-dasharray", VL);
  p.animate &&
    p.animate([{ strokeDashoffset: VL }, { strokeDashoffset: 0 }], {
      duration: 900,
      delay: dl,
      easing: "ease-out",
      fill: "both",
    });
  var fl = el("path", { d: c.d, fill: "rgba(39,174,96,.22)" }, g);
  fl.animate &&
    fl.animate([{ opacity: 0 }, { opacity: 0, offset: 0.35 }, { opacity: 1, offset: 0.5 }, { opacity: 0 }], {
      duration: 2400,
      delay: dl,
      fill: "both",
    });
  var nl = Math.max(5, Math.round(VL / 16));
  for (var i = 0; i < nl; i++) {
    try {
      var q = p.getPointAtLength((VL * i) / nl),
        lf = el(
          "ellipse",
          {
            cx: q.x,
            cy: q.y,
            rx: 2.6,
            ry: 1.3,
            fill: "#58d68d",
            transform: "rotate(" + ((i * 57) % 180) + " " + q.x + " " + q.y + ")",
          },
          g,
        );
      lf.animate &&
        lf.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, delay: dl + (900 * i) / nl, fill: "both" });
    } catch (e) {}
  }
  var ic = el("text", { x: c.p[0], y: c.p[1] - 2, "text-anchor": "middle", style: "font-size:11px" }, g);
  ic.textContent = "🌱";
  ic.style.transformBox = "fill-box";
  ic.style.transformOrigin = "50% 100%";
  ic.animate &&
    ic.animate(
      [
        { transform: "scale(0)", opacity: 0 },
        { transform: "scale(0)", opacity: 0, offset: 0.3 },
        { transform: "scale(1.3)", opacity: 1, offset: 0.45 },
        { transform: "scale(1)", opacity: 1, offset: 0.8 },
        { opacity: 0 },
      ],
      { duration: 2600, delay: dl, fill: "both" },
    );
  g.animate &&
    g.animate([{ opacity: 1 }, { opacity: 1, offset: 0.8 }, { opacity: 0 }], {
      duration: 2800,
      delay: dl,
      fill: "both",
    });
  setTimeout(function () {
    g.remove();
  }, dl + 2900);
}
function regionPt(r) {
  var g = regs[r];
  if (!g) return null;
  var b = g.badge !== undefined && cells[g.badge] ? cells[g.badge] : cells[g.cells[0]];
  return b ? b.p : null;
}
function natureSpecial(fx) {
  var L = pfxTop();
  if (!L || !G || reduceMo()) return;
  var cid = fx.cid,
    me = capPos(fx.k);
  if (cid === "greed-black-market" && fx.q && me) {
    var from = capPos(+fx.q.pl);
    if (from) {
      var cg = cardG(L, from[0], from[1], "#d4ac0d");
      flyArc(cg, from, me, 1400, 200, undefined, 360);
      setTimeout(function () {
        cg.remove();
      }, 1700);
    }
  }
  if ((cid === "nature-forage" || cid === "nature-scavenge") && me) {
    var fw = ctrFx(
        me[0],
        me[1] - 8,
        function (L2) {
          bushG(L2, me[0], me[1] - 4, 0, 2600);
        },
        3400,
      ),
      fsp = null;
    if (fw) {
      var fr = fw.getBoundingClientRect();
      fsp = { x: fr.left + fr.width / 2, y: fr.top + fr.height * 0.42 };
    }
    domCardsToHand(me, cid === "nature-forage" ? 2 : 1, csSeat() === fx.k, "#27ae60", fsp);
  }
  if (cid === "sleet-abyssal-aid")
    (fx.at || []).forEach(function (n) {
      if (!cells[n] || fogged(n)) return;
      riseShip(L, cells[n].p[0], cells[n].p[1], 0);
      setTimeout(function () {
        riseAt(n, fx.k, "warship");
      }, 30);
    });
  if (cid === "sleet-tsunami")
    (fx.x || []).slice(0, 10).forEach(function (pr, i) {
      var a = cells[pr[0]],
        b = cells[pr[1]];
      if (a && b && !fogged(pr[1])) waveFx(L, a.p, b.p, i * 160);
    });
  if (cid === "nature-bountiful-harvest" && me)
    regs.forEach(function (g, r) {
      if (g.cells.length && holder(r) === fx.k) {
        var p = regionPt(r);
        if (p) coinFlight(L, p, me, 4, (r * 60) % 600);
      }
    });
  if (cid === "nature-locust-swarm" && me && fx.q)
    regs.forEach(function (g, r) {
      if (g.cells.length && holder(r) === +fx.q.pl) {
        var p = regionPt(r);
        if (p) swarmFx(L, me, p, 0);
      }
    });
  if (cid === "nature-whirlpool")
    G.units.forEach(function (u) {
      if (!u.dead && u.owner === fx.k && hasSt(u,"Granted: Storm surge") && !fogged(u.at)) {
        var t = tokG && tokG.querySelector('[data-tok="' + u.at + "|" + u.owner + "|" + u.def + '"]'),
          x = t ? +t.getAttribute("data-x") : cells[u.at].p[0],
          y = t ? +t.getAttribute("data-y") : cells[u.at].p[1];
        if (!t || !t.__sw) {
          if (t) t.__sw = 1;
          swirlFx(L, x, y, 0);
        }
      }
    });
}
