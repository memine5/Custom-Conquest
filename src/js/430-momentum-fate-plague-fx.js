/* ===== momentum / fate / plague card effects ===== */
var TGL = {};
function grpToks(at, o) {
  if (!tokG) return [];
  var s = '[data-tok^="' + at + "|" + (o !== undefined && o !== null ? o + "|" : "") + '"]';
  return Array.prototype.slice.call(tokG.querySelectorAll(s));
}
function tokXY(t) {
  return [+t.getAttribute("data-x"), +t.getAttribute("data-y")];
}
function grpCenter(at, o) {
  var ts = grpToks(at, o);
  if (!ts.length) return cells[at] ? cells[at].p.slice() : null;
  var x = 0,
    y = 0;
  ts.forEach(function (t) {
    var p = tokXY(t);
    x += p[0];
    y += p[1];
  });
  return [x / ts.length, y / ts.length];
}
function tokGlitch(at, o, ms) {
  if (CUTIN) return;
  var until = Date.now() + (ms || 1600);
  grpToks(at, o).forEach(function (t) {
    TGL[t.getAttribute("data-tok")] = until;
    t.classList.add("tglt");
  });
  setTimeout(
    function () {
      try {
        drawTokens();
      } catch (e) {}
    },
    (ms || 1600) + 30,
  );
}
function tglMark() {
  try {
    pclsMark();
  } catch (e) {}
  if (!tokG) return;
  var now = Date.now();
  Object.keys(TGL).forEach(function (k) {
    if (TGL[k] < now) {
      delete TGL[k];
      return;
    }
    var t = tokG.querySelector('[data-tok="' + k + '"]');
    if (t) t.classList.add("tglt");
  });
}
function vibrate(at, o) {
  grpToks(at, o).forEach(function (t, i) {
    if (!t.animate || CUTIN) return;
    var kf = [];
    for (var j = 0; j < 14; j++)
      kf.push({ transform: "translate(" + (j % 2 ? 2.2 : -2.2) + "px," + rnd(-1, 1).toFixed(1) + "px)" });
    kf.push({ transform: "none" });
    t.animate(kf, { duration: 620, delay: i * 40 });
  });
  var c = grpCenter(at, o),
    L = pfxTop();
  if (c && L) {
    for (var k = 0; k < 3; k++) {
      var a = mfx(L, "path", {
          d: "M" + (c[0] - 18 - k * 3) + " " + (c[1] - 8 + k * 8) + " l-6 0",
          stroke: "#aee3ff",
          "stroke-width": 1.6,
          "stroke-linecap": "round",
        }),
        b = mfx(L, "path", {
          d: "M" + (c[0] + 18 + k * 3) + " " + (c[1] - 8 + k * 8) + " l6 0",
          stroke: "#aee3ff",
          "stroke-width": 1.6,
          "stroke-linecap": "round",
        });
      [a, b].forEach(function (e) {
        e.animate &&
          e.animate([{ opacity: 0 }, { opacity: 1, offset: 0.2 }, { opacity: 0 }], {
            duration: 600,
            iterations: 2,
            fill: "both",
          });
        setTimeout(function () {
          e.remove();
        }, 1300);
      });
    }
  }
}
function eyeFx(L, x, y, dl, col) {
  var g = mfx(L, "g", {}),
    c = col || "#f5d77a";
  var lidT = mfx(g, "path", {
      d: "M" + (x - 14) + " " + y + " Q" + x + " " + (y - 12) + " " + (x + 14) + " " + y,
      fill: "none",
      stroke: c,
      "stroke-width": 2,
      "stroke-linecap": "round",
    }),
    lidB = mfx(g, "path", {
      d: "M" + (x - 14) + " " + y + " Q" + x + " " + (y + 12) + " " + (x + 14) + " " + y,
      fill: "none",
      stroke: c,
      "stroke-width": 2,
      "stroke-linecap": "round",
    });
  var white = mfx(g, "ellipse", { cx: x, cy: y, rx: 13, ry: 7, fill: "#fff8e6" }),
    iris = mfx(g, "circle", { cx: x, cy: y, r: 5, fill: c }),
    pup = mfx(g, "circle", { cx: x, cy: y, r: 2.4, fill: "#120c05" });
  g.insertBefore(white, lidT);
  g.insertBefore(iris, lidT);
  g.insertBefore(pup, lidT);
  var lashes = [];
  for (var i = -2; i <= 2; i++) {
    lashes.push(
      mfx(g, "path", {
        d: "M" + (x + i * 5) + " " + (y - (i === 0 ? 7 : 6)) + " l" + i * 1.5 + " -5",
        stroke: c,
        "stroke-width": 1.4,
        "stroke-linecap": "round",
      }),
    );
  }
  [white, iris, pup].forEach(function (e) {
    e.style.transformBox = "fill-box";
    e.style.transformOrigin = "center";
    e.animate &&
      e.animate(
        [
          { transform: "scaleY(.05)" },
          { transform: "scaleY(.05)", offset: 0.28 },
          { transform: "scaleY(1.25)", offset: 0.33 },
          { transform: "scaleY(1)", offset: 0.38 },
          { transform: "scaleY(1)", offset: 0.86 },
          { transform: "scaleY(.05)", offset: 0.92 },
          { transform: "scaleY(.05)" },
        ],
        { duration: 2600, delay: dl, fill: "both" },
      );
  });
  lidT.animate &&
    lidT.animate(
      [
        { d: 'path("M' + (x - 14) + " " + y + " Q" + x + " " + y + " " + (x + 14) + " " + y + '")' },
        { d: 'path("M' + (x - 14) + " " + y + " Q" + x + " " + y + " " + (x + 14) + " " + y + '")', offset: 0.28 },
        {
          d: 'path("M' + (x - 14) + " " + y + " Q" + x + " " + (y - 16) + " " + (x + 14) + " " + y + '")',
          offset: 0.33,
        },
        {
          d: 'path("M' + (x - 14) + " " + y + " Q" + x + " " + (y - 12) + " " + (x + 14) + " " + y + '")',
          offset: 0.38,
        },
        {
          d: 'path("M' + (x - 14) + " " + y + " Q" + x + " " + (y - 12) + " " + (x + 14) + " " + y + '")',
          offset: 0.86,
        },
        { d: 'path("M' + (x - 14) + " " + y + " Q" + x + " " + y + " " + (x + 14) + " " + y + '")', offset: 0.92 },
        { d: 'path("M' + (x - 14) + " " + y + " Q" + x + " " + y + " " + (x + 14) + " " + y + '")' },
      ],
      { duration: 2600, delay: dl, fill: "both" },
    );
  lashes.forEach(function (e) {
    e.animate &&
      e.animate(
        [
          { opacity: 0 },
          { opacity: 0, offset: 0.3 },
          { opacity: 1, offset: 0.34 },
          { opacity: 1, offset: 0.86 },
          { opacity: 0, offset: 0.9 },
          { opacity: 0 },
        ],
        { duration: 2600, delay: dl, fill: "both" },
      );
  });
  iris.animate &&
    setTimeout(function () {
      try {
        iris.animate(
          [
            { transform: "translateX(0)" },
            { transform: "translateX(-3px)", offset: 0.3 },
            { transform: "translateX(3px)", offset: 0.7 },
            { transform: "translateX(0)" },
          ],
          { duration: 900, composite: "add" },
        );
        pup.animate(
          [
            { transform: "translateX(0)" },
            { transform: "translateX(-3px)", offset: 0.3 },
            { transform: "translateX(3px)", offset: 0.7 },
            { transform: "translateX(0)" },
          ],
          { duration: 900, composite: "add" },
        );
      } catch (e) {}
    }, dl + 1100);
  var gl = mfx(g, "ellipse", {
    cx: x,
    cy: y,
    rx: 22,
    ry: 13,
    fill: "none",
    stroke: c,
    "stroke-width": 1,
    "stroke-opacity": 0.6,
  });
  gl.animate &&
    gl.animate(
      [
        { opacity: 0, transform: "scale(.6)" },
        { opacity: 0, transform: "scale(.6)", offset: 0.3 },
        { opacity: 1, transform: "scale(1)", offset: 0.36 },
        { opacity: 0, transform: "scale(1.6)", offset: 0.55 },
        { opacity: 0 },
      ],
      { duration: 2600, delay: dl, fill: "both" },
    );
  g.animate &&
    g.animate(
      [
        { transform: "translateY(6px)", opacity: 0 },
        { transform: "translateY(0)", opacity: 1, offset: 0.12 },
        { opacity: 1, offset: 0.9 },
        { opacity: 0 },
      ],
      { duration: 2600, delay: dl, fill: "both" },
    );
  setTimeout(function () {
    g.remove();
  }, dl + 2700);
}
function skullBite(L, x, y, dl, sz) {
  var s = sz || 1,
    g = mfx(L, "g", {}),
    top = mfx(g, "text", { x: x, y: y - 4 * s, "text-anchor": "middle", style: "font-size:" + 18 * s + "px" }, "💀");
  top.style.transformBox = "fill-box";
  top.style.transformOrigin = "50% 80%";
  var kf = [
    { transform: "translateY(-14px) scale(.4)", opacity: 0 },
    { transform: "translateY(-6px) scale(1.15)", opacity: 1, offset: 0.18 },
    { transform: "translateY(-8px) rotate(-14deg) scale(1.1)", offset: 0.3 },
    { transform: "translateY(3px) rotate(4deg) scale(.95)", offset: 0.38 },
    { transform: "translateY(-6px) rotate(-12deg) scale(1.1)", offset: 0.5 },
    { transform: "translateY(3px) rotate(4deg) scale(.95)", offset: 0.58 },
    { transform: "translateY(-2px) scale(1)", opacity: 1, offset: 0.8 },
    { transform: "translateY(-12px) scale(.8)", opacity: 0 },
  ];
  top.animate && top.animate(kf, { duration: 1700, delay: dl, fill: "both" });
  [0.38, 0.58].forEach(function (o, i) {
    setTimeout(
      function () {
        if (!g.parentNode) return;
        for (var j = 0; j < 4; j++) {
          var d = mfx(g, "circle", { cx: x + rnd(-7, 7) * s, cy: y + 4 * s, r: rnd(1, 2), fill: "#c0392b" });
          d.animate &&
            d.animate(
              [
                { transform: "translate(0,0)", opacity: 1 },
                {
                  transform: "translate(" + rnd(-10, 10).toFixed(1) + "px," + rnd(6, 14).toFixed(1) + "px)",
                  opacity: 0,
                },
              ],
              { duration: 520, fill: "both" },
            );
        }
        var ln = mfx(g, "path", {
          d: "M" + (x - 6 * s) + " " + (y + 2 * s) + " l4 4 l4 -4 l4 4",
          fill: "none",
          stroke: "#fff",
          "stroke-width": 1.4,
          "stroke-linecap": "round",
        });
        ln.animate && ln.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 380, fill: "both" });
      },
      dl + 1700 * o,
    );
  });
  setTimeout(function () {
    g.remove();
  }, dl + 1900);
}
function fliesFx(L, x, y, dur, dl, n, rad, ic, col) {
  var g = mfx(L, "g", {}),
    N = n || 12,
    R = rad || 18;
  for (var i = 0; i < N; i++) {
    var f = mfx(
      g,
      "text",
      { x: x, y: y, "text-anchor": "middle", style: "font-size:" + (i % 4 ? 4 : 7) + "px;fill:" + (col || "#1b1b12") },
      i % 4 ? "●" : ic || "🪰",
    );
    var kf = [
      { transform: "translate(" + rnd(-60, 60).toFixed(0) + "px," + rnd(-50, 20).toFixed(0) + "px)", opacity: 0 },
    ];
    for (var k = 0; k < 10; k++) {
      var a = rnd(0, 6.28),
        r = rnd(R * 0.4, R);
      kf.push({
        transform: "translate(" + (Math.cos(a) * r).toFixed(1) + "px," + (Math.sin(a) * r * 0.7 - 6).toFixed(1) + "px)",
        opacity: 1,
      });
    }
    kf.push({ transform: "translate(" + rnd(-50, 50).toFixed(0) + "px," + rnd(-50, 0).toFixed(0) + "px)", opacity: 0 });
    f.animate && f.animate(kf, { duration: dur, delay: dl + i * 30, easing: "linear", fill: "both" });
  }
  setTimeout(
    function () {
      g.remove();
    },
    dl + dur + N * 30 + 60,
  );
}
function dustBits(L, x, y, w, h, cols, n, dl, spd) {
  for (var i = 0; i < n; i++) {
    var px = x + rnd(0, w),
      py = y + rnd(0, h),
      d = mfx(L, "rect", { x: px, y: py, width: rnd(1, 2.4), height: rnd(1, 2.4), fill: cols[i % cols.length] });
    d.animate &&
      d.animate(
        [
          { transform: "translate(0,0)", opacity: 1 },
          {
            transform:
              "translate(" +
              rnd(10, 40).toFixed(0) +
              "px," +
              rnd(-30, -6).toFixed(0) +
              "px) rotate(" +
              rnd(-90, 90).toFixed(0) +
              "deg)",
            opacity: 0,
          },
        ],
        {
          duration: rnd(700, 1300) * (spd || 1),
          delay: dl + ((px - x) / (w || 1)) * 500,
          easing: "ease-out",
          fill: "both",
        },
      );
    (function (e, t) {
      setTimeout(function () {
        e.remove();
      }, t);
    })(d, dl + 2200);
  }
}
function coinDust(L, x, y, dl) {
  var g = mfx(L, "g", {}),
    c = mfx(g, "circle", { cx: x, cy: y - 16, r: 8, fill: "#f1c40f", stroke: "#9a7d0a", "stroke-width": 1.4 }),
    t = mfx(
      g,
      "text",
      { x: x, y: y - 12.6, "text-anchor": "middle", style: "font:800 9px Georgia,serif;fill:#7d6608" },
      "g",
    );
  [c, t].forEach(function (e) {
    e.animate &&
      e.animate(
        [
          { transform: "translateY(8px)", opacity: 0 },
          { transform: "translateY(0)", opacity: 1, offset: 0.25 },
          { opacity: 1, filter: "none", offset: 0.45 },
          { opacity: 1, filter: "grayscale(1) brightness(.6)", offset: 0.6 },
          { opacity: 0, filter: "grayscale(1) brightness(.4)", offset: 0.8 },
          { opacity: 0 },
        ],
        { duration: 2200, delay: dl, fill: "both" },
      );
  });
  setTimeout(function () {
    if (g.parentNode) dustBits(L, x - 8, y - 24, 16, 16, ["#7a7266", "#a39a8a", "#5c564c", "#c9b458"], 40, 0, 1.2);
  }, dl + 1250);
  setTimeout(function () {
    g.remove();
  }, dl + 2400);
}
function cropsWither(L, x, y, dl, sc, sp) {
  sc = sc || 1;
  sp = sp || 1;
  var g = mfx(L, "g", {});
  for (var i = 0; i < 5; i++) {
    var cx = x + (i - 2) * 8 * sc,
      e = mfx(
        g,
        "text",
        { x: cx, y: y + (4 + (i % 2) * 3) * sc, "text-anchor": "middle", style: "font-size:" + 12 * sc + "px" },
        "🌾",
      );
    e.style.transformBox = "fill-box";
    e.style.transformOrigin = "50% 100%";
    var r = (i % 2 ? 1 : -1) * rnd(40, 75);
    e.animate &&
      e.animate(
        [
          { transform: "scaleY(0)", opacity: 0, filter: "none" },
          { transform: "scaleY(1)", opacity: 1, filter: "none", offset: 0.2 },
          { transform: "scaleY(1)", opacity: 1, filter: "none", offset: 0.35 },
          {
            transform: "rotate(" + r / 2 + "deg) scaleY(.9)",
            filter: "sepia(1) saturate(.6) brightness(.8)",
            offset: 0.6,
          },
          {
            transform: "rotate(" + r + "deg) scaleY(.6) translateY(3px)",
            filter: "grayscale(1) brightness(.45)",
            opacity: 1,
            offset: 0.85,
          },
          {
            transform: "rotate(" + r + "deg) scaleY(.3) translateY(6px)",
            opacity: 0,
            filter: "grayscale(1) brightness(.3)",
          },
        ],
        { duration: 2800 * sp, delay: dl + i * 90 * sp, easing: "ease-in-out", fill: "both" },
      );
  }
  setTimeout(
    function () {
      if (g.parentNode)
        dustBits(
          L,
          x - 20 * sc,
          y - 4 * sc,
          40 * sc,
          10 * sc,
          ["#6b5b3a", "#8a7a55", "#4d4430"],
          Math.round(24 * sc),
          0,
          1,
        );
    },
    dl + 2100 * sp,
  );
  setTimeout(
    function () {
      g.remove();
    },
    dl + 3300 * sp,
  );
}
function gasCloud(L, x, y, big) {
  var g = mfx(L, "g", { class: "gascl" });
  for (var i = 0; i < 7; i++) {
    var b = mfx(g, "ellipse", {
      cx: x + rnd(-16, 16),
      cy: y + rnd(-9, 9),
      rx: rnd(9, 15) * (big ? 1.2 : 1),
      ry: rnd(6, 10) * (big ? 1.2 : 1),
      fill: i % 2 ? "rgba(122,170,60,.32)" : "rgba(160,190,80,.26)",
    });
    b.style.animationDelay = (-rnd(0, 6)).toFixed(2) + "s";
    b.style.animationDuration = rnd(5, 8).toFixed(2) + "s";
  }
  return g;
}
function flipNum(L, x, y, dl) {
  var t = mfx(
    L,
    "text",
    {
      x: x,
      y: y,
      "text-anchor": "middle",
      style:
        "font:800 " +
        rnd(8, 12).toFixed(0) +
        "px Cinzel,Georgia,serif;fill:#fff;paint-order:stroke;stroke:#141820;stroke-width:2px;filter:drop-shadow(1px 0 0 rgba(255,0,200,.9)) drop-shadow(-1px 0 0 rgba(0,255,255,.9))",
    },
    String(1 + Math.floor(Math.random() * 20)),
  );
  t.animate &&
    t.animate(
      [
        { transform: "translateY(4px)", opacity: 0 },
        { transform: "translateY(-4px)", opacity: 1, offset: 0.25 },
        { transform: "translateY(-22px)", opacity: 0 },
      ],
      { duration: 1800, delay: dl || 0, easing: "ease-out", fill: "both" },
    );
  var iv = setInterval(function () {
    t.textContent = String(1 + Math.floor(Math.random() * 20));
  }, 70);
  setTimeout(
    function () {
      clearInterval(iv);
      t.remove();
    },
    (dl || 0) + 1900,
  );
}
function cellGlitch(n, on) {
  if (CUTIN) return;
  var e = document.querySelector('#map [data-cell="' + n + '"]');
  if (e) e.classList.toggle("fcell", !!on);
}
/* persistent marks: fated ground, miasma, noxious gas */
var AMB = { tick: 0, gas: {}, fc: {} };
function ambTick() {
  if (!G || reduceMo() || document.hidden || !UI || UI.screen !== "game") return;
  var L = pfxTop(),
    L0 = polLayer();
  if (!L) return;
  AMB.tick++;
  var f = G.fx || {},
    fc = {};
  (f.fated || []).forEach(function (m) {
    if (!(m.t === G.turn || m.t === G.turn - 1) || !cells[m.at] || fogged(m.at)) return;
    /* the new border of broken pieces shows it (998-card-scene-rows2) */
    if (csCan()) return;
    fc[m.at] = 1;
    var p = cells[m.at].p;
    flipNum(L, p[0] + rnd(-16, 16), p[1] + rnd(-8, 10));
    if (AMB.tick % 2) flipNum(L, p[0] + rnd(-16, 16), p[1] + rnd(-8, 10), 300);
    if (AMB.tick % 5 === 0) glitchBurst(L, p[0], p[1], 0);
  });
  Object.keys(AMB.fc).forEach(function (n) {
    if (!fc[n]) cellGlitch(+n, false);
  });
  Object.keys(fc).forEach(function (n) {
    cellGlitch(+n, true);
  });
  AMB.fc = fc;
  if (AMB.tick % 4 === 0)
    (f.rot || []).forEach(function (m) {
      if (!(G.turn >= m.t && G.turn <= m.t + 2) || !cells[m.at] || fogged(m.at)) return;
      var ts = grpToks(m.at).filter(function (t) {
        return t.getAttribute("data-tok").split("|")[1] !== String(m.o);
      });
      if (ts.length)
        ts.slice(0, 3).forEach(function (t) {
          var q = tokXY(t);
          zombieHands(L, q[0], q[1] + 4);
        });
      else zombieHands(L, cells[m.at].p[0], cells[m.at].p[1]);
    });
  var live = {};
  (f.gas || []).forEach(function (m, i) {
    if (!(G.turn >= m.t && G.turn <= m.t + 2) || !cells[m.at] || fogged(m.at)) return;
    var k = m.at + "|" + m.t + "|" + m.o;
    live[k] = 1;
    if (!AMB.gas[k] || !AMB.gas[k].isConnected) {
      var p = cells[m.at].p;
      AMB.gas[k] = gasCloud(L0 || L, p[0], p[1], 0);
    }
  });
  try {
    persTick(L, L0 || L);
  } catch (e) {}
  Object.keys(AMB.gas).forEach(function (k) {
    if (!live[k]) {
      var e = AMB.gas[k];
      delete AMB.gas[k];
      if (e && e.animate) {
        e.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 800, fill: "forwards" });
        setTimeout(function () {
          e.remove();
        }, 820);
      } else if (e) e.remove();
    }
  });
}
