/* ===== Greed deck effects (round 2) ===== */
function gCoin(L, x, y) {
  var g = el("g", {}, L);
  el("circle", { cx: x, cy: y, r: 4, fill: "#f1c40f", stroke: "#9a7d0a", "stroke-width": 1.1 }, g);
  var t = el(
    "text",
    { x: x, y: y + 2.4, "text-anchor": "middle", style: "font:900 5.5px system-ui,sans-serif;fill:#7d6608" },
    g,
  );
  t.textContent = "$";
  return g;
}
function coinFlight(L, a, b, n, dl) {
  for (var i = 0; i < n; i++) {
    (function (i) {
      var c = gCoin(L, a[0], a[1]),
        dx = b[0] - a[0],
        dy = b[1] - a[1],
        h = Math.min(60, Math.hypot(dx, dy) * 0.35) + 10,
        jx = rnd(-4, 4),
        jy = rnd(-4, 4);
      if (c.animate)
        c.animate(
          [
            { transform: "translate(0,0)", opacity: 0 },
            { transform: "translate(0,0)", opacity: 1, offset: 0.08 },
            {
              transform: "translate(" + (dx * 0.5 + jx).toFixed(1) + "px," + (dy * 0.5 - h + jy).toFixed(1) + "px)",
              opacity: 1,
              offset: 0.5,
            },
            {
              transform: "translate(" + (dx + jx).toFixed(1) + "px," + (dy + jy).toFixed(1) + "px)",
              opacity: 1,
              offset: 0.92,
            },
            { transform: "translate(" + (dx + jx).toFixed(1) + "px," + (dy + jy).toFixed(1) + "px)", opacity: 0 },
          ],
          { duration: 1100, delay: dl + i * 90, easing: "ease-in-out", fill: "both" },
        );
      setTimeout(
        function () {
          c.remove();
        },
        dl + i * 90 + 1300,
      );
    })(i);
  }
}
function graphFx(L, x, y, dl, up, col) {
  col = col || "#ff4d4d";
  var g = el("g", {}, L),
    w = 46,
    h = 32,
    x0 = x - w / 2,
    y0 = y - h - 18;
  el("rect", { x: x0, y: y0, width: w, height: h, rx: 2, fill: "#0f0c06", stroke: "#9c7420", "stroke-width": 1 }, g);
  for (var i = 1; i < 4; i++)
    el(
      "line",
      {
        x1: x0 + 3,
        y1: y0 + (i * h) / 4,
        x2: x0 + w - 3,
        y2: y0 + (i * h) / 4,
        stroke: "rgba(232,192,106,.15)",
        "stroke-width": 0.6,
      },
      g,
    );
  el(
    "path",
    {
      d: "M" + (x0 + 4) + " " + (y0 + 3) + " V" + (y0 + h - 4) + " H" + (x0 + w - 3),
      fill: "none",
      stroke: "#9c7420",
      "stroke-width": 0.8,
    },
    g,
  );
  var pts = [
      [4, 6],
      [11, 9],
      [16, 7],
      [22, 14],
      [27, 12],
      [33, 20],
      [38, 19],
      [42, 27],
    ].map(function (q) {
      if (up) q = [q[0], h - q[1] + 2];
      return (x0 + q[0]).toFixed(1) + " " + (y0 + q[1]).toFixed(1);
    }),
    ln = el(
      "path",
      {
        d: "M" + pts.join(" L"),
        fill: "none",
        stroke: col,
        "stroke-width": 1.8,
        "stroke-linejoin": "round",
        "stroke-linecap": "round",
      },
      g,
    ),
    Lg = ln.getTotalLength ? ln.getTotalLength() : 60;
  ln.setAttribute("stroke-dasharray", Lg);
  var ar = el(
    "path",
    {
      d: up
        ? "M" + (x0 + 42) + " " + (y0 + 7) + " l-5 1 l3 4 Z"
        : "M" + (x0 + 42) + " " + (y0 + 27) + " l-5 -1 l3 -4 Z",
      fill: col,
    },
    g,
  );
  g.style.transformBox = "fill-box";
  g.style.transformOrigin = "50% 100%";
  if (g.animate) {
    g.animate(
      [
        { transform: "scale(.3)", opacity: 0 },
        { transform: "scale(1.08)", opacity: 1, offset: 0.12 },
        { transform: "scale(1)", opacity: 1, offset: 0.2 },
        { transform: "scale(1)", opacity: 1, offset: 0.85 },
        { transform: "scale(1)", opacity: 0 },
      ],
      { duration: 3400, delay: dl, fill: "both" },
    );
    ln.animate([{ strokeDashoffset: Lg }, { strokeDashoffset: Lg, offset: 0.2 }, { strokeDashoffset: 0 }], {
      duration: 1400,
      delay: dl,
      easing: "ease-in",
      fill: "both",
    });
    ar.animate([{ opacity: 0 }, { opacity: 0, offset: 0.9 }, { opacity: 1 }], {
      duration: 1400,
      delay: dl,
      fill: "both",
    });
  }
  setTimeout(function () {
    g.remove();
  }, dl + 3500);
}
function crateFx(L, x, y, dl) {
  var g = el("g", {}, L),
    cx = x - 14,
    cy = y - 6;
  var box = el("g", {}, g);
  el("rect", { x: cx, y: cy, width: 28, height: 18, fill: "#8b5e34", stroke: "#4a2f15", "stroke-width": 1.2 }, box);
  [cy + 6, cy + 12].forEach(function (yy) {
    el("line", { x1: cx, y1: yy, x2: cx + 28, y2: yy, stroke: "#5e3d1e", "stroke-width": 0.8 }, box);
  });
  el(
    "path",
    {
      d:
        "M" +
        cx +
        " " +
        cy +
        " L" +
        (cx + 28) +
        " " +
        (cy + 18) +
        " M" +
        (cx + 28) +
        " " +
        cy +
        " L" +
        cx +
        " " +
        (cy + 18),
      stroke: "#5e3d1e",
      "stroke-width": 0.8,
    },
    box,
  );
  box.style.transformBox = "fill-box";
  box.style.transformOrigin = "50% 100%";
  box.animate &&
    box.animate(
      [
        { transform: "scale(0)", opacity: 0 },
        { transform: "scale(1.1)", opacity: 1, offset: 0.6 },
        { transform: "scale(1)", opacity: 1 },
      ],
      { duration: 350, delay: dl, fill: "both" },
    );
  var defs = (typeof roster === "function" ? roster() : []).filter(function (d) {
      return d.icon && !d.elite && d.cost > 0 && d.id !== "castle";
    }),
    ics = [];
  for (var i = 0; i < 5; i++) ics.push(defs.length ? pk(defs).icon : "⚔️");
  ics.forEach(function (ic, i) {
    var t = el("text", { x: x + rnd(-6, 6), y: cy - 24, "text-anchor": "middle", style: "font-size:11px" }, g);
    t.textContent = ic;
    t.style.transformBox = "fill-box";
    t.style.transformOrigin = "center";
    t.animate &&
      t.animate(
        [
          { transform: "translateY(-14px) scale(.6)", opacity: 0 },
          { transform: "translateY(0) scale(1.1)", opacity: 1, offset: 0.3 },
          { transform: "translateY(0) scale(1)", opacity: 1, offset: 0.45 },
          { transform: "translateY(28px) scale(.6)", opacity: 1, offset: 0.85 },
          { transform: "translateY(30px) scale(.4)", opacity: 0 },
        ],
        { duration: 900, delay: dl + 350 + i * 300, easing: "ease-in", fill: "both" },
      );
  });
  var lid = el(
    "rect",
    { x: cx - 1, y: cy - 3, width: 30, height: 4, rx: 1, fill: "#a0703f", stroke: "#4a2f15", "stroke-width": 1 },
    g,
  );
  lid.style.transformBox = "fill-box";
  lid.style.transformOrigin = "0% 100%";
  lid.animate &&
    lid.animate(
      [
        { transform: "rotate(-80deg) translateY(-6px)", opacity: 0 },
        { transform: "rotate(-80deg) translateY(-6px)", opacity: 1, offset: 0.75 },
        { transform: "rotate(0)", opacity: 1, offset: 0.85 },
        { transform: "rotate(0)", opacity: 1 },
      ],
      { duration: dl ? 2600 : 2600, delay: dl, fill: "both" },
    );
  var tg = el(
    "text",
    {
      x: x,
      y: cy + 13,
      "text-anchor": "middle",
      style: "font:900 6px system-ui,sans-serif;fill:#ffe27a;stroke:#4a2f15;stroke-width:1.5px;paint-order:stroke",
    },
    g,
  );
  tg.textContent = "-1g ×5";
  tg.animate &&
    tg.animate([{ opacity: 0 }, { opacity: 0, offset: 0.85 }, { opacity: 1 }], {
      duration: 2700,
      delay: dl,
      fill: "both",
    });
  g.animate &&
    g.animate([{ opacity: 1 }, { opacity: 1, offset: 0.85 }, { opacity: 0 }], {
      duration: 4200,
      delay: dl,
      fill: "both",
    });
  setTimeout(function () {
    g.remove();
  }, dl + 4300);
}
function shakeAbove(L, x, y, dl) {
  var t = el("text", { x: x, y: y - 14, "text-anchor": "middle", style: "font-size:16px" }, L);
  t.textContent = "🤝";
  t.style.transformBox = "fill-box";
  t.style.transformOrigin = "center";
  var sp = [];
  for (var i = 0; i < 4; i++) {
    var s = el(
      "text",
      { x: x + (i - 1.5) * 9, y: y - 22, "text-anchor": "middle", style: "font-size:6px;fill:#ffe27a" },
      L,
    );
    s.textContent = "✦";
    sp.push(s);
    s.animate &&
      s.animate(
        [{ opacity: 0 }, { opacity: 0, offset: 0.3 }, { opacity: 1, offset: 0.45 }, { opacity: 0, offset: 0.7 }],
        { duration: 2400, delay: dl + i * 60, fill: "both" },
      );
  }
  t.animate &&
    t.animate(
      [
        { transform: "translateY(8px) scale(.3)", opacity: 0 },
        { transform: "translateY(-2px) scale(1.2)", opacity: 1, offset: 0.2 },
        { transform: "translateY(0) scale(1) rotate(-6deg)", opacity: 1, offset: 0.32 },
        { transform: "rotate(6deg)", opacity: 1, offset: 0.44 },
        { transform: "rotate(-6deg)", opacity: 1, offset: 0.56 },
        { transform: "rotate(0)", opacity: 1, offset: 0.8 },
        { transform: "translateY(-8px)", opacity: 0 },
      ],
      { duration: 2400, delay: dl, fill: "both" },
    );
  setTimeout(function () {
    t.remove();
    sp.forEach(function (s) {
      s.remove();
    });
  }, dl + 2500);
}
function greedSpecial(fx) {
  var L = pfxTop();
  if (!L || !G) return;
  var cid = fx.cid,
    ca = homeIdx(fx.k),
    cp = ca >= 0 && !fogged(ca) ? cells[ca].p : null;
  var big = function (p, sc) {
    var g = el(
      "g",
      { transform: "translate(" + p[0] + " " + p[1] + ") scale(" + sc + ") translate(" + -p[0] + " " + -p[1] + ")" },
      L,
    );
    setTimeout(function () {
      g.remove();
    }, 4600);
    return g;
  };
  if ((cid === "greed-inflation" || cid === "greed-market-crash") && cp)
    graphFx(big(cp, 1.6), cp[0], cp[1], 0, cid === "greed-inflation");
  if (cid === "greed-bulk-order" && cp)
    ctrFx(cp[0], cp[1] - 10, function (L2) {
      crateFx(L2, cp[0], cp[1], 0);
    });
  if (cid === "greed-shared-wealth" && ca >= 0) {
    var others = cells
      .map(function (c, n) {
        return c.cap && c.cap !== fx.k && !isOff(c.cap) ? n : -1;
      })
      .filter(function (n) {
        return n >= 0;
      });
    others.forEach(function (n) {
      coinFlight(L, cells[ca].p, cells[n].p, 3, 0);
      coinFlight(L, cells[n].p, cells[ca].p, 6, 1500);
    });
  }
  if (cid === "greed-hostile-takeover" || cid === "greed-mercenary" || cid === "greed-bribe") {
    (fx.at || []).slice(0, 3).forEach(function (n, i) {
      if (cells[n] && !fogged(n)) shakeAbove(L, cells[n].p[0], cells[n].p[1], i * 150);
    });
  }
}
function chartPop(box, cd, up, col) {
  col = col || "#ff4d4d";
  var w = 150,
    h = 100,
    pw = mk("div", null, "cfchart");
  pw.style.left = cd.offsetLeft - 120 + "px";
  pw.style.top = cd.offsetTop - 110 + "px";
  pw.innerHTML =
    '<svg viewBox="0 0 150 100"><rect x="1" y="1" width="148" height="98" rx="4" fill="#0f0c06" stroke="#9c7420"/><text x="10" y="16" style="font:700 10px Georgia,serif;fill:#e8c06a">Market</text>' +
    [30, 48, 66, 84]
      .map(function (y) {
        return '<line x1="10" y1="' + y + '" x2="140" y2="' + y + '" stroke="rgba(232,192,106,.15)"/>';
      })
      .join("") +
    "" +
    (up
      ? '<path class="ln" d="M12 88 L30 82 L42 86 L58 68 L70 72 L86 54 L98 58 L114 40 L126 44 L138 30" fill="none" stroke="' +
        col +
        '" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/><path class="ar" d="M138 30 l-9 1 l5 7 Z" fill="' +
        col +
        '"/>'
      : '<path class="ln" d="M12 30 L30 36 L42 32 L58 50 L70 46 L86 64 L98 60 L114 78 L126 74 L138 88" fill="none" stroke="#ff4d4d" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/><path class="ar" d="M138 88 l-9 -1 l5 -7 Z" fill="#ff4d4d"/>') +
    "</svg>";
  box.appendChild(pw);
  var ln = pw.querySelector(".ln"),
    L = ln.getTotalLength ? ln.getTotalLength() : 200;
  ln.setAttribute("stroke-dasharray", L);
  ln.animate([{ strokeDashoffset: L }, { strokeDashoffset: L, offset: 0.25 }, { strokeDashoffset: 0 }], {
    duration: 1600,
    easing: "ease-in",
    fill: "both",
  });
  pw.querySelector(".ar").animate([{ opacity: 0 }, { opacity: 0, offset: 0.95 }, { opacity: 1 }], {
    duration: 1600,
    fill: "both",
  });
  pw.animate(
    [
      { transform: "translate(30px,20px) rotate(-8deg) scale(.6)", opacity: 0 },
      { transform: "rotate(-3deg)", opacity: 1, offset: 0.12 },
      { transform: "rotate(-3deg)", opacity: 1, offset: 0.88 },
      { transform: "rotate(-3deg)", opacity: 0 },
    ],
    { duration: 4000, fill: "both" },
  );
  setTimeout(function () {
    pw.remove();
  }, 4100);
}
/* previews */
(function () {
  var B = PV_BLUE,
    R = PV_RED;
  ["greed-inflation", "greed-market-crash"].forEach(function (id) {
    var up = id === "greed-inflation";
    PREVS[id] = {
      cells: { A: B, B: "#4a4a52", C: R },
      cap: "A",
      cap3: "C",
      toks: {},
      run: function (S) {
        var g = pvG(S);
        graphFx(g, PV_C.B[0], PV_C.B[1] + 30, 0, up);
        return 3800;
      },
      cap2: up ? "Prices soar as the market chart climbs." : "Incomes tumble as the market chart plunges.",
    };
  });
  PREVS["greed-bulk-order"] = {
    cells: { A: B, B: B, C: B },
    cap: "A",
    toks: {},
    run: function (S) {
      var g = pvG(S);
      crateFx(g, PV_C.B[0], PV_C.B[1] + 10, 0);
      return 4400;
    },
    cap2: "Five units are packed into a crate at a discount.",
  };
  PREVS["greed-shared-wealth"] = {
    cells: { A: B, B: "#4a4a52", C: R },
    cap: "A",
    cap3: "C",
    toks: {},
    run: function (S) {
      var g = pvG(S);
      coinFlight(g, PV_C.A, PV_C.C, 3, 0);
      coinFlight(g, PV_C.C, PV_C.A, 7, 1400);
      return 3800;
    },
    cap2: "A little gold goes out to the others, and far more comes back.",
  };
  [
    ["greed-hostile-takeover", "👹", R, "An enemy unit is bought out, and a handshake seals the deal."],
    ["greed-mercenary", "🐴", B, "A mercenary signs up with a handshake."],
    ["greed-bribe", "👹", R, "A coin-filled handshake sends the enemy unit away."],
  ].forEach(function (q) {
    PREVS[q[0]] = {
      cells: { A: B, B: q[2] === R ? R : B, C: B },
      cap: "A",
      toks: { B: [[q[1], ""]] },
      run: function (S) {
        var g = pvG(S);
        shakeAbove(g, PV_C.B[0], PV_C.B[1] + 4, 300);
        if (q[0] === "greed-hostile-takeover") {
          setTimeout(function () {
            var c = S.tok.B[0] && S.tok.B[0].querySelector("circle");
            if (c) c.setAttribute("stroke", B);
          }, 1300);
        }
        if (q[0] === "greed-bribe") {
          var t = S.tok.B[0];
          setTimeout(function () {
            t.animate(
              [
                { transform: "translate(0,0)", opacity: 1 },
                { transform: "translate(66px,0)", opacity: 1 },
              ],
              { duration: 700, easing: "ease-in-out", fill: "forwards" },
            );
          }, 1700);
        }
        return 3200;
      },
      cap2: q[3],
    };
  });
})();
