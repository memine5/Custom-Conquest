/* ===== Codex: animated previews of cards with unique animations ===== */
var PV_BLUE = "#4a7dff",
  PV_RED = "#ff5a4a";
var PV_SH = {
  A: "M14,34 L44,22 L70,32 L74,64 L60,92 L26,96 L10,70 Z",
  B: "M74,30 L108,20 L140,30 L146,62 L134,94 L96,98 L72,66 Z",
  C: "M146,30 L178,20 L206,34 L212,66 L198,94 L164,98 L144,64 Z",
};
var PV_C = { A: [42, 60], B: [110, 60], C: [178, 60] };
var PREVS = {
  "blood-dissolve": {
    cells: { A: PV_BLUE, B: PV_BLUE, C: PV_BLUE },
    cap: "A",
    toks: { B: [["👹", ""]] },
    run: function (S) {
      pvPool(S, "B", ["👹"], [["🗡️", "5×"]]);
      return 4200;
    },
    cap2: "A monster melts into a pool of blood; foot soldiers rise from it.",
  },
  "blood-transmutation": {
    cells: { A: PV_BLUE, B: PV_BLUE, C: PV_BLUE },
    cap: "A",
    toks: { B: [["🗡️", "6×"]] },
    run: function (S) {
      pvPool(
        S,
        "B",
        ["🗡️", "🗡️", "🗡️"],
        [
          ["🐴", ""],
          ["🧙", ""],
        ],
      );
      return 4200;
    },
    cap2: "Foot soldiers dissolve, and new units are drawn up out of the blood.",
  },
  "blood-arcane-awakening": { tf: "🧙" },
  "blood-martial-training": { tf: "🐴" },
  "blood-monstrous-transmutation": { tf: "👹" },
  "blood-vaporous-transmutation": { tf: "🌪️" },
  "blood-draconic-transmutation": { tf: "🐉" },
  "fate-unravel": {
    cells: { A: PV_RED, B: PV_BLUE, C: PV_BLUE },
    toks: { C: [["🛡️", "2×"]] },
    run: function (S) {
      var a = [PV_C.A[0], PV_C.A[1] + 8],
        b = [PV_C.B[0] - 8, PV_C.B[1] + 8],
        t = pvTok(S, a[0], a[1], "🐴", "3×", PV_RED);
      S.tmp.push(t);
      var dx = b[0] - a[0],
        dy = b[1] - a[1];
      t.animate(
        [
          { transform: "translate(0,0)" },
          { transform: "translate(0,0)", offset: 0.15 },
          { transform: "translate(" + dx + "px," + dy + "px)" },
        ],
        { duration: 1300, easing: "ease-in-out", fill: "forwards" },
      );
      setTimeout(function () {
        try {
          if (!S.svg.isConnected) return;
          S.svg.classList.remove("glitch");
          void S.svg.getBoundingClientRect();
          S.svg.classList.add("glitch");
          t.style.opacity = 0;
          var n = pvTok(S, a[0], a[1], "🐴", "3×", PV_RED);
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
            n.classList.add("unrv");
          }, 750);
        } catch (e) {}
      }, 1900);
      return 4600;
    },
    cap2: "The map glitches, and the enemy reappears where it started. It can\u2019t move again this turn.",
  },
  "fate-recall": {
    cells: { A: PV_BLUE, B: PV_BLUE, C: PV_BLUE },
    cap: "A",
    toks: { C: [["🐴", "3×"]] },
    run: function (S) {
      var t = S.tok.C[0];
      setTimeout(function () {
        S.svg.classList.remove("glitch");
        void S.svg.getBoundingClientRect();
        S.svg.classList.add("glitch");
        t.style.opacity = 0;
        var n = pvTok(S, PV_C.A[0] + 12, PV_C.A[1] + 8, "🐴", "3×", PV_BLUE);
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
      }, 700);
      return 3400;
    },
    cap2: "The map glitches, and the group reappears at your capital.",
  },
  "greed-truce": {
    cells: { A: PV_BLUE, B: "#4a4a52", C: PV_RED },
    cap: "A",
    cap3: "C",
    toks: {},
    run: function (S) {
      var g = pvG(S);
      var pp = el("g", {}, g);
      el("rect", { x: 78, y: 26, width: 64, height: 50, rx: 2, fill: "#efdcae", stroke: "#a88b55" }, pp);
      el(
        "text",
        { x: 110, y: 36, "text-anchor": "middle", style: "font:700 6.5px Georgia,serif;fill:#5b3a12" },
        pp,
      ).textContent = "Treaty of Truce";
      [42, 47].forEach(function (y) {
        el("line", { x1: 84, y1: y, x2: 136, y2: y, stroke: "rgba(90,60,20,.3)", "stroke-width": 1 }, pp);
      });
      pp.style.transformBox = "fill-box";
      pp.style.transformOrigin = "center";
      pp.animate(
        [
          { transform: "translateY(14px) rotate(8deg)", opacity: 0 },
          { transform: "rotate(-3deg)", opacity: 1 },
        ],
        { duration: 450, fill: "both" },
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
            { transform: "translateY(-6px)", opacity: 1, offset: 0.9 },
            { transform: "translateY(-10px)", opacity: 0 },
          ],
          { duration: 3400, delay: i * 150, fill: "both" },
        );
      });
      return 3800;
    },
    cap2: "Both rulers sign the treaty, and it's sealed in wax.",
  },
  "momentum-sprint": {
    cells: { A: PV_BLUE, B: PV_BLUE, C: PV_BLUE },
    cap: "A",
    toks: { A: [["🐴", "2×"]] },
    run: function (S) {
      var t = S.tok.A[0];
      pvMove(S, t, PV_C.A, PV_C.C, 900, 300, true);
      return 3000;
    },
    cap2: "Your units leave speed trails as they move.",
  },
  "nature-root-bridge": {
    cells: { A: PV_BLUE, C: "#7a7a50" },
    cap: "A",
    toks: { A: [["🐴", "2×"]] },
    run: function (S) {
      var g = pvG(S);
      for (var j = 0; j < 5; j++) {
        var off = (j - 2) * 3,
          p = el(
            "path",
            {
              d: "M66 " + (60 + off) + " Q110 " + (66 + off + (Math.random() * 4 - 2)) + " 154 " + (60 + off),
              fill: "none",
              stroke: j % 2 ? "#6e4b2a" : "#8b5e34",
              "stroke-width": j % 3 ? 3 : 4,
              "stroke-linecap": "round",
            },
            g,
          ),
          L = p.getTotalLength ? p.getTotalLength() : 90;
        p.setAttribute("stroke-dasharray", L);
        p.animate([{ strokeDashoffset: L }, { strokeDashoffset: 0 }], {
          duration: 700,
          delay: 300 + j * 60,
          easing: "ease-out",
          fill: "both",
        });
      }
      for (var k = 0; k < 5; k++) {
        var lf = el("ellipse", { cx: 76 + k * 17, cy: 60 + (k % 2 ? -6 : 6), rx: 3.5, ry: 1.8, fill: "#2ecc71" }, g);
        lf.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, delay: 600 + k * 90, fill: "both" });
      }
      var t = S.tok.A[0];
      pvMove(S, t, PV_C.A, PV_C.C, 1500, 700, false);
      return 3800;
    },
    cap2: "Roots grow across the sea so your land units can cross.",
  },
  "nature-summon-storm": {
    cells: { A: PV_BLUE, B: "#4a4a52", C: PV_RED },
    cap: "A",
    toks: {},
    run: function (S) {
      var g = pvG(S),
        x = PV_C.B[0],
        y = PV_C.B[1];
      [0, 380, 900].forEach(function (d, i) {
        setTimeout(function () {
          pvBolt(g, x + (i - 1) * 8, y);
        }, d);
      });
      setTimeout(function () {
        var n = pvTok(S, x, y + 6, "🌪️", "", PV_BLUE);
        n.style.transformBox = "fill-box";
        n.style.transformOrigin = "center";
        n.animate(
          [
            { transform: "scale(.2)", opacity: 0 },
            { transform: "scale(1.3)", opacity: 1, offset: 0.6 },
            { transform: "scale(1)" },
          ],
          { duration: 450, fill: "both" },
        );
        S.tmp.push(n);
      }, 450);
      return 3200;
    },
    cap2: "Lightning strikes, and a storm elemental appears.",
  },
  "undead-zombie-horde": {
    cells: { A: PV_BLUE, B: "#4a4a52", C: PV_RED },
    cap: "A",
    toks: {},
    run: function (S) {
      var g = pvG(S),
        x = PV_C.B[0],
        y = PV_C.B[1];
      for (var i = 0; i < 5; i++) {
        var h = el("text", { x: x + (i - 2) * 9, y: y + 14, "text-anchor": "middle", style: "font-size:11px" }, g);
        h.textContent = "🖐️";
        h.style.transformBox = "fill-box";
        h.style.transformOrigin = "50% 100%";
        h.animate(
          [
            { transform: "translateY(10px) scaleY(.2)", opacity: 0 },
            { transform: "translateY(0) scaleY(1)", opacity: 1, offset: 0.3 },
            { transform: "translateY(-2px) rotate(" + (i % 2 ? 8 : -8) + "deg)", opacity: 1, offset: 0.7 },
            { transform: "translateY(10px) scaleY(.2)", opacity: 0 },
          ],
          { duration: 1800, delay: i * 120, fill: "both" },
        );
      }
      for (var m = 0; m < 4; m++) {
        var c = el(
          "circle",
          { cx: x + (m - 1.5) * 10, cy: y + 6, r: 9, fill: m % 2 ? "rgba(125,206,160,.35)" : "rgba(142,68,173,.35)" },
          g,
        );
        c.style.transformBox = "fill-box";
        c.style.transformOrigin = "center";
        c.animate(
          [
            { transform: "scale(.3)", opacity: 0 },
            { transform: "translateY(-8px) scale(1)", opacity: 1, offset: 0.4 },
            { transform: "translateY(-18px) scale(1.3)", opacity: 0 },
          ],
          { duration: 2000, delay: m * 150, fill: "both" },
        );
      }
      setTimeout(function () {
        var n = pvTok(S, x, y + 4, "🗡️", "5×", PV_BLUE);
        n.style.transformBox = "fill-box";
        n.style.transformOrigin = "center";
        n.animate(
          [
            { transform: "scale(.2)", opacity: 0 },
            { transform: "scale(1.25)", opacity: 1, offset: 0.6 },
            { transform: "scale(1)" },
          ],
          { duration: 450, fill: "both" },
        );
        S.tmp.push(n);
      }, 1300);
      return 3600;
    },
    cap2: "Hands claw up from the ground, and the dead rise to fight for you.",
  },
};
(function () {
  [
    "blood-arcane-awakening",
    "blood-martial-training",
    "blood-monstrous-transmutation",
    "blood-vaporous-transmutation",
    "blood-draconic-transmutation",
  ].forEach(function (id) {
    var tf = PREVS[id].tf;
    PREVS[id] = {
      cells: { A: PV_BLUE, B: PV_BLUE, C: PV_BLUE },
      cap: "A",
      toks: { B: [["🗡️", ""]] },
      run: function (S) {
        pvPool(S, "B", ["🗡️"], [[tf, ""]]);
        return 4000;
      },
      cap2: "A foot soldier dissolves into blood and rises again, transformed.",
    };
  });
})();
function pvG(S) {
  var g = el("g", {}, S.fx);
  S.tmp.push(g);
  return g;
}
function pvTok(S, x, y, ic, lb, col) {
  var g = el("g", {}, S.toks);
  el("circle", { cx: x, cy: y, r: 9, fill: "#17130b", stroke: col, "stroke-width": 2 }, g);
  var t = el("text", { x: x, y: y + 3.6, "text-anchor": "middle", style: "font-size:10px" }, g);
  t.textContent = ic;
  if (lb) {
    var l = el(
      "text",
      {
        x: x + 8,
        y: y - 6,
        style: "font:800 7px system-ui,sans-serif;fill:#fff;stroke:#000;stroke-width:2px;paint-order:stroke",
      },
      g,
    );
    l.textContent = lb;
  }
  return g;
}
function pvBolt(g, x, y) {
  var pts = [[x, y - 46]],
    cy = y - 46;
  while (cy < y - 4) {
    cy += 6 + Math.random() * 5;
    pts.push([x + (Math.random() * 12 - 6), Math.min(cy, y)]);
  }
  var d =
      "M" +
      pts
        .map(function (q) {
          return q[0].toFixed(1) + " " + q[1].toFixed(1);
        })
        .join(" L "),
    bg = el("g", {}, g);
  el("path", { d: d, fill: "none", stroke: "#aee3ff", "stroke-width": 5, "stroke-opacity": 0.45 }, bg);
  el("path", { d: d, fill: "none", stroke: "#fff", "stroke-width": 1.8 }, bg);
  bg.animate(
    [
      { opacity: 0 },
      { opacity: 1, offset: 0.05 },
      { opacity: 0.2, offset: 0.15 },
      { opacity: 1, offset: 0.22 },
      { opacity: 0 },
    ],
    { duration: 700, fill: "both" },
  );
  setTimeout(function () {
    bg.remove();
  }, 750);
}
function pvMove(S, t, a, b, dur, dl, trail) {
  var dx = b[0] - a[0],
    dy = b[1] - a[1];
  t.animate(
    [
      { transform: "translate(0,0)" },
      { transform: "translate(0,0)", offset: dl / (dur + dl) },
      { transform: "translate(" + dx + "px," + dy + "px)" },
    ],
    { duration: dur + dl, easing: "ease-in-out", fill: "forwards" },
  );
  if (trail) {
    var t0 = null,
      g = pvG(S);
    setTimeout(function () {
      var st = performance.now();
      (function f(now) {
        var k = Math.min(1, (now - st) / dur),
          e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2,
          x = a[0] + dx * e,
          y = a[1] + dy * e;
        var c = el("circle", { cx: x, cy: y, r: 9, fill: PV_BLUE, "fill-opacity": 0.4 }, g);
        c.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 380, fill: "both" });
        setTimeout(function () {
          c.remove();
        }, 400);
        for (var i = -1; i <= 1; i++) {
          var s = el(
            "line",
            {
              x1: x - 8,
              y1: y + i * 5,
              x2: x - 26 + Math.abs(i) * 6,
              y2: y + i * 5,
              stroke: "#e8f6ff",
              "stroke-width": 1.3,
              "stroke-linecap": "round",
            },
            g,
          );
          s.animate([{ opacity: 0.9 }, { opacity: 0 }], { duration: 240, fill: "both" });
          (function (z) {
            setTimeout(function () {
              z.remove();
            }, 260);
          })(s);
        }
        if (k < 1 && S.svg.isConnected) requestAnimationFrame(f);
      })(st);
    }, dl);
  }
}
function pvPool(S, k, sac, rise) {
  var g = pvG(S),
    x = PV_C[k][0],
    y = PV_C[k][1],
    py = y + 12;
  (S.tok[k] || []).forEach(function (t) {
    t.animate(
      [
        { transform: "translateY(0) scale(1,1)", opacity: 1 },
        { transform: "translateY(8px) scale(1.1,.6)", opacity: 0.8, offset: 0.5 },
        { transform: "translateY(14px) scale(1.2,.1)", opacity: 0 },
      ],
      { duration: 700, delay: 200, fill: "forwards", easing: "ease-in" },
    );
    t.style.transformBox = "fill-box";
    t.style.transformOrigin = "50% 100%";
  });
  var pool = el("ellipse", { cx: x, cy: py, rx: 1, ry: 1, fill: "#5e0910", stroke: "#9b111e", "stroke-width": 1.4 }, g);
  pool.animate(
    [
      { rx: 1, ry: 1, opacity: 0 },
      { rx: 22, ry: 8, opacity: 0.95, offset: 0.2 },
      { rx: 24, ry: 9, opacity: 0.95, offset: 0.8 },
      { rx: 26, ry: 10, opacity: 0 },
    ],
    { duration: 3600, fill: "both" },
  );
  for (var i = 0; i < 3; i++) {
    var rp = el("ellipse", { cx: x, cy: py, rx: 3, ry: 1.2, fill: "none", stroke: "#d9534f", "stroke-width": 1 }, g);
    rp.animate(
      [
        { rx: 3, ry: 1.2, opacity: 0.9 },
        { rx: 20, ry: 7, opacity: 0 },
      ],
      { duration: 900, delay: 600 + i * 400, fill: "both" },
    );
  }
  for (var j = 0; j < 7; j++) {
    var a = -0.3 - Math.random() * 2.5,
      dr = el("circle", { cx: x, cy: py, r: 1.6, fill: "#b0141c" }, g);
    dr.animate(
      [
        { transform: "translate(0,0)", opacity: 0 },
        { opacity: 1, offset: 0.05 },
        {
          transform: "translate(" + (Math.cos(a) * 16).toFixed(1) + "px," + (Math.sin(a) * 18).toFixed(1) + "px)",
          opacity: 1,
          offset: 0.5,
        },
        { transform: "translate(" + (Math.cos(a) * 22).toFixed(1) + "px,4px)", opacity: 0 },
      ],
      { duration: 900, delay: 900 + j * 60, fill: "both" },
    );
  }
  rise.forEach(function (r, i) {
    var n = pvTok(S, x + (i - (rise.length - 1) / 2) * 20, y + 2, r[0], r[1], PV_BLUE);
    n.style.transformBox = "fill-box";
    n.style.transformOrigin = "50% 100%";
    n.animate(
      [
        { transform: "translateY(18px) scale(1,.1)", opacity: 0 },
        { transform: "translateY(18px) scale(1,.1)", opacity: 0, offset: 0.35 },
        { transform: "translateY(-3px) scale(.9,1.15)", opacity: 1, offset: 0.8 },
        { transform: "translateY(0) scale(1,1)", opacity: 1 },
      ],
      { duration: 1700, delay: i * 150, easing: "ease-out", fill: "both" },
    );
    S.tmp.push(n);
  });
}
function cardPreview(id) {
  var P = PREVS[id];
  if (!P || !P.run) return null;
  var wrap = mk("div", null, "cxprev"),
    svg = document.createElementNS(NS, "svg");
  svg.setAttribute("viewBox", "0 0 220 116");
  svg.setAttribute("role", "img");
  svg.setAttribute("aria-label", "Animated preview: " + (P.cap2 || ""));
  wrap.appendChild(svg);
  el("rect", { x: 0, y: 0, width: 220, height: 116, fill: "#16384a" }, svg);
  for (var w = 0; w < 6; w++)
    el(
      "path",
      {
        d: "M0 " + (10 + w * 20) + " q 27 -4 55 0 t 55 0 t 55 0 t 55 0",
        fill: "none",
        stroke: "rgba(160,220,240,.08)",
        "stroke-width": 1,
      },
      svg,
    );
  Object.keys(P.cells).forEach(function (k) {
    var col = P.cells[k];
    el(
      "path",
      { d: PV_SH[k], fill: col, "fill-opacity": 0.55, stroke: col, "stroke-width": 3, "stroke-linejoin": "round" },
      svg,
    );
    el("path", { d: PV_SH[k], fill: "none", stroke: "#050302", "stroke-width": 1, "stroke-linejoin": "round" }, svg);
  });
  [P.cap, P.cap3].forEach(function (k) {
    if (!k) return;
    var t = el("text", { x: PV_C[k][0], y: PV_C[k][1] - 14, "text-anchor": "middle", style: "font-size:10px" }, svg);
    t.textContent = "♛";
    t.style.fill = "#ffd877";
  });
  var fx = el("g", {}, svg),
    toks = el("g", {}, svg),
    S = { svg: svg, fx: fx, toks: toks, tok: {}, tmp: [] };
  if (P.cap2) wrap.appendChild(mk("small", P.cap2, "cxpc"));
  function reset() {
    S.tmp.forEach(function (e) {
      e.remove();
    });
    S.tmp = [];
    toks.innerHTML = "";
    S.tok = {};
    Object.keys(P.toks || {}).forEach(function (k) {
      S.tok[k] = (P.toks[k] || []).map(function (t, i) {
        return pvTok(S, PV_C[k][0] + (i ? 16 : 0), PV_C[k][1] + 4, t[0], t[1], PV_BLUE);
      });
    });
  }
  reset();
  if (reduceMo() || !svg.animate) {
    wrap.classList.add("still");
    return wrap;
  }
  var vis = true;
  try {
    var io = new IntersectionObserver(function (es) {
      vis = es[0].isIntersecting;
    });
    io.observe(wrap);
  } catch (e) {}
  (function loop() {
    if (!svg.isConnected && wrap.__started) {
      return;
    }
    wrap.__started = 1;
    if (!vis || !svg.isConnected) {
      setTimeout(loop, 500);
      return;
    }
    reset();
    var d = 4000;
    try {
      d = P.run(S) || 4000;
    } catch (e) {}
    setTimeout(loop, d + 400);
  })();
  return wrap;
}
